import '../../styles/quickbite.css';

export default function ReconciliationNotice({
  batchId = "#842-20250514",
  matchedAmount = 3420.00,
  note = "Physical cash drawer reconciled against terminal journal by Sarah M. [Manager] at 21:00. Zero discrepancy recorded."
}) {
  return (
    <div style={{
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '14px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px'
    }}>
      {/* Icon & Message */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          backgroundColor: '#2563eb',
          color: '#ffffff',
          width: '32px',
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          fontWeight: '900'
        }}>
          🛡
        </div>

        <div>
          <div style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            SHIFT CASH RECONCILIATION NOTICE
          </div>
          <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
            {note}
          </div>
        </div>
      </div>

      {/* Batch & Matched Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ fontSize: '11px', fontWeight: '800', fontFamily: 'var(--qb-mono)' }}>
          BATCH ID: {batchId}
        </div>

        <div style={{
          backgroundColor: '#2563eb',
          color: '#ffffff',
          fontSize: '11px',
          fontWeight: '900',
          padding: '6px 12px',
          letterSpacing: '0.5px',
          fontFamily: 'var(--qb-mono)'
        }}>
          MATCHED: ₱{matchedAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
        </div>
      </div>
    </div>
  );
}
