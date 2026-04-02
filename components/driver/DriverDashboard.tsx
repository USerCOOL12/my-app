import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Order } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Package, 
  DollarSign, 
  Star, 
  TrendingUp, 
  Clock,
  MapPin,
  ChevronRight,
  Bike,
  Car,
  Navigation
} from 'lucide-react';

interface DriverDashboardProps {
  onNavigate: (view: string) => void;
}

export function DriverDashboard({ onNavigate }: DriverDashboardProps) {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    todayEarnings: 0,
    todayDeliveries: 0,
    totalDeliveries: profile?.total_deliveries || 0,
    rating: profile?.rating || 4.5,
  });
  const [activeDelivery, setActiveDelivery] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch today's earnings and deliveries
      const today = new Date().toISOString().split('T')[0];
      const { data: todayOrders } = await supabase
        .from('orders')
        .select('total_amount, delivery_fee')
        .eq('driver_id', profile?.id)
        .gte('created_at', today)
        .eq('status', 'delivered');

      if (todayOrders) {
        const earnings = todayOrders.reduce((sum, o) => sum + (o.delivery_fee * 0.7), 0);
        setStats(prev => ({
          ...prev,
          todayEarnings: earnings,
          todayDeliveries: todayOrders.length,
        }));
      }

      // Fetch active delivery
      const { data: activeOrders } = await supabase
        .from('orders')
        .select('*, store:stores(*)')
        .eq('driver_id', profile?.id)
        .in('status', ['driver_assigned', 'picked_up', 'in_transit'])
        .order('created_at', { ascending: false })
        .limit(1);

      if (activeOrders && activeOrders.length > 0) {
        setActiveDelivery(activeOrders[0] as Order);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getVehicleIcon = () => {
    switch (profile?.vehicle_type) {
      case 'bicycle': return Bike;
      case 'motorcycle': return Navigation;
      default: return Car;
    }
  };

  const VehicleIcon = getVehicleIcon();

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Welcome back,</p>
              <h2 className="text-2xl font-bold">{profile?.full_name?.split(' ')[0] || 'Driver'}! 👋</h2>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <VehicleIcon className="w-6 h-6" />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">R{stats.todayEarnings.toFixed(0)}</p>
              <p className="text-blue-100 text-xs">Today</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{stats.todayDeliveries}</p>
              <p className="text-blue-100 text-xs">Deliveries</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{stats.rating.toFixed(1)}</p>
              <p className="text-blue-100 text-xs">Rating</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {/* Online Status Warning */}
        {!profile?.is_online && (
          <Card className="bg-yellow-50 border-yellow-200 mb-4">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-yellow-800">You're offline</p>
                <p className="text-sm text-yellow-600">Go online to receive delivery requests</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Delivery */}
        {activeDelivery ? (
          <Card className="mb-4 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-blue-100 text-blue-700">
                  {activeDelivery.status === 'driver_assigned' && 'Pickup Order'}
                  {activeDelivery.status === 'picked_up' && 'Deliver to Customer'}
                  {activeDelivery.status === 'in_transit' && 'On the Way'}
                </Badge>
                <span className="text-sm text-gray-500">
                  #{activeDelivery.order_number}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🏪</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{activeDelivery.store?.name}</p>
                  <p className="text-sm text-gray-500 line-clamp-1">{activeDelivery.pickup_address}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>Deliver to: {activeDelivery.delivery_address}</span>
              </div>

              <Button 
                className="w-full mt-4 btn-secondary"
                onClick={() => onNavigate('deliveries')}
              >
                View Delivery Details
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* No Active Delivery - Show CTA */
          <Card className="mb-4">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900">No Active Delivery</h3>
              <p className="text-sm text-gray-500 mt-1">
                Check available orders to start earning
              </p>
              <Button 
                className="mt-4 btn-secondary"
                onClick={() => onNavigate('available')}
              >
                Find Orders
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    R{stats.todayEarnings.toFixed(0)}
                  </p>
                  <p className="text-xs text-gray-500">Today's Earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalDeliveries}</p>
                  <p className="text-xs text-gray-500">Total Deliveries</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <h3 className="font-semibold text-gray-900 mt-6 mb-3">Quick Actions</h3>
        <div className="space-y-3">
          <QuickActionButton
            icon={Package}
            label="Available Orders"
            description="Find new delivery requests"
            onClick={() => onNavigate('available')}
            color="bg-blue-100 text-blue-600"
          />
          <QuickActionButton
            icon={DollarSign}
            label="Earnings"
            description="View your payment history"
            onClick={() => onNavigate('earnings')}
            color="bg-green-100 text-green-600"
          />
        </div>
      </div>
    </div>
  );
}

interface QuickActionButtonProps {
  icon: React.ElementType;
  label: string;
  description: string;
  onClick: () => void;
  color: string;
}

function QuickActionButton({ icon: Icon, label, description, onClick, color }: QuickActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
    >
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 text-left">
        <p className="font-semibold text-gray-900">{label}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-400" />
    </button>
  );
}
