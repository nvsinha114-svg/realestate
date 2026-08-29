import React, { useEffect, useState } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { ShieldCheck, Check, X, FileText, AlertTriangle, MessageSquare, Clipboard, Sparkles, Loader2 } from 'lucide-react';

const AdminDashboard = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Registrar focus review states
  const [activeListing, setActiveListing] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const data = await listingsApi.getAll();
      const list = Array.isArray(data) ? data : (data.listings || []);
      setListings(list);
      if (list.length > 0) {
        const pending = list.find(l => l.verificationStatus === 'Pending Verification' || !l.verificationStatus);
        const focusItem = pending || list[0];
        setActiveListing(focusItem);
        setRemarks(focusItem.verificationRemarks || '');
      }
    } catch (e) {
      setError('Error fetching verification portal items: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleSelectActive = (item) => {
    setActiveListing(item);
    setRemarks(item.verificationRemarks || '');
    setAiReport(null);
  };

  const handleVerify = async (status) => {
    if (!activeListing) return;
    try {
      await listingsApi.verify(activeListing.id, {
        status,
        remarks,
      });
      alert(`Property listing successfully set to: ${status}`);
      fetchListings();
    } catch (e) {
      alert('Verification update failed: ' + e.message);
    }
  };

  const runAiPreCheck = async () => {
    if (!activeListing?.documentText) {
      alert('This listing does not contain document text for AI review.');
      return;
    }
    setAiLoading(true);
    try {
      // POST /api/ai/analyze-document -> AiDocumentAnalysisRequestDto: { documentText, documentType }
      const data = await aiApi.analyzeDocument({
        documentText: activeListing.documentText,
        documentType: 'Deed Certificate',
      });
      setAiReport(data);
    } catch (e) {
      alert('AI Pre-Check failed: ' + e.message);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="rounded-3xl bg-navy-900/90 p-6 sm:p-8 text-white shadow-soft-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-slate-700/60">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span>Authorized Registrar Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">Property Verification Console</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">Review title deeds, verify legal parameters, and issue official status.</p>
        </div>

        <div className="rounded-2xl bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 border border-emerald-500/30 shrink-0">
          Pending Audits: {listings.filter(l => (l.verificationStatus || 'Pending Verification') === 'Pending Verification').length}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-400" />
          <p className="text-xs text-slate-400 font-medium">Loading verification queue...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-3xl glass-card-dark py-20 text-center space-y-2 border border-dashed border-slate-700">
          <ShieldCheck className="mx-auto h-10 w-10 text-slate-600" />
          <p className="text-xs text-slate-400 font-medium">No properties queued for audit.</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          
          {/* Left Column: Queue List (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verification Queue</h3>
            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {listings.map((item) => {
                const isSelected = activeListing?.id === item.id;
                const isVerified = item.verificationStatus === 'Verified';
                const isRejected = item.verificationStatus === 'Rejected';

                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectActive(item)}
                    className={`rounded-2xl p-4 cursor-pointer transition-all duration-200 border ${
                      isSelected
                        ? 'glass-card-dark border-cyan-400 shadow-glow-cyan ring-2 ring-cyan-500/20'
                        : 'glass-card-dark hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate max-w-[170px]">{item.name}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          isVerified
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : isRejected
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {item.verificationStatus || 'Pending'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">{item.address}</p>
                    <div className="text-xs font-extrabold text-cyan-400 mt-2">${(item.price || 0).toLocaleString()}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Audit Panel (8 cols) */}
          {activeListing && (
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-700/50 pb-4">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Audit Focus</span>
                    <h3 className="text-xl font-extrabold text-slate-100 mt-0.5">{activeListing.name}</h3>
                    <p className="text-xs text-slate-400">{activeListing.address}</p>
                  </div>
                  <div className="mt-3 sm:mt-0">
                    <span className="text-2xl font-extrabold text-cyan-400">${(activeListing.price || 0).toLocaleString()}</span>
                  </div>
                </div>

                {/* Document Text Box */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                      <FileText className="mr-1.5 h-4 w-4 text-slate-500" />
                      Deed Document Text
                    </label>
                    <button
                      type="button"
                      onClick={runAiPreCheck}
                      disabled={aiLoading || !activeListing.documentText}
                      className="inline-flex items-center text-xs font-bold text-cyan-400 hover:underline disabled:opacity-50"
                    >
                      <Sparkles className="mr-1 h-3.5 w-3.5 text-amber-300" />
                      {aiLoading ? 'Scanning...' : 'Run AI Legal Pre-Check'}
                    </button>
                  </div>
                  <pre className="rounded-2xl bg-navy-950 p-4 font-mono text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto border border-slate-800">
                    {activeListing.documentText || 'No legal document text uploaded for this listing.'}
                  </pre>
                </div>

                {/* AI Audit Pre-Check Summary */}
                {aiReport && (
                  <div className="rounded-2xl bg-indigo-950/40 p-4 space-y-2 border border-indigo-500/30 text-xs animate-fadeIn">
                    <div className="flex justify-between font-bold text-indigo-300">
                      <span>AI Pre-Check Summary</span>
                      <span>Disclaimers Active</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed font-medium">{aiReport.analysisSummary}</p>
                  </div>
                )}

                {/* Registrar Remarks Form */}
                <div className="space-y-2 pt-2 border-t border-slate-700/50">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registrar Audit Notes</label>
                  <textarea
                    rows="3"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter official audit remarks or title deed confirmation..."
                    className="input-dark py-2.5 px-3.5 text-xs resize-none"
                  />
                </div>

                {/* Official Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleVerify('Verified')}
                    className="btn-cyan flex-1 py-3 text-xs font-bold shadow-glow-cyan"
                  >
                    <Check className="mr-1.5 h-4 w-4" />
                    Approve Listing (Verified)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerify('Rejected')}
                    className="flex-1 rounded-xl bg-rose-600/20 border border-rose-500/40 py-3 text-xs font-bold text-rose-300 hover:bg-rose-600/30 transition shadow-xs"
                  >
                    <X className="mr-1.5 h-4 w-4 inline" />
                    Reject Listing
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
