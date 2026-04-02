import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Store } from '@/types';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Search, 
  MapPin, 
  Clock, 
  Star, 
  SlidersHorizontal,
  X,
  ChevronDown
} from 'lucide-react';
import { Button } from '../ui/button';

interface StoresViewProps {
  onStoreSelect: (storeId: string) => void;
}

const categories = [
  { id: 'all', name: 'All' },
  { id: 'food', name: 'Food' },
  { id: 'groceries', name: 'Groceries' },
  { id: 'pharmacy', name: 'Pharmacy' },
  { id: 'alcohol', name: 'Alcohol' },
  { id: 'retail', name: 'Retail' },
];

const sortOptions = [
  { id: 'rating', name: 'Top Rated' },
  { id: 'delivery_time', name: 'Fastest Delivery' },
  { id: 'delivery_fee', name: 'Lowest Delivery Fee' },
];

// This calculates the distance between two GPS coordinates in kilometers
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

export function StoresView({ onStoreSelect }: StoresViewProps) {
  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSort, setSelectedSort] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    fetchStores();
  }, []);

  const requestLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLocating(false);
          alert("Location found! We can now sort shops by distance.");
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Please allow location access to see nearby shops.");
          setIsLocating(false);
        }
      );
    } else {
      alert("Your device does not support GPS location.");
      setIsLocating(false);
    }
  };

  const fetchStores = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('stores')
        .select('*')
        .eq('is_open', true)
        .order('rating', { ascending: false });
      
      if (data) {
        setStores(data as Store[]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let result = [...stores];

    // 1. Filter by Category
    if (selectedCategory !== 'all') {
      result = result.filter(s => s.category === selectedCategory);
    }

    // 2. Filter by Search Query
    if (searchQuery) {
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 3. THE MAGIC: Sort by GPS Distance!
    if (userLocation) {
      // Calculate the distance for each store
      result = result.map(store => {
        if ((store as any).latitude && (store as any).longitude) {
          const dist = calculateDistance(
            userLocation.lat, 
            userLocation.lng, 
            (store as any).latitude, 
            (store as any).longitude
          );
          return { ...store, calculatedDistance: dist };
        }
        return { ...store, calculatedDistance: null };
      });

      // Sort them so the closest shops are at the top
      result.sort((a: any, b: any) => {
        if (a.calculatedDistance === null) return 1; 
        if (b.calculatedDistance === null) return -1;
        return a.calculatedDistance - b.calculatedDistance;
      });
    } else {
      // If user hasn't allowed location yet, use standard sorting
      if (selectedSort === 'rating') {
        result.sort((a, b) => b.rating - a.rating);
      } else if (selectedSort === 'delivery_time') {
        result.sort((a, b) => a.delivery_time_min - b.delivery_time_min);
      } else if (selectedSort === 'delivery_fee') {
        result.sort((a, b) => a.delivery_fee - b.delivery_fee);
      }
    }

    setFilteredStores(result);
  }, [stores, searchQuery, selectedCategory, selectedSort, userLocation]);

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Stores</h2>
          <Button 
            onClick={requestLocation} 
            disabled={isLocating}
            className="w-full mb-4 bg-purple-600 text-white hover:bg-purple-700"
          >
            <MapPin className="w-4 h-4 mr-2 inline" />
            {isLocating ? "Finding your location..." : "Find Shops Near Me"}
          </Button>          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search stores..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-10 py-5 bg-gray-100 border-0 rounded-xl"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 hide-scrollbar">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Filter Bar */}
          <div className="flex items-center justify-between mt-4 pb-2">
            <p className="text-sm text-gray-500">
              {filteredStores.length} store{filteredStores.length !== 1 ? 's' : ''}
            </p>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-orange-600"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Sort by
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Sort Options */}
          {showFilters && (
            <div className="flex gap-2 pb-2 animate-slide-in-up">
              {sortOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => {
                    setSelectedSort(option.id);
                    setShowFilters(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    selectedSort === option.id
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {option.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Store List */}
      <div className="max-w-lg mx-auto px-4 mt-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="w-full h-28 rounded-xl" />
            ))}
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900">No stores found</h3>
            <p className="text-gray-500 text-sm mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredStores.map((store) => (
              <StoreListCard 
                key={store.id} 
                store={store}
                onClick={() => onStoreSelect(store.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StoreListCard({ store, onClick }: { store: Store; onClick: () => void }) {
  const distance = (store as any).calculatedDistance;

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow text-left"
    >
      {/* Store Image */}
      <div className="h-32 bg-gray-200 relative">
        {store.image_url ? (
          <img 
            src={store.image_url} 
            alt={store.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
            <span className="text-4xl">🏪</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge className="bg-white/90 text-gray-900 shadow-sm">
            <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
            {store.rating}
          </Badge>
        </div>
        
        {/* Distance Badge */}
        {distance !== null && distance !== undefined && (
          <div className="absolute bottom-2 right-2">
            <Badge className="bg-purple-600 text-white shadow-sm border-0">
              <MapPin className="w-3 h-3 mr-1" />
              {distance < 1 ? "Under 1 km" : `${distance.toFixed(1)} km away`}
            </Badge>
          </div>
        )}

        {store.is_featured && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-orange-500 text-white">Featured</Badge>
          </div>
        )}
      </div>

      {/* Store Info */}
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{store.name}</h3>
            <p className="text-sm text-gray-500 line-clamp-1">{store.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4 text-gray-400" />
            {store.delivery_time_min}-{store.delivery_time_max} min
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-gray-400" />
            R{store.delivery_fee} delivery
          </span>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500">
            Min. order: R{store.min_order_amount}
          </span>
          <Badge variant="outline" className="text-xs capitalize">
            {store.category.replace('_', ' ')}
          </Badge>
        </div>
      </div>
    </button>
  );
}