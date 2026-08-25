import React, { useState } from 'react';
import { 
  X, 
  Link as LinkIcon, 
  DollarSign, 
  Layers, 
  Sparkles, 
  Check, 
  Lock,
  Phone,
  MapPin,
  RefreshCw,
  Plus
} from 'lucide-react';
import type { PaymentLink } from '../types';

interface PaymentLinkCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onLinkCreated: (link: PaymentLink) => void;
}

export function PaymentLinkCreator({ isOpen, onClose, onLinkCreated }: PaymentLinkCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('29.00');
  const [currency, setCurrency] = useState('USD');
  const [interval, setInterval] = useState<'one_time' | 'month' | 'year'>('one_time');
  const [category, setCategory] = useState<'saas' | 'service' | 'digital' | 'donation' | 'event'>('digital');
  const [collectAddress, setCollectAddress] = useState(false);
  const [collectPhone, setCollectPhone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const generatedSlug = title
    ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    : 'my-product';

  const amountInCents = Math.round(parseFloat(amountInput || '0') * 100);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please provide a title for your payment link.');
      return;
    }

    if (isNaN(amountInCents) || amountInCents <= 0) {
      setError('Please provide a valid price greater than zero.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/payment-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          amount: amountInCents,
          currency,
          interval,
          category,
          collectAddress,
          collectPhone,
        }),
      });

      const data = await res.json();
      if (res.ok && data.link) {
        onLinkCreated(data.link);
        onClose();
        // Reset form
        setTitle('');
        setDescription('');
        setAmountInput('29.00');
        setError(null);
      } else {
        setError(data.error || 'Failed to create payment link');
      }
    } catch {
      setError('Network error creating payment link');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Preset templates helper
  const applyPreset = (
    presetTitle: string,
    presetDesc: string,
    presetAmount: string,
    presetCat: 'saas' | 'service' | 'digital' | 'donation' | 'event',
    presetInterval: 'one_time' | 'month'
  ) => {
    setTitle(presetTitle);
    setDescription(presetDesc);
    setAmountInput(presetAmount);
    setCategory(presetCat);
    setInterval(presetInterval);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="payment-link-creator-modal"
        className="relative bg-white border border-slate-100 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <LinkIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Create New Payment Link</h2>
              <p className="text-xs text-slate-500">Generates a Stripe-ready checkout link and real-time webhook listeners.</p>
            </div>
          </div>
          <button
            id="close-creator-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick templates presets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Quick Start Presets:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('Monthly SaaS Subscription', 'Full platform access with team workspace', '39.00', 'saas', 'month')}
              className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700 transition cursor-pointer"
            >
              🚀 SaaS ($39/mo)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('1-on-1 Consultation Call', '60-minute strategy and architectural review', '199.00', 'service', 'one_time')}
              className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700 transition cursor-pointer"
            >
              💼 Consulting ($199)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('Digital Asset Bundle & Code', 'Instant download containing templates and assets', '49.00', 'digital', 'one_time')}
              className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700 transition cursor-pointer"
            >
              📦 Digital Pack ($49)
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Product / Service Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="link-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Premium Web Design Retainer, API Starter Kit..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Description (Optional)
            </label>
            <textarea
              id="link-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does the customer receive upon successful checkout?"
              className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition resize-none"
            />
          </div>

          {/* Price, Currency & Billing Model */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Amount */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Amount <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  id="link-amount-input"
                  type="number"
                  step="0.01"
                  min="0.50"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-sm font-semibold text-slate-900 outline-none transition"
                />
              </div>
            </div>

            {/* Currency */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Currency
              </label>
              <select
                id="link-currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-sm font-medium text-slate-800 outline-none transition cursor-pointer"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (CA$)</option>
                <option value="AUD">AUD (AU$)</option>
              </select>
            </div>

            {/* Interval */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Billing Model
              </label>
              <select
                id="link-interval-select"
                value={interval}
                onChange={(e) => setInterval(e.target.value as 'one_time' | 'month' | 'year')}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-sm font-medium text-slate-800 outline-none transition cursor-pointer"
              >
                <option value="one_time">One-time payment</option>
                <option value="month">Monthly recurring</option>
                <option value="year">Annual recurring</option>
              </select>
            </div>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Category Tag
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: 'saas', label: 'SaaS' },
                { id: 'service', label: 'Service' },
                { id: 'digital', label: 'Digital' },
                { id: 'event', label: 'Event' },
                { id: 'donation', label: 'Donation' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setCategory(item.id as 'saas' | 'service' | 'digital' | 'event' | 'donation')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    category === item.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional checkout fields */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Checkout Options</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={collectAddress}
                  onChange={(e) => setCollectAddress(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-0"
                />
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>Collect Billing Address</span>
              </label>

              <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={collectPhone}
                  onChange={(e) => setCollectPhone(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-0"
                />
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Collect Customer Phone</span>
              </label>
            </div>
          </div>

          {/* Generated URL preview */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-600">
            <div className="flex items-center gap-2 truncate">
              <LinkIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="truncate">paylink.to/{generatedSlug}</span>
            </div>
            <span className="text-[10px] uppercase font-bold text-emerald-600 shrink-0">Stripe Ready</span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="submit-create-link-btn"
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition shadow-md shadow-blue-200 cursor-pointer active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Publishing Link...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Publish Payment Link</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
