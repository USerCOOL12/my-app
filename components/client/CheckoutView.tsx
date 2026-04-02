import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import { PaymentService, paymentMethods, calculateOrderTotals } from '@/lib/payment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  MapPin, 
  CreditCard, 
  Building2, 
  Wallet, 
  Banknote,
  Check,
  Loader2,
  Tag,
  Truck,
  Clock,
  ShieldCheck,
  ChevronRight,
  HeartHandshake,
  CheckCircle2,
  FileText
} from 'lucide-react';
import type { PaymentMethod } from '@/types';

interface CheckoutViewProps {
  onBack: () => void;
  onOrderComplete: (orderId: string) => void;
}

export function CheckoutView({ onBack, onOrderComplete }: CheckoutViewProps) {
  const { profile } = useAuth();
  const { cart, clearCart } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'address' | 'payment'>('address');
  
  // Address state
  const [deliveryAddress, setDeliveryAddress] = useState(profile?.address || '');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  
  // Payment state
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('card');
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [tipAmount, setTipAmount] = useState(0);
  
  // Confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

  const totals = calculateOrderTotals(
    cart.subtotal,
    cart.delivery_fee,
    tipAmount,
    promoDiscount,
    selectedPayment
  );

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    
    setIsApplyingPromo(true);
    // Simulate promo validation
    setTimeout(() => {
      if (promoCode.toUpperCase() === 'KASI50') {
        setPromoDiscount(cart.subtotal * 0.5);
        setError(null);
      } else {
        setError('Invalid promo code');
      }
      setIsApplyingPromo(false);
    }, 1000);
  };

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      setError('Please enter a delivery address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create order
      const orderData = {
        client_id: profile?.id,
        store_id: cart.store_id,
        items: cart.items.map(item => ({
          product_id: item.product.id,
          product_name: item.product.name,
          product_image: item.product.image_url,
          quantity: item.quantity,
          unit_price: item.total_price / item.quantity,
          total_price: item.total_price,
          selected_options: item.selected_options,
          special_instructions: item.special_instructions,
        })),
        subtotal: cart.subtotal,
        delivery_fee: cart.delivery_fee,
        service_fee: cart.service_fee,
        tip_amount: tipAmount,
        discount_amount: promoDiscount,
        total_amount: totals.total,
        delivery_address: deliveryAddress,
        delivery_instructions: deliveryInstructions,
        pickup_address: 'Store Address', // Would come from store
        pickup_latitude: -26.2041,
        pickup_longitude: 28.0473,
        delivery_latitude: -26.2041,
        delivery_longitude: 28.0473,
        status: 'pending',
        payment_status: 'pending',
        payment_method: selectedPayment,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (orderError) throw orderError;

      // Process payment based on method
      let paymentSuccess = false;
      
      switch (selectedPayment) {
        case 'card':
          paymentSuccess = true;
          break;
        case 'wallet':
          if (profile?.id) {
            const result = await PaymentService.processWalletPayment(order, profile.id);
            paymentSuccess = result.success;
            if (!result.success) throw new Error(result.error);
          }
          break;
        case 'cash':
        case 'eft':
          paymentSuccess = true;
          break;
      }

      if (paymentSuccess) {
        await supabase
          .from('orders')
          .update({ 
            payment_status: selectedPayment === 'cash' ? 'pending' : 'completed',
            status: 'payment_confirmed'
          })
          .eq('id', order.id);

        setCreatedOrderId(order.id);
        setShowConfirmDialog(true);
        clearCart();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to place order');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrderConfirmed = () => {
    setShowConfirmDialog(false);
    if (createdOrderId) {
      onOrderComplete(createdOrderId);
    }
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'card': return CreditCard;
      case 'eft': return Building2;
      case 'wallet': return Wallet;
      case 'cash': return Banknote;
      default: return CreditCard;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans animate-in fade-in duration-300">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-white sticky top-0 z-20 shadow-sm border-b border-slate-100">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={step === 'payment' ? () => setStep('address') : onBack}
              className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-900">Checkout</h2>
          </div>
          <span className="text-sm font-bold text-orange-500">R{totals.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6">
        
        {/* Animated Progress Steps */}
        <div className="flex items-center justify-center mb-8 relative">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-1.5 bg-slate-200 rounded-full -z-10 overflow-hidden">
            <div className={`h-full bg-orange-500 transition-all duration-500 ease-out ${step === 'payment' ? 'w-full' : 'w-0'}`} />
          </div>
          
          <div className={`flex flex-col items-center gap-1.5 z-10 transition-colors duration-300 ${step === 'address' ? 'text-orange-600' : 'text-slate-400'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm border-2 transition-colors duration-300 ${
              step === 'payment' ? 'bg-orange-500 border-orange-500 text-white' : 
              step === 'address' ? 'bg-white border-orange-500' : 'bg-white border-slate-200'
            }`}>
              {step === 'payment' ? <Check className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">Address</span>
          </div>

          <div className="w-24"></div>

          <div className={`flex flex-col items-center gap-1.5 z-10 transition-colors duration-300 ${step === 'payment' ? 'text-orange-600' : 'text-slate-400'}`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm border-2 transition-colors duration-300 ${
              step === 'payment' ? 'bg-white border-orange-500' : 'bg-white border-slate-200'
            }`}>
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">Payment</span>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-rose-50 border-rose-200 text-rose-800 rounded-2xl animate-in shake">
            <AlertDescription className="font-medium">{error}</AlertDescription>
          </Alert>
        )}

        {step === 'address' ? (
          
          /* ── ADDRESS STEP ─────────────────────────────────────────────────── */
          <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
            <Card className="border-0 shadow-sm rounded-3xl overflow-hidden bg-white">
              <div className="bg-orange-50 p-4 border-b border-orange-100 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-orange-900">Where are we delivering?</h3>
              </div>
              <CardContent className="p-6 space-y-5">
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Full Address</Label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g., 123 Vilakazi Street, Soweto"
                    className="w-full p-4 border-2 border-slate-100 rounded-xl resize-none focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-slate-900 bg-slate-50 hover:bg-white"
                    rows={3}
                  />
                </div>
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Delivery Instructions <span className="text-slate-400 normal-case font-medium">(Optional)</span></Label>
                  <textarea
                    value={deliveryInstructions}
                    onChange={(e) => setDeliveryInstructions(e.target.value)}
                    placeholder="e.g., Ring the bell, beware of the dog..."
                    className="w-full p-4 border-2 border-slate-100 rounded-xl resize-none focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-slate-900 bg-slate-50 hover:bg-white"
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setStep('payment')}
              className="w-full py-7 text-lg font-bold rounded-2xl bg-orange-500 hover:bg-orange-600 text-white shadow-xl shadow-orange-500/20 flex items-center justify-between px-6 transition-all"
              disabled={!deliveryAddress.trim()}
            >
              <span>Continue to Payment</span>
              <ChevronRight className="w-6 h-6" />
            </Button>
          </div>

        ) : (

          /* ── PAYMENT STEP ─────────────────────────────────────────────────── */
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            
            {/* Payment Methods */}
            <Card className="border-0 shadow-sm rounded-3xl bg-white overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-slate-600" />
                <h3 className="font-bold text-slate-900">Select Payment Method</h3>
              </div>
              <CardContent className="p-4 space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = getPaymentIcon(method.id as PaymentMethod);
                  const isSelected = selectedPayment === method.id;
                  
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedPayment(method.id as PaymentMethod)}
                      className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all duration-200 group ${
                        isSelected ? 'border-orange-500 bg-orange-50/50 shadow-sm' : 'border-slate-100 hover:border-orange-200 bg-white'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-orange-100 group-hover:text-orange-500'
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      
                      <div className="flex-1 text-left px-4">
                        <p className={`font-bold ${isSelected ? 'text-orange-900' : 'text-slate-900'}`}>{method.name}</p>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">{method.description}</p>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        {method.processingFee > 0 && (
                          <Badge variant="outline" className="text-[10px] text-slate-500 border-slate-200 bg-slate-50">+R{method.processingFee}</Badge>
                        )}
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected ? 'border-orange-500 bg-orange-500' : 'border-slate-200'
                        }`}>
                          {isSelected && <Check className="w-4 h-4 text-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Promo Code */}
              <Card className="border-0 shadow-sm rounded-3xl bg-white">
                <CardContent className="p-5">
                  <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Tag className="w-4 h-4 text-orange-500" /> Promo Code
                  </h3>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. KASI50"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="flex-1 uppercase font-bold border-2 border-slate-100 rounded-xl focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500"
                    />
                    <Button
                      onClick={handleApplyPromo}
                      disabled={!promoCode.trim() || isApplyingPromo}
                      className="rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white px-6"
                    >
                      {isApplyingPromo ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                    </Button>
                  </div>
                  {promoDiscount > 0 && (
                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> -R{promoDiscount.toFixed(2)} Applied
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Tip Driver */}
              <Card className="border-0 shadow-sm rounded-3xl bg-white">
                <CardContent className="p-5">
                  <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <HeartHandshake className="w-4 h-4 text-rose-500" /> Tip Driver
                  </h3>
                  <div className="flex gap-2">
                    {[0, 10, 20, 50].map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setTipAmount(amount)}
                        className={`flex-1 py-2.5 rounded-xl border-2 font-bold transition-all text-sm ${
                          tipAmount === amount
                            ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-sm'
                            : 'border-slate-100 hover:border-orange-200 text-slate-600 bg-slate-50 hover:bg-white'
                        }`}
                      >
                        {amount === 0 ? 'None' : `R${amount}`}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Receipt Summary */}
            <Card className="border-0 shadow-lg rounded-3xl bg-slate-900 text-white overflow-hidden relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
              <CardContent className="p-6 relative z-10">
                <h3 className="font-bold text-white/80 mb-4 uppercase tracking-wider text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Order Summary
                </h3>
                
                <div className="space-y-3 text-sm font-medium">
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Subtotal</span>
                    <span className="text-white">R{cart.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Delivery Fee</span>
                    <span className="text-white">R{cart.delivery_fee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Service Fee</span>
                    <span className="text-white">R{cart.service_fee.toFixed(2)}</span>
                  </div>
                  
                  {tipAmount > 0 && (
                    <div className="flex justify-between items-center text-rose-300">
                      <span>Driver Tip</span>
                      <span className="text-rose-100">+ R{tipAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  {promoDiscount > 0 && (
                    <div className="flex justify-between items-center text-emerald-400">
                      <span>Discount</span>
                      <span className="text-emerald-300">- R{promoDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  {totals.processingFee > 0 && (
                    <div className="flex justify-between items-center text-slate-300">
                      <span>Processing Fee</span>
                      <span className="text-white">R{totals.processingFee.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="border-t border-white/10 pt-4 mt-4">
                    <div className="flex justify-between items-end">
                      <span className="text-slate-300 uppercase tracking-wider text-xs font-bold mb-1">Total to Pay</span>
                      <span className="text-3xl font-black text-white">R{totals.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-1 text-slate-400 text-xs font-medium pb-2">
              <ShieldCheck className="w-4 h-4" /> Payments are secure and encrypted
            </div>

            {/* Bottom Fixed Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-slate-200 z-50">
              <div className="max-w-lg mx-auto">
                <Button
                  onClick={handlePlaceOrder}
                  className="w-full py-7 text-lg font-bold rounded-2xl bg-orange-500 hover:bg-orange-600 text-white shadow-xl shadow-orange-500/20 transition-all flex items-center justify-center gap-3"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <><Loader2 className="w-6 h-6 animate-spin" /> Processing Order...</>
                  ) : (
                    <><CheckCircle2 className="w-6 h-6" /> Confirm & Pay R{totals.total.toFixed(2)}</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Success Celebration Modal */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="max-w-sm bg-white border-0 rounded-[2rem] p-0 overflow-hidden">
          <div className="bg-emerald-500 p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto relative z-10 shadow-xl shadow-emerald-900/20">
              <Check className="w-12 h-12 text-emerald-500" />
            </div>
          </div>
          <div className="p-8 text-center bg-white relative z-20 -mt-6 rounded-t-3xl">
            <DialogTitle className="text-2xl font-black text-slate-900 mb-2">Order Confirmed!</DialogTitle>
            <p className="text-slate-500 font-medium mb-8 leading-relaxed">
              Your order has been sent to the kitchen. We'll notify you the moment a driver picks it up.
            </p>
            <Button 
              onClick={handleOrderConfirmed} 
              className="w-full py-6 rounded-xl font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-lg flex items-center gap-2"
            >
              <Truck className="w-5 h-5" /> Track My Order
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}