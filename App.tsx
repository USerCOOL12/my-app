import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { ClientApp } from '@/views/ClientApp';
import { DriverApp } from '@/views/DriverApp';
import { AdminDashboard } from '@/views/AdminDashboard';
import { StoreDashboard } from '@/views/store/StoreDashboard';
import { AuthView } from '@/views/AuthView';
import { ShoppingBag, Car, Store, Settings } from 'lucide-react';
import './App.css';

// 🛑 YOUR ADMIN EMAIL FOR GOD MODE 🛑
const ADMIN_EMAIL = 'mfanampe@gmail.com';

// ─── DLIVA LOGO COMPONENT ─────────────────────────────────────────────────────
function DlivaLogo({ size = 'md', showWordmark = true }: { size?: 'sm' | 'md' | 'lg'; showWordmark?: boolean }) {
  const sizes = {
    sm: { mark: 30, icon: 16, text: 18 },
    md: { mark: 52, icon: 28, text: 22 },
    lg: { mark: 64, icon: 34, text: 26 },
  };
  const s = sizes[size];
  return (
    <div className="flex items-center gap-2">
      <div
        style={{ width: s.mark, height: s.mark, borderRadius: 10, background: '#E8521A' }}
        className="flex items-center justify-center flex-shrink-0"
      >
        <svg width={s.icon} height={s.icon} viewBox="0 0 20 20" fill="none">
          <path d="M5 15 L10 5 L15 15" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="15" r="1.5" fill="white" />
        </svg>
      </div>
      {showWordmark && (
        <span style={{ fontSize: s.text, letterSpacing: '-0.03em', color: '#1C1917', fontWeight: 500 }}>
          dliva
        </span>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────

function RoleSelection({ onSelect }: { onSelect: (role: 'client' | 'driver' | 'admin' | 'store') => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          {/* ✅ Dliva logo replaces the old Settings icon */}
          <div className="flex justify-center mb-4">
            <DlivaLogo size="lg" showWordmark={false} />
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
    () => localStorage.getItem('dliva-role') as any
  );

  const handleAdminRoleSelect = (role: 'client' | 'driver' | 'admin' | 'store') => {
    localStorage.setItem('dliva-role', role);
    setAdminSelectedRole(role);
  };

  const handleLogout = () => {
    localStorage.removeItem('dliva-role');
    setAdminSelectedRole(null);
  };

  if (isLoading) {
    return (
      // ✅ Dliva loading screen replaces old spinner + "Loading Dliva..."
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FDFAF6' }}>
        <div className="text-center flex flex-col items-center gap-4">
          <DlivaLogo size="lg" showWordmark={false} />
          <span style={{ fontSize: 26, letterSpacing: '-0.03em', color: '#1C1917', fontWeight: 500 }}>dliva</span>
          <p style={{ color: '#78716C', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Loading...</p>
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