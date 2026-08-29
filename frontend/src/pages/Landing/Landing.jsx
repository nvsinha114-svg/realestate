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
  Home,
  SlidersHorizontal,
  ArrowUpRight
} from 'lucide-react';

const Landing = () => {
  const [latestListings, setLatestListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Hero Search Form State
  const [searchQuery, setSearchQuery] = useState('');
  const [listingType, setListingType] = useState('BUY'); // 'BUY' | 'RENT'
  const [propertyType, setPropertyType] = useState('');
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

      {/* 1. HERO SECTION WITH /real_estate.jpg & 3 FLOATING GLASS CARDS */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/60 to-slate-100/90 py-16 sm:py-24 lg:py-28 bg-grid-pattern">
        
        {/* Blurred gradient orbs in background */}
        <div className="absolute top-12 left-1/4 -translate-x-1/2 w-[600px] h-[300px] bg-primary-200/35 blur-[120px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-20 right-1/4 translate-x-1/2 w-[500px] h-[300px] bg-indigo-200/30 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            
            {/* Left Column: Hero Copy & Search Bar */}
            <div className="lg:col-span-6 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 rounded-full bg-primary-50 px-4 py-1.5 text-xs sm:text-sm font-bold text-primary-700 border border-primary-100 shadow-xs animate-fadeIn">
                <Sparkles className="h-4 w-4 text-primary-500" />
                <span>Next-Gen PropTech AI Marketplace</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl leading-[1.12]">
                Find a place you'll <br />
                <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-navy-900 bg-clip-text text-transparent">
                  love to call home.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Discover verified real estate, calculate rental ROI deterministically, and scan deed legal risk with AI intelligence.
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

              {/* Interactive Search Panel */}
              <div className="mt-8 rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-soft-lg backdrop-blur-md">
                
                {/* Segmented Buy / Rent Switcher */}
                <div className="flex space-x-2 mb-3 border-b border-slate-100 pb-3 px-1">
                  <button
                    type="button"
                    onClick={() => setListingType('BUY')}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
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
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                      listingType === 'RENT'
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Rent Property
                  </button>
                </div>

                <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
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

                  {/* Property Type Dropdown */}
                  <div className="sm:col-span-4 relative">
                    <Building className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-xs sm:text-sm text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
                    >
                      <option value="">Any Type</option>
                      <option value="apartment">Apartment / Villa</option>
                      <option value="house">Single Family Home</option>
                      <option value="commercial">Commercial Space</option>
                    </select>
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

            {/* Right Column: Hero Visual Image with 3 Floating Glass Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative group mx-auto max-w-lg lg:max-w-none">
                
                {/* Hero Image Container referencing /real_estate.jpg */}
                <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-soft-lg border border-slate-200/80 bg-slate-900">
                  <img
                    src="/real_estate.jpg"
                    alt="Real Estate Platform Hero"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-black/10 pointer-events-none" />
                </div>

                {/* FLOATING CARD 1: AI Valuation Card (Top-Left) */}
                <div className="absolute -top-5 -left-4 sm:-left-6 rounded-2xl glass-card p-3.5 shadow-soft-lg animate-floatGentle max-w-[200px] border border-white/80">
                  <div className="flex items-center space-x-2 mb-1">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">AI Valuation</span>
                  </div>
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-base font-extrabold text-slate-900">$1.42M</span>
                    <span className="text-[10px] font-bold text-emerald-600">↑ 8.4%</span>
                  </div>
                </div>

                {/* FLOATING CARD 2: Verified Property Card (Bottom-Right) */}
                <div className="absolute -bottom-6 -right-4 sm:-right-6 rounded-2xl glass-card p-3.5 shadow-soft-lg animate-floatGentle-delay max-w-[210px] border border-white/80">
                  <div className="flex items-center space-x-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block leading-tight">Verified Property</span>
                      <span className="text-[10px] text-emerald-700 font-semibold">AI Confidence 94%</span>
                    </div>
                  </div>
                </div>

                {/* FLOATING CARD 3: Market Insight Card (Middle-Right) */}
                <div className="hidden sm:block absolute top-1/2 -right-8 -translate-y-1/2 rounded-2xl glass-card p-3 shadow-soft-lg animate-floatGentle max-w-[170px] border border-white/80">
                  <span className="text-[10px] font-semibold text-slate-400 block">Market Demand</span>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-xs font-bold text-slate-900">High Growth</span>
                    <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">+12.8%</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE AI TOOLS SECTION */}
      <section className="py-20 bg-white border-y border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Power Your Real Estate Goals with AI
            </h2>
            <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
              Automated financial algorithms and intelligent agents designed for investors, sellers, and registrars.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Tool 1 */}
            <div className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:-translate-y-1.5 hover:shadow-soft-lg hover:border-primary-300 transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-md shadow-primary-200 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 transition">Investment Analyzer</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Run ROI, net cash flow, and yield math in Java with AI generating visual insights and ratings.
              </p>
              <div className="pt-2 flex items-center text-xs font-bold text-primary-600 group-hover:translate-x-1 transition-transform">
                <span>Try Analyzer</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </div>

            {/* Tool 2 */}
            <div className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:-translate-y-1.5 hover:shadow-soft-lg hover:border-indigo-300 transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200 group-hover:scale-110 transition-transform">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition">Document Assistant</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Scan title deeds and lease contracts instantly to flag omissions, summarize key clauses, and highlight risks.
              </p>
              <div className="pt-2 flex items-center text-xs font-bold text-indigo-600 group-hover:translate-x-1 transition-transform">
                <span>Scan Document</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </div>

            {/* Tool 3 */}
            <div className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:-translate-y-1.5 hover:shadow-soft-lg hover:border-emerald-300 transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-200 group-hover:scale-110 transition-transform">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition">Property Compare</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Compare multiple target listings side-by-side using key valuation metrics to determine best-value deals.
              </p>
              <div className="pt-2 flex items-center text-xs font-bold text-emerald-600 group-hover:translate-x-1 transition-transform">
                <span>Compare Now</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </div>

            {/* Tool 4 */}
            <div className="group rounded-2xl border border-slate-200/80 bg-slate-50/50 p-6 space-y-4 hover:bg-white hover:-translate-y-1.5 hover:shadow-soft-lg hover:border-amber-300 transition-all duration-300">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-200 group-hover:scale-110 transition-transform">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition">Marketing Copywriter</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Auto-generate descriptive copy, titles, and property highlight bullets with one single click.
              </p>
              <div className="pt-2 flex items-center text-xs font-bold text-amber-600 group-hover:translate-x-1 transition-transform">
                <span>Write Copy</span>
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROPERTY LISTINGS */}
      <section className="py-20 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Latest Marketplace Listings</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">Explore verified homes in high-growth neighborhoods.</p>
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
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Human-in-the-Loop Verification</h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            AuraReal ensures that all property documentation and legal status details are checked dynamically. AI functions perform initial scanning and risk summaries, but final approvals remain with authorized Registrar officers.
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
            <span className="font-bold text-slate-800">AuraReal AI Platform</span>
            <span>© 2026. All rights reserved.</span>
          </div>

          <div className="flex space-x-6">
            <a href="#" className="hover:text-slate-900 transition">Disclaimer</a>
            <a href="#" className="hover:text-slate-900 transition">Terms of Use</a>
            <a href="#" className="hover:text-slate-900 transition">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
