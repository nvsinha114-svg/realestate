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

  // Response DTO: AiDocumentAnalysisResponseDto { analysisSummary, keyFindings, potentialRisks, verificationRequired, disclaimer }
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
      setError('Please paste or select document text to analyze.');
      return;
    }

    setError('');
    setLoading(true);
    setAnalysis(null);

    try {
      // POST /api/ai/analyze-document -> AiDocumentAnalysisRequestDto: { documentText, documentType }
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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center">
          <FileText className="mr-3 h-7 w-7 text-indigo-400" />
          AI Legal & Contract Reviewer
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
          Scan deed certificates, titles, or lease covenants to identify risk flags and clause summaries.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-300 border border-rose-500/30 animate-shake">
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Panel */}
      <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
        <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-indigo-400" />
          Document Details & Text Payload
        </h2>

        <form onSubmit={handleAnalyze} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Load from Existing Property</label>
              <select
                value={selectedId}
                onChange={(e) => handleListingSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-navy-950 py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-100 outline-none focus:border-indigo-400"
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
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Document Classification</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-navy-950 py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-100 outline-none focus:border-indigo-400"
              >
                <option value="Deed Certificate">Deed Certificate / Title</option>
                <option value="Lease Agreement">Lease Agreement</option>
                <option value="Mortgage Disclosure">Mortgage Disclosure</option>
                <option value="Sales Contract">Sales Contract</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Document Text Content</label>
            <textarea
              rows="6"
              required
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              placeholder="Paste deed text, lease covenants, or legal clause excerpts here..."
              className="input-dark py-3 px-4 font-mono resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !docText.trim()}
            className="btn-purple w-full py-3.5 text-xs sm:text-sm font-bold shadow-glow-purple"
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
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-indigo-500/30 animate-slideUp">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-300 bg-indigo-500/20 px-3 py-1 rounded-full uppercase tracking-wider border border-indigo-500/30">
                Audit Status: Complete
              </span>
              <h3 className="text-xl font-extrabold text-slate-100 mt-2">Executive Summary</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium bg-navy-900/80 p-4 rounded-2xl border border-slate-700/50">
            {analysis.analysisSummary || 'Legal clause scanning completed successfully.'}
          </p>

          {/* Key Findings */}
          {analysis.keyFindings && analysis.keyFindings.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-indigo-400 uppercase tracking-wider">Identified Key Findings</h4>
              <div className="space-y-2">
                {analysis.keyFindings.map((finding, idx) => (
                  <div key={idx} className="flex items-start space-x-3 rounded-xl bg-navy-900/80 p-3 border border-slate-700/50 text-xs">
                    <CheckCircle className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                    <span className="text-slate-200 font-medium">{finding}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Potential Risks */}
          {analysis.potentialRisks && analysis.potentialRisks.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-rose-400 uppercase tracking-wider">Flagged Risks & Potential Omissions</h4>
              <div className="space-y-2">
                {analysis.potentialRisks.map((risk, idx) => (
                  <div key={idx} className="flex items-start space-x-3 rounded-xl bg-rose-950/40 p-3 border border-rose-500/30 text-xs text-rose-300">
                    <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                    <span className="font-medium">{risk}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verification Required */}
          {analysis.verificationRequired && analysis.verificationRequired.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-amber-400 uppercase tracking-wider">Verification Checklist</h4>
              <div className="space-y-2">
                {analysis.verificationRequired.map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3 rounded-xl bg-amber-950/40 p-3 border border-amber-500/30 text-xs text-amber-300">
                    <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-[11px] text-slate-500 italic text-center pt-2">
            {analysis.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDocument;
