import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  CreditCard,
  Smartphone,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Clock,
  TrendingUp,
  Wallet,
  Edit2,
  Star,
  ShieldCheck,
  Landmark,
  Building2,
  Receipt,
  ArrowDownToLine
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type PaymentMethodType = 'bank' | 'mobile_money';

interface PaymentMethod {
  id: string;
  driver_id: string;
  type: PaymentMethodType;
  is_default: boolean;
  bank_name?: string;
  account_holder?: string;
  account_number?: string;
  branch_code?: string;
  provider?: string; 
  phone_number?: string;
  created_at: string;
}

interface PayoutRecord {
  id: string;
  driver_id: string;
  amount: number;
  status: 'pending' | 'processing' | 'paid' | 'failed';
  period_start: string;
  period_end: string;
  created_at: string;
  paid_at?: string;
}

// ─── SA Banks & Providers ─────────────────────────────────────────────────────
const SA_BANKS = [
  { name: 'ABSA Bank', code: '632005', color: 'from-red-500 to-red-700' },
  { name: 'Capitec Bank', code: '470010', color: 'from-slate-700 to-slate-900' },
  { name: 'FNB', code: '250655', color: 'from-cyan-500 to-teal-600' },
  { name: 'Nedbank', code: '198765', color: 'from-emerald-500 to-green-700' },
  { name: 'Standard Bank', code: '051001', color: 'from-blue-600 to-blue-800' },
  { name: 'African Bank', code: '430000', color: 'from-blue-400 to-blue-600' },
  { name: 'Investec', code: '580105', color: 'from-slate-800 to-black' },
  { name: 'TymeBank', code: '678910', color: 'from-yellow-400 to-orange-500' },
  { name: 'Discovery Bank', code: '679000', color: 'from-amber-500 to-amber-700' },
];

const MOBILE_PROVIDERS = ['M-Pesa', 'MTN MoMo', 'Airtel Money'];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const maskAccount = (num?: string) => num ? '•••• •••• •••• ' + num.slice(-4) : '••••';
const maskPhone = (phone?: string) => phone ? phone.slice(0, 3) + ' ••• ' + phone.slice(-4) : '••• ••••';

const statusStyle: Record<string, string> = {
  pending:    'bg-amber-100 text-amber-700 border-amber-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  paid:       'bg-emerald-100 text-emerald-700 border-emerald-200',
  failed:     'bg-rose-100 text-rose-700 border-rose-200',
};

// ═════════════════════════════════════════════════════════════════════════════
//  Main Component
// ═════════════════════════════════════════════════════════════════════════════
export function PaymentMethods({ onBack }: { onBack?: () => void }) {
  const { profile } = useAuth();
  
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [payouts, setPayouts] = useState<PayoutRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'methods' | 'history'>('methods');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addType, setAddType] = useState<PaymentMethodType>('bank');
  const [editMethod, setEditMethod] = useState<PaymentMethod | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    bank_name: '',
    account_holder: '',
    account_number: '',
    branch_code: '',
    provider: 'M-Pesa',
    phone_number: '',
  });

  useEffect(() => { fetchData(); }, [profile?.id]);

  useEffect(() => {
    const bank = SA_BANKS.find(b => b.name === form.bank_name);
    if (bank) setForm(f => ({ ...f, branch_code: bank.code }));
  }, [form.bank_name]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (!profile?.id) return;

      const [{ data: methodData }, { data: payoutData }] = await Promise.all([
        supabase.from('driver_payment_methods').select('*').eq('driver_id', profile.id).order('is_default', { ascending: false }),
        supabase.from('driver_payouts').select('*').eq('driver_id', profile.id).order('created_at', { ascending: false }).limit(20),
      ]);

      if (methodData) setMethods(methodData as PaymentMethod[]);
      if (payoutData) setPayouts(payoutData as PayoutRecord[]);
    } catch (err) {
      console.error('Error fetching payment data:', err);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = (type: PaymentMethodType) => {
    setAddType(type);
    setEditMethod(null);
    setForm({ bank_name: '', account_holder: '', account_number: '', branch_code: '', provider: 'M-Pesa', phone_number: '' });
    setShowAddModal(true);
  };

  const openEdit = (method: PaymentMethod) => {
    setEditMethod(method);
    setAddType(method.type);
    setForm({
      bank_name: method.bank_name || '',
      account_holder: method.account_holder || '',
      account_number: method.account_number || '',
      branch_code: method.branch_code || '',
      provider: method.provider || 'M-Pesa',
      phone_number: method.phone_number || '',
    });
    setShowAddModal(true);
  };

  const saveMethod = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload: Partial<PaymentMethod> = { driver_id: profile?.id, type: addType, is_default: methods.length === 0 };

      if (addType === 'bank') {
        if (!form.bank_name || !form.account_holder || !form.account_number) throw new Error('Please fill in all bank details.');
        payload.bank_name = form.bank_name; payload.account_holder = form.account_holder; payload.account_number = form.account_number; payload.branch_code = form.branch_code;
      } else {
        if (!form.phone_number) throw new Error('Please enter your mobile money number.');
        payload.provider = form.provider; payload.phone_number = form.phone_number;
      }

      if (editMethod) {
        const { error: e } = await supabase.from('driver_payment_methods').update(payload).eq('id', editMethod.id);
        if (e) throw e;
        setMethods(prev => prev.map(m => m.id === editMethod.id ? { ...m, ...payload } as PaymentMethod : m));
      } else {
        const { data, error: e } = await supabase.from('driver_payment_methods').insert([payload]).select().single();
        if (e) throw e;
        if (data) setMethods(prev => [...prev, data as PaymentMethod]);
      }

      setSuccess(editMethod ? 'Account updated securely.' : 'Account added securely.');
      setShowAddModal(false);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) { setError(err.message || 'Something went wrong'); } finally { setSaving(false); }
  };

  const setDefault = async (methodId: string) => {
    try {
      await supabase.from('driver_payment_methods').update({ is_default: false }).eq('driver_id', profile?.id);
      await supabase.from('driver_payment_methods').update({ is_default: true }).eq('id', methodId);
      setMethods(prev => prev.map(m => ({ ...m, is_default: m.id === methodId })));
      setSuccess('Primary withdrawal method updated!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) { setError(err.message); }
  };

  const deleteMethod = async (methodId: string) => {
    if (!confirm('Are you sure you want to remove this linked account?')) return;
    try {
      await supabase.from('driver_payment_methods').delete().eq('id', methodId);
      setMethods(prev => prev.filter(m => m.id !== methodId));
    } catch (err: any) { setError(err.message); }
  };

  const totalPaid = payouts.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pendingAmount = payouts.filter(p => p.status === 'pending' || p.status === 'processing').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white sticky top-0 z-10 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
          )}
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <Landmark className="w-5 h-5 text-indigo-400" /> Linked Accounts
          </h2>
        </div>

        {/* Tab Switcher */}
        <div className="max-w-lg mx-auto px-4 pb-0">
          <div className="flex gap-1 bg-slate-800 p-1 rounded-t-2xl">
            {(['methods', 'history'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-semibold rounded-t-xl transition-all ${
                  activeTab === tab
                    ? 'bg-slate-50 text-slate-900 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                {tab === 'methods' ? 'Linked Accounts' : 'Payout Ledger'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-5">
        
        {/* Alerts */}
        {error && (
          <Alert variant="destructive" className="border-rose-200 bg-rose-50 text-rose-800">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription className="font-medium ml-2">{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <AlertDescription className="font-medium ml-2">{success}</AlertDescription>
          </Alert>
        )}

        {/* ── TAB: Methods ──────────────────────────────────────────────── */}
        {activeTab === 'methods' && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Stats strip */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-50 rounded-bl-full -z-0"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 relative z-10">Total Cashed Out</p>
                <p className="text-2xl font-black text-slate-900 relative z-10">R{totalPaid.toFixed(2)}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-amber-50 rounded-bl-full -z-0"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 relative z-10">Processing</p>
                <p className="text-2xl font-black text-slate-900 relative z-10">R{pendingAmount.toFixed(2)}</p>
              </div>
            </div>

            {/* Methods list */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <div key={i} className="bg-slate-200 rounded-2xl p-4 animate-pulse h-32" />)}
              </div>
            ) : methods.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-10 h-10 text-slate-300" />
                </div>
                <p className="font-bold text-slate-900 text-lg">No Linked Accounts</p>
                <p className="text-sm text-slate-500 mt-2 px-6">Add a bank account or mobile money wallet to start withdrawing your earnings securely.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {methods.map(method => (
                  <MethodCard
                    key={method.id}
                    method={method}
                    onSetDefault={() => setDefault(method.id)}
                    onEdit={() => openEdit(method)}
                    onDelete={() => deleteMethod(method.id)}
                  />
                ))}
              </div>
            )}

            {/* Add buttons */}
            <h3 className="text-sm font-bold text-slate-900 mt-8 mb-3 uppercase tracking-wider">Link New Account</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => openAdd('bank')}
                className="flex flex-col items-center justify-center gap-2 py-6 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                  <Landmark className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold">Bank Account</span>
              </button>
              <button
                onClick={() => openAdd('mobile_money')}
                className="flex flex-col items-center justify-center gap-2 py-6 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:border-emerald-400 hover:text-emerald-600 hover:shadow-md transition-all group"
              >
                <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-emerald-50 transition-colors">
                  <Smartphone className="w-5 h-5" />
                </div>
                <span className="text-sm font-bold">Mobile Money</span>
              </button>
            </div>
            
            {/* Security Footer */}
            <div className="flex items-center justify-center gap-2 mt-8 text-slate-400">
              <ShieldCheck className="w-4 h-4" />
              <p className="text-xs font-medium">Bank-grade 256-bit encryption</p>
            </div>
          </div>
        )}

        {/* ── TAB: Payout History ───────────────────────────────────────── */}
        {activeTab === 'history' && (
          <div className="animate-in fade-in slide-in-from-right-2 duration-300">
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse h-24" />)}
              </div>
            ) : payouts.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-10 h-10 text-slate-300" />
                </div>
                <p className="font-bold text-slate-900 text-lg">No Transactions Found</p>
                <p className="text-sm text-slate-500 mt-2 px-8">
                  Your withdrawal history and weekly payout statements will appear here.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-700 text-sm">Transaction Ledger</h3>
                  <ArrowDownToLine className="w-4 h-4 text-slate-400" />
                </div>
                <div className="divide-y divide-slate-100">
                  {payouts.map(payout => (
                    <PayoutCard key={payout.id} payout={payout} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ───────────────────────────────────────────────── */}
      <Dialog open={showAddModal} onOpenChange={() => setShowAddModal(false)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-slate-50 p-0 border-0 overflow-hidden rounded-3xl">
          
          <div className={`p-6 text-white ${addType === 'bank' ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
            <DialogHeader>
              <DialogTitle className="text-white text-xl flex items-center gap-2">
                {addType === 'bank' ? <Landmark className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
                {editMethod ? 'Update Details' : `Link ${addType === 'bank' ? 'Bank Account' : 'Mobile Wallet'}`}
              </DialogTitle>
              <p className="text-white/80 text-sm mt-1">Enter your details exactly as they appear on your account.</p>
            </DialogHeader>
          </div>

          <div className="p-6 bg-white">
            {!editMethod && (
              <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                {(['bank', 'mobile_money'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setAddType(t)}
                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                      addType === t
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {t === 'bank' ? 'Bank' : 'Mobile Money'}
                  </button>
                ))}
              </div>
            )}

            {addType === 'bank' ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Select Bank</label>
                  <select
                    value={form.bank_name}
                    onChange={e => setForm(f => ({ ...f, bank_name: e.target.value }))}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all bg-slate-50"
                  >
                    <option value="">-- Choose your bank --</option>
                    {SA_BANKS.map(b => <option key={b.code} value={b.name}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Account Holder</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={form.account_holder}
                    onChange={e => setForm(f => ({ ...f, account_holder: e.target.value.toUpperCase() }))}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-medium focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Account Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 1234567890"
                    value={form.account_number}
                    onChange={e => setForm(f => ({ ...f, account_number: e.target.value.replace(/\D/g, '') }))}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-mono text-lg tracking-widest focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Branch Code</label>
                  <input
                    type="text"
                    value={form.branch_code}
                    readOnly
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-500 font-mono bg-slate-100 cursor-not-allowed"
                  />
                  <p className="text-xs text-slate-400 mt-1 pl-1">Automatically filled based on bank selection.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Provider</label>
                  <div className="grid grid-cols-3 gap-2">
                    {MOBILE_PROVIDERS.map(p => (
                      <button
                        key={p}
                        onClick={() => setForm(f => ({ ...f, provider: p }))}
                        className={`py-3 rounded-xl text-xs font-bold border-2 transition-all ${
                          form.provider === p
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-500 shadow-sm'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 block">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 071 234 5678"
                    value={form.phone_number}
                    onChange={e => setForm(f => ({ ...f, phone_number: e.target.value.replace(/\D/g, '') }))}
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-mono text-lg tracking-widest focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-center gap-2 text-rose-700 text-sm font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            <Button
              onClick={saveMethod}
              disabled={saving}
              className={`w-full py-6 mt-6 text-lg font-bold rounded-xl shadow-md transition-all ${
                addType === 'bank'
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20'
              } text-white`}
            >
              {saving ? (
                <span className="flex items-center gap-2"><span className="animate-spin">⏳</span> Securing details...</span>
              ) : (
                <span className="flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> {editMethod ? 'Update Account' : 'Link Account Securely'}</span>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── MethodCard ───────────────────────────────────────────────────────────────
function MethodCard({
  method,
  onSetDefault,
  onEdit,
  onDelete,
}: {
  method: PaymentMethod;
  onSetDefault: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isBank = method.type === 'bank';
  // Try to find the bank color, default to slate
  const bankStyle = SA_BANKS.find(b => b.name === method.bank_name)?.color || 'from-slate-700 to-slate-900';
  
  return (
    <div className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${method.is_default ? 'ring-4 ring-indigo-500 ring-offset-2 scale-[1.02] shadow-xl' : 'shadow-md hover:shadow-lg'}`}>
      
      {/* Credit Card Graphic Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${isBank ? bankStyle : 'from-emerald-600 to-teal-800'} opacity-100`}></div>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
      
      {method.is_default && (
        <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg shadow-sm z-10 flex items-center gap-1">
          <Star className="w-3 h-3 fill-white" /> Primary
        </div>
      )}

      <div className="relative p-6 text-white z-10">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20">
            {isBank ? <Building2 className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
            <span className="font-bold tracking-wide text-sm drop-shadow-sm">
              {isBank ? method.bank_name : method.provider}
            </span>
          </div>
          
          <div className="flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-lg border border-white/10">
            <button onClick={onEdit} className="p-2 hover:bg-white/20 transition-colors rounded-l-lg" title="Edit">
              <Edit2 className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-white/20"></div>
            <button onClick={onDelete} className="p-2 hover:bg-rose-500/80 transition-colors rounded-r-lg" title="Delete">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="font-mono text-xl tracking-widest drop-shadow-md">
            {isBank ? maskAccount(method.account_number) : maskPhone(method.phone_number)}
          </p>
          <p className="text-sm font-medium text-white/80 uppercase tracking-widest">
            {isBank ? method.account_holder : 'MOBILE WALLET'}
          </p>
        </div>
      </div>

      {!method.is_default && (
        <button
          onClick={onSetDefault}
          className="relative w-full py-3 bg-black/30 hover:bg-black/50 backdrop-blur-md text-xs font-bold text-white uppercase tracking-widest transition-colors flex items-center justify-center gap-2 z-10 border-t border-white/10"
        >
          Make Primary Account
        </button>
      )}
    </div>
  );
}

// ─── PayoutCard ───────────────────────────────────────────────────────────────
function PayoutCard({ payout }: { payout: PayoutRecord }) {
  const date = new Date(payout.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = new Date(payout.created_at).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
  
  return (
    <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
          <ArrowDownToLine className="w-5 h-5 text-slate-500 group-hover:text-indigo-600" />
        </div>
        <div>
          <p className="font-bold text-slate-900 text-base">Withdrawal</p>
          <p className="text-xs text-slate-500 font-medium mt-0.5">{date} • {time}</p>
        </div>
      </div>
      
      <div className="text-right">
        <p className="font-black text-slate-900 text-lg">-R{payout.amount.toFixed(2)}</p>
        <Badge className={`mt-1 border ${statusStyle[payout.status]}`}>
          {payout.status.toUpperCase()}
        </Badge>
      </div>
    </div>
  );
}