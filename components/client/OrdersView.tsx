import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Order, OrderStatus } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Package,
  ChevronRight,
  Utensils,
  ShoppingBag,
  Pill,
  Wine,
  Gift,
  PawPrint,
  Store
} from 'lucide-react';

interface OrdersViewProps {
  onOrderSelect: (orderId: string) => void;
}

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  payment_confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle2 },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: CheckCircle2 },
  preparing: { label: 'Preparing', color: 'bg-orange-100 text-orange-800', icon: Utensils },
  ready_for_pickup: { label: 'Ready', color: 'bg-purple-100 text-purple-800', icon: Package },
  driver_assigned: { label: 'Driver Assigned', color: 'bg-indigo-100 text-indigo-800', icon: Package },
  picked_up: { label: 'Picked Up', color: 'bg-indigo-100 text-indigo-800', icon: Package },
  in_transit: { label: 'On the Way', color: 'bg-blue-100 text-blue-800', icon: Package },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800', icon: XCircle },
};

const categoryIcons: Record<string, any> = {
  food: Utensils,
  groceries: ShoppingBag,
  pharmacy: Pill,
  alcohol: Wine,
  retail: Gift,
  pet_supplies: PawPrint,
};

export function OrdersView({ onOrderSelect }: OrdersViewProps) {
  const { profile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    if (profile?.id) {
      fetchOrders();
    }
  }, [profile?.id]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('orders')
        .select('*, store:stores(*)')
        .eq('client_id', profile?.id)
        .order('created_at', { ascending: false });
      
      if (data) {
        setOrders(data as Order[]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const activeStatuses = ['pending', 'payment_confirmed', 'confirmed', 'preparing', 'ready_for_pickup', 'driver_assigned', 'picked_up', 'in_transit'];
  
  const activeOrders = orders.filter(o => activeStatuses.includes(o.status));
  const pastOrders = orders.filter(o => !activeStatuses.includes(o.status));

  const renderOrderList = (orderList: Order[]) => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="w-full h-32 rounded-xl" />
          ))}
        </div>
      );
    }

    if (orderList.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900">No orders</h3>
          <p className="text-gray-500 text-sm mt-1">
            {activeTab === 'active' ? 'You have no active orders' : 'No order history'}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {orderList.map((order) => (
          <OrderCard key={order.id} order={order} onClick={() => onOrderSelect(order.id)} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-4">
          <h2 className="text-xl font-bold text-gray-900">My Orders</h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">
              Active ({activeOrders.length})
            </TabsTrigger>
            <TabsTrigger value="history">
              History ({pastOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="mt-4">
            {renderOrderList(activeOrders)}
          </TabsContent>

          <TabsContent value="history" className="mt-4">
            {renderOrderList(pastOrders)}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OrderCard({ order, onClick }: { order: Order; onClick: () => void }) {
  const status = statusConfig[order.status];
  const StatusIcon = status.icon;
  const StoreIcon = categoryIcons[order.store?.category || 'food'] || Store;

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            {order.store?.image_url ? (
              <img 
                src={order.store.image_url} 
                alt={order.store.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <StoreIcon className="w-6 h-6 text-gray-400" />
            )}
          </div>
          <div className="text-left">
            <h4 className="font-semibold text-gray-900">{order.store?.name}</h4>
            <p className="text-xs text-gray-500">
              Order #{order.order_number} • {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
      </div>

      {/* Items */}
      <div className="mt-3 text-left">
        <p className="text-sm text-gray-600 line-clamp-1">
          {order.items.map(item => `${item.quantity}x ${item.product_name}`).join(', ')}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <Badge className={`${status.color} flex items-center gap-1`}>
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </Badge>
        <p className="font-semibold text-gray-900">R{order.total_amount.toFixed(2)}</p>
      </div>
    </button>
  );
}
