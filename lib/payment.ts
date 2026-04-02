import type { Order, PaymentMethod } from '@/types';

// Payment configuration
const PAYFAST_MERCHANT_ID = import.meta.env.VITE_PAYFAST_MERCHANT_ID || '10000100';
const PAYFAST_MERCHANT_KEY = import.meta.env.VITE_PAYFAST_MERCHANT_KEY || '46f0cd694581a';
const PAYFAST_PASSPHRASE = import.meta.env.VITE_PAYFAST_PASSPHRASE || '';
const PAYFAST_SANDBOX = import.meta.env.VITE_PAYFAST_SANDBOX === 'true';

const PAYFAST_URL = PAYFAST_SANDBOX 
  ? 'https://sandbox.payfast.co.za/eng/process'
  : 'https://www.payfast.co.za/eng/process';

// Payment Service
export class PaymentService {
  // Generate PayFast payment URL
  static generatePayFastUrl(order: Order, returnUrl: string, cancelUrl: string, notifyUrl: string): string {
    const data = {
      merchant_id: PAYFAST_MERCHANT_ID,
      merchant_key: PAYFAST_MERCHANT_KEY,
      return_url: returnUrl,
      cancel_url: cancelUrl,
      notify_url: notifyUrl,
      name_first: order.client?.full_name?.split(' ')[0] || '',
      name_last: order.client?.full_name?.split(' ').slice(1).join(' ') || '',
      email_address: order.client?.email || '',
      cell_number: order.client?.phone || '',
      m_payment_id: order.id,
      amount: order.total_amount.toFixed(2),
      item_name: `Order #${order.order_number}`,
      item_description: `Delivery from ${order.store?.name}`,
      custom_int1: order.items.length,
      custom_str1: order.store_id,
    };

    // Generate signature
    const signature = this.generateSignature(data);
    
    // Build URL
    const params = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => {
      if (value) params.append(key, value.toString());
    });
    params.append('signature', signature);

    return `${PAYFAST_URL}?${params.toString()}`;
  }

  // Generate signature for PayFast
  private static generateSignature(data: Record<string, any>): string {
    const params = Object.entries(data)
      .filter(([_, value]) => value !== undefined && value !== null)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${encodeURIComponent(value.toString()).replace(/%20/g, '+')}`)
      .join('&');

    const signatureString = PAYFAST_PASSPHRASE 
      ? `${params}&passphrase=${encodeURIComponent(PAYFAST_PASSPHRASE)}`
      : params;

    // In a real implementation, use crypto library
    return btoa(signatureString); // Simplified for demo
  }

  // Verify PayFast ITN (Instant Transaction Notification)
  static verifyITN(payload: Record<string, string>): boolean {
    const receivedSignature = payload.signature;
    delete payload.signature;
    
    const calculatedSignature = this.generateSignature(payload);
    return receivedSignature === calculatedSignature;
  }

  // Process card payment (Stripe integration)
  static async processCardPayment(order: Order, cardToken: string): Promise<{ success: boolean; error?: string }> {
    // This would integrate with Stripe or similar
    // For demo purposes, simulating success
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ success: true });
      }, 1500);
    });
  }

  // Process EFT payment
  static async processEFTPayment(order: Order): Promise<{ success: boolean; reference: string; error?: string }> {
    // Generate unique reference
    const reference = `EFT-${Date.now()}-${order.order_number}`;
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          success: true, 
          reference,
        });
      }, 1000);
    });
  }

  // Process wallet payment
  static async processWalletPayment(order: Order, userId: string): Promise<{ success: boolean; error?: string }> {
    // Check wallet balance and deduct
    const { supabase } = await import('./supabase');
    
    const { data: wallet, error } = await supabase
      .from('wallets')
      .select('balance')
      .eq('user_id', userId)
      .single();
      
    if (error || !wallet) {
      return { success: false, error: 'Wallet not found' };
    }
    
    if (wallet.balance < order.total_amount) {
      return { success: false, error: 'Insufficient balance' };
    }
    
    // Deduct from wallet
    const { error: updateError } = await supabase
      .from('wallets')
      .update({ balance: wallet.balance - order.total_amount })
      .eq('user_id', userId);
      
    if (updateError) {
      return { success: false, error: updateError.message };
    }
    
    // Record transaction
    await supabase.from('wallet_transactions').insert({
      user_id: userId,
      type: 'debit',
      amount: order.total_amount,
      balance_after: wallet.balance - order.total_amount,
      description: `Payment for order #${order.order_number}`,
      reference: order.id,
    });
    
    return { success: true };
  }

  // Process cash payment (on delivery)
  static async processCashPayment(order: Order): Promise<{ success: boolean; error?: string }> {
    // Cash on delivery - no immediate payment processing
    return { success: true };
  }
}

// Payment method configurations
export const paymentMethods = [
  {
    id: 'card' as PaymentMethod,
    name: 'Credit/Debit Card',
    description: 'Pay securely with your card',
    icon: 'CreditCard',
    processingFee: 0,
  },
  {
    id: 'eft' as PaymentMethod,
    name: 'Instant EFT',
    description: 'Pay via online banking',
    icon: 'Building2',
    processingFee: 0,
  },
  {
    id: 'wallet' as PaymentMethod,
    name: 'Wallet',
    description: 'Pay with your wallet balance',
    icon: 'Wallet',
    processingFee: 0,
  },
  {
    id: 'cash' as PaymentMethod,
    name: 'Cash on Delivery',
    description: 'Pay when you receive your order',
    icon: 'Banknote',
    processingFee: 15, // R15 COD fee
  },
];

// Calculate order totals
export function calculateOrderTotals(
  subtotal: number,
  deliveryFee: number,
  tipAmount: number = 0,
  discountAmount: number = 0,
  paymentMethod: PaymentMethod = 'card'
): {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  tipAmount: number;
  discountAmount: number;
  processingFee: number;
  total: number;
} {
  const serviceFee = subtotal * 0.05; // 5% service fee
  const processingFee = paymentMethod === 'cash' ? 15 : 0;
  
  const total = subtotal + deliveryFee + serviceFee + tipAmount + processingFee - discountAmount;
  
  return {
    subtotal,
    deliveryFee,
    serviceFee,
    tipAmount,
    discountAmount,
    processingFee,
    total: Math.max(0, total),
  };
}

// Apply promo code
export async function validatePromoCode(code: string, orderAmount: number): Promise<{
  valid: boolean;
  discount?: number;
  error?: string;
}> {
  const { supabase } = await import('./supabase');
  
  const { data: promo, error } = await supabase
    .from('promo_codes')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('is_active', true)
    .single();
    
  if (error || !promo) {
    return { valid: false, error: 'Invalid promo code' };
  }
  
  // Check validity dates
  const now = new Date();
  const validFrom = new Date(promo.valid_from);
  const validUntil = new Date(promo.valid_until);
  
  if (now < validFrom || now > validUntil) {
    return { valid: false, error: 'Promo code has expired' };
  }
  
  // Check usage limit
  if (promo.usage_count >= promo.usage_limit) {
    return { valid: false, error: 'Promo code usage limit reached' };
  }
  
  // Check minimum order amount
  if (orderAmount < promo.min_order_amount) {
    return { valid: false, error: `Minimum order amount of R${promo.min_order_amount} required` };
  }
  
  // Calculate discount
  let discount = 0;
  if (promo.discount_type === 'percentage') {
    discount = orderAmount * (promo.discount_value / 100);
    if (promo.max_discount) {
      discount = Math.min(discount, promo.max_discount);
    }
  } else {
    discount = promo.discount_value;
  }
  
  return { valid: true, discount };
}
