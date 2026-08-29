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
      <div className="rounded-3xl bg-navy-900 p-6 sm:p-8 text-white shadow-soft-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span>Authorized Registrar Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Property Verification Console</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">Review title deeds, verify legal parameters, and issue official status.</p>
        </div>

        <div className="rounded-2xl bg-white/10 backdrop-blur-md px-4 py-2 text-xs font-bold text-slate-200 border border-white/10 shrink-0">
          Pending Audits: {listings.filter(l => (l.verificationStatus || 'Pending Verification') === 'Pending Verification').length}
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-3">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary-600" />
          <p className="text-xs text-slate-500 font-medium">Loading verification queue...</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-3xl glass-card py-20 text-center space-y-2 border border-dashed border-slate-300">
          <ShieldCheck className="mx-auto h-10 w-10 text-slate-300" />
          <p className="text-xs text-slate-500 font-medium">No properties queued for audit.</p>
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
                        ? 'glass-card border-primary-500 shadow-soft ring-2 ring-primary-100'
                        : 'glass-card hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate max-w-[170px]">{item.name}</h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isVerified
                            ? 'bg-emerald-50 text-emerald-700'
                            : isRejected
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.verificationStatus || 'Pending'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">{item.address}</p>
                    <div className="text-xs font-extrabold text-slate-900 mt-2">${(item.price || 0).toLocaleString()}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Audit Panel (8 cols) */}
          {activeListing && (
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/60 pb-4">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Audit Focus</span>
                    <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{activeListing.name}</h3>
                    <p className="text-xs text-slate-500">{activeListing.address}</p>
                  </div>
                  <div className="mt-3 sm:mt-0">
                    <span className="text-2xl font-extrabold text-slate-900">${(activeListing.price || 0).toLocaleString()}</span>
                  </div>
                </div>

                {/* Document Text Box */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
                      <FileText className="mr-1.5 h-4 w-4 text-slate-400" />
                      Deed Document Text
                    </label>
                    <button
                      type="button"
                      onClick={runAiPreCheck}
                      disabled={aiLoading || !activeListing.documentText}
                      className="inline-flex items-center text-xs font-bold text-indigo-600 hover:underline disabled:opacity-50"
                    >
                      <Sparkles className="mr-1 h-3.5 w-3.5" />
                      {aiLoading ? 'Scanning...' : 'Run AI Legal Pre-Check'}
                    </button>
                  </div>
                  <pre className="rounded-2xl bg-white/90 p-4 font-mono text-xs text-slate-600 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto border border-slate-200/70">
                    {activeListing.documentText || 'No legal document text uploaded for this listing.'}
                  </pre>
                </div>

                {/* AI Audit Pre-Check Summary */}
                {aiReport && (
                  <div className="rounded-2xl bg-indigo-50/80 p-4 space-y-2 border border-indigo-200 text-xs animate-fadeIn">
                    <div className="flex justify-between font-bold text-indigo-900">
                      <span>AI Pre-Check Classification</span>
                      <span>Risk Rating: {aiReport.riskLevel || 'LOW'}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-medium">{aiReport.summary}</p>
                  </div>
                )}

                {/* Registrar Remarks Form */}
                <div className="space-y-2 pt-2 border-t border-slate-200/60">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Registrar Audit Notes</label>
                  <textarea
                    rows="3"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter official audit remarks or title deed confirmation..."
                    className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 px-3.5 text-xs outline-none focus:border-primary-500 resize-none"
                  />
                </div>

                {/* Official Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleVerify('Verified')}
                    className="btn-primary flex-1 py-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
                  >
                    <Check className="mr-1.5 h-4 w-4" />
                    Approve Listing (Verified)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerify('Rejected')}
                    className="flex-1 rounded-xl bg-rose-600 py-3 text-xs font-bold text-white shadow-md hover:bg-rose-700 transition"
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
