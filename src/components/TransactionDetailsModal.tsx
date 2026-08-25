import { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  XCircle, 
  ShieldCheck, 
  CreditCard, 
  DollarSign, 
  ExternalLink, 
  Copy, 
  Check, 
  Download,
  AlertTriangle,
  Receipt,
  FileCode
} from 'lucide-react';
import type { Transaction } from '../types';
import { formatExactCurrency, formatFullDate } from '../utils/formatters';

interface TransactionDetailsModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
  onRefund: (txnId: string) => void;
  onViewWebhook: (txn: Transaction) => void;
}

export function TransactionDetailsModal({
  transaction,
  isOpen,
  onClose,
  onRefund,
  onViewWebhook,
}: TransactionDetailsModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('Customer requested refund');
  const [showRefundInput, setShowRefundInput] = useState(false);

  if (!isOpen || !transaction) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="transaction-details-modal"
        className="relative bg-white border border-slate-100 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-slate-900">Payment Details</h3>
                <span className="font-mono text-xs text-slate-400">({transaction.id})</span>
              </div>
              <p className="text-xs text-slate-500">{formatFullDate(transaction.createdAt)}</p>
            </div>
          </div>
          <button
            id="close-txn-details-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount Big Highlight */}
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Amount Paid</span>
            <div className="text-3xl font-extrabold text-slate-900 mt-0.5">
              {formatExactCurrency(transaction.amount, transaction.currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 font-mono">
              Net Payout: <strong className="text-emerald-600 font-bold">{formatExactCurrency(transaction.net, transaction.currency)}</strong> (Stripe Fee: {formatExactCurrency(transaction.fee, transaction.currency)})
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              transaction.status === 'succeeded'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : transaction.status === 'refunded'
                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
              {transaction.status}
            </span>
          </div>
        </div>

        {/* Customer & Product Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Customer */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
            <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">Customer Info</span>
            <div>
              <div className="font-bold text-slate-900 text-sm">{transaction.customerName}</div>
              <div className="text-slate-500 font-mono mt-0.5">{transaction.customerEmail}</div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
            <span className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">Payment Instrument</span>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span className="font-mono text-slate-900 text-sm font-semibold uppercase">
                {transaction.paymentMethod.brand || 'Card'} •••• {transaction.paymentMethod.last4 || '4242'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Risk Evaluation Score: <strong className="text-slate-800 font-semibold">{transaction.riskScore}/100 (Normal)</strong>
            </div>
          </div>
        </div>

        {/* Technical IDs */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">Payment Intent ID</span>
            <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
              <span>{transaction.stripePaymentIntentId}</span>
              <button
                onClick={() => handleCopy(transaction.stripePaymentIntentId, 'pi')}
                className="p-1 hover:text-slate-900 rounded cursor-pointer"
              >
                {copiedKey === 'pi' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>

          {transaction.stripeCheckoutSessionId && (
            <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
              <span className="text-slate-500">Checkout Session</span>
              <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
                <span>{transaction.stripeCheckoutSessionId}</span>
                <button
                  onClick={() => handleCopy(transaction.stripeCheckoutSessionId!, 'cs')}
                  className="p-1 hover:text-slate-900 rounded cursor-pointer"
                >
                  {copiedKey === 'cs' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
            <span className="text-slate-500">Payment Link Title</span>
            <span className="text-slate-800 font-sans font-medium">{transaction.linkTitle}</span>
          </div>
        </div>

        {/* Refund Prompt / State */}
        {transaction.status === 'refunded' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-700">
              <RotateCcw className="w-4 h-4" />
              <span>Refund Processed Successfully</span>
            </div>
            <p className="text-slate-600">
              Reason: {transaction.refundReason || 'Customer requested refund.'}
            </p>
            {transaction.refundedAt && (
              <p className="text-slate-400 text-[11px]">
                Processed at: {formatFullDate(transaction.refundedAt)}
              </p>
            )}
          </div>
        )}

        {/* Actions row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              id="modal-view-webhook-btn"
              onClick={() => {
                onViewWebhook(transaction);
                onClose();
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-blue-600" />
              <span>Inspect Webhook JSON</span>
            </button>
            <button
              onClick={handlePrintReceipt}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          {transaction.status === 'succeeded' && (
            <div className="flex items-center gap-2">
              <button
                id="modal-refund-trigger-btn"
                onClick={() => {
                  if (confirm(`Process full refund of ${formatExactCurrency(transaction.amount, transaction.currency)}?`)) {
                    onRefund(transaction.id);
                    onClose();
                  }
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Issue Full Refund</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
