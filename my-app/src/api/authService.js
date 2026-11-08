// Authentication & Authorization Service (ASP.NET Core Identity & JWT)
import { apiClient } from './apiClient';

export const authService = {
  async signIn({ emailOrUsername, password, rememberWorkstation }) {
    return apiClient.post('/auth/login', {
      username: emailOrUsername,
      password,
      rememberWorkstation
    }, () => {
      // Mock auth response matching cashier/manager in Figma
      const isManager = emailOrUsername?.toLowerCase().includes('mgr');
      const user = {
        id: isManager ? 'usr-mgr-01' : 'usr-cashier-01',
        name: isManager ? 'Sarah M.' : 'John D.',
        role: isManager ? 'Store Mgr' : 'Cashier / Op',
        email: emailOrUsername || 'operator@quickbite.internal',
        empId: isManager ? 'EMP-8011' : 'EMP-9402',
        terminalLocation: 'Store #842 - Metropolis Terminal 01 (Front Register)'
      };
      apiClient.setToken('mock_jwt_token_quickbite_terminal_session');
      return { success: true, user, token: 'mock_jwt_token' };
    });
  },

  async register({ fullName, employeeId, email, role, terminalLocation, password }) {
    return apiClient.post('/auth/register', {
      fullName,
      employeeId,
      email,
      role,
      terminalLocation,
      password
    }, () => ({
      success: true,
      message: 'Operator profile registered successfully',
      user: { fullName, employeeId, email, role, terminalLocation }
    }));
  },

  logout() {
    apiClient.setToken(null);
  }
};
