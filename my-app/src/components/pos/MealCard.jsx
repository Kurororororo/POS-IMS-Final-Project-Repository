import '../../styles/quickbite.css';

export default function MealCard({ meal, onAdd = () => {} }) {
  const isOutOfStock = meal.currentStock <= 0;

  return (
    <div style={{
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '240px',
      padding: '16px',
      position: 'relative'
    }}>
      {/* Top Header: Combo code + Stock Remaining */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '11px',
            fontWeight: '800',
            padding: '3px 8px',
            letterSpacing: '0.5px'
          }}>
            {meal.code || `COMBO ${meal.sku}`}
          </span>
          <span style={{
            border: '1px solid #000000',
            fontSize: '10px',
            fontWeight: '800',
            padding: '2px 6px',
            color: isOutOfStock ? '#dc2626' : (meal.currentStock <= 10 ? '#d97706' : '#000000')
          }}>
            {isOutOfStock ? 'OUT OF STOCK' : `${meal.currentStock} LEFT`}
          </span>
        </div>

        <h3 style={{
          fontSize: '15px',
          fontWeight: '900',
          textTransform: 'uppercase',
          margin: '0 0 6px 0',
          lineHeight: '1.25',
          color: '#000000'
        }}>
          {meal.name}
        </h3>

        <p style={{
          fontSize: '11px',
          color: '#64748b',
          margin: 0,
          lineHeight: '1.3'
        }}>
          {meal.description}
        </p>
      </div>

      {/* Bottom Row: Price & Add Button */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '12px',
        borderTop: '1px solid #e2e8f0'
      }}>
        <div style={{
          fontSize: '20px',
          fontWeight: '900',
          color: '#000000',
          fontFamily: 'var(--qb-mono)'
        }}>
          ₱{meal.price.toFixed(2)}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => onAdd(meal)}
          style={{
            backgroundColor: isOutOfStock ? '#94a3b8' : '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '8px 16px',
            fontSize: '12px',
            fontWeight: '800',
            cursor: isOutOfStock ? 'not-allowed' : 'pointer',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          + ADD
        </button>
      </div>
    </div>
  );
}
