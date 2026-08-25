import React, { useState } from 'react';
import { 
  Radio, 
  Search, 
  Filter, 
  ArrowDownRight, 
  ArrowUpRight, 
  Clock, 
  RotateCcw, 
  Eye, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  DollarSign, 
  TrendingUp, 
  Percent, 
  CreditCard,
  Zap,
  Play,
  FileCode,
  ShieldAlert
} from 'lucide-react';
import type { Transaction, TransactionStats, PaymentLink } from '../types';
import { formatCurrency, formatExactCurrency, formatRelativeTime } from '../utils/formatters';

interface RealtimeTransactionTrackerProps {
  transactions: Transaction[];
  stats: TransactionStats;
  isConnected: boolean;
  links: PaymentLink[];
  onSelectTransaction: (txn: Transaction) => void;
  onRefund: (txnId: string) => void;
  onTriggerMockPayment: () => void;
  onViewWebhook: (txn: Transaction) => void;
}

export function RealtimeTransactionTracker({
  transactions,
  stats,
  isConnected,
  links,
  onSelectTransaction,
  onRefund,
  onTriggerMockPayment,
  onViewWebhook,
}: RealtimeTransactionTrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [refundConfirmId, setRefundConfirmId] = useState<string | null>(null);

  // Filter transactions
  const filtered = transactions.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      t.customerName.toLowerCase().includes(q) ||
      t.customerEmail.toLowerCase().includes(q) ||
      t.linkTitle.toLowerCase().includes(q) ||
      t.stripePaymentIntentId.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q);

    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
      case 'succeeded':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Succeeded</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
            <Clock className="w-3 h-3 animate-spin text-blue-600" />
            <span>Processing</span>
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Failed</span>
          </span>
        );
      case 'refunded':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
            <RotateCcw className="w-3 h-3 text-amber-600" />
            <span>Refunded</span>
          </span>
        );
    }
  };

  return (
    <section id="live-tracker" className="py-16 sm:py-24 border-b border-slate-100 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Ribbon */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="relative flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-amber-400'} opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                {isConnected ? 'Server-Sent Events (SSE) Live Feed' : 'Connecting to Stream...'}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Real-Time Transaction Telemetry
            </h2>
            <p className="text-base text-slate-500 mt-1 max-w-2xl">
              Every checkout link payment triggers live events with full Stripe payment intent telemetry, fees breakdown, risk scoring, and webhook payloads.
            </p>
          </div>

          {/* Quick Mock Action */}
          <div className="flex items-center gap-3">
            <button
              id="simulate-incoming-payment-btn"
              onClick={onTriggerMockPayment}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition shadow-sm cursor-pointer active:scale-95"
            >
              <Zap className="w-4 h-4 text-blue-600" />
              <span>Simulate Incoming Payment</span>
            </button>
          </div>
        </div>

        {/* Real-time KPI Ribbon */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Gross Volume */}
          <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Gross Processed</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {formatExactCurrency(stats.totalVolume)}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 mt-1 font-semibold">
                <TrendingUp className="w-3 h-3" />
                <span>Across all active links</span>
              </div>
            </div>
          </div>

          {/* Net Volume */}
          <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Net Payout</span>
              <span className="text-[11px] text-slate-400 font-mono">After Fees</span>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {formatExactCurrency(stats.netVolume)}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Stripe fees: {formatExactCurrency(stats.totalFees)}
              </div>
            </div>
          </div>

          {/* Successful Count */}
          <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Completed Txns</span>
              <CreditCard className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {stats.successfulCount}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                {stats.totalCount} total initiated
              </div>
            </div>
          </div>

          {/* Success Rate */}
          <div className="p-5 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Authorization Rate</span>
              <Percent className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {stats.successRate}%
              </div>
              <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>Zero fraud disputes</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Events' },
              { id: 'succeeded', label: 'Succeeded' },
              { id: 'refunded', label: 'Refunded' },
              { id: 'failed', label: 'Failed' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer, intent, or link..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition"
            />
          </div>
        </div>

        {/* Live Transaction Table */}
        <div className="rounded-3xl bg-white border border-slate-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100">
                <tr>
                  <th className="py-4 px-4 sm:px-6">Status & Time</th>
                  <th className="py-4 px-4 sm:px-6">Customer</th>
                  <th className="py-4 px-4 sm:px-6">Payment Link / Product</th>
                  <th className="py-4 px-4 sm:px-6">Amount & Net</th>
                  <th className="py-4 px-4 sm:px-6">Method</th>
                  <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                      No transactions found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filtered.map((txn) => (
                    <tr
                      key={txn.id}
                      id={`txn-row-${txn.id}`}
                      className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      onClick={() => onSelectTransaction(txn)}
                    >
                      {/* Status & Relative Time */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="space-y-1">
                          {getStatusBadge(txn.status)}
                          <div className="text-[11px] text-slate-400 font-mono">
                            {formatRelativeTime(txn.createdAt)}
                          </div>
                        </div>
                      </td>

                      {/* Customer */}
                      <td className="py-4 px-4 sm:px-6">
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                            {txn.customerName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono truncate max-w-[180px]">
                            {txn.customerEmail}
                          </div>
                        </div>
                      </td>

                      {/* Link / Product */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="max-w-[220px]">
                          <div className="font-semibold text-slate-800 truncate">{txn.linkTitle}</div>
                          <div className="text-[10px] text-slate-400 font-mono truncate">
                            {txn.stripePaymentIntentId}
                          </div>
                        </div>
                      </td>

                      {/* Amount & Net */}
                      <td className="py-4 px-4 sm:px-6">
                        <div>
                          <div className={`font-bold text-sm ${txn.status === 'refunded' ? 'text-amber-600 line-through' : 'text-slate-900'}`}>
                            {formatExactCurrency(txn.amount, txn.currency)}
                          </div>
                          {txn.status === 'succeeded' && (
                            <div className="text-[11px] text-slate-500 font-mono">
                              Net: <span className="font-semibold text-emerald-600">{formatExactCurrency(txn.net, txn.currency)}</span> (Fee: {formatExactCurrency(txn.fee, txn.currency)})
                            </div>
                          )}
                          {txn.status === 'refunded' && (
                            <div className="text-[11px] text-amber-600 font-medium">
                              Refunded to customer
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Payment Method */}
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs uppercase px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700">
                            {txn.paymentMethod.type === 'apple_pay'
                              ? ' Apple Pay'
                              : txn.paymentMethod.type === 'google_pay'
                              ? 'G Pay'
                              : `${txn.paymentMethod.brand || 'Card'} •••• ${txn.paymentMethod.last4 || '4242'}`}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 sm:px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            id={`inspect-txn-${txn.id}`}
                            onClick={() => onSelectTransaction(txn)}
                            title="Inspect Details"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            id={`webhook-txn-${txn.id}`}
                            onClick={() => onViewWebhook(txn)}
                            title="View Stripe Webhook JSON"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                          >
                            <FileCode className="w-4 h-4" />
                          </button>

                          {txn.status === 'succeeded' && (
                            <button
                              id={`refund-btn-${txn.id}`}
                              onClick={() => {
                                if (confirm(`Issue instant refund for ${formatExactCurrency(txn.amount, txn.currency)} to ${txn.customerName}?`)) {
                                  onRefund(txn.id);
                                }
                              }}
                              title="Process Refund"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
