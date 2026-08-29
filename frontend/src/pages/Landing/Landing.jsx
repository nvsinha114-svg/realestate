import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton } from '../../components/SkeletonLoader';
import { listingsApi } from '../../services/api';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Search,
  Layers,
  FileSpreadsheet,
  MapPin,
  Building,
  DollarSign,
  ChevronRight,
  CheckCircle2,
  Home
} from 'lucide-react';

const Landing = () => {
  const [latestListings, setLatestListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Hero Search Form State
  const [searchQuery, setSearchQuery] = useState('');
  const [listingType, setListingType] = useState('BUY'); // 'BUY' | 'RENT'
  const [propertyCategory, setPropertyCategory] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll({ limit: 3 });
        const list = Array.isArray(data) ? data : data.listings || [];
        setLatestListings(list);
      } catch (e) {
        console.error('Error loading latest listings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('searchTerm', searchQuery);
    if (maxBudget) params.append('priceMax', maxBudget);
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-slate-100/80 py-16 sm:py-24 lg:py-32 bg-grid-pattern">
        {/* Subtle blur background accents */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-primary-100/40 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            
            {/* Left Hero Text Column */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 rounded-full bg-primary-50 px-4 py-1.5 text-xs sm:text-sm font-semibold text-primary-700 border border-primary-100 shadow-sm animate-fadeIn">
                <Sparkles className="h-4 w-4 text-primary-500" />
                <span>Next-Gen AI Real Estate Marketplace</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl lg:text-6xl leading-[1.15]">
                Find a place you'll <br />
                <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-navy-900 bg-clip-text text-transparent">
                  love to call home.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Discover verified properties, analyze real-time investment ROI, and review lease risk with deterministic financial algorithms and AI intelligence.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row sm:justify-center sm:space-x-4 space-y-3 sm:space-y-0 lg:justify-start">
                <Link to="/properties" className="btn-primary py-3.5 px-7 shadow-lg shadow-primary-200">
                  Explore Marketplace
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-secondary py-3.5 px-7">
                  Try AI Copilot
                </Link>
              </div>

              {/* Embedded Interactive Search Filter Bar */}
              <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-soft-lg backdrop-blur-md max-w-2xl mx-auto lg:mx-0">
                {/* Buy / Rent Switcher */}
                <div className="flex space-x-2 mb-3 border-b border-slate-100 pb-2.5 px-2">
                  <button
                    type="button"
                    onClick={() => setListingType('BUY')}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                      listingType === 'BUY'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Buy Property
                  </button>
                  <button
                    type="button"
                    onClick={() => setListingType('RENT')}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                      listingType === 'RENT'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Rent Property
                  </button>
                </div>

                <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  {/* Location Input */}
                  <div className="sm:col-span-5 relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Location, neighborhood..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-xs sm:text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    />
                  </div>

                  {/* Max Budget Input */}
                  <div className="sm:col-span-4 relative">
                    <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      placeholder="Max Budget ($)"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-xs sm:text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="sm:col-span-3">
                    <button type="submit" className="btn-primary w-full py-2.5 text-xs font-bold">
                      <Search className="mr-1.5 h-3.5 w-3.5" />
                      Search
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Glassmorphic Feature Preview Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl border border-slate-200/90 bg-white/90 p-6 shadow-soft-lg backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-inner">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Skyline Modern Villa</h4>
                      <p className="text-xs text-slate-500">742 Ocean Drive, Bay Area</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Financial Metrics */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="rounded-2xl bg-slate-50 p-3 border border-slate-150">
                      <span className="block text-[11px] font-semibold text-slate-400">Rental Yield</span>
                      <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 block">6.4%</span>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-3 border border-slate-150">
                      <span className="block text-[11px] font-semibold text-slate-400">Est. ROI</span>
                      <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 block">8.2%</span>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-3 border border-slate-150">
                      <span className="block text-[11px] font-semibold text-slate-400">Price/SqFt</span>
                      <span className="text-sm sm:text-base font-bold text-slate-800 mt-0.5 block">$240</span>
                    </div>
                  </div>

                  {/* AI Rating Callout */}
                  <div className="rounded-2xl border border-primary-100 bg-primary-50/40 p-4 space-y-1.5">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-primary-700">
                      <Sparkles className="h-4 w-4 text-primary-500" />
                      <span>AI Investment Rating: BUY</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      "High capital growth projection driven by localized low vacancies and 2.1% higher ROI than regional benchmarks."
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. AI TOOLS GRID SECTION */}
      <section className="py-20 bg-white border-y border-slate-150">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Power Your Property Investments with AI
            </h2>
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
              Combine financial calculation models with intelligent NLP agents to optimize risk assessment.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Tool 1 */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:shadow-soft-lg transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-md shadow-primary-200">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Investment Analyzer</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Calculate ROI, cash flow metrics, and yield benchmarks with automated AI rating summaries.
              </p>
            </div>

            {/* Tool 2 */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:shadow-soft-lg transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Document Reviewer</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Scan title deeds and lease terms to extract critical covenants, liabilities, and legal risks.
              </p>
            </div>

            {/* Tool 3 */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:shadow-soft-lg transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-200">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Property Compare</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Compare multiple target listings side-by-side to determine best value deals.
              </p>
            </div>

            {/* Tool 4 */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:shadow-soft-lg transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-200">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Marketing Writer</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Generate high-converting property descriptions, selling highlights, and titles with one click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LATEST PROPERTY LISTINGS */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Featured Property Listings</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">Explore verified homes in prime growth locations.</p>
            </div>
            <Link
              to="/properties"
              className="mt-4 sm:mt-0 inline-flex items-center text-xs sm:text-sm font-bold text-primary-600 hover:text-primary-700 transition"
            >
              View all listings
              <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <PropertyCardSkeleton key={n} />
              ))}
            </div>
          ) : latestListings.length === 0 ? (
            <div className="text-center py-16 rounded-3xl border border-dashed border-slate-250 bg-white">
              <Building className="mx-auto h-10 w-10 text-slate-400 mb-2" />
              <p className="text-slate-500 text-sm font-medium">No properties listed yet.</p>
              <Link to="/login" className="mt-3 inline-flex items-center text-xs font-bold text-primary-600 hover:underline">
                Sign in to add a property
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestListings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. TRUST & SAFETY SECTION */}
      <section className="py-20 bg-navy-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-dark opacity-30 pointer-events-none"></div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-6 relative z-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Human-in-the-Loop Trust & Security</h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Every property document and legal title undergoes initial automated AI risk scanning, but official approval status remains strictly authenticated by accredited Registrar officers.
          </p>
        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-white">
              <Home className="h-4 w-4" />
            </div>
            <span className="font-bold text-slate-800">AuraReal AI Marketplace</span>
            <span>© 2026. All rights reserved.</span>
          </div>

          <div className="flex space-x-6">
            <a href="#" className="hover:text-slate-900 transition">Legal Disclaimer</a>
            <a href="#" className="hover:text-slate-900 transition">Terms of Service</a>
            <a href="#" className="hover:text-slate-900 transition">Support & Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
