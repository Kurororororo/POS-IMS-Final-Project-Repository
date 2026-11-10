import { useState } from 'react';
import '../../styles/quickbite.css';

export default function StockInForm({
  meals = [],
  onSubmit = () => {},
  isSubmitting = false
}) {
  const [selectedMeal, setSelectedMeal] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [batchTag, setBatchTag] = useState('');
  const [notes, setNotes] = useState('');

  const effectiveMealId = selectedMeal || String(meals[0]?.id ?? meals[0]?.mealId ?? '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!effectiveMealId) {
      alert('Please select a target set meal.');
      return;
    }
    onSubmit({
      mealId: effectiveMealId,
      quantity: Number(quantity),
      batchTag: batchTag || 'BT-INTAKE',
      notes: notes || 'Manual Stock Intake'
    });
  };

  return (
    <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff', flex: 1 }}>
      {/* Header Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2563eb',
        color: '#ffffff',
        padding: '10px 14px'
      }}>
        <span style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}>
          + QUICK STOCK IN INTAKE
        </span>
        <span style={{
          backgroundColor: '#ffffff',
          color: '#2563eb',
          fontSize: '9px',
          fontWeight: '900',
          padding: '2px 6px'
        }}>
          ACTION: +IN
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Target Meal Dropdown */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
            SELECT TARGET SET MEAL
          </label>
          <select
            value={selectedMeal}
            onChange={(e) => setSelectedMeal(e.target.value)}
            style={{
              width: '100%',
              border: '1.5px solid #000000',
              padding: '8px 10px',
              fontSize: '12px',
              fontWeight: '700',
              fontFamily: 'inherit'
            }}
          >
            {meals.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Quantity & Batch Tag */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
              QUANTITY RECEIVED
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              style={{
                width: '100%',
                border: '1.5px solid #000000',
                padding: '8px 10px',
                fontSize: '14px',
                fontWeight: '800',
                fontFamily: 'var(--qb-mono)'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
              BATCH / PREP TAG
            </label>
            <input
              type="text"
              value={batchTag}
              onChange={(e) => setBatchTag(e.target.value)}
              required
              style={{
                width: '100%',
                border: '1.5px solid #000000',
                padding: '8px 10px',
                fontSize: '12px',
                fontWeight: '700',
                fontFamily: 'var(--qb-mono)'
              }}
            />
          </div>
        </div>

        {/* Receiving Notes / Operator */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
            RECEIVING NOTES / OPERATOR
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            style={{
              width: '100%',
              border: '1.5px solid #000000',
              padding: '8px 10px',
              fontSize: '12px',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            marginTop: '6px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '12px',
            fontSize: '12px',
            fontWeight: '900',
            letterSpacing: '0.5px',
            cursor: isSubmitting ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            textTransform: 'uppercase'
          }}
        >
          <span>📥</span>
          <span>{isSubmitting ? 'RECORDING...' : 'RECORD STOCK IN'}</span>
        </button>
      </form>
    </div>
  );
}
