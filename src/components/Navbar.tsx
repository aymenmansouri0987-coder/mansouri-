import { useState } from 'react';
import { 
  Zap, 
  CreditCard, 
  Radio, 
  Plus, 
  CheckCircle2, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import type { ServerHealth } from '../types';

interface NavbarProps {
  health: ServerHealth | null;
  liveTxnCount: number;
  onCreateClick: () => void;
  onNavigateTo: (sectionId: string) => void;
}

export function Navbar({ health, liveTxnCount, onCreateClick, onNavigateTo }: NavbarProps) {
  const [showConfigModal, setShowConfigModal] = useState(false);

  return (
    <header id="main-header" className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20 text-white font-bold">
            <div className="w-3.5 h-3.5 border-2 border-white rounded-sm rotate-45"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-slate-900">PayLink</span>
              <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                Stripe Powered
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-medium text-slate-500">Live Telemetry Feed</span>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
          <button 
            id="nav-links-btn"
            onClick={() => onNavigateTo('payment-links')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Payment Links
          </button>
          <button 
            id="nav-transactions-btn"
            onClick={() => onNavigateTo('live-tracker')}
            className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span>Live Stream</span>
            {liveTxnCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-blue-50 text-blue-700 font-bold border border-blue-100">
                {liveTxnCount}
              </span>
            )}
          </button>
          <button 
            id="nav-features-btn"
            onClick={() => onNavigateTo('features')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Features & Arch
          </button>
          <button 
            id="nav-webhooks-btn"
            onClick={() => onNavigateTo('webhooks')}
            className="hover:text-slate-900 transition-colors cursor-pointer"
          >
            Developer Logs
          </button>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {/* Stripe status badge */}
          <button
            id="stripe-status-badge-btn"
            onClick={() => setShowConfigModal(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-600 transition-colors cursor-pointer"
            title="View Stripe setup & API configuration"
          >
            <CreditCard className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold text-slate-700">
              {health?.hasStripeKey ? 'Stripe Live Connected' : 'Stripe Sandbox Mode'}
            </span>
            <span className={`w-2 h-2 rounded-full ${health?.hasStripeKey ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
          </button>

          {/* Create link CTA */}
          <button
            id="nav-create-link-cta"
            onClick={onCreateClick}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-all shadow-sm hover:shadow cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create Link</span>
          </button>
        </div>
      </div>

      {/* Stripe Config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-100 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-900">Stripe Environment Status</h3>
              </div>
              <button
                id="close-stripe-config-btn"
                onClick={() => setShowConfigModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm p-1 rounded-md hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
                <div className={`mt-0.5 p-1 rounded-full ${health?.hasStripeKey ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">
                    {health?.hasStripeKey ? 'Custom Stripe API Key Configured' : 'Interactive Sandbox Active'}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {health?.hasStripeKey
                      ? 'The server is proxying live sessions through your official Stripe Secret Key (`STRIPE_SECRET_KEY`).'
                      : 'Running in zero-friction test sandbox. You can process simulated checkout sessions, test cards, 3D Secure challenges, and instant webhook dispatches.'}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Optional Live Key Setup</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  To connect your real Stripe account, simply configure <code className="text-blue-700 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded font-mono">STRIPE_SECRET_KEY=sk_test_...</code> in your environment variables.
                </p>
                <div className="flex items-center gap-2 pt-1 text-xs text-blue-600 font-medium">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Stripe API version: 2025-02-24</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                id="stripe-modal-done-btn"
                onClick={() => setShowConfigModal(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
