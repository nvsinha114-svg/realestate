import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { ArrowLeftRight, Sparkles, AlertCircle, CheckCircle, Info } from 'lucide-react';

const AiCompare = () => {
  const [listings, setListings] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  
  // Results
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
      } catch (e) {
        setError('Error loading listings: ' + e.message);
      }
    };
    fetchListings();
  }, []);

  const handleCheckboxChange = (id) => {
    setSelectedIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(x => x !== id);
      } else {
        if (prev.length >= 3) {
          alert('You can compare up to 3 properties at a time.');
          return prev;
        }
        return [...prev, id];
      }
    });
    setComparison(null);
  };

  const runComparison = async () => {
    if (selectedIds.length < 2) {
      setError('Please select at least 2 properties to compare.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await aiApi.compareProperties({
        listingIds: selectedIds.map(x => parseInt(x))
      });
      setComparison(data);
    } catch (err) {
      setError(err.message || 'Error executing comparison');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">AI Property Comparison</h2>
        <p className="text-gray-500 text-sm">Select and evaluate multiple listings side-by-side, analyzing yield ratios and pricing metrics.</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* Checklist Selector */}
      <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Select Properties to Compare (Select 2 or 3)</h3>
        
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map(l => (
            <label
              key={l.id}
              className={`flex items-start space-x-3 rounded-xl border p-4 cursor-pointer transition ${
                selectedIds.includes(l.id.toString())
                  ? 'border-primary-500 bg-primary-50/20 shadow-sm'
                  : 'border-gray-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(l.id.toString())}
                onChange={() => handleCheckboxChange(l.id.toString())}
                className="h-5 w-5 mt-0.5 rounded text-primary-600 border-gray-300"
              />
              <div className="truncate">
                <span className="font-bold text-sm text-gray-900 block truncate">{l.name}</span>
                <span className="text-xs text-gray-500 block truncate">{l.address}</span>
                <span className="text-xs font-semibold text-primary-600 block mt-1">${l.price.toLocaleString()}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={runComparison}
            disabled={loading || selectedIds.length < 2}
            className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-md shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {loading ? 'Comparing assets...' : 'Compare Selected'}
            <ArrowLeftRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Comparison Output */}
      {comparison && (
        <div className="space-y-8">
          {/* Table */}
          <div className="rounded-3xl border border-gray-150 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-500">
                <thead className="bg-slate-50 text-xs font-bold text-gray-700 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Metric / Property</th>
                    {Object.keys(comparison.metricComparisonTable || {}).map((propName, i) => (
                      <th key={i} className="px-6 py-4">{propName}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {['Price', 'Beds/Baths', 'Furnished', 'Parking'].map((feature, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-semibold text-gray-900">{feature}</td>
                      {Object.keys(comparison.metricComparisonTable || {}).map((propName, i) => (
                        <td key={i} className="px-6 py-4">
                          {comparison.metricComparisonTable[propName][feature] || 'N/A'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Insights & Best Value Recommendation */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Analysis Summary */}
            <div className="md:col-span-2 rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center">
                <Sparkles className="mr-2 h-5 w-5 text-primary-500" />
                AI Comparison Summary
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {comparison.comparisonSummary}
              </p>
            </div>

            {/* Best Value Recommendation */}
            <div className="rounded-3xl border border-emerald-150 bg-emerald-50/20 p-6 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>Best Value Asset</span>
                </div>
                <h4 className="font-extrabold text-gray-900 text-base">
                  {listings.find(l => l.id === comparison.bestValuePropertyId)?.name || 'Recommended Asset'}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  {comparison.recommendationReason}
                </p>
              </div>
              <Link
                to={`/properties/${comparison.bestValuePropertyId}`}
                className="block text-center rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition mt-4"
              >
                Inspect Selected Asset
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiCompare;
