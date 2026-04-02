import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { HomeView } from '@/components/client/HomeView';
import { StoresView } from '@/components/client/StoresView';
import { StoreDetailView } from '@/components/client/StoreDetailView';
import { CartView } from '@/components/client/CartView';
import { CheckoutView } from '@/components/client/CheckoutView';
import { OrdersView } from '@/components/client/OrdersView';
import { OrderTrackingView } from '@/components/client/OrderTrackingView';
import { ProfileView } from '@/components/client/ProfileView';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Home, 
  Store, 
  ShoppingCart, 
  ClipboardList, 
  User, 
  LogOut,
  MapPin,
  Search,
  Bell
} from 'lucide-react';

interface ClientAppProps {
  onLogout: () => void;
}

type ClientView = 
  | 'home' 
  | 'stores' 
  | 'store-detail' 
  | 'cart' 
  | 'checkout' 
  | 'orders' 
  | 'order-tracking' 
  | 'profile';

export function ClientApp({ onLogout }: ClientAppProps) {
  const [currentView, setCurrentView] = useState<ClientView>('home');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const { profile, signOut } = useAuth();
  const { getItemCount } = useCart();

  const handleLogout = async () => {
    await signOut();
    onLogout();
  };

  const navigateToStore = (storeId: string) => {
    setSelectedStoreId(storeId);
    setCurrentView('store-detail');
  };

  const navigateToOrderTracking = (orderId: string) => {
    setSelectedOrderId(orderId);
    setCurrentView('order-tracking');
  };

  const navigateBack = () => {
    switch (currentView) {
      case 'store-detail':
        setCurrentView('stores');
        setSelectedStoreId(null);
        break;
      case 'checkout':
        setCurrentView('cart');
        break;
      case 'order-tracking':
        setCurrentView('orders');
        setSelectedOrderId(null);
        break;
      default:
        setCurrentView('home');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomeView 
            onNavigate={(view) => setCurrentView(view as ClientView)}
            onStoreSelect={navigateToStore}
          />
        );
      case 'stores':
        return (
          <StoresView 
            onStoreSelect={navigateToStore}
          />
        );
      case 'store-detail':
        return selectedStoreId ? (
          <StoreDetailView 
            storeId={selectedStoreId}
            onBack={navigateBack}
            // THIS IS THE MAGIC LINE WE ADDED! 
            onViewCart={() => setCurrentView('cart')}
          />
        ) : null;
      case 'cart':
        return (
          <CartView 
            onCheckout={() => setCurrentView('checkout')}
            onContinueShopping={() => setCurrentView('stores')}
          />
        );
      case 'checkout':
        return (
          <CheckoutView 
            onBack={navigateBack}
            onOrderComplete={(orderId) => navigateToOrderTracking(orderId)}
          />
        );
      case 'orders':
        return (
          <OrdersView 
            onOrderSelect={navigateToOrderTracking}
          />
        );
      case 'order-tracking':
        return selectedOrderId ? (
          <OrderTrackingView 
            onBack={navigateBack}
          />
        ) : null;
      case 'profile':
        return (
          <ProfileView 
            onLogout={handleLogout}
          />
        );
      default:
        return <HomeView onNavigate={(view) => setCurrentView(view as ClientView)} onStoreSelect={navigateToStore} />;
    }
  };

  const cartItemCount = getItemCount();

  // Hide bottom nav for certain views
  const hideBottomNav = ['checkout', 'order-tracking'].includes(currentView);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      {!hideBottomNav && (
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-gray-900">Kasi Delivery</h1>
                <p className="text-xs text-gray-500">Delivering to your door</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentView('cart')}
                className="relative p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ShoppingCart className="w-5 h-5 text-gray-700" />
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-orange-500 text-white text-xs">
                    {cartItemCount}
                  </Badge>
                )}
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <Bell className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {renderView()}
      </main>

      {/* Bottom Navigation */}
      {!hideBottomNav && (
        <nav className="bg-white border-t border-gray-200 sticky bottom-0 z-50 safe-area-bottom">
          <div className="max-w-lg mx-auto px-4">
            <div className="flex items-center justify-around py-2">
              <NavButton
                icon={Home}
                label="Home"
                isActive={currentView === 'home'}
                onClick={() => setCurrentView('home')}
              />
              <NavButton
                icon={Store}
                label="Stores"
                isActive={currentView === 'stores' || currentView === 'store-detail'}
                onClick={() => setCurrentView('stores')}
              />
              <NavButton
                icon={ClipboardList}
                label="Orders"
                isActive={currentView === 'orders' || currentView === 'order-tracking'}
                onClick={() => setCurrentView('orders')}
              />
              <NavButton
                icon={User}
                label="Profile"
                isActive={currentView === 'profile'}
                onClick={() => setCurrentView('profile')}
              />
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}

interface NavButtonProps {
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function NavButton({ icon: Icon, label, isActive, onClick }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
        isActive 
          ? 'text-orange-600 bg-orange-50' 
          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      }`}
    >
      <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}