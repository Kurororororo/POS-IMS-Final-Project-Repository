// QuickBite Unified API Service
// Connects to ASP.NET Core Web API & Supabase PostgreSQL
// Security: Uses HttpOnly cookies for session management (no tokens in LocalStorage)

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '/api';

class ApiService {
  async getCurrentUser() {
    return await this.request('/auth/me', { method: 'GET' });
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } catch {
      // Ignore network errors during logout
    } finally {
      window.dispatchEvent(new Event('qb-auth-logout'));
    }
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers || {})
    };

    // credentials: 'include' ensures HttpOnly session cookies are automatically sent.
    // When proxied via vercel.json, this cookie is 1st-party/same-site (no Bearer fallback needed).
    const config = {
      ...options,
      credentials: 'include',
      headers
    };

    let response;
    try {
      response = await fetch(url, config);
    } catch (networkErr) {
      // Truly no response received (Render free tier waking up, offline, or CORS error)
      const err = new Error('Connection to API failed. The server may be waking up or offline. Please try again.');
      err.isNetworkError = true;
      throw err;
    }

    const contentType = response.headers.get('content-type') || '';
    let data = null;
    try {
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text ? { message: text } : null;
      }
    } catch {
      data = null;
    }

    if (!response.ok) {
      // Only broadcast logout if 401 happens on an authenticated session
      // (exclude /auth/login and initial /auth/me verification to avoid premature redirects)
      if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/me') {
        window.dispatchEvent(new Event('qb-auth-logout'));
      }

      const errorMessage = data?.message || data?.error || (
        response.status === 500
          ? 'Something went wrong. Please try again.'
          : `Request failed with status ${response.status}`
      );

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  // ==========================================
  // Auth Endpoints
  // ==========================================
  async login(usernameOrEmail, password, rememberWorkstation = false) {
    const payload = {
      usernameOrEmail: usernameOrEmail.trim(),
      password,
      rememberWorkstation: Boolean(rememberWorkstation)
    };

    // The backend sets the HttpOnly cookie in the Set-Cookie response header.
    // The JWT is no longer returned in the response body or stored in JS.
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    return res;
  }

  // ==========================================
  // Menu Items Endpoints
  // ==========================================
  async getMenuItems(category = '', includeInactive = false) {
    let endpoint = '/menu-items';
    const params = new URLSearchParams();
    if (category && category !== 'ALL') {
      params.append('category', category);
    }
    if (includeInactive) {
      params.append('includeInactive', 'true');
    }
    const query = params.toString();
    if (query) endpoint += `?${query}`;
    return await this.request(endpoint, { method: 'GET' });
  }

  async createMenuItem(data) {
    return await this.request('/menu-items', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateMenuItem(id, data) {
    return await this.request(`/menu-items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteMenuItem(id) {
    return await this.request(`/menu-items/${id}`, {
      method: 'DELETE'
    });
  }

  // ==========================================
  // Stock Endpoints
  // ==========================================
  async getStockMatrix() {
    return await this.request('/stock', { method: 'GET' });
  }

  async recordStockIn({ menuItemId, quantity, batchTag, notes }) {
    return await this.request('/stock/in', {
      method: 'POST',
      body: JSON.stringify({
        menuItemId: Number(menuItemId),
        quantity: Number(quantity),
        batchTag: batchTag || null,
        notes: notes || null
      })
    });
  }

  async recordWaste({ menuItemId, quantity, reasonCode, attestation, notes }) {
    return await this.request('/stock/waste', {
      method: 'POST',
      body: JSON.stringify({
        menuItemId: Number(menuItemId),
        quantity: Number(quantity),
        reasonCode: reasonCode || '',
        attestation: attestation || '',
        notes: notes || null
      })
    });
  }

  // ==========================================
  // Inventory Logs Endpoints
  // ==========================================
  async getInventoryLogs(limit = 50) {
    return await this.request(`/inventory-logs?limit=${limit}`, { method: 'GET' });
  }

  // ==========================================
  // Orders Endpoints
  // ==========================================
  async createOrder({ orderType = 'DineIn', cashTendered, items }) {
    return await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify({
        orderType,
        cashTendered: Number(cashTendered),
        items: items.map(i => ({
          menuItemId: Number(i.id ?? i.menuItemId),
          quantity: Number(i.quantity)
        }))
      })
    });
  }

  // ==========================================
  // Reports Endpoints
  // ==========================================
  async getReportsSummary(period = 'DAILY') {
    return await this.request(`/reports/summary?period=${encodeURIComponent(period)}`, { method: 'GET' });
  }
}

export const apiService = new ApiService();
