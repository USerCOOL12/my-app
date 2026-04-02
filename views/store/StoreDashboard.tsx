import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, subscribeToNewOrders } from '@/lib/supabase';
import type { Order, OrderStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  ChefHat, 
  CheckCircle2, 
  Clock, 
  ShoppingBag, 
  Package,
  AlertCircle,
  LogOut 
} from 'lucide-react';

export function StoreDashboard({ onLogout }: { onLogout?: () => void }) {
  const { profile, signOut } = useAuth(); 
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1️⃣ UPDATE: Added 'pending_store_approval' so the kitchen sees the customer's new order
  const newOrders = orders.filter(o => ['pending', 'payment_confirmed', 'pending_store_approval'].includes(o.status));
  
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  
  // 2️⃣ UPDATE: Added 'searching_for_driver' so it stays in the "Ready" lane after calling the driver
  const readyOrders = orders.filter(o => ['ready_for_pickup', 'searching_for_driver'].includes(o.status));

  useEffect(() => {
    fetchStoreOrders();

    const subscription = subscribeToNewOrders((newOrder) => {
      // 3️⃣ UPDATE: Added 'pending_store_approval' to the real-time listener
      if (['pending', 'payment_confirmed', 'pending_store_approval'].includes(newOrder.status)) {
        setOrders(prev => [newOrder, ...prev]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [profile?.id]);

  const fetchStoreOrders = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, store:stores(*)')
        // 4️⃣ UPDATE: Telling the database to grab these new statuses for the dashboard
        .in('status', ['pending', 'payment_confirmed', 'pending_store_approval', 'preparing', 'ready_for_pickup', 'searching_for_driver'])
        .order('created_at', { ascending: true });

      if (error) throw error;
      if (data) setOrders(data as Order[]);
    } catch (err: any) {
      setError(err.message || "Failed to load kitchen orders.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus | string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as OrderStatus } : o));
    } catch (err: any) {
      alert("Failed to update order: " + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      // 1. Wipe the memory in App.tsx FIRST
      if (onLogout) {
        onLogout(); 
      }
      // 2. THEN log out of Supabase
      await signOut();
    } catch (err) {
      console.error("Failed to log out", err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <ChefHat className="w-12 h-12 text-orange-400 mb-4" />
          <p className="text-gray-500 font-medium">Warming up the kitchen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Kitchen Header */}
      <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
            <ChefHat className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kitchen Dashboard</h1>
            <p className="text-sm text-gray-500">Manage incoming orders</p>
          </div>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex gap-4">
            <div className="text-center px-4 border-r border-gray-200">
              <p className="text-2xl font-bold text-gray-900">{newOrders.length}</p>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">New</p>
            </div>
            <div className="text-center px-4 border-r border-gray-200">
              <p className="text-2xl font-bold text-orange-600">{preparingOrders.length}</p>
              <p className="text-xs text-orange-500 uppercase font-bold tracking-wider">Cooking</p>
            </div>
            <div className="text-center px-4 border-r border-gray-200">
              <p className="text-2xl font-bold text-green-600">{readyOrders.length}</p>
              <p className="text-xs text-green-500 uppercase font-bold tracking-wider">Ready</p>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            onClick={handleLogout}
            className="text-red-600 border-red-200 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Log Out
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* The 3 Kitchen Lanes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Lane 1: New Orders */}
        <div className="bg-gray-50 rounded-2xl p-4 border-2 border-dashed border-gray-200">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-200">
            <ShoppingBag className="w-5 h-5 text-gray-700" />
            <h2 className="font-bold text-gray-900 text-lg">Needs Attention</h2>
            <Badge className="ml-auto bg-gray-200 text-gray-800">{newOrders.length}</Badge>
          </div>
          <div className="space-y-4">
            {newOrders.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                buttonText="Accept & Start Cooking"
                buttonColor="bg-orange-500 hover:bg-orange-600 text-white"
                onAction={() => updateOrderStatus(order.id, 'preparing')}
              />
            ))}
            {newOrders.length === 0 && <EmptyLane message="No new orders right now." />}
          </div>
        </div>

        {/* Lane 2: Cooking */}
        <div className="bg-orange-50 rounded-2xl p-4 border-2 border-orange-100 shadow-inner">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-orange-200">
            <ChefHat className="w-5 h-5 text-orange-600" />
            <h2 className="font-bold text-orange-900 text-lg">Currently Cooking</h2>
            <Badge className="ml-auto bg-orange-200 text-orange-800">{preparingOrders.length}</Badge>
          </div>
          <div className="space-y-4">
            {preparingOrders.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                buttonText="Food Ready! Call Driver"
                buttonColor="bg-green-600 hover:bg-green-700 text-white"
                // 5️⃣ UPDATE: This is the magic trigger! Clicking this wakes up the Driver App
                onAction={() => updateOrderStatus(order.id, 'searching_for_driver')} 
              />
            ))}
            {preparingOrders.length === 0 && <EmptyLane message="Kitchen is clear." />}
          </div>
        </div>

        {/* Lane 3: Waiting for Driver */}
        <div className="bg-green-50 rounded-2xl p-4 border-2 border-green-100 shadow-inner">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-green-200">
            <Package className="w-5 h-5 text-green-600" />
            <h2 className="font-bold text-green-900 text-lg">Waiting for Driver</h2>
            <Badge className="ml-auto bg-green-200 text-green-800">{readyOrders.length}</Badge>
          </div>
          <div className="space-y-4">
            {readyOrders.map(order => (
              <OrderTicket 
                key={order.id} 
                order={order} 
                isWaiting
              />
            ))}
            {readyOrders.length === 0 && <EmptyLane message="No bags waiting." />}
          </div>
        </div>

      </div>
    </div>
  );
}

// Sub-components
function OrderTicket({ order, buttonText, buttonColor, onAction, isWaiting }: any) {
  return (
    <Card className="shadow-md border-0 overflow-hidden">
      <div className="bg-gray-900 text-white p-3 flex justify-between items-center">
        <span className="font-mono font-bold text-lg">#{order.order_number || order.id.slice(0,6)}</span>
        <span className="flex items-center gap-1 text-sm text-gray-300">
          <Clock className="w-4 h-4" />
          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
      <CardContent className="p-4">
        {order.items?.map((item: any, idx: number) => (
          <div key={idx} className="flex items-start gap-3 py-2 border-b border-gray-100 last:border-0">
            <span className="bg-gray-100 text-gray-800 font-bold px-2 py-1 rounded text-sm">
              {item.quantity}x
            </span>
            <div>
              <p className="font-bold text-gray-900 text-lg leading-tight">{item.product_name}</p>
              {item.selected_options?.length > 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  {item.selected_options.map((opt: any) => 
                    opt.choices.map((c: any) => c.choice_name).join(', ')
                  ).join(' • ')}
                </p>
              )}
            </div>
          </div>
        ))}
        
        {order.delivery_instructions && (
          <div className="mt-3 bg-yellow-50 text-yellow-800 p-3 rounded-lg text-sm border border-yellow-200">
            <span className="font-bold">Note:</span> {order.delivery_instructions}
          </div>
        )}

        {isWaiting ? (
          <div className="mt-4 text-center py-3 bg-green-100 text-green-700 rounded-lg font-bold flex items-center justify-center gap-2 border border-green-200">
            <CheckCircle2 className="w-5 h-5" />
            Ready for Pickup
          </div>
        ) : (
          <Button 
            onClick={onAction} 
            className={`w-full mt-4 py-6 text-lg font-bold shadow-md hover:shadow-lg transition-all ${buttonColor}`}
          >
            {buttonText}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyLane({ message }: { message: string }) {
  return (
    <div className="py-12 text-center">
      <p className="text-gray-400 font-medium">{message}</p>
    </div>
  );
}