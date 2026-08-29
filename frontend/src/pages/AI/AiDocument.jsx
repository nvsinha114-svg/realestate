import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { FileText, Sparkles, AlertTriangle, CheckCircle, Info, ShieldAlert, Loader2 } from 'lucide-react';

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
          setSelectedId(list[0].id.toString());
          setDocText(list[0].documentText || '');
        }
      } catch (e) {
        setError('Error fetching listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleListingSelect = (idStr) => {
    setSelectedId(idStr);
    const match = listings.find((l) => l.id?.toString() === idStr);
    if (match) {
      setDocText(match.documentText || '');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!docText.trim()) {
      setError('Please paste or select a document text to analyze.');
      return;
    }

    setError('');
    setLoading(true);
    setAnalysis(null);

    try {
      const data = await aiApi.analyzeDocument({
        documentText: docText,
        documentType: docType,
      });
      setAnalysis(data);
    } catch (err) {
      setError(err.message || 'Document analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <FileText className="mr-3 h-7 w-7 text-indigo-600" />
          AI Legal & Contract Reviewer
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
          Scan deed certificates, titles, or lease covenants to identify risk flags and clause summaries.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-600 border border-rose-200 animate-shake">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Panel */}
      <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6">
        <h2 className="font-bold text-base text-slate-900 border-b border-slate-200/60 pb-3 flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-indigo-500" />
          Document Details & Text Payload
        </h2>

        <form onSubmit={handleAnalyze} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Load from Existing Property</label>
              <select
                value={selectedId}
                onChange={(e) => handleListingSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-indigo-500"
              >
                <option value="">-- Custom Text Input --</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Document Classification</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-indigo-500"
              >
                <option value="Deed Certificate">Deed Certificate / Title</option>
                <option value="Lease Agreement">Lease Agreement</option>
                <option value="Mortgage Disclosure">Mortgage Disclosure</option>
                <option value="Sales Contract">Sales Contract</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Document Text Content</label>
            <textarea
              rows="6"
              required
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              placeholder="Paste deed text, lease covenants, or legal clause excerpts here..."
              className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-3 px-4 text-xs font-mono outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !docText.trim()}
            className="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md shadow-indigo-200 bg-indigo-600 hover:bg-indigo-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scanning Legal Clauses & Risk Flags...
              </>
            ) : (
              <>
                Run Document Legal Audit
                <ShieldAlert className="ml-2 h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Analysis Results Card */}
      {analysis && (
        <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6 border border-indigo-200/80 animate-slideUp">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Risk Score: {analysis.riskLevel || 'LOW'}
              </span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-2">Executive Summary</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-white/80 p-4 rounded-2xl border border-slate-200/60">
            {analysis.summary}
          </p>

          {analysis.keyClauses && analysis.keyClauses.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Identified Key Clauses</h4>
              <div className="space-y-2">
                {analysis.keyClauses.map((clause, idx) => (
                  <div key={idx} className="flex items-start space-x-3 rounded-xl bg-white/90 p-3 border border-slate-200/60 text-xs">
                    <CheckCircle className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                    <span className="text-slate-700 font-medium">{clause}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.redFlags && analysis.redFlags.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-rose-500 uppercase tracking-wider">Flagged Risks & Warnings</h4>
              <div className="space-y-2">
                {analysis.redFlags.map((flag, idx) => (
                  <div key={idx} className="flex items-start space-x-3 rounded-xl bg-rose-50/80 p-3 border border-rose-200 text-xs text-rose-700">
                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{flag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiDocument;
