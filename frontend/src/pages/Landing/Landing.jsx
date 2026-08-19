import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { listingsApi } from '../../services/api';
import { Sparkles, ArrowRight, ShieldCheck, TrendingUp, Search, Layers, FileSpreadsheet, Star } from 'lucide-react';

const Landing = () => {
  const [latestListings, setLatestListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll({ limit: 3 });
        // The endpoint returns ApiResponse where listings are inside data.listings or the root array
        const list = Array.isArray(data) ? data : (data.listings || []);
        setLatestListings(list);
      } catch (e) {
        console.error('Error loading latest listings', e);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Hero text */}
            <div className="space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-600">
                <Sparkles className="h-4 w-4" />
                <span>The Future of Real Estate is AI-Assisted</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
                Find Your Property. <br />
                <span className="bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                  Analyze Instantly.
                </span>
              </h1>
              <p className="text-lg text-gray-600">
                AuraReal integrates deterministic financial algorithms with advanced AI models to provide precise property valuations, lease risk analysis, and market interpretations.
              </p>
              <div className="flex flex-col space-y-3 sm:flex-row sm:justify-center sm:space-x-4 sm:space-y-0 lg:justify-start">
                <Link
                  to="/properties"
                  className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 font-semibold text-white shadow-lg shadow-primary-200 hover:bg-primary-700 transition"
                >
                  Explore Properties
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Try AI Assistant
                </Link>
              </div>
            </div>

            {/* Feature Mockup Card */}
            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div className="relative rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">Green Valley Villa</h4>
                      <p className="text-xs text-gray-500">456 Ridge Road</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-600">
                    Verified
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <span className="block text-xs text-gray-500">Rental Yield</span>
                      <span className="text-sm font-bold text-gray-800">6.24%</span>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <span className="block text-xs text-gray-500">Est. ROI</span>
                      <span className="text-sm font-bold text-gray-800">7.85%</span>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <span className="block text-xs text-gray-500">Price/SqFt</span>
                      <span className="text-sm font-bold text-gray-800">$245</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-primary-100 bg-primary-50/30 p-4">
                    <div className="flex items-center space-x-1.5 text-xs font-semibold text-primary-600 mb-1">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI Investment Rating: BUY</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      "Strong yield potential driven by low maintenance overhead and high local tenant demand. ROI exceeds neighborhood benchmark by 1.8%."
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Tools Grid Section */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Power Your Real Estate Goals with AI
            </h2>
            <p className="text-lg text-gray-600">
              Our suite of AI services connects security filters with analysis pipelines to expedite risk assessment.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Feature 1 */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50 p-6 space-y-4 hover:shadow-xl transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500 text-white shadow-md shadow-primary-200">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Investment Analyzer</h3>
              <p className="text-sm text-gray-600">
                Run deterministic ROI, cashflow, and yield math in Java, with AI generating visual insights and ratings.
              </p>
            </div>
            {/* Feature 2 */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50 p-6 space-y-4 hover:shadow-xl transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-md shadow-indigo-200">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Document Reviewer</h3>
              <p className="text-sm text-gray-600">
                Scan leases, titles, and contracts instantly to flag omissions, summarize key clauses, and highlight risks.
              </p>
            </div>
            {/* Feature 3 */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50 p-6 space-y-4 hover:shadow-xl transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-200">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Property Compare</h3>
              <p className="text-sm text-gray-600">
                Compare multiple listings side-by-side using key metrics, returning AI best-value recommendations.
              </p>
            </div>
            {/* Feature 4 */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50 p-6 space-y-4 hover:shadow-xl transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-200">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Marketing Writer</h3>
              <p className="text-sm text-gray-600">
                Auto-generate descriptive copy, titles, and key property highlight bullet points with a single click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Property Grid Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">Latest Property Listings</h2>
              <p className="text-gray-500 mt-2">Explore available homes in high-growth neighborhoods.</p>
            </div>
            <Link to="/properties" className="mt-4 sm:mt-0 inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700">
              View all listings
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse rounded-2xl bg-white p-4 shadow-sm border border-gray-100">
                  <div className="h-48 rounded-xl bg-gray-200"></div>
                  <div className="mt-4 h-6 w-3/4 rounded bg-gray-200"></div>
                  <div className="mt-2 h-4 w-1/2 rounded bg-gray-200"></div>
                  <div className="mt-4 h-8 rounded bg-gray-200"></div>
                </div>
              ))}
            </div>
          ) : latestListings.length === 0 ? (
            <div className="text-center py-12 rounded-3xl border border-dashed border-gray-200 bg-white">
              <p className="text-gray-500">No properties listed yet.</p>
              <Link to="/login" className="mt-4 inline-flex items-center text-sm font-semibold text-primary-600 hover:text-primary-700">
                Log in and add a property
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {latestListings.map((listing) => (
                <div key={listing.id} className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition">
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img
                      src={(listing.imageUrls && listing.imageUrls[0]) || 'https://i.imgur.com/n6B1Fuw.jpg'}
                      alt={listing.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute right-3 top-3 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-semibold text-gray-700">
                      ${listing.price.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div>
                      <h4 className="font-bold text-gray-900 group-hover:text-primary-600 transition truncate">{listing.name}</h4>
                      <p className="text-xs text-gray-500 truncate">{listing.address}</p>
                    </div>
                    <div className="flex justify-between border-t border-gray-50 pt-4 text-xs font-medium text-gray-500">
                      <span>{listing.bedrooms} Beds</span>
                      <span>{listing.bathrooms} Baths</span>
                      <span>{listing.furnished ? 'Furnished' : 'Unfurnished'}</span>
                    </div>
                    <Link
                      to={`/properties/${listing.id}`}
                      className="block text-center rounded-xl bg-gray-50 py-2.5 text-sm font-semibold text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-8">
          <div className="flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-8 w-8" />
            </div>
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Human-in-the-Loop Verification</h2>
          <p className="text-lg text-slate-300">
            AuraReal ensures that all property documentation and legal status details are checked dynamically. AI functions perform initial scanning and risk summaries, but final approvals and verification status remain with authorized Registrar administrators.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between">
          <span className="text-sm text-gray-500">© 2026 AuraReal AI Platform. All rights reserved.</span>
          <div className="flex space-x-6 mt-4 md:mt-0 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-900">Disclaimer</a>
            <a href="#" className="hover:text-gray-900">Terms of Use</a>
            <a href="#" className="hover:text-gray-900">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
