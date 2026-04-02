import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  HelpCircle, 
  MessageSquare, 
  Phone, 
  ShoppingBag, 
  ChevronRight, 
  Search, 
  LifeBuoy,
  Mail,
  Clock
} from 'lucide-react';

interface FAQ {
  question: string;
  answer: string;
  category: string;
}

const faqs: FAQ[] = [
  { 
    category: 'Orders',
    question: "Where is my order?", 
    answer: "You can track your order in real-time by going to the 'Orders' tab at the bottom of your screen. It will show you exactly where the driver is once the food is picked up." 
  },
  { 
    category: 'Refunds',
    question: "My food arrived damaged or incorrect.", 
    answer: "We apologize! Please use the 'Live Chat' button above within 2 hours of delivery and upload a photo of the item. We will process a refund to your wallet or original payment method." 
  },
  { 
    category: 'Account',
    question: "How do I change my delivery address?", 
    answer: "You can manage your addresses in Profile > Saved Addresses. Note: You cannot change the delivery address of an order once the restaurant has started cooking it." 
  },
  { 
    category: 'Payments',
    question: "Why was my card declined?", 
    answer: "Please ensure your card is activated for online purchases and has sufficient funds. If the problem persists, try using Cash on Delivery or contact your bank." 
  }
];

export function HelpAndSupport({ onBack }: { onBack?: () => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
    
    // Simulate sending ticket
    setTimeout(() => {
      setSubmitted(false);
      setMessage('');
      alert("Message sent! Our support team will reply to your email shortly.");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans animate-in fade-in slide-in-from-right-2 duration-300">
      
      {/* Header */}
      <div className="bg-slate-900 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
          )}
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-orange-400" /> Help & Support
          </h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">
        
        {/* Urgent Help Section */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-0 shadow-sm bg-white text-slate-900 overflow-hidden relative group cursor-pointer active:scale-95 transition-all hover:border-orange-200 border-2 border-transparent">
             <CardContent className="p-5 flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <p className="font-bold text-sm">Active Order</p>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">Issue with food?</p>
             </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-orange-500 text-white overflow-hidden relative group cursor-pointer active:scale-95 transition-all hover:bg-orange-600">
             <CardContent className="p-5 flex flex-col items-center text-center">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <p className="font-bold text-sm">Live Chat</p>
                <p className="text-[10px] text-orange-100 mt-1 uppercase tracking-wider font-bold flex items-center gap-1 justify-center">
                  <Clock className="w-3 h-3" /> 2 min wait
                </p>
             </CardContent>
          </Card>
        </div>

        {/* Search FAQs */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input 
            placeholder="Search for help..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 py-7 border-0 shadow-sm rounded-2xl text-base font-medium focus:ring-2 focus:ring-orange-500 bg-white"
          />
        </div>

        {/* FAQ List */}
        <div className="space-y-3">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2 px-1 mb-4">
            <HelpCircle className="w-5 h-5 text-orange-500" /> Common Questions
          </h3>
          
          {filteredFaqs.map((faq, i) => (
            <Card key={i} className="border-0 shadow-sm rounded-2xl overflow-hidden group bg-white">
              <details className="group marker:hidden">
                <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                  <div className="flex flex-col gap-1.5 pr-4">
                    <Badge variant="outline" className="w-fit text-[10px] uppercase tracking-wider font-bold text-orange-600 border-orange-200 bg-orange-50">
                      {faq.category}
                    </Badge>
                    <span className="font-bold text-slate-800 text-sm leading-snug">{faq.question}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-open:rotate-90 transition-transform shrink-0" />
                </summary>
                <div className="px-5 pb-5 pt-0 text-sm text-slate-500 leading-relaxed border-t border-slate-50 mt-2 bg-slate-50/50">
                  {faq.answer}
                </div>
              </details>
            </Card>
          ))}
          
          {filteredFaqs.length === 0 && (
            <div className="text-center py-8">
              <p className="text-slate-400 font-medium">No results found for "{searchQuery}"</p>
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="pt-4">
          <Card className="border-0 shadow-md rounded-3xl bg-white overflow-hidden">
            <div className="bg-slate-900 p-5 flex items-center gap-3 text-white">
              <Mail className="w-5 h-5 text-orange-400" />
              <h3 className="font-bold">Leave us a Message</h3>
            </div>
            <CardContent className="p-6">
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <textarea 
                  placeholder="How can we help you today?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full min-h-[120px] p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all text-sm font-medium resize-none"
                />
                <Button 
                  type="submit" 
                  disabled={submitted || !message.trim()}
                  className="w-full py-6 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-base shadow-lg shadow-orange-500/20 transition-all"
                >
                  {submitted ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}