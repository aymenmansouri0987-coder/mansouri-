import { 
  Zap, 
  ShieldCheck, 
  CreditCard, 
  Radio, 
  Globe2, 
  Code2, 
  FileCode, 
  Cpu, 
  Lock,
  Layers,
  ArrowRight
} from 'lucide-react';

export function FeaturesShowcase() {
  const features = [
    {
      icon: <Zap className="w-5 h-5 text-blue-600" />,
      title: 'Zero-Code Link Generation',
      description: 'Create customized checkout links for products, subscriptions, and custom services in under 10 seconds.',
    },
    {
      icon: <Radio className="w-5 h-5 text-emerald-600" />,
      title: 'Server-Sent Events (SSE) Live Feed',
      description: 'Real-time telemetry stream broadcasts payment authorization events, receipts, and refund states without page refreshing.',
    },
    {
      icon: <CreditCard className="w-5 h-5 text-blue-600" />,
      title: 'Stripe Checkout Core',
      description: 'Supports Apple Pay, Google Pay, Visa, Mastercard, American Express, and 3D Secure 2.0 fraud prevention.',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-amber-600" />,
      title: 'Live Risk & Fee Telemetry',
      description: 'Calculates exact interchange fees, net payouts, risk evaluation scores, and automated receipt issuance.',
    },
    {
      icon: <FileCode className="w-5 h-5 text-indigo-600" />,
      title: 'Developer Webhooks & Payloads',
      description: 'Inspect live checkout.session.completed and payment_intent.succeeded event objects in real time.',
    },
    {
      icon: <Globe2 className="w-5 h-5 text-teal-600" />,
      title: 'Embed & Multi-Channel Sharing',
      description: 'Share via clean shortlinks, dynamic QR codes, drop-in HTML buy buttons, or modular React components.',
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-24 border-b border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" />
            <span>Under the Hood</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Built for Modern Commerce & Instant Telemetry
          </h2>
          <p className="text-base text-slate-500 leading-relaxed">
            Engineered with a full-stack Express server, Stripe API integration, and continuous Server-Sent Events for real-time payment visibility.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-slate-50/80 border border-slate-100 hover:border-blue-200 hover:bg-white transition-all space-y-3 hover:shadow-md hover:shadow-slate-100"
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shadow-xs">
                {feature.icon}
              </div>
              <h3 className="text-base font-bold text-slate-900">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
