import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Order, OrderStatus } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

export function useOrders() {
  const { user, profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!user?.id || !profile?.role) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const role = profile.role === 'driver' ? 'driver' : 'client';
      const { data, error } = await supabase
        .from('orders')
        .select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)')
        .eq(role === 'driver' ? 'driver_id' : 'client_id', user.id)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setOrders(data as Order[] || []);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, profile?.role]);

  const fetchOrderById = useCallback(async (orderId: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)')
        .eq('id', orderId)
        .single();
        
      if (error) throw error;
      setCurrentOrder(data as Order);
      return data as Order;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, additionalData?: Partial<Order>) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const updates: any = { status };
      
      // Add timestamp based on status
      const now = new Date().toISOString();
      switch (status) {
        case 'confirmed':
          updates.confirmed_at = now;
          break;
        case 'preparing':
          updates.prepared_at = now;
          break;
        case 'picked_up':
          updates.picked_up_at = now;
          break;
        case 'delivered':
          updates.delivered_at = now;
          break;
      }
      
      Object.assign(updates, additionalData);
      
      const { data, error } = await supabase
        .from('orders')
        .update(updates)
        .eq('id', orderId)
        .select()
        .single();
        
      if (error) throw error;
      
      setCurrentOrder(data as Order);
      await fetchOrders();
      return data as Order;
    } catch (err) {
      setError(err as Error);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [fetchOrders]);

  const subscribeToOrder = useCallback((orderId: string, callback: (order: Order) => void) => {
    const subscription = supabase
      .channel(`order-${orderId}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        (payload) => {
          const order = payload.new as Order;
          callback(order);
          setCurrentOrder(order);
        }
      )
      .subscribe();
      
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return {
    orders,
    currentOrder,
    isLoading,
    error,
    fetchOrders,
    fetchOrderById,
    updateOrderStatus,
    subscribeToOrder,
  };
}

export function useAvailableOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAvailableOrders = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, store:stores(*)')
      .eq('status', 'ready_for_pickup')
      .is('driver_id', null)
      .order('created_at', { ascending: true });
      
    if (!error) {
      setOrders(data as Order[] || []);
    }
    setIsLoading(false);
  }, []);

  const acceptOrder = useCallback(async (orderId: string, driverId: string) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ 
        driver_id: driverId, 
        status: 'driver_assigned',
      })
      .eq('id', orderId)
      .select()
      .single();
      
    if (!error) {
      setOrders(prev => prev.filter(o => o.id !== orderId));
    }
    
    return { data: data as Order | null, error };
  }, []);

  useEffect(() => {
    fetchAvailableOrders();
    
    // Subscribe to new available orders
    const subscription = supabase
      .channel('available-orders')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: 'status=eq.ready_for_pickup' },
        () => fetchAvailableOrders()
      )
      .subscribe();
      
    return () => {
      subscription.unsubscribe();
    };
  }, [fetchAvailableOrders]);

  return { orders, isLoading, fetchAvailableOrders, acceptOrder };
}
