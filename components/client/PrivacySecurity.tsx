import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Lock, 
  Smartphone, 
  Fingerprint, 
  Trash2, 
  AlertTriangle,
  Key
} from 'lucide-react';

export function PrivacySecurity({ onBack }: { onBack?: () => void }) {
  // Faux settings state
  const [biometrics, setBiometrics] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [dataSharing, setDataSharing] = useState(false);
  
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Custom sleek toggle switch component
  const CustomToggle = ({ checked, onChange }: { checked: boolean, onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={`w-14 h-8 rounded-full flex items-center px-1 transition-colors duration-300 ${
        checked ? 'bg-indigo-500' : 'bg-slate-300'
      }`}
    >
      <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform duration-300 ${
        checked ? 'translate-x-6' : 'translate-x-0'
      }`} />
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans animate-in fade-in slide-in-from-right-2 duration-300">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-300" />
            </button>
          )}
          <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" /> Privacy & Security
          </h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">

        {/* Security Status Banner */}
        <Card className="border-0 shadow-md bg-indigo-600 text-white overflow-hidden relative">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
           <CardContent className="p-6 flex items-center gap-4 relative z-10">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 shrink-0">
                <ShieldCheck className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-xl">Account Secure</h3>
                <p className="text-indigo-100 text-sm mt-0.5">Your data is encrypted and protected.</p>
              </div>
           </CardContent>
        </Card>

        {/* Login & Authentication */}
        <div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Login & Authentication</h3>
          <Card className="border-0 shadow-sm rounded-3xl bg-white overflow-hidden">
            <div className="divide-y divide-slate-100">
              
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                    <Key className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Change Password</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Updated 3 months ago</p>
                  </div>
                </div>
                <Button variant="outline" className="rounded-xl text-xs font-bold h-8">Update</Button>
              </div>

              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                    <Fingerprint className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Biometric Login</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Use FaceID or Fingerprint</p>
                  </div>
                </div>
                <CustomToggle checked={biometrics} onChange={() => setBiometrics(!biometrics)} />
              </div>

              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                    <Smartphone className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Two-Factor Auth</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Require code sent via SMS</p>
                  </div>
                </div>
                <CustomToggle checked={twoFactor} onChange={() => setTwoFactor(!twoFactor)} />
              </div>

            </div>
          </Card>
        </div>

        {/* Privacy Settings */}
        <div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 px-2">Data & Privacy</h3>
          <Card className="border-0 shadow-sm rounded-3xl bg-white overflow-hidden">
            <div className="divide-y divide-slate-100">
              
              <div className="p-5 flex items-center justify-between">
                <div className="flex items-center gap-4 pr-4">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5 text-slate-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Data Sharing</p>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Allow anonymized data for app improvements</p>
                  </div>
                </div>
                <CustomToggle checked={dataSharing} onChange={() => setDataSharing(!dataSharing)} />
              </div>

            </div>
          </Card>
        </div>

        {/* Danger Zone */}
        <div className="pt-6">
          <Button 
            onClick={() => setShowDeleteDialog(true)}
            variant="outline" 
            className="w-full py-7 border-2 border-rose-100 text-rose-600 font-bold bg-white hover:bg-rose-50 hover:border-rose-200 rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            <Trash2 className="w-5 h-5" /> Delete My Account
          </Button>
        </div>

      </div>

      {/* Delete Account Modal */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-sm bg-white border-0 rounded-[2rem] p-6 text-center">
          <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 mt-2">
            <AlertTriangle className="w-10 h-10 text-rose-600" />
          </div>
          <DialogTitle className="text-2xl font-black text-slate-900 mb-2">Delete Account?</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium mb-6">
            This action cannot be undone. All your saved addresses, payment methods, and order history will be permanently deleted.
          </DialogDescription>
          
          <div className="space-y-3">
            <Button 
              className="w-full py-6 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/20"
              onClick={() => alert('Account deletion requested.')}
            >
              Yes, Delete Permanently
            </Button>
            <Button 
              variant="ghost" 
              className="w-full py-6 rounded-xl font-bold text-slate-600 hover:bg-slate-100"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}