import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, MapPin, Navigation2, Store, 
  Loader2, Radar, CheckCircle2, XCircle, Car 
} from 'lucide-react';

// ─── ICONS ───────────────────────────────────────────────────────────────────
const homeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/1239/1239525.png',
  iconSize: [35, 35], iconAnchor: [17, 34]
});

const storeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/606/606547.png',
  iconSize: [35, 35], iconAnchor: [17, 34]
});

// 🚀 THE NEW DELIVERY CAR ICON!
const carIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3204/3204121.png', 
  iconSize: [45, 45], iconAnchor: [22, 22]
});

// ─── MAP INTERACTION COMPONENT ──────────────────────────────────────────────
function MapEvents({ onMapClick }: { onMapClick: (latlng: L.LatLng) => void }) {
  useMapEvents({
    click: (e) => onMapClick(e.latlng),
  });
  return null;
}

// ─── PROPS ───────────────────────────────────────────────────────────────────
interface OrderTrackingViewProps {
  onBack: () => void;
  paymentMethod?: string; // 'cash' | 'card_4242' | 'card_8899' etc.
}

export function OrderTrackingView({ onBack, paymentMethod = 'cash' }: OrderTrackingViewProps) {
  const { profile } = useAuth();
  const [pickupLoc, setPickupLoc] = useState<[number, number] | null>(null);
  const [dropoffLoc, setDropoffLoc] = useState<[number, number] | null>(null);
  
  // 🚀 NEW STATE: Tracks the Driver's live GPS coordinates!
  const [driverLoc, setDriverLoc] = useState<[number, number] | null>(null);

  const [settingType, setSettingType] = useState<'pickup' | 'dropoff'>('pickup');
  const [dispatchStatus, setDispatchStatus] = useState<'idle' | 'searching' | 'found' | 'none'>('idle');
  
  // Real Kuruman Store Locations
  const nearbyStores = [
    { id: '1', name: "KFC Kuruman", coords: [-27.4530, 23.4330] as [number, number], phone: "053 712 0476" },
    { id: '2', name: "Steers Kuruman", coords: [-27.4540, 23.4340] as [number, number], phone: "053 712 0790" },
    { id: '3', name: "Debonairs Pizza", coords: [-27.4550, 23.4310] as [number, number], phone: "053 712 0524" },
    { id: '4', name: "Wimpy Kuruman Mall", coords: [-27.4600, 23.4350] as [number, number], phone: "053 010 1146" },
    { id: '5', name: "Chicken Licken", coords: [-27.4605, 23.4355] as [number, number], phone: "053 712 0720" },
    { id: '6', name: "Hungry Lion", coords: [-27.4610, 23.4360] as [number, number], phone: "053 712 0396" },
    { id: '7', name: "Del Rio Spur", coords: [-27.4642, 23.4308] as [number, number], phone: "0860 007 787" },
    { id: '8', name: "SUPERSPAR", coords: [-27.4560, 23.4320] as [number, number], phone: "053 712 3819" },
    { id: '9', name: "Checkers", coords: [-27.4620, 23.4345] as [number, number], phone: "053 714 4670" },
    { id: '10', name: "King Pie", coords: [-27.4615, 23.4365] as [number, number], phone: "063 891 7816" }
  ];

  const handleMapClick = (latlng: L.LatLng) => {
    if (dispatchStatus !== 'idle') return; 

    if (settingType === 'pickup') {
      const clickedNearStore = nearbyStores.find(store => 
        Math.abs(store.coords[0] - latlng.lat) < 0.002 && 
        Math.abs(store.coords[1] - latlng.lng) < 0.002
      );
      if (clickedNearStore) {
        setPickupLoc(clickedNearStore.coords);
        setSettingType('dropoff');
      } else {
        setPickupLoc([latlng.lat, latlng.lng]);
        setSettingType('dropoff');
      }
    } else {
      setDropoffLoc([latlng.lat, latlng.lng]);
    }
  };

  // ─── DISPATCH LOGIC ──────────────────────────────────────────────────────
  const startDispatch = async () => {
    if (!pickupLoc || !dropoffLoc || !profile) {
      alert("Please ensure locations are set and you are logged in.");
      return;
    }

    setDispatchStatus('searching');

    try {
      const { data: newOrder, error: orderError } = await supabase
        .from('orders')
        .insert({
          client_id: profile.id,
          // Sends it to the Kitchen first!
          status: 'pending_store_approval', 
          pickup_latitude: pickupLoc[0],
          pickup_longitude: pickupLoc[1],
          pickup_address: `${pickupLoc[0].toFixed(5)}, ${pickupLoc[1].toFixed(5)}`,
          delivery_latitude: dropoffLoc[0],
          delivery_longitude: dropoffLoc[1],
          delivery_address: `${dropoffLoc[0].toFixed(5)}, ${dropoffLoc[1].toFixed(5)}`,
          subtotal: 45.00,
          delivery_fee: 0.00,
          service_fee: 0.00,
          total_amount: 45.00,
          payment_method: paymentMethod,
          payment_status: 'pending'
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 🚀 THE MAGIC LISTENER: Now watches for the driver's GPS coordinates!
      const subscription = supabase
        .channel(`order_update_${newOrder.id}`)
        .on('postgres_changes', { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'orders', 
          filter: `id=eq.${newOrder.id}` 
        }, (payload) => {
          
          // 1. Did the driver accept the order?
          if (payload.new.status === 'driver_assigned' || payload.new.status === 'out_for_delivery') {
            setDispatchStatus('found');
          }

          // 2. Did the driver's phone send new GPS coordinates? Update the car!
          if (payload.new.driver_lat && payload.new.driver_lng) {
            setDriverLoc([payload.new.driver_lat, payload.new.driver_lng]);
          }

        })
        .subscribe();

      // 60 second timeout
      setTimeout(() => {
        if (dispatchStatus === 'searching') {
          setDispatchStatus('none');
          subscription.unsubscribe();
        }
      }, 60000);

    } catch (err) {
      console.error("Dispatch Error:", err);
      setDispatchStatus('none');
    }
  };

  return (
    <div className="h-screen flex flex-col font-sans bg-slate-50 overflow-hidden relative">
      
      {/* ── Header ── */}
      <div className="absolute top-4 left-4 right-4 z-[1000] flex items-center justify-between pointer-events-none">
        <button onClick={onBack} className="p-3 bg-white shadow-xl rounded-full pointer-events-auto active:scale-90 transition-transform border border-slate-100">
          <ArrowLeft className="w-6 h-6 text-slate-900" />
        </button>
        
        {dispatchStatus === 'idle' && (
          <Badge className="bg-orange-500 text-white p-2 px-4 rounded-full shadow-lg border-0 text-xs font-black uppercase tracking-tighter pointer-events-auto">
            {settingType === 'pickup' ? "Pin Store Location" : "Pin Your House"}
          </Badge>
        )}
      </div>

      {/* ── Main Map ── */}
      <div className="flex-1 relative z-10">
        <MapContainer center={[-27.4550, 23.4330]} zoom={15} className="h-full w-full" zoomControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
          <MapEvents onMapClick={handleMapClick} />

          {nearbyStores.map(store => (
            <Marker key={store.id} position={store.coords} icon={storeIcon}>
              <Popup className="font-bold">{store.name}<br/>{store.phone}</Popup>
            </Marker>
          ))}

          {pickupLoc && <Marker position={pickupLoc} icon={storeIcon} />}
          {dropoffLoc && <Marker position={dropoffLoc} icon={homeIcon} />}

          {/* 🚀 Render the Live Moving Car! */}
          {driverLoc && (
            <Marker position={driverLoc} icon={carIcon}>
              <Popup className="font-bold text-orange-600">Your Driver is here!</Popup>
            </Marker>
          )}
          
          {pickupLoc && dropoffLoc && (
            <Polyline positions={[pickupLoc, dropoffLoc]} color="#f97316" weight={4} dashArray="10, 15" />
          )}
        </MapContainer>

        {/* ── Searching Overlay ── */}
        {dispatchStatus === 'searching' && (
          <div className="absolute inset-0 z-[1001] bg-slate-900/60 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-500">
            <div className="text-center">
              <div className="relative w-40 h-40 mx-auto mb-6">
                <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-20"></div>
                <div className="absolute inset-4 bg-orange-500 rounded-full animate-pulse opacity-40"></div>
                <div className="absolute inset-12 bg-white rounded-full flex items-center justify-center shadow-2xl">
                  <Radar className="w-10 h-10 text-orange-600 animate-spin" />
                </div>
              </div>
              <p className="text-white font-black text-2xl tracking-tight">Waiting for Shop...</p>
              <p className="text-orange-100/70 text-sm mt-2 font-medium">Sending order to the kitchen</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Bottom Control Panel ── */}
      <Card className="absolute bottom-6 left-4 right-4 z-[1000] rounded-[2.5rem] shadow-2xl border-0 bg-white/95 backdrop-blur-xl">
        <CardContent className="p-6">
          
          {dispatchStatus === 'idle' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${pickupLoc ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                  <Store className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pickup</p>
                  <p className="font-bold text-slate-800 truncate">{pickupLoc ? "Store Location Set ✅" : "Tap map to select store"}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setSettingType('pickup')} className="text-slate-400 text-xs font-bold">Edit</Button>
              </div>

              <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${dropoffLoc ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deliver To</p>
                  <p className="font-bold text-slate-800 truncate">{dropoffLoc ? "Home Location Set ✅" : "Tap map to select home"}</p>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setSettingType('dropoff')} className="text-slate-400 text-xs font-bold">Edit</Button>
              </div>

              {/* Payment method indicator */}
              <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Paying with:</p>
                <p className="font-bold text-slate-700 text-sm">
                  {paymentMethod === 'cash' ? '💵 Cash on Delivery' : `💳 Card ••••${paymentMethod.replace('card_', '')}`}
                </p>
              </div>

              <Button 
                onClick={startDispatch}
                disabled={!pickupLoc || !dropoffLoc}
                className="w-full py-7 rounded-2xl bg-slate-900 hover:bg-black text-white font-black text-lg shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
              >
                <Navigation2 className="w-5 h-5 fill-white" />
                Confirm Route & Pay R45.00
              </Button>
            </div>
          )}

          {dispatchStatus === 'found' && (
            <div className="text-center space-y-4 py-4 animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <Car className="w-8 h-8 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">Driver is on the way!</h3>
                <p className="text-slate-500 text-sm font-medium">Watch the map to track their live location.</p>
              </div>
            </div>
          )}

          {dispatchStatus === 'none' && (
            <div className="text-center space-y-4 py-4 animate-in slide-in-from-bottom-4">
              <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-rose-600" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900">Order Timed Out</h3>
                <p className="text-slate-500 text-sm">The shop or drivers might be busy.</p>
              </div>
              <Button onClick={() => setDispatchStatus('idle')} variant="outline" className="w-full rounded-xl py-6 font-bold border-2">Try Again</Button>
            </div>
          )}

        </CardContent>
      </Card>
    </div>
  );
}