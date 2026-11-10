import { useEffect } from 'react';
import '../../styles/quickbite.css';

export default function SwitchUserModal({
  isOpen = false,
  onConfirm = () => {},
  onCancel = () => {},
  title = 'SWITCH USER',
  message = 'Are you sure you want to switch user?'
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="switch-user-modal-title"
        style={{
          maxWidth: '460px',
          width: '100%',
          backgroundColor: '#ffffff',
          border: '2px solid #000000',
          padding: '24px 28px',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.3)',
          boxSizing: 'border-box'
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
            borderBottom: '1.5px solid #000000',
            paddingBottom: '10px'
          }}
        >
          <h3
            id="switch-user-modal-title"
            style={{
              margin: 0,
              fontSize: '13px',
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: '#000000'
            }}
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            style={{
              border: '1.5px solid #000000',
              backgroundColor: '#ffffff',
              fontWeight: '900',
              padding: '2px 8px',
              cursor: 'pointer',
              fontSize: '12px',
              lineHeight: 1
            }}
          >
            ✕
          </button>
        </div>

        {/* Message */}
        <p
          style={{
            margin: '0 0 24px 0',
            fontSize: '15px',
            fontWeight: '600',
            color: '#1e293b',
            lineHeight: 1.5
          }}
        >
          {message}
        </p>

        {/* Action Buttons: Cancel (white) and Switch (blue) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}
        >
          {/* White Button: Cancel */}
          <button
            type="button"
            onClick={onCancel}
            style={{
              backgroundColor: '#ffffff',
              color: '#000000',
              border: '1.5px solid #000000',
              padding: '10px 22px',
              fontSize: '13px',
              fontWeight: '800',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
            }}
          >
            Cancel
          </button>

          {/* Blue Button: Switch */}
          <button
            type="button"
            onClick={onConfirm}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: '1.5px solid #2563eb',
              padding: '10px 22px',
              fontSize: '13px',
              fontWeight: '800',
              cursor: 'pointer',
              letterSpacing: '0.4px',
              transition: 'background-color 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1d4ed8';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
            }}
          >
            Switch
          </button>
        </div>
      </div>
    </div>
  );
}
