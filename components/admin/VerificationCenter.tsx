import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle, XCircle, FileText, User, ExternalLink } from 'lucide-react';

export function VerificationCenter() {
  const [pendingDrivers, setPendingDrivers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState<any | null>(null);

  // Fetch all drivers who are waiting for approval
  const fetchPendingDrivers = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('verification_status', 'pending');

    if (error) {
      console.error("Error fetching drivers:", error);
    } else {
      setPendingDrivers(data || []);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPendingDrivers();
  }, []);

  // Approve a driver
  const handleApprove = async (driverId: string) => {
    const { error } = await supabase
      .from('profiles')
      .update({ verification_status: 'approved' })
      .eq('id', driverId);

    if (!error) {
      alert("Driver Approved! They can now go online.");
      setSelectedDriver(null);
      fetchPendingDrivers(); // Refresh the list
    } else {
      alert("Error approving driver: " + error.message);
    }
  };

  // Reject a driver
  const handleReject = async (driverId: string) => {
    const reason = prompt("Why are you rejecting these documents? (e.g., 'ID is blurry')");
    if (!reason) return; // Cancelled

    const { error } = await supabase
      .from('profiles')
      .update({ 
        verification_status: 'rejected',
        rejection_reason: reason // 🚀 WE ARE NOW SAVING THE REASON
      })
      .eq('id', driverId);

    if (!error) {
      alert("Driver Rejected. They will need to re-upload.");
      setSelectedDriver(null);
      fetchPendingDrivers(); // Refresh the list
    }
  };

  // Document Viewer Helper
  const DocumentLink = ({ title, url }: { title: string, url: string | null }) => {
    if (!url) return (
      <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-400">
        <span className="font-bold text-sm">{title}</span>
        <span className="text-xs uppercase tracking-wider">Missing</span>
      </div>
    );

    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors">
        <span className="font-bold text-sm flex items-center gap-2"><FileText className="w-4 h-4"/> {title}</span>
        <span className="text-xs uppercase tracking-wider font-bold flex items-center gap-1">View <ExternalLink className="w-3 h-3"/></span>
      </a>
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto font-sans">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Verification Center</h2>
          <p className="text-slate-500 font-medium">Review driver documents to approve them for the road.</p>
        </div>
        <Badge className="bg-amber-100 text-amber-700 border-amber-200 px-4 py-1.5 text-sm">
          {pendingDrivers.length} Pending
        </Badge>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Side: The List of Drivers */}
        <div className="md:col-span-1 space-y-3">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider mb-4">Awaiting Review</h3>
          
          {isLoading ? (
            <p className="text-slate-500 text-sm animate-pulse">Loading drivers...</p>
          ) : pendingDrivers.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center">
              <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-emerald-700 font-bold text-sm">All caught up!</p>
              <p className="text-emerald-600/70 text-xs mt-1">No drivers pending review.</p>
            </div>
          ) : (
            pendingDrivers.map(driver => (
              <Card 
                key={driver.id} 
                className={`cursor-pointer transition-all ${selectedDriver?.id === driver.id ? 'border-indigo-500 ring-1 ring-indigo-500 shadow-md' : 'hover:border-slate-300 shadow-sm'}`}
                onClick={() => setSelectedDriver(driver)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center overflow-hidden">
                    {driver.avatar_url ? <img src={driver.avatar_url} className="w-full h-full object-cover" /> : <User className="w-5 h-5 text-slate-400" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{driver.full_name || 'Unnamed Driver'}</p>
                    <p className="text-xs text-slate-500 truncate">{driver.email}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Right Side: The Document Viewer */}
        <div className="md:col-span-2">
          {selectedDriver ? (
            <Card className="shadow-lg border-0 bg-white overflow-hidden">
              <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black">{selectedDriver.full_name || 'Unnamed Driver'}</h3>
                  <p className="text-slate-400 text-sm mt-1">{selectedDriver.vehicle_type || 'Car'} • {selectedDriver.vehicle_registration || 'No Plates'}</p>
                </div>
                <div className="w-16 h-16 bg-white/10 rounded-full overflow-hidden border-2 border-white/20">
                  {selectedDriver.avatar_url ? <img src={selectedDriver.avatar_url} className="w-full h-full object-cover" /> : <User className="w-8 h-8 text-slate-300 m-auto mt-4" />}
                </div>
              </div>
              
              <CardContent className="p-6 space-y-6">
                <div>
                  <h4 className="font-bold text-slate-900 mb-3 text-sm uppercase tracking-wider">Submitted Documents</h4>
                  <div className="space-y-3">
                    <DocumentLink title="Identity Document" url={selectedDriver.id_document_url} />
                    <DocumentLink title="Driver's License" url={selectedDriver.driver_license_url} />
                    <DocumentLink title="Vehicle Registration" url={selectedDriver.vehicle_reg_url} />
                    <DocumentLink title="Motor Insurance" url={selectedDriver.insurance_url} />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 flex gap-3">
                  <Button onClick={() => handleReject(selectedDriver.id)} variant="outline" className="flex-1 py-6 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 font-bold rounded-xl">
                    <XCircle className="w-5 h-5 mr-2" /> Reject
                  </Button>
                  <Button onClick={() => handleApprove(selectedDriver.id)} className="flex-1 py-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md shadow-emerald-500/20">
                    <CheckCircle className="w-5 h-5 mr-2" /> Approve Driver
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full min-h-[400px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 bg-slate-50">
              <FileText className="w-12 h-12 mb-4 opacity-50" />
              <p className="font-bold text-slate-500">Select a driver to review</p>
              <p className="text-sm mt-1">Their documents will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}