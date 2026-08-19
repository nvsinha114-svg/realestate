import React, { useState, useEffect } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { FilePlus, Sparkles, Clipboard, Check, RefreshCw } from 'lucide-react';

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
        setError('Error loading listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleGenerate = async () => {
    if (!selectedId) return;
    setError('');
    setResult(null);
    setLoading(true);
    setCopied(false);
    setApplied(false);
    try {
      const data = await aiApi.generateDescription({ listingId: parseInt(selectedId) });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Error generating description');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.generatedDescription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApply = async () => {
    if (!result || !selectedId) return;
    setLoading(true);
    try {
      await listingsApi.update(parseInt(selectedId), {
        name: result.suggestedTitle,
        description: result.generatedDescription
      });
      setApplied(true);
      // Refresh list to show updated name
      const data = await listingsApi.getAll();
      setListings(Array.isArray(data) ? data : (data.listings || []));
    } catch (err) {
      setError('Apply failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">AI Description Generator</h2>
        <p className="text-gray-500 text-sm">Create professional, compelling real estate marketing copy and listings titles instantly.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* Selector Card */}
      <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
        <div className="max-w-xl space-y-1.5">
          <label className="text-sm font-semibold text-gray-700">Select Listing for description update</label>
          <select
            value={selectedId}
            onChange={(e) => { setSelectedId(e.target.value); setResult(null); setApplied(false); }}
            className="w-full rounded-xl border border-gray-250 py-3 px-4 text-sm outline-none font-semibold text-gray-700"
          >
            {listings.map(l => (
              <option key={l.id} value={l.id}>{l.name} - ${l.price.toLocaleString()}</option>
            ))}
          </select>
        </div>

        <div className="flex justify-start">
          <button
            onClick={handleGenerate}
            disabled={loading || !selectedId}
            className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {loading ? 'Creating Copy...' : 'Generate Marketing Copy'}
            <Sparkles className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Generated Output */}
      {result && (
        <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-50 pb-4">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Suggested Title</span>
              <h3 className="text-xl font-bold text-gray-900 mt-1">{result.suggestedTitle}</h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 shadow-sm transition"
              >
                {copied ? <Check className="mr-1.5 h-4 w-4 text-emerald-500" /> : <Clipboard className="mr-1.5 h-4 w-4 text-gray-400" />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
              <button
                onClick={handleApply}
                disabled={loading || applied}
                className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 shadow-md transition disabled:opacity-50"
              >
                {applied ? <Check className="mr-1.5 h-4 w-4" /> : null}
                {applied ? 'Applied to Listing!' : 'Apply to Listing'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Description Body</span>
              <p className="text-sm text-gray-600 leading-relaxed mt-1.5 whitespace-pre-line bg-slate-50 p-5 rounded-2xl border border-gray-100">
                {result.generatedDescription}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Highlighted Features</span>
              <div className="flex flex-wrap gap-2 mt-2">
                {result.highlightFeatures?.map((feat, i) => (
                  <span key={i} className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600 border border-primary-100">
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiDescription;
