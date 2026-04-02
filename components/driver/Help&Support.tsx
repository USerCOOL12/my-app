import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Search,
  Phone,
  MessageCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Mail,
  Clock,
  CheckCircle2,
  Zap,
  HelpCircle,
  MapPin,
  CreditCard,
  Package,
  Shield,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface HelpAndSupportProps {
  onBack: () => void;
}

const FAQ_CATEGORIES = [
  {
    id: 'earnings',
    label: 'Earnings & Pay',
    icon: CreditCard,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    questions: [
      {
        q: 'When do I get paid?',
        a: 'Payouts are processed every Monday for the previous week\'s earnings. You\'ll receive your money within 1–3 business days depending on your bank. You can view your full earnings breakdown in the Earnings tab.',
      },
      {
        q: 'Why is my payout lower than expected?',
        a: 'Payouts may be reduced by platform fees, order cancellations, or disputed deliveries. Check your Earnings breakdown for a detailed line-item view. If something looks wrong, contact support below.',
      },
      {
        q: 'How do I add or change my bank account?',
        a: 'Go to Profile → Payment Methods → Bank Account. You can update your banking details there. Changes take effect on the next payout cycle.',
      },
    ],
  },
  {
    id: 'orders',
    label: 'Orders & Deliveries',
    icon: Package,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    questions: [
      {
        q: 'What do I do if a customer is not answering?',
        a: 'Call the customer first via the in-app call button (keeps your number private). If there\'s no answer after 5 minutes, use the "Customer Unavailable" option in the order screen. You\'ll be guided through the process.',
      },
      {
        q: 'How do I report a damaged or incorrect order?',
        a: 'On the active order screen, tap the "Report Issue" button before completing the delivery. Take a photo as evidence. Our team reviews all reports within 24 hours.',
      },
      {
        q: 'Can I cancel an order I already accepted?',
        a: 'Yes, but frequent cancellations affect your completion rate and earnings. Tap the order → "Need Help" → "Cancel Order." Provide a reason so we can improve.',
      },
      {
        q: 'What if the restaurant is not ready when I arrive?',
        a: 'Mark your arrival in the app. If the wait exceeds 10 minutes, you can tap "Order Not Ready" and you\'ll receive a waiting bonus. After 20 minutes you may cancel without penalty.',
      },
    ],
  },
  {
    id: 'navigation',
    label: 'Navigation & App',
    icon: MapPin,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    questions: [
      {
        q: 'The map is showing the wrong location. What do I do?',
        a: 'First, ensure your location permissions are set to "Always Allow" in your phone settings. If the customer address is wrong, contact them via in-app call. You can also manually drag the pin on the delivery screen.',
      },
      {
        q: 'My app is lagging or crashing. How do I fix it?',
        a: 'Force-close and reopen the app. If the issue persists, clear the app cache (Android: Settings → Apps → Kasi Delivery → Clear Cache). Make sure you\'re on the latest version.',
      },
      {
        q: 'How do I go online or offline?',
        a: 'Tap the large toggle on the Dashboard home screen. Green = Online (receiving orders). Grey = Offline. Going offline mid-delivery does not affect your current order.',
      },
    ],
  },
  {
    id: 'account',
    label: 'Account & Documents',
    icon: Shield,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    questions: [
      {
        q: 'My documents were rejected. What now?',
        a: 'Check the rejection reason in Profile → Insurance & Documents. Common issues: photo is blurry, document is expired, or the name doesn\'t match your profile. Re-upload a clear, valid copy.',
      },
      {
        q: 'How long does document verification take?',
        a: 'Most documents are reviewed within 24–48 hours on business days. You\'ll receive a push notification once approved or if further action is needed.',
      },
      {
        q: 'I forgot my PIN / can\'t log in.',
        a: 'On the login screen, tap "Forgot PIN" and enter your registered phone number. You\'ll receive a one-time code via SMS to reset it.',
      },
    ],
  },
  {
    id: 'ratings',
    label: 'Ratings & Reviews',
    icon: Star,
    color: 'text-rose-600',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    questions: [
      {
        q: 'A customer left an unfair rating. Can it be removed?',
        a: 'You can dispute ratings you believe are fraudulent or abusive. Go to Profile → Help & Support → Contact Support and select "Dispute a Rating." We review all disputes within 48 hours.',
      },
      {
        q: 'How is my overall rating calculated?',
        a: 'Your rating is a rolling average of your last 100 customer ratings. Older ratings naturally fall off over time, so consistent good service will improve your score.',
      },
    ],
  },
];

export function HelpAndSupport({ onBack }: HelpAndSupportProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [ticketSent, setTicketSent] = useState(false);
  const [ticketMessage, setTicketMessage] = useState('');

  const allQuestions = useMemo(() =>
    FAQ_CATEGORIES.flatMap((cat) =>
      cat.questions.map((q) => ({ ...q, categoryId: cat.id, categoryLabel: cat.label }))
    ), []);

  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const lower = searchQuery.toLowerCase();
    return allQuestions.filter(
      (item) =>
        item.q.toLowerCase().includes(lower) ||
        item.a.toLowerCase().includes(lower) ||
        item.categoryLabel.toLowerCase().includes(lower)
    );
  }, [searchQuery, allQuestions]);

  const handleSendTicket = () => {
    if (!ticketMessage.trim()) return;
    setTicketSent(true);
    setTicketMessage('');
    setTimeout(() => setTicketSent(false), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16 font-sans animate-in fade-in slide-in-from-bottom-2 duration-300">

      {/* Header */}
      <div className="bg-slate-900 pb-20 pt-8 px-4 rounded-b-[40px] shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay rounded-b-[40px]" />
        <div className="max-w-lg mx-auto relative z-10 flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-white border border-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-wide">Help & Support</h2>
            <p className="text-slate-400 text-sm mt-0.5">We're here to help you deliver</p>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-12 relative z-20 space-y-5">

        {/* Emergency SOS + Live Chat — pinned at top */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => window.open('tel:+27800KASI00')}
            className="flex flex-col items-center justify-center gap-2 p-5 bg-rose-600 hover:bg-rose-700 text-white rounded-3xl shadow-lg shadow-rose-500/30 transition-all active:scale-95 group"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <span className="font-black text-sm tracking-wide">EMERGENCY SOS</span>
            <span className="text-xs text-rose-200">Call support now</span>
          </button>

          <button
            onClick={() => alert('Live chat launching soon!')}
            className="flex flex-col items-center justify-center gap-2 p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-3xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 group"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <MessageCircle className="w-7 h-7" />
            </div>
            <span className="font-black text-sm tracking-wide">LIVE CHAT</span>
            <span className="text-xs text-blue-200">Avg. 3 min wait</span>
          </button>
        </div>

        {/* Response time banner */}
        <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 border border-slate-100 shadow-sm">
          <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Support hours: Mon–Sat, 7am–10pm</p>
            <p className="text-xs text-slate-500">Email tickets answered within 24 hours</p>
          </div>
          <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-0 text-xs font-bold shrink-0">Online</Badge>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search FAQs... e.g. 'payout' or 'cancel order'"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 py-6 text-base border-2 border-slate-200 rounded-2xl bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Search Results */}
        {filteredResults && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="font-bold text-slate-700">Search Results</span>
              <Badge variant="outline" className="text-xs">{filteredResults.length} found</Badge>
            </div>
            {filteredResults.length === 0 ? (
              <div className="p-8 text-center">
                <HelpCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="font-semibold text-slate-500">No results found</p>
                <p className="text-sm text-slate-400 mt-1">Try different keywords or contact support below</p>
              </div>
            ) : (
              filteredResults.map((item, idx) => {
                const key = `search-${idx}`;
                const isOpen = expandedItem === key;
                return (
                  <button
                    key={key}
                    onClick={() => setExpandedItem(isOpen ? null : key)}
                    className={`w-full text-left p-5 transition-colors ${idx !== filteredResults.length - 1 ? 'border-b border-slate-100' : ''} ${isOpen ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-800 text-sm leading-snug">{item.q}</p>
                        <Badge variant="outline" className="mt-1.5 text-xs text-slate-400">{item.categoryLabel}</Badge>
                      </div>
                      {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />}
                    </div>
                    {isOpen && (
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {item.a}
                      </p>
                    )}
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* FAQ Categories */}
        {!filteredResults && FAQ_CATEGORIES.map((cat) => (
          <div key={cat.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Category Header */}
            <div className={`px-5 py-4 flex items-center gap-3 border-b ${cat.border} ${cat.bg}`}>
              <div className={`w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm`}>
                <cat.icon className={`w-5 h-5 ${cat.color}`} />
              </div>
              <span className={`font-bold text-sm ${cat.color}`}>{cat.label}</span>
            </div>

            {cat.questions.map((item, idx) => {
              const key = `${cat.id}-${idx}`;
              const isOpen = expandedItem === key;
              return (
                <button
                  key={key}
                  onClick={() => setExpandedItem(isOpen ? null : key)}
                  className={`w-full text-left p-5 transition-colors ${idx !== cat.questions.length - 1 ? 'border-b border-slate-100' : ''} ${isOpen ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-slate-800 text-sm leading-snug pr-2">{item.q}</p>
                    {isOpen
                      ? <ChevronUp className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    }
                  </div>
                  {isOpen && (
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Submit a Ticket */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">Submit a Ticket</p>
              <p className="text-xs text-slate-400">For issues not covered above</p>
            </div>
          </div>
          <div className="p-5 space-y-4">
            {ticketSent ? (
              <div className="flex flex-col items-center justify-center py-6 gap-3">
                <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="font-bold text-slate-800">Ticket Submitted!</p>
                <p className="text-sm text-slate-500 text-center">Our team will respond within 24 hours. Check your email for updates.</p>
              </div>
            ) : (
              <>
                <textarea
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Describe your issue in detail... (e.g. order number, what happened, what you expected)"
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 resize-none focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
                <Button
                  onClick={handleSendTicket}
                  disabled={!ticketMessage.trim()}
                  className="w-full py-6 rounded-2xl font-bold bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-40 flex items-center gap-2 justify-center"
                >
                  <Zap className="w-4 h-4" />
                  Send to Support Team
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Contact links */}
        <div className="grid grid-cols-2 gap-3 pb-4">
          <a
            href="tel:+27800KASI00"
            className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Phone className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold">Call Us</p>
              <p className="text-sm font-bold text-slate-800">0800 KASI 00</p>
            </div>
          </a>
          <a
            href="mailto:support@kasidelivery.co.za"
            className="flex items-center gap-3 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Mail className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold">Email Us</p>
              <p className="text-sm font-bold text-slate-800">support@kasi</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}