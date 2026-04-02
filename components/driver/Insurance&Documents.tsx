import React, { useState, useEffect, useRef } from 'react'; // 🚀 ADDED useRef HERE
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  ShieldCheck, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  UploadCloud, 
  Camera, 
  Car, 
  CreditCard, 
  FileBadge,
  AlertCircle
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type DocStatus = 'missing' | 'pending' | 'approved' | 'rejected' | 'expired';

interface DriverDocument {
  id: string;
  type: 'id_document_url' | 'driver_license_url' | 'vehicle_reg_url' | 'insurance_url'; // MATCHES DATABASE COLUMNS
  title: string;
  status: DocStatus;
  expiry_date?: string | null;
  rejection_reason?: string | null;
  icon: React.ElementType;
  description: string;
}

// ═════════════════════════════════════════════════════════════════════════════
//  Main Component
// ═════════════════════════════════════════════════════════════════════════════
export function InsuranceAndDocuments({ onBack }: { onBack?: () => void }) {
  const { profile } = useAuth();
  
  // 🚀 ADDED THE REF HERE
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Default document templates
  const [documents, setDocuments] = useState<DriverDocument[]>([
    { id: '1', type: 'id_document_url', title: 'Identity Document', status: 'missing', icon: CreditCard, description: 'SA Green ID Book or Smart Card' },
    { id: '2', type: 'driver_license_url', title: 'Driver\'s License', status: 'missing', icon: FileBadge, description: 'Valid SA Driver\'s License (with PrDP if applicable)' },
    { id: '3', type: 'vehicle_reg_url', title: 'Vehicle Registration', status: 'missing', icon: Car, description: 'Motor Vehicle License Disk / Logbook' },
    { id: '4', type: 'insurance_url', title: 'Motor Insurance', status: 'missing', icon: ShieldCheck, description: 'Comprehensive or Third-Party cover' },
  ]);

  const [isLoading, setIsLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DriverDocument | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Calculate overall compliance status
  const allApproved = documents.every(d => d.status === 'approved');
  const hasRejectedOrExpired = documents.some(d => d.status === 'rejected' || d.status === 'expired');
  const hasPending = documents.some(d => d.status === 'pending');

  let overallStatus: 'cleared' | 'action_required' | 'reviewing' = 'action_required';
  if (allApproved) overallStatus = 'cleared';
  else if (hasPending && !hasRejectedOrExpired) overallStatus = 'reviewing';

  // 🚀 REAL DATA FETCH
  useEffect(() => {
    async function fetchDocumentStatus() {
      if (!profile?.id) return;
      
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id_document_url, driver_license_url, vehicle_reg_url, insurance_url, verification_status, rejection_reason') // 🚀 ADDED REASON
          .eq('id', profile.id)
          .single();

        if (error) throw error;

        const globalStatus = data.verification_status;
        const globalReason = data.rejection_reason; // 🚀 GET REASON

        setDocuments(prev => prev.map(doc => {
          const hasUploadedUrl = data[doc.type] !== null && data[doc.type] !== undefined;
          
          let docStatus: DocStatus = 'missing';
          
          // 🚀 NEW STRICT LOGIC
          if (globalStatus === 'approved') {
            docStatus = 'approved';
          } else if (globalStatus === 'rejected' && hasUploadedUrl) {
            docStatus = 'rejected';
          } else if (hasUploadedUrl) {
            docStatus = 'pending';
          }

          return { 
            ...doc, 
            status: docStatus,
            rejection_reason: globalStatus === 'rejected' ? globalReason : null // 🚀 ATTACH REASON
          };
        }));

      } catch (err) {
        console.error("Error fetching docs:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDocumentStatus();
  }, [profile?.id, uploadModalOpen]); // Re-fetch when modal closes!

  const openUploadModal = (doc: DriverDocument) => {
    setSelectedDoc(doc);
    setUploadModalOpen(true);
  };

  // 🚀 SECURE UPLOAD LOGIC
  const handleRealUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedDoc || !profile?.id) return;

    setIsUploading(true);
    setErrorMsg(null);

    try {
      // 1. Create a secure filename (e.g., driverID-id_document_url.jpg)
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${selectedDoc.type}.${fileExt}`;

      // 2. Upload to the bucket we created earlier
      const { error: uploadError } = await supabase.storage
        .from('driver_documents')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // 3. Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('driver_documents')
        .getPublicUrl(fileName);

      // 4. Update the specific column in the profile table
      const updateData = {
        [selectedDoc.type]: publicUrl,
        verification_status: 'pending', // Flag them for review again
        rejection_reason: null // 🚀 CLEAR REASON ON UPLOAD
      };

      const { error: dbError } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', profile.id);

      if (dbError) throw dbError;

      setSuccessMsg(`${selectedDoc.title} uploaded successfully and is pending review.`);
      setUploadModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 4000);

    } catch (error: any) {
      console.error("Upload failed:", error);
      setErrorMsg("Failed to upload document: " + error.message);
    } finally {
      setIsUploading(false);
      // 🚀 Reset the input value so the user can upload the same file again if they need to
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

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
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Compliance
          </h2>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">
        
        {/* Overall Status Banner */}
        <Card className={`border-0 shadow-md overflow-hidden ${
          overallStatus === 'cleared' ? 'bg-emerald-600' :
          overallStatus === 'reviewing' ? 'bg-amber-500' : 'bg-rose-600'
        }`}>
          <CardContent className="p-6 text-white relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
            <div className="relative z-10 flex items-start gap-4">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md border border-white/20">
                {overallStatus === 'cleared' ? <CheckCircle2 className="w-8 h-8" /> :
                 overallStatus === 'reviewing' ? <Clock className="w-8 h-8" /> :
                 <AlertTriangle className="w-8 h-8" />}
              </div>
              <div>
                <h3 className="text-xl font-black drop-shadow-sm">
                  {overallStatus === 'cleared' ? 'Ready to Drive' :
                   overallStatus === 'reviewing' ? 'Reviewing Documents' : 'Action Required'}
                </h3>
                <p className="text-white/90 text-sm font-medium mt-1">
                  {overallStatus === 'cleared' ? 'All your documents are verified and up to date.' :
                   overallStatus === 'reviewing' ? 'Our team is verifying your recent uploads. Check back soon.' :
                   'You have missing or expired documents. Please upload them to stay online.'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {successMsg && (
          <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800 rounded-2xl">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <AlertDescription className="font-medium ml-2">{successMsg}</AlertDescription>
          </Alert>
        )}
        
        {errorMsg && (
          <Alert className="bg-rose-50 border-rose-200 text-rose-800 rounded-2xl">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <AlertDescription className="font-medium ml-2">{errorMsg}</AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-between mt-8 mb-2">
          <h3 className="font-bold text-slate-900 text-lg">Required Documents</h3>
          <span className="text-sm font-bold text-slate-400">
            {documents.filter(d => d.status === 'approved').length} / {documents.length}
          </span>
        </div>

        {/* Document List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="bg-slate-200 rounded-2xl p-4 animate-pulse h-28" />)}
          </div>
        ) : (
          <div className="space-y-4">
            {documents.map(doc => (
              <DocumentCard 
                key={doc.id} 
                doc={doc} 
                onClick={() => openUploadModal(doc)} 
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Upload Modal ───────────────────────────────────────────────────── */}
      <Dialog open={uploadModalOpen} onOpenChange={setUploadModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto bg-white p-0 border-0 rounded-3xl overflow-hidden">
          {selectedDoc && (
            <>
              <div className="bg-slate-900 p-6 text-white text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-indigo-500/20 blur-3xl"></div>
                <div className="relative z-10 w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md border border-white/20">
                  <selectedDoc.icon className="w-8 h-8 text-indigo-300" />
                </div>
                <DialogTitle className="text-xl font-bold relative z-10">Upload {selectedDoc.title}</DialogTitle>
                <p className="text-slate-300 text-sm mt-1 relative z-10">{selectedDoc.description}</p>
              </div>

              <div className="p-6 space-y-6">
                
                {/* 🚀 THE FIX: Pull input out, change label to div, wire up onClick to ref */}
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*,application/pdf" 
                  onChange={handleRealUpload} 
                  disabled={isUploading}
                  className="hidden" 
                />

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 bg-slate-50 rounded-3xl p-8 text-center hover:bg-indigo-50 hover:border-indigo-300 transition-colors cursor-pointer group block relative"
                >
                  {isUploading ? (
                    <div className="py-4">
                      <span className="animate-spin w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto block mb-4"></span>
                      <p className="font-bold text-indigo-700 animate-pulse">Uploading securely...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm group-hover:scale-110 transition-transform">
                        <Camera className="w-7 h-7 text-indigo-500" />
                      </div>
                      <p className="font-bold text-slate-700">Tap to take a photo</p>
                      <p className="text-xs text-slate-500 mt-1 font-medium">or choose from gallery</p>
                    </>
                  )}
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-800 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
                  <p className="font-medium">Make sure the document is well-lit, in focus, and all 4 corners are visible.</p>
                </div>

              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
}

// ─── Document Card ────────────────────────────────────────────────────────────
function DocumentCard({ doc, onClick }: { doc: DriverDocument; onClick: () => void }) {
  
  const getStatusUI = (status: DocStatus) => {
    switch(status) {
      case 'approved': return { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, text: 'Approved' };
      case 'pending': return { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, text: 'In Review' };
      case 'rejected': return { color: 'bg-rose-50 text-rose-700 border-rose-200', icon: AlertTriangle, text: 'Rejected' };
      case 'expired': return { color: 'bg-rose-50 text-rose-700 border-rose-200', icon: AlertTriangle, text: 'Expired' };
      default: return { color: 'bg-slate-100 text-slate-600 border-slate-200', icon: AlertCircle, text: 'Missing' };
    }
  };

  const ui = getStatusUI(doc.status);
  const StatusIcon = ui.icon;

  return (
    <Card 
      onClick={onClick}
      className={`border-0 shadow-sm rounded-2xl transition-all cursor-pointer overflow-hidden group hover:shadow-md ${
        doc.status === 'missing' || doc.status === 'rejected' || doc.status === 'expired' ? 'ring-1 ring-rose-200' : ''
      }`}
    >
      <CardContent className="p-0">
        <div className="p-5 flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
            doc.status === 'approved' ? 'bg-emerald-100' : 'bg-slate-100'
          }`}>
            <doc.icon className={`w-6 h-6 ${doc.status === 'approved' ? 'text-emerald-600' : 'text-slate-500'}`} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-bold text-slate-900 truncate">{doc.title}</h4>
              <Badge className={`border px-2 py-0.5 shadow-sm whitespace-nowrap flex items-center gap-1 ${ui.color}`}>
                <StatusIcon className="w-3 h-3" /> {ui.text}
              </Badge>
            </div>
            
            <p className="text-sm text-slate-500 mt-1 line-clamp-1">{doc.description}</p>
            
            {doc.expiry_date && doc.status === 'approved' && (
              <p className="text-xs font-medium text-slate-400 mt-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Expires: {new Date(doc.expiry_date).toLocaleDateString()}
              </p>
            )}

            {(doc.status === 'rejected' || doc.status === 'expired') && doc.rejection_reason && (
              <div className="mt-3 bg-rose-50 border border-rose-100 rounded-lg p-2.5 text-xs text-rose-700 font-medium">
                <span className="font-bold">Reason:</span> {doc.rejection_reason}
              </div>
            )}
          </div>
        </div>
        
        {/* Action Bottom Bar */}
        <div className={`px-5 py-3 border-t text-xs font-bold uppercase tracking-wider flex items-center justify-between ${
          doc.status === 'approved' ? 'bg-slate-50 text-slate-500 border-slate-100' : 
          doc.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' : 
          'bg-rose-50 text-rose-600 border-rose-100 group-hover:bg-rose-100'
        }`}>
          {doc.status === 'approved' ? 'Tap to update document' : 
           doc.status === 'pending' ? 'We will notify you once reviewed' : 
           'Tap to upload immediately'}
          
          {(doc.status === 'missing' || doc.status === 'rejected' || doc.status === 'expired') && (
            <UploadCloud className="w-4 h-4" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}