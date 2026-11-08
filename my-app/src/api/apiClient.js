// QuickBite API Client - Connects to ASP.NET Core Web API / Supabase PostgreSQL

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'; // Defaults to true until backend is active

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('qb_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('qb_token', token);
    } else {
      localStorage.removeItem('qb_token');
    }
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async request(endpoint, options = {}, mockFallback = null) {
    if (USE_MOCK && mockFallback) {
      // Simulate realistic API latency
      await new Promise(res => setTimeout(res, 120));
      return typeof mockFallback === 'function' ? mockFallback() : mockFallback;
    }

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...this.getHeaders(),
          ...(options.headers || {})
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      if (mockFallback) {
        console.warn(`[QuickBite API] Backend request failed (${err.message}). Falling back to mock data.`);
        return typeof mockFallback === 'function' ? mockFallback() : mockFallback;
      }
      throw err;
    }
  }

  get(endpoint, mockFallback = null) {
    return this.request(endpoint, { method: 'GET' }, mockFallback);
  }

  post(endpoint, body, mockFallback = null) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    }, mockFallback);
  }

  put(endpoint, body, mockFallback = null) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    }, mockFallback);
  }

  delete(endpoint, mockFallback = null) {
    return this.request(endpoint, { method: 'DELETE' }, mockFallback);
  }
}

export const apiClient = new ApiClient();
