// QuickBite Unified API Service
// Connects to ASP.NET Core Web API & Supabase PostgreSQL

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'qb_token';
const USER_KEY = 'qb_user';

class ApiService {
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  setSession(token, user) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  }

  getCurrentUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.dispatchEvent(new Event('qb-auth-logout'));
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers || {})
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);

      if (response.status === 401) {
        this.logout();
        throw new Error('Unauthorized: Session expired or invalid token. Please log in again.');
      }

      const contentType = response.headers.get('content-type') || '';
      let data = null;
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = text ? { message: text } : null;
      }

      if (!response.ok) {
        const errorMsg = data?.message || data?.error || `HTTP ${response.status}: ${response.statusText}`;
        const err = new Error(errorMsg);
        err.status = response.status;
        err.data = data;
        throw err;
      }

      return data;
    } catch (err) {
      if (err.status) throw err;
      // Network or connection error
      throw new Error(`Unable to reach QuickBite API at ${API_BASE_URL}. Check if backend is running. (${err.message})`, { cause: err });
    }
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
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    if (res && res.token) {
      this.setSession(res.token, res.user || { role: res.role });
    }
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
