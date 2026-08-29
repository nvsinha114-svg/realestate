// Centralized API Service Layer

const API_BASE_URL = import.meta.env.VITE_API_URL;

const handleResponse = async (response) => {
  if (response.status === 401 || response.status === 403) {
    const text = await response.text();
    const err = new Error(text || 'Unauthorized access');
    err.status = response.status;
    throw err;
  }

  if (!response.ok) {
    const text = await response.text();
    let errorMsg = 'An error occurred';
    try {
      const parsed = JSON.parse(text);
      errorMsg = parsed.message || parsed.error || errorMsg;
    } catch (e) {
      errorMsg = text || errorMsg;
    }
    throw new Error(errorMsg);
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  return await response.text();
};

export const authApi = {
  signup: async (username, email, password) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, email, password }),
    });
    return handleResponse(response);
  },

  signin: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(response);
  },

  signout: async () => {
    const response = await fetch(`${API_BASE_URL}/api/auth/signout`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  googleAuth: async (email, username, avatar) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/googleAuth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, username, avatar }),
    });
    return handleResponse(response);
  },

  verifyRegistrationOtp: async (email, otp) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-registration-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse(response);
  },

  verifyLoginOtp: async (email, otp) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/verify-login-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse(response);
  },

  resendOtp: async (email, purpose) => {
    const response = await fetch(`${API_BASE_URL}/api/auth/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, purpose }),
    });
    return handleResponse(response);
  }
};

// Helper to extract listings from ApiResponse
// Backend returns: { success, user, listings: [...], message }
// For searchAndFilter, listings contains a nested array [[...]] — need to flatten
const extractListings = (data) => {
  if (Array.isArray(data)) return data;
  if (!data) return [];
  const raw = data.listings || [];

  // Flatten one level if nested (backend does List.of(array))
  if (raw.length === 1 && Array.isArray(raw[0])) {
    return raw[0];
  }

  return raw;
};

export const listingsApi = {
  create: async (listingData) => {
    const response = await fetch(`${API_BASE_URL}/api/listings/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(listingData),
    });
    return handleResponse(response);
  },

  update: async (id, listingData) => {
    const response = await fetch(`${API_BASE_URL}/api/listings/update/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(listingData),
    });
    return handleResponse(response);
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/listings/delete/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/listings/get/${id}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await handleResponse(response);

    // Returns ApiResponse with listings: [item]
    const items = data.listings || [];
    return items[0] || null;
  },

  getAll: async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.searchTerm) {
      params.append('searchTerm', filters.searchTerm);
    }

    if (
      filters.furnished !== undefined &&
      filters.furnished !== null &&
      filters.furnished !== ''
    ) {
      params.append('furnished', filters.furnished);
    }

    if (
      filters.parking !== undefined &&
      filters.parking !== null &&
      filters.parking !== ''
    ) {
      params.append('parking', filters.parking);
    }

    if (filters.sort) {
      params.append('sort', filters.sort);
    }

    if (filters.order) {
      params.append('order', filters.order);
    }

    if (filters.limit) {
      params.append('limit', filters.limit);
    }

    if (
      filters.startIndex !== undefined &&
      filters.startIndex !== null
    ) {
      params.append('startIndex', filters.startIndex);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/listings/get?${params.toString()}`,
      {
        method: 'GET',
        credentials: 'include',
      }
    );

    const data = await handleResponse(response);
    return extractListings(data);
  }
};

export const mediaApi = {
  upload: async (file, listingId = null) => {
    const formData = new FormData();

    formData.append('file', file);

    if (listingId) {
      formData.append('listingId', listingId);
    }

    const response = await fetch(`${API_BASE_URL}/api/media/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    return handleResponse(response);
  },

  getListingMedia: async (listingId) => {
    const response = await fetch(
      `${API_BASE_URL}/api/media/listing/${listingId}`,
      {
        method: 'GET',
        credentials: 'include',
      }
    );

    return handleResponse(response);
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/api/media/delete/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });

    return handleResponse(response);
  }
};

export const aiApi = {
  generateDescription: async (data) => {
    // data: { listingId } — service fetches listing internally
    const response = await fetch(
      `${API_BASE_URL}/api/ai/generate-description`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    return handleResponse(response);
  },

  analyzeDocument: async (data) => {
    // data: { documentText, documentType }
    const response = await fetch(
      `${API_BASE_URL}/api/ai/analyze-document`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    return handleResponse(response);
  },

  analyzeInvestment: async (data) => {
    // data: { listingId, estimatedMonthlyRent, squareFootage, annualOperatingExpenses }
    const response = await fetch(
      `${API_BASE_URL}/api/ai/analyze-investment`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    return handleResponse(response);
  },

  compareProperties: async (data) => {
    // data: { listingIds: [...] }
    const response = await fetch(
      `${API_BASE_URL}/api/ai/compare-properties`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      }
    );

    return handleResponse(response);
  },

  chat: async (data) => {
    // data: { message, contextListingIds: [...] }
    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    return handleResponse(response);
  }
};