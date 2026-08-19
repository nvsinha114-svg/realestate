import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listingsApi, mediaApi } from '../../services/api';
import { PlusCircle, Image, FileText, CheckCircle2, AlertCircle, X, Sparkles, Upload } from 'lucide-react';

const AddProperty = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Form fields
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [squareFootage, setSquareFootage] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [parking, setParking] = useState(false);
  const [description, setDescription] = useState('');
  const [documentText, setDocumentText] = useState('');

  // Media states
  const [imageUrls, setImageUrls] = useState([]);
  const [mediaList, setMediaList] = useState([]); // List of Media records from backend
  const [uploading, setUploading] = useState(false);
  
  // Status states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // File Upload handler
  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError('');
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        // Call backend upload endpoint
        const media = await mediaApi.upload(file);
        // Add URL to imageUrls
        setImageUrls(prev => [...prev, media.filePath]);
        setMediaList(prev => [...prev, media]);
      }
    } catch (err) {
      setError('File upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Remove uploaded image
  const removeImage = async (index, mediaId) => {
    setError('');
    try {
      if (mediaId) {
        await mediaApi.delete(mediaId);
      }
      setImageUrls(prev => prev.filter((_, i) => i !== index));
      setMediaList(prev => prev.filter((_, i) => i !== index));
    } catch (err) {
      // If delete fails, just remove from state
      setImageUrls(prev => prev.filter((_, i) => i !== index));
      setMediaList(prev => prev.filter((_, i) => i !== index));
    }
  };

  // Set selected cover image (moves to front of the array)
  const setAsCover = (index) => {
    const itemUrl = imageUrls[index];
    const itemMedia = mediaList[index];

    setImageUrls(prev => [itemUrl, ...prev.filter((_, i) => i !== index)]);
    setMediaList(prev => [itemMedia, ...prev.filter((_, i) => i !== index)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (imageUrls.length === 0) {
      setError('Please upload at least one property image.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name,
        description,
        address,
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        price: parseFloat(price),
        parking,
        furnished,
        userId: user?.id?.toString() || '1',
        imageUrls,
        documentText,
        squareFootage: parseFloat(squareFootage) || 0.0
      };

      const response = await listingsApi.create(payload);
      const createdListing = response.listings?.[0];
      
      // Update uploaded media files with the listing ID if possible
      if (createdListing) {
        for (const media of mediaList) {
          // Under normal backend, we could link, but the URL is already mapped to the listing
        }
        navigate(`/properties/${createdListing.id}`);
      } else {
        navigate('/dashboard/properties');
      }
    } catch (err) {
      setError(err.message || 'Error creating property listing.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">List Your Property</h2>
        <p className="text-gray-500 text-sm">Add property details, upload media files, and include legal documents for AI-assisted validation.</p>
      </div>

      {error && (
        <div className="flex items-start space-x-2 rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Attributes */}
        <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center">
            <PlusCircle className="mr-2 h-5 w-5 text-primary-500" />
            Property Details
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-gray-700">Property Title / Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Modern Penthouse with Skyline View"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-gray-700">Property Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 100 Ocean Drive, Miami, FL"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Listing Price ($)</label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 350000"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Square Footage (Sq Ft)</label>
              <input
                type="number"
                required
                min="0"
                value={squareFootage}
                onChange={(e) => setSquareFootage(e.target.value)}
                placeholder="e.g. 1500"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Bedrooms</label>
              <input
                type="number"
                required
                min="0"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                placeholder="e.g. 3"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Bathrooms</label>
              <input
                type="number"
                required
                min="0"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                placeholder="e.g. 2"
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div className="flex items-center space-x-6 py-2 sm:col-span-2">
              <label className="flex items-center space-x-2.5 text-sm font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={furnished}
                  onChange={(e) => setFurnished(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span>Fully Furnished</span>
              </label>

              <label className="flex items-center space-x-2.5 text-sm font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={parking}
                  onChange={(e) => setParking(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span>Dedicated Parking Space</span>
              </label>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-semibold text-gray-700">Description</label>
              <textarea
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter details about amenities, neighborhood, upgrades..."
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Media Upload */}
        <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center">
            <Image className="mr-2 h-5 w-5 text-primary-500" />
            Media Gallery
          </h3>

          <div className="space-y-4">
            <label className="flex h-36 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-250 bg-slate-50/50 hover:bg-slate-50 hover:border-primary-500 transition">
              <div className="flex flex-col items-center space-y-2 text-center">
                <Upload className="h-8 w-8 text-gray-400" />
                <span className="text-sm font-semibold text-gray-700">Drag & drop files or click to upload</span>
                <span className="text-xs text-gray-400">Supports JPG, PNG, WEBP (Max 10MB)</span>
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            {uploading && (
              <div className="flex items-center space-x-2 text-sm text-primary-600 font-semibold">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent"></div>
                <span>Uploading media files...</span>
              </div>
            )}

            {imageUrls.length > 0 && (
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-4 pt-4">
                {imageUrls.map((url, idx) => (
                  <div key={idx} className="group relative aspect-video rounded-xl overflow-hidden border border-gray-150">
                    <img src={url} alt="Uploaded" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx, mediaList[idx]?.id)}
                      className="absolute right-2 top-2 rounded-full bg-red-600 p-1 text-white opacity-0 group-hover:opacity-100 transition shadow-md"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    {idx === 0 ? (
                      <span className="absolute bottom-2 left-2 rounded-lg bg-primary-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                        Cover
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        className="absolute bottom-2 left-2 rounded-lg bg-white/90 backdrop-blur border border-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-700 opacity-0 group-hover:opacity-100 transition shadow-sm hover:bg-white"
                      >
                        Set Cover
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Legal Document */}
        <div className="rounded-2xl border border-gray-150 bg-white p-6 shadow-sm space-y-6">
          <h3 className="font-bold text-gray-900 border-b border-gray-50 pb-3 flex items-center">
            <FileText className="mr-2 h-5 w-5 text-primary-500" />
            Legal Document verification (Optional)
          </h3>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700">Document Text</label>
              <p className="text-xs text-gray-400 mb-1 leading-relaxed">
                Paste the text representation of your property deed, registrar certificate, or lease agreement. This text will be scanned by our AI document analysis pipeline for verification highlights.
              </p>
              <textarea
                rows="6"
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value)}
                placeholder="Paste deed terms, boundary descriptions, covenants, or lease rules..."
                className="w-full rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500 resize-none font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-primary-600 px-8 py-3.5 font-bold text-white shadow-lg shadow-primary-200 hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {loading ? 'Creating Listing...' : 'Submit Listing & Request Verification'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProperty;
