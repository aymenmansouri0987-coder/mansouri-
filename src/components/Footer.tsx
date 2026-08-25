import { Zap, ShieldCheck, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-100 py-12 text-slate-500 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
            <Zap className="w-4 h-4 fill-white" />
          </div>
          <span className="font-bold text-sm text-slate-900">PayLink</span>
          <span className="text-slate-400">| Payment Links & Real-Time Telemetry</span>
        </div>

        <div className="flex items-center gap-6 text-slate-500 text-xs">
          <div className="flex items-center gap-1.5 text-emerald-600 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>PCI-DSS Level 1 Compliant Checkout</span>
          </div>
          <span className="text-slate-300">•</span>
          <span className="font-medium text-slate-600">Stripe API Engine</span>
        </div>

        <div className="text-slate-400 text-[11px]">
          © 2026 PayLink. Production-ready payment infrastructure.
        </div>
      </div>
    </footer>
  );
}
