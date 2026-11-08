import { useState } from 'react';
import '../../styles/quickbite.css';

export default function CreateAccountCard({
  onSubmit = () => {},
  onSignInClick = () => {},
  onPermissionsPreview = () => {},
  isLoading = false
}) {
  const [fullName, setFullName] = useState('Marcus Vance');
  const [employeeId, setEmployeeId] = useState('EMP-9402');
  const [email, setEmail] = useState('m.vance@quickbite.internal');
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
      margin: '30px auto',
      border: '1.5px solid #000000',
      backgroundColor: '#ffffff',
      padding: '40px',
      boxShadow: '0 4px 14px rgba(0,0,0,0.06)'
    }}>
      {/* Header Tag */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <span className="qb-logo-badge">QB</span>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#2563eb', letterSpacing: '0.5px' }}>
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
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
              <span>📇</span>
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
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
              <span>🆔</span>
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
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
            <span style={{ color: '#2563eb' }}>✉</span>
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
            {['CASHIER / OP', 'SHIFT SUPV', 'STORE MGR'].map((r) => {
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
          <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
            <span>🏪</span>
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
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
              <span>🔑</span>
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
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb' }}
              >
                {showPassword ? '👁' : '👁‍🗨'}
              </button>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', marginBottom: '6px' }}>
              CONFIRM PASSWORD
            </label>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #000000', padding: '9px 12px', gap: '8px' }}>
              <span style={{ color: '#16a34a' }}>✔</span>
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
          <input
            type="checkbox"
            id="policyAck"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            style={{ width: '18px', height: '18px', accentColor: '#2563eb', cursor: 'pointer', marginTop: '2px' }}
          />
          <label
            htmlFor="policyAck"
            style={{ fontSize: '10.5px', fontWeight: '700', textTransform: 'uppercase', lineHeight: 1.4, color: '#334155', cursor: 'pointer' }}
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
