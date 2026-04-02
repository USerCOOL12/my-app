import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PaymentMethods } from './PaymentMethods';
import { InsuranceAndDocuments } from './Insurance&Documents';
import { HelpAndSupport } from './Help&Support';
import { Notifications } from './Notifications';
import { TermsAndConditions } from './Terms&Conditions'; // <-- ADDED THE FINAL LINK!
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  User,
  Phone,
  LogOut,
  Edit2,
  Star,
  Bike,
  Car,
  Navigation,
  CreditCard,
  Shield,
  Bell,
  HelpCircle,
  FileText,
  ChevronRight,
  CheckCircle2,
  Mail,
  Truck,
} from 'lucide-react';

interface DriverProfileProps {
  onLogout: () => void;
}

const vehicleTypes = [
  { id: 'bicycle', name: 'Bicycle', icon: Bike },
  { id: 'motorcycle', name: 'Motorcycle', icon: Navigation },
  { id: 'car', name: 'Car', icon: Car },
  { id: 'van', name: 'Van', icon: Truck },
];

export function DriverProfile({ onLogout }: DriverProfileProps) {
  const { profile, updateProfile } = useAuth();

  // THE HUB STATE: Tracks exactly which screen the driver is looking at
  const [activeView, setActiveView] = useState<
    'profile' | 'payments' | 'documents' | 'help' | 'notifications' | 'terms'
  >('profile');

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: profile?.full_name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
    vehicleType: profile?.vehicle_type || 'car',
    vehicleRegistration: profile?.vehicle_registration || '',
    licenseNumber: profile?.license_number || '',
  });

  const handleSave = async () => {
    setIsLoading(true);
    setError(null);

    const { error } = await updateProfile({
      full_name: formData.fullName,
      phone: formData.phone,
      vehicle_type: formData.vehicleType as any,
      vehicle_registration: formData.vehicleRegistration,
      license_number: formData.licenseNumber,
    });

    if (error) {
      setError(error.message);
    } else {
      setSuccess('Profile updated securely.');
      setIsEditing(false);
      setTimeout(() => setSuccess(null), 3000);
    }

    setIsLoading(false);
  };

  const getVehicleIcon = () => {
    switch (profile?.vehicle_type) {
      case 'bicycle': return Bike;
      case 'motorcycle': return Navigation;
      case 'van': return Truck;
      default: return Car;
    }
  };

  const VehicleIcon = getVehicleIcon();

  // THE MENU: All 5 major screens are now fully connected!
  const menuItems = [
    {
      icon: CreditCard,
      label: 'Payment Methods',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      onClick: () => setActiveView('payments'),
    },
    {
      icon: Shield,
      label: 'Insurance & Documents',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      onClick: () => setActiveView('documents'),
    },
    {
      icon: Bell,
      label: 'Notifications',
      color: 'text-rose-600',
      bgColor: 'bg-rose-100',
      onClick: () => setActiveView('notifications'),
    },
    {
      icon: HelpCircle,
      label: 'Help & Support',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      onClick: () => setActiveView('help'),
    },
    {
      icon: FileText,
      label: 'Terms & Conditions',
      color: 'text-slate-600',
      bgColor: 'bg-slate-200',
      onClick: () => setActiveView('terms'),
    },
  ];

  // ─── ROUTING INTERCEPTORS ──────────────────────────────────────────────────
  if (activeView === 'payments') return <PaymentMethods onBack={() => setActiveView('profile')} />;
  if (activeView === 'documents') return <InsuranceAndDocuments onBack={() => setActiveView('profile')} />;
  if (activeView === 'help') return <HelpAndSupport onBack={() => setActiveView('profile')} />;
  if (activeView === 'notifications') return <Notifications onBack={() => setActiveView('profile')} />;
  if (activeView === 'terms') return <TermsAndConditions onBack={() => setActiveView('profile')} />;

  // ─── MAIN PROFILE SCREEN ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 pb-8 font-sans animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      {/* Sleek Dark Header */}
      <div className="bg-slate-900 pb-24 pt-8 px-4 rounded-b-[40px] shadow-lg relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay rounded-b-[40px]"></div>
        <div className="max-w-lg mx-auto relative z-10 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white tracking-wide">My Profile</h2>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm border border-white/10 text-white"
            >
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
                    <img 
                      src={profile.avatar_url} 
                      alt={profile.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-slate-300" />
                  )}
                </div>
                {isEditing && (
                  <div className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full border-2 border-white text-white shadow-md cursor-pointer hover:bg-indigo-700 transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </div>
                )}
              </div>

              {/* Name & Rating */}
              <h3 className="font-black text-2xl text-slate-900 mt-4">{profile?.full_name || 'Driver'}</h3>
              
              <div className="flex items-center gap-2 mt-2">
                <Badge className="flex items-center gap-1 bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200 px-3 py-1 text-sm shadow-sm">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {profile?.rating?.toFixed(1) || '5.0'}
                </Badge>
                <Badge variant="outline" className="capitalize bg-slate-50 text-slate-600 border-slate-200 px-3 py-1 text-sm shadow-sm flex items-center gap-1.5">
                  <VehicleIcon className="w-4 h-4" />
                  {profile?.vehicle_type || 'Car'}
                </Badge>
              </div>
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
              <CheckCircle2 className="w-5 h-5 shrink-0" /> {error}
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
                  <Input
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="pl-12 py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 text-lg transition-all"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="pl-12 py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-medium focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 text-lg transition-all"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Vehicle Type</Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {vehicleTypes.map((vehicle) => (
                    <button
                      key={vehicle.id}
                      onClick={() => setFormData({ ...formData, vehicleType: vehicle.id as any })}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                        formData.vehicleType === vehicle.id
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                          : 'border-slate-200 hover:border-indigo-300 text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      <vehicle.icon className={`w-6 h-6 ${formData.vehicleType === vehicle.id ? 'text-indigo-600' : 'text-slate-400'}`} />
                      <span className="text-sm font-bold">{vehicle.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">License Plate</Label>
                  <Input
                    value={formData.vehicleRegistration}
                    onChange={(e) => setFormData({ ...formData, vehicleRegistration: e.target.value.toUpperCase() })}
                    placeholder="ABC 123 GP"
                    className="py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-bold uppercase focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">License No.</Label>
                  <Input
                    value={formData.licenseNumber}
                    onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                    placeholder="12345678"
                    className="py-6 border-2 border-slate-200 rounded-xl text-slate-900 font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setIsEditing(false)}
                  variant="outline"
                  className="flex-1 py-6 rounded-xl font-bold border-2 border-slate-200 text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isLoading}
                  className="flex-1 py-6 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20"
                >
                  {isLoading ? <span className="animate-spin text-xl">⏳</span> : 'Save Profile'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-6 space-y-6">
            
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">{profile?.total_deliveries || 0}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">Trips Done</p>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
                </div>
                <div>
                  <p className="text-2xl font-black text-slate-900">{profile?.rating?.toFixed(1) || '5.0'}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">User Rating</p>
                </div>
              </div>
            </div>

            {/* Settings Menu */}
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
            <Button
              onClick={onLogout}
              variant="outline"
              className="w-full py-6 text-rose-600 font-bold border-2 border-rose-100 bg-white hover:bg-rose-50 hover:border-rose-200 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-5 h-5" /> Disconnect Account
            </Button>

            <p className="text-center text-xs font-medium text-slate-400 pb-4">
              Kasi Delivery Driver • v2.0.0
            </p>
          </div>
        )}
      </div>
    </div>
  );
}