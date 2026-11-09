import { useState } from 'react';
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

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    const roleLower = (user.role || '').toLowerCase();

    // Strict role-based isolation:
    // Cashier -> only POS Terminal
    // Supplier Staff -> only Stock Matrix
    // Store Manager -> only Sales Performance Report
    if (roleLower.includes('cashier') || roleLower.includes('op')) {
      setCurrentView('POS');
    } else if (roleLower.includes('suppl') || roleLower.includes('stock') || roleLower.includes('inv')) {
      setCurrentView('INVENTORY');
    } else if (roleLower.includes('mgr') || roleLower.includes('manage')) {
      setCurrentView('REPORTS');
    } else {
      setCurrentView('POS');
    }
  };

  const handleSwitchUser = () => {
    authService.logout();
    setCurrentUser(null);
    setCurrentView('LOGIN');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#ffffff' }}>
      {/* Dedicated View Rendered Strictly by Operator Role - No cross-module buttons */}
      {currentView === 'LOGIN' && (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}

      {currentView === 'POS' && (
        <POSTerminal
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          onOrderCompleted={() => {}}
        />
      )}

      {currentView === 'INVENTORY' && (
        <StockControl
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
        />
      )}

      {currentView === 'REPORTS' && (
        <ReportsDashboard
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
        />
      )}
    </div>
  );
}
