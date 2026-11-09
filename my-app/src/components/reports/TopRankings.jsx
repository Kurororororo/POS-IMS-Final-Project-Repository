import '../../styles/quickbite.css';

export default function TopRankings({
  rankings = [
    { rank: 1, name: "Meal A (Classic Combo)", sku: "SET-001 · 1/4LB BURGER, FRIES, DRINK", unitsSold: 86, unitPrice: 279.00, totalRevenue: 23994.00, share: 35.2 },
    { rank: 2, name: "Meal B (Double Bacon Meal)", sku: "SET-002 · DOUBLE PATTY, BACON, LARGE FRIES", unitsSold: 52, unitPrice: 429.00, totalRevenue: 22308.00, share: 32.7 },
    { rank: 3, name: "Meal C (Crispy Chicken Combo)", sku: "SET-003 · SPICY TENDER SANDWICH, DRINK", unitsSold: 44, unitPrice: 299.00, totalRevenue: 13156.00, share: 19.3 },
    { rank: 4, name: "Meal E (Kids Tender Meal)", sku: "SET-005 · 3PC TENDERS, JUICE BOX, TOY", unitsSold: 23, unitPrice: 249.00, totalRevenue: 5727.00, share: 8.4 },
    { rank: 5, name: "Meal D (Veggie Delight)", sku: "SET-004 · PLANT PATTY, GARDEN SALAD, WATER", unitsSold: 10, unitPrice: 299.00, totalRevenue: 2990.00, share: 4.4 }
  ]
}) {
  const totalUnits = rankings.reduce((sum, r) => sum + r.unitsSold, 0);
  const totalRev = rankings.reduce((sum, r) => sum + r.totalRevenue, 0);
  const avgPrice = totalUnits > 0 ? (totalRev / totalUnits).toFixed(2) : '0.00';
  const totalShare = rankings.reduce((sum, r) => sum + r.share, 0).toFixed(1);

  return (
    <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff', width: '100%' }}>
      {/* Title Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1.5px solid #000000'
      }}>
        <div>
          <h2 style={{ fontSize: '15px', fontWeight: '900', margin: '0 0 2px 0', textTransform: 'uppercase' }}>
            TOP-SELLING SET MEALS RANKING
          </h2>
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '800' }}>
            RANKED BY VOLUME PERFORMANCE FOR ACTIVE SHIFT RECONCILIATION
          </div>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>
          ITEMS TRACKED: {rankings.length} CATEGORIES
        </span>
      </div>

      {/* Rankings Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #000000', fontSize: '10px', textTransform: 'uppercase', color: '#475569' }}>
            <th style={{ padding: '8px 14px', fontWeight: '800', width: '60px' }}>RANK</th>
            <th style={{ padding: '8px 14px', fontWeight: '800' }}>SET MEAL NAME</th>
            <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'center' }}>UNITS SOLD</th>
            <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'right' }}>UNIT PRICE</th>
            <th style={{ padding: '8px 14px', fontWeight: '800', textAlign: 'right' }}>TOTAL REVENUE</th>
            <th style={{ padding: '8px 14px', fontWeight: '800', width: '140px' }}>REVENUE SHARE</th>
          </tr>
        </thead>
        <tbody>
          {rankings.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '11px', fontWeight: '700' }}>
                NO SALES ORDERS RECORDED YET · WAITING FOR DATABASE TRANSACTIONS
              </td>
            </tr>
          ) : (
            rankings.map((r) => (
              <tr key={r.rank} style={{ borderBottom: '1px solid #e2e8f0', fontSize: '12px' }}>
                {/* Rank */}
                <td style={{ padding: '12px 14px' }}>
                  <span style={{
                    backgroundColor: r.rank === 1 ? '#2563eb' : '#000000',
                    color: '#ffffff',
                    fontSize: '10px',
                    fontWeight: '900',
                    padding: '3px 6px'
                  }}>
                    #{r.rank}
                  </span>
                </td>

                {/* Meal Name & SKU */}
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ fontWeight: '800', color: '#000000' }}>{r.name}</div>
                  <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px', textTransform: 'uppercase' }}>
                    {r.sku}
                  </div>
                </td>

                {/* Units Sold */}
                <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: '900', fontFamily: 'var(--qb-mono)' }}>
                  {r.unitsSold}
                </td>

                {/* Unit Price */}
                <td style={{ padding: '12px 14px', textAlign: 'right', fontFamily: 'var(--qb-mono)', color: '#64748b' }}>
                  ₱{Number(r.unitPrice || 0).toFixed(2)}
                </td>

                {/* Total Revenue */}
                <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: '900', fontFamily: 'var(--qb-mono)' }}>
                  ₱{Number(r.totalRevenue || 0).toFixed(2)}
                </td>

                {/* Revenue Share with Mini Bar */}
                <td style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '42px', fontSize: '11px', fontWeight: '800', fontFamily: 'var(--qb-mono)' }}>
                      {Number(r.share || 0).toFixed(1)}%
                    </span>
                    <div style={{ flex: 1, backgroundColor: '#e2e8f0', height: '6px' }}>
                      <div style={{ width: `${Math.min(100, (r.share || 0) * 3)}%`, backgroundColor: '#2563eb', height: '100%' }} />
                    </div>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Summary Footer Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '10px 16px',
        backgroundColor: '#000000',
        color: '#ffffff',
        fontSize: '11px',
        fontWeight: '900',
        fontFamily: 'var(--qb-mono)',
        letterSpacing: '0.5px'
      }}>
        <span>RANKED SETS TOTAL: {totalUnits}</span>
        <span>AVG ₱{avgPrice}</span>
        <span>₱{totalRev.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
        <span>{totalShare}% Total Rev</span>
      </div>
    </div>
  );
}
