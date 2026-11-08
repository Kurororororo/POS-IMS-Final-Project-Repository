import { useState } from 'react';
import '../../styles/quickbite.css';

export default function SignInCard({
  onSubmit = () => {},
  onRequestAccess = () => {},
  onForgotPassword = () => {},
  isLoading = false
}) {
  const [emailOrUsername, setEmailOrUsername] = useState('mgr.metropolis842@quickbite.internal');
  const [password, setPassword] = useState('Metropolis2024!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberWorkstation, setRememberWorkstation] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ emailOrUsername, password, rememberWorkstation });
  };

  return (
    <div style={{
      maxWidth: '520px',
      margin: '40px auto',
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '44px 48px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.06)'
    }}>
      <h1 style={{
        fontSize: '28px',
        fontWeight: '900',
        letterSpacing: '-0.5px',
        margin: '0 0 10px 0',
        color: '#000000',
        textTransform: 'uppercase'
      }}>
        SIGN IN TO QUICKBITE
      </h1>

      <p style={{
        fontSize: '13px',
        color: '#64748b',
        margin: '0 0 32px 0',
        lineHeight: 1.4
      }}>
        Enter your employee email or terminal username to access your dashboard.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: '800',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '8px'
          }}>
            EMAIL OR STAFF USERNAME
          </label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1.5px solid #000000',
            padding: '10px 14px',
            gap: '10px'
          }}>
            <span style={{ color: '#2563eb', fontSize: '15px' }}>✉</span>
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
                fontSize: '13px',
                fontFamily: 'inherit'
              }}
            />
          </div>
        </div>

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
              letterSpacing: '0.5px'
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
                textTransform: 'uppercase'
              }}
            >
              FORGOT PASSWORD?
            </button>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            border: '1.5px solid #000000',
            padding: '10px 14px',
            gap: '10px'
          }}>
            <span style={{ color: '#2563eb', fontSize: '15px' }}>🔒</span>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '13px',
                fontFamily: 'inherit'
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
                fontSize: '14px'
              }}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '👁' : '👁‍🗨'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
          <input
            type="checkbox"
            id="rememberWorkstation"
            checked={rememberWorkstation}
            onChange={(e) => setRememberWorkstation(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: '#2563eb', cursor: 'pointer' }}
          />
          <label
            htmlFor="rememberWorkstation"
            style={{
              fontSize: '11px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              cursor: 'pointer'
            }}
          >
            REMEMBER THIS WORKSTATION
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          style={{
            marginTop: '12px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '14px',
            fontSize: '14px',
            fontWeight: '800',
            letterSpacing: '0.5px',
            cursor: isLoading ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            textTransform: 'uppercase'
          }}
        >
          {isLoading ? 'VERIFYING...' : '→ SIGN IN TO DASHBOARD'}
        </button>
      </form>

      <div style={{
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: '1px solid #e2e8f0',
        fontSize: '11px',
        color: '#64748b',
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
            fontSize: '11px',
            fontWeight: '800',
            cursor: 'pointer',
            textTransform: 'uppercase'
          }}
        >
          REQUEST ACCESS
        </button>
      </div>
    </div>
  );
}
