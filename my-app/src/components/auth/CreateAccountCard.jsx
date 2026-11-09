import { useState } from 'react';
import '../../styles/quickbite.css';

function IdCardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <path d="M7 15h4M15 15h2M7 11h2M15 11h2" />
    </svg>
  );
}

function FingerprintIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 3" />
      <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
      <path d="M2 16h.01" />
      <path d="M21.8 16c.2-2 .131-5.354 0-6" />
      <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
      <path d="M8.65 22c.21-.66.45-1.32.57-2" />
      <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
      <path d="M2 7h20" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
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

export default function CreateAccountCard({
  onSubmit = () => {},
  onSignInClick = () => {},
  onPermissionsPreview = () => {},
  isLoading = false
}) {
  const [fullName, setFullName] = useState('');
  const [employeeId, setEmployeeId] = useState('EMP-9402');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('CASHIER / OP');
  const [terminalLocation, setTerminalLocation] = useState('Store #842 - Metropolis Terminal 01 (Front Register)');
  const [password, setPassword] = useState('Password123!');
  const [confirmPassword, setConfirmPassword] = useState('Password123!');
  const [showPassword, setShowPassword] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!acknowledged) {
      alert('Please acknowledge the terminal security & data policy.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    onSubmit({
      fullName,
      employeeId,
      email,
      role,
      terminalLocation,
      password
    });
  };

  return (
    <div style={{
      maxWidth: '680px',
      width: '100%',
      margin: '0 auto',
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '40px',
      boxSizing: 'border-box'
    }}>
      {/* Header Tag */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
        <span className="qb-logo-badge">QB</span>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#2563eb', letterSpacing: '0.6px' }}>
          OPERATIONAL NETWORK POS
        </span>
      </div>

      <h1 style={{
        fontSize: '26px',
        fontWeight: '900',
        letterSpacing: '-0.5px',
        margin: '0 0 6px 0',
        color: '#000000',
        textTransform: 'uppercase'
      }}>
        CREATE QUICKBITE ACCOUNT
      </h1>

      <p style={{
        fontSize: '13px',
        color: '#64748b',
        margin: '0 0 28px 0',
        lineHeight: 1.4
      }}>
        Register an authorized staff or supervisory profile for Terminal Node 01.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Row 1: Full Name & Employee ID */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px' }}>
              FULL NAME *
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
              <IdCardIcon />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                STAFF / EMPLOYEE ID
              </label>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '700' }}>EMP-XXXX</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
              <FingerprintIcon />
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="EMP-9402"
                required
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
              />
            </div>
          </div>
        </div>

        {/* Row 2: Work Email */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px' }}>
            WORK EMAIL ADDRESS *
          </label>
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
            <MailIcon />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="m.vance@quickbite.internal"
              required
              style={{ width: '100%', border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
            />
          </div>
        </div>

        {/* Row 3: Operational Role */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
              OPERATIONAL ROLE
            </label>
            <button
              type="button"
              onClick={onPermissionsPreview}
              style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '10px', fontWeight: '700', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              PERMISSIONS PREVIEW
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            {['CASHIER / OP', 'SUPPLIER STAFF', 'STORE MGR'].map((r) => {
              const active = role === r;
              return (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  style={{
                    padding: '10px',
                    border: '1.5px solid #000000',
                    backgroundColor: active ? '#2563eb' : '#ffffff',
                    color: active ? '#ffffff' : '#000000',
                    fontWeight: '800',
                    fontSize: '11px',
                    letterSpacing: '0.5px',
                    cursor: 'pointer'
                  }}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 4: Assigned Terminal Location */}
        <div>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px' }}>
            ASSIGNED TERMINAL LOCATION
          </label>
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
            <StoreIcon />
            <select
              value={terminalLocation}
              onChange={(e) => setTerminalLocation(e.target.value)}
              style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: '13px', fontFamily: 'inherit', cursor: 'pointer' }}
            >
              <option value="Store #842 - Metropolis Terminal 01 (Front Register)">Store #842 - Metropolis Terminal 01 (Front Register)</option>
              <option value="Store #842 - Metropolis Terminal 02 (Drive-Thru)">Store #842 - Metropolis Terminal 02 (Drive-Thru)</option>
              <option value="Store #842 - Metropolis Terminal 03 (Kitchen Display)">Store #842 - Metropolis Terminal 03 (Kitchen Display)</option>
            </select>
          </div>
        </div>

        {/* Row 5: Password & Confirm Password */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                CREATE PIN/PASSWORD
              </label>
              <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '700' }}>MIN 8 CHARS</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
              <KeyIcon />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', padding: 0 }}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px' }}>
              CONFIRM PASSWORD
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '10px' }}>
              <CheckIcon />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{ width: '100%', border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'inherit' }}
              />
            </div>
          </div>
        </div>

        {/* Checkbox Policy */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginTop: '6px' }}>
          <div
            onClick={() => setAcknowledged(!acknowledged)}
            style={{
              width: '18px',
              height: '18px',
              border: acknowledged ? '1.5px solid #2563eb' : '1.5px solid #000000',
              backgroundColor: acknowledged ? '#2563eb' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: '900',
              cursor: 'pointer',
              flexShrink: 0,
              marginTop: '2px'
            }}
          >
            {acknowledged && '✓'}
          </div>
          <label
            onClick={() => setAcknowledged(!acknowledged)}
            style={{ fontSize: '10.5px', fontWeight: '700', textTransform: 'uppercase', lineHeight: 1.4, color: '#334155', cursor: 'pointer', userSelect: 'none' }}
          >
            I ACKNOWLEDGE THIS OPERATOR PROFILE IS LOGGED UNDER THE QUICKBITE TERMINAL SECURITY & DATA POLICY. ALL CHECKOUT RECORDS AND SHIFTS ARE CRYPTOGRAPHICALLY STAMPED.
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          style={{
            marginTop: '8px',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            border: 'none',
            padding: '14px',
            fontSize: '13px',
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
          {isLoading ? 'CREATING PROFILE...' : 'REGISTER ACCOUNT →'}
        </button>
      </form>

      {/* Footer Switch */}
      <div style={{
        marginTop: '28px',
        paddingTop: '20px',
        borderTop: '1px solid #e2e8f0',
        fontSize: '11px',
        color: '#64748b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <span>Already have terminal operator credentials?</span>
        <button
          type="button"
          onClick={onSignInClick}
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
          SIGN IN TO DASHBOARD →
        </button>
      </div>
    </div>
  );
}
