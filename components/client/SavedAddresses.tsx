import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MapPin, 
  Home, 
  Briefcase, 
  Plus, 
  Trash2, 
  Star, 
  ArrowLeft,
  Loader2
} from 'lucide-react';

interface SavedAddressesProps {
  onBack?: () => void; // So we can navigate back to the Profile screen
}

type Address = {
  id: string;
  title: string;
  address: string;
  is_default: boolean;
};

export function SavedAddresses({ onBack }: SavedAddressesProps) {
  const { profile } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({ title: 'Home', address: '' });

  useEffect(() => {
    if (profile?.id) {
      fetchAddresses();
    }
  }, [profile?.id]);

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_addresses')
        .select('*')
        .eq('user_id', profile?.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAddresses(data || []);
    } catch (err: any) {
      console.error('Error fetching addresses:', err);
      setError('Failed to load your addresses.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;
    
    setIsSubmitting(true);
    setError(null);

    try {
      // If this is their first address, make it the default automatically
      const isFirst = addresses.length === 0;

      const { error } = await supabase
        .from('saved_addresses')
        .insert([
          { 
            user_id: profile.id,
            title: newAddress.title,
            address: newAddress.address,
            is_default: isFirst
          }
        ]);

      if (error) throw error;

      setNewAddress({ title: 'Home', address: '' });
      setIsDialogOpen(false);
      fetchAddresses(); // Refresh the list
    } catch (err: any) {
      setError(err.message || 'Failed to save address.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('saved_addresses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAddresses(addresses.filter(a => a.id !== id));
    } catch (err: any) {
      alert('Failed to delete address: ' + err.message);
    }
  };

  const handleSetDefault = async (id: string) => {
    if (!profile?.id) return;
    
    try {
      // First, remove default status from all of this user's addresses
      await supabase
        .from('saved_addresses')
        .update({ is_default: false })
        .eq('user_id', profile.id);

      // Then, set the selected one as the new default
      const { error } = await supabase
        .from('saved_addresses')
        .update({ is_default: true })
        .eq('id', id);

      if (error) throw error;
      fetchAddresses(); // Refresh to show the new default at the top
    } catch (err: any) {
      alert('Failed to update default address.');
    }
  };

  const getIconForTitle = (title: string) => {
    if (title.toLowerCase() === 'home') return <Home className="w-5 h-5 text-orange-500" />;
    if (title.toLowerCase() === 'work') return <Briefcase className="w-5 h-5 text-blue-500" />;
    return <MapPin className="w-5 h-5 text-purple-500" />;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
          )}
          <h2 className="text-xl font-bold text-gray-900">Saved Addresses</h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-500">Manage your delivery locations</p>
          <Button onClick={() => setIsDialogOpen(true)} className="bg-orange-500 hover:bg-orange-600">
            <Plus className="w-4 h-4 mr-1" /> Add New
          </Button>
        </div>

        {/* Address List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          </div>
        ) : addresses.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100 mt-4">
            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-orange-300" />
            </div>
            <h3 className="font-semibold text-gray-900">No saved addresses</h3>
            <p className="text-gray-500 text-sm mt-1 mb-4">Add your home or work address for faster checkout.</p>
            <Button onClick={() => setIsDialogOpen(true)} variant="outline" className="border-orange-200 text-orange-600 hover:bg-orange-50">
              Add your first address
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map((address) => (
              <Card key={address.id} className={`overflow-hidden transition-all ${address.is_default ? 'border-orange-500 ring-1 ring-orange-500' : ''}`}>
                <CardContent className="p-0">
                  <div className="p-4 flex gap-4">
                    <div className="mt-1">
                      <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                        {getIconForTitle(address.title)}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">{address.title}</h4>
                        {address.is_default && (
                          <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 text-xs py-0">Default</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                        {address.address}
                      </p>
                    </div>
                  </div>
                  
                  {/* Card Actions */}
                  <div className="bg-gray-50 px-4 py-3 border-t border-gray-100 flex justify-between items-center">
                    {!address.is_default ? (
                      <button 
                        onClick={() => handleSetDefault(address.id)}
                        className="text-sm font-medium text-gray-600 hover:text-orange-600 flex items-center gap-1"
                      >
                        <Star className="w-4 h-4" /> Set as default
                      </button>
                    ) : (
                      <span className="text-sm text-orange-600 font-medium flex items-center gap-1">
                        <Star className="w-4 h-4 fill-current" /> Default address
                      </span>
                    )}
                    
                    <button 
                      onClick={() => handleDelete(address.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Address Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add New Address</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddAddress} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Label</Label>
              <div className="flex gap-2">
                {['Home', 'Work', 'Other'].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setNewAddress({ ...newAddress, title: label })}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg border-2 transition-colors ${
                      newAddress.title === label 
                        ? 'border-orange-500 bg-orange-50 text-orange-700' 
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="addressText">Full Address</Label>
              <textarea
                id="addressText"
                required
                placeholder="e.g. 42 Vilakazi Street, Orlando West, Soweto, 1804"
                value={newAddress.address}
                onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-orange-500 focus:border-transparent min-h-[100px]"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-orange-500 hover:bg-orange-600 text-white" 
              disabled={isSubmitting || !newAddress.address.trim()}
            >
              {isSubmitting ? 'Saving...' : 'Save Address'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}