import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PaymentLinksGrid } from './components/PaymentLinksGrid';
import { RealtimeTransactionTracker } from './components/RealtimeTransactionTracker';
import { PaymentLinkCreator } from './components/PaymentLinkCreator';
import { StripeCheckoutModal } from './components/StripeCheckoutModal';
import { TransactionDetailsModal } from './components/TransactionDetailsModal';
import { WebhookEventViewer } from './components/WebhookEventViewer';
import { ShareLinkModal } from './components/ShareLinkModal';
import { FeaturesShowcase } from './components/FeaturesShowcase';
import { Footer } from './components/Footer';
import type { PaymentLink, Transaction, TransactionStats, ServerHealth } from './types';
import { formatExactCurrency } from './utils/formatters';
import { Zap, CheckCircle2, ArrowRight, X } from 'lucide-react';

export default function App() {
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<TransactionStats>({
    totalVolume: 0,
    netVolume: 0,
    totalFees: 0,
    totalCount: 0,
    successfulCount: 0,
    successRate: 100,
    activeLinksCount: 0,
  });
  const [health, setHealth] = useState<ServerHealth | null>(null);
  const [isSSEConnected, setIsSSEConnected] = useState(false);

  // Modals state
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [checkoutLink, setCheckoutLink] = useState<PaymentLink | null>(null);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [webhookTxn, setWebhookTxn] = useState<Transaction | null>(null);
  const [isWebhookViewerOpen, setIsWebhookViewerOpen] = useState(false);
  const [shareLink, setShareLink] = useState<PaymentLink | null>(null);

  // Live Toast Notification
  const [liveToast, setLiveToast] = useState<{ title: string; subtitle: string; amount: string } | null>(null);

  // Fetch initial data
  const loadData = useCallback(async () => {
    try {
      // Health check
      const healthRes = await fetch('/api/health');
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setHealth(healthData);
      }

      // Links
      const linksRes = await fetch('/api/payment-links');
      if (linksRes.ok) {
        const linksData = await linksRes.json();
        if (linksData.links) setLinks(linksData.links);
      }

      // Transactions
      const txnRes = await fetch('/api/transactions');
      if (txnRes.ok) {
        const txnData = await txnRes.json();
        if (txnData.transactions) setTransactions(txnData.transactions);
        if (txnData.stats) setStats(txnData.stats);
      }
    } catch (err) {
      console.error('Error loading initial PayLink data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Setup Server-Sent Events (SSE) stream for real-time transaction updates
  useEffect(() => {
    const sse = new EventSource('/api/events/stream');

    sse.addEventListener('connected', () => {
      setIsSSEConnected(true);
    });

    sse.addEventListener('payment_processed', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.transaction) {
          setTransactions((prev) => [data.transaction, ...prev.filter((t) => t.id !== data.transaction.id)]);
          
          if (data.transaction.status === 'succeeded') {
            // Show toast
            setLiveToast({
              title: `Payment Received: ${data.transaction.customerName}`,
              subtitle: data.transaction.linkTitle,
              amount: formatExactCurrency(data.transaction.amount, data.transaction.currency),
            });
            setTimeout(() => setLiveToast(null), 5000);
          }
        }
        if (data.link) {
          setLinks((prev) => prev.map((l) => (l.id === data.link.id ? data.link : l)));
        }
        // Refresh stats
        fetch('/api/transactions')
          .then((r) => r.json())
          .then((d) => {
            if (d.stats) setStats(d.stats);
          });
      } catch (err) {
        console.error('SSE payment_processed parse error:', err);
      }
    });

    sse.addEventListener('transaction_refunded', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.transaction) {
          setTransactions((prev) =>
            prev.map((t) => (t.id === data.transaction.id ? data.transaction : t))
          );
        }
        // Refresh stats
        fetch('/api/transactions')
          .then((r) => r.json())
          .then((d) => {
            if (d.stats) setStats(d.stats);
          });
      } catch (err) {
        console.error('SSE transaction_refunded parse error:', err);
      }
    });

    sse.addEventListener('link_created', (e) => {
      try {
        const newLink = JSON.parse(e.data);
        setLinks((prev) => [newLink, ...prev.filter((l) => l.id !== newLink.id)]);
      } catch (err) {
        console.error('SSE link_created parse error:', err);
      }
    });

    sse.onerror = () => {
      setIsSSEConnected(false);
    };

    return () => {
      sse.close();
    };
  }, []);

  const handleRefund = async (txnId: string) => {
    try {
      const res = await fetch(`/api/transactions/${txnId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Requested by merchant via PayLink dashboard' }),
      });
      const data = await res.json();
      if (res.ok && data.transaction) {
        setTransactions((prev) =>
          prev.map((t) => (t.id === txnId ? data.transaction : t))
        );
        loadData();
      }
    } catch (err) {
      console.error('Refund failed:', err);
    }
  };

  const handleTriggerMockPayment = async () => {
    if (links.length === 0) return;
    const randomLink = links[Math.floor(Math.random() * links.length)];
    const mockNames = ['Alex Morgan', 'David H. Miller', 'Sarah Jenkins', 'Taro Tanaka', 'Camille Dubois', 'Lucas Meyer'];
    const mockName = mockNames[Math.floor(Math.random() * mockNames.length)];
    const mockEmail = `${mockName.toLowerCase().replace(/[^a-z]/g, '')}@example.com`;

    try {
      await fetch('/api/simulate-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          linkId: randomLink.id,
          customerName: mockName,
          customerEmail: mockEmail,
          paymentMethod: {
            type: 'card',
            brand: ['visa', 'mastercard', 'amex'][Math.floor(Math.random() * 3)],
            last4: String(Math.floor(1000 + Math.random() * 9000)),
          },
          shouldFail: false,
        }),
      });
    } catch (err) {
      console.error('Mock payment error:', err);
    }
  };

  const handleNavigateTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col selection:bg-blue-500 selection:text-white">
      {/* Live Toast Notification */}
      {liveToast && (
        <div className="fixed top-20 right-4 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xl shadow-slate-300/40 backdrop-blur-md max-w-md">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-900 truncate">{liveToast.title}</p>
                <span className="text-xs font-extrabold text-emerald-600 shrink-0 font-mono">
                  +{liveToast.amount}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate mt-0.5 font-medium">{liveToast.subtitle}</p>
            </div>
            <button
              onClick={() => setLiveToast(null)}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <Navbar
        health={health}
        liveTxnCount={transactions.length}
        onCreateClick={() => setIsCreatorOpen(true)}
        onNavigateTo={handleNavigateTo}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <HeroSection
          onCreateClick={() => setIsCreatorOpen(true)}
          onQuickCheckout={(link) => setCheckoutLink(link)}
          featuredLink={links[0]}
          stats={stats}
        />

        {/* Ready Payment Links Showcase Grid */}
        <PaymentLinksGrid
          links={links}
          onCheckout={(link) => setCheckoutLink(link)}
          onShare={(link) => setShareLink(link)}
          onCreateNew={() => setIsCreatorOpen(true)}
        />

        {/* Real-time Telemetry Dashboard */}
        <RealtimeTransactionTracker
          transactions={transactions}
          stats={stats}
          isConnected={isSSEConnected}
          links={links}
          onSelectTransaction={(txn) => setSelectedTxn(txn)}
          onRefund={handleRefund}
          onTriggerMockPayment={handleTriggerMockPayment}
          onViewWebhook={(txn) => {
            setWebhookTxn(txn);
            setIsWebhookViewerOpen(true);
          }}
        />

        {/* Features & Architecture Section */}
        <FeaturesShowcase />
      </main>

      {/* Footer */}
      <Footer />

      {/* Payment Link Creator Modal */}
      <PaymentLinkCreator
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onLinkCreated={(newLink) => {
          setLinks((prev) => [newLink, ...prev]);
          setShareLink(newLink);
        }}
      />

      {/* Stripe Checkout Modal */}
      <StripeCheckoutModal
        link={checkoutLink}
        isOpen={Boolean(checkoutLink)}
        onClose={() => setCheckoutLink(null)}
        onPaymentSuccess={(newTxn) => {
          loadData();
        }}
      />

      {/* Transaction Details Inspector Modal */}
      <TransactionDetailsModal
        transaction={selectedTxn}
        isOpen={Boolean(selectedTxn)}
        onClose={() => setSelectedTxn(null)}
        onRefund={handleRefund}
        onViewWebhook={(txn) => {
          setWebhookTxn(txn);
          setIsWebhookViewerOpen(true);
        }}
      />

      {/* Webhook Event JSON Inspector Modal */}
      <WebhookEventViewer
        transaction={webhookTxn || transactions[0] || null}
        isOpen={isWebhookViewerOpen}
        onClose={() => {
          setIsWebhookViewerOpen(false);
          setWebhookTxn(null);
        }}
      />

      {/* Share / QR Code Modal */}
      <ShareLinkModal
        link={shareLink}
        isOpen={Boolean(shareLink)}
        onClose={() => setShareLink(null)}
        onLaunchCheckout={(link) => setCheckoutLink(link)}
      />
    </div>
  );
}
