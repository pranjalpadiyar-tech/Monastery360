import { useAuthStore } from '../store/useAuthStore';

const API_BASE = '/api';

async function fetchWithAuth(url, options = {}) {
  const token = useAuthStore.getState().token;
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Monasteries
  getMonasteries: (params = {}) => {
    const query = new URLSearchParams();
    if (params.sect) query.append('sect', params.sect);
    if (params.district) query.append('district', params.district);
    if (params.search) query.append('search', params.search);
    const qs = query.toString();
    return fetchWithAuth(`/monasteries${qs ? `?${qs}` : ''}`);
  },

  getMonasteryBySlug: (slug) => {
    return fetchWithAuth(`/monasteries/${slug}`);
  },

  getMonasteryTours: (idOrSlug) => {
    return fetchWithAuth(`/monasteries/${idOrSlug}/tours`);
  },

  createMonastery: (data) => {
    return fetchWithAuth('/monasteries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateMonastery: (id, data) => {
    return fetchWithAuth(`/monasteries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteMonastery: (id) => {
    return fetchWithAuth(`/monasteries/${id}`, {
      method: 'DELETE',
    });
  },

  // Archive
  getArchiveItems: (params = {}) => {
    const query = new URLSearchParams();
    if (params.monasteryId) query.append('monasteryId', params.monasteryId);
    if (params.category) query.append('category', params.category);
    const qs = query.toString();
    return fetchWithAuth(`/archive${qs ? `?${qs}` : ''}`);
  },

  uploadArchiveItem: (formDataOrJson) => {
    const isFormData = formDataOrJson instanceof FormData;
    return fetchWithAuth('/archive', {
      method: 'POST',
      headers: isFormData ? {} : { 'Content-Type': 'application/json' },
      body: isFormData ? formDataOrJson : JSON.stringify(formDataOrJson),
    });
  },

  // Festivals
  getFestivals: (monasteryId) => {
    const qs = monasteryId ? `?monasteryId=${monasteryId}` : '';
    return fetchWithAuth(`/festivals${qs}`);
  },

  // AI Chat (with multi-turn history & live internet search)
  sendChatQuery: (question, monastery_slug, history = []) => {
    return fetchWithAuth('/chat', {
      method: 'POST',
      body: JSON.stringify({ question, monastery_slug, history }),
    });
  },

  // User Feedback
  getFeedbacks: (monasterySlug) => {
    const qs = monasterySlug ? `?monasterySlug=${monasterySlug}` : '';
    return fetchWithAuth(`/feedback${qs}`);
  },

  submitFeedback: (feedbackData) => {
    return fetchWithAuth('/feedback', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  },

  // Community Integration & Local Services
  getCommunityAll: () => {
    return fetchWithAuth('/community/all');
  },

  getCommunityHomestays: (monasterySlug) => {
    const qs = monasterySlug ? `?monasterySlug=${monasterySlug}` : '';
    return fetchWithAuth(`/community/homestays${qs}`);
  },

  getCommunityGuides: (region) => {
    const qs = region ? `?region=${encodeURIComponent(region)}` : '';
    return fetchWithAuth(`/community/guides${qs}`);
  },

  getCommunityArtisans: () => {
    return fetchWithAuth('/community/artisans');
  },

  getCommunityTransport: () => {
    return fetchWithAuth('/community/transport');
  },

  submitCommunityInquiry: (inquiryData) => {
    return fetchWithAuth('/community/inquire', {
      method: 'POST',
      body: JSON.stringify(inquiryData),
    });
  },

  // Open APIs & Free Datasets
  getLiveWeather: (location = 'gangtok') => {
    return fetchWithAuth(`/openapi/weather/live?location=${encodeURIComponent(location)}`);
  },

  getAllDistrictsWeather: () => {
    return fetchWithAuth('/openapi/weather/all-districts');
  },

  getMonasteryWeather: (slug) => {
    return fetchWithAuth(`/openapi/weather/monastery?slug=${encodeURIComponent(slug)}`);
  },

  getPilgrimageCircuits: () => {
    return fetchWithAuth('/openapi/circuits');
  },

  searchWikimediaCommons: (query = 'Sikkim monastery', limit = 12) => {
    return fetchWithAuth(`/openapi/wikimedia?query=${encodeURIComponent(query)}&limit=${limit}`);
  },

  getGlossary: () => {
    return fetchWithAuth('/openapi/glossary');
  },

  getAsiMonuments: () => {
    return fetchWithAuth('/openapi/asi-monuments');
  },

  getElevationProfiles: () => {
    return fetchWithAuth('/openapi/elevation-profiles');
  },

  exportDataset: () => {
    window.open(`${API_BASE}/openapi/export-dataset`, '_blank');
  },

  exportCsvDataset: () => {
    window.open(`${API_BASE}/openapi/export-csv`, '_blank');
  },

  // Scikit-Learn & Kaggle Datasets
  getDatasetsCatalog: () => {
    return fetchWithAuth('/openapi/datasets/catalog');
  },

  getKaggleTourism: () => {
    return fetchWithAuth('/openapi/kaggle/tourism');
  },

  getKaggleClimate: () => {
    return fetchWithAuth('/openapi/kaggle/climate');
  },

  getKaggleSentiment: () => {
    return fetchWithAuth('/openapi/kaggle/sentiment');
  },

  getSklearnClusters: () => {
    return fetchWithAuth('/openapi/sklearn/clusters');
  },

  exportKaggleTourismCsv: () => {
    window.open(`${API_BASE}/openapi/kaggle/tourism/csv`, '_blank');
  },

  exportKaggleClimateCsv: () => {
    window.open(`${API_BASE}/openapi/kaggle/climate/csv`, '_blank');
  },

  exportKaggleSentimentCsv: () => {
    window.open(`${API_BASE}/openapi/kaggle/sentiment/csv`, '_blank');
  }
};
