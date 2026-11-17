import { useState, useEffect } from 'react';
import {
  LoginScreen,
  POSTerminal,
  StockControl,
  ReportsDashboard
} from './components';
import { authService } from './api/authService';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('LOGIN'); // 'LOGIN' | 'POS' | 'INVENTORY' | 'REPORTS'

  const isManager = (currentUser?.role || '').toLowerCase().includes('manage') || (currentUser?.role || '').toLowerCase().includes('mgr');

  useEffect(() => {
    let isMounted = true;

    // Determine login state on initial load by querying GET /api/auth/me using HttpOnly cookie
    const checkSession = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (isMounted && user) {
          handleLoginSuccess(user);
        }
      } catch {
        // Not logged in or expired session - remain on LOGIN
      }
    };

    checkSession();

    const handleAuthExpired = () => {
      setCurrentUser(null);
      setCurrentView('LOGIN');
    };
    window.addEventListener('qb-auth-logout', handleAuthExpired);
    return () => {
      isMounted = false;
      window.removeEventListener('qb-auth-logout', handleAuthExpired);
    };
  }, []);

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    const roleLower = (user.role || '').toLowerCase();

    // Roles: Manager and Cashier ONLY
    // Cashier: POS only
    // Manager: Starts in Inventory & Menu management (with full access to POS & Reports)
    if (roleLower.includes('cashier') || roleLower.includes('op')) {
      setCurrentView('POS');
    } else {
      setCurrentView('INVENTORY');
    }
  };

  const handleSwitchUser = async () => {
    await authService.logout();
    setCurrentUser(null);
    setCurrentView('LOGIN');
  };

  const handleNavigate = (view) => {
    if (!isManager && view !== 'POS') {
      alert('Access Denied: Cashier accounts are restricted to POS Terminal only.');
      return;
    }
    setCurrentView(view);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff' }}>
      {currentView === 'LOGIN' && (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}

      {currentView === 'POS' && (
        <POSTerminal
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          currentView={currentView}
          onNavigate={handleNavigate}
          isManager={isManager}
        />
      )}

      {currentView === 'INVENTORY' && isManager && (
        <StockControl
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          currentView={currentView}
          onNavigate={handleNavigate}
          isManager={isManager}
        />
      )}

      {currentView === 'REPORTS' && isManager && (
        <ReportsDashboard
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          currentView={currentView}
          onNavigate={handleNavigate}
          isManager={isManager}
        />
      )}
    </div>
  );
}
