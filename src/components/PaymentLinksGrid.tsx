import { useState } from 'react';
import { 
  CreditCard, 
  Share2, 
  ArrowUpRight, 
  Check, 
  Copy, 
  QrCode, 
  Zap, 
  Clock, 
  ShoppingBag,
  Briefcase,
  BookOpen,
  Heart,
  Calendar,
  Sparkles,
  Plus
} from 'lucide-react';
import type { PaymentLink } from '../types';
import { formatCurrency } from '../utils/formatters';

interface PaymentLinksGridProps {
  links: PaymentLink[];
  onCheckout: (link: PaymentLink) => void;
  onShare: (link: PaymentLink) => void;
  onCreateNew: () => void;
}

export function PaymentLinksGrid({ links, onCheckout, onShare, onCreateNew }: PaymentLinksGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Links' },
    { id: 'saas', label: 'SaaS' },
    { id: 'service', label: 'Services' },
    { id: 'digital', label: 'Digital Products' },
    { id: 'event', label: 'Events' },
    { id: 'donation', label: 'Donations' },
  ];

  const filteredLinks = selectedCategory === 'all'
    ? links
    : links.filter((l) => l.category === selectedCategory);

  const handleCopyLink = (link: PaymentLink) => {
    const url = `${window.location.origin}/?link=${link.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'saas': return <Zap className="w-3.5 h-3.5 text-blue-600" />;
      case 'service': return <Briefcase className="w-3.5 h-3.5 text-emerald-600" />;
      case 'digital': return <BookOpen className="w-3.5 h-3.5 text-indigo-600" />;
      case 'donation': return <Heart className="w-3.5 h-3.5 text-rose-600" />;
      case 'event': return <Calendar className="w-3.5 h-3.5 text-amber-600" />;
      default: return <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <section id="payment-links" className="py-16 sm:py-24 border-b border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Checkout Links</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Ready-to-Use Payment Links
            </h2>
            <p className="text-base text-slate-500 mt-1 max-w-xl">
              Click &quot;Pay with Stripe&quot; on any link below to test the live checkout flow and watch real-time events propagate.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <button
              id="grid-create-new-btn"
              onClick={onCreateNew}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition shadow-md shadow-blue-200 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Payment Link</span>
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLinks.map((link) => (
            <div
              key={link.id}
              id={`link-card-${link.id}`}
              className="group rounded-2xl bg-white border border-slate-200/90 hover:border-blue-300 p-6 flex flex-col justify-between transition-all hover:shadow-xl hover:shadow-slate-200/60"
            >
              <div className="space-y-4">
                {/* Header tag and share */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700">
                    {getCategoryIcon(link.category)}
                    <span className="capitalize">{link.category}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      id={`copy-btn-${link.id}`}
                      onClick={() => handleCopyLink(link)}
                      title="Copy Checkout Link"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      {copiedId === link.id ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      id={`share-btn-${link.id}`}
                      onClick={() => onShare(link)}
                      title="Share & QR Code"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">
                    {link.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                    {link.description || 'Stripe-backed instant checkout link with automated receipts and webhooks.'}
                  </p>
                </div>

                {/* Amount & Interval */}
                <div className="pt-3 flex items-baseline justify-between border-t border-slate-100">
                  <div>
                    <span className="text-2xl font-extrabold text-slate-900">
                      {formatCurrency(link.amount, link.currency)}
                    </span>
                    {link.interval && link.interval !== 'one_time' && (
                      <span className="text-xs text-slate-500 ml-1 font-medium">
                        /{link.interval}
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono">
                    {link.totalSales} {link.totalSales === 1 ? 'sale' : 'sales'}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 space-y-2.5">
                <button
                  id={`checkout-btn-${link.id}`}
                  onClick={() => onCheckout(link)}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-blue-200 cursor-pointer active:scale-98"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay with Stripe</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
                </button>

                <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 font-mono">
                  <span>/{link.slug}</span>
                  <span className="flex items-center gap-1 text-emerald-600 font-sans font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Active
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
