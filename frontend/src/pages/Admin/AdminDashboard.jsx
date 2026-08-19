import React, { useEffect, useState } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { ShieldCheck, Check, X, FileText, AlertTriangle, MessageSquare, Clipboard, Sparkles } from 'lucide-react';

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
        // Focus first pending item if any, else first item
        const pending = list.find(l => l.verificationStatus === 'Pending Verification' || !l.verificationStatus);
        const focusItem = pending || list[0];
        setActiveListing(focusItem);
        setRemarks(focusItem.verificationRemarks || '');
        setAiReport(null);
      }
    } catch (e) {
      setError('Error loading listings: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleFocusChange = (item) => {
    setActiveListing(item);
    setRemarks(item.verificationRemarks || '');
    setAiReport(null);
  };

  const handleVerify = async (status) => {
    if (!activeListing) return;
    setLoading(true);
    try {
      await listingsApi.update(activeListing.id, {
        verificationStatus: status,
        verificationRemarks: remarks
      });
      alert(`Property status updated to: ${status}`);
      await fetchListings();
    } catch (err) {
      setError('Verification update failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Run AI Document Review internally for registrar analysis helper
  const runAiReview = async () => {
    if (!activeListing || !activeListing.documentText) return;
    setAiLoading(true);
    try {
      const report = await aiApi.analyzeDocument({
        documentText: activeListing.documentText,
        documentType: 'Registrar Deed Review'
      });
      setAiReport(report);
    } catch (err) {
      alert('AI document review helper failed: ' + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const pendingList = listings.filter(l => l.verificationStatus === 'Pending Verification' || !l.verificationStatus);
  const verifiedList = listings.filter(l => l.verificationStatus === 'Verified');

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Registrar Verification Dashboard</h2>
        <p className="text-gray-500 text-sm">Review property listings, examine AI risk analysis summaries, and approve/reject official deeds.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Side: Property Queue */}
        <div className="rounded-3xl border border-gray-150 bg-white p-5 shadow-sm space-y-6 h-fit">
          <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Verification Queue</h3>

          {loading && listings.length === 0 ? (
            <div className="animate-pulse space-y-4 py-8">
              <div className="h-10 rounded bg-gray-100"></div>
              <div className="h-10 rounded bg-gray-100"></div>
            </div>
          ) : listings.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No listings in database.</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1.5">
              {listings.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleFocusChange(item)}
                  className={`w-full text-left rounded-xl p-3 border transition flex items-center justify-between gap-3 ${
                    activeListing?.id === item.id
                      ? 'border-amber-500 bg-amber-50/20 font-semibold'
                      : 'border-gray-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="truncate">
                    <span className="text-xs text-gray-900 block truncate">{item.name}</span>
                    <span className="text-[10px] text-gray-500 block mt-0.5 truncate">{item.address}</span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold shrink-0 ${
                    item.verificationStatus === 'Verified'
                      ? 'bg-emerald-50 text-emerald-600'
                      : item.verificationStatus === 'Rejected'
                        ? 'bg-red-50 text-red-600'
                        : 'bg-amber-50 text-amber-600 animate-pulse'
                  }`}>
                    {item.verificationStatus || 'Pending'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Detailed Focus Review */}
        {activeListing ? (
          <div className="lg:col-span-2 rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6 h-fit">
            <div className="flex flex-wrap items-center justify-between border-b border-gray-100 pb-4 gap-4">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Reviewing Asset</span>
                <h4 className="font-extrabold text-gray-900 text-lg mt-0.5">{activeListing.name}</h4>
                <p className="text-xs text-gray-500 mt-1">{activeListing.address}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleVerify('Rejected')}
                  className="inline-flex items-center rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition"
                >
                  <X className="mr-1.5 h-4 w-4" /> Reject
                </button>
                <button
                  onClick={() => handleVerify('Verified')}
                  className="inline-flex items-center rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-md transition"
                >
                  <Check className="mr-1.5 h-4 w-4" /> Approve
                </button>
              </div>
            </div>

            {/* Spec details */}
            <div className="grid gap-4 sm:grid-cols-3 text-xs border-b border-gray-50 pb-4">
              <div>
                <span className="text-gray-400">Total Valuation:</span>
                <span className="block font-bold text-gray-900 mt-0.5">${activeListing.price.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-400">Listed by owner ID:</span>
                <span className="block font-bold text-gray-900 mt-0.5">{activeListing.userId}</span>
              </div>
              <div>
                <span className="text-gray-400">Accommodation specs:</span>
                <span className="block font-bold text-gray-900 mt-0.5">{activeListing.bedrooms} Bed, {activeListing.bathrooms} Bath</span>
              </div>
            </div>

            {/* Document Verification text block */}
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Uploaded Document Script</span>
              {activeListing.documentText ? (
                <>
                  <pre className="rounded-xl bg-slate-50 p-4 font-mono text-[11px] text-gray-600 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                    {activeListing.documentText}
                  </pre>
                  
                  {/* AI helper button */}
                  <button
                    onClick={runAiReview}
                    disabled={aiLoading}
                    className="inline-flex items-center rounded-lg border border-primary-200 bg-primary-50 px-3.5 py-2 text-xs font-bold text-primary-600 hover:bg-primary-100 transition"
                  >
                    <Sparkles className="mr-1.5 h-4 w-4" />
                    {aiLoading ? 'AI Scanning...' : 'Run AI Legal Covenants Scan'}
                  </button>

                  {/* AI Scan report */}
                  {aiReport && (
                    <div className="rounded-xl border border-primary-100 bg-primary-50/20 p-4 space-y-3">
                      <h5 className="text-xs font-bold text-primary-800 flex items-center">
                        <Sparkles className="mr-1.5 h-4 w-4 animate-pulse" />
                        AI Analysis Scan Highlights
                      </h5>
                      <div className="space-y-2 text-[11px] text-gray-600 leading-relaxed">
                        <p><strong>Summary:</strong> {aiReport.analysisSummary}</p>
                        <div>
                          <strong className="text-red-700 block">Flagged Risks:</strong>
                          <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                            {aiReport.potentialRisks?.map((risk, i) => <li key={i}>{risk}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-gray-400 italic">No deed/contract document text uploaded for this listing.</p>
              )}
            </div>

            {/* Registrar verification remarks */}
            <div className="space-y-2 border-t border-gray-100 pt-6">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Official Registrar Remarks</label>
              <textarea
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add verification notes, reasons for approvals/rejections..."
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-xs outline-none focus:border-primary-500 resize-none leading-relaxed"
              />
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 rounded-3xl border border-dashed border-gray-200 bg-white py-24 text-center">
            <p className="text-gray-400">Select a property in the queue to begin Registrar review.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
