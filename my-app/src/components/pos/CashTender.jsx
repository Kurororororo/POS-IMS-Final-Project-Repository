import Keypad from './Keypad';
import '../../styles/quickbite.css';

export default function CashTender({
  totalDue = 957.00,
  cashTendered = 957.00,
  onCashChange = () => {},
  onAcceptOrder = () => {},
  onPrintReceipt = () => {},
  onVoidOrder = () => {},
  isProcessing = false
}) {
  const tenderShortcuts = [
    { label: `Exact ₱${totalDue.toFixed(2)}`, value: totalDue },
    { label: '₱500', value: 500.00 },
    { label: '₱1000', value: 1000.00 },
    { label: '₱1500', value: 1500.00 },
    { label: '₱2000', value: 2000.00 }
  ];

  const changeDue = Math.max(0, cashTendered - totalDue);
  const isTenderSufficient = cashTendered >= totalDue && totalDue > 0;

  // Keypad handling
  const handleDigit = (digit) => {
    const currentStr = cashTendered === 0 ? '' : cashTendered.toString();
    const newStr = currentStr + digit;
    onCashChange(parseFloat(newStr) || 0);
  };

  const handleClear = () => {
    onCashChange(0);
  };

  const handleDecimal = () => {
    const currentStr = cashTendered.toString();
    if (!currentStr.includes('.')) {
      onCashChange(parseFloat(currentStr + '.') || 0);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      {/* Tender Shortcuts Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '12px', fontWeight: '800', letterSpacing: '0.2px' }}>
          Cash Tender Shortcuts
        </span>
        <span style={{
          backgroundColor: '#2563eb',
          color: '#ffffff',
          fontSize: '10px',
          fontWeight: '700',
          padding: '2px 6px',
          letterSpacing: '0.2px'
        }}>
          Exact Cash
        </span>
      </div>

      {/* Shortcuts Buttons Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
        {tenderShortcuts.map((sc, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onCashChange(sc.value)}
            style={{
              border: '1.5px solid #000000',
              backgroundColor: Math.abs(cashTendered - sc.value) < 0.01 ? '#2563eb' : '#ffffff',
              color: Math.abs(cashTendered - sc.value) < 0.01 ? '#ffffff' : '#000000',
              padding: '8px 4px',
              fontSize: '11px',
              fontWeight: '900',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--qb-mono)'
            }}
          >
            {sc.label}
          </button>
        ))}
      </div>

      {/* Tender & Keypad Split Area */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
        {/* Left Side: Cash Tendered & Change Due */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {/* Cash Tendered Box */}
          <div style={{ border: '1.5px solid #000000', padding: '8px 10px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>
              Cash Tendered
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: '900',
              textAlign: 'right',
              fontFamily: 'var(--qb-mono)',
              marginTop: '4px'
            }}>
              ₱{cashTendered.toFixed(2)}
            </div>
          </div>

          {/* Change Due Box */}
          <div style={{ border: '1.5px solid #000000', padding: '8px 10px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b' }}>
              Change Due:
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: '900',
              color: isTenderSufficient ? '#16a34a' : '#000000',
              textAlign: 'right',
              fontFamily: 'var(--qb-mono)',
              marginTop: '4px'
            }}>
              ₱{changeDue.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Right Side: Keypad */}
        <Keypad onDigit={handleDigit} onClear={handleClear} onDecimal={handleDecimal} />
      </div>

      {/* Main Action Button */}
      <button
        type="button"
        disabled={!isTenderSufficient || isProcessing}
        onClick={onAcceptOrder}
        style={{
          backgroundColor: !isTenderSufficient ? '#94a3b8' : '#2563eb',
          color: '#ffffff',
          border: 'none',
          padding: '14px',
          fontSize: '14px',
          fontWeight: '800',
          letterSpacing: '0.3px',
          cursor: !isTenderSufficient || isProcessing ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          width: '100%'
        }}
      >
        <span>💵</span>
        <span>{isProcessing ? 'Processing...' : 'Accept Cash & Complete Order'}</span>
      </button>

      {/* Bottom Secondary Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <button
          type="button"
          onClick={onPrintReceipt}
          style={{
            border: '1.5px solid #000000',
            backgroundColor: '#ffffff',
            padding: '10px',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>🖨</span>
          <span>Print Receipt</span>
        </button>

        <button
          type="button"
          onClick={onVoidOrder}
          style={{
            border: '1.5px solid #000000',
            backgroundColor: '#ffffff',
            padding: '10px',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <span>✕</span>
          <span>Void Order</span>
        </button>
      </div>
    </div>
  );
}
