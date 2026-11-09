import '../../styles/quickbite.css';

export default function SalesMixChart({
  totalUnits = 215,
  mixData = [
    { name: "Meal A (Classic)", percentage: 40.0, units: 86, color: "#2563eb" },
    { name: "Meal B (Double Bacon)", percentage: 24.2, units: 52, color: "#3b82f6" },
    { name: "Meal C (Crispy Chicken)", percentage: 20.5, units: 44, color: "#60a5fa" },
    { name: "Meal E (Kids Tender)", percentage: 10.7, units: 23, color: "#93c5fd" },
    { name: "Meal D (Veggie Delight)", percentage: 4.6, units: 10, color: "#bfdbfe" }
  ]
}) {
  // Construct conic gradient for donut chart cleanly
  const gradientStops = mixData.length > 0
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
            SET-MEAL SALES MIX
          </h2>
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '800' }}>
            SHARE BY TOTAL VOLUME SOLD
          </div>
        </div>
        <span style={{ fontSize: '10px', fontWeight: '800', color: '#64748b' }}>
          {mixData.length} COMBOS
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
              UNITS
            </span>
          </div>
        </div>
      </div>

      {/* Legend & Breakdown List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {mixData.map((item, idx) => (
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
        ))}
      </div>
    </div>
  );
}
