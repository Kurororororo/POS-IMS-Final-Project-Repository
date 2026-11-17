import { useState } from 'react';
import SwitchUserModal from './SwitchUserModal';
import '../../styles/quickbite.css';

export default function Header({
  terminalName = '',
  terminalMode = '',
  manager = null,
  cashier = null,
  showCashier = true,
  showSwitchUser = false,
  onSwitchUser = () => {},
  currentView = '',
  onNavigate = null,
  isManager = false
}) {
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);
  const hasUserMeta = manager || (showCashier && cashier) || showSwitchUser;

  const handleOpenSwitchModal = () => {
    setIsSwitchModalOpen(true);
  };

  const handleCloseSwitchModal = () => {
    setIsSwitchModalOpen(false);
  };

  const handleConfirmSwitch = () => {
    setIsSwitchModalOpen(false);
    onSwitchUser();
  };

  return (
    <header className="qb-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div className="qb-logo-group">
          <span className="qb-logo-badge">QB</span>
          <span className="qb-brand-title">QUICKBITE</span>
        </div>

        {terminalName && (
          <div className="qb-terminal-tag">
            <span className="qb-terminal-badge">{terminalName}</span>
            <span>{terminalMode}</span>
          </div>
        )}

        {/* Manager Navigation Bar */}
        {isManager && onNavigate && (
          <nav style={{ display: 'flex', marginLeft: '12px', border: '1.5px solid #000000' }}>
            <button
              type="button"
              onClick={() => onNavigate('POS')}
              style={{
                backgroundColor: currentView === 'POS' ? '#2563eb' : '#ffffff',
                color: currentView === 'POS' ? '#ffffff' : '#000000',
                border: 'none',
                borderRight: '1.5px solid #000000',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                letterSpacing: '0.2px'
              }}
            >
              POS Terminal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('INVENTORY')}
              style={{
                backgroundColor: currentView === 'INVENTORY' ? '#2563eb' : '#ffffff',
                color: currentView === 'INVENTORY' ? '#ffffff' : '#000000',
                border: 'none',
                borderRight: '1.5px solid #000000',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                letterSpacing: '0.2px'
              }}
            >
              Inventory &amp; Menu
            </button>
            <button
              type="button"
              onClick={() => onNavigate('REPORTS')}
              style={{
                backgroundColor: currentView === 'REPORTS' ? '#2563eb' : '#ffffff',
                color: currentView === 'REPORTS' ? '#ffffff' : '#000000',
                border: 'none',
                padding: '6px 14px',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
                letterSpacing: '0.2px'
              }}
            >
              Reports
            </button>
          </nav>
        )}
      </div>

      {hasUserMeta && (
        <div className="qb-user-meta">
          {manager && (
            <div className="qb-user-shift">
              <div className="qb-user-name">
                {manager.name} (Manager)
              </div>
              <div className="qb-shift-timer">Shift: {manager.shift || 'Active Session'}</div>
            </div>
          )}

          {showCashier && cashier && (
            <div className="qb-user-shift">
              <div className="qb-user-name">
                {cashier.name} (Cashier)
              </div>
              <div className="qb-shift-timer">Shift: {cashier.shift || 'Active Session'}</div>
            </div>
          )}

          {showSwitchUser && (
            <button 
              type="button"
              className="qb-btn-switch" 
              onClick={handleOpenSwitchModal}
              title="Sign out or switch terminal operator"
            >
              Switch User
            </button>
          )}
        </div>
      )}

      {showSwitchUser && (
        <SwitchUserModal
          isOpen={isSwitchModalOpen}
          onConfirm={handleConfirmSwitch}
          onCancel={handleCloseSwitchModal}
        />
      )}
    </header>
  );
}
