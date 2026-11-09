// Authentication & Authorization Service
// Connects to ASP.NET Core Identity & JWT Web API endpoints (/api/auth/login, /api/auth/register)
import { apiClient } from './apiClient';

const REGISTERED_USERS_KEY = 'quickbite_registered_operators_v1';

function getStoredUsers() {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredUser(user) {
  try {
    const users = getStoredUsers();
    users.push(user);
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
  } catch {
    // In-memory fallback
  }
}

export const authService = {
  async signIn({ emailOrUsername, password, rememberWorkstation = true }) {
    const payload = {
      usernameOrEmail: emailOrUsername,
      password,
      rememberWorkstation: Boolean(rememberWorkstation)
    };

    const response = await apiClient.post('/auth/login', payload, () => {
      // Fallback when backend is not actively running
      const lower = (emailOrUsername || '').toLowerCase().trim();

      const stored = getStoredUsers().find(
        u => u.email?.toLowerCase() === lower || u.employeeId?.toLowerCase() === lower
      );
      if (stored) {
        return { success: true, user: stored, token: `mock_jwt_${stored.employeeId}` };
      }

      let role = 'CASHIER / OP';
      let name = 'Cashier Operator';
      let empId = 'EMP-9402';
      let terminalLocation = 'Store #842 - Metropolis Terminal 01 (Front Register)';

      if (lower.includes('suppl') || lower.includes('stock') || lower.includes('inv')) {
        role = 'SUPPLIER STAFF';
        name = 'Supplier Staff';
        empId = 'EMP-5520';
        terminalLocation = 'Store #842 - Inventory & Supplier Bay';
      } else if (lower.includes('mgr') || lower.includes('manage')) {
        role = 'STORE MGR';
        name = 'Store Manager';
        empId = 'EMP-8011';
        terminalLocation = 'Store #842 - Managerial Station';
      }

      const user = {
        id: `usr-${empId.toLowerCase()}`,
        name,
        role,
        email: emailOrUsername || `${role.toLowerCase().replace(/[^a-z]/g, '')}@quickbite.internal`,
        empId,
        terminalLocation
      };

      return { success: true, user, token: `mock_jwt_${empId}` };
    });

    if (response && response.token) {
      apiClient.setToken(response.token);
    }

    return response;
  },

  async register({ fullName, employeeId, email, role, terminalLocation, password }) {
    const payload = {
      fullName,
      employeeId,
      email,
      role: role || 'CASHIER / OP',
      terminalLocation: terminalLocation || 'Store #842 - Metropolis Terminal 01 (Front Register)',
      password
    };

    return await apiClient.post('/auth/register', payload, () => {
      // Fallback when backend is offline
      const newUser = {
        id: `usr-${employeeId.toLowerCase()}`,
        name: fullName || 'Staff Operator',
        role: role || 'CASHIER / OP',
        email,
        employeeId,
        empId: employeeId,
        terminalLocation: payload.terminalLocation
      };
      saveStoredUser(newUser);

      return {
        success: true,
        message: `Operator profile (${newUser.role}) registered successfully!`,
        user: newUser
      };
    });
  },

  async getCurrentUser() {
    return await apiClient.get('/auth/me');
  },

  logout() {
    apiClient.setToken(null);
  }
};
