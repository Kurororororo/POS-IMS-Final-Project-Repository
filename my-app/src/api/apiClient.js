// QuickBite API Client - Connects to ASP.NET Core Web API (Identity & JWT)

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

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

  getToken() {
    return this.token || localStorage.getItem('qb_token');
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    const activeToken = this.getToken();
    if (activeToken) {
      headers['Authorization'] = `Bearer ${activeToken}`;
    }
    return headers;
  }

  async request(endpoint, options = {}, mockFallback = null) {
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
      if (import.meta.env.DEV && mockFallback) {
        console.info(`[QuickBite API] Backend at ${API_BASE_URL} not reached (${err.message}). Using fallback.`);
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
