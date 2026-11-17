import '../../styles/quickbite.css';

export default function StockMatrix({
  items = [],
  onStockInClick = () => {},
  onLogWasteClick = () => {}
}) {
  return (
    <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff', width: '100%' }}>
      {/* Table Header Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 14px',
        borderBottom: '1.5px solid #000000'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: '800' }}>
            Stock Matrix
          </span>
          <span style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: '700',
            padding: '2px 6px',
            letterSpacing: '0.2px'
          }}>
            Live
          </span>
        </div>
        <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748b' }}>
          Sorted by SKU priority
        </span>
      </div>

      {/* Matrix Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000000', fontSize: '11px', color: '#475569' }}>
            <th style={{ padding: '8px 14px', fontWeight: '700' }}>Item Name</th>
            <th style={{ padding: '8px 14px', fontWeight: '700', textAlign: 'center' }}>Current Stock</th>
            <th style={{ padding: '8px 14px', fontWeight: '700', textAlign: 'center' }}>Reorder Par</th>
            <th style={{ padding: '8px 14px', fontWeight: '700', textAlign: 'center' }}>Status</th>
            <th style={{ padding: '8px 14px', fontWeight: '700', textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isLow = item.status === 'LOW WARNING' || item.status === 'LOW STOCK';
            const isCritical = item.status === 'CRITICAL LOW';

            return (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '12px' }}>
                {/* SKU & Meal Name */}
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      border: '1px solid #000000',
                      backgroundColor: '#000000',
                      color: '#ffffff',
                      fontSize: '10px',
                      fontWeight: '700',
                      padding: '2px 4px',
                      letterSpacing: '0.2px'
                    }}>
                      {item.sku || `${(item.category || 'Item').toUpperCase()} #${item.id}`}
                    </span>
                    <strong style={{ fontSize: '12px' }}>{item.name}</strong>
                  </div>
                </td>

                {/* Current Stock */}
                <td style={{
                  padding: '10px 14px',
                  textAlign: 'center',
                  fontSize: '18px',
                  fontWeight: '900',
                  fontFamily: 'var(--qb-mono)',
                  color: isCritical ? '#dc2626' : (isLow ? '#d97706' : '#000000')
                }}>
                  {String(item.currentStock).padStart(2, '0')}
                </td>

                {/* Reorder Par */}
                <td style={{
                  padding: '10px 14px',
                  textAlign: 'center',
                  fontSize: '13px',
                  fontWeight: '700',
                  fontFamily: 'var(--qb-mono)',
                  color: '#64748b'
                }}>
                  {item.reorderPar}
                </td>

                {/* Status Badge */}
                <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '3px 7px',
                    border: '1px solid',
                    borderColor: isCritical ? '#dc2626' : (isLow ? '#d97706' : '#000000'),
                    color: isCritical ? '#dc2626' : (isLow ? '#d97706' : '#000000')
                  }}>
                    {item.status}
                  </span>
                </td>

                {/* Quick Actions */}
                <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => onStockInClick(item)}
                      style={{
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        border: 'none',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      + Stock In
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogWasteClick(item)}
                      style={{
                        backgroundColor: '#ffffff',
                        color: '#000000',
                        border: '1px solid #000000',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      Log Waste
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
