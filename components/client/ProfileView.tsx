import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

// ─── SCREENS ─────────────────────────────────────────────────────────────────
import { SavedAddresses } from './SavedAddresses';
import { CustomerPaymentMethods } from './PaymentMethods';
import { Notifications } from './Notifications';
import { PrivacySecurity } from './PrivacySecurity';
import { HelpAndSupport } from './Help&Support'; // <-- WIRED UP!
import { TermsAndConditions } from './terms'; // <-- WIRED UP!

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  LogOut, 
  Edit2, 
  Camera,
  ChevronRight,
  Shield,
  Bell,
  HelpCircle,
  FileText,
  Heart,
  CreditCard,
  CheckCircle2
} from 'lucide-react';

interface ProfileViewProps {
  onLogout: () => void;
}

export function ProfileView({ onLogout }: ProfileViewProps) {
  const { profile, updateProfile, signOut } = useAuth();
  
  // THE HUB STATE: Now includes all 6 sub-screens!
  const [activeSubView, setActiveSubView] = useState<
    'main' | 'saved_addresses' | 'payment_methods' | 'notifications' | 'privacy' | 'help' | 'terms'
  >('main');
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showAvatarDialog, setShowAvatarDialog] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: profile.address || '',
      });
    }
  }, [profile]);

  const handleSignOut = async () => {
    await signOut();
    onLogout();
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);
    const { error } = await updateProfile({
      full_name: formData.fullName,
      phone: formData.phone,
      address: formData.address,
    });
    
    if (error) {
      setError(error.message);
    } else {
      setSuccess("Profile updated successfully!");
      setIsEditing(false);
      setTimeout(() => setSuccess(null), 3000);
    }
    setIsLoading(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;
    
    setIsLoading(true);
    setError(null);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file);
      
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
      await updateProfile({ avatar_url: publicUrl });
      setSuccess("Profile picture updated!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to upload avatar.");
    } finally {
      setIsLoading(false);
      setShowAvatarDialog(false);
    }
  };

  // ─── THE MENU ──────────────────────────────────────────────────────────────
  const menuItems = [
    { icon: Heart, label: 'Favorites', color: 'text-rose-500', bgColor: 'bg-rose-100', onClick: () => alert('Favorites coming soon!') },
    { icon: CreditCard, label: 'Payment Methods', color: 'text-emerald-600', bgColor: 'bg-emerald-100', onClick: () => setActiveSubView('payment_methods') },
    { icon: MapPin, label: 'Saved Addresses', color: 'text-blue-600', bgColor: 'bg-blue-100', onClick: () => setActiveSubView('saved_addresses') },
    { icon: Bell, label: 'Notifications', color: 'text-amber-500', bgColor: 'bg-amber-100', onClick: () => setActiveSubView('notifications') },
    { icon: Shield, label: 'Privacy & Security', color: 'text-indigo-500', bgColor: 'bg-indigo-100', onClick: () => setActiveSubView('privacy') },
    { icon: HelpCircle, label: 'Help & Support', color: 'text-purple-500', bgColor: 'bg-purple-100', onClick: () => setActiveSubView('help') },
    { icon: FileText, label: 'Terms & Conditions', color: 'text-slate-500', bgColor: 'bg-slate-200', onClick: () => setActiveSubView('terms') },
  ];

  // ─── ROUTING INTERCEPTORS ──────────────────────────────────────────────────
  if (activeSubView === 'saved_addresses') return <SavedAddresses onBack={() => setActiveSubView('main')} />;
  if (activeSubView === 'payment_methods') return <CustomerPaymentMethods onBack={() => setActiveSubView('main')} />;
  if (activeSubView === 'notifications') return <Notifications onBack={() => setActiveSubView('main')} />;
  if (activeSubView === 'privacy') return <PrivacySecurity onBack={() => setActiveSubView('main')} />;
  if (activeSubView === 'help') return <HelpAndSupport onBack={() => setActiveSubView('main')} />;
  if (activeSubView === 'terms') return <TermsAndConditions onBack={() => setActiveSubView('main')} />;

  // ─── MAIN PROFILE SCREEN ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 pb-8 font-sans animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Sleek Dark Header */}
      <div className="bg-slate-900 pb-24 pt-8 px-4 rounded-b-[40px] shadow-lg relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay rounded-b-[40px]"></div>
        <div className="max-w-lg mx-auto relative z-10 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white tracking-wide">My Account</h2>
          {!isEditing && (
            <button onClick={() => setIsEditing(true)} className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm border border-white/10 text-white">
              <Edit2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-16 relative z-20">
        
        {/* Floating Profile Card */}
        <Card className="rounded-3xl shadow-xl border-0 overflow-hidden bg-white">
          <CardContent className="p-6">
            <div className="flex flex-col items-center">
              
              {/* Premium Avatar */}
              <div className="relative group">
                <div className="w-28 h-28 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-slate-300" />
                  )}
                </div>
                <button 
                  onClick={() => setShowAvatarDialog(true)} 
                  className="absolute bottom-0 right-0 bg-orange-500 p-2.5 rounded-full border-2 border-white text-white shadow-md cursor-pointer hover:bg-orange-600 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Name & Badges */}
              <h3 className="font-black text-2xl text-slate-900 mt-4">{profile?.full_name || 'New Customer'}</h3>
              <Badge className="mt-2 capitalize bg-orange-100 text-orange-700 hover:bg-orange-100 border-0 px-3 py-1 shadow-sm font-bold">
                {profile?.role || 'Valued Client'}
              </Badge>
              <p className="text-slate-500 font-medium text-sm mt-3 flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-slate-400" /> {profile?.email || 'No email registered'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        {error && (
          <Alert variant="destructive" className="mt-6 border-rose-200 bg-rose-50 text-rose-800 rounded-2xl">
            <AlertDescription className="font-medium flex items-center gap-2">
              <Shield className="w-5 h-5 shrink-0" /> {error}
            </AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mt-6 bg-emerald-50 border-emerald-200 text-emerald-800 rounded-2xl">
            <AlertDescription className="font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> {success}
            </AlertDescription>
          </Alert>
        )}

        {/* Edit Form OR View Mode */}
        {isEditing ? (
          <Card className="mt-6 rounded-3xl shadow-sm border-slate-200">
            <CardContent className="p-6 space-y-5">
              <h4 className="font-bold text-slate-900 text-lg mb-2">Edit Details</h4>
              
              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className="pl-12 py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-lg transition-all" />
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="pl-12 py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-lg transition-all" />
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Delivery Address</Label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 w-5 h-5 text-slate-400" />
                  <textarea 
                    value={formData.address} 
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })} 
                    rows={3}
                    className="w-full pl-12 p-4 border-2 border-slate-200 rounded-xl text-slate-900 font-medium resize-none focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button onClick={() => setIsEditing(false)} variant="outline" className="flex-1 py-6 rounded-xl font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-100">Cancel</Button>
                <Button onClick={handleSave} disabled={isLoading} className="flex-1 py-6 rounded-xl font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-md shadow-orange-500/20">
                  {isLoading ? <span className="animate-spin text-xl">⏳</span> : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-6 space-y-6">
            
            {/* Quick Contact Info Display */}
            <Card className="rounded-3xl shadow-sm border-slate-100 bg-white">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center shrink-0"><Phone className="w-5 h-5 text-orange-500" /></div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Phone</p>
                    <p className="font-semibold text-slate-900 truncate">{profile?.phone || 'Not set'}</p>
                  </div>
                </div>
                <div className="h-px bg-slate-100 w-full"></div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0"><MapPin className="w-5 h-5 text-blue-500" /></div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">Primary Address</p>
                    <p className="font-semibold text-slate-900 truncate">{profile?.address || 'Not set'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Apple-Style Settings Menu */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              {menuItems.map((item, index) => (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={`w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors group ${
                    index !== menuItems.length - 1 ? 'border-b border-slate-100' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${item.bgColor} rounded-xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <span className="font-semibold text-slate-700">{item.label}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" />
                </button>
              ))}
            </div>

            {/* Logout Button */}
            <Button onClick={handleSignOut} variant="outline" className="w-full py-6 text-rose-600 font-bold border-2 border-rose-100 bg-white hover:bg-rose-50 hover:border-rose-200 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2">
              <LogOut className="w-5 h-5" /> Sign Out
            </Button>

            <p className="text-center text-xs font-medium text-slate-400 pb-4">
              Kasi Delivery • v2.0.0
            </p>
          </div>
        )}
      </div>

      {/* Avatar Upload Dialog */}
      <Dialog open={showAvatarDialog} onOpenChange={setShowAvatarDialog}>
        <DialogContent className="max-w-sm bg-slate-50 rounded-3xl p-0 border-0 overflow-hidden">
          <div className="p-6 bg-white border-b border-slate-100">
            <DialogTitle className="text-xl font-bold text-slate-900">Update Photo</DialogTitle>
          </div>
          <div className="p-6">
            <label className="block w-full p-8 border-2 border-dashed border-slate-300 bg-white rounded-2xl text-center cursor-pointer hover:border-orange-500 hover:bg-orange-50 transition-all group">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-100 transition-colors">
                <Camera className="w-8 h-8 text-slate-400 group-hover:text-orange-500" />
              </div>
              <p className="font-bold text-slate-700 mb-1">Tap to select photo</p>
              <p className="text-xs text-slate-400 font-medium">JPEG, PNG up to 5MB</p>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
            {isLoading && <p className="text-center text-orange-500 font-bold mt-4 animate-pulse">Uploading...</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}