import { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  QrCode, 
  Code2, 
  ExternalLink, 
  CreditCard,
  Share2,
  Globe2
} from 'lucide-react';
import type { PaymentLink } from '../types';
import { formatExactCurrency } from '../utils/formatters';

interface ShareLinkModalProps {
  link: PaymentLink | null;
  isOpen: boolean;
  onClose: () => void;
  onLaunchCheckout: (link: PaymentLink) => void;
}

export function ShareLinkModal({ link, isOpen, onClose, onLaunchCheckout }: ShareLinkModalProps) {
  const [activeTab, setActiveTab] = useState<'link' | 'qr' | 'embed'>('link');
  const [copiedType, setCopiedType] = useState<string | null>(null);

  if (!isOpen || !link) return null;

  const currentUrl = typeof window !== 'undefined' ? `${window.location.origin}/?link=${link.slug}` : `https://paylink.to/${link.slug}`;

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const htmlEmbedCode = `<!-- PayLink Stripe Buy Button -->
<a href="${currentUrl}" target="_blank" style="display:inline-flex;align-items:center;gap:8px;background:#6366f1;color:#ffffff;padding:12px 24px;border-radius:12px;font-family:sans-serif;font-weight:600;text-decoration:none;box-shadow:0 4px 14px rgba(99,102,241,0.4);">
  <span>Pay ${formatExactCurrency(link.amount, link.currency)} with Stripe</span>
</a>`;

  const reactEmbedCode = `import { CreditCard } from 'lucide-react';

export function CheckoutButton() {
  return (
    <a 
      href="${currentUrl}"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition"
    >
      <CreditCard className="w-4 h-4" />
      <span>Pay ${formatExactCurrency(link.amount, link.currency)}</span>
    </a>
  );
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div 
        id="share-link-modal"
        className="relative bg-white border border-slate-100 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-6 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-2xs">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900">Share Payment Link</h3>
              <p className="text-xs text-slate-500">{link.title} ({formatExactCurrency(link.amount, link.currency)})</p>
            </div>
          </div>
          <button
            id="close-share-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200/80">
          <button
            onClick={() => setActiveTab('link')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'link' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Direct Link
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'qr' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            QR Code
          </button>
          <button
            onClick={() => setActiveTab('embed')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
              activeTab === 'embed' ? 'bg-white text-blue-600 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Embed Snippet
          </button>
        </div>

        {/* Tab 1: Direct Link */}
        {activeTab === 'link' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Shareable Link URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-blue-600 font-semibold outline-none"
                />
                <button
                  id="copy-direct-url-btn"
                  onClick={() => handleCopy(currentUrl, 'url')}
                  className="px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs shadow-blue-200 active:scale-95"
                >
                  {copiedType === 'url' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedType === 'url' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs text-slate-500">
              <p className="font-bold text-slate-900">How customers use this link:</p>
              <p className="leading-relaxed">
                Send this link via Email, SMS, WhatsApp, Twitter DM, or add it to your invoices. Customers open the page and complete checkout in under 30 seconds with Stripe.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: QR Code */}
        {activeTab === 'qr' && (
          <div className="space-y-4 text-center">
            <div className="p-6 rounded-3xl bg-white max-w-[200px] mx-auto shadow-md border border-slate-100 flex flex-col items-center justify-center">
              {/* Clean SVG visual QR Code mockup representation */}
              <svg viewBox="0 0 100 100" className="w-36 h-36">
                <rect width="100" height="100" fill="white" />
                {/* Top-left locator */}
                <rect x="10" y="10" width="24" height="24" fill="#0f172a" />
                <rect x="14" y="14" width="16" height="16" fill="white" />
                <rect x="18" y="18" width="8" height="8" fill="#2563eb" />
                {/* Top-right locator */}
                <rect x="66" y="10" width="24" height="24" fill="#0f172a" />
                <rect x="70" y="14" width="16" height="16" fill="white" />
                <rect x="74" y="18" width="8" height="8" fill="#2563eb" />
                {/* Bottom-left locator */}
                <rect x="10" y="66" width="24" height="24" fill="#0f172a" />
                <rect x="14" y="70" width="16" height="16" fill="white" />
                <rect x="18" y="74" width="8" height="8" fill="#2563eb" />
                {/* Data modules */}
                <rect x="42" y="12" width="6" height="6" fill="#0f172a" />
                <rect x="52" y="18" width="6" height="6" fill="#0f172a" />
                <rect x="42" y="30" width="6" height="6" fill="#0f172a" />
                <rect x="52" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="62" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="72" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="12" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="22" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="32" y="42" width="6" height="6" fill="#0f172a" />
                <rect x="42" y="52" width="6" height="6" fill="#0f172a" />
                <rect x="62" y="62" width="6" height="6" fill="#0f172a" />
                <rect x="72" y="72" width="6" height="6" fill="#0f172a" />
                <rect x="82" y="82" width="6" height="6" fill="#0f172a" />
                <rect x="42" y="72" width="6" height="6" fill="#0f172a" />
                <rect x="52" y="82" width="6" height="6" fill="#0f172a" />
              </svg>
            </div>

            <p className="text-xs text-slate-500">
              Scan with any mobile camera to test instant mobile payment checkout.
            </p>
          </div>
        )}

        {/* Tab 3: Embed Snippet */}
        {activeTab === 'embed' && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  HTML Buy Button
                </label>
                <button
                  onClick={() => handleCopy(htmlEmbedCode, 'html')}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copiedType === 'html' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedType === 'html' ? 'Copied' : 'Copy HTML'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-blue-300 overflow-x-auto">
                {htmlEmbedCode}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  React Component Snippet
                </label>
                <button
                  onClick={() => handleCopy(reactEmbedCode, 'react')}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copiedType === 'react' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedType === 'react' ? 'Copied' : 'Copy React'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-[11px] font-mono text-blue-300 overflow-x-auto max-h-36">
                {reactEmbedCode}
              </pre>
            </div>
          </div>
        )}

        {/* Bottom actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            onClick={() => {
              onLaunchCheckout(link);
              onClose();
            }}
            className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Test Pay This Link Now</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
