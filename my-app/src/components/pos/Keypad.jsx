import '../../styles/quickbite.css';

export default function Keypad({
  onDigit = () => {},
  onClear = () => {},
  onDecimal = () => {}
}) {
  const keys = [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['CLR', '0', '.']
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateRows: 'repeat(4, 1fr)',
      gap: '4px',
      width: '180px'
    }}>
      {keys.map((row, rIdx) => (
        <div key={rIdx} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
          {row.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === 'CLR') onClear();
                else if (k === '.') onDecimal();
                else onDigit(k);
              }}
              style={{
                border: '1.5px solid #000000',
                backgroundColor: '#ffffff',
                color: '#000000',
                fontSize: k === 'CLR' ? '11px' : '16px',
                fontWeight: '900',
                height: '42px',
                cursor: 'pointer',
                fontFamily: 'var(--qb-mono)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {k}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
