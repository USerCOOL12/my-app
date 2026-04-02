import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  FileText, 
  Scale, 
  ShoppingBag, 
  Wallet, 
  Clock 
} from 'lucide-react';

export function TermsAndConditions({ onBack }: { onBack?: () => void }) {
  const lastUpdated = "October 15, 2023";

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans animate-in fade-in slide-in-from-right-2 duration-300">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onBack && (
              <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-300" />
              </button>
            )}
            <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-400" /> Legal
            </h2>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">
        
        {/* Title Section */}
        <div className="text-center space-y-3 mb-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-2">
            <Scale className="w-8 h-8 text-orange-500" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Terms & Conditions</h1>
          <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-bold border-0">
            Last Updated: {lastUpdated}
          </Badge>
          <p className="text-sm text-slate-500 font-medium">
            Please read these terms carefully. By using the Kasi Delivery Customer App, you agree to the following conditions.
          </p>
        </div>

        {/* Document Sections */}
        <div className="space-y-4">
          
          <SectionCard icon={ShoppingBag} title="1. Placing Orders" color="text-emerald-600" bgColor="bg-emerald-100">
            <p>
              When you place an order through Kasi Delivery, you enter into a direct agreement with the restaurant. Once an order is accepted by the restaurant and they begin preparing it, it <strong>cannot be cancelled</strong>.
            </p>
          </SectionCard>

          <SectionCard icon={Clock} title="2. Delivery Times" color="text-blue-600" bgColor="bg-blue-100">
            <p>
              Estimated delivery times are exactly that—estimates. Delivery times may be affected by traffic, weather conditions, or restaurant preparation delays. Kasi Delivery and its drivers will make every reasonable effort to deliver your food within the estimated window.
            </p>
          </SectionCard>

          <SectionCard icon={Wallet} title="3. Payments & Refunds" color="text-orange-600" bgColor="bg-orange-100">
            <p>
              All prices shown include VAT. If you select "Cash on Delivery," you must provide the exact amount to the driver. 
            </p>
            <p className="mt-2">
              Refunds are issued at the sole discretion of Kasi Delivery. If an item is missing or severely damaged, you must report it within 2 hours of delivery via the Help & Support center, including photographic evidence.
            </p>
          </SectionCard>

          <SectionCard icon={FileText} title="4. User Conduct" color="text-purple-600" bgColor="bg-purple-100">
            <p>
              You agree to treat our delivery drivers with respect. Any form of abuse, harassment, or fraudulent activity (such as falsely claiming an order was not delivered) will result in immediate termination of your account and a permanent ban from the platform.
            </p>
          </SectionCard>

        </div>

        {/* Footer Acknowledgement */}
        <div className="pt-8 pb-4 text-center">
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
            End of Document
          </p>
        </div>

      </div>
    </div>
  );
}

// ─── Section Card Helper ──────────────────────────────────────────────────────
function SectionCard({ icon: Icon, title, children, color, bgColor }: any) {
  return (
    <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 ${bgColor} rounded-xl flex items-center justify-center shrink-0`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <h3 className="font-bold text-slate-900 text-lg">{title}</h3>
        </div>
        <div className="text-sm text-slate-600 leading-relaxed font-medium">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}