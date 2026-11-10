import { useState } from 'react';
import '../../styles/quickbite.css';

export default function WasteForm({
  meals = [],
  onSubmit = () => {},
  isSubmitting = false
}) {
  const [selectedMeal, setSelectedMeal] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reasonCode, setReasonCode] = useState('Dropped / Floor Contamination');
  const [attestation, setAttestation] = useState('Verified by Shift Supervisor');

  const effectiveMealId = selectedMeal || String(meals[0]?.id ?? meals[0]?.mealId ?? '');

  const reasonOptions = [
    'Dropped / Floor Contamination',
    'Damaged Assembly / Wrap Rupture during handoff',
    'Holding Timer Expired (> 10 mins in chute)',
    'Temperature Abuse / Thaw Failure',
    'Customer Returned / Incorrect Build'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!effectiveMealId) {
      alert('Please select a target set meal.');
      return;
    }
    onSubmit({
      mealId: effectiveMealId,
      quantity: Number(quantity),
      reasonCode,
      attestation
    });
  };

  return (
    <div style={{ border: '1.5px solid #000000', backgroundColor: '#ffffff', flex: 1 }}>
      {/* Header Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#000000',
        color: '#ffffff',
        padding: '10px 14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>🗑</span>
          <span style={{ fontSize: '12px', fontWeight: '900', textTransform: 'uppercase' }}>
            WASTE & SPOILAGE REGISTRATION
          </span>
        </div>
        <span style={{
          backgroundColor: '#ffffff',
          color: '#000000',
          fontSize: '9px',
          fontWeight: '900',
          padding: '2px 6px'
        }}>
          ACTION: -OUT
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Discarded Meal Dropdown */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
            SELECT DISCARDED SET MEAL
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

        {/* Units Spoiled & Reason Code */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
              UNITS SPOILED / DAMAGED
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
              REASON CODE
            </label>
            <select
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value)}
              style={{
                width: '100%',
                border: '1.5px solid #000000',
                padding: '8px 10px',
                fontSize: '11px',
                fontWeight: '700',
                fontFamily: 'inherit'
              }}
            >
              {reasonOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Manager Attestation */}
        <div>
          <label style={{ display: 'block', fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>
            MANAGER ATTESTATION
          </label>
          <input
            type="text"
            value={attestation}
            onChange={(e) => setAttestation(e.target.value)}
            required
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
            backgroundColor: '#ffffff',
            color: '#000000',
            border: '1.5px solid #000000',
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
          <span>✕</span>
          <span>{isSubmitting ? 'RECORDING WASTE...' : '[X] LOG WASTE ENTRY'}</span>
        </button>
      </form>
    </div>
  );
}
