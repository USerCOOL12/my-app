import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  FileText, 
  Scale, 
  ShieldCheck, 
  Wallet, 
  AlertTriangle 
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
              <FileText className="w-5 h-5 text-indigo-400" /> Legal
            </h2>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">
        
        {/* Title Section */}
        <div className="text-center space-y-3 mb-8">
          <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-2">
            <Scale className="w-8 h-8 text-slate-600" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Terms & Conditions</h1>
          <Badge variant="secondary" className="bg-slate-200 text-slate-600 font-medium">
            Last Updated: {lastUpdated}
          </Badge>
          <p className="text-sm text-slate-500 px-4">
            Please read these terms carefully. By using the Kasi Delivery Driver App, you agree to the following conditions.
          </p>
        </div>

        {/* Document Sections */}
        <div className="space-y-4">
          
          <SectionCard icon={ShieldCheck} title="1. Independent Contractor Status" color="text-emerald-600" bgColor="bg-emerald-100">
            <p>
              As a driver on the Kasi Delivery platform, you are an independent contractor, not an employee. You have the freedom to choose your own hours, accept or reject delivery requests, and use your own vehicle. You are solely responsible for your own taxes, fuel, and vehicle maintenance.
            </p>
          </SectionCard>

          <SectionCard icon={Wallet} title="2. Platform Fees & Payouts" color="text-indigo-600" bgColor="bg-indigo-100">
            <p>
              Kasi Delivery charges a <strong>30% platform fee</strong> on all delivery fees collected from customers. You retain <strong>70% of the delivery fee</strong> plus 100% of any tips provided by the customer.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-600">
              <li>Earnings are calculated automatically.</li>
              <li>Payouts are processed weekly on Mondays.</li>
              <li>A minimum balance of R50 is required to trigger an automatic payout.</li>
            </ul>
          </SectionCard>

          <SectionCard icon={AlertTriangle} title="3. Safety & Compliance" color="text-amber-600" bgColor="bg-amber-100">
            <p>
              You must maintain a valid driver's license, vehicle registration, and active motor insurance at all times while operating on the platform. Failure to keep these documents up to date will result in temporary suspension of your account.
            </p>
            <p className="mt-2">
              Reckless driving, driving under the influence, or inappropriate behavior towards customers or restaurant partners will result in immediate and permanent deactivation.
            </p>
          </SectionCard>

          <SectionCard icon={FileText} title="4. Order Handling" color="text-blue-600" bgColor="bg-blue-100">
            <p>
              Once you accept an order, you agree to deliver it directly to the customer without unnecessary delays. If an order is damaged during transit due to negligence, the cost may be deducted from your earnings. If you cannot complete a delivery due to an emergency, you must contact Support immediately.
            </p>
          </SectionCard>

        </div>

        {/* Footer Acknowledgement */}
        <div className="pt-8 pb-4 text-center">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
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
        <div className="text-sm text-slate-600 leading-relaxed">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}