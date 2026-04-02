import React, { useState, useEffect } from 'react'; // 🚀 ADDED useEffect
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase'; // 🚀 ADDED SUPABASE IMPORT
import { DriverDashboard } from '@/components/driver/DriverDashboard';
import { DriverIncomingOrders } from '@/components/driver/AvailableOrders'; 
import { MyDeliveries } from '@/components/driver/MyDeliveries';
import { DriverEarnings } from '@/components/driver/DriverEarnings';
import { DriverProfile } from '@/components/driver/DriverProfile';
import { 
  Home, 
  Package, 
  ClipboardList, 
  DollarSign, 
  User, 
  MapPin,
  Power
} from 'lucide-react';

interface DriverAppProps {
  onLogout: () => void;
}

type DriverView = 'dashboard' | 'available' | 'deliveries' | 'earnings' | 'profile';

export function DriverApp({ onLogout }: DriverAppProps) {
  const [currentView, setCurrentView] = useState<DriverView>('dashboard');
  const { profile, updateProfile, signOut } = useAuth();

  // ─── 🚀 LIVE GPS TRACKER ──────────────────────────────────────────────────
  useEffect(() => {
    // Only track if the driver is online and we have their profile ID
    if (!profile?.id || !profile?.is_online) return;

    console.log("Starting Live GPS Tracking...");

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        console.log(`Sending new GPS: ${latitude}, ${longitude}`);

        // Silently update ANY active order this driver currently has in the background
        await supabase
          .from('orders')
          .update({
            driver_lat: latitude,
            driver_lng: longitude
          })
          .eq('driver_id', profile.id)
          .in('status', ['driver_assigned', 'heading_to_store', 'out_for_delivery']); 
      },
      (error) => {
        console.error("GPS Tracking Error:", error);
      },
      { 
        enableHighAccuracy: true, // Forces real GPS, not just cell towers
        maximumAge: 0, 
        timeout: 5000 
      }
    );

    // Clean up the tracker if the component unmounts or driver goes offline
    return () => {
      navigator.geolocation.clearWatch(watchId);
      console.log("Stopped Live GPS Tracking.");
    };
  }, [profile?.id, profile?.is_online]);
  // ──────────────────────────────────────────────────────────────────────────

  const handleLogout = async () => {
    // Set driver offline before logging out
    if (profile?.id) {
      await updateProfile({ is_online: false });
    }
    await signOut();
    onLogout();
  };

  // 🛑 THE ADMIN BYPASS & COMPLIANCE LOCK
  const ADMIN_EMAIL = 'mfanampe@gmail.com';

  const toggleOnlineStatus = async () => {
    if (!profile?.id) return;

    // 1. Is the driver trying to go ONLINE? (We don't care if they are just trying to go offline)
    if (!profile.is_online) {
      
      // 2. Are they the Admin? (God Mode Bypass)
      const isAdmin = profile?.email === ADMIN_EMAIL;
      
      // 3. Are their documents approved? 
      // (Using 'any' here just in case your TypeScript types don't have this column yet)
      const isApproved = (profile as any)?.verification_status === 'approved';

      // 4. If they are NOT the admin, and NOT approved, BLOCK THEM!
      if (!isAdmin && !isApproved) {
        alert("Action Required: Your documents are missing or pending approval. Please upload them in the Compliance tab to go online.");
        
        // Automatically switch their screen to the profile/compliance tab!
        setCurrentView('profile'); 
        return; // This completely stops the function so they stay offline
      }
    }

    // If they passed the checks (or are just going offline), update the database!
    await updateProfile({ is_online: !profile.is_online });
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DriverDashboard onNavigate={(view) => setCurrentView(view as DriverView)} />;
      case 'available':
        // Now calling the correct function name that's exported from AvailableOrders.tsx
        return <DriverIncomingOrders onOrderAccepted={() => setCurrentView('deliveries')} />;
      case 'deliveries':
        return <MyDeliveries />;
      case 'earnings':
        return <DriverEarnings />;
      case 'profile':
        return <DriverProfile onLogout={handleLogout} />;
      default:
        return <DriverDashboard onNavigate={(view) => setCurrentView(view as DriverView)} />;
    }
  };

  // ─── NAVIGATION ITEMS ──────────────────────────────────────────────────────
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home, isActive: currentView === 'dashboard', onClick: () => setCurrentView('dashboard') },
    { id: 'available', label: 'Requests', icon: Package, isActive: currentView === 'available', onClick: () => setCurrentView('available') },
    { id: 'deliveries', label: 'My Jobs', icon: ClipboardList, isActive: currentView === 'deliveries', onClick: () => setCurrentView('deliveries') },
    { id: 'earnings', label: 'Earnings', icon: DollarSign, isActive: currentView === 'earnings', onClick: () => setCurrentView('earnings') },
    { id: 'profile', label: 'Profile', icon: User, isActive: currentView === 'profile', onClick: () => setCurrentView('profile') },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans relative">
      
      {/* ── Premium Glass Header ───────────────────────────────────────────── */}
      <header className="bg-slate-900/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-white/5">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-black text-white tracking-tight text-lg leading-none">Driver Portal</h1>
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider mt-0.5">Kasi Delivery</p>
            </div>
          </div>
          
          {/* Online Toggle */}
          <button
            onClick={toggleOnlineStatus}
            className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all border shadow-sm ${
              profile?.is_online 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Power className={`w-4 h-4 ${profile?.is_online ? 'animate-pulse' : ''}`} />
            <span className="text-sm font-bold uppercase tracking-wider">
              {profile?.is_online ? 'Online' : 'Offline'}
            </span>
          </button>
        </div>
      </header>

      {/* ── Main Content Area ──────────────────────────────────────────────── */}
      <main className="flex-1 overflow-auto pb-28">
        {renderView()}
      </main>

      {/* ── Floating Bottom Navigation Pill (Driver Theme) ─────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 pointer-events-none">
        <div className="max-w-lg mx-auto bg-slate-900/95 backdrop-blur-xl rounded-[2rem] p-2 flex items-center justify-between shadow-2xl shadow-black/50 pointer-events-auto border border-white/5">
          
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 ${
                  item.isActive ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-300 ${item.isActive ? 'scale-110 mb-1' : 'scale-100'}`} />
                
                <span className={`text-[9px] font-bold transition-all duration-300 overflow-hidden ${
                  item.isActive ? 'opacity-100 h-3 mt-0.5' : 'opacity-0 h-0 mt-0'
                }`}>
                  {item.label}
                </span>

                {/* Optional notification badge for new requests */}
                {item.id === 'available' && !item.isActive && profile?.is_online && (
                  <div className="absolute top-2 right-3 w-2 h-2 rounded-full bg-orange-500 animate-pulse border border-slate-900"></div>
                )}
              </button>
            );
          })}

        </div>
      </div>
    </div>
  );
}