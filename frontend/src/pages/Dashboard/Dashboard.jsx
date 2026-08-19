import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listingsApi } from '../../services/api';
import { 
  Building, 
  CheckCircle2, 
  Clock, 
  Plus, 
  ArrowUpRight, 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  FileText,
  Activity,
  MessageSquare
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
      } catch (e) {
        console.error('Error fetching dashboard listings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const totalProperties = listings.length;
  const verifiedProperties = listings.filter(l => l.verificationStatus === 'Verified').length;
  const pendingProperties = listings.filter(l => l.verificationStatus === 'Pending Verification' || !l.verificationStatus).length;
  
  // Calculate average price
  const avgPrice = totalProperties > 0 
    ? Math.round(listings.reduce((sum, l) => sum + l.price, 0) / totalProperties) 
    : 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl bg-slate-900 p-6 text-white shadow-xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold">Hello, {user?.username}! 👋</h2>
          <p className="text-sm text-slate-300">Welcome to your AuraReal workspace. Here is your AI portfolio status today.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/add-property')}
          className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-primary-500 transition"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Property
        </button>
      </div>

      {/* Analytics Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Total Properties</span>
            <div className="rounded-xl bg-gray-50 p-2 text-gray-400">
              <Building className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900">{totalProperties}</span>
            <p className="text-xs text-gray-400 mt-1">Listed properties under management</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Verified Listings</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900">{verifiedProperties}</span>
            <p className="text-xs text-emerald-600 mt-1 font-medium">Approved by Registrar</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Pending Review</span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-500">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900">{pendingProperties}</span>
            <p className="text-xs text-amber-600 mt-1 font-medium">Awaiting legal document check</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Average Portfolio Price</span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-500">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900">${avgPrice.toLocaleString()}</span>
            <p className="text-xs text-gray-400 mt-1">Based on global active listings</p>
          </div>
        </div>
      </div>

      {/* Main Sections */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left 2/3 - Recent Listings */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Your Recent Properties</h3>
            <Link to="/dashboard/properties" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-white p-4 shadow-sm border border-gray-100 flex items-center space-x-4">
                  <div className="h-16 w-20 rounded-lg bg-gray-200"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 rounded bg-gray-200"></div>
                    <div className="h-3 w-1/4 rounded bg-gray-200"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-12 text-center">
              <p className="text-gray-500">No properties in your account yet.</p>
              <Link to="/dashboard/add-property" className="mt-2 inline-flex items-center text-xs font-semibold text-primary-600 hover:text-primary-700">
                Click here to add your first property listing
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {listings.slice(0, 3).map((listing) => (
                <div key={listing.id} className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center space-x-4 truncate">
                    <img
                      className="h-16 w-20 rounded-lg object-cover bg-gray-50 shrink-0"
                      src={(listing.imageUrls && listing.imageUrls[0]) || 'https://i.imgur.com/n6B1Fuw.jpg'}
                      alt={listing.name}
                    />
                    <div className="truncate">
                      <h4 className="font-bold text-gray-900 truncate">{listing.name}</h4>
                      <p className="text-xs text-gray-500 truncate">{listing.address}</p>
                      <span className={`inline-block mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        listing.verificationStatus === 'Verified' 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : listing.verificationStatus === 'Rejected'
                            ? 'bg-red-50 text-red-600'
                            : 'bg-amber-50 text-amber-600'
                      }`}>
                        {listing.verificationStatus || 'Pending Verification'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-gray-900 block">${listing.price.toLocaleString()}</span>
                    <Link
                      to={`/properties/${listing.id}`}
                      className="inline-flex items-center mt-2 text-xs font-semibold text-primary-600 hover:text-primary-700"
                    >
                      Inspect
                      <ArrowUpRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1/3 - Quick AI Actions */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">AI Quick Actions</h3>
          <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <Link
              to="/dashboard/ai-assistant"
              className="flex items-center space-x-3 rounded-xl border border-gray-100 p-3 hover:bg-primary-50/30 hover:border-primary-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-100 text-primary-600 shrink-0">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-gray-800 block">AI Chat Assistant</span>
                <span className="text-[10px] text-gray-500">Ask questions about rental yields, risk factors...</span>
              </div>
            </Link>

            <Link
              to="/dashboard/document-analysis"
              className="flex items-center space-x-3 rounded-xl border border-gray-100 p-3 hover:bg-indigo-50/30 hover:border-indigo-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-gray-800 block">Document Risk Review</span>
                <span className="text-[10px] text-gray-500">Submit contract text to highlight pitfalls...</span>
              </div>
            </Link>

            <Link
              to="/dashboard/investment-analyzer"
              className="flex items-center space-x-3 rounded-xl border border-gray-100 p-3 hover:bg-emerald-50/30 hover:border-emerald-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 shrink-0">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-gray-800 block">ROI & Yield Analyzer</span>
                <span className="text-[10px] text-gray-500">Analyze property investment ratings...</span>
              </div>
            </Link>
          </div>

          {/* AI Insights Card */}
          <div className="rounded-2xl bg-gradient-to-br from-primary-600 to-indigo-600 p-5 text-white shadow-lg shadow-primary-100 space-y-3">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-5 w-5" />
              <h4 className="font-bold text-sm">Offline Fallback Active</h4>
            </div>
            <p className="text-[11px] text-primary-100 leading-relaxed">
              If you don't configure your OpenAI API Key, the application automatically triggers offline deterministic heuristics to compile ROI and description data, preventing service disruption.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
