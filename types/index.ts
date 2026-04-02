// Kasi Delivery App - Type Definitions

// User Roles
export type UserRole = 'client' | 'driver' | 'admin' | 'store_owner' | 'store';

// User Profile
export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  // Location
  address?: string;
  latitude?: number;
  longitude?: number;
  // For drivers
  vehicle_type?: VehicleType;
  vehicle_registration?: string;
  license_number?: string;
  is_online?: boolean;
  rating?: number;
  total_deliveries?: number;
  // For clients
  saved_addresses?: DeliveryAddress[];
}

// Vehicle Types
export type VehicleType = 'bicycle' | 'motorcycle' | 'car' | 'van';

// Delivery Address
export interface DeliveryAddress {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  instructions?: string;
  is_default: boolean;
}

// Store/Restaurant
export interface Store {
  id: string;
  name: string;
  description: string;
  category: StoreCategory;
  image_url: string;
  phone: string;
  email?: string;
  address: string;
  latitude: number;
  longitude: number;
  rating: number;
  review_count: number;
  delivery_fee: number;
  min_order_amount: number;
  delivery_time_min: number;
  delivery_time_max: number;
  is_open: boolean;
  is_featured?: boolean;
  opening_hours: OpeningHours;
  owner_id: string;
  created_at: string;
}

// Store Categories
export type StoreCategory = 
  | 'food' 
  | 'groceries' 
  | 'pharmacy' 
  | 'alcohol' 
  | 'retail' 
  | 'flowers' 
  | 'pet_supplies';

// Opening Hours
export interface OpeningHours {
  [day: string]: {
    open: string;
    close: string;
    is_closed: boolean;
  };
}

// Product/Menu Item
export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  category: string;
  is_available: boolean;
  is_featured?: boolean;
  options?: ProductOption[];
  created_at: string;
}

// Product Options (e.g., sizes, toppings)
export interface ProductOption {
  id: string;
  name: string;
  is_required: boolean;
  is_multiple: boolean;
  choices: OptionChoice[];
}

export interface OptionChoice {
  id: string;
  name: string;
  price_modifier: number;
}

// Cart Item
export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selected_options: SelectedOption[];
  special_instructions?: string;
  total_price: number;
}

export interface SelectedOption {
  option_id: string;
  option_name: string;
  choices: SelectedChoice[];
}

export interface SelectedChoice {
  choice_id: string;
  choice_name: string;
  price_modifier: number;
}

// Cart
export interface Cart {
  items: CartItem[];
  store_id: string | null;
  store_name?: string;
  subtotal: number;
  delivery_fee: number;
  service_fee: number;
  total: number;
}

// Order Status
export type OrderStatus = 
  | 'pending'           // Order created, waiting for payment
  | 'payment_confirmed' // Payment received
  | 'confirmed'         // Store confirmed order
  | 'preparing'         // Store preparing order
  | 'ready_for_pickup'  // Order ready, waiting for driver
  | 'driver_assigned'   // Driver assigned
  | 'picked_up'         // Driver picked up order
  | 'in_transit'        // Driver on the way
  | 'delivered'         // Order delivered
  | 'cancelled'         // Order cancelled
  | 'refunded';         // Order refunded

// Payment Status
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';

// Payment Method
export type PaymentMethod = 'card' | 'cash' | 'eft' | 'wallet';

// Order
export interface Order {
  id: string;
  order_number: string;
  client_id: string;
  client?: UserProfile;
  store_id: string;
  store?: Store;
  driver_id?: string;
  driver?: UserProfile;
  
  // Order Details
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  service_fee: number;
  tip_amount: number;
  discount_amount: number;
  total_amount: number;
  
  // Addresses
  pickup_address: string;
  pickup_latitude: number;
  pickup_longitude: number;
  delivery_address: string;
  delivery_latitude: number;
  delivery_longitude: number;
  delivery_instructions?: string;
  
  // Status & Payment
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  payment_reference?: string;
  
  // Timestamps
  created_at: string;
  confirmed_at?: string;
  prepared_at?: string;
  picked_up_at?: string;
  delivered_at?: string;
  estimated_delivery_time?: string;
  
  // Ratings
  client_rating?: number;
  client_review?: string;
  driver_rating?: number;
  driver_review?: string;
}

// Order Item
export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  selected_options: SelectedOption[];
  special_instructions?: string;
}

// Driver Location (Real-time tracking)
export interface DriverLocation {
  driver_id: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speed?: number;
  updated_at: string;
}

// Earnings (for drivers)
export interface DriverEarnings {
  driver_id: string;
  date: string;
  total_deliveries: number;
  total_earnings: number;
  tips: number;
  bonuses: number;
  orders: {
    order_id: string;
    amount: number;
    tip: number;
    completed_at: string;
  }[];
}

// Notification
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  data?: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

export type NotificationType = 
  | 'order_update' 
  | 'payment' 
  | 'promotion' 
  | 'system' 
  | 'chat';

// Promo Code
export interface PromoCode {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount?: number;
  usage_limit: number;
  usage_count: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}

// Wallet Transaction
export interface WalletTransaction {
  id: string;
  user_id: string;
  type: 'credit' | 'debit';
  amount: number;
  balance_after: number;
  description: string;
  reference?: string;
  created_at: string;
}

// Chat/Message
export interface ChatMessage {
  id: string;
  order_id: string;
  sender_id: string;
  sender_role: UserRole;
  message: string;
  created_at: string;
  is_read: boolean;
}

// App State
export interface AppState {
  user: UserProfile | null;
  cart: Cart;
  currentOrder: Order | null;
  notifications: Notification[];
}

// Stats (for admin dashboard)
export interface DashboardStats {
  total_orders: number;
  total_revenue: number;
  total_users: number;
  total_drivers: number;
  active_orders: number;
  pending_orders: number;
  today_orders: number;
  today_revenue: number;
  recent_orders: Order[];
}