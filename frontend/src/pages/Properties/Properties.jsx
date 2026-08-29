import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import PropertyCard from '../../components/PropertyCard';
import { PropertyCardSkeleton, ListRowSkeleton } from '../../components/SkeletonLoader';
import PageBackground from '../../components/ui/PageBackground';
import { listingsApi } from '../../services/api';
import {
  Search,
  Grid,
  List,
  SlidersHorizontal,
  RotateCcw,
  Building2,
  X,
  MapPin,
  DollarSign
} from 'lucide-react';

const Properties = () => {
  const [searchParams] = useSearchParams();

  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // View modes: 'grid' | 'list'
  const [viewMode, setViewMode] = useState('grid');

  // Filter States
  const [searchTerm, setSearchTerm] = useState(searchParams.get('searchTerm') || '');
  const [location, setLocation] = useState('');
  const [priceMax, setPriceMax] = useState(searchParams.get('priceMax') || '');
  const [bedrooms, setBedrooms] = useState('');
  const [furnished, setFurnished] = useState('');
  const [parking, setParking] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const apiFilters = {
        searchTerm,
        furnished: furnished === 'true' ? true : furnished === 'false' ? false : null,
        parking: parking === 'true' ? true : parking === 'false' ? false : null,
        sort: sortBy,
        order: sortOrder,
      };

      const data = await listingsApi.getAll(apiFilters);
      const list = Array.isArray(data) ? data : data.listings || [];
      setListings(list);
    } catch (e) {
      console.error('Error fetching properties', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [searchTerm, furnished, parking, sortBy, sortOrder]);

  // Frontend sub-filtering
  useEffect(() => {
    let result = [...listings];

    if (location) {
      result = result.filter((l) => l.address.toLowerCase().includes(location.toLowerCase()));
    }

    if (priceMax) {
      result = result.filter((l) => l.price <= parseFloat(priceMax));
    }

    if (bedrooms) {
      result = result.filter((l) => l.bedrooms === parseInt(bedrooms));
    }

    if (verificationStatus) {
      result = result.filter((l) => (l.verificationStatus || 'Pending Verification') === verificationStatus);
    }

    setFilteredListings(result);
  }, [listings, location, priceMax, bedrooms, verificationStatus]);

  const resetFilters = () => {
    setSearchTerm('');
    setLocation('');
    setPriceMax('');
    setBedrooms('');
    setFurnished('');
    setParking('');
    setVerificationStatus('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  const hasActiveFilters = Boolean(
    searchTerm || location || priceMax || bedrooms || furnished !== '' || parking !== '' || verificationStatus
  );

  return (
    <PageBackground variant="default">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1 w-full space-y-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Properties Marketplace</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">Discover, filter, and inspect verified real estate listings.</p>
          </div>

          {/* View Switcher */}
          <div className="flex items-center space-x-2 glass-card p-1 rounded-xl shadow-xs shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Grid className="h-4 w-4" />
              <span className="hidden sm:inline">Grid View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">List View</span>
            </button>
          </div>
        </div>

        {/* Filter Drawer Card */}
        <div className="rounded-3xl glass-card p-5 shadow-soft space-y-4">
          
          {/* Top Row Inputs */}
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search title, description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by city, address..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>

            <div className="relative">
              <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="number"
                placeholder="Max Budget ($)..."
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-full rounded-xl border border-slate-250/80 bg-white/90 py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          {/* Secondary Filters */}
          <div className="grid gap-3 grid-cols-2 md:grid-cols-5 border-t border-slate-200/60 pt-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bedrooms</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full mt-1.5 rounded-xl border border-slate-250/80 bg-white/90 py-2 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="">Any Bedrooms</option>
                <option value="1">1 Bedroom</option>
                <option value="2">2 Bedrooms</option>
                <option value="3">3 Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Furnished</label>
              <select
                value={furnished}
                onChange={(e) => setFurnished(e.target.value)}
                className="w-full mt-1.5 rounded-xl border border-slate-250/80 bg-white/90 py-2 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="">Any</option>
                <option value="true">Yes (Furnished)</option>
                <option value="false">No (Unfurnished)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Parking</label>
              <select
                value={parking}
                onChange={(e) => setParking(e.target.value)}
                className="w-full mt-1.5 rounded-xl border border-slate-250/80 bg-white/90 py-2 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="">Any</option>
                <option value="true">Yes (Dedicated)</option>
                <option value="false">No</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verification</label>
              <select
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value)}
                className="w-full mt-1.5 rounded-xl border border-slate-250/80 bg-white/90 py-2 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="">Any Status</option>
                <option value="Verified">Verified Only</option>
                <option value="Pending Verification">Pending</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort Order</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full mt-1.5 rounded-xl border border-slate-250/80 bg-white/90 py-2 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="createdAt">Newest First</option>
                <option value="price">Price (Low to High)</option>
                <option value="name">Property Title</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/60 pt-3">
              <span className="text-[11px] font-semibold text-slate-400">Active Filters:</span>

              {searchTerm && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 border border-primary-100">
                  "{searchTerm}"
                  <button onClick={() => setSearchTerm('')}><X className="h-3 w-3" /></button>
                </span>
              )}

              {location && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 border border-primary-100">
                  Location: {location}
                  <button onClick={() => setLocation('')}><X className="h-3 w-3" /></button>
                </span>
              )}

              {priceMax && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 border border-primary-100">
                  Max ${priceMax}
                  <button onClick={() => setPriceMax('')}><X className="h-3 w-3" /></button>
                </span>
              )}

              {bedrooms && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 border border-primary-100">
                  {bedrooms} Beds
                  <button onClick={() => setBedrooms('')}><X className="h-3 w-3" /></button>
                </span>
              )}

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-800 ml-auto"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* Results Section */}
        {loading ? (
          viewMode === 'grid' ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <ListRowSkeleton key={i} />
              ))}
            </div>
          )
        ) : filteredListings.length === 0 ? (
          <div className="rounded-3xl glass-card py-20 text-center space-y-4 border border-dashed border-slate-300">
            <Building2 className="mx-auto h-12 w-12 text-slate-300" />
            <div>
              <h3 className="text-base font-bold text-slate-800">No matching properties found</h3>
              <p className="text-xs text-slate-500 mt-1">Try adjusting your budget, location, or search parameters.</p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-secondary py-2 px-5 text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          /* List View */
          <div className="space-y-4">
            {filteredListings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>
    </PageBackground>
  );
};

export default Properties;
