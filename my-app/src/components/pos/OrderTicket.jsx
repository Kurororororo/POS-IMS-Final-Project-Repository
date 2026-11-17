import '../../styles/quickbite.css';

export default function OrderTicket({
  orderNumber = 1042,
  orderType = 'DINE IN',
  onTypeChange = () => {},
  items = [],
  onUpdateQty = () => {},
  onRemoveItem = () => {}
}) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = 0.00; // Tax 0.00% Food as per mockup
  const total = subtotal + tax;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Order Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '900', margin: 0 }}>
            Order #{orderNumber}
          </h2>
          <span style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            fontSize: '11px',
            fontWeight: '700',
            padding: '2px 6px'
          }}>
            Active
          </span>
        </div>
      </div>

      {/* Dine In / Takeaway Segmented Control */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', margin: '8px 0 12px 0' }}>
        <button
          type="button"
          onClick={() => onTypeChange('Dine In')}
          style={{
            border: '1.5px solid #000000',
            backgroundColor: (orderType === 'DINE IN' || orderType === 'Dine In') ? '#2563eb' : '#ffffff',
            color: (orderType === 'DINE IN' || orderType === 'Dine In') ? '#ffffff' : '#000000',
            padding: '8px',
            fontWeight: '700',
            fontSize: '12px',
            cursor: 'pointer',
            letterSpacing: '0.2px'
          }}
        >
          {(orderType === 'DINE IN' || orderType === 'Dine In') ? '[✓] Dine In' : '[ ] Dine In'}
        </button>

        <button
          type="button"
          onClick={() => onTypeChange('Takeaway')}
          style={{
            border: '1.5px solid #000000',
            backgroundColor: (orderType === 'TAKEAWAY' || orderType === 'Takeaway') ? '#2563eb' : '#ffffff',
            color: (orderType === 'TAKEAWAY' || orderType === 'Takeaway') ? '#ffffff' : '#000000',
            padding: '8px',
            fontWeight: '700',
            fontSize: '12px',
            cursor: 'pointer',
            letterSpacing: '0.2px'
          }}
        >
          {(orderType === 'TAKEAWAY' || orderType === 'Takeaway') ? '[✓] Takeaway' : '[ ] Takeaway'}
        </button>
      </div>

      {/* Item List Scrollable */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxHeight: '260px',
        overflowY: 'auto',
        borderTop: '1px solid #000000',
        borderBottom: '1px solid #000000',
        padding: '8px 0'
      }}>
        {items.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
            No items in ticket. Click + Add on menu.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '6px 4px',
                borderBottom: '1px dashed #e2e8f0'
              }}
            >
              <div style={{ flex: 1, paddingRight: '8px' }}>
                <div style={{ fontWeight: '800', fontSize: '13px', color: '#000000' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  {item.customization || 'Standard Combo: Fries + Drink'}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, Math.max(1, item.quantity - 1))}
                  style={{
                    border: '1px solid #000000',
                    backgroundColor: '#ffffff',
                    width: '22px',
                    height: '22px',
                    fontWeight: '900',
                    cursor: 'pointer'
                  }}
                >
                  -
                </button>
                <span style={{ fontWeight: '800', fontSize: '13px', width: '20px', textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                  style={{
                    border: '1px solid #000000',
                    backgroundColor: '#ffffff',
                    width: '22px',
                    height: '22px',
                    fontWeight: '900',
                    cursor: 'pointer'
                  }}
                >
                  +
                </button>
              </div>

              {/* Item Price */}
              <div style={{
                width: '65px',
                textAlign: 'right',
                fontWeight: '900',
                fontSize: '13px',
                fontFamily: 'var(--qb-mono)',
                marginLeft: '8px'
              }}>
                ₱{(item.price * item.quantity).toFixed(2)}
              </div>

              {/* Remove Button */}
              <button
                type="button"
                onClick={() => onRemoveItem(item.id)}
                style={{
                  border: '1px solid #000000',
                  background: 'none',
                  marginLeft: '6px',
                  width: '22px',
                  height: '22px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  fontWeight: '800'
                }}
                title="Remove item"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Subtotal & Totals Box */}
      <div style={{ padding: '12px 0 8px 0', borderBottom: '2px solid #000000' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', marginBottom: '4px' }}>
          <span>Subtotal:</span>
          <span style={{ fontFamily: 'var(--qb-mono)' }}>₱{subtotal.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '700', color: '#64748b', marginBottom: '8px' }}>
          <span>Tax (0.00%):</span>
          <span style={{ fontFamily: 'var(--qb-mono)' }}>₱{tax.toFixed(2)}</span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          paddingTop: '6px',
          borderTop: '1px solid #000000'
        }}>
          <span style={{ fontSize: '16px', fontWeight: '900' }}>Total Due:</span>
          <span style={{ fontSize: '32px', fontWeight: '900', fontFamily: 'var(--qb-mono)' }}>
            ₱{total.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
