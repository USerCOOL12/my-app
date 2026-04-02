import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import type { Store, Order } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Search, 
  MapPin, 
  Clock, 
  Star, 
  ArrowRight,
  Flame,
  Percent,
  Utensils,
  ShoppingBag,
  Pill,
  Wine,
  Gift,
  PawPrint
} from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: string) => void;
  onStoreSelect: (storeId: string) => void;
}

// We keep categories hardcoded because it's much faster for the app to load, 
// and gives you these beautiful built-in Lucide icons!
const categories = [
  { id: 'food', name: 'Food', icon: Utensils, color: 'bg-orange-100 text-orange-600' },
  { id: 'groceries', name: 'Groceries', icon: ShoppingBag, color: 'bg-green-100 text-green-600' },
  { id: 'pharmacy', name: 'Pharmacy', icon: Pill, color: 'bg-red-100 text-red-600' },
  { id: 'alcohol', name: 'Alcohol', icon: Wine, color: 'bg-purple-100 text-purple-600' },
  { id: 'retail', name: 'Retail', icon: Gift, color: 'bg-blue-100 text-blue-600' },
  { id: 'pet_supplies', name: 'Pets', icon: PawPrint, color: 'bg-yellow-100 text-yellow-600' },
];

export function HomeView({ onNavigate, onStoreSelect }: HomeViewProps) {
  const { profile } = useAuth();
  const [featuredStores, setFeaturedStores] = useState<Store[]>([]);
  const [popularStores, setPopularStores] = useState<Store[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch featured stores (Removed strict filters so your test stores ALWAYS show up!)
      const { data: featured, error: featuredErr } = await supabase
        .from('stores')
        .select('*')
        .limit(5);
      
      if (featuredErr) console.error("Error fetching featured stores:", featuredErr);
      if (featured) setFeaturedStores(featured as Store[]);

      // 2. Fetch popular stores (Sorted by rating)
      const { data: popular, error: popularErr } = await supabase
        .from('stores')
        .select('*')
        .order('rating', { ascending: false })
        .limit(10);
      
      if (popularErr) console.error("Error fetching popular stores:", popularErr);
      if (popular) setPopularStores(popular as Store[]);

      // 3. Fetch recent orders if user is logged in
      if (profile?.id) {
        const { data: orders, error: ordersErr } = await supabase
          .from('orders')
          .select('*, store:stores(*)')
          .eq('client_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(3);
        
        if (ordersErr) console.error("Error fetching recent orders:", ordersErr);
        if (orders) setRecentOrders(orders as Order[]);
      }
    } catch (err) {
      console.error("Total failure fetching home data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('stores');
    }
  };

  return (
    <div className="pb-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white px-4 py-6">
        <div className="max-w-lg mx-auto">
          <p className="text-orange-100 text-sm">Good {getTimeOfDay()},</p>
          <h2 className="text-2xl font-bold">{profile?.full_name?.split(' ')[0] || 'Guest'}! 👋</h2>
          <p className="text-orange-100 mt-1">What would you like to order today?</p>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search for food, groceries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 py-6 bg-white shadow-lg rounded-xl border-0 text-base"
            />
          </div>
        </form>

        {/* Categories */}
        <div className="mt-6">
          <h3 className="font-semibold text-gray-900 mb-3">Categories</h3>
          <div className="grid grid-cols-3 gap-3">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onNavigate('stores')}
                className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${category.color}`}>
                  <category.icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-gray-700">{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Featured Stores */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              Featured
            </h3>
            <button 
              onClick={() => onNavigate('stores')}
              className="text-sm text-orange-600 font-medium flex items-center gap-1"
            >
              See all <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          {isLoading ? (
            <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="w-64 h-32 flex-shrink-0 rounded-xl" />
              ))}
            </div>
          ) : featuredStores.length === 0 ? (
            <div className="p-6 bg-orange-50 rounded-xl text-center border border-orange-100">
              <p className="text-orange-800 font-medium">No stores added yet!</p>
              <p className="text-sm text-orange-600 mt-1">Add a store in Supabase to see it here.</p>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
              {featuredStores.map((store) => (
                <FeaturedStoreCard 
                  key={store.id} 
                  store={store} 
                  onClick={() => onStoreSelect(store.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        {recentOrders.length > 0 && (
          <div className="mt-6">
            <h3 className="font-semibold text-gray-900 mb-3">Order Again</h3>
            <div className="space-y-3">
              {recentOrders.slice(0, 2).map((order) => (
                <RecentOrderCard 
                  key={order.id} 
                  order={order}
                  onReorder={() => onStoreSelect(order.store_id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Popular Stores */}
        <div className="mt-6">
          <h3 className="font-semibold text-gray-900 mb-3">Popular Near You</h3>
          
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="w-full h-24 rounded-xl" />
              ))}
            </div>
          ) : popularStores.length === 0 ? (
            <div className="p-4 bg-gray-50 rounded-xl text-center text-gray-500 text-sm">
              Waiting for stores to be added...
            </div>
          ) : (
            <div className="space-y-3">
              {popularStores.slice(0, 5).map((store) => (
                <StoreCard 
                  key={store.id} 
                  store={store}
                  onClick={() => onStoreSelect(store.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Promo Banner */}
        <div className="mt-6">
          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="bg-white/20 text-white border-0 mb-2">
                    <Percent className="w-3 h-3 mr-1" />
                    Special Offer
                  </Badge>
                  <h3 className="text-xl font-bold">50% OFF</h3>
                  <p className="text-white/80 text-sm">Your first order</p>
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="mt-3"
                    onClick={() => onNavigate('stores')}
                  >
                    Order Now
                  </Button>
                </div>
                <div className="text-6xl opacity-20">🎉</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function FeaturedStoreCard({ store, onClick }: { store: Store; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-64 flex-shrink-0 bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow text-left"
    >
      <div className="h-28 bg-gray-200 relative">
        {store.image_url ? (
          <img 
            src={store.image_url} 
            alt={store.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
            <Utensils className="w-8 h-8 text-orange-400" />
          </div>
        )}
        <Badge className="absolute top-2 left-2 bg-white/90 text-gray-900 shadow-sm">
          <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
          {store.rating || 'New'}
        </Badge>
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-gray-900 truncate">{store.name}</h4>
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
          <Clock className="w-3 h-3" />
          <span>{store.delivery_time_min || 30}-{store.delivery_time_max || 45} min</span>
          <span>•</span>
          <span>R{store.delivery_fee || 15} delivery</span>
        </div>
      </div>
    </button>
  );
}

function StoreCard({ store, onClick }: { store: Store; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm p-3 flex gap-3 hover:shadow-md transition-shadow text-left"
    >
      <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
        {store.image_url ? (
          <img 
            src={store.image_url} 
            alt={store.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
            <Utensils className="w-8 h-8 text-orange-400" />
          </div>
        )}
      </div>
      <div className="flex-1 text-left">
        <div className="flex items-start justify-between">
          <h4 className="font-semibold text-gray-900">{store.name}</h4>
          <Badge variant="secondary" className="text-xs">
            <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
            {store.rating || 'New'}
          </Badge>
        </div>
        <p className="text-sm text-gray-500 line-clamp-1">{store.description || 'Great local food'}</p>
        <div className="flex items-center gap-3 text-xs text-gray-500 mt-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {store.delivery_time_min || 30}-{store.delivery_time_max || 45} min
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            R{store.delivery_fee || 15}
          </span>
        </div>
      </div>
    </button>
  );
}

function RecentOrderCard({ order, onReorder }: { order: Order; onReorder: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-3 flex items-center gap-3">
      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
        <Utensils className="w-6 h-6 text-orange-500" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{order.store?.name || 'Local Store'}</h4>
        <p className="text-sm text-gray-500">
          {order.items?.length || 1} items • R{order.total_amount?.toFixed(2) || '0.00'}
        </p>
      </div>
      <Button size="sm" variant="outline" onClick={onReorder} className="border-orange-200 text-orange-600 hover:bg-orange-50">
        Reorder
      </Button>
    </div>
  );
}

function getTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}