import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { Sparkles, TrendingUp, DollarSign, Award, ChevronDown, CheckCircle, XCircle } from 'lucide-react';

const AiInvestment = () => {
  const [searchParams] = useSearchParams();
  const targetId = searchParams.get('id');

  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  // Custom inputs
  const [rent, setRent] = useState('');
  const [expenses, setExpenses] = useState('');
  const [sqft, setSqft] = useState('');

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
          const defaultId = targetId || list[0].id.toString();
          setSelectedId(defaultId);
          updateFormDefaults(list.find(l => l.id.toString() === defaultId) || list[0]);
        }
      } catch (e) {
        setError('Error loading listings: ' + e.message);
      }
    };
    fetchListings();
  }, [targetId]);

  const updateFormDefaults = (item) => {
    if (!item) return;
    setRent(Math.round(item.price * 0.05 / 12).toString());
    setExpenses(Math.round(item.price * 0.01).toString());
    setSqft((item.squareFootage || item.bedrooms * 300 + item.bathrooms * 150 + 200).toString());
  };

  const handleListingChange = (id) => {
    setSelectedId(id);
    const item = listings.find(l => l.id.toString() === id);
    updateFormDefaults(item);
    setAnalysis(null);
  };

  const runAnalysis = async () => {
    if (!selectedId) return;
    setError('');
    setLoading(true);
    try {
      const data = await aiApi.analyzeInvestment({
        listingId: parseInt(selectedId),
        estimatedMonthlyRent: parseFloat(rent),
        squareFootage: parseFloat(sqft),
        annualOperatingExpenses: parseFloat(expenses)
      });
      setAnalysis(data);
    } catch (err) {
      setError(err.message || 'Error executing investment analysis');
    } finally {
      setLoading(false);
    }
  };

  const activeListing = listings.find(l => l.id.toString() === selectedId);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">AI Investment Viability</h2>
        <p className="text-gray-500 text-sm">Analyze cash flows, ROI benchmarks, and neighborhood asset risk ratings.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* Select listing & input fields */}
      <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-gray-700">Select Target Listing</label>
            <select
              value={selectedId}
              onChange={(e) => handleListingChange(e.target.value)}
              className="w-full rounded-xl border border-gray-250 py-3 px-4 text-sm outline-none focus:border-primary-500 font-semibold"
            >
              {listings.map(l => (
                <option key={l.id} value={l.id}>
                  {l.name} - ${l.price.toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Est Monthly Rent ($)</label>
            <input
              type="number"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="w-full rounded-xl border border-gray-250 py-3 px-4 text-sm outline-none focus:border-primary-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Annual Expenses ($)</label>
            <input
              type="number"
              value={expenses}
              onChange={(e) => setExpenses(e.target.value)}
              className="w-full rounded-xl border border-gray-250 py-3 px-4 text-sm outline-none focus:border-primary-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={runAnalysis}
            disabled={loading || !selectedId}
            className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {loading ? 'Evaluating Asset...' : 'Run Investment Screen'}
            <TrendingUp className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Analysis Results Display */}
      {analysis && (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Key Metrics Columns (Left 2/3) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid gap-6 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-2">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Rental Yield</span>
                <span className="text-3xl font-black text-primary-600 block">{analysis.rentalYield}%</span>
                <span className="text-[10px] text-gray-400 block">Benchmarks benchmarked: 5.5%</span>
              </div>
              <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-2">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Estimated ROI</span>
                <span className="text-3xl font-black text-indigo-600 block">{analysis.estimatedRoi}%</span>
                <span className="text-[10px] text-gray-400 block">Benchmark net yield: 4.8%</span>
              </div>
              <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-2">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider block">Price per SqFt</span>
                <span className="text-3xl font-black text-gray-800 block">${analysis.pricePerSqFt}</span>
                <span className="text-[10px] text-gray-400 block">Total size: {sqft} SqFt</span>
              </div>
            </div>

            {/* AI Insights Narrative */}
            <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center">
                <Sparkles className="mr-2 h-5 w-5 text-primary-500" />
                AI Investment Valuation Interpretation
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{analysis.marketAnalysis}</p>
            </div>
          </div>

          {/* Asset Rating Card & Recommendations (Right 1/3) */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
              <div className="text-center space-y-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Overall Rating</span>
                <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border-4 text-xl font-black shadow-sm ${
                  analysis.investmentRating === 'Buy' 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                    : 'border-amber-500 bg-amber-50 text-amber-600'
                }`}>
                  {analysis.investmentRating}
                </div>
              </div>

              {/* Pros & Cons lists */}
              <div className="space-y-4 border-t border-gray-100 pt-6">
                <div>
                  <h4 className="text-xs font-bold text-emerald-800 flex items-center mb-2">
                    <CheckCircle className="mr-1.5 h-4 w-4 text-emerald-500" />
                    Key Advantages
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-gray-600 space-y-1">
                    {analysis.pros?.map((pro, i) => <li key={i}>{pro}</li>)}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-red-800 flex items-center mb-2">
                    <XCircle className="mr-1.5 h-4 w-4 text-red-500" />
                    Identified Pitfalls
                  </h4>
                  <ul className="list-disc pl-5 text-xs text-gray-600 space-y-1">
                    {analysis.cons?.map((con, i) => <li key={i}>{con}</li>)}
                  </ul>
                </div>
              </div>
            </div>

            {/* Disclaimer block */}
            <div className="rounded-2xl border border-amber-100 bg-amber-50/30 p-4 text-center">
              <span className="block text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                Mandatory Disclaimer
              </span>
              <p className="text-[10px] text-amber-600 leading-relaxed">
                {analysis.disclaimer}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiInvestment;
