import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Cart, CartItem, Product, SelectedOption } from '@/types';

interface CartContextType {
  cart: Cart;
  addToCart: (product: Product, quantity: number, selectedOptions: SelectedOption[], specialInstructions?: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getCartTotal: () => number;
}

const initialCart: Cart = {
  items: [],
  store_id: null,
  subtotal: 0,
  delivery_fee: 0,
  service_fee: 0,
  total: 0,
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(initialCart);

  const calculateTotals = (items: CartItem[], deliveryFee: number = 0): Cart => {
    const subtotal = items.reduce((sum, item) => sum + item.total_price, 0);
    const serviceFee = subtotal * 0.05; // 5% service fee
    const total = subtotal + deliveryFee + serviceFee;
    
    return {
      items,
      store_id: items.length > 0 ? items[0].product.store_id : null,
      store_name: items.length > 0 ? cart.store_name : undefined,
      subtotal,
      delivery_fee: deliveryFee,
      service_fee: serviceFee,
      total,
    };
  };

  const addToCart = useCallback((
    product: Product,
    quantity: number,
    selectedOptions: SelectedOption[],
    specialInstructions?: string
  ) => {
    setCart((prevCart) => {
      // Check if adding from different store
      if (prevCart.store_id && prevCart.store_id !== product.store_id) {
        const confirmClear = window.confirm(
          'Your cart contains items from a different store. Would you like to clear it and add this item?'
        );
        if (!confirmClear) return prevCart;
      }

      // Calculate item price with options
      const optionsPrice = selectedOptions.reduce((sum, opt) => 
        sum + opt.choices.reduce((cSum, choice) => cSum + choice.price_modifier, 0), 0
      );
      const unitPrice = product.price + optionsPrice;
      const totalPrice = unitPrice * quantity;

      const newItem: CartItem = {
        id: `${product.id}-${Date.now()}`,
        product,
        quantity,
        selected_options: selectedOptions,
        special_instructions: specialInstructions,
        total_price: totalPrice,
      };

      // Check if same item already exists
      const existingItemIndex = prevCart.items.findIndex(item => 
        item.product.id === product.id && 
        JSON.stringify(item.selected_options) === JSON.stringify(selectedOptions)
      );

      let newItems: CartItem[];
      if (existingItemIndex >= 0) {
        newItems = [...prevCart.items];
        newItems[existingItemIndex].quantity += quantity;
        newItems[existingItemIndex].total_price += totalPrice;
      } else {
        newItems = [...prevCart.items, newItem];
      }

      return calculateTotals(newItems, prevCart.delivery_fee);
    });
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prevCart) => {
      const newItems = prevCart.items.filter(item => item.id !== itemId);
      return calculateTotals(newItems, prevCart.delivery_fee);
    });
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart((prevCart) => {
      const newItems = prevCart.items.map(item => {
        if (item.id === itemId) {
          const unitPrice = item.total_price / item.quantity;
          return {
            ...item,
            quantity,
            total_price: unitPrice * quantity,
          };
        }
        return item;
      });
      return calculateTotals(newItems, prevCart.delivery_fee);
    });
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart(initialCart);
  }, []);

  const getItemCount = useCallback(() => {
    return cart.items.reduce((count, item) => count + item.quantity, 0);
  }, [cart.items]);

  const getCartTotal = useCallback(() => {
    return cart.total;
  }, [cart.total]);

  const value: CartContextType = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemCount,
    getCartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
