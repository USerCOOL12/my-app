import React, { useState, useEffect } from 'react';
import { useStore } from '@/hooks/useStores';
import { useCart } from '@/contexts/CartContext';
import type { Product, SelectedOption } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ArrowLeft, 
  Star, 
  Clock, 
  MapPin, 
  Info,
  Plus,
  Minus,
  ShoppingCart,
  Check
} from 'lucide-react';

interface StoreDetailViewProps {
  storeId: string;
  onBack: () => void;
  onViewCart?: () => void; // Added this optional prop just in case your app needs it later!
}

export function StoreDetailView({ storeId, onBack, onViewCart }: StoreDetailViewProps) {
  const { store, products, categories, isLoading } = useStore(storeId);
  const { cart, addToCart, getItemCount } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const cartItemCount = getItemCount();
  const cartTotal = cart.total;

  // Filter products by category
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  // Group products by category
  const productsByCategory = categories.reduce((acc, category) => {
    acc[category] = products.filter(p => p.category === category);
    return acc;
  }, {} as Record<string, Product[]>);

  // Helper to handle the cart click
  const handleCartClick = () => {
    if (onViewCart) {
      onViewCart();
    } else {
      // Fallback: If no explicit navigation was passed, try to use a standard hash route
      window.location.hash = '#checkout'; 
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-400">Loading store...</div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <p className="text-gray-500">Store not found</p>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-lg mx-auto">
          {/* Back Button & Store Name */}
          <div className="flex items-center gap-3 px-4 py-3">
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-gray-900 truncate">{store.name}</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Store Info Card */}
      <div className="max-w-lg mx-auto px-4 mt-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-start gap-4">
            <div className="w-20 h-20 bg-gray-200 rounded-xl flex-shrink-0 overflow-hidden">
              {store.image_url ? (
                <img src={store.image_url} alt={store.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
                  <span className="text-3xl">🏪</span>
                </div>
              )}
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-lg text-gray-900">{store.name}</h2>
              <p className="text-sm text-gray-500 line-clamp-2">{store.description}</p>
              
              <div className="flex items-center gap-3 mt-2 text-sm">
                <Badge variant="secondary" className="text-xs">
                  <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                  {store.rating}
                </Badge>
                <span className="text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {store.delivery_time_min}-{store.delivery_time_max} min
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 text-sm">
            <span className="flex items-center gap-1 text-gray-600">
              <MapPin className="w-4 h-4 text-gray-400" />
              R{store.delivery_fee} delivery
            </span>
            <span className="text-gray-400">•</span>
            <span className="text-gray-600">
              Min. R{store.min_order_amount}
            </span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      {categories.length > 0 && (
        <div className="max-w-lg mx-auto mt-4 sticky top-14 z-10 bg-gray-50 py-2">
          <div className="px-4 flex gap-2 overflow-x-auto hide-scrollbar">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              All Items
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Products List */}
      <div className="max-w-lg mx-auto px-4 mt-4">
        {selectedCategory === 'all' ? (
          // Show all products grouped by category
          categories.map((category) => (
            productsByCategory[category]?.length > 0 && (
              <div key={category} className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3 capitalize">{category}</h3>
                <div className="space-y-3">
                  {productsByCategory[category].map((product) => (
                    <ProductCard 
                      key={product.id} 
                      product={product}
                      onClick={() => setSelectedProduct(product)}
                    />
                  ))}
                </div>
              </div>
            )
          ))
        ) : (
          // Show filtered products
          <div className="space-y-3">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product}
                onClick={() => setSelectedProduct(product)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Cart Bar */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-20 left-0 right-0 z-30 px-4">
          <div className="max-w-lg mx-auto">
            <button 
              onClick={handleCartClick} /* <-- THIS IS THE MAGIC LINE WE ADDED! */
              className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl p-4 flex items-center justify-between shadow-lg transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">{cartItemCount} item{cartItemCount !== 1 ? 's' : ''}</p>
                  <p className="text-sm text-orange-100">View cart</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">R{cartTotal.toFixed(2)}</p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl shadow-sm p-3 flex gap-3 hover:shadow-md transition-shadow text-left"
    >
      <div className="flex-1">
        <h4 className="font-semibold text-gray-900">{product.name}</h4>
        <p className="text-sm text-gray-500 line-clamp-2 mt-1">{product.description}</p>
        <p className="font-semibold text-gray-900 mt-2">R{product.price.toFixed(2)}</p>
        {product.options && product.options.length > 0 && (
          <p className="text-xs text-gray-400 mt-1">Customizable</p>
        )}
      </div>
      <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
            <span className="text-2xl">🍽️</span>
          </div>
        )}
      </div>
    </button>
  );
}

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const { addToCart, cart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  if (!product) return null;

  const handleOptionSelect = (optionId: string, optionName: string, choice: any) => {
    setSelectedOptions(prev => {
      const existing = prev.find(o => o.option_id === optionId);
      if (existing) {
        return prev.map(o => 
          o.option_id === optionId 
            ? { ...o, choices: [{ choice_id: choice.id, choice_name: choice.name, price_modifier: choice.price_modifier }] }
            : o
        );
      }
      return [...prev, {
        option_id: optionId,
        option_name: optionName,
        choices: [{ choice_id: choice.id, choice_name: choice.name, price_modifier: choice.price_modifier }]
      }];
    });
  };

  const calculateTotal = () => {
    const basePrice = product.price;
    const optionsPrice = selectedOptions.reduce((sum, opt) => 
      sum + opt.choices.reduce((cSum, choice) => cSum + choice.price_modifier, 0), 0
    );
    return (basePrice + optionsPrice) * quantity;
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedOptions, specialInstructions);
    onClose();
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialInstructions('');
  };

  const isFromDifferentStore = cart.store_id && cart.store_id !== product.store_id;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden p-0">
        <ScrollArea className="max-h-[90vh]">
          {/* Product Image */}
          <div className="h-48 bg-gray-200 relative">
            {product.image_url ? (
              <img 
                src={product.image_url} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
                <span className="text-6xl">🍽️</span>
              </div>
            )}
          </div>

          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="text-xl">{product.name}</DialogTitle>
            </DialogHeader>

            <p className="text-gray-600 mt-2">{product.description}</p>

            {/* Options */}
            {product.options && product.options.length > 0 && (
              <div className="mt-6 space-y-4">
                {product.options.map((option) => (
                  <div key={option.id}>
                    <h4 className="font-semibold text-gray-900 mb-2">
                      {option.name}
                      {option.is_required && <span className="text-red-500 ml-1">*</span>}
                    </h4>
                    <div className="space-y-2">
                      {option.choices.map((choice) => (
                        <button
                          key={choice.id}
                          onClick={() => handleOptionSelect(option.id, option.name, choice)}
                          className={`w-full flex items-center justify-between p-3 rounded-lg border-2 transition-colors ${
                            selectedOptions.find(o => 
                              o.option_id === option.id && 
                              o.choices.some(c => c.choice_id === choice.id)
                            )
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {selectedOptions.find(o => 
                              o.option_id === option.id && 
                              o.choices.some(c => c.choice_id === choice.id)
                            ) ? (
                              <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                            )}
                            {choice.name}
                          </span>
                          {choice.price_modifier > 0 && (
                            <span className="text-gray-600">+R{choice.price_modifier.toFixed(2)}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Special Instructions */}
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-2">Special Instructions</h4>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special requests? (e.g., no onions, extra sauce)"
                className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                rows={3}
              />
            </div>

            {/* Quantity */}
            <div className="mt-6 flex items-center justify-between">
              <span className="font-semibold text-gray-900">Quantity</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-semibold text-lg w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              className="w-full mt-6 btn-primary py-6"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              Add to Cart - R{calculateTotal().toFixed(2)}
            </Button>

            {isFromDifferentStore && (
              <p className="text-xs text-orange-600 text-center mt-2">
                This will clear your current cart from another store
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}