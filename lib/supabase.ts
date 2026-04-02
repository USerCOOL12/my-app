import { createClient } from '@supabase/supabase-js';
import type { UserProfile, Order, Store, Product, CartItem, Notification, DriverLocation } from '@/types';

// Supabase configuration - Replace with your actual credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Auth helpers
export const signUp = async (email: string, password: string, userData: Partial<UserProfile>) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,
    },
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
    
  return profile as UserProfile | null;
};

// Profile helpers
export const updateProfile = async (userId: string, updates: Partial<UserProfile>) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  return { data: data as UserProfile, error };
};

export const uploadAvatar = async (userId: string, file: File) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file);
    
  if (uploadError) throw uploadError;
  
  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);
    
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: publicUrl })
    .eq('id', userId);
    
  if (updateError) throw updateError;
  
  return publicUrl;
};

// Store helpers
export const getStores = async (category?: string, search?: string) => {
  let query = supabase.from('stores').select('*').eq('is_open', true);
  
  if (category) {
    query = query.eq('category', category);
  }
  
  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  
  const { data, error } = await query.order('rating', { ascending: false });
  return { data: data as Store[] | null, error };
};

export const getStoreById = async (storeId: string) => {
  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('id', storeId)
    .single();
  return { data: data as Store | null, error };
};

// Product helpers
export const getProducts = async (storeId: string, category?: string) => {
  let query = supabase
    .from('products')
    .select('*')
    .eq('store_id', storeId)
    .eq('is_available', true);
    
  if (category) {
    query = query.eq('category', category);
  }
  
  const { data, error } = await query.order('name');
  return { data: data as Product[] | null, error };
};

export const getProductById = async (productId: string) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();
  return { data: data as Product | null, error };
};

// Order helpers
export const createOrder = async (orderData: Partial<Order>) => {
  const { data, error } = await supabase
    .from('orders')
    .insert(orderData)
    .select()
    .single();
  return { data: data as Order | null, error };
};

export const getOrders = async (userId?: string, role?: 'client' | 'driver') => {
  let query = supabase.from('orders').select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)');
  
  if (userId && role === 'client') {
    query = query.eq('client_id', userId);
  } else if (userId && role === 'driver') {
    query = query.eq('driver_id', userId);
  }
  
  const { data, error } = await query.order('created_at', { ascending: false });
  return { data: data as Order[] | null, error };
};

export const getOrderById = async (orderId: string) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)')
    .eq('id', orderId)
    .single();
  return { data: data as Order | null, error };
};

export const updateOrderStatus = async (orderId: string, status: string, additionalData?: Partial<Order>) => {
  const updates = { status, ...additionalData };
  const { data, error } = await supabase
    .from('orders')
    .update(updates)
    .eq('id', orderId)
    .select()
    .single();
  return { data: data as Order | null, error };
};

// Driver helpers
export const getAvailableOrders = async () => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, store:stores(*)')
    .eq('status', 'ready_for_pickup')
    .is('driver_id', null)
    .order('created_at', { ascending: true });
  return { data: data as Order[] | null, error };
};

export const assignDriver = async (orderId: string, driverId: string) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ 
      driver_id: driverId, 
      status: 'driver_assigned',
      driver_assigned_at: new Date().toISOString()
    })
    .eq('id', orderId)
    .select()
    .single();
  return { data: data as Order | null, error };
};

export const updateDriverLocation = async (driverId: string, location: { latitude: number; longitude: number; heading?: number }) => {
  const { error } = await supabase
    .from('driver_locations')
    .upsert({
      driver_id: driverId,
      latitude: location.latitude,
      longitude: location.longitude,
      heading: location.heading,
      updated_at: new Date().toISOString(),
    });
  return { error };
};

export const getDriverLocation = async (driverId: string) => {
  const { data, error } = await supabase
    .from('driver_locations')
    .select('*')
    .eq('driver_id', driverId)
    .single();
  return { data: data as DriverLocation | null, error };
};

export const setDriverOnlineStatus = async (driverId: string, isOnline: boolean) => {
  const { error } = await supabase
    .from('profiles')
    .update({ is_online: isOnline })
    .eq('id', driverId);
  return { error };
};

// Notification helpers
export const getNotifications = async (userId: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data as Notification[] | null, error };
};

export const markNotificationAsRead = async (notificationId: string) => {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);
  return { error };
};

// Real-time subscriptions
export const subscribeToOrder = (orderId: string, callback: (order: Order) => void) => {
  return supabase
    .channel(`order-${orderId}`)
    .on('postgres_changes', 
      { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
      (payload) => callback(payload.new as Order)
    )
    .subscribe();
};

export const subscribeToDriverLocation = (driverId: string, callback: (location: DriverLocation) => void) => {
  return supabase
    .channel(`driver-location-${driverId}`)
    .on('postgres_changes',
      { event: '*', schema: 'public', table: 'driver_locations', filter: `driver_id=eq.${driverId}` },
      (payload) => callback(payload.new as DriverLocation)
    )
    .subscribe();
};

export const subscribeToNewOrders = (callback: (order: Order) => void) => {
  return supabase
    .channel('new-orders')
    .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'orders' },
      (payload) => callback(payload.new as Order)
    )
    .subscribe();
};

// Admin helpers
export const getDashboardStats = async () => {
  const today = new Date().toISOString().split('T')[0];
  
  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('status, total_amount, created_at');
    
  if (ordersError) return { data: null, error: ordersError };
  
  const { data: users, error: usersError } = await supabase
    .from('profiles')
    .select('role');
    
  if (usersError) return { data: null, error: usersError };
  
  const todayOrders = orders.filter(o => o.created_at.startsWith(today));
  
  const stats = {
    total_orders: orders.length,
    total_revenue: orders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
    total_users: users.length,
    total_drivers: users.filter(u => u.role === 'driver').length,
    active_orders: orders.filter(o => ['confirmed', 'preparing', 'ready_for_pickup', 'driver_assigned', 'picked_up', 'in_transit'].includes(o.status)).length,
    pending_orders: orders.filter(o => o.status === 'pending').length,
    today_orders: todayOrders.length,
    today_revenue: todayOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0),
  };
  
  return { data: stats, error: null };
};

export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  return { data: data as UserProfile[] | null, error };
};

export const getAllOrders = async (limit: number = 100) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)')
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: data as Order[] | null, error };
};
