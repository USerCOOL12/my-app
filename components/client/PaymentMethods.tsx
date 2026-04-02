import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  CreditCard, 
  Wallet, 
  Banknote, 
  Plus, 
  Trash2, 
  CheckCircle2,
  ShieldCheck,
  Star
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface SavedCard {
  id: string;
  brand: 'visa' | 'mastercard' | 'unknown';
  last4: string;
  expMonth: string;
  expYear: string;
  isDefault: boolean;
}

export function CustomerPaymentMethods({ onBack }: { onBack?: () => void }) {
  const [cards, setCards] = useState<SavedCard[]>([
    { id: '1', brand: 'visa', last4: '4242', expMonth: '12', expYear: '25', isDefault: true },
    { id: '2', brand: 'mastercard', last4: '8899', expMonth: '08', expYear: '24', isDefault: false },
  ]);
  
  const [useCashDefault, setUseCashDefault] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // New Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  // ─── Formatters ─────────────────────────────────────────────────────────────
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    if (formatted.length <= 19) setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2, 4)}`);
    } else {
      setExpiry(value);
    }
  };

  const getCardBrand = (num: string) => {
    if (num.startsWith('4')) return 'visa';
    if (num.startsWith('5')) return 'mastercard';
    return 'unknown';
  };

  // ─── Actions ────────────────────────────────────────────────────────────────
  const handleSetDefaultCard = (id: string) => {
    setUseCashDefault(false);
    setCards(cards.map(c => ({ ...c, isDefault: c.id === id })));
  };

  const handleSetCashDefault = () => {
    setCards(cards.map(c => ({ ...c, isDefault: false })));
    setUseCashDefault(true);
  };

  const handleDeleteCard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  const handleSaveCard = () => {
    if (cardNumber.length < 19 || expiry.length < 5 || cvv.length < 3 || !cardName) return;
    
    setIsSaving(true);
    setTimeout(() => {
      const newCard: SavedCard = {
        id: Math.random().toString(),
        brand: getCardBrand(cardNumber),
        last4: cardNumber.slice(-4),
        expMonth: expiry.split('/')[0],
        expYear: expiry.split('/')[1],
        isDefault: cards.length === 0 && !useCashDefault,
      };
      
      setCards([...cards, newCard]);
      setShowAddCard(false);
      setIsSaving(false);
      
      // Reset form
      setCardNumber(''); setCardName(''); setExpiry(''); setCvv('');
    }, 1500);
  };

  const displayBrand = getCardBrand(cardNumber);

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans animate-in fade-in slide-in-from-right-2 duration-300">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
          )}
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" /> Payment Methods
          </h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">
        
        {/* Cash on Delivery Section */}
        <div>
          <h3 className="font-bold text-slate-900 text-lg mb-3">Pay on Arrival</h3>
          <Card 
            onClick={handleSetCashDefault}
            className={`border-2 rounded-2xl cursor-pointer transition-all overflow-hidden ${
              useCashDefault ? 'border-emerald-500 shadow-md shadow-emerald-500/10' : 'border-slate-200 hover:border-emerald-300'
            }`}
          >
            <CardContent className="p-0">
              <div className={`p-5 flex items-center justify-between ${useCashDefault ? 'bg-emerald-50/50' : 'bg-white'}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${useCashDefault ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                    <Banknote className={`w-6 h-6 ${useCashDefault ? 'text-emerald-600' : 'text-slate-500'}`} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">Cash on Delivery</h4>
                    <p className="text-sm text-slate-500 font-medium">Pay driver with exact change</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  useCashDefault ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'
                }`}>
                  {useCashDefault && <CheckCircle2 className="w-4 h-4 text-white" />}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Saved Cards Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 text-lg">Saved Cards</h3>
            <ShieldCheck className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-3">
            {cards.map(card => (
              <Card 
                key={card.id} 
                onClick={() => handleSetDefaultCard(card.id)}
                className={`border-2 rounded-2xl cursor-pointer transition-all relative overflow-hidden group ${
                  card.isDefault && !useCashDefault ? 'border-indigo-500 shadow-md shadow-indigo-500/10' : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                {/* Visual Gradient Background for Cards */}
                <div className={`absolute right-0 top-0 bottom-0 w-32 opacity-10 ${
                  card.brand === 'visa' ? 'bg-gradient-to-l from-blue-600 to-transparent' : 
                  card.brand === 'mastercard' ? 'bg-gradient-to-l from-orange-500 to-transparent' : 'bg-slate-200'
                }`}></div>

                <CardContent className="p-0 relative z-10">
                  <div className={`p-5 flex items-center justify-between ${card.isDefault && !useCashDefault ? 'bg-indigo-50/30' : 'bg-white'}`}>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-8 bg-slate-100 rounded flex items-center justify-center border border-slate-200">
                        {card.brand === 'visa' ? (
                          <span className="font-black text-blue-700 italic text-lg tracking-tighter">VISA</span>
                        ) : card.brand === 'mastercard' ? (
                          <div className="flex">
                            <div className="w-4 h-4 rounded-full bg-red-500/80 mix-blend-multiply"></div>
                            <div className="w-4 h-4 rounded-full bg-yellow-500/80 -ml-1.5 mix-blend-multiply"></div>
                          </div>
                        ) : (
                          <CreditCard className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
                          •••• {card.last4}
                          {card.isDefault && !useCashDefault && (
                            <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-0 px-1.5 py-0 text-[10px] uppercase">Default</Badge>
                          )}
                        </h4>
                        <p className="text-sm text-slate-500 font-medium">Expires {card.expMonth}/{card.expYear}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteCard(card.id); }}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        card.isDefault && !useCashDefault ? 'border-indigo-500 bg-indigo-500' : 'border-slate-300'
                      }`}>
                        {card.isDefault && !useCashDefault && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button
              onClick={() => setShowAddCard(true)}
              variant="outline"
              className="w-full py-6 rounded-2xl border-2 border-dashed border-slate-300 text-slate-600 font-bold hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" /> Add New Card
            </Button>
          </div>
        </div>

        <div className="text-center pt-6 pb-4">
           <p className="text-xs text-slate-400 font-medium flex items-center justify-center gap-1">
             <ShieldCheck className="w-4 h-4" /> Payments are 100% secure & encrypted
           </p>
        </div>
      </div>

      {/* ── Add Card Modal ─────────────────────────────────────────────────── */}
      <Dialog open={showAddCard} onOpenChange={setShowAddCard}>
        <DialogContent className="max-w-md bg-slate-50 p-0 border-0 overflow-hidden rounded-3xl">
          <div className="p-6 bg-white border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-900">Add Credit or Debit Card</DialogTitle>
          </div>

          <div className="p-6 space-y-6">
            
            {/* Interactive Visual Card */}
            <div className={`w-full h-48 rounded-2xl p-6 flex flex-col justify-between shadow-xl transition-all duration-500 relative overflow-hidden text-white ${
              displayBrand === 'visa' ? 'bg-gradient-to-br from-blue-700 to-blue-900' :
              displayBrand === 'mastercard' ? 'bg-gradient-to-br from-slate-800 to-black' :
              'bg-gradient-to-br from-slate-400 to-slate-600'
            }`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
              
              <div className="flex justify-between items-start relative z-10">
                <div className="w-12 h-8 bg-white/20 rounded flex items-center justify-center backdrop-blur-sm border border-white/10">
                  {displayBrand === 'visa' ? <span className="font-black italic text-lg tracking-tighter">VISA</span> :
                   displayBrand === 'mastercard' ? (
                    <div className="flex">
                      <div className="w-4 h-4 rounded-full bg-red-500/80"></div>
                      <div className="w-4 h-4 rounded-full bg-yellow-500/80 -ml-1.5 mix-blend-screen"></div>
                    </div>
                   ) : <CreditCard className="w-5 h-5 opacity-50" />}
                </div>
              </div>

              <div className="relative z-10">
                <p className="font-mono text-xl tracking-[0.2em] mb-2 opacity-90 drop-shadow-md">
                  {cardNumber || '•••• •••• •••• ••••'}
                </p>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest opacity-60 font-bold mb-0.5">Cardholder</p>
                    <p className="font-medium tracking-wide truncate max-w-[150px] uppercase text-sm drop-shadow-md">
                      {cardName || 'YOUR NAME'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest opacity-60 font-bold mb-0.5">Expires</p>
                    <p className="font-mono tracking-widest text-sm drop-shadow-md">{expiry || 'MM/YY'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Card Number</Label>
                <Input
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="0000 0000 0000 0000"
                  className="py-6 border-2 border-slate-200 rounded-xl font-mono text-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                />
              </div>
              
              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Name on Card</Label>
                <Input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="JOHN DOE"
                  className="py-6 border-2 border-slate-200 rounded-xl uppercase font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Expiry Date</Label>
                  <Input
                    value={expiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    maxLength={5}
                    className="py-6 border-2 border-slate-200 rounded-xl font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-center"
                  />
                </div>
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">CVV</Label>
                  <Input
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    type="password"
                    placeholder="123"
                    className="py-6 border-2 border-slate-200 rounded-xl font-mono focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-center"
                  />
                </div>
              </div>
            </div>

            <Button
              onClick={handleSaveCard}
              disabled={isSaving || cardNumber.length < 19 || expiry.length < 5 || cvv.length < 3 || !cardName}
              className="w-full py-6 text-lg font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-xl shadow-slate-900/20 transition-all"
            >
              {isSaving ? (
                <span className="flex items-center gap-2"><span className="animate-pulse">Securing Card...</span></span>
              ) : (
                <span className="flex items-center gap-2"><ShieldCheck className="w-5 h-5"/> Save Card securely</span>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}