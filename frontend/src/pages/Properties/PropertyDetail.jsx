import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingsApi, aiApi, mediaApi } from '../../services/api';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { 
  Building, 
  MapPin, 
  DollarSign, 
  BedDouble, 
  Bath, 
  Sparkles, 
  TrendingUp, 
  FileText, 
  CheckCircle, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Trash2
} from 'lucide-react';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Media carousel
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // AI response states
  const [descriptionAi, setDescriptionAi] = useState(null);
  const [investmentAi, setInvestmentAi] = useState(null);
  const [documentAi, setDocumentAi] = useState(null);
  
  const [aiLoading, setAiLoading] = useState({ desc: false, invest: false, doc: false });

  // Custom Investment calculation parameter states
  const [rent, setRent] = useState('');
  const [expenses, setExpenses] = useState('');

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await listingsApi.getById(id);
        // Returns ApiResponse with listing inside response.listings[0]
        const item = response.listings?.[0];
        if (item) {
          setListing(item);
          // Set initial estimates for calculations
          setRent(Math.round(item.price * 0.05 / 12).toString());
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

  // AI Action 1: Description Generator
  const runAiDescription = async () => {
    setAiLoading(prev => ({ ...prev, desc: true }));
    try {
      const data = await aiApi.generateDescription({ listingId: listing.id });
      setDescriptionAi(data);
    } catch (err) {
      alert('AI Description failed: ' + err.message);
    } finally {
      setAiLoading(prev => ({ ...prev, desc: false }));
    }
  };

  // AI Action 2: Investment Analysis
  const runAiInvestment = async () => {
    setAiLoading(prev => ({ ...prev, invest: true }));
    try {
      const data = await aiApi.analyzeInvestment({
        listingId: listing.id,
        estimatedMonthlyRent: parseFloat(rent),
        squareFootage: listing.squareFootage || 1200,
        annualOperatingExpenses: parseFloat(expenses)
      });
      setInvestmentAi(data);
    } catch (err) {
      alert('AI Investment Analyzer failed: ' + err.message);
    } finally {
      setAiLoading(prev => ({ ...prev, invest: false }));
    }
  };

  // AI Action 3: Document Analysis
  const runAiDocument = async () => {
    if (!listing.documentText) {
      alert('Please update the property listing to include document text first.');
      return;
    }
    setAiLoading(prev => ({ ...prev, doc: true }));
    try {
      const data = await aiApi.analyzeDocument({
        documentText: listing.documentText,
        documentType: 'Deed Certificate'
      });
      setDocumentAi(data);
    } catch (err) {
      alert('AI Document Analysis failed: ' + err.message);
    } finally {
      setAiLoading(prev => ({ ...prev, doc: false }));
    }
  };

  const applyDescriptionToProperty = async () => {
    if (!descriptionAi) return;
    try {
      // Optimistically update database using ListingUpdateRequest
      await listingsApi.update(listing.id, {
        name: descriptionAi.suggestedTitle,
        description: descriptionAi.generatedDescription
      });
      setListing(prev => ({
        ...prev,
        name: descriptionAi.suggestedTitle,
        description: descriptionAi.generatedDescription
      }));
      alert('Description and Title applied to your property listing!');
      setDescriptionAi(null);
    } catch (err) {
      alert('Apply description failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center space-y-4">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
        <h2 className="text-xl font-bold text-gray-900">{error || 'Property not found'}</h2>
        <Link to="/properties" className="text-primary-600 font-semibold hover:underline">Back to listings</Link>
      </div>
    );
  }

  const isOwner = user && listing.userId === user.id?.toString();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div className="text-sm text-gray-500">
          <Link to="/properties" className="hover:text-primary-600">Properties</Link> &gt; <span className="font-semibold text-gray-700">{listing.name}</span>
        </div>

        {/* Top Info & Action Panel */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{listing.name}</h1>
            <p className="flex items-center text-sm text-gray-500 mt-1.5">
              <MapPin className="mr-1.5 h-4 w-4 text-gray-400" />
              {listing.address}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              listing.verificationStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {listing.verificationStatus || 'Pending Verification'}
            </span>
            {isOwner && (
              <button
                onClick={handleDelete}
                className="rounded-xl border border-red-200 p-2.5 text-red-600 hover:bg-red-50 hover:border-red-300 transition"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Gallery & Quick Stats */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Gallery Carousel (Left 2/3) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative aspect-video rounded-3xl overflow-hidden bg-gray-100 border border-gray-100 shadow-md">
              <img
                src={(listing.imageUrls && listing.imageUrls[activeImageIdx]) || 'https://i.imgur.com/n6B1Fuw.jpg'}
                alt="Active property"
                className="h-full w-full object-cover transition-all"
              />
              {listing.imageUrls && listing.imageUrls.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIdx(prev => (prev === 0 ? listing.imageUrls.length - 1 : prev - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 backdrop-blur p-2 shadow hover:bg-white text-gray-700 transition"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setActiveImageIdx(prev => (prev === listing.imageUrls.length - 1 ? 0 : prev + 1))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 backdrop-blur p-2 shadow hover:bg-white text-gray-700 transition"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail navigation */}
            {listing.imageUrls && listing.imageUrls.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2">
                {listing.imageUrls.map((url, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative h-16 w-24 overflow-hidden rounded-xl border-2 transition ${
                      activeImageIdx === idx ? 'border-primary-500 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="Thumbnail" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Specifications (Right 1/3) */}
          <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-sm font-semibold text-gray-400">Total Valuation</span>
                <span className="block text-4xl font-black text-gray-900 mt-1">
                  ${listing.price.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-6 text-sm">
                <div>
                  <span className="text-gray-400">Bedrooms</span>
                  <span className="block font-bold text-gray-900 mt-1 flex items-center">
                    <BedDouble className="mr-1.5 h-4 w-4 text-gray-400" />
                    {listing.bedrooms}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Bathrooms</span>
                  <span className="block font-bold text-gray-900 mt-1 flex items-center">
                    <Bath className="mr-1.5 h-4 w-4 text-gray-400" />
                    {listing.bathrooms}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Size</span>
                  <span className="block font-bold text-gray-900 mt-1">
                    {listing.squareFootage ? `${listing.squareFootage} Sq Ft` : '1,500 Sq Ft (Est)'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Furnishing</span>
                  <span className="block font-bold text-gray-900 mt-1">
                    {listing.furnished ? 'Furnished' : 'Unfurnished'}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-6 mt-6">
              <Link
                to={`/dashboard/ai-assistant?id=${listing.id}`}
                className="flex w-full items-center justify-center rounded-xl bg-primary-600 py-3 text-sm font-bold text-white shadow-md shadow-primary-200 hover:bg-primary-700 transition"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Ask Copilot About This Property
              </Link>
            </div>
          </div>
        </div>

        {/* Detailed Specs, Description, and AI Workbench */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Description & Covenants */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-900">Property Description</h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{listing.description}</p>
            </div>

            {/* Document Text section */}
            {listing.documentText && (
              <div className="rounded-3xl border border-gray-150 bg-white p-6 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-gray-400" />
                  Deed / Contract Documents
                </h3>
                <pre className="rounded-xl bg-slate-50 p-4 font-mono text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                  {listing.documentText}
                </pre>
              </div>
            )}
          </div>

          {/* AI Tools Suite */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
              <Sparkles className="mr-2 h-5 w-5 text-primary-500 animate-pulse" />
              AI Toolkit Workspace
            </h3>

            {/* Description Gen */}
            <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">AI Marketing Copy</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Generate catchy description copies, suggested selling titles, and selling features.
              </p>
              <button
                onClick={runAiDescription}
                disabled={aiLoading.desc}
                className="w-full rounded-xl border border-primary-200 bg-primary-50 px-4 py-2.5 text-xs font-bold text-primary-600 hover:bg-primary-100 transition disabled:opacity-50"
              >
                {aiLoading.desc ? 'Generating marketing details...' : 'Generate Description & Title'}
              </button>

              {descriptionAi && (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-4 space-y-3 mt-3">
                  <h5 className="text-xs font-bold text-emerald-800">Suggested Title: {descriptionAi.suggestedTitle}</h5>
                  <p className="text-xs text-gray-600 leading-relaxed">{descriptionAi.generatedDescription}</p>
                  {isOwner && (
                    <button
                      onClick={applyDescriptionToProperty}
                      className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                    >
                      Apply directly to property
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Investment Form */}
            <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">AI Investment Analyzer</h4>
              <p className="text-xs text-gray-600">Estimate operating costs to calculate yield benchmarks.</p>
              
              <div className="grid gap-3 grid-cols-2">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-gray-500">Est Monthly Rent ($)</span>
                  <input
                    type="number"
                    value={rent}
                    onChange={(e) => setRent(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 py-1.5 px-3 text-xs outline-none focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-gray-500">Est Annual Expenses ($)</span>
                  <input
                    type="number"
                    value={expenses}
                    onChange={(e) => setExpenses(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 py-1.5 px-3 text-xs outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <button
                onClick={runAiInvestment}
                disabled={aiLoading.invest}
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {aiLoading.invest ? 'Analyzing ROI...' : 'Run Investment Analysis'}
              </button>

              {investmentAi && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/20 p-4 space-y-2 mt-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 font-medium">Rental Yield:</span>
                    <span className="font-bold text-gray-800">{investmentAi.rentalYield}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500 font-medium">ROI estimate:</span>
                    <span className="font-bold text-gray-800">{investmentAi.estimatedRoi}%</span>
                  </div>
                  <div className="flex justify-between text-xs border-b border-gray-100 pb-1.5">
                    <span className="text-gray-500 font-medium">Investment Rating:</span>
                    <span className={`font-bold ${
                      investmentAi.investmentRating === 'Buy' ? 'text-emerald-600' : 'text-amber-600'
                    }`}>{investmentAi.investmentRating}</span>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed pt-1.5 font-medium">
                    {investmentAi.marketAnalysis}
                  </p>
                  <span className="block text-[9px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-center mt-2 font-semibold">
                    {investmentAi.disclaimer}
                  </span>
                </div>
              )}
            </div>

            {/* Document Review */}
            {listing.documentText && (
              <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
                <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider">AI Legal Review</h4>
                <p className="text-xs text-gray-600">Scan contracts to flag warnings and covenants.</p>
                <button
                  onClick={runAiDocument}
                  disabled={aiLoading.doc}
                  className="w-full rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-700 hover:bg-amber-100 transition disabled:opacity-50"
                >
                  {aiLoading.doc ? 'Analyzing covenants...' : 'Analyze Document text'}
                </button>

                {documentAi && (
                  <div className="rounded-xl border border-amber-150 bg-amber-50/20 p-4 space-y-3 mt-3">
                    <div>
                      <h5 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Risks Identified:</h5>
                      <ul className="list-disc pl-4 text-[11px] text-gray-600 space-y-1 mt-1">
                        {documentAi.potentialRisks?.map((risk, i) => (
                          <li key={i}>{risk}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">Items to verify:</h5>
                      <ul className="list-disc pl-4 text-[11px] text-gray-600 space-y-1 mt-1">
                        {documentAi.verificationRequired?.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                    <span className="block text-[9px] text-amber-800 bg-amber-50 px-2 py-1 rounded text-center font-bold">
                      {documentAi.disclaimer}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default PropertyDetail;
