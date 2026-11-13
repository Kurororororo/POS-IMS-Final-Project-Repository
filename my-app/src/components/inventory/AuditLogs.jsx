import '../../styles/quickbite.css';

export default function AuditLogs({ logs = [] }) {
  return (
    <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff', width: '100%' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 14px',
        borderBottom: '1.5px solid #000000'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📋</span>
          <span style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}>
            RECENT INVENTORY AUDIT LOGS
          </span>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>
          REAL-TIME AUDIT STREAM · SYNCD
        </span>
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000000', fontSize: '10px', textTransform: 'uppercase', color: '#475569' }}>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>TIME (GMT+8)</th>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>EVENT TYPE</th>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>SET MEAL SKU</th>
            <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'center' }}>ADJUSTMENT</th>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>OPERATOR / REF</th>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>REASON / BATCH MEMO</th>
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '11px', fontWeight: '700' }}>
                NO AUDIT LOGS RECORDED YET · INVENTORY MOVEMENTS WILL APPEAR HERE
              </td>
            </tr>
          ) : (
            logs.map((log) => {
            const isStockIn = log.eventType === 'STOCK_IN';
            return (
              <tr key={log.id} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '11.5px' }}>
                <td style={{ padding: '9px 14px', fontFamily: 'var(--qb-mono)', fontWeight: '800' }}>
                  {log.time}
                </td>
                <td style={{ padding: '9px 14px' }}>
                  <span style={{
                    border: '1px solid #000000',
                    backgroundColor: isStockIn ? '#000000' : '#ffffff',
                    color: isStockIn ? '#ffffff' : '#000000',
                    fontSize: '9px',
                    fontWeight: '800',
                    padding: '2px 6px',
                    textTransform: 'uppercase'
                  }}>
                    {log.eventType}
                  </span>
                </td>
                <td style={{ padding: '9px 14px', fontWeight: '800' }}>
                  {log.skuName}
                </td>
                <td style={{
                  padding: '9px 14px',
                  textAlign: 'center',
                  fontFamily: 'var(--qb-mono)',
                  fontSize: '13px',
                  fontWeight: '900',
                  color: isStockIn ? '#16a34a' : '#dc2626'
                }}>
                  {log.adjustment}
                </td>
                <td style={{ padding: '9px 14px', color: '#334155', fontWeight: '700' }}>
                  {log.operatorName || log.operator || 'Manager'}
                </td>
                <td style={{ padding: '9px 14px', color: '#64748b' }}>
                  {log.memo}
                </td>
              </tr>
            );
          }))}
        </tbody>
      </table>
    </div>
  );
}
