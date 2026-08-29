import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import Navbar from '../../components/Navbar';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import PageBackground from '../../components/ui/PageBackground';
import { useAuth } from '../../context/AuthContext';
import {
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  FileText,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  X,
  Maximize
} from 'lucide-react';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Media carousel & Lightbox
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // AI response states
  const [descriptionAi, setDescriptionAi] = useState(null);
  const [investmentAi, setInvestmentAi] = useState(null);
  const [documentAi, setDocumentAi] = useState(null);
  const [aiLoading, setAiLoading] = useState({ desc: false, invest: false, doc: false });

  // Custom Investment parameters
  const [rent, setRent] = useState('');
  const [expenses, setExpenses] = useState('');

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await listingsApi.getById(id);
        const item = response.listings?.[0];
        if (item) {
          setListing(item);
          setRent(Math.round((item.price * 0.05) / 12).toString());
          setExpenses(Math.round(item.price * 0.01).toString());
        } else {
          setError('Property listing not found');
        }
      } catch (err) {
        setError(err.message || 'Error fetching property details');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this property listing?')) return;
    try {
      await listingsApi.delete(id);
      navigate('/dashboard/properties');
    } catch (err) {
      setError('Delete failed: ' + err.message);
    }
  };

  const runAiDescription = async () => {
    setAiLoading((prev) => ({ ...prev, desc: true }));
    try {
      const data = await aiApi.generateDescription({ listingId: listing.id });
      setDescriptionAi(data);
    } catch (err) {
      alert('AI Description failed: ' + err.message);
    } finally {
      setAiLoading((prev) => ({ ...prev, desc: false }));
    }
  };

  const runAiInvestment = async () => {
    setAiLoading((prev) => ({ ...prev, invest: true }));
    try {
      const data = await aiApi.analyzeInvestment({
        listingId: listing.id,
        estimatedMonthlyRent: parseFloat(rent),
        squareFootage: listing.squareFootage || 1200,
        annualOperatingExpenses: parseFloat(expenses),
      });
      setInvestmentAi(data);
    } catch (err) {
      alert('AI Investment Analyzer failed: ' + err.message);
    } finally {
      setAiLoading((prev) => ({ ...prev, invest: false }));
    }
  };

  const runAiDocument = async () => {
    if (!listing.documentText) {
      alert('Please update property to include document text first.');
      return;
    }
    setAiLoading((prev) => ({ ...prev, doc: true }));
    try {
      const data = await aiApi.analyzeDocument({
        documentText: listing.documentText,
        documentType: 'Deed Certificate',
      });
      setDocumentAi(data);
    } catch (err) {
      alert('AI Document Analysis failed: ' + err.message);
    } finally {
      setAiLoading((prev) => ({ ...prev, doc: false }));
    }
  };

  const applyDescriptionToProperty = async () => {
    if (!descriptionAi) return;
    try {
      await listingsApi.update(listing.id, {
        name: descriptionAi.suggestedTitle,
        description: descriptionAi.generatedDescription,
      });
      setListing((prev) => ({
        ...prev,
        name: descriptionAi.suggestedTitle,
        description: descriptionAi.generatedDescription,
      }));
      alert('Description and Title applied!');
      setDescriptionAi(null);
    } catch (err) {
      alert('Apply description failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <PageBackground variant="default">
        <Navbar />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <DetailSkeleton />
        </div>
      </PageBackground>
    );
  }

  if (error || !listing) {
    return (
      <PageBackground variant="default">
        <Navbar />
        <div className="mx-auto max-w-xl py-24 text-center space-y-4">
          <AlertTriangle className="mx-auto h-12 w-12 text-rose-500" />
          <h2 className="text-xl font-bold text-slate-900">{error || 'Property not found'}</h2>
          <Link to="/properties" className="btn-primary py-2 px-4 text-xs">Back to Marketplace</Link>
        </div>
      </PageBackground>
    );
  }

  const isOwner = user && listing.userId === user.id?.toString();
  const imageUrls = listing.imageUrls && listing.imageUrls.length > 0
    ? listing.imageUrls
    : ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'];

  return (
    <PageBackground variant="default">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400">
          <Link to="/properties" className="hover:text-primary-600">Properties</Link>
          <span>/</span>
          <span className="text-slate-700 truncate">{listing.name}</span>
        </div>

        {/* Top Title & Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">{listing.name}</h1>
            <p className="flex items-center text-xs sm:text-sm text-slate-500 mt-2 font-medium">
              <MapPin className="mr-1.5 h-4 w-4 text-slate-400 shrink-0" />
              {listing.address}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-xs font-bold shadow-xs ${
                listing.verificationStatus === 'Verified'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {listing.verificationStatus || 'Pending Verification'}
            </span>

            {isOwner && (
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl border border-rose-200 bg-white p-2.5 text-rose-600 hover:bg-rose-50 transition shadow-xs"
                title="Delete Listing"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Gallery & Quick Valuation Panel */}
        <div className="grid gap-8 lg:grid-cols-3">
          
          {/* Gallery View (Left 2/3) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-slate-900 border border-white/60 shadow-soft">
              <img
                src={imageUrls[activeImageIdx]}
                alt="Property view"
                className="h-full w-full object-cover transition-all"
              />

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute top-4 right-4 rounded-full bg-white/90 backdrop-blur-md p-2 text-slate-700 hover:bg-white shadow-md transition"
                title="Enlarge Image"
              >
                <Maximize className="h-4 w-4" />
              </button>

              {imageUrls.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveImageIdx((prev) => (prev === 0 ? imageUrls.length - 1 : prev - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 backdrop-blur-md p-2 shadow-md hover:bg-white text-slate-700 transition"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageIdx((prev) => (prev === imageUrls.length - 1 ? 0 : prev + 1))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 backdrop-blur-md p-2 shadow-md hover:bg-white text-slate-700 transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {imageUrls.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {imageUrls.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative h-16 w-24 overflow-hidden rounded-xl border-2 transition shrink-0 ${
                      activeImageIdx === idx
                        ? 'border-primary-500 shadow-md ring-2 ring-primary-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Thumbnail" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Valuation Sidebar (Right 1/3) */}
          <div className="rounded-3xl glass-card p-6 shadow-soft flex flex-col justify-between h-fit space-y-6">
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Valuation</span>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                    ${(listing.price || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-3 border-t border-slate-200/60 pt-6 text-xs">
                <div className="rounded-2xl bg-white/80 p-3 space-y-1 border border-slate-100">
                  <span className="text-slate-400 font-medium block">Bedrooms</span>
                  <span className="font-bold text-slate-800 text-sm flex items-center">
                    <BedDouble className="mr-1.5 h-4 w-4 text-slate-400" />
                    {listing.bedrooms || 0} Beds
                  </span>
                </div>

                <div className="rounded-2xl bg-white/80 p-3 space-y-1 border border-slate-100">
                  <span className="text-slate-400 font-medium block">Bathrooms</span>
                  <span className="font-bold text-slate-800 text-sm flex items-center">
                    <Bath className="mr-1.5 h-4 w-4 text-slate-400" />
                    {listing.bathrooms || 0} Baths
                  </span>
                </div>

                <div className="rounded-2xl bg-white/80 p-3 space-y-1 border border-slate-100">
                  <span className="text-slate-400 font-medium block">Square Feet</span>
                  <span className="font-bold text-slate-800 text-sm flex items-center">
                    <Maximize2 className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
                    {listing.squareFootage ? `${listing.squareFootage} sqft` : 'Est'}
                  </span>
                </div>

                <div className="rounded-2xl bg-white/80 p-3 space-y-1 border border-slate-100">
                  <span className="text-slate-400 font-medium block">Furnishing</span>
                  <span className="font-bold text-slate-800 text-sm block">
                    {listing.furnished ? 'Furnished' : 'Unfurnished'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200/60">
              <Link
                to={`/dashboard/ai-assistant?id=${listing.id}`}
                className="btn-primary w-full py-3 text-xs font-bold"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Ask Copilot About Property
              </Link>
            </div>
          </div>
        </div>

        {/* Detailed Specs, Description, and AI Workbench */}
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-3xl glass-card p-6 shadow-soft space-y-4">
              <h3 className="text-lg font-bold text-slate-900">Property Overview & Features</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line font-medium">
                {listing.description || 'No description provided for this listing.'}
              </p>
            </div>

            {listing.documentText && (
              <div className="rounded-3xl glass-card p-6 shadow-soft space-y-4">
                <h3 className="text-lg font-bold text-slate-900 flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-slate-400" />
                  Legal Contract & Deed Document Text
                </h3>
                <pre className="rounded-2xl bg-white/90 p-4 font-mono text-xs text-slate-600 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto border border-slate-200/80">
                  {listing.documentText}
                </pre>
              </div>
            )}
          </div>

          {/* AI Tools Suite */}
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-900 flex items-center">
              <Sparkles className="mr-2 h-4 w-4 text-primary-500" />
              AI Toolkit Workspace
            </h3>

            {/* Description Gen */}
            <div className="rounded-2xl glass-card p-5 shadow-soft space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">AI Marketing Writer</h4>
              <p className="text-xs text-slate-500">Auto-generate attractive sales description copy.</p>
              <button
                type="button"
                onClick={runAiDescription}
                disabled={aiLoading.desc}
                className="w-full rounded-xl border border-primary-200 bg-primary-50/80 py-2.5 text-xs font-bold text-primary-700 hover:bg-primary-100 transition disabled:opacity-50"
              >
                {aiLoading.desc ? 'Generating...' : 'Generate Description Copy'}
              </button>

              {descriptionAi && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
                  <h5 className="text-xs font-bold text-emerald-900">Title: {descriptionAi.suggestedTitle}</h5>
                  <p className="text-xs text-slate-600 leading-relaxed">{descriptionAi.generatedDescription}</p>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={applyDescriptionToProperty}
                      className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                    >
                      Apply To Listing
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Investment Form */}
            <div className="rounded-2xl glass-card p-5 shadow-soft space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">AI Investment Calculator</h4>
              <div className="grid gap-3 grid-cols-2">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400">Est Rent ($/mo)</span>
                  <input
                    type="number"
                    value={rent}
                    onChange={(e) => setRent(e.target.value)}
                    className="w-full mt-1 rounded-lg border border-slate-250/80 bg-white/90 py-1.5 px-3 text-xs outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400">Est Expenses ($/yr)</span>
                  <input
                    type="number"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    className="w-full mt-1 rounded-lg border border-slate-250/80 bg-white/90 py-1.5 px-3 text-xs outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={runAiInvestment}
                disabled={aiLoading.invest}
                className="btn-primary w-full py-2.5 text-xs font-bold"
              >
                {aiLoading.invest ? 'Calculating ROI...' : 'Run Investment Analysis'}
              </button>

              {investmentAi && (
                <div className="rounded-xl border border-indigo-150 bg-indigo-50/60 p-4 space-y-2 text-xs">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-500">Rental Yield:</span>
                    <span className="font-bold text-slate-800">{investmentAi.rentalYield}%</span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-500">Estimated ROI:</span>
                    <span className="font-bold text-slate-800">{investmentAi.estimatedRoi}%</span>
                  </div>
                  <div className="flex justify-between font-bold pt-1.5 border-t border-slate-200/60">
                    <span className="text-slate-500">Rating:</span>
                    <span className="text-emerald-700">{investmentAi.investmentRating}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed pt-1">
                    {investmentAi.marketAnalysis}
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 animate-fadeIn">
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 rounded-full bg-white/20 p-2 text-white hover:bg-white/40 transition"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={imageUrls[activeImageIdx]}
            alt="Full view"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-2xl"
          />
        </div>
      )}
    </PageBackground>
  );
};

export default PropertyDetail;
