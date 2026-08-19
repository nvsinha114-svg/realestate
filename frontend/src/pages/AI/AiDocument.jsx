import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { FileText, Sparkles, AlertTriangle, CheckCircle, Info, ShieldAlert } from 'lucide-react';

const AiDocument = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  // Custom document text inputs
  const [docText, setDocText] = useState('');
  const [docType, setDocType] = useState('Deed Certificate');

  // Results
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
        if (list.length > 0) {
          // Find first listing that has documentText
          const hasDoc = list.find(l => l.documentText);
          if (hasDoc) {
            setSelectedId(hasDoc.id.toString());
            setDocText(hasDoc.documentText);
          } else {
            setSelectedId(list[0].id.toString());
          }
        }
      } catch (e) {
        setError('Error loading listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleListingSelect = (id) => {
    setSelectedId(id);
    const item = listings.find(l => l.id.toString() === id);
    if (item && item.documentText) {
      setDocText(item.documentText);
    } else {
      setDocText('');
    }
    setAnalysis(null);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!docText.trim()) {
      setError('Please provide document text to analyze.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await aiApi.analyzeDocument({
        documentText: docText,
        documentType: docType
      });
      setAnalysis(data);
    } catch (err) {
      setError(err.message || 'Error executing document analysis');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">AI Legal Document Review</h2>
        <p className="text-gray-500 text-sm">Scan real estate contracts, certificates, and deeds to flag warnings and summarize covenants.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* Editor & Parameters */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Editor Form (Left 2/3) */}
        <form onSubmit={handleAnalyze} className="lg:col-span-2 rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center">
            <FileText className="mr-2 h-5 w-5 text-gray-400" />
            Document Editor
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Preload from Listing (Optional)</label>
              <select
                value={selectedId}
                onChange={(e) => handleListingSelect(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 px-3 text-sm outline-none"
              >
                <option value="">-- Clear Editor --</option>
                {listings.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Document Type Classification</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 px-3 text-sm outline-none font-semibold text-gray-700"
              >
                <option value="Deed Certificate">Deed Certificate</option>
                <option value="Lease Agreement">Lease Agreement</option>
                <option value="Sales Purchase Contract">Sales Purchase Contract</option>
                <option value="Title Survey Certificate">Title Survey Certificate</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Deed/Contract Full Text</label>
            <textarea
              rows="10"
              required
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              placeholder="Paste the lease clauses, deed text, property parameters, or contract legal script here..."
              className="w-full rounded-xl border border-gray-200 py-3 px-4 text-xs font-mono outline-none focus:border-primary-500 resize-none leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !docText.trim()}
              className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {loading ? 'Scanning document...' : 'Run AI Legal Screen'}
              <Sparkles className="ml-2 h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Warning Board and Info (Right 1/3) */}
        <div className="space-y-6">
          <div className="rounded-3xl border border-amber-100 bg-amber-50/30 p-6 shadow-sm space-y-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h4 className="font-bold text-amber-800 text-sm">Regulatory Notice</h4>
            <p className="text-xs text-amber-700 leading-relaxed">
              AI analysis is for assistance only. It does not constitute legal advice or final document verification. Final verification must be performed by an authorized Registrar or Admin verification officer.
            </p>
          </div>

          {/* Fallback info */}
          <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-900 text-sm">About Covenants</h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              Real estate documents outline binding covenants. Check for:
            </p>
            <ul className="list-disc pl-5 text-xs text-gray-500 space-y-1.5">
              <li>Ownership validation signature blocks</li>
              <li>Incorrect zoning codes or neighborhood limitations</li>
              <li>Arbitration clauses or unexpected penalty rates</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Analysis Results Display */}
      {analysis && (
        <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Scan Summary</span>
            <p className="text-sm text-gray-700 mt-1 leading-relaxed font-medium">{analysis.analysisSummary}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 border-t border-gray-100 pt-6">
            <div>
              <h4 className="text-xs font-bold text-indigo-800 flex items-center mb-3">
                <Info className="mr-1.5 h-4 w-4 text-indigo-500" />
                Key Covenants Found
              </h4>
              <ul className="list-disc pl-5 text-xs text-gray-600 space-y-2">
                {analysis.keyFindings?.map((finding, idx) => (
                  <li key={idx} className="leading-relaxed">{finding}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-red-800 flex items-center mb-3">
                <AlertTriangle className="mr-1.5 h-4 w-4 text-red-500" />
                Flagged Potential Risks
              </h4>
              <ul className="list-disc pl-5 text-xs text-gray-600 space-y-2">
                {analysis.potentialRisks?.map((risk, idx) => (
                  <li key={idx} className="leading-relaxed">{risk}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-amber-800 flex items-center mb-3">
                <ShieldAlert className="mr-1.5 h-4 w-4 text-amber-500" />
                Items to Verification
              </h4>
              <ul className="list-disc pl-5 text-xs text-gray-600 space-y-2">
                {analysis.verificationRequired?.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Registrar Banner */}
          <div className="border-t border-gray-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-3xl">
            <div className="text-xs text-gray-500 max-w-xl">
              <strong>Verification Statement:</strong> {analysis.disclaimer}
            </div>
            <button
              onClick={() => navigate('/dashboard/properties')}
              className="rounded-xl border border-gray-250 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
            >
              Browse listings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDocument;
