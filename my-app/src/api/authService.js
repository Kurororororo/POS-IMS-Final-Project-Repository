// Authentication & Authorization Service
// Connects to ASP.NET Core Identity & JWT Web API endpoints (/api/auth/*)
// HttpOnly cookie manages session security - no tokens stored in LocalStorage
import { apiService } from './apiService';

export const authService = {
  async signIn({ emailOrUsername, password, rememberWorkstation = false }) {
    const res = await apiService.login(emailOrUsername, password, rememberWorkstation);
    const userRole = res.role || res.user?.role || 'Cashier';
    const normalizedRole = userRole.toLowerCase().includes('manage') || userRole.toLowerCase().includes('mgr')
      ? 'Manager'
      : 'Cashier';

    const user = {
      id: res.user?.id || 'usr-1',
      name: res.user?.name || (normalizedRole === 'Manager' ? 'Store Manager' : 'Cashier Operator'),
      role: normalizedRole,
      email: res.user?.email || emailOrUsername,
      empId: res.user?.empId || (normalizedRole === 'Manager' ? 'MGR-001' : 'CSH-001'),
      terminalLocation: res.user?.terminalLocation || (normalizedRole === 'Manager' ? 'Store #842 - Managerial Station' : 'Store #842 - Front Register')
    };

    return {
      success: true,
      user
    };
  },

  async getCurrentUser() {
    try {
      const res = await apiService.getCurrentUser();
      if (!res) return null;

      const userRole = res.role || 'Cashier';
      const normalizedRole = userRole.toLowerCase().includes('manage') || userRole.toLowerCase().includes('mgr')
        ? 'Manager'
        : 'Cashier';

      return {
        id: res.id,
        name: res.name || (normalizedRole === 'Manager' ? 'Store Manager' : 'Cashier Operator'),
        role: normalizedRole,
        email: res.email || '',
        empId: res.empId || (normalizedRole === 'Manager' ? 'MGR-001' : 'CSH-001'),
        terminalLocation: res.terminalLocation || (normalizedRole === 'Manager' ? 'Store #842 - Managerial Station' : 'Store #842 - Front Register')
      };
    } catch {
      return null;
    }
  },

  async logout() {
    await apiService.logout();
  }
};
