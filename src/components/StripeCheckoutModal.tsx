import React, { useState, useEffect } from 'react';
import { 
  X, 
  Lock, 
  CreditCard, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
  Zap,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { PaymentLink, Transaction } from '../types';
import { formatCurrency, formatExactCurrency } from '../utils/formatters';

interface StripeCheckoutModalProps {
  link: PaymentLink | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (txn: Transaction) => void;
}

export function StripeCheckoutModal({
  link,
  isOpen,
  onClose,
  onPaymentSuccess,
}: StripeCheckoutModalProps) {
  const [email, setEmail] = useState('aymen.mansouri0987@gmail.com');
  const [cardName, setCardName] = useState('Elena Rostova');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('123');
  const [postalCode, setPostalCode] = useState('94103');
  const [paymentMethodType, setPaymentMethodType] = useState<'card' | 'apple_pay' | 'google_pay'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedTxnId, setCopiedTxnId] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCompletedTxn(null);
      setErrorMessage(null);
      setIsProcessing(false);
      setStatusMessage(null);
    }
  }, [isOpen, link]);

  if (!isOpen || !link) return null;

  // Format card input
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (val.length >= 2) {
      setExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setExpiry(val);
    }
  };

  // Quick test card fills
  const setTestCard = (type: 'success' | 'declined' | 'amex') => {
    if (type === 'success') {
      setCardNumber('4242 4242 4242 4242');
      setExpiry('12/28');
      setCvc('123');
      setCardName('Elena Rostova');
    } else if (type === 'declined') {
      setCardNumber('4000 0000 0000 0002');
      setExpiry('12/28');
      setCvc('123');
      setCardName('Marcus Declined');
    } else if (type === 'amex') {
      setCardNumber('3782 8224 6310 005');
      setExpiry('10/29');
      setCvc('8842');
      setCardName('Sophia Amex');
    }
  };

  const detectBrand = (num: string): 'visa' | 'mastercard' | 'amex' => {
    const clean = num.replace(/\s/g, '');
    if (clean.startsWith('34') || clean.startsWith('37')) return 'amex';
    if (clean.startsWith('51') || clean.startsWith('52') || clean.startsWith('53') || clean.startsWith('54') || clean.startsWith('55')) return 'mastercard';
    return 'visa';
  };

  const handleSubmitPayment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setIsProcessing(true);
    setStatusMessage('Contacting Stripe payment network...');

    const shouldFail = cardNumber.includes('0002') || cardNumber.includes('0000');
    const brand = detectBrand(cardNumber);
    const last4 = cardNumber.replace(/\s/g, '').slice(-4) || '4242';

    // Step 1: Simulated network handshake
    setTimeout(async () => {
      setStatusMessage('Encrypting token & verifying 3D Secure...');

      setTimeout(async () => {
        try {
          const res = await fetch('/api/simulate-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              linkId: link.id,
              customerName: cardName || 'Valued Customer',
              customerEmail: email || 'customer@example.com',
              paymentMethod: {
                type: paymentMethodType,
                brand,
                last4,
              },
              shouldFail,
            }),
          });

          const data = await res.json();
          setIsProcessing(false);

          if (res.ok && data.success && data.transaction) {
            setCompletedTxn(data.transaction);
            onPaymentSuccess(data.transaction);
            
            // Blast confetti
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#6366f1', '#a855f7', '#10b981', '#38bdf8'],
            });
          } else {
            setErrorMessage(data.error || 'Your card was declined. Please check the card details or try another card.');
          }
        } catch {
          setIsProcessing(false);
          setErrorMessage('Network error communicating with payment gateway');
        }
      }, 1000);
    }, 800);
  };

  const handleCopyTxnId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedTxnId(true);
    setTimeout(() => setCopiedTxnId(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="stripe-checkout-modal"
        className="relative bg-white border border-slate-100 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden my-6 max-h-[92vh] flex flex-col"
      >
        {/* Top bar with Stripe Branding */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900">Stripe Checkout</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                Test Mode
              </span>
            </div>
          </div>
          <button
            id="close-checkout-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {completedTxn ? (
          /* Success Receipt State */
          <div className="p-6 sm:p-8 space-y-6 text-center overflow-y-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center shadow-md shadow-emerald-100">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-900">Payment Successful</h3>
              <p className="text-xs text-slate-500">
                Your payment of <strong className="text-slate-900">{formatExactCurrency(completedTxn.amount, completedTxn.currency)}</strong> was processed securely.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-left space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200/80">
                <span className="text-slate-500">Item</span>
                <span className="font-bold text-slate-900">{completedTxn.linkTitle}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Amount Paid</span>
                <span className="font-extrabold text-slate-900 text-sm">
                  {formatExactCurrency(completedTxn.amount, completedTxn.currency)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Customer</span>
                <span className="text-slate-800 font-medium">{completedTxn.customerName} ({completedTxn.customerEmail})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-mono text-slate-800 uppercase font-semibold">
                  {completedTxn.paymentMethod.brand} •••• {completedTxn.paymentMethod.last4}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200/80">
                <span className="text-slate-500">Stripe Payment Intent</span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-blue-600 font-semibold">
                  <span>{completedTxn.stripePaymentIntentId}</span>
                  <button
                    onClick={() => handleCopyTxnId(completedTxn.stripePaymentIntentId)}
                    className="p-1 hover:text-slate-900 rounded cursor-pointer"
                  >
                    {copiedTxnId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                id="checkout-success-done-btn"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition shadow-md shadow-blue-200 cursor-pointer active:scale-95"
              >
                View in Real-Time Stream
              </button>
            </div>
          </div>
        ) : (
          /* Payment Form State */
          <div className="grid grid-cols-1 md:grid-cols-12 overflow-y-auto">
            {/* Left Column: Product Summary */}
            <div className="md:col-span-5 bg-[#F8FAFC] p-6 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Order Summary</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{link.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {link.description || 'Instant digital fulfillment upon confirmation.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-xs">
                  <div className="text-xs text-slate-500 font-medium">Total Due Today</div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-0.5">
                    {formatExactCurrency(link.amount, link.currency)}
                  </div>
                  {link.interval && link.interval !== 'one_time' && (
                    <div className="text-[11px] text-blue-600 font-medium mt-1">
                      Billed recurring every {link.interval}
                    </div>
                  )}
                </div>

                {/* Test Cards Quick Fills */}
                <div className="space-y-2 pt-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Test Cards
                  </div>
                  <div className="flex flex-col gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setTestCard('success')}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-left text-slate-800 font-mono text-[11px] transition flex items-center justify-between cursor-pointer shadow-2xs"
                    >
                      <span className="font-semibold">4242 4242... (Pass)</span>
                      <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Success</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestCard('declined')}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-left text-slate-800 font-mono text-[11px] transition flex items-center justify-between cursor-pointer shadow-2xs"
                    >
                      <span className="font-semibold">4000 0002... (Decline)</span>
                      <span className="text-[10px] uppercase font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">Declined</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestCard('amex')}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-left text-slate-800 font-mono text-[11px] transition flex items-center justify-between cursor-pointer shadow-2xs"
                    >
                      <span className="font-semibold">3782 8224... (Amex)</span>
                      <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">Amex</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                <span>256-bit TLS Encrypted Checkout</span>
              </div>
            </div>

            {/* Right Column: Interactive Card Form */}
            <div className="md:col-span-7 p-6 space-y-5 bg-white">
              {/* Express checkout buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethodType('apple_pay');
                    handleSubmitPayment();
                  }}
                  className="py-2.5 px-3 rounded-full bg-slate-900 hover:bg-black text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                >
                  <span className="text-sm font-bold">Pay</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethodType('google_pay');
                    handleSubmitPayment();
                  }}
                  className="py-2.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <span className="font-bold">G Pay</span>
                </button>
              </div>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-100 w-full" />
                <span className="bg-white px-3 text-[11px] text-slate-400 font-semibold uppercase tracking-wider absolute">
                  Or pay with card
                </span>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmitPayment} className="space-y-4">
                {/* Email */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="checkout-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-xs text-slate-900 outline-none transition"
                  />
                </div>

                {/* Card details group */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Card Information
                  </label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-200 overflow-hidden focus-within:border-blue-500 focus-within:bg-white">
                    {/* Card Number */}
                    <div className="relative flex items-center">
                      <input
                        id="checkout-card-number-input"
                        type="text"
                        required
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-3.5 py-2.5 bg-transparent text-xs font-mono text-slate-900 outline-none"
                      />
                      <div className="pr-3 text-[10px] uppercase font-bold text-slate-500 font-mono">
                        {detectBrand(cardNumber)}
                      </div>
                    </div>

                    {/* Expiry, CVC & ZIP */}
                    <div className="grid grid-cols-3 divide-x divide-slate-200">
                      <input
                        id="checkout-expiry-input"
                        type="text"
                        required
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="MM / YY"
                        className="px-3.5 py-2.5 bg-transparent text-xs font-mono text-slate-900 outline-none"
                      />
                      <input
                        id="checkout-cvc-input"
                        type="password"
                        maxLength={4}
                        required
                        value={cvc}
                        onChange={(e) => setCvc(e.target.value)}
                        placeholder="CVC"
                        className="px-3.5 py-2.5 bg-transparent text-xs font-mono text-slate-900 outline-none"
                      />
                      <input
                        id="checkout-zip-input"
                        type="text"
                        required
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="ZIP"
                        className="px-3.5 py-2.5 bg-transparent text-xs font-mono text-slate-900 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Name on Card */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700">
                    Cardholder Name
                  </label>
                  <input
                    id="checkout-cardholder-name-input"
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Full name on card"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 text-xs text-slate-900 outline-none transition"
                  />
                </div>

                {/* Submit Pay Button */}
                <button
                  id="checkout-submit-pay-btn"
                  type="submit"
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-md shadow-blue-200 cursor-pointer active:scale-98"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{statusMessage || 'Authorizing with Stripe...'}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Pay {formatExactCurrency(link.amount, link.currency)}</span>
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>Verified by Visa & Mastercard Identity</span>
                <span>Stripe Certified Partner</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
