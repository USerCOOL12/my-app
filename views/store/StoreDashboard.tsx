import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, subscribeToNewOrders } from '@/lib/supabase';
import type { Order, OrderStatus } from '@/types';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ChefHat,
  CheckCircle2,
  Clock,
  ShoppingBag,
  Package,
  AlertCircle,
  LogOut,
  Flame,
  Truck
} from 'lucide-react';

// ─── DLIVA LOGO ───────────────────────────────────────────────────────────────
function DlivaLogo() {
  return (
    <div className="flex items-center gap-2">
      <div style={{ width: 36, height: 36, borderRadius: 9, background: '#E8521A' }} className="flex items-center justify-center flex-shrink-0">
        <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
          <path d="M5 15 L10 5 L15 15" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="15" r="1.5" fill="white" />
        </svg>
      </div>
      <span style={{ fontSize: 20, letterSpacing: '-0.03em', color: '#1C1917', fontWeight: 500 }}>dliva</span>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

export function StoreDashboard({ onLogout }: { onLogout?: () => void }) {
  const { profile, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const newOrders = orders.filter(o => ['pending', 'payment_confirmed', 'pending_store_approval'].includes(o.status));
  const preparingOrders = orders.filter(o => o.status === 'preparing');
  const readyOrders = orders.filter(o => ['ready_for_pickup', 'searching_for_driver'].includes(o.status));

  useEffect(() => {
    fetchStoreOrders();
    const subscription = subscribeToNewOrders((newOrder) => {
      if (['pending', 'payment_confirmed', 'pending_store_approval'].includes(newOrder.status)) {
        setOrders(prev => [newOrder, ...prev]);
      }
    });
    return () => { subscription.unsubscribe(); };
  }, [profile?.id]);

  const fetchStoreOrders = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, store:stores(*)')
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
      const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
      if (error) throw error;
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus as OrderStatus } : o));
    } catch (err: any) {
      alert("Failed to update order: " + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      if (onLogout) onLogout();
      await signOut();
    } catch (err) {
      console.error("Failed to log out", err);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#FDFAF6' }} className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div style={{ width: 56, height: 56, borderRadius: 14, background: '#E8521A' }} className="flex items-center justify-center animate-pulse">
            <svg width="28" height="28" viewBox="0 0 20 20" fill="none">
              <path d="M5 15 L10 5 L15 15" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="10" cy="15" r="1.5" fill="white" />
            </svg>
          </div>
          <p style={{ color: '#78716C', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Warming up the kitchen...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F5F0E8', fontFamily: 'system-ui, sans-serif' }}>

      {/* ── Top Header ─────────────────────────────────────────────────────── */}
      <header style={{ background: '#FDFAF6', borderBottom: '1px solid #E8E0D0', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <DlivaLogo />
            <div style={{ width: 1, height: 28, background: '#E8E0D0' }} />
            <div>
              <p style={{ fontSize: 15, fontWeight: 600, color: '#1C1917', margin: 0 }}>Kitchen Dashboard</p>
              <p style={{ fontSize: 12, color: '#78716C', margin: 0 }}>Manage incoming orders</p>
            </div>
          </div>

          {/* Live Stats + Logout */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StatPill count={newOrders.length} label="New" color="#1C1917" bg="#F0E6D3" />
            <StatPill count={preparingOrders.length} label="Cooking" color="#C2410C" bg="#FEE2D0" />
            <StatPill count={readyOrders.length} label="Ready" color="#15803D" bg="#DCFCE7" />
            <div style={{ width: 1, height: 28, background: '#E8E0D0', margin: '0 8px' }} />
            <button
              onClick={handleLogout}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, border: '1px solid #FECACA', background: 'transparent', color: '#DC2626', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div style={{ maxWidth: 1280, margin: '16px auto 0', padding: '0 24px' }}>
          <Alert variant="destructive">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* ── Three Lanes ────────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>

        {/* Lane 1 — New Orders */}
        <Lane
          icon={<ShoppingBag size={16} />}
          title="Needs Attention"
          count={newOrders.length}
          accentColor="#E8521A"
          headerBg="#FFF4EE"
          borderColor="#FDBA9A"
        >
          {newOrders.map(order => (
            <OrderTicket
              key={order.id}
              order={order}
              buttonLabel="Accept & Start Cooking"
              buttonStyle={{ background: '#E8521A', color: '#fff' }}
              onAction={() => updateOrderStatus(order.id, 'preparing')}
            />
          ))}
          {newOrders.length === 0 && <EmptyLane message="No new orders right now." />}
        </Lane>

        {/* Lane 2 — Cooking */}
        <Lane
          icon={<Flame size={16} />}
          title="Currently Cooking"
          count={preparingOrders.length}
          accentColor="#EA580C"
          headerBg="#FFF7ED"
          borderColor="#FED7AA"
        >
          {preparingOrders.map(order => (
            <OrderTicket
              key={order.id}
              order={order}
              buttonLabel="Food Ready! Call Driver"
              buttonStyle={{ background: '#16A34A', color: '#fff' }}
              onAction={() => updateOrderStatus(order.id, 'searching_for_driver')}
            />
          ))}
          {preparingOrders.length === 0 && <EmptyLane message="Kitchen is clear." />}
        </Lane>

        {/* Lane 3 — Waiting for Driver */}
        <Lane
          icon={<Truck size={16} />}
          title="Waiting for Driver"
          count={readyOrders.length}
          accentColor="#16A34A"
          headerBg="#F0FDF4"
          borderColor="#BBF7D0"
        >
          {readyOrders.map(order => (
            <OrderTicket
              key={order.id}
              order={order}
              isWaiting
            />
          ))}
          {readyOrders.length === 0 && <EmptyLane message="No bags waiting." />}
        </Lane>

      </div>
    </div>
  );
}

// ─── LANE WRAPPER ─────────────────────────────────────────────────────────────
function Lane({ icon, title, count, accentColor, headerBg, borderColor, children }: any) {
  return (
    <div style={{ background: '#FDFAF6', borderRadius: 16, border: `1.5px solid ${borderColor}`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: headerBg, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: `1px solid ${borderColor}` }}>
        <span style={{ color: accentColor }}>{icon}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#1C1917', flex: 1 }}>{title}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: accentColor, background: '#fff', borderRadius: 20, padding: '2px 10px', border: `1px solid ${borderColor}` }}>
          {count}
        </span>
      </div>
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
        {children}
      </div>
    </div>
  );
}

// ─── ORDER TICKET ─────────────────────────────────────────────────────────────
function OrderTicket({ order, buttonLabel, buttonStyle, onAction, isWaiting }: any) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #E8E0D0', overflow: 'hidden' }}>

      {/* Ticket Header */}
      <div style={{ background: '#1C1917', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'monospace', fontSize: 15, fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>
          #{order.order_number || order.id.slice(0, 6).toUpperCase()}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#A8A29E' }}>
          <Clock size={12} />
          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Items */}
      <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {order.items?.map((item: any, idx: number) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, paddingBottom: 8, borderBottom: idx < order.items.length - 1 ? '1px solid #F5F0E8' : 'none' }}>
            <span style={{ background: '#F0E6D3', color: '#1C1917', fontWeight: 700, fontSize: 12, padding: '3px 8px', borderRadius: 6, flexShrink: 0 }}>
              {item.quantity}×
            </span>
            <div>
              <p style={{ fontSize: 14, fontWeight: 600, color: '#1C1917', margin: 0, lineHeight: 1.3 }}>{item.product_name}</p>
              {item.selected_options?.length > 0 && (
                <p style={{ fontSize: 12, color: '#78716C', margin: '3px 0 0' }}>
                  {item.selected_options.map((opt: any) =>
                    opt.choices.map((c: any) => c.choice_name).join(', ')
                  ).join(' • ')}
                </p>
              )}
            </div>
          </div>
        ))}

        {/* Delivery Note */}
        {order.delivery_instructions && (
          <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, padding: '8px 10px', fontSize: 12, color: '#92400E' }}>
            <span style={{ fontWeight: 700 }}>Note: </span>{order.delivery_instructions}
          </div>
        )}

        {/* Action Button */}
        {isWaiting ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '10px', fontSize: 13, fontWeight: 600, color: '#15803D' }}>
            <CheckCircle2 size={15} /> Ready for Pickup
          </div>
        ) : (
          <button
            onClick={onAction}
            style={{ width: '100%', padding: '11px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'opacity 0.15s', ...buttonStyle }}
            onMouseOver={e => (e.currentTarget.style.opacity = '0.88')}
            onMouseOut={e => (e.currentTarget.style.opacity = '1')}
          >
            {buttonLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── EMPTY LANE ───────────────────────────────────────────────────────────────
function EmptyLane({ message }: { message: string }) {
  return (
    <div style={{ padding: '40px 0', textAlign: 'center' }}>
      <p style={{ fontSize: 13, color: '#A8A29E', fontWeight: 500 }}>{message}</p>
    </div>
  );
}

// ─── STAT PILL ────────────────────────────────────────────────────────────────
function StatPill({ count, label, color, bg }: { count: number; label: string; color: string; bg: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: bg, borderRadius: 20, padding: '6px 12px' }}>
      <span style={{ fontSize: 16, fontWeight: 700, color }}>{count}</span>
      <span style={{ fontSize: 11, fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
    </div>
  );
}