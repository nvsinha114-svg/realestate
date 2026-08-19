import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listingsApi } from '../../services/api';
import { Search, SlidersHorizontal, Grid, List, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';

const Properties = () => {
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // View states
  const [viewMode, setViewMode] = useState('grid');
  
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [furnished, setFurnished] = useState('');
  const [parking, setParking] = useState('');
  const [location, setLocation] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchListings = async () => {
    setLoading(true);
    try {
      const apiFilters = {
        searchTerm,
        furnished: furnished === 'true' ? true : (furnished === 'false' ? false : null),
        parking: parking === 'true' ? true : (parking === 'false' ? false : null),
        sort: sortBy,
        order: sortOrder
      };
      
      const data = await listingsApi.getAll(apiFilters);
      const list = Array.isArray(data) ? data : (data.listings || []);
      setListings(list);
    } catch (e) {
      console.error('Error fetching listings', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [searchTerm, furnished, parking, sortBy, sortOrder]);

  // Apply frontend sub-filtering for advanced fields
  useEffect(() => {
    let result = [...listings];

    if (location) {
      result = result.filter(l => l.address.toLowerCase().includes(location.toLowerCase()));
    }
    
    if (priceMax) {
      result = result.filter(l => l.price <= parseFloat(priceMax));
    }
    
    if (bedrooms) {
      result = result.filter(l => l.bedrooms === parseInt(bedrooms));
    }

    if (verificationStatus) {
      result = result.filter(l => {
        const status = l.verificationStatus || 'Pending Verification';
        return status === verificationStatus;
      });
    }

    setFilteredListings(result);
  }, [listings, location, priceMax, bedrooms, verificationStatus]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Properties Portal</h2>
          <p className="text-gray-500 text-sm">Discover and analyze verified real estate listings.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg border ${viewMode === 'grid' ? 'bg-primary-50 border-primary-300 text-primary-600' : 'bg-white border-gray-200 text-gray-400'}`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg border ${viewMode === 'list' ? 'bg-primary-50 border-primary-300 text-primary-600' : 'bg-white border-gray-200 text-gray-400'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="rounded-2xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
        {/* Search */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search properties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary-500"
            />
          </div>
          
          <input
            type="text"
            placeholder="Location filter..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-xl border border-gray-200 py-2.5 px-4 text-sm outline-none focus:border-primary-500"
          />

          <input
            type="number"
            placeholder="Max budget ($)..."
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            className="w-full rounded-xl border border-gray-200 py-2.5 px-4 text-sm outline-none focus:border-primary-500"
          />
        </div>

        {/* Filters Grid */}
        <div className="grid gap-4 grid-cols-2 md:grid-cols-5 border-t border-gray-100 pt-4">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase">Bedrooms</label>
            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="w-full mt-1.5 rounded-xl border border-gray-200 py-2 px-3 text-xs outline-none"
            >
              <option value="">Any Beds</option>
              <option value="1">1 Bed</option>
              <option value="2">2 Beds</option>
              <option value="3">3 Beds</option>
              <option value="4">4+ Beds</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase">Furnished</label>
            <select
              value={furnished}
              onChange={(e) => setFurnished(e.target.value)}
              className="w-full mt-1.5 rounded-xl border border-gray-200 py-2 px-3 text-xs outline-none"
            >
              <option value="">Any</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase">Parking</label>
            <select
              value={parking}
              onChange={(e) => setParking(e.target.value)}
              className="w-full mt-1.5 rounded-xl border border-gray-200 py-2 px-3 text-xs outline-none"
            >
              <option value="">Any</option>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase">Verification</label>
            <select
              value={verificationStatus}
              onChange={(e) => setVerificationStatus(e.target.value)}
              className="w-full mt-1.5 rounded-xl border border-gray-200 py-2 px-3 text-xs outline-none"
            >
              <option value="">Any Status</option>
              <option value="Verified">Verified</option>
              <option value="Pending Verification">Pending</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full mt-1.5 rounded-xl border border-gray-200 py-2 px-3 text-xs outline-none font-semibold text-gray-700"
            >
              <option value="createdAt">Newest Listed</option>
              <option value="price">Price</option>
              <option value="name">Property Name</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-gray-100 bg-white p-4 shadow-sm h-72"></div>
          ))}
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white py-16 text-center">
          <p className="text-gray-500">No properties matched your search parameters.</p>
          <button 
            onClick={() => { setSearchTerm(''); setLocation(''); setPriceMax(''); setBedrooms(''); setFurnished(''); setParking(''); setVerificationStatus(''); }} 
            className="mt-4 text-xs font-semibold text-primary-600 hover:text-primary-700"
          >
            Reset all filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredListings.map((listing) => (
            <div key={listing.id} className="group overflow-hidden rounded-2xl border border-gray-150 bg-white shadow-sm hover:shadow-md transition">
              <div className="relative h-48 overflow-hidden bg-gray-100">
                <img
                  src={(listing.imageUrls && listing.imageUrls[0]) || 'https://i.imgur.com/n6B1Fuw.jpg'}
                  alt={listing.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute right-3 top-3 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-xs font-semibold text-gray-700">
                  ${listing.price.toLocaleString()}
                </div>
                <div className="absolute left-3 top-3">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    listing.verificationStatus === 'Verified'
                      ? 'bg-emerald-500/90 text-white'
                      : listing.verificationStatus === 'Rejected'
                        ? 'bg-red-500/90 text-white'
                        : 'bg-amber-500/90 text-white'
                  }`}>
                    {listing.verificationStatus || 'Pending Verification'}
                  </span>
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
                  <span>{listing.squareFootage ? `${listing.squareFootage} Sq Ft` : 'Est Size'}</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  <Link
                    to={`/properties/${listing.id}`}
                    className="flex-1 text-center rounded-xl bg-gray-50 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
                  >
                    View Details
                  </Link>
                  <Link
                    to={`/dashboard/investment-analyzer?id=${listing.id}`}
                    className="flex-1 text-center rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white shadow-md shadow-primary-50/50 hover:bg-primary-700 transition"
                  >
                    AI Invest
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {filteredListings.map((listing) => (
            <div key={listing.id} className="group overflow-hidden rounded-2xl border border-gray-150 bg-white p-4 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-4 truncate">
                <img
                  className="h-20 w-28 rounded-xl object-cover bg-gray-50 shrink-0"
                  src={(listing.imageUrls && listing.imageUrls[0]) || 'https://i.imgur.com/n6B1Fuw.jpg'}
                  alt={listing.name}
                />
                <div className="truncate space-y-1">
                  <h4 className="font-bold text-gray-900 group-hover:text-primary-600 transition truncate">{listing.name}</h4>
                  <p className="text-xs text-gray-500 truncate">{listing.address}</p>
                  <div className="flex items-center space-x-3 text-xs text-gray-400">
                    <span>{listing.bedrooms} Beds</span>
                    <span>{listing.bathrooms} Baths</span>
                    <span>{listing.squareFootage ? `${listing.squareFootage} SqFt` : ''}</span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${
                      listing.verificationStatus === 'Verified' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {listing.verificationStatus || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end md:space-x-4 border-t border-gray-50 pt-3 md:border-t-0 md:pt-0 shrink-0">
                <span className="text-lg font-bold text-gray-900">${listing.price.toLocaleString()}</span>
                <div className="flex space-x-2">
                  <Link
                    to={`/properties/${listing.id}`}
                    className="rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/dashboard/investment-analyzer?id=${listing.id}`}
                    className="rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary-700 shadow-md shadow-primary-50 transition"
                  >
                    AI Invest
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Properties;
