import '../../styles/quickbite.css';

export default function Header({
  terminalName = 'REGISTER 04',
  terminalMode = 'TERMINAL MODE // CASH ONLY CHECKOUT',
  manager = { name: 'Sarah M.', role: 'Manager', shift: '05:42:19' },
  cashier = { name: 'John D.', role: 'Cashier', shift: '02:14:08' },
  showCashier = true,
  onSwitchUser = () => {}
}) {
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

      <div className="qb-user-meta">
        {manager && (
          <div className="qb-user-shift">
            <div className="qb-user-name">
              SM · {manager.name} [{manager.role}]
            </div>
            <div className="qb-shift-timer">Shift: {manager.shift}</div>
          </div>
        )}

        {showCashier && cashier && (
          <div className="qb-user-shift">
            <div className="qb-user-name">
              JD · {cashier.name} [{cashier.role}]
            </div>
            <div className="qb-shift-timer">Shift: {cashier.shift}</div>
          </div>
        )}

        <button 
          type="button"
          className="qb-btn-switch" 
          onClick={onSwitchUser}
          title="Switch terminal operator or supervisor"
        >
          SWITCH USER
        </button>
      </div>
    </header>
  );
}
