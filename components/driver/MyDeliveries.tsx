import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, Store, Navigation, Phone, 
  MessageCircle, CheckCircle2, Package, Loader2, ArrowRight
} from 'lucide-react';

// ─── MAP ICONS ───────────────────────────────────────────────────────────────
const homeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/1239/1239525.png',
  iconSize: [35, 35], iconAnchor: [17, 34]
});

const storeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/606/606547.png',
  iconSize: [35, 35], iconAnchor: [17, 34]
});

export function MyDeliveries() {
  const { profile } = useAuth();
  const [activeOrder, setActiveOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchActiveDelivery();

    // Listen for changes (e.g., if customer cancels)
    const channel = supabase
      .channel('active_delivery_updates')
      .on('postgres_changes', { 
        event: 'UPDATE', 
        schema: 'public', 
        table: 'orders',
        filter: `driver_id=eq.${profile?.id}`
      }, (payload) => {
        // If it gets cancelled or finished elsewhere, refresh
        fetchActiveDelivery();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile]);

  const fetchActiveDelivery = async () => {
    if (!profile) return;
    setLoading(true);
    
    // Find the order this driver accepted that isn't finished yet
    const { data } = await supabase
      .from('orders')
      .select('*, store:stores(*), customer:profiles!client_id(*)')
      .eq('driver_id', profile.id)
      .in('status', ['driver_assigned', 'picked_up', 'in_transit'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    setActiveOrder(data || null);
    setLoading(false);
  };

  // ─── STATUS UPDATE LOGIC ───────────────────────────────────────────────────
  const updateOrderStatus = async (newStatus: string) => {
    if (!activeOrder) return;
    setIsUpdating(true);

    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', activeOrder.id);

    if (!error) {
      // Optimistically update local UI
      setActiveOrder({ ...activeOrder, status: newStatus });
    } else {
      alert("Failed to update status. Please try again.");
    }
    setIsUpdating(false);

    // If delivered, clear it out after a short delay to show the success state
    if (newStatus === 'delivered') {
      setTimeout(() => {
        setActiveOrder(null);
      }, 3000);
    }
  };

  // ─── RENDER EMPTY STATE ────────────────────────────────────────────────────
  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Loader2 className="w-10 h-10 text-emerald-500 animate-spin" /></div>;
  }

  if (!activeOrder) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mb-6 border-2 border-slate-800 shadow-xl shadow-black">
          <MapPin className="w-10 h-10 text-slate-600" />
        </div>
        <h2 className="text-2xl font-black mb-2">No Active Route</h2>
        <p className="text-slate-500 mb-8">You don't have any ongoing deliveries right now.</p>
        <Button className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl py-6 px-8 shadow-lg shadow-emerald-500/20">
          Check Available Requests
        </Button>
      </div>
    );
  }

  // ─── RENDER ACTIVE DELIVERY ────────────────────────────────────────────────
  const isHeadingToStore = activeOrder.status === 'driver_assigned';
  const isHeadingToCustomer = activeOrder.status === 'in_transit' || activeOrder.status === 'picked_up';

  return (
    <div className="h-screen flex flex-col bg-slate-950 font-sans relative overflow-hidden">
      
      {/* ── Top Bar ── */}
      <div className="absolute top-0 left-0 right-0 z-50 p-4 bg-gradient-to-b from-slate-900/90 to-transparent pointer-events-none">
        <Badge className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase shadow-lg shadow-emerald-500/30 border-0">
          Live Route
        </Badge>
      </div>

      {/* ── Map Area ── */}
      <div className="flex-1 relative z-10 bg-slate-800">
        <MapContainer 
          center={[activeOrder.pickup_latitude || -26.2041, activeOrder.pickup_longitude || 28.0473]} 
          zoom={14} 
          className="h-full w-full" 
          zoomControl={false}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          
          <Marker position={[activeOrder.pickup_latitude, activeOrder.pickup_longitude]} icon={storeIcon} />
          <Marker position={[activeOrder.delivery_latitude, activeOrder.delivery_longitude]} icon={homeIcon} />
          
          <Polyline 
            positions={[
              [activeOrder.pickup_latitude, activeOrder.pickup_longitude], 
              [activeOrder.delivery_latitude, activeOrder.delivery_longitude]
            ]} 
            color="#10b981" 
            weight={5} 
            dashArray="10, 15" 
          />
        </MapContainer>
      </div>

      {/* ── Delivery Control Panel ── */}
      <Card className="absolute bottom-6 left-4 right-4 z-50 rounded-[2.5rem] bg-white shadow-2xl border-0 overflow-hidden animate-in slide-in-from-bottom-10">
        <CardContent className="p-0">
          
          {/* Header Info */}
          <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Task</p>
              <h3 className="font-black text-xl text-slate-900 leading-none">
                {isHeadingToStore ? "Head to Store" : "Deliver to Customer"}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Payout</p>
              <p className="font-black text-xl text-emerald-600 leading-none">R{(activeOrder.total_amount * 0.8).toFixed(2)}</p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Target Location Card (Changes based on status) */}
            {isHeadingToStore ? (
              <div className="flex items-center gap-4 bg-orange-50 p-4 rounded-2xl border border-orange-100">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center shrink-0">
                  <Store className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{activeOrder.store?.name || "Local Store"}</p>
                  <p className="text-xs font-medium text-slate-500 truncate">Pickup Order #{activeOrder.id.substring(0,6)}</p>
                </div>
                <Button size="icon" className="rounded-full bg-white text-orange-600 shadow-sm border border-orange-100 hover:bg-orange-100 shrink-0">
                  <Navigation className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">Customer Address</p>
                  <p className="text-xs font-medium text-slate-500 truncate">{activeOrder.customer?.full_name || "Customer"}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="icon" className="rounded-full bg-white text-blue-600 shadow-sm border border-blue-100 hover:bg-blue-100">
                    <Phone className="w-4 h-4" />
                  </Button>
                  <Button size="icon" className="rounded-full bg-white text-emerald-600 shadow-sm border border-emerald-100 hover:bg-emerald-100">
                    <MessageCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* ACTION BUTTON */}
            {isHeadingToStore ? (
              <Button 
                onClick={() => updateOrderStatus('in_transit')}
                disabled={isUpdating}
                className="w-full py-7 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-lg shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                {isUpdating ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    <Package className="w-5 h-5" /> Confirm Pickup
                  </>
                )}
              </Button>
            ) : (
              <Button 
                onClick={() => updateOrderStatus('delivered')}
                disabled={isUpdating}
                className="w-full py-7 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-lg shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                {isUpdating ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> Swipe to Complete Delivery
                  </>
                )}
              </Button>
            )}
            
          </div>
        </CardContent>
      </Card>
    </div>
  );
}