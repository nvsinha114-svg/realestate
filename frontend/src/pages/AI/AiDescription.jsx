import React, { useState, useEffect } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { FilePlus, Sparkles, Clipboard, Check, RefreshCw, Loader2, AlertCircle } from 'lucide-react';

const AiDescription = () => {
  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  // Response DTO: AiDescriptionResponseDto { generatedDescription, suggestedTitle, highlightFeatures }
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
        if (list.length > 0) {
          setSelectedId(list[0].id.toString());
        }
      } catch (e) {
        setError('Error fetching listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedId) return;

    setError('');
    setLoading(true);
    setResult(null);
    setApplied(false);
    setCopied(false);

    try {
      // POST /api/ai/generate-description -> AiDescriptionRequestDto: { listingId }
      const data = await aiApi.generateDescription({ listingId: selectedId });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Description generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const fullText = `${result.suggestedTitle}\n\n${result.generatedDescription}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApply = async () => {
    if (!result || !selectedId) return;
    try {
      await listingsApi.update(selectedId, {
        name: result.suggestedTitle,
        description: result.generatedDescription,
      });
      setApplied(true);
    } catch (err) {
      alert('Failed to update listing: ' + err.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center">
          <FilePlus className="mr-3 h-7 w-7 text-amber-400" />
          AI Description Writer
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
          Auto-generate catchy property titles and sales copy with one click.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-300 border border-rose-500/30 animate-shake">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Select Form */}
      <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
        <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-amber-400" />
          Select Target Property Listing
        </h2>

        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Property</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-navy-950 py-3 px-4 text-xs sm:text-sm font-semibold text-slate-100 outline-none focus:border-amber-400"
            >
              {listings.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.address})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !selectedId}
            className="btn-purple w-full py-3.5 text-xs sm:text-sm font-bold shadow-glow-purple"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Writing Marketing Description Copy...
              </>
            ) : (
              <>
                Generate Marketing Copy
                <Sparkles className="ml-2 h-4 w-4 text-amber-300" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Result Card */}
      {result && (
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-amber-500/30 animate-slideUp">
          <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
            <span className="text-xs font-bold text-amber-300 bg-amber-500/20 px-3 py-1 rounded-full uppercase tracking-wider border border-amber-500/30">
              AI Output Ready
            </span>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center rounded-xl border border-slate-700 bg-navy-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
              >
                {copied ? <Check className="mr-1 h-3.5 w-3.5 text-emerald-400" /> : <Clipboard className="mr-1 h-3.5 w-3.5 text-slate-400" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={applied}
                className="btn-cyan py-1.5 px-3 text-xs font-bold shadow-xs disabled:opacity-50"
              >
                {applied ? <Check className="mr-1 h-3.5 w-3.5" /> : <RefreshCw className="mr-1 h-3.5 w-3.5" />}
                {applied ? 'Applied to Property' : 'Apply To Listing'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suggested Catchy Title</span>
              <h3 className="text-xl font-extrabold text-slate-100 mt-1">{result.suggestedTitle}</h3>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Marketing Description</span>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium bg-navy-900/80 p-4 rounded-2xl border border-slate-700/50 mt-1">
                {result.generatedDescription}
              </p>
            </div>

            {result.highlightFeatures && result.highlightFeatures.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Key Highlights</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {result.highlightFeatures.map((feat, idx) => (
                    <span key={idx} className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-amber-300 border border-slate-700/60">
                      ✨ {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDescription;
