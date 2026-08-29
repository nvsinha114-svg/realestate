import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { Sparkles, TrendingUp, DollarSign, Award, ChevronDown, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';

const AiInvestment = () => {
  const [searchParams] = useSearchParams();
  const targetId = searchParams.get('id');

  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  // Custom inputs
  const [rent, setRent] = useState('');
  const [expenses, setExpenses] = useState('');
  const [sqft, setSqft] = useState('');

  // Response DTO: AiInvestmentAnalysisResponseDto { price, estimatedMonthlyRent, rentalYield, pricePerSqFt, estimatedRoi, investmentRating, marketAnalysis, pros, cons, disclaimer }
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);

        if (targetId) {
          const match = list.find((l) => l.id?.toString() === targetId);
          if (match) {
            setSelectedId(match.id.toString());
            setRent(Math.round((match.price * 0.05) / 12).toString());
            setExpenses(Math.round(match.price * 0.01).toString());
            setSqft((match.squareFootage || 1500).toString());
          }
        } else if (list.length > 0) {
          setSelectedId(list[0].id.toString());
          setRent(Math.round((list[0].price * 0.05) / 12).toString());
          setExpenses(Math.round(list[0].price * 0.01).toString());
          setSqft((list[0].squareFootage || 1500).toString());
        }
      } catch (e) {
        setError('Error loading listings: ' + e.message);
      }
    };
    fetchListings();
  }, [targetId]);

  const handleSelectChange = (idStr) => {
    setSelectedId(idStr);
    const match = listings.find((l) => l.id?.toString() === idStr);
    if (match) {
      setRent(Math.round((match.price * 0.05) / 12).toString());
      setExpenses(Math.round(match.price * 0.01).toString());
      setSqft((match.squareFootage || 1500).toString());
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedId) return;

    setError('');
    setLoading(true);
    setAnalysis(null);

    try {
      // POST /api/ai/analyze-investment -> AiInvestmentAnalysisRequestDto
      const data = await aiApi.analyzeInvestment({
        listingId: selectedId,
        estimatedMonthlyRent: parseFloat(rent) || 0,
        squareFootage: parseFloat(sqft) || 1200,
        annualOperatingExpenses: parseFloat(expenses) || 0,
      });
      setAnalysis(data);
    } catch (err) {
      setError(err.message || 'Investment analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const selectedListing = listings.find((l) => l.id?.toString() === selectedId);

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center">
          <TrendingUp className="mr-3 h-7 w-7 text-emerald-400" />
          AI Investment Analyzer
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
          Run deterministic JVM financial yield calculations combined with AI investment ratings.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-300 border border-rose-500/30 animate-shake">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Form Panel */}
      <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
        <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-emerald-400" />
          Select Property & Operating Assumptions
        </h2>

        <form onSubmit={handleAnalyze} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Property</label>
            <select
              value={selectedId}
              onChange={(e) => handleSelectChange(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-navy-950 py-3 px-4 text-xs sm:text-sm font-semibold text-slate-100 outline-none focus:border-emerald-400"
            >
              {listings.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} — ${(l.price || 0).toLocaleString()} ({l.address})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Est Rent ($/mo)</label>
              <input
                type="number"
                required
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Est Expenses ($/yr)</label>
              <input
                type="number"
                required
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Square Footage</label>
              <input
                type="number"
                required
                value={sqft}
                onChange={(e) => setSqft(e.target.value)}
                className="input-dark"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !selectedId}
            className="btn-cyan w-full py-3.5 text-xs sm:text-sm font-bold shadow-glow-cyan"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Calculating Financial ROI & Ratings...
              </>
            ) : (
              <>
                Run AI Investment Analysis
                <TrendingUp className="ml-2 h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Analysis Results Card */}
      {analysis && (
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-emerald-500/30 animate-slideUp">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-700/50 pb-4">
            <div>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-500/20 px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-500/30">
                Investment Rating: {analysis.investmentRating || 'BUY'}
              </span>
              <h3 className="text-xl font-extrabold text-slate-100 mt-2">{selectedListing?.name}</h3>
            </div>

            <div className="mt-3 sm:mt-0 text-right">
              <span className="text-xs text-slate-400 block font-medium">Cap Rate Benchmark</span>
              <span className="text-2xl font-extrabold text-emerald-400">{analysis.rentalYield}%</span>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4 text-center">
            <div className="rounded-2xl bg-navy-900/80 p-4 border border-slate-700/50 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 block">Rental Yield</span>
              <span className="text-xl font-extrabold text-emerald-400 mt-1 block">{analysis.rentalYield}%</span>
            </div>
            <div className="rounded-2xl bg-navy-900/80 p-4 border border-slate-700/50 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 block">Estimated ROI</span>
              <span className="text-xl font-extrabold text-cyan-400 mt-1 block">{analysis.estimatedRoi}%</span>
            </div>
            <div className="rounded-2xl bg-navy-900/80 p-4 border border-slate-700/50 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 block">Net Annual Cashflow</span>
              <span className="text-xl font-extrabold text-emerald-300 mt-1 block">
                ${((parseFloat(rent) * 12) - parseFloat(expenses)).toLocaleString()}
              </span>
            </div>
            <div className="rounded-2xl bg-navy-900/80 p-4 border border-slate-700/50 shadow-xs">
              <span className="text-xs font-semibold text-slate-400 block">Price / SqFt</span>
              <span className="text-xl font-extrabold text-slate-200 mt-1 block">
                ${analysis.pricePerSqFt || (selectedListing ? Math.round(selectedListing.price / (parseFloat(sqft) || 1200)) : 0)}
              </span>
            </div>
          </div>

          {/* Pros & Cons */}
          {((analysis.pros && analysis.pros.length > 0) || (analysis.cons && analysis.cons.length > 0)) && (
            <div className="grid gap-4 md:grid-cols-2 pt-2">
              {analysis.pros && analysis.pros.length > 0 && (
                <div className="space-y-2 rounded-2xl bg-emerald-950/30 p-4 border border-emerald-500/30">
                  <h4 className="font-bold text-xs text-emerald-400 uppercase tracking-wider">Pros & Strengths</h4>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {analysis.pros.map((pro, idx) => (
                      <li key={idx} className="flex items-start">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 mr-1.5 shrink-0 mt-0.5" />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.cons && analysis.cons.length > 0 && (
                <div className="space-y-2 rounded-2xl bg-rose-950/30 p-4 border border-rose-500/30">
                  <h4 className="font-bold text-xs text-rose-400 uppercase tracking-wider">Cons & Considerations</h4>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {analysis.cons.map((con, idx) => (
                      <li key={idx} className="flex items-start">
                        <XCircle className="h-3.5 w-3.5 text-rose-400 mr-1.5 shrink-0 mt-0.5" />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Detailed Market Report */}
          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">AI Executive Insights</h4>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium bg-navy-900/80 p-4 rounded-2xl border border-slate-700/50">
              {analysis.marketAnalysis}
            </p>
          </div>

          <div className="text-[11px] text-slate-500 italic text-center pt-2">
            {analysis.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
};

export default AiInvestment;
