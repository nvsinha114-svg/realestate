import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2, ShieldCheck, Sparkles } from 'lucide-react';

const PropertyCard = ({ listing, onFavoriteToggle }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isHeartAnimating, setIsHeartAnimating] = useState(false);

  useEffect(() => {
    try {
      const savedFavs = JSON.parse(localStorage.getItem('aura_favorites') || '[]');
      if (Array.isArray(savedFavs) && listing?.id) {
        setIsFavorite(savedFavs.includes(listing.id.toString()));
      }
    } catch (e) {
      // Ignore storage errors
    }
  }, [listing?.id]);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!listing?.id) return;

    setIsHeartAnimating(true);
    setTimeout(() => setIsHeartAnimating(false), 400);

    try {
      const savedFavs = JSON.parse(localStorage.getItem('aura_favorites') || '[]');
      const idStr = listing.id.toString();
      let updatedFavs;

      if (savedFavs.includes(idStr)) {
        updatedFavs = savedFavs.filter((id) => id !== idStr);
        setIsFavorite(false);
      } else {
        updatedFavs = [...savedFavs, idStr];
        setIsFavorite(true);
      }

      localStorage.setItem('aura_favorites', JSON.stringify(updatedFavs));
      if (onFavoriteToggle) {
        onFavoriteToggle(idStr, !isFavorite);
      }
    } catch (e) {
      console.error('Favorite update failed', e);
    }
  };

  const primaryImage =
    listing.imageUrls && listing.imageUrls.length > 0 && listing.imageUrls[0]
      ? listing.imageUrls[0]
      : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';

  const isVerified = listing.verificationStatus === 'Verified';
  const isRejected = listing.verificationStatus === 'Rejected';

  // Deterministic AI Score calculation (out of 10) based on listing parameters
  const aiScore = listing.price
    ? Math.min(9.8, (8.2 + ((listing.bedrooms || 2) * 0.3) + (isVerified ? 0.6 : 0)).toFixed(1))
    : '9.1';

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft card-hover flex flex-col justify-between">
      <div>
        {/* Image Container with Badges */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          <img
            src={primaryImage}
            alt={listing.name || 'Property'}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Overlay Gradient for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-black/20 pointer-events-none" />

          {/* Price Pill */}
          <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 backdrop-blur-md px-3 py-1.5 shadow-md">
            <span className="text-[10px] font-semibold text-slate-400 block leading-none">Valuation</span>
            <span className="text-base font-extrabold text-slate-900 leading-tight">
              ${(listing.price || 0).toLocaleString()}
            </span>
          </div>

          {/* AI Score Badge */}
          <div className="absolute bottom-3 right-3 rounded-xl bg-slate-900/85 backdrop-blur-md px-2.5 py-1 text-white shadow-md flex items-center space-x-1">
            <Sparkles className="h-3 w-3 text-amber-400" />
            <span className="text-[11px] font-bold">AI Score {aiScore}</span>
          </div>

          {/* Verification Badge */}
          <div className="absolute top-3 left-3">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md shadow-sm ${
                isVerified
                  ? 'bg-emerald-500/90 text-white'
                  : isRejected
                  ? 'bg-rose-500/90 text-white'
                  : 'bg-amber-500/90 text-white'
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {listing.verificationStatus || 'Pending'}
            </span>
          </div>

          {/* Favorite Heart Button */}
          <button
            type="button"
            onClick={toggleFavorite}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur-md shadow-md transition-all hover:bg-white active:scale-95 ${
              isHeartAnimating ? 'animate-heartBeat' : ''
            }`}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600 hover:text-rose-500'
              }`}
            />
          </button>
        </div>

        {/* Content Section */}
        <div className="p-5 space-y-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg group-hover:text-primary-600 transition truncate leading-snug">
              {listing.name || 'Untitled Property'}
            </h3>
            <p className="flex items-center text-xs text-slate-500 mt-1 truncate">
              <MapPin className="mr-1 h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{listing.address || 'Address not provided'}</span>
            </p>
          </div>

          {/* Specification Chips */}
          <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
            <div className="flex items-center space-x-1.5 rounded-lg bg-slate-50 p-2 justify-center">
              <BedDouble className="h-4 w-4 text-slate-400" />
              <span>{listing.bedrooms || 0} Beds</span>
            </div>
            <div className="flex items-center space-x-1.5 rounded-lg bg-slate-50 p-2 justify-center">
              <Bath className="h-4 w-4 text-slate-400" />
              <span>{listing.bathrooms || 0} Baths</span>
            </div>
            <div className="flex items-center space-x-1.5 rounded-lg bg-slate-50 p-2 justify-center">
              <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">
                {listing.squareFootage ? `${listing.squareFootage} sqft` : 'Est'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 pb-5 pt-1 flex items-center gap-2">
        <Link
          to={`/properties/${listing.id}`}
          className="flex-1 text-center rounded-xl bg-slate-100 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
        >
          View Details
        </Link>
        <Link
          to={`/dashboard/investment-analyzer?id=${listing.id}`}
          className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-primary-200 hover:bg-primary-700 transition"
          title="Analyze with AI"
        >
          <Sparkles className="mr-1 h-3.5 w-3.5" />
          AI Invest
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
