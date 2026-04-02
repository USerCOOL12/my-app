import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Order, UserProfile, Store, Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  LayoutDashboard, 
  Users, 
  Store as StoreIcon, 
  ShoppingBag, 
  DollarSign, 
  LogOut,
  TrendingUp,
  Search,
  Filter,
  MapPin,
  Star,
  Plus,
  Trash2,
  Edit,
  Phone,
  Activity,
  Calendar,
  Mail,
  RefreshCw,
  Clock,
  ShieldAlert, // <-- Added the security shield icon
  FileCheck // 🚀 ADDED NEW ICON FOR VERIFICATION TAB
} from 'lucide-react';

// 🚀 ADDED THE IMPORT FOR YOUR NEW VERIFICATION SCREEN
import { VerificationCenter } from '../components/admin/VerificationCenter'; 

// 🛑 YOUR UNIQUE ADMIN EMAIL 🛑
const ADMIN_EMAIL = "mfanampe@gmail.com";

interface AdminDashboardProps {
  onLogout: () => void;
}

// 🚀 UPDATED ADMINVIEW TO INCLUDE 'verification'
type AdminView = 'dashboard' | 'orders' | 'users' | 'stores' | 'drivers' | 'verification';

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');
  const { profile, signOut } = useAuth(); // <-- Pulled your profile to check the email

  const handleLogout = async () => {
    try {
      if (onLogout) onLogout();
      await signOut();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // ─── THE SECURITY BOUNCER ──────────────────────────────────────────────────
  // If anyone besides you tries to open this file, they see this screen.
  if (profile?.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-rose-500/20">
          <ShieldAlert className="w-12 h-12 text-rose-500" />
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight mb-2">Access Denied</h1>
        <p className="text-slate-400 mb-8 max-w-xs">
          This area is highly restricted. Only the system administrator can enter.
        </p>
        <Button 
          onClick={handleLogout} 
          variant="outline" 
          className="border-rose-500/50 text-rose-500 hover:bg-rose-500/10 rounded-xl px-8 font-bold"
        >
          Sign Out
        </Button>
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardOverview />;
      case 'orders': return <OrdersManagement />;
      case 'users': return <UsersManagement />;
      case 'stores': return <StoresManagement />;
      case 'drivers': return <DriversManagement />;
      case 'verification': return <VerificationCenter />; // 🚀 ADDED THIS ROUTE
      default: return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar - Dark Mode Theme for Admin Feel */}
      <aside className="w-64 bg-slate-900 text-slate-300 shadow-xl hidden md:flex flex-col">
        <div className="p-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-wide">ADMIN HQ</h1>
              <p className="text-xs text-indigo-400 font-medium">God Mode Active</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <div className="space-y-2">
            <SidebarButton icon={LayoutDashboard} label="Command Center" isActive={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
            <SidebarButton icon={ShoppingBag} label="All Orders" isActive={currentView === 'orders'} onClick={() => setCurrentView('orders')} />
            <SidebarButton icon={Users} label="User Database" isActive={currentView === 'users'} onClick={() => setCurrentView('users')} />
            <SidebarButton icon={StoreIcon} label="Store Network" isActive={currentView === 'stores'} onClick={() => setCurrentView('stores')} />
            <SidebarButton icon={MapPin} label="Driver Fleet" isActive={currentView === 'drivers'} onClick={() => setCurrentView('drivers')} />
            {/* 🚀 ADDED THE VERIFICATION TAB TO SIDEBAR */}
            <SidebarButton icon={FileCheck} label="Verification Center" isActive={currentView === 'verification'} onClick={() => setCurrentView('verification')} />
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950">
          <Button onClick={handleLogout} variant="ghost" className="w-full justify-start gap-2 text-rose-400 hover:text-rose-300 hover:bg-rose-400/10">
            <LogOut className="w-4 h-4" /> Disconnect
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white shadow-md z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h1 className="font-bold tracking-widest">ADMIN HQ</h1>
          </div>
          <button onClick={handleLogout} className="p-2 text-rose-400 hover:bg-slate-800 rounded-lg">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-auto md:pt-0 pt-16">
        {renderView()}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-50">
        <div className="flex items-center justify-around py-2">
          <MobileNavButton icon={LayoutDashboard} isActive={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} />
          <MobileNavButton icon={ShoppingBag} isActive={currentView === 'orders'} onClick={() => setCurrentView('orders')} />
          <MobileNavButton icon={Users} isActive={currentView === 'users'} onClick={() => setCurrentView('users')} />
          <MobileNavButton icon={StoreIcon} isActive={currentView === 'stores'} onClick={() => setCurrentView('stores')} />
          <MobileNavButton icon={MapPin} isActive={currentView === 'drivers'} onClick={() => setCurrentView('drivers')} />
          {/* 🚀 ADDED THE VERIFICATION TAB TO MOBILE BOTTOM NAV */}
          <MobileNavButton icon={FileCheck} isActive={currentView === 'verification'} onClick={() => setCurrentView('verification')} />
        </div>
      </nav>
    </div>
  );
}

/* =========================================
   1. DASHBOARD OVERVIEW
   ========================================= */
function DashboardOverview() {
  const [stats, setStats] = useState({ total_orders: 0, total_revenue: 0, total_users: 0, total_drivers: 0, active_orders: 0 });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
      const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: driverCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'driver');
      const { data: revenueData } = await supabase.from('orders').select('total_amount').neq('status', 'cancelled');
      const totalRev = revenueData?.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0) || 0;

      setStats({
        total_orders: orderCount || 0,
        total_revenue: totalRev,
        total_users: userCount || 0,
        total_drivers: driverCount || 0,
        active_orders: 0
      });

      const { data: orders } = await supabase.from('orders')
        .select('*, store:stores(*), client:profiles!client_id(*)')
        .order('created_at', { ascending: false })
        .limit(6);
      
      if (orders) setRecentOrders(orders as Order[]);
    } catch(err) {
      console.error("Dashboard error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const statCards = [
    { title: 'Platform Revenue', value: `R${stats.total_revenue.toFixed(2)}`, icon: DollarSign, color: 'bg-emerald-500', trend: '+12.5%' },
    { title: 'Total Orders', value: stats.total_orders, icon: ShoppingBag, color: 'bg-indigo-500', trend: '+8.2%' },
    { title: 'Registered Users', value: stats.total_users, icon: Users, color: 'bg-blue-500', trend: '+15.3%' },
    { title: 'Active Drivers', value: stats.total_drivers, icon: MapPin, color: 'bg-violet-500', trend: '+5.1%' },
  ];

  return (
    <div className="p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Command Center</h2>
          <p className="text-slate-500">Live platform metrics and overview</p>
        </div>
        <Button onClick={fetchDashboardData} variant="outline" className="gap-2 bg-white">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <Card key={card.title} className="border-0 shadow-md hover:shadow-lg transition-shadow bg-white relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 ${card.color} opacity-10 rounded-bl-full`}></div>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center shadow-inner`}>
                  <card.icon className="w-6 h-6 text-white" />
                </div>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-emerald-200">
                  <TrendingUp className="w-3 h-3 mr-1" /> {card.trend}
                </Badge>
              </div>
              <p className="text-3xl font-black text-slate-800">{card.value}</p>
              <p className="text-sm text-slate-500 font-medium mt-1">{card.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Order Feed Preview */}
      <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        Live Action Feed
      </h3>
      <Card className="border-0 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Order #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Store</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-medium text-slate-700">#{order.order_number || order.id.slice(0,8)}</td>
                  <td className="px-6 py-4 text-slate-900 font-medium">{order.client?.full_name || 'Guest'}</td>
                  <td className="px-6 py-4 text-slate-600">{order.store?.name}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">R{(order.total_amount || 0).toFixed(2)}</td>
                  <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* =========================================
   2. ORDERS MANAGEMENT
   ========================================= */
function OrdersManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchOrders = async () => {
    setIsLoading(true);
    const { data } = await supabase.from('orders')
      .select('*, store:stores(*), client:profiles!client_id(*), driver:profiles!driver_id(*)')
      .order('created_at', { ascending: false });
    if (data) setOrders(data as Order[]);
    setIsLoading(false);
  };

  useEffect(() => { fetchOrders(); }, []);

  const filteredOrders = orders.filter(o => 
    (o.order_number && o.order_number.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (o.store?.name && o.store?.name.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (o.client?.full_name && o.client?.full_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Order Master List</h2>
          <p className="text-slate-500">View and track every order in the system</p>
        </div>
        <Button onClick={fetchOrders} variant="outline" size="sm" className="bg-white">
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh Database
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input placeholder="Search by Order ID, Store, or Customer..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 border-slate-300 shadow-sm py-6 text-lg" />
        </div>
      </div>

      <Card className="border-0 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-900 text-slate-200 font-semibold">
              <tr>
                <th className="px-6 py-4">Order Info</th>
                <th className="px-6 py-4">Store</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Financials</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-mono font-bold text-slate-900">#{order.order_number || order.id.substring(0,8)}</p>
                    <p className="text-xs text-slate-500 mt-1">{order.items?.length || 1} items</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900 flex items-center gap-2">
                      <StoreIcon className="w-4 h-4 text-indigo-500" /> {order.store?.name || 'Unknown'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-900">{order.client?.full_name || 'Guest Customer'}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[200px]" title={order.delivery_address}>{order.delivery_address}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-emerald-600">R{(order.total_amount || 0).toFixed(2)}</p>
                    <p className="text-xs text-slate-500">Fee: R{(order.delivery_fee || 0).toFixed(2)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-6 py-4 text-right text-slate-500 text-xs font-medium">
                    <p>{new Date(order.created_at).toLocaleDateString()}</p>
                    <p>{new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 font-medium bg-slate-50">No orders match your search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* =========================================
   3. USERS MANAGEMENT
   ========================================= */
function UsersManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    setIsLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data as UserProfile[]);
    setIsLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  return (
    <div className="p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">User Database</h2>
          <p className="text-slate-500">Total registered accounts: {users.length}</p>
        </div>
        <Button onClick={fetchUsers} variant="outline" size="sm" className="bg-white">
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <Card className="border-0 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Account Holder</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-700 font-bold rounded-full flex items-center justify-center">
                        {user.full_name ? user.full_name.charAt(0).toUpperCase() : <Users className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.full_name || 'Anonymous User'}</p>
                        <p className="text-xs text-slate-400 font-mono">ID: {user.id.slice(0,8)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400"/> {user.email || 'No email provided'}</div>
                    {user.phone && <div className="flex items-center gap-2 mt-1"><Phone className="w-4 h-4 text-slate-400"/> {user.phone}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'driver' ? 'default' : 'secondary'} className="uppercase tracking-wider text-xs">
                      {user.role || 'client'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-slate-500 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* =========================================
   4. STORES MANAGEMENT (Kept Forms Intact)
   ========================================= */
function StoresManagement() {
  const [stores, setStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isStoreDialogOpen, setIsStoreDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', address: '', category: '', description: '', neighborhood: '', phone: '', email: '', delivery_fee: '15', min_order_amount: '30' });

  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [selectedStoreForProduct, setSelectedStoreForProduct] = useState<Store | null>(null);
  const [isSubmittingProduct, setIsSubmittingProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', category: 'Menu' });

  const fetchStores = async () => {
    setIsLoading(true);
    const { data } = await supabase.from('stores').select('*').order('created_at', { ascending: false });
    if (data) setStores(data as Store[]);
    setIsLoading(false);
  };

  useEffect(() => { fetchStores(); }, []);

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('stores').insert([{
        name: newStore.name, address: newStore.address, category: newStore.category, description: newStore.description || newStore.name, phone: newStore.phone, email: newStore.email || null,
        is_open: true, rating: 0, review_count: 0, delivery_fee: Number(newStore.delivery_fee) || 15, min_order_amount: Number(newStore.min_order_amount) || 30, delivery_time_min: 20, delivery_time_max: 45, latitude: 0, longitude: 0, opening_hours: {},
      }]);
      if (error) throw error;
      setNewStore({ name: '', address: '', category: '', description: '', neighborhood: '', phone: '', email: '', delivery_fee: '15', min_order_amount: '30' });
      setIsStoreDialogOpen(false);
      fetchStores();
    } catch (error: any) { alert('Failed to add store: ' + error.message); } finally { setIsSubmitting(false); }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStoreForProduct) return;
    setIsSubmittingProduct(true);
    try {
      const { error } = await supabase.from('products').insert([{
        store_id: selectedStoreForProduct.id, name: newProduct.name, description: newProduct.description, price: Number(newProduct.price), category: newProduct.category, is_available: true
      }]);
      if (error) throw error;
      setNewProduct({ name: '', description: '', price: '', category: 'Menu' });
      setIsProductDialogOpen(false);
      alert('Product added successfully!');
    } catch (error: any) { alert('Failed to add product: ' + error.message); } finally { setIsSubmittingProduct(false); }
  };

  const openProductDialog = (store: Store) => { setSelectedStoreForProduct(store); setIsProductDialogOpen(true); };

  return (
    <div className="p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Store Network</h2>
          <p className="text-slate-500">Manage all vendors and their menus</p>
        </div>
        
        <Dialog open={isStoreDialogOpen} onOpenChange={setIsStoreDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-md"><Plus className="w-5 h-5 mr-2"/> Onboard New Store</Button>
          </DialogTrigger>
          {/* Add Store Dialog Content remains exactly as it was */}
          <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Add a New Local Shop</DialogTitle></DialogHeader>
            <form onSubmit={handleAddStore} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Store Name *</label>
                <Input placeholder="e.g. Mama's Kitchen" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="e.g. 064 123 4567" value={newStore.phone} onChange={(e) => setNewStore({ ...newStore, phone: e.target.value })} className="pl-10" required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Address / Location *</label>
                <Input placeholder="e.g. 123 Steve Biko Street" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Category *</label>
                <Input placeholder="e.g. fast-food, grocery, pharmacy" value={newStore.category} onChange={(e) => setNewStore({ ...newStore, category: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Description</label>
                <Input placeholder="e.g. Best kotas in the kasi" value={newStore.description} onChange={(e) => setNewStore({ ...newStore, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Delivery Fee (R)</label>
                  <Input type="number" placeholder="15" value={newStore.delivery_fee} onChange={(e) => setNewStore({ ...newStore, delivery_fee: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Min Order (R)</label>
                  <Input type="number" placeholder="30" value={newStore.min_order_amount} onChange={(e) => setNewStore({ ...newStore, min_order_amount: e.target.value })} />
                </div>
              </div>
              <Button type="submit" className="w-full bg-indigo-600 text-white hover:bg-indigo-700" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Store'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
        
        {/* Add Product Dialog Content remains exactly as it was */}
        <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Item to Menu</DialogTitle>
              <p className="text-sm text-gray-500">Adding to: <strong className="text-indigo-600">{selectedStoreForProduct?.name}</strong></p>
            </DialogHeader>
            <form onSubmit={handleAddProduct} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Item Name</label>
                <Input placeholder="e.g. Super Kota" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Price (R)</label>
                <Input type="number" step="0.01" placeholder="e.g. 45.00" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Menu Category</label>
                <Input placeholder="e.g. Mains, Drinks, Specials" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Description</label>
                <Input placeholder="e.g. Chips, russian, cheese, egg" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} />
              </div>
              <Button type="submit" className="w-full bg-emerald-600 text-white hover:bg-emerald-700" disabled={isSubmittingProduct}>
                {isSubmittingProduct ? 'Saving Item...' : 'Publish Item to Menu'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((store) => (
          <Card key={store.id} className="border-0 shadow-md hover:shadow-lg transition-all overflow-hidden bg-white">
            <div className="h-2 bg-indigo-500 w-full"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                    <StoreIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{store.name}</h3>
                    <Badge variant="secondary" className="bg-slate-100 text-slate-600 mt-1 capitalize">{store.category}</Badge>
                  </div>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600 mb-6">
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400"/> {store.address}</p>
                {store.phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400"/> {store.phone}</p>}
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded mt-2">
                  <span className="font-medium text-slate-700">Delivery Fee:</span>
                  <span className="font-bold text-slate-900">R{store.delivery_fee}</span>
                </div>
              </div>
              <Button className="w-full bg-slate-900 text-white hover:bg-slate-800" onClick={() => openProductDialog(store)}>
                <Plus className="w-4 h-4 mr-2" /> Add Menu Item
              </Button>
            </CardContent>
          </Card>
        ))}
        {stores.length === 0 && !isLoading && (
          <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl shadow-sm">
            <StoreIcon className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-lg font-medium">No stores on the network yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================
   5. DRIVERS MANAGEMENT
   ========================================= */
function DriversManagement() {
  const [drivers, setDrivers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDrivers = async () => {
    setIsLoading(true);
    const { data } = await supabase.from('profiles').select('*').eq('role', 'driver').order('created_at', { ascending: false });
    if (data) setDrivers(data as UserProfile[]);
    setIsLoading(false);
  };

  useEffect(() => { fetchDrivers(); }, []);

  return (
    <div className="p-6 pb-24 md:pb-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Driver Fleet</h2>
          <p className="text-slate-500">Manage delivery personnel</p>
        </div>
        <Button onClick={fetchDrivers} variant="outline" size="sm" className="bg-white">
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {drivers.map((driver) => (
          <Card key={driver.id} className="border-0 shadow-md hover:shadow-lg transition-all bg-white overflow-hidden relative">
            {driver.is_online && <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>}
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center shadow-inner">
                  <Users className="w-8 h-8 text-slate-400" /> {/* Fixed bug here! */}
                </div>
                <div>
                  <h3 className="font-bold text-xl text-slate-900">{driver.full_name || 'Driver'}</h3>
                  <Badge className={`mt-1 ${driver.is_online ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {driver.is_online ? 'Active / Online' : 'Offline'}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm text-slate-600 border-t border-slate-100 pt-4 mt-2">
                <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400"/> {driver.email || 'No email on file'}</p>
                {driver.phone && <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400"/> {driver.phone}</p>}
                <p className="flex items-center gap-2 text-slate-400 text-xs mt-2">
                  <Calendar className="w-3 h-3"/> 
                  Joined: {driver.created_at ? new Date(driver.created_at).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
        {drivers.length === 0 && !isLoading && (
          <div className="col-span-full p-12 text-center text-slate-500 bg-white rounded-xl shadow-sm">
            <Users className="w-12 h-12 mx-auto text-slate-300 mb-4" /> {/* Fixed bug here! */}
            <p className="text-lg font-medium">No drivers registered yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================
   UI HELPERS
   ========================================= */
const StatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case 'delivered': return <Badge className="bg-emerald-100 text-emerald-700 shadow-sm px-3 py-1">Delivered</Badge>;
    case 'cancelled': return <Badge className="bg-rose-100 text-rose-700 shadow-sm px-3 py-1">Cancelled</Badge>;
    case 'pending': 
    case 'payment_confirmed': return <Badge className="bg-amber-100 text-amber-700 shadow-sm px-3 py-1 animate-pulse">New Order</Badge>;
    case 'preparing': return <Badge className="bg-orange-100 text-orange-700 shadow-sm px-3 py-1">Cooking</Badge>;
    case 'ready_for_pickup': return <Badge className="bg-lime-100 text-lime-700 shadow-sm px-3 py-1">Awaiting Driver</Badge>;
    default: return <Badge className="bg-indigo-100 text-indigo-700 shadow-sm px-3 py-1 capitalize">{status.replace('_', ' ')}</Badge>;
  }
};

interface SidebarButtonProps { icon: React.ElementType; label: string; isActive: boolean; onClick: () => void; }
function SidebarButton({ icon: Icon, label, isActive, onClick }: SidebarButtonProps) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${isActive ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
      <Icon className="w-5 h-5" /> <span>{label}</span>
    </button>
  );
}

interface MobileNavButtonProps { icon: React.ElementType; isActive: boolean; onClick: () => void; }
function MobileNavButton({ icon: Icon, isActive, onClick }: MobileNavButtonProps) {
  return (
    <button onClick={onClick} className={`p-3 rounded-xl transition-all ${isActive ? 'text-indigo-400 bg-slate-800 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
      <Icon className="w-6 h-6" />
    </button>
  );
}