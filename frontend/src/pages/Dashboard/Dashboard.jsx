import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listingsApi } from '../../services/api';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton } from '../../components/SkeletonLoader';
import {
  Building,
  CheckCircle2,
  Clock,
  Plus,
  Sparkles,
  TrendingUp,
  DollarSign,
  FileText,
  MessageSquare,
  Heart
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [favoriteListings, setFavoriteListings] = useState([]);
  const [activeTab, setActiveTab] = useState('recent'); // 'recent' | 'favorites'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : data.listings || [];
        setListings(list);

        try {
          const savedFavs = JSON.parse(localStorage.getItem('aura_favorites') || '[]');
          if (Array.isArray(savedFavs)) {
            const favs = list.filter((l) => savedFavs.includes(l.id?.toString()));
            setFavoriteListings(favs);
          }
        } catch (e) {
          // Ignore storage errors
        }
      } catch (e) {
        console.error('Error fetching dashboard properties', e);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const totalProperties = listings.length;
  const verifiedProperties = listings.filter((l) => l.verificationStatus === 'Verified').length;
  const pendingProperties = listings.filter((l) => (l.verificationStatus || 'Pending Verification') === 'Pending Verification').length;

  const verifiedPercent = totalProperties > 0 ? Math.round((verifiedProperties / totalProperties) * 100) : 0;
  const pendingPercent = totalProperties > 0 ? Math.round((pendingProperties / totalProperties) * 100) : 0;

  const avgPrice = totalProperties > 0
    ? Math.round(listings.reduce((sum, l) => sum + (l.price || 0), 0) / totalProperties)
    : 0;

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl bg-navy-900 p-6 sm:p-8 text-white shadow-soft-lg relative overflow-hidden bg-grid-dark">
        <div className="space-y-1 relative z-10">
          <h1 className="text-xl sm:text-2xl font-extrabold">Welcome back, {user?.username || 'User'}! 👋</h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Here is your real estate portfolio and AI analytics status today.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard/add-property')}
          className="btn-primary py-3 px-5 text-xs sm:text-sm font-bold shadow-md shadow-primary-500/20 relative z-10 shrink-0"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add New Property
        </button>
      </div>

      {/* Analytics Grid with Progress Fills */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500">Total Properties</span>
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Building className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900">{totalProperties}</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Active portfolio listings</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary-600 h-full rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500">Verified Listings</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900">{verifiedProperties}</span>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">{verifiedPercent}% Approved by Registrar</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${verifiedPercent}%` }}></div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500">Pending Review</span>
            <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900">{pendingProperties}</span>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">{pendingPercent}% Awaiting document check</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${pendingPercent}%` }}></div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500">Avg Portfolio Price</span>
            <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-extrabold text-slate-900">${avgPrice.toLocaleString()}</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Average valuation price</p>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-sky-500 h-full rounded-full" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        
        {/* Left 2/3 - Portfolio Listings */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setActiveTab('recent')}
                className={`text-sm font-bold pb-1 transition ${
                  activeTab === 'recent'
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Recent Listings
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('favorites')}
                className={`text-sm font-bold pb-1 transition flex items-center space-x-1 ${
                  activeTab === 'favorites'
                    ? 'text-primary-600 border-b-2 border-primary-600'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Heart className="h-4 w-4 text-rose-500" />
                <span>Saved Favorites ({favoriteListings.length})</span>
              </button>
            </div>

            <Link to="/dashboard/properties" className="text-xs font-bold text-primary-600 hover:underline">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <PropertyCardSkeleton />
              <PropertyCardSkeleton />
            </div>
          ) : activeTab === 'recent' ? (
            listings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-250 bg-white py-12 text-center">
                <p className="text-slate-500 text-xs font-medium">No properties in portfolio yet.</p>
                <Link to="/dashboard/add-property" className="mt-2 inline-flex items-center text-xs font-bold text-primary-600 hover:underline">
                  Click here to add your first property listing
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {listings.slice(0, 4).map((listing) => (
                  <PropertyCard key={listing.id} listing={listing} />
                ))}
              </div>
            )
          ) : favoriteListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-250 bg-white py-12 text-center">
              <Heart className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              <p className="text-slate-500 text-xs font-medium">No saved favorite properties yet.</p>
              <Link to="/properties" className="mt-2 inline-flex items-center text-xs font-bold text-primary-600 hover:underline">
                Explore properties and click the heart button
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {favoriteListings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>

        {/* Right 1/3 - Quick AI Tools Shortcuts */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900">AI Quick Actions</h3>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft space-y-3">
            <Link
              to="/dashboard/ai-assistant"
              className="flex items-center space-x-3 rounded-xl border border-slate-100 p-3 hover:bg-primary-50/40 hover:border-primary-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-600 shrink-0">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 block">AI Chat Assistant</span>
                <span className="text-[10px] text-slate-500">Ask questions about rental yields & risk...</span>
              </div>
            </Link>

            <Link
              to="/dashboard/document-analysis"
              className="flex items-center space-x-3 rounded-xl border border-slate-100 p-3 hover:bg-indigo-50/40 hover:border-indigo-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 shrink-0">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 block">Document Risk Review</span>
                <span className="text-[10px] text-slate-500">Analyze contract covenants & terms...</span>
              </div>
            </Link>

            <Link
              to="/dashboard/investment-analyzer"
              className="flex items-center space-x-3 rounded-xl border border-slate-100 p-3 hover:bg-emerald-50/40 hover:border-emerald-100 transition"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-xs text-slate-800 block">ROI & Yield Analyzer</span>
                <span className="text-[10px] text-slate-500">Calculate investment benchmarks...</span>
              </div>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
