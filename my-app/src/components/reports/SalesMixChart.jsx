import '../../styles/quickbite.css';

export default function SalesMixChart({
  totalUnits = 0,
  mixData = []
}) {
  // Construct conic gradient for donut chart cleanly
  const gradientStops = mixData && mixData.length > 0
    ? mixData.reduce((acc, item) => {
        const start = acc.sum;
        const end = start + item.percentage;
        acc.stops.push(`${item.color} ${start}% ${end}%`);
        acc.sum = end;
        return acc;
      }, { sum: 0, stops: [] }).stops.join(', ')
    : '#e2e8f0 0% 100%';

  return (
    <div style={{
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '20px',
      flex: '1 1 40%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      {/* Title */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ fontSize: '15px', fontWeight: '900', margin: '0 0 4px 0', textTransform: 'uppercase' }}>
            Set-Meal Sales Mix
          </h2>
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '800' }}>
            Share by Total Volume Sold
          </div>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '800', color: '#64748b' }}>
          {mixData.length} Combos
        </span>
      </div>

      {/* Donut Graphic */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '20px 0' }}>
        <div style={{
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: `conic-gradient(${gradientStops})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>
          {/* Inner cutout for donut hole */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '18px', fontWeight: '900', fontFamily: 'var(--qb-mono)' }}>
              {totalUnits}
            </span>
            <span style={{ fontSize: '9px', fontWeight: '800', color: '#64748b' }}>
              Units
            </span>
          </div>
        </div>
      </div>

      {/* Legend & Breakdown List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {(!mixData || mixData.length === 0) ? (
          <div style={{ textAlign: 'center', color: '#64748b', fontSize: '11px', fontWeight: '700', padding: '12px 0' }}>
            No combo sales mix recorded yet.
          </div>
        ) : (
          mixData.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', backgroundColor: item.color }} />
                <span style={{ fontWeight: '700' }}>{item.name}</span>
              </div>
              <div style={{ fontFamily: 'var(--qb-mono)', fontWeight: '800' }}>
                <span>{item.percentage.toFixed(1)}%</span>
                <span style={{ color: '#64748b', marginLeft: '6px' }}>({item.units})</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
