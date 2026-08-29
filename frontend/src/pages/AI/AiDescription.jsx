import React, { useState, useEffect } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { FilePlus, Sparkles, Clipboard, Check, RefreshCw, Loader2, AlertCircle } from 'lucide-react';

const AiDescription = () => {
  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  // Results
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

  const selectedListing = listings.find((l) => l.id?.toString() === selectedId);

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <FilePlus className="mr-3 h-7 w-7 text-amber-500" />
          AI Description Writer
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
          Auto-generate catchy property titles and sales copy with one click.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-50/90 p-4 text-xs sm:text-sm text-rose-600 border border-rose-200 animate-shake">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Select Form */}
      <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6">
        <h2 className="font-bold text-base text-slate-900 border-b border-slate-200/60 pb-3 flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-amber-500" />
          Select Target Property Listing
        </h2>

        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Property</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-3 px-4 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-amber-500"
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
            className="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md shadow-amber-200 bg-amber-500 hover:bg-amber-600"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Writing Marketing Description Copy...
              </>
            ) : (
              <>
                Generate Marketing Copy
                <Sparkles className="ml-2 h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Result Card */}
      {result && (
        <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6 border border-amber-200/80 animate-slideUp">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full uppercase tracking-wider">
              AI Output Ready
            </span>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                {copied ? <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="mr-1 h-3.5 w-3.5 text-slate-500" />}
                {copied ? 'Copied' : 'Copy'}
              </button>

              <button
                type="button"
                onClick={handleApply}
                disabled={applied}
                className="inline-flex items-center rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-amber-600 transition disabled:opacity-50"
              >
                {applied ? <Check className="mr-1 h-3.5 w-3.5" /> : <RefreshCw className="mr-1 h-3.5 w-3.5" />}
                {applied ? 'Applied to Property' : 'Apply To Listing'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suggested Catchy Title</span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">{result.suggestedTitle}</h3>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Marketing Description</span>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-white/80 p-4 rounded-2xl border border-slate-200/60 mt-1">
                {result.generatedDescription}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDescription;
