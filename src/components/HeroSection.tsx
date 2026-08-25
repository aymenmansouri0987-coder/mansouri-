import { useState } from 'react';
import { 
  Zap, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Check, 
  CreditCard, 
  Globe2, 
  Play,
  Share2,
  TrendingUp
} from 'lucide-react';
import type { PaymentLink } from '../types';
import { formatCurrency, formatExactCurrency } from '../utils/formatters';

interface HeroSectionProps {
  onCreateClick: () => void;
  onQuickCheckout: (link: PaymentLink) => void;
  featuredLink?: PaymentLink;
  stats: {
    totalVolume: number;
    successfulCount: number;
    successRate: number;
  };
}

export function HeroSection({ onCreateClick, onQuickCheckout, featuredLink, stats }: HeroSectionProps) {
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [billingCycle, setBillingCycle] = useState<'one_time' | 'month'>('month');

  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
  };

  const currentPrice = billingCycle === 'month' ? 49 : 490;

  return (
    <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-100 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Copy & Value Proposition */}
          <div className="lg:col-span-6 space-y-6 text-left">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider rounded-full border border-blue-100">
              <span className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></span>
              <span>Now Integrated with Stripe</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-[64px] font-extrabold leading-[1.08] tracking-tight text-slate-900">
              One link. <br />
              All your <span className="text-blue-600">payments.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-slate-600 leading-relaxed max-w-md">
              Generate professional payment links in seconds. Share them anywhere and track every transaction in real-time with our unified dashboard.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                id="hero-create-link-btn"
                onClick={onCreateClick}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-base rounded-xl shadow-lg shadow-blue-200/80 transition-all cursor-pointer active:scale-95"
              >
                Create a Link
              </button>

              {featuredLink && (
                <button
                  id="hero-test-checkout-btn"
                  onClick={() => onQuickCheckout(featuredLink)}
                  className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 font-bold text-base border border-slate-200 rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  View Demo ($49)
                </button>
              )}
            </div>

            {/* Trust avatars & text */}
            <div className="pt-6 flex items-center gap-4">
              <div className="flex -space-x-2.5">
                <div className="w-9 h-9 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-700 shadow-sm">
                  JD
                </div>
                <div className="w-9 h-9 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600 shadow-sm">
                  MS
                </div>
                <div className="w-9 h-9 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 shadow-sm">
                  AK
                </div>
                <div className="w-9 h-9 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-700 shadow-sm">
                  ER
                </div>
              </div>
              <p className="text-sm text-slate-500 font-medium">Trusted by 4,000+ businesses worldwide</p>
            </div>
          </div>

          {/* Right Column: Layered Live Visual Mockups */}
          <div className="lg:col-span-6 relative h-[480px] sm:h-[520px] flex items-center justify-center">
            {/* Base Light Card: Live Dashboard Telemetry */}
            <div className="w-full max-w-[420px] bg-white rounded-[32px] shadow-2xl border border-slate-100 p-7 sm:p-8 z-10 ml-auto mr-4 sm:mr-0">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-bold text-lg text-slate-900">Live Dashboard</h3>
                  <p className="text-xs text-slate-400">Stream telemetry</p>
                </div>
                <span className="px-2.5 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-full uppercase tracking-widest border border-green-100">
                  Real-time
                </span>
              </div>

              <div className="space-y-5">
                {/* Total volume highlight */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-slate-400 font-medium mb-1">Total Volume</p>
                      <p className="text-3xl font-extrabold text-slate-900">
                        {stats.totalVolume > 0 ? formatCurrency(stats.totalVolume) : '$12,482.00'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-green-600 font-bold flex items-center gap-0.5 justify-end">
                        <TrendingUp className="w-3 h-3" />
                        +12.4%
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">Since yesterday</p>
                    </div>
                  </div>
                </div>

                {/* Recent transactions mini list */}
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Recent Transactions</p>
                  
                  <div className="flex items-center gap-3.5 py-2 border-b border-slate-100">
                    <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">Monthly Subscription</p>
                      <p className="text-[11px] text-slate-400 truncate">alex@design.com</p>
                    </div>
                    <p className="font-bold text-slate-900 text-xs">+$49.00</p>
                  </div>

                  <div className="flex items-center gap-3.5 py-2 border-b border-slate-100">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center font-bold text-xs">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">Logo Concept Pack</p>
                      <p className="text-[11px] text-slate-400 truncate">sarah.k@startup.io</p>
                    </div>
                    <p className="font-bold text-slate-900 text-xs">+$850.00</p>
                  </div>

                  <div className="flex items-center gap-3.5 py-2 opacity-60">
                    <div className="w-9 h-9 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center font-bold text-xs">
                      <Globe2 className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">Consultation Fee</p>
                      <p className="text-[11px] text-slate-400 truncate">mark@enterprise.com</p>
                    </div>
                    <p className="font-bold text-slate-900 text-xs">+$120.00</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Sleek Dark Floating Card: Checkout Preview */}
            <div className="absolute -bottom-4 left-2 sm:-left-4 w-64 sm:w-72 bg-slate-900 rounded-[24px] shadow-2xl p-5 sm:p-6 text-white z-20 flex flex-col border border-slate-800">
              <div className="flex justify-between items-start mb-4">
                <div className="w-8 h-8 bg-slate-800 border border-slate-700 rounded-lg flex items-center justify-center text-xs font-bold text-white">
                  S
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Stripe Checkout</span>
                </div>
              </div>
              <p className="text-slate-400 text-xs mb-0.5">Payment for</p>
              <p className="font-bold text-base leading-snug mb-4 text-white">Pro Plan Monthly</p>
              
              <div className="mt-auto pt-2 border-t border-slate-800/80">
                <div className="flex items-baseline justify-between mb-3">
                  <p className="text-2xl font-bold text-white">$29.00</p>
                  <span className="text-xs text-slate-400">USD / mo</span>
                </div>
                {featuredLink ? (
                  <button
                    id="hero-preview-launch-checkout"
                    onClick={() => onQuickCheckout(featuredLink)}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer shadow-md shadow-blue-500/25 active:scale-95"
                  >
                    Pay with Stripe
                  </button>
                ) : (
                  <button
                    onClick={onCreateClick}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition cursor-pointer"
                  >
                    Create Link
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
