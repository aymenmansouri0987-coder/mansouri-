import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import Stripe from 'stripe';

export interface PaymentLink {
  id: string;
  slug: string;
  title: string;
  description: string;
  amount: number; // in cents
  currency: string;
  interval?: 'one_time' | 'month' | 'year';
  category: 'saas' | 'service' | 'digital' | 'donation' | 'event';
  imageUrl?: string;
  active: boolean;
  collectAddress: boolean;
  collectPhone: boolean;
  createdAt: number;
  totalSales: number;
  revenue: number;
}

export interface Transaction {
  id: string;
  linkId: string;
  linkTitle: string;
  amount: number; // in cents
  currency: string;
  status: 'succeeded' | 'processing' | 'failed' | 'refunded';
  customerName: string;
  customerEmail: string;
  paymentMethod: {
    type: 'card' | 'apple_pay' | 'google_pay';
    brand?: 'visa' | 'mastercard' | 'amex';
    last4?: string;
  };
  stripePaymentIntentId: string;
  stripeCheckoutSessionId?: string;
  fee: number; // in cents
  net: number; // in cents
  createdAt: number;
  riskScore: number; // 0 - 100
  receiptUrl?: string;
  refundReason?: string;
  refundedAt?: number;
}

const initialPaymentLinks: PaymentLink[] = [
  {
    id: 'link_saas_pro',
    slug: 'saas-pro-plan',
    title: 'SaaS Platform Pro Tier',
    description: 'Unlimited team members, automated workflows, and priority 24/7 SLA support.',
    amount: 4900,
    currency: 'USD',
    interval: 'month',
    category: 'saas',
    active: true,
    collectAddress: false,
    collectPhone: false,
    createdAt: Date.now() - 86400000 * 12,
    totalSales: 84,
    revenue: 411600,
  },
  {
    id: 'link_design_sprint',
    slug: 'design-sprint-intensive',
    title: 'Executive Design Sprint (1-Week)',
    description: 'High-fidelity prototypes, interactive user testing, and complete Figma design system.',
    amount: 145000,
    currency: 'USD',
    interval: 'one_time',
    category: 'service',
    active: true,
    collectAddress: true,
    collectPhone: true,
    createdAt: Date.now() - 86400000 * 8,
    totalSales: 12,
    revenue: 1740000,
  },
  {
    id: 'link_ebook_mastery',
    slug: 'fullstack-architecture-guide',
    title: 'Modern Architecture Playbook',
    description: 'Instant PDF, ePUB + 40 production starter templates and system design video breakdowns.',
    amount: 2900,
    currency: 'USD',
    interval: 'one_time',
    category: 'digital',
    active: true,
    collectAddress: false,
    collectPhone: false,
    createdAt: Date.now() - 86400000 * 5,
    totalSales: 142,
    revenue: 411800,
  },
  {
    id: 'link_summit_pass',
    slug: 'cloud-tech-summit-2026',
    title: 'Tech Founder Summit 2026 Pass',
    description: 'Keynotes, networking dinner, workshop tracks, and 1-on-1 VC office hours access.',
    amount: 24900,
    currency: 'USD',
    interval: 'one_time',
    category: 'event',
    active: true,
    collectAddress: false,
    collectPhone: true,
    createdAt: Date.now() - 86400000 * 3,
    totalSales: 38,
    revenue: 946200,
  },
  {
    id: 'link_open_source_sponsor',
    slug: 'developer-coffee-sponsor',
    title: 'Community Coffee & Server Fund',
    description: 'Support open-source developer tooling, server hosting, and free documentation.',
    amount: 500,
    currency: 'USD',
    interval: 'one_time',
    category: 'donation',
    active: true,
    collectAddress: false,
    collectPhone: false,
    createdAt: Date.now() - 86400000 * 2,
    totalSales: 210,
    revenue: 105000,
  }
];

const initialTransactions: Transaction[] = [
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_saas_pro',
    linkTitle: 'SaaS Platform Pro Tier',
    amount: 4900,
    currency: 'USD',
    status: 'succeeded',
    customerName: 'Elena Rostova',
    customerEmail: 'elena.rostova@techinnovate.io',
    paymentMethod: { type: 'card', brand: 'visa', last4: '4242' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    stripeCheckoutSessionId: 'cs_test_' + Math.random().toString(36).substring(2, 12),
    fee: 172,
    net: 4728,
    createdAt: Date.now() - 1000 * 42,
    riskScore: 12,
    receiptUrl: 'https://paylink.internal/receipt/txn_01',
  },
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_design_sprint',
    linkTitle: 'Executive Design Sprint (1-Week)',
    amount: 145000,
    currency: 'USD',
    status: 'succeeded',
    customerName: 'Marcus Vance',
    customerEmail: 'marcus@vancemedia.co',
    paymentMethod: { type: 'apple_pay', brand: 'mastercard', last4: '8821' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    stripeCheckoutSessionId: 'cs_test_' + Math.random().toString(36).substring(2, 12),
    fee: 4235,
    net: 140765,
    createdAt: Date.now() - 1000 * 180,
    riskScore: 8,
    receiptUrl: 'https://paylink.internal/receipt/txn_02',
  },
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_ebook_mastery',
    linkTitle: 'Modern Architecture Playbook',
    amount: 2900,
    currency: 'USD',
    status: 'succeeded',
    customerName: 'Liam Chen',
    customerEmail: 'l.chen@buildlabs.dev',
    paymentMethod: { type: 'google_pay', brand: 'visa', last4: '1099' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    fee: 114,
    net: 2786,
    createdAt: Date.now() - 1000 * 450,
    riskScore: 5,
  },
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_summit_pass',
    linkTitle: 'Tech Founder Summit 2026 Pass',
    amount: 24900,
    currency: 'USD',
    status: 'succeeded',
    customerName: 'Sophia Lindqvist',
    customerEmail: 'sophia@nordicventures.se',
    paymentMethod: { type: 'card', brand: 'amex', last4: '3005' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    fee: 752,
    net: 24148,
    createdAt: Date.now() - 1000 * 980,
    riskScore: 16,
  },
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_open_source_sponsor',
    linkTitle: 'Community Coffee & Server Fund',
    amount: 500,
    currency: 'USD',
    status: 'succeeded',
    customerName: 'Alex Rivera',
    customerEmail: 'alex@openbyte.org',
    paymentMethod: { type: 'card', brand: 'visa', last4: '4242' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    fee: 45,
    net: 455,
    createdAt: Date.now() - 1000 * 1800,
    riskScore: 2,
  },
  {
    id: 'txn_' + Math.random().toString(36).substring(2, 9),
    linkId: 'link_ebook_mastery',
    linkTitle: 'Modern Architecture Playbook',
    amount: 2900,
    currency: 'USD',
    status: 'refunded',
    customerName: 'Daniel Kim',
    customerEmail: 'dkim@apexconsulting.com',
    paymentMethod: { type: 'card', brand: 'mastercard', last4: '5556' },
    stripePaymentIntentId: 'pi_3P' + Math.random().toString(36).substring(2, 14),
    fee: 114,
    net: 0,
    createdAt: Date.now() - 1000 * 3600,
    refundedAt: Date.now() - 1000 * 600,
    refundReason: 'Requested duplicate license refund',
    riskScore: 14,
  }
];

let paymentLinks: PaymentLink[] = [...initialPaymentLinks];
let transactions: Transaction[] = [...initialTransactions];
const sseClients: Array<(data: string) => void> = [];

function broadcastSSE(event: string, payload: unknown) {
  const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  sseClients.forEach((send) => {
    try {
      send(message);
    } catch {
      // client disconnected
    }
  });
}

// Lazy Stripe initialization
let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
  if (process.env.STRIPE_SECRET_KEY && !stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-02-24.acacia' as Stripe.LatestApiVersion,
    });
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health and Stripe configuration check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      hasStripeKey: Boolean(process.env.STRIPE_SECRET_KEY),
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || null,
      timestamp: Date.now(),
    });
  });

  // Get all payment links
  app.get('/api/payment-links', (_req, res) => {
    res.json({ success: true, links: paymentLinks });
  });

  // Create payment link
  app.post('/api/payment-links', (req, res) => {
    const {
      title,
      description = '',
      amount,
      currency = 'USD',
      interval = 'one_time',
      category = 'saas',
      collectAddress = false,
      collectPhone = false,
    } = req.body;

    if (!title || typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({ error: 'Title and positive amount are required.' });
      return;
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `link-${Date.now().toString(36)}`;

    const newLink: PaymentLink = {
      id: `link_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
      slug: `${slug}-${Math.random().toString(36).substring(2, 6)}`,
      title,
      description,
      amount: Math.round(amount),
      currency: currency.toUpperCase(),
      interval: interval === 'month' || interval === 'year' ? interval : 'one_time',
      category: category || 'saas',
      active: true,
      collectAddress: Boolean(collectAddress),
      collectPhone: Boolean(collectPhone),
      createdAt: Date.now(),
      totalSales: 0,
      revenue: 0,
    };

    paymentLinks.unshift(newLink);
    broadcastSSE('link_created', newLink);

    res.status(201).json({ success: true, link: newLink });
  });

  // Create Stripe Checkout Session (handles Live Stripe or realistic fallback test simulation)
  app.post('/api/create-checkout-session', async (req, res) => {
    try {
      const { linkId, successUrl, cancelUrl } = req.body;
      const link = paymentLinks.find((l) => l.id === linkId);

      if (!link) {
        res.status(404).json({ error: 'Payment link not found.' });
        return;
      }

      const stripe = getStripe();
      const host = req.get('host') || 'localhost:3000';
      const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
      const defaultSuccessUrl = `${protocol}://${host}/?status=success&session_id={CHECKOUT_SESSION_ID}&link_id=${link.id}`;
      const defaultCancelUrl = `${protocol}://${host}/?status=cancelled&link_id=${link.id}`;

      if (stripe) {
        // Real Stripe session
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ['card'],
          line_items: [
            {
              price_data: {
                currency: link.currency.toLowerCase(),
                product_data: {
                  name: link.title,
                  description: link.description || undefined,
                },
                unit_amount: link.amount,
                recurring: link.interval !== 'one_time' ? { interval: link.interval } : undefined,
              },
              quantity: 1,
            },
          ],
          mode: link.interval === 'one_time' ? 'payment' : 'subscription',
          success_url: successUrl || defaultSuccessUrl,
          cancel_url: cancelUrl || defaultCancelUrl,
          billing_address_collection: link.collectAddress ? 'required' : 'auto',
          phone_number_collection: { enabled: link.collectPhone },
          metadata: {
            linkId: link.id,
            slug: link.slug,
          },
        });

        res.json({
          success: true,
          mode: 'live_stripe',
          sessionId: session.id,
          url: session.url,
        });
        return;
      }

      // Test Mode simulated Stripe checkout
      const mockSessionId = `cs_test_${Math.random().toString(36).substring(2, 14)}`;
      res.json({
        success: true,
        mode: 'test_simulator',
        sessionId: mockSessionId,
        url: null,
        link,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('Checkout creation error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Process and record a transaction (from embedded checkout simulator or live webhook)
  app.post('/api/simulate-payment', (req, res) => {
    const {
      linkId,
      customerName = 'Demo Customer',
      customerEmail = 'customer@example.com',
      paymentMethod = { type: 'card', brand: 'visa', last4: '4242' },
      shouldFail = false,
    } = req.body;

    const link = paymentLinks.find((l) => l.id === linkId);
    if (!link) {
      res.status(404).json({ error: 'Payment link not found.' });
      return;
    }

    const calculatedFee = Math.round(link.amount * 0.029 + 30);
    const newTransaction: Transaction = {
      id: `txn_${Math.random().toString(36).substring(2, 9)}`,
      linkId: link.id,
      linkTitle: link.title,
      amount: link.amount,
      currency: link.currency,
      status: shouldFail ? 'failed' : 'succeeded',
      customerName,
      customerEmail,
      paymentMethod,
      stripePaymentIntentId: `pi_3P${Math.random().toString(36).substring(2, 14)}`,
      stripeCheckoutSessionId: `cs_test_${Math.random().toString(36).substring(2, 12)}`,
      fee: shouldFail ? 0 : calculatedFee,
      net: shouldFail ? 0 : link.amount - calculatedFee,
      createdAt: Date.now(),
      riskScore: Math.floor(Math.random() * 25) + (shouldFail ? 65 : 2),
      receiptUrl: `https://paylink.internal/receipt/${Math.random().toString(36).substring(2, 8)}`,
    };

    transactions.unshift(newTransaction);

    if (!shouldFail) {
      link.totalSales += 1;
      link.revenue += link.amount;
    }

    // Broadcast SSE live event
    broadcastSSE('payment_processed', {
      transaction: newTransaction,
      link,
      event: shouldFail ? 'payment_intent.payment_failed' : 'payment_intent.succeeded',
    });

    res.json({
      success: !shouldFail,
      transaction: newTransaction,
      link,
    });
  });

  // Get transactions with filtering
  app.get('/api/transactions', (req, res) => {
    const { status, linkId, search, limit = 50 } = req.query;

    let filtered = [...transactions];

    if (status && status !== 'all') {
      filtered = filtered.filter((t) => t.status === status);
    }

    if (linkId && linkId !== 'all') {
      filtered = filtered.filter((t) => t.linkId === linkId);
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.customerName.toLowerCase().includes(q) ||
          t.customerEmail.toLowerCase().includes(q) ||
          t.linkTitle.toLowerCase().includes(q) ||
          t.stripePaymentIntentId.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
      );
    }

    const totalVolume = transactions
      .filter((t) => t.status === 'succeeded')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalFees = transactions
      .filter((t) => t.status === 'succeeded')
      .reduce((sum, t) => sum + t.fee, 0);

    const successfulCount = transactions.filter((t) => t.status === 'succeeded').length;
    const successRate = transactions.length > 0 ? (successfulCount / transactions.length) * 100 : 100;

    res.json({
      success: true,
      transactions: filtered.slice(0, Number(limit)),
      stats: {
        totalVolume,
        netVolume: totalVolume - totalFees,
        totalFees,
        totalCount: transactions.length,
        successfulCount,
        successRate: Number(successRate.toFixed(1)),
        activeLinksCount: paymentLinks.filter((l) => l.active).length,
      },
    });
  });

  // Process transaction refund
  app.post('/api/transactions/:id/refund', (req, res) => {
    const { id } = req.params;
    const { reason = 'Requested by customer' } = req.body;

    const txnIndex = transactions.findIndex((t) => t.id === id);
    if (txnIndex === -1) {
      res.status(404).json({ error: 'Transaction not found' });
      return;
    }

    const txn = transactions[txnIndex];
    if (txn.status !== 'succeeded') {
      res.status(400).json({ error: 'Only succeeded transactions can be refunded' });
      return;
    }

    txn.status = 'refunded';
    txn.refundedAt = Date.now();
    txn.refundReason = reason;

    // Deduct revenue from link
    const link = paymentLinks.find((l) => l.id === txn.linkId);
    if (link) {
      link.revenue = Math.max(0, link.revenue - txn.amount);
      link.totalSales = Math.max(0, link.totalSales - 1);
    }

    broadcastSSE('transaction_refunded', {
      transaction: txn,
      event: 'charge.refunded',
    });

    res.json({ success: true, transaction: txn });
  });

  // Server-Sent Events (SSE) for real-time transaction updates
  app.get('/api/events/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const send = (data: string) => {
      res.write(data);
    };

    sseClients.push(send);

    // Initial ping
    res.write(`event: connected\ndata: ${JSON.stringify({ message: 'Connected to PayLink live stream', timestamp: Date.now() })}\n\n`);

    req.on('close', () => {
      const idx = sseClients.indexOf(send);
      if (idx !== -1) {
        sseClients.splice(idx, 1);
      }
    });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PayLink server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
