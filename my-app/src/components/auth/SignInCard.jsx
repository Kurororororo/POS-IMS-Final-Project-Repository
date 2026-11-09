import { useState } from 'react';
import '../../styles/quickbite.css';

// Crisp SVGs matching QuickBite Figma Design Tokens
function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499A10.75 10.75 0 0 1 2.062 12.35a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.546-4.545" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

function SignInArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  );
}

export default function SignInCard({
  onSubmit = () => {},
  onRequestAccess = () => {},
  onForgotPassword = () => {},
  isLoading = false,
  errorMessage = ''
}) {
  const [emailOrUsername, setEmailOrUsername] = useState('cashier@quickbite.internal');
  const [password, setPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberWorkstation, setRememberWorkstation] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ emailOrUsername, password, rememberWorkstation });
  };

  return (
    <div style={{
      maxWidth: '560px',
      width: '100%',
      margin: '0 auto',
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '44px 48px',
      boxSizing: 'border-box'
    }}>
      {/* Title */}
      <h1 style={{
        fontSize: '28px',
        fontWeight: '900',
        letterSpacing: '-0.5px',
        margin: '0 0 10px 0',
        color: '#000000',
        textTransform: 'uppercase',
        lineHeight: 1.2
      }}>
        SIGN IN TO QUICKBITE
      </h1>

      {/* Subtitle */}
      <p style={{
        fontSize: '13.5px',
        color: '#475569',
        margin: '0 0 32px 0',
        lineHeight: 1.45
      }}>
        Enter your employee email or terminal username to access your dashboard.
      </p>

      {/* Error alert if any */}
      {errorMessage && (
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1.5px solid #dc2626',
          color: '#dc2626',
          padding: '10px 14px',
          fontSize: '12px',
          fontWeight: '700',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>⚠</span>
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {/* Email or Staff Username */}
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: '800',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '8px',
            color: '#000000'
          }}>
            EMAIL OR STAFF USERNAME
          </label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1.5px solid #000000',
            padding: '11px 14px',
            gap: '12px',
            backgroundColor: '#ffffff'
          }}>
            <MailIcon />
            <input
              type="text"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="e.g. mgr.metropolis842@quickbite.internal"
              required
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'inherit',
                color: '#000000',
                background: 'transparent'
              }}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <label style={{
              fontSize: '11px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: '#000000'
            }}>
              PASSWORD
            </label>
            <button
              type="button"
              onClick={onForgotPassword}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontSize: '11px',
                fontWeight: '800',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                padding: 0
              }}
            >
              FORGOT PASSWORD?
            </button>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1.5px solid #000000',
            padding: '11px 14px',
            gap: '12px',
            backgroundColor: '#ffffff'
          }}>
            <LockIcon />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '14px',
                fontFamily: 'inherit',
                color: '#000000',
                background: 'transparent'
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#2563eb',
                padding: 0,
                display: 'flex',
                alignItems: 'center'
              }}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>

        {/* Remember Workstation Checkbox */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <label style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            userSelect: 'none'
          }}>
            <div style={{
              width: '17px',
              height: '17px',
              border: rememberWorkstation ? '1.5px solid #2563eb' : '1.5px solid #000000',
              backgroundColor: rememberWorkstation ? '#2563eb' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: '900',
              flexShrink: 0
            }}>
              {rememberWorkstation && '✓'}
            </div>
            <input
              type="checkbox"
              checked={rememberWorkstation}
              onChange={(e) => setRememberWorkstation(e.target.checked)}
              style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
            />
            <span style={{
              fontSize: '11px',
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              color: '#000000'
            }}>
              REMEMBER THIS WORKSTATION
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          style={{
            marginTop: '10px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '14px 20px',
            fontSize: '14px',
            fontWeight: '800',
            letterSpacing: '0.6px',
            cursor: isLoading ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            textTransform: 'uppercase',
            transition: 'background-color 0.15s ease'
          }}
          onMouseEnter={(e) => {
            if (!isLoading) e.currentTarget.style.backgroundColor = '#1d4ed8';
          }}
          onMouseLeave={(e) => {
            if (!isLoading) e.currentTarget.style.backgroundColor = '#2563eb';
          }}
        >
          <SignInArrowIcon />
          <span>{isLoading ? 'VERIFYING CREDENTIALS...' : 'SIGN IN TO DASHBOARD'}</span>
        </button>
      </form>

      {/* Solid Black Divider Line */}
      <div style={{
        borderTop: '1px solid #000000',
        margin: '28px 0 24px 0'
      }} />

      {/* Footer Request Access Link */}
      <div style={{
        fontSize: '12px',
        color: '#475569',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <span>Don't have terminal operator credentials?</span>
        <button
          type="button"
          onClick={onRequestAccess}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontSize: '12px',
            fontWeight: '800',
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            padding: 0
          }}
        >
          REQUEST ACCESS
        </button>
      </div>
    </div>
  );
}
