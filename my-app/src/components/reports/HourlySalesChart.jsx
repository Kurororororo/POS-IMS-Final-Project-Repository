import '../../styles/quickbite.css';

export default function HourlySalesChart({
  hourlyData = [
    { hour: "11A", volume: 180, isPeak: false },
    { hour: "12P", volume: 560, isPeak: false },
    { hour: "1P", volume: 710, isPeak: true },
    { hour: "2P", volume: 390, isPeak: false },
    { hour: "3P", volume: 190, isPeak: false },
    { hour: "4P", volume: 210, isPeak: false },
    { hour: "5P", volume: 340, isPeak: false },
    { hour: "6P", volume: 480, isPeak: false },
    { hour: "7P", volume: 240, isPeak: false },
    { hour: "8P", volume: 120, isPeak: false }
  ]
}) {
  const maxVolume = Math.max(...hourlyData.map(d => d.volume), 800);

  return (
    <div style={{
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '20px',
      flex: '1 1 60%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      {/* Title & Legend */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '15px', fontWeight: '900', margin: '0 0 4px 0', textTransform: 'uppercase' }}>
            HOURLY SALES VOLUME
          </h2>
          <div style={{ fontSize: '10px', color: '#64748b', fontWeight: '800' }}>
            OPERATING WINDOW · 11:00 AM – 09:00 PM
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '10px', fontWeight: '800' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', backgroundColor: '#2563eb' }} />
            <span>GROSS VOLUME (₱)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '12px', height: '2px', backgroundColor: '#94a3b8' }} />
            <span>TARGET LINE</span>
          </div>
        </div>
      </div>

      {/* Bar Chart Visualization */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: '180px',
        padding: '0 10px',
        borderBottom: '1.5px solid #000000',
        position: 'relative'
      }}>
        {hourlyData.map((d, idx) => {
          const heightPercent = (d.volume / maxVolume) * 100;

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
                height: '100%',
                justifyContent: 'flex-end',
                position: 'relative'
              }}
            >
              {/* Value Label Above Bar */}
              <div style={{
                fontSize: '9px',
                fontWeight: '900',
                fontFamily: 'var(--qb-mono)',
                marginBottom: '4px'
              }}>
                {d.isPeak && (
                  <div style={{
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    fontSize: '8px',
                    padding: '1px 3px',
                    marginBottom: '2px',
                    fontWeight: '900'
                  }}>
                    PEAK
                  </div>
                )}
                ₱{d.volume}
              </div>

              {/* Bar */}
              <div style={{
                width: '70%',
                height: `${heightPercent}%`,
                backgroundColor: '#2563eb',
                transition: 'height 0.3s ease'
              }} />

              {/* Hour X Label */}
              <div style={{
                position: 'absolute',
                bottom: '-22px',
                fontSize: '10px',
                fontWeight: '800',
                color: '#475569'
              }}>
                {d.hour}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Summary Strip */}
      <div style={{
        marginTop: '32px',
        border: '1px solid #000000',
        padding: '8px 12px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '10px',
        fontWeight: '800',
        fontFamily: 'var(--qb-mono)'
      }}>
        <span>MIN: ₱120.00 (08:00 PM)</span>
        <span>MEDIAN: ₱300.00 / HR</span>
        <span>MAX: ₱710.00 (01:00 PM)</span>
      </div>
    </div>
  );
}
