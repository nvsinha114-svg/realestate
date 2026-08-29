import React, { useState, useEffect } from 'react';
import { listingsApi, aiApi } from '../../services/api';
import { ArrowLeftRight, Sparkles, Check, Building, Loader2, AlertCircle } from 'lucide-react';

const AiCompare = () => {
  const [listings, setListings] = useState([]);
  const [id1, setId1] = useState('');
  const [id2, setId2] = useState('');

  // Result
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
        if (list.length >= 2) {
          setId1(list[0].id.toString());
          setId2(list[1].id.toString());
        } else if (list.length === 1) {
          setId1(list[0].id.toString());
        }
      } catch (e) {
        setError('Error fetching listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleCompare = async (e) => {
    e.preventDefault();
    if (!id1 || !id2) {
      setError('Please select two distinct properties to compare.');
      return;
    }
    if (id1 === id2) {
      setError('Please select two different properties.');
      return;
    }

    setError('');
    setLoading(true);
    setComparison(null);

    try {
      const data = await aiApi.compareListings(id1, id2);
      setComparison(data);
    } catch (err) {
      setError(err.message || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  const prop1 = listings.find((l) => l.id?.toString() === id1);
  const prop2 = listings.find((l) => l.id?.toString() === id2);

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
          <ArrowLeftRight className="mr-3 h-7 w-7 text-sky-600" />
          AI Property Compare
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
          Side-by-side valuation metrics and AI trade-off analysis between target listings.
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
          <Sparkles className="mr-2 h-5 w-5 text-sky-500" />
          Select Target Listings
        </h2>

        <form onSubmit={handleCompare} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 rounded-2xl bg-white/70 p-4 border border-slate-200/60">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Property #1</label>
              <select
                value={id1}
                onChange={(e) => setId1(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} (${(l.price || 0).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 rounded-2xl bg-white/70 p-4 border border-slate-200/60">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Property #2</label>
              <select
                value={id2}
                onChange={(e) => setId2(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} (${(l.price || 0).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !id1 || !id2 || id1 === id2}
            className="btn-primary w-full py-3.5 text-xs sm:text-sm font-bold shadow-md shadow-sky-200 bg-sky-600 hover:bg-sky-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Comparing Listings with AI...
              </>
            ) : (
              <>
                Compare Selected Listings
                <ArrowLeftRight className="ml-2 h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Side by Side Specs */}
      {prop1 && prop2 && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Card 1 */}
          <div className="rounded-3xl glass-card p-6 shadow-soft space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">{prop1.name}</h3>
            <p className="text-xs text-slate-500 font-medium">{prop1.address}</p>
            <div className="text-2xl font-extrabold text-slate-900">${(prop1.price || 0).toLocaleString()}</div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2">
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop1.bedrooms || 0} Beds</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop1.bathrooms || 0} Baths</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop1.squareFootage || 'N/A'} SqFt</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop1.furnished ? 'Furnished' : 'Unfurnished'}</div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="rounded-3xl glass-card p-6 shadow-soft space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">{prop2.name}</h3>
            <p className="text-xs text-slate-500 font-medium">{prop2.address}</p>
            <div className="text-2xl font-extrabold text-slate-900">${(prop2.price || 0).toLocaleString()}</div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2">
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop2.bedrooms || 0} Beds</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop2.bathrooms || 0} Baths</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop2.squareFootage || 'N/A'} SqFt</div>
              <div className="bg-white/80 p-2.5 rounded-xl border border-slate-200/60 font-semibold">{prop2.furnished ? 'Furnished' : 'Unfurnished'}</div>
            </div>
          </div>
        </div>
      )}

      {/* AI Tradeoff Analysis */}
      {comparison && (
        <div className="rounded-3xl glass-card p-6 sm:p-8 shadow-soft space-y-6 border border-sky-200/80 animate-slideUp">
          <div className="border-b border-slate-200/60 pb-3">
            <span className="text-xs font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-wider">
              Recommended Deal: {comparison.winner || prop1?.name}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">AI Value Comparison Summary</h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-white/80 p-4 rounded-2xl border border-slate-200/60">
            {comparison.summary || comparison.comparisonText || 'Both properties present strong structural value.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default AiCompare;
