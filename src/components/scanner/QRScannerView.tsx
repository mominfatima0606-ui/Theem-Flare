import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  Camera, 
  CameraOff, 
  CheckCircle2, 
  AlertOctagon, 
  XCircle, 
  Search, 
  ShieldCheck, 
  User, 
  Calendar, 
  MapPin, 
  Clock, 
  Loader2, 
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { verifyScannedCode, executeCheckIn, VerificationResult } from '../../firebase/services';
import { TicketRecord } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const QRScannerView: React.FC = () => {
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);

  const [result, setResult] = useState<VerificationResult | null>(null);
  const [recentScans, setRecentScans] = useState<TicketRecord[]>([]);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'reader-container';

  const stopCamera = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (err) {
        console.warn('Error stopping scanner:', err);
      }
      setIsScanning(false);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(scannerContainerId);
      }

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        async (decodedText) => {
          console.log('QR Code scanned:', decodedText);
          handleVerify(decodedText);
          // Briefly pause or stop to prevent multiple hits
          stopCamera();
        },
        (errorMessage) => {
          // ignore frame decode errors
        }
      );
      setIsScanning(true);
    } catch (err: any) {
      console.error('Camera start error:', err);
      setCameraError(err.message || 'Could not access camera. Please check camera permissions.');
      setIsScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleVerify = async (codeToVerify: string) => {
    if (!codeToVerify.trim()) return;
    setVerifying(true);
    setResult(null);

    try {
      const res = await verifyScannedCode(codeToVerify);
      setResult(res);

      if (res.status === 'VALID') {
        showToast('Valid ticket found! Ready for check-in.', 'success');
      } else if (res.status === 'USED') {
        showToast('Ticket already checked in!', 'warning');
      } else {
        showToast('Ticket not found in database.', 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to verify ticket', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleCheckInNow = async () => {
    if (!result?.ticket) return;
    setCheckingIn(true);

    try {
      const updated = await executeCheckIn(
        result.ticket.id, 
        currentUser?.email || 'admin@theemflare.com'
      );

      setResult({
        status: 'USED',
        ticket: updated,
        message: 'CHECK-IN SUCCESSFUL! Participant verified and admitted.'
      });

      setRecentScans(prev => [updated, ...prev.slice(0, 9)]);
      showToast(`Check-in complete for ${updated.participantName}!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Check-in failed', 'error');
    } finally {
      setCheckingIn(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-lg font-bold text-white font-['Cabinet_Grotesk']">
              Live Gate Pass & Ticket Verification
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Cloud Firestore scanner for Theem College organizers and security desks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isScanning ? (
            <button
              onClick={stopCamera}
              className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-2 transition-colors"
            >
              <CameraOff className="w-4 h-4" />
              <span>Turn Off Camera</span>
            </button>
          ) : (
            <button
              onClick={startCamera}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-amber-500/20"
            >
              <Camera className="w-4 h-4" />
              <span>Start Camera Scanner</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Camera + Manual Input (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Camera Viewport */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-hidden relative min-h-[300px] flex flex-col items-center justify-center">
            
            <div id={scannerContainerId} className="w-full max-w-sm rounded-xl overflow-hidden" />

            {!isScanning && (
              <div className="text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                  <Camera className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-300">Scanner Camera Inactive</h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Click "Start Camera Scanner" above to activate device camera, or enter the Ticket/Registration ID below.
                </p>
                <button
                  onClick={startCamera}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-400 text-xs font-semibold"
                >
                  Activate Live Camera
                </button>
              </div>
            )}

            {cameraError && (
              <div className="absolute inset-x-4 bottom-4 p-3 rounded-xl bg-rose-950/90 border border-rose-700/50 text-rose-200 text-xs">
                {cameraError}
              </div>
            )}
          </div>

          {/* Manual Entry Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Manual Ticket or Registration ID Verification
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={e => setManualCode(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleVerify(manualCode)}
                placeholder="Paste Ticket ID (TF-TKT-...) or Reg ID (TF26-REG-...)"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500 font-mono"
              />
              <button
                onClick={() => handleVerify(manualCode)}
                disabled={verifying || !manualCode.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
              >
                {verifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>Verify</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Tip: Standard handheld USB or Bluetooth barcode scanners type into this field automatically.
            </p>
          </div>

        </div>

        {/* Right Column: Verification Result & Check-in Control (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {verifying ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-amber-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">Verifying Ticket in Firestore...</p>
            </div>
          ) : result ? (
            <div className="space-y-4">
              
              {/* Big Status Badge */}
              {result.status === 'VALID' && (
                <div className="bg-emerald-950/70 border-2 border-emerald-500 rounded-2xl p-5 text-center space-y-3 animate-in zoom-in-95">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-emerald-400 tracking-wider uppercase font-['Cabinet_Grotesk']">
                      VALID TICKET
                    </h3>
                    <p className="text-xs text-emerald-200 mt-1 font-medium">{result.message}</p>
                  </div>
                  
                  {/* Action Check In */}
                  <button
                    onClick={handleCheckInNow}
                    disabled={checkingIn}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 transition-all"
                  >
                    {checkingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Checking In...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-5 h-5" />
                        <span>Check In Participant</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {result.status === 'USED' && (
                <div className="bg-amber-950/70 border-2 border-amber-500 rounded-2xl p-5 text-center space-y-2 animate-in zoom-in-95">
                  <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto">
                    <AlertOctagon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-black text-amber-400 tracking-wider uppercase font-['Cabinet_Grotesk']">
                    TICKET ALREADY USED
                  </h3>
                  <p className="text-xs text-amber-200">{result.message}</p>
                  {result.ticket?.checkedInAt && (
                    <p className="text-[11px] font-mono text-amber-300/80">
                      Admitted at: {new Date(result.ticket.checkedInAt).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              {result.status === 'INVALID' && (
                <div className="bg-rose-950/70 border-2 border-rose-500 rounded-2xl p-5 text-center space-y-2 animate-in zoom-in-95">
                  <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto">
                    <XCircle className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-black text-rose-400 tracking-wider uppercase font-['Cabinet_Grotesk']">
                    INVALID TICKET
                  </h3>
                  <p className="text-xs text-rose-200">{result.message}</p>
                </div>
              )}

              {/* Scanned Participant Card */}
              {result.ticket && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Attendee Profile</span>
                    <span className="font-mono text-xs text-amber-400 font-bold">{result.ticket.id}</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-amber-400 shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-white">{result.ticket.participantName}</p>
                        <p className="text-slate-400 text-[11px]">{result.ticket.studentId} • {result.ticket.department}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 space-y-1 text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Event:</span>
                        <span className="font-semibold text-white">{result.ticket.eventName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Date:</span>
                        <span>{result.ticket.eventDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Venue:</span>
                        <span>{result.ticket.venue}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Reg ID:</span>
                        <span className="font-mono text-slate-300">{result.ticket.registrationId}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <ShieldCheck className="w-10 h-10 text-slate-600 mx-auto" />
              <h4 className="text-sm font-bold text-slate-300">Ready to Scan</h4>
              <p className="text-xs text-slate-500">
                Scan a barcode or enter code to inspect ticket validity and perform festival check-in.
              </p>
            </div>
          )}

          {/* Recent Scans Session History */}
          {recentScans.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>Recent Check-ins ({recentScans.length})</span>
                <Clock className="w-3.5 h-3.5" />
              </h4>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {recentScans.map(s => (
                  <div key={s.id} className="p-2 rounded-lg bg-slate-950/70 text-xs flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-200">{s.participantName}</p>
                      <p className="text-[10px] text-slate-400">{s.eventName} • {s.studentId}</p>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Admitted
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
