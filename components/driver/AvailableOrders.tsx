import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MapPin,
  Store,
  Clock,
  Zap,
  CheckCircle2,
  XCircle,
  Loader2,
  BellRing,
  Navigation,
  Banknote,
} from 'lucide-react';

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface IncomingOrder {
  id: string;
  client_id: string;
  pickup_latitude: number;
  pickup_longitude: number;
  delivery_latitude: number;
  delivery_longitude: number;
  total_amount: number;
  payment_status: string;
  status: string;
  created_at: string;
}

// ─── HELPER: Calculate rough distance in km between two lat/lng points ────────
function getDistanceKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): string {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export function DriverIncomingOrders({ onOrderAccepted }: { onOrderAccepted?: (orderId: string) => void }) {
  const { profile } = useAuth();

  const [incomingOrder, setIncomingOrder] = useState<IncomingOrder | null>(null);
  const [actionStatus, setActionStatus] = useState<'idle' | 'accepting' | 'declining' | 'accepted' | 'declined'>('idle');
  const [isListening, setIsListening] = useState(true);
  const [countdown, setCountdown] = useState(30); // 30 seconds to respond
  const [noOrders, setNoOrders] = useState(false);

  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── CLEAR TIMERS ──────────────────────────────────────────────────────────
  const clearTimers = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  // ─── START COUNTDOWN WHEN ORDER COMES IN ───────────────────────────────────
  const startCountdown = () => {
    setCountdown(30);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current!);
          // Auto-decline: timed out
          handleDecline(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // ─── REAL-TIME LISTENER FOR NEW ORDERS ─────────────────────────────────────
  useEffect(() => {
    if (!isListening) return;

    // First: check if there's already an unassigned order waiting
    const fetchExistingOrder = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('status', 'searching_for_driver')
        .order('created_at', { ascending: true })
        .limit(1)
        .single();

      if (data && !error) {
        setIncomingOrder(data);
        startCountdown();
      } else {
        setNoOrders(true);
      }
    };

    fetchExistingOrder();

    // Then: subscribe for new ones coming in live
    const channel = supabase
      .channel('driver_incoming_orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
          // Only surface orders waiting for a driver
        },
        (payload) => {
          const order = payload.new as IncomingOrder;
          if (order.status === 'searching_for_driver') {
            setIncomingOrder(order);
            setNoOrders(false);
            setActionStatus('idle');
            startCountdown();
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  // ─── ACCEPT ORDER ──────────────────────────────────────────────────────────
  const handleAccept = async () => {
    if (!incomingOrder || !profile) return;
    clearTimers();
    setActionStatus('accepting');

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: 'driver_assigned',      // This triggers the customer's real-time listener
          driver_id: profile.id,          // Log which driver took it
        })
        .eq('id', incomingOrder.id)
        .eq('status', 'searching_for_driver'); // Safety: only accept if still open

      if (error) throw error;

      setActionStatus('accepted');
      if (onOrderAccepted) onOrderAccepted(incomingOrder.id);
    } catch (err) {
      console.error('Accept error:', err);
      setActionStatus('idle');
    }
  };

  // ─── DECLINE ORDER ─────────────────────────────────────────────────────────
  const handleDecline = async (timedOut = false) => {
    if (!incomingOrder) return;
    clearTimers();
    setActionStatus('declining');

    try {
      // We don't reassign — just let the order remain open for another driver.
      // Optional: you could log declined drivers in a separate table.
      setActionStatus('declined');

      // After 2 seconds, reset and listen for the next order
      timeoutRef.current = setTimeout(() => {
        setIncomingOrder(null);
        setActionStatus('idle');
        setNoOrders(true);
        setIsListening(false);
        // Re-trigger listener by toggling isListening
        setTimeout(() => setIsListening(true), 100);
      }, 2000);
    } catch (err) {
      console.error('Decline error:', err);
      setActionStatus('idle');
    }
  };

  // ─── COUNTDOWN COLOR ───────────────────────────────────────────────────────
  const countdownColor =
    countdown > 15 ? 'text-emerald-400' :
    countdown > 7  ? 'text-amber-400'   :
                     'text-rose-400';

  // ─── RENDER ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">

      {/* ── Top Bar ── */}
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Driver Mode</p>
          <h1 className="text-2xl font-black text-white tracking-tight">Incoming Orders</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${isListening ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
          <span className="text-xs font-bold text-slate-400">{isListening ? 'ONLINE' : 'OFFLINE'}</span>
        </div>
      </div>

      <div className="flex-1 px-4 pb-10 flex flex-col">

        {/* ── NO ORDER STATE ── */}
        {!incomingOrder && actionStatus === 'idle' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-20 animate-in fade-in duration-500">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center">
                <BellRing className="w-10 h-10 text-slate-500" />
              </div>
              {isListening && (
                <>
                  <div className="absolute inset-0 rounded-full border-2 border-orange-500/30 animate-ping" />
                  <div className="absolute -inset-3 rounded-full border border-orange-500/10 animate-pulse" />
                </>
              )}
            </div>
            <div className="text-center">
              <p className="text-lg font-black text-slate-300">Waiting for Orders</p>
              <p className="text-sm text-slate-600 mt-1">New deliveries will appear here instantly</p>
            </div>

            {/* Online/Offline toggle */}
            <Button
              onClick={() => setIsListening((prev) => !prev)}
              variant="outline"
              className={`rounded-full px-8 py-5 font-bold border-2 text-sm ${
                isListening
                  ? 'border-rose-500/50 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20'
                  : 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
              }`}
            >
              {isListening ? 'Go Offline' : 'Go Online'}
            </Button>
          </div>
        )}

        {/* ── INCOMING ORDER CARD ── */}
        {incomingOrder && (actionStatus === 'idle' || actionStatus === 'accepting' || actionStatus === 'declining') && (
          <div className="flex-1 flex flex-col gap-4 animate-in slide-in-from-bottom-6 duration-400">

            {/* Urgency banner */}
            <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-orange-500/15 border border-orange-500/30">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-orange-400 fill-orange-400" />
                <span className="text-xs font-black text-orange-300 uppercase tracking-widest">New Delivery Request</span>
              </div>
              <span className={`text-xl font-black tabular-nums ${countdownColor}`}>
                {countdown}s
              </span>
            </div>

            {/* Order details card */}
            <Card className="bg-slate-900 border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
              <CardContent className="p-0">

                {/* Earnings strip */}
                <div className="bg-gradient-to-r from-emerald-900/60 to-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-emerald-400" />
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Earnings</span>
                  </div>
                  <span className="text-2xl font-black text-emerald-300">
                    R{(incomingOrder.total_amount * 0.8).toFixed(2)}
                  </span>
                </div>

                {/* Route info */}
                <div className="px-6 py-5 space-y-4">

                  {/* Pickup */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Store className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Pickup</p>
                      <p className="font-bold text-white text-sm leading-tight">
                        {incomingOrder.pickup_latitude.toFixed(4)}, {incomingOrder.pickup_longitude.toFixed(4)}
                      </p>
                    </div>
                  </div>

                  {/* Dotted line connector */}
                  <div className="ml-5 border-l-2 border-dashed border-slate-700 h-5" />

                  {/* Dropoff */}
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <MapPin className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Deliver To</p>
                      <p className="font-bold text-white text-sm leading-tight">
                        {incomingOrder.delivery_latitude.toFixed(4)}, {incomingOrder.delivery_longitude.toFixed(4)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-px bg-slate-800 border-t border-slate-800">
                  {[
                    {
                      label: 'Distance',
                      value: `${getDistanceKm(
                        incomingOrder.pickup_latitude,
                        incomingOrder.pickup_longitude,
                        incomingOrder.delivery_latitude,
                        incomingOrder.delivery_longitude
                      )} km`,
                      icon: <Navigation className="w-3.5 h-3.5" />,
                    },
                    {
                      label: 'Est. Time',
                      value: '~12 min',
                      icon: <Clock className="w-3.5 h-3.5" />,
                    },
                    {
                      label: 'Payment',
                      value: incomingOrder.payment_status === 'pending' ? 'COD' : 'Paid',
                      icon: <Banknote className="w-3.5 h-3.5" />,
                    },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-slate-900 px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-slate-500 mb-1">
                        {stat.icon}
                        <span className="text-[9px] font-bold uppercase tracking-widest">{stat.label}</span>
                      </div>
                      <p className="font-black text-white text-sm">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-2">
              <Button
                onClick={() => handleDecline()}
                disabled={actionStatus !== 'idle'}
                variant="outline"
                className="py-7 rounded-2xl border-2 border-slate-700 bg-slate-900 text-slate-400 font-black text-base hover:bg-slate-800 hover:border-rose-500/50 hover:text-rose-400 transition-all active:scale-95 disabled:opacity-50"
              >
                {actionStatus === 'declining' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <XCircle className="w-5 h-5 mr-2" />
                    Decline
                  </>
                )}
              </Button>

              <Button
                onClick={handleAccept}
                disabled={actionStatus !== 'idle'}
                className="py-7 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-black text-base shadow-xl shadow-orange-500/30 active:scale-95 transition-all disabled:opacity-50"
              >
                {actionStatus === 'accepting' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Accept
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ── ACCEPTED STATE ── */}
        {actionStatus === 'accepted' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-400" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-black text-white">Order Accepted!</h2>
              <p className="text-slate-400 mt-2 text-sm">Head to the pickup location.</p>
            </div>
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-6 py-2 rounded-full text-sm font-bold">
              R{(incomingOrder ? incomingOrder.total_amount * 0.8 : 0).toFixed(2)} earned
            </Badge>
          </div>
        )}

        {/* ── DECLINED STATE ── */}
        {actionStatus === 'declined' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 animate-in zoom-in duration-300">
            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center">
              <XCircle className="w-12 h-12 text-slate-500" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-black text-slate-300">Order Skipped</h2>
              <p className="text-slate-600 text-sm mt-1">Listening for next order...</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}