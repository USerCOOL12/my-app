import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Order } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  DollarSign, 
  TrendingUp, 
  Bike,
  Car,
  Navigation,
  CheckCircle2,
  Wallet,
  ArrowRight
} from 'lucide-react';

export function DriverEarnings() {
  const { profile } = useAuth();
  const [earnings, setEarnings] = useState({
    today: 0,
    week: 0,
    month: 0,
    total: 0,
  });
  const [deliveries, setDeliveries] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // New States for the Cash Out Feature
  const [isCashingOut, setIsCashingOut] = useState(false);
  const [cashOutSuccess, setCashOutSuccess] = useState(false);

  useEffect(() => {
    if (profile?.id) {
      fetchEarnings();
    }
  }, [profile?.id]);

  const fetchEarnings = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('driver_id', profile?.id)
        .eq('status', 'delivered')
        .order('delivered_at', { ascending: false });

      if (data) {
        setDeliveries(data as Order[]);

        const now = new Date();
        const today = now.toISOString().split('T')[0];
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

        // Platform takes 30%, Driver keeps 70%
        const calculateCut = (fee: number) => (fee || 20) * 0.7;

        const todayEarnings = data
          .filter((o: Order) => o.delivered_at?.startsWith(today))
          .reduce((sum: number, o: Order) => sum + calculateCut(o.delivery_fee), 0);

        const weekEarnings = data
          .filter((o: Order) => o.delivered_at && o.delivered_at >= weekAgo)
          .reduce((sum: number, o: Order) => sum + calculateCut(o.delivery_fee), 0);

        const monthEarnings = data
          .filter((o: Order) => o.delivered_at && o.delivered_at >= monthAgo)
          .reduce((sum: number, o: Order) => sum + calculateCut(o.delivery_fee), 0);

        const totalEarnings = data.reduce((sum: number, o: Order) => sum + calculateCut(o.delivery_fee), 0);

        setEarnings({
          today: todayEarnings,
          week: weekEarnings,
          month: monthEarnings,
          total: totalEarnings,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCashOut = () => {
    if (earnings.total <= 0) return;
    
    setIsCashingOut(true);
    // Simulate a secure bank transfer delay
    setTimeout(() => {
      setIsCashingOut(false);
      setCashOutSuccess(true);
      
      // Hide the success message after 5 seconds
      setTimeout(() => setCashOutSuccess(false), 5000);
    }, 2000);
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
      {/* Wallet Header */}
      <div className="bg-gradient-to-br from-green-600 to-emerald-800 text-white px-4 py-8 rounded-b-3xl shadow-lg">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Wallet className="w-6 h-6" /> My Wallet
            </h2>
          </div>
          
          {/* Total Earnings */}
          <div className="mt-6 text-center">
            <p className="text-green-100 text-sm font-medium uppercase tracking-wider">Available Balance</p>
            <p className="text-5xl font-black mt-1">R{earnings.total.toFixed(2)}</p>
          </div>

          {/* THE NEW CASH OUT BUTTON */}
          <div className="mt-6">
            <Button 
              onClick={handleCashOut}
              disabled={isCashingOut || earnings.total <= 0}
              className="w-full bg-white text-green-700 hover:bg-gray-100 font-bold py-6 text-lg rounded-xl shadow-md transition-all"
            >
              {isCashingOut ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span> Processing Transfer...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Withdraw Funds <ArrowRight className="w-5 h-5" />
                </span>
              )}
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3 mt-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <p className="text-2xl font-bold">R{earnings.today.toFixed(0)}</p>
              <p className="text-green-100 text-xs mt-1">Today</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <p className="text-2xl font-bold">R{earnings.week.toFixed(0)}</p>
              <p className="text-green-100 text-xs mt-1">This Week</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/10">
              <p className="text-2xl font-bold">R{earnings.month.toFixed(0)}</p>
              <p className="text-green-100 text-xs mt-1">This Month</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6">
        
        {/* Success Alert */}
        {cashOutSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <AlertDescription className="text-green-800 font-medium ml-2">
              Success! R{earnings.total.toFixed(2)} is being transferred to your linked bank account.
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <VehicleIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">{deliveries.length}</p>
                  <p className="text-xs text-gray-500 font-medium">Total Trips</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm rounded-2xl">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">
                    R{deliveries.length > 0 ? (earnings.total / deliveries.length).toFixed(0) : '0'}
                  </p>
                  <p className="text-xs text-gray-500 font-medium">Avg per Trip</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Deliveries */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 text-lg">Transaction History</h3>
        </div>
        
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-200 rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : deliveries.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <DollarSign className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="font-semibold text-gray-900">No earnings yet</h3>
            <p className="text-gray-500 text-sm mt-1">
              Complete your first delivery to see money here!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveries.slice(0, 10).map((delivery) => (
              <EarningCard key={delivery.id} delivery={delivery} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EarningCard({ delivery }: { delivery: Order }) {
  const earnings = ((delivery.delivery_fee || 20) * 0.7).toFixed(2);
  const date = delivery.delivered_at 
    ? new Date(delivery.delivered_at).toLocaleDateString('en-ZA', { 
        day: 'numeric', 
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Unknown Date';

  return (
    <Card className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-gray-900">
                Order #{delivery.order_number || delivery.id.slice(0,6)}
              </p>
              <p className="text-sm text-gray-500 font-medium mt-0.5">{date}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-black text-lg text-green-600">+R{earnings}</p>
            <p className="text-xs text-gray-400 font-medium">Earned</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}