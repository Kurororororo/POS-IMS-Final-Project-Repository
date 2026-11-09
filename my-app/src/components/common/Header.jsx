import '../../styles/quickbite.css';

export default function Header({
  terminalName = '',
  terminalMode = '',
  manager = null,
  cashier = null,
  showCashier = true,
  showSwitchUser = false,
  onSwitchUser = () => {}
}) {
  const hasUserMeta = manager || (showCashier && cashier) || showSwitchUser;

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
      </div>

      {hasUserMeta && (
        <div className="qb-user-meta">
          {manager && (
            <div className="qb-user-shift">
              <div className="qb-user-name">
                {manager.name} [{manager.role}]
              </div>
              <div className="qb-shift-timer">Shift: {manager.shift || '05:42:19'}</div>
            </div>
          )}

          {showCashier && cashier && (
            <div className="qb-user-shift">
              <div className="qb-user-name">
                {cashier.name} [{cashier.role}]
              </div>
              <div className="qb-shift-timer">Shift: {cashier.shift || '02:14:08'}</div>
            </div>
          )}

          {showSwitchUser && (
            <button 
              type="button"
              className="qb-btn-switch" 
              onClick={onSwitchUser}
              title="Switch terminal operator or supervisor"
            >
              SWITCH USER
            </button>
          )}
        </div>
      )}
    </header>
  );
}
