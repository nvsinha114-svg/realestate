// Centralized API Service Layer

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

const handleResponse = async (response) => {
  if (response.status === 401 || response.status === 403) {
    const text = await response.text();
    let message = 'Authentication required: Please sign in to access AI tools and feature workspace.';
    try {
      const parsed = JSON.parse(text);
      if (parsed.message || parsed.error) {
        message = parsed.message || parsed.error;
      }
    } catch (e) {
      if (text && text.trim() && !text.includes('<!DOCTYPE')) {
        message = text;
      }
    }
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  if (!response.ok) {
    const text = await response.text();
    let errorMsg = `Server error (${response.status})`;
    try {
      const parsed = JSON.parse(text);
      errorMsg = parsed.message || parsed.error || errorMsg;
    } catch (e) {
      if (text && text.trim() && !text.includes('<!DOCTYPE')) {
        errorMsg = text;
      }
    }
    const err = new Error(errorMsg);
    err.status = response.status;
    throw err;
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

const extractListings = (data) => {
  if (Array.isArray(data)) return data;
  if (!data) return [];
  const raw = data.listings || [];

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
    const items = data.listings || [];
    return items[0] || null;
  },

  getAll: async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.searchTerm) {
      params.append('searchTerm', filters.searchTerm);
    }

    if (filters.furnished !== undefined && filters.furnished !== null && filters.furnished !== '') {
      params.append('furnished', filters.furnished);
    }

    if (filters.parking !== undefined && filters.parking !== null && filters.parking !== '') {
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

    if (filters.startIndex !== undefined && filters.startIndex !== null) {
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
  },

  verify: async (id, verificationData) => {
    const response = await fetch(`${API_BASE_URL}/api/listings/verify/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(verificationData),
    });
    return handleResponse(response);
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
  // POST /api/ai/generate-description -> AiDescriptionRequestDto: { listingId }
  generateDescription: async (data) => {
    const payload = typeof data === 'object' && data.listingId ? { listingId: Number(data.listingId) } : data;
    const response = await fetch(`${API_BASE_URL}/api/ai/generate-description`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });

    return handleResponse(response);
  },

  // POST /api/ai/analyze-document -> AiDocumentAnalysisRequestDto: { documentText, documentType }
  analyzeDocument: async (data) => {
    const response = await fetch(`${API_BASE_URL}/api/ai/analyze-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        documentText: data.documentText || '',
        documentType: data.documentType || 'Deed Certificate',
      }),
    });

    return handleResponse(response);
  },

  // POST /api/ai/analyze-investment -> AiInvestmentAnalysisRequestDto: { listingId, estimatedMonthlyRent, squareFootage, annualOperatingExpenses }
  analyzeInvestment: async (data) => {
    const payload = {
      listingId: Number(data.listingId),
      estimatedMonthlyRent: parseFloat(data.estimatedMonthlyRent || 0),
      squareFootage: parseFloat(data.squareFootage || 0),
      annualOperatingExpenses: parseFloat(data.annualOperatingExpenses || 0),
    };

    const response = await fetch(`${API_BASE_URL}/api/ai/analyze-investment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });

    return handleResponse(response);
  },

  // POST /api/ai/compare-properties -> AiPropertyComparisonRequestDto: { listingIds: [id1, id2] }
  compareProperties: async (id1OrData, id2Optional) => {
    let ids = [];
    if (Array.isArray(id1OrData)) {
      ids = id1OrData.map(Number);
    } else if (typeof id1OrData === 'object' && id1OrData.listingIds) {
      ids = id1OrData.listingIds.map(Number);
    } else {
      ids = [Number(id1OrData), Number(id2Optional)].filter(Boolean);
    }

    const response = await fetch(`${API_BASE_URL}/api/ai/compare-properties`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ listingIds: ids }),
    });

    return handleResponse(response);
  },

  // Alias for backward compatibility
  compareListings: async (id1, id2) => {
    return aiApi.compareProperties(id1, id2);
  },

  // POST /api/ai/chat -> AiChatRequestDto: { message, contextListingIds }
  chat: async (data) => {
    const userMessage = typeof data === 'string' ? data : (data.message || data.prompt || '');
    const contextIds = (data && data.contextListingIds) ? data.contextListingIds.map(Number) : [];

    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        message: userMessage,
        contextListingIds: contextIds,
      }),
    });

    return handleResponse(response);
  }
};