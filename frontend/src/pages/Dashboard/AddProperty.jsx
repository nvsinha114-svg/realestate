import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listingsApi, mediaApi } from '../../services/api';
import { PlusCircle, Image, FileText, AlertCircle, X, Upload, Loader2, Check } from 'lucide-react';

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
  const [mediaList, setMediaList] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Status states
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError('');
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const media = await mediaApi.upload(file);
        setImageUrls((prev) => [...prev, media.filePath]);
        setMediaList((prev) => [...prev, media]);
      }
    } catch (err) {
      setError('File upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (index, mediaId) => {
    setError('');
    try {
      if (mediaId) {
        await mediaApi.delete(mediaId);
      }
      setImageUrls((prev) => prev.filter((_, i) => i !== index));
      setMediaList((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      setImageUrls((prev) => prev.filter((_, i) => i !== index));
      setMediaList((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const setAsCover = (index) => {
    const itemUrl = imageUrls[index];
    const itemMedia = mediaList[index];

    setImageUrls((prev) => [itemUrl, ...prev.filter((_, i) => i !== index)]);
    setMediaList((prev) => [itemMedia, ...prev.filter((_, i) => i !== index)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (imageUrls.length === 0) {
      setError('Please upload at least one property image.');
      return;
    }

    setLoading(true);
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
        squareFootage: parseFloat(squareFootage) || 0.0,
      };

      const response = await listingsApi.create(payload);
      const createdListing = response.listings?.[0];

      if (createdListing) {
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
    <div className="mx-auto max-w-4xl space-y-8 animate-fadeIn">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">List New Property</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
          Add property details, upload photos, and include legal documents for AI validation.
        </p>
      </div>

      {error && (
        <div className="flex items-start space-x-2.5 rounded-2xl bg-rose-950/60 p-4 text-xs sm:text-sm text-rose-300 border border-rose-500/30 animate-shake">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Core Attributes */}
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
          <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
            <PlusCircle className="mr-2 h-5 w-5 text-cyan-400" />
            Property Specifications
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Property Title</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Modern Penthouse with Skyline View"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Property Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 100 Ocean Drive, Miami, FL"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Price ($)</label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 350000"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Square Footage (Sq Ft)</label>
              <input
                type="number"
                required
                min="0"
                value={squareFootage}
                onChange={(e) => setSquareFootage(e.target.value)}
                placeholder="e.g. 1500"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bedrooms</label>
              <input
                type="number"
                required
                min="0"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                placeholder="e.g. 3"
                className="input-dark"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bathrooms</label>
              <input
                type="number"
                required
                min="0"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                placeholder="e.g. 2"
                className="input-dark"
              />
            </div>

            <div className="flex items-center space-x-6 py-2 sm:col-span-2">
              <label className="flex items-center space-x-2 text-xs font-bold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={furnished}
                  onChange={(e) => setFurnished(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-navy-950 text-cyan-500 focus:ring-cyan-500/20"
                />
                <span>Fully Furnished</span>
              </label>

              <label className="flex items-center space-x-2 text-xs font-bold text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={parking}
                  onChange={(e) => setParking(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-700 bg-navy-950 text-cyan-500 focus:ring-cyan-500/20"
                />
                <span>Dedicated Parking Space</span>
              </label>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
              <textarea
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter details about property highlights, amenities, condition..."
                className="input-dark py-3 px-4 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Media Upload */}
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
          <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
            <Image className="mr-2 h-5 w-5 text-cyan-400" />
            Media Gallery Upload
          </h2>

          <div className="space-y-4">
            <label className="flex h-36 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-navy-900/60 hover:bg-navy-900 hover:border-cyan-400 transition">
              <div className="flex flex-col items-center space-y-2 text-center p-4">
                <Upload className="h-7 w-7 text-slate-400" />
                <span className="text-xs sm:text-sm font-semibold text-slate-200">Drag & drop photos or click to browse</span>
                <span className="text-[11px] text-slate-500">JPG, PNG, WEBP supported (Max 10MB)</span>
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
              <div className="flex items-center space-x-2 text-xs font-bold text-cyan-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Uploading media files...</span>
              </div>
            )}

            {imageUrls.length > 0 && (
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-4 pt-2">
                {imageUrls.map((url, idx) => (
                  <div key={idx} className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-700">
                    <img src={url} alt="Uploaded" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx, mediaList[idx]?.id)}
                      className="absolute right-2 top-2 rounded-full bg-rose-600 p-1 text-white opacity-0 group-hover:opacity-100 transition shadow-md"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    {idx === 0 ? (
                      <span className="absolute bottom-2 left-2 rounded-md bg-cyan-500 px-2 py-0.5 text-[9px] font-bold text-white shadow-xs">
                        Cover Photo
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        className="absolute bottom-2 left-2 rounded-md bg-navy-950/90 backdrop-blur border border-slate-700 px-2 py-0.5 text-[9px] font-bold text-slate-300 opacity-0 group-hover:opacity-100 transition hover:bg-navy-900"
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
        <div className="rounded-3xl glass-card-dark p-6 sm:p-8 shadow-soft-lg space-y-6 border border-slate-700/50">
          <h2 className="font-bold text-base text-slate-100 border-b border-slate-700/50 pb-3 flex items-center">
            <FileText className="mr-2 h-5 w-5 text-indigo-400" />
            Legal Document Text (Optional)
          </h2>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Document Representation</label>
            <p className="text-xs text-slate-500">
              Paste deed, title certificate, or contract clauses to enable AI risk analysis scanning.
            </p>
            <textarea
              rows="5"
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              placeholder="Paste contract terms, covenants, boundaries..."
              className="input-dark py-3 px-4 font-mono resize-none"
            />
          </div>
        </div>

        {/* Action Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn-cyan py-3.5 px-8 text-xs sm:text-sm font-bold shadow-glow-cyan"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting Property...
              </>
            ) : (
              <>
                Submit Listing & Request Verification
                <Check className="ml-2 h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProperty;
