import { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  FileCode, 
  Sparkles, 
  Layers, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import type { Transaction } from '../types';

interface WebhookEventViewerProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WebhookEventViewer({ transaction, isOpen, onClose }: WebhookEventViewerProps) {
  const [copied, setCopied] = useState(false);
  const [selectedEventType, setSelectedEventType] = useState<'checkout.session.completed' | 'payment_intent.succeeded' | 'charge.refunded'>('payment_intent.succeeded');

  if (!isOpen) return null;

  const sampleTxn = transaction || {
    id: 'txn_sample99',
    linkId: 'link_saas_pro',
    linkTitle: 'SaaS Platform Pro Tier',
    amount: 4900,
    currency: 'USD',
    status: 'succeeded' as const,
    customerName: 'Elena Rostova',
    customerEmail: 'elena.rostova@techinnovate.io',
    paymentMethod: { type: 'card' as const, brand: 'visa' as const, last4: '4242' },
    stripePaymentIntentId: 'pi_3P99281729381298',
    stripeCheckoutSessionId: 'cs_test_99281729381298',
    fee: 172,
    net: 4728,
    createdAt: Date.now(),
    riskScore: 12,
  };

  const getPayload = () => {
    if (selectedEventType === 'checkout.session.completed') {
      return {
        id: `evt_test_${Math.random().toString(36).substring(2, 10)}`,
        object: 'event',
        api_version: '2025-02-24',
        created: Math.floor(sampleTxn.createdAt / 1000),
        type: 'checkout.session.completed',
        data: {
          object: {
            id: sampleTxn.stripeCheckoutSessionId || `cs_test_${Math.random().toString(36).substring(2, 10)}`,
            object: 'checkout.session',
            amount_total: sampleTxn.amount,
            currency: sampleTxn.currency.toLowerCase(),
            customer_details: {
              email: sampleTxn.customerEmail,
              name: sampleTxn.customerName,
            },
            payment_intent: sampleTxn.stripePaymentIntentId,
            payment_status: 'paid',
            status: 'complete',
            metadata: {
              linkId: sampleTxn.linkId,
              linkTitle: sampleTxn.linkTitle,
            },
          },
        },
      };
    }

    if (selectedEventType === 'charge.refunded') {
      return {
        id: `evt_test_${Math.random().toString(36).substring(2, 10)}`,
        object: 'event',
        api_version: '2025-02-24',
        created: Math.floor(Date.now() / 1000),
        type: 'charge.refunded',
        data: {
          object: {
            id: `ch_${Math.random().toString(36).substring(2, 12)}`,
            amount_refunded: sampleTxn.amount,
            currency: sampleTxn.currency.toLowerCase(),
            payment_intent: sampleTxn.stripePaymentIntentId,
            refunds: {
              data: [
                {
                  id: `re_${Math.random().toString(36).substring(2, 10)}`,
                  amount: sampleTxn.amount,
                  reason: sampleTxn.refundReason || 'requested_by_customer',
                  status: 'succeeded',
                },
              ],
            },
          },
        },
      };
    }

    // Default payment_intent.succeeded
    return {
      id: `evt_test_${Math.random().toString(36).substring(2, 10)}`,
      object: 'event',
      api_version: '2025-02-24',
      created: Math.floor(sampleTxn.createdAt / 1000),
      type: 'payment_intent.succeeded',
      data: {
        object: {
          id: sampleTxn.stripePaymentIntentId,
          object: 'payment_intent',
          amount: sampleTxn.amount,
          amount_received: sampleTxn.amount,
          currency: sampleTxn.currency.toLowerCase(),
          status: 'succeeded',
          charges: {
            data: [
              {
                id: `ch_${Math.random().toString(36).substring(2, 12)}`,
                billing_details: {
                  email: sampleTxn.customerEmail,
                  name: sampleTxn.customerName,
                },
                payment_method_details: {
                  card: {
                    brand: sampleTxn.paymentMethod.brand,
                    last4: sampleTxn.paymentMethod.last4,
                  },
                  type: sampleTxn.paymentMethod.type,
                },
                paid: true,
                risk_score: sampleTxn.riskScore,
              },
            ],
          },
        },
      },
    };
  };

  const payloadString = JSON.stringify(getPayload(), null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(payloadString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="webhook-viewer-modal"
        className="relative bg-white border border-slate-100 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">Stripe Webhook Event Inspector</h3>
              <p className="text-xs text-slate-500">Exact JSON structure dispatched to endpoints and webhook relays.</p>
            </div>
          </div>
          <button
            id="close-webhook-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Event Type Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'payment_intent.succeeded', label: 'payment_intent.succeeded' },
            { id: 'checkout.session.completed', label: 'checkout.session.completed' },
            { id: 'charge.refunded', label: 'charge.refunded' },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedEventType(type.id as 'checkout.session.completed' | 'payment_intent.succeeded' | 'charge.refunded')}
              className={`px-3.5 py-1.5 rounded-full font-mono text-xs font-semibold transition cursor-pointer ${
                selectedEventType === type.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/80'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>

        {/* JSON Code Viewer */}
        <div className="relative rounded-2xl bg-slate-900 border border-slate-800 p-5 font-mono text-xs overflow-x-auto max-h-96 shadow-inner">
          <button
            id="copy-webhook-json-btn"
            onClick={handleCopy}
            className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans font-semibold transition cursor-pointer shadow-xs border border-slate-700"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy JSON</span>
              </>
            )}
          </button>
          <pre className="text-blue-300 leading-relaxed whitespace-pre-wrap">{payloadString}</pre>
        </div>

        {/* Integration tip */}
        <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            In production, verify event signatures using <code className="text-blue-700 bg-blue-100/70 px-1.5 py-0.5 rounded font-mono font-semibold">stripe.webhooks.constructEvent(payload, sig, endpointSecret)</code> to prevent spoofing.
          </span>
        </div>
      </div>
    </div>
  );
}
