import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { ClientApp } from '@/views/ClientApp';
import { DriverApp } from '@/views/DriverApp';
import { AdminDashboard } from '@/views/AdminDashboard';
import { StoreDashboard } from '@/views/store/StoreDashboard';
import { AuthView } from '@/views/AuthView';
import { Loader2, MapPin, ShoppingBag, Car, Store, Settings } from 'lucide-react';
import './App.css';

// 🛑 YOUR ADMIN EMAIL FOR GOD MODE 🛑
const ADMIN_EMAIL = 'mfanampe@gmail.com';

function RoleSelection({ onSelect }: { onSelect: (role: 'client' | 'driver' | 'admin' | 'store') => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/50">
            <Settings className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Admin God Mode</h1>
          <p className="text-indigo-200 mt-2 font-medium">Which environment are you testing?</p>
        </div>

        <div className="space-y-4">
          <button onClick={() => onSelect('client')} className="w-full p-6 bg-white rounded-2xl text-slate-900 hover:bg-orange-50 transition-all shadow-lg flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center"><ShoppingBag className="w-6 h-6 text-orange-600" /></div>
            <div className="text-left"><h3 className="font-black text-lg">Customer App</h3><p className="text-slate-500 text-sm">Test ordering flow</p></div>
          </button>

          <button onClick={() => onSelect('driver')} className="w-full p-6 bg-white rounded-2xl text-slate-900 hover:bg-blue-50 transition-all shadow-lg flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center"><Car className="w-6 h-6 text-blue-600" /></div>
            <div className="text-left"><h3 className="font-black text-lg">Driver App</h3><p className="text-slate-500 text-sm">Test delivery flow</p></div>
          </button>

          <button onClick={() => onSelect('store')} className="w-full p-6 bg-white rounded-2xl text-slate-900 hover:bg-green-50 transition-all shadow-lg flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center"><Store className="w-6 h-6 text-green-600" /></div>
            <div className="text-left"><h3 className="font-black text-lg">Kitchen Terminal</h3><p className="text-slate-500 text-sm">Test restaurant prep</p></div>
          </button>

          <button onClick={() => onSelect('admin')} className="w-full p-6 bg-white rounded-2xl text-slate-900 hover:bg-purple-50 transition-all shadow-lg flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center"><Settings className="w-6 h-6 text-purple-600" /></div>
            <div className="text-left"><h3 className="font-black text-lg">Admin Dashboard</h3><p className="text-slate-500 text-sm">Manage the platform</p></div>
          </button>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading, profile } = useAuth();
  
  // Only the Admin uses local storage to remember which mode they selected
  const [adminSelectedRole, setAdminSelectedRole] = useState<'client' | 'driver' | 'admin' | 'store' | null>(
    () => localStorage.getItem('kasi-role') as any
  );

  const handleAdminRoleSelect = (role: 'client' | 'driver' | 'admin' | 'store') => {
    localStorage.setItem('kasi-role', role);
    setAdminSelectedRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('kasi-role');
    setAdminSelectedRole(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-orange-600 mx-auto mb-4" />
          <p className="text-slate-500 font-medium tracking-widest uppercase text-sm">Loading Kasi Delivery...</p>
        </div>
      </div>
    );
  }

  // Not logged in? Show Auth Screen
  if (!isAuthenticated) {
    return <AuthView defaultRole="client" />;
  }

  // ─── 🚀 THE AUTO-ROUTING LOGIC ─────────────────────────────────────────────
  
  // SCENARIO 1: The Creator logs in (God Mode)
  if (profile?.email === ADMIN_EMAIL) {
    // If they haven't picked a view yet, show them the 4 buttons
    if (!adminSelectedRole) {
      return <RoleSelection onSelect={handleAdminRoleSelect} />;
    }
    // Route them to their selection
    switch (adminSelectedRole) {
      case 'driver': return <DriverApp onLogout={handleLogout} />;
      case 'admin': return <AdminDashboard onLogout={handleLogout} />;
      case 'store': return <StoreDashboard onLogout={handleLogout} />;
      case 'client':
      default: return <ClientApp onLogout={handleLogout} />;
    }
  }

  // SCENARIO 2: Normal user logs in (Auto-Boot)
  // They never see the 4 buttons. They are instantly teleported to their app!
  const userRole = profile?.role || 'client';

  switch (userRole) {
    case 'driver':
      return <DriverApp onLogout={handleLogout} />;
    case 'store':
      return <StoreDashboard onLogout={handleLogout} />;
    case 'client':
    default:
      return <ClientApp onLogout={handleLogout} />;
  }
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}

export default App;