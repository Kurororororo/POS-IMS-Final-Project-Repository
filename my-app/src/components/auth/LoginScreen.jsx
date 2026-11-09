import { useState } from 'react';
import Header from '../common/Header';
import SignInCard from './SignInCard';
import CreateAccountCard from './CreateAccountCard';
import { authService } from '../../api/authService';
import '../../styles/quickbite.css';

export default function LoginScreen({ onLoginSuccess = () => {} }) {
  const [view, setView] = useState('SIGN_IN'); // 'SIGN_IN' | 'CREATE_ACCOUNT'
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [modalContent, setModalContent] = useState(null);

  const handleSignIn = async ({ emailOrUsername, password, rememberWorkstation }) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await authService.signIn({ emailOrUsername, password, rememberWorkstation });
      if (response && response.user) {
        onLoginSuccess(response.user);
      } else {
        setErrorMessage('Authentication failed. Please verify your credentials.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to connect to QuickBite Auth Service.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async (formData) => {
    setIsLoading(true);
    try {
      const res = await authService.register(formData);
      alert(res.message || 'Operator profile registered! You can now sign in.');
      setView('SIGN_IN');
    } catch (err) {
      alert(`Registration failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setModalContent({
      title: 'OPERATOR CREDENTIAL RECOVERY',
      content: (
        <div>
          <p style={{ fontSize: '13px', lineHeight: 1.5, color: '#334155', marginBottom: '14px' }}>
            Terminal passwords and Operator PINs are encrypted per Store Policy. For security compliance:
          </p>
          <ul style={{ fontSize: '12px', lineHeight: 1.6, paddingLeft: '20px', color: '#1e293b' }}>
            <li>Contact your on-duty Store Manager (<strong>EMP-8011</strong>) to reset terminal access.</li>
            <li>Use the physical supervisor override key for front registers.</li>
            <li>Demo Operator logins: <code>cashier@quickbite.internal</code>, <code>supplier@quickbite.internal</code>, <code>manager@quickbite.internal</code></li>
          </ul>
        </div>
      )
    });
  };

  const handlePermissionsPreview = () => {
    setModalContent({
      title: 'QUICKBITE ACCESS MATRIX',
      content: (
        <div style={{ fontSize: '12px', lineHeight: 1.5 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '10px' }}>
            <div style={{ border: '1px solid #000', padding: '10px' }}>
              <strong style={{ display: 'block', marginBottom: '6px', color: '#2563eb' }}>CASHIER / OP</strong>
              <span>Cash checkout, order ticketing, menu catalog, cash tender calculations (POS Terminal).</span>
            </div>
            <div style={{ border: '1px solid #000', padding: '10px' }}>
              <strong style={{ display: 'block', marginBottom: '6px', color: '#2563eb' }}>SUPPLIER STAFF</strong>
              <span>Stock Matrix live monitoring, stock-in replenishments, waste recording, audit ledger export.</span>
            </div>
            <div style={{ border: '1px solid #000', padding: '10px' }}>
              <strong style={{ display: 'block', marginBottom: '6px', color: '#2563eb' }}>STORE MGR</strong>
              <span>Executive Sales Performance Reports, hourly volume curves, combo sales mix, cash reconciliation.</span>
            </div>
          </div>
        </div>
      )
    });
  };

  return (
    <div className="qb-app-container" style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#ffffff'
    }}>
      {/* Top Header - Matches Figma with clean brand title and no user metadata */}
      <Header
        terminalName=""
        terminalMode=""
        showCashier={false}
        showSwitchUser={false}
      />

      {/* Main Content Area with centered Auth Card */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px 20px 20px 20px',
        boxSizing: 'border-box'
      }}>
        {view === 'SIGN_IN' ? (
          <SignInCard
            onSubmit={handleSignIn}
            onRequestAccess={() => setView('CREATE_ACCOUNT')}
            onForgotPassword={handleForgotPassword}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        ) : (
          <CreateAccountCard
            onSubmit={handleCreateAccount}
            onSignInClick={() => setView('SIGN_IN')}
            onPermissionsPreview={handlePermissionsPreview}
            isLoading={isLoading}
          />
        )}

        {/* Quick Demo Switcher helper */}
        <div style={{
          marginTop: '24px',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          flexWrap: 'wrap',
          justifyContent: 'center',
          fontSize: '11px',
          fontWeight: '800',
          letterSpacing: '0.5px'
        }}>
          <span style={{ color: '#64748b', textTransform: 'uppercase' }}>Quick Fill Demo:</span>
          <button
            type="button"
            onClick={() => handleSignIn({
              emailOrUsername: 'cashier@quickbite.internal',
              password: 'Password123!',
              rememberWorkstation: true
            })}
            style={{
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              padding: '6px 12px',
              fontSize: '10px',
              fontWeight: '800',
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            Cashier (POS Terminal)
          </button>
          <button
            type="button"
            onClick={() => handleSignIn({
              emailOrUsername: 'supplier@quickbite.internal',
              password: 'Password123!',
              rememberWorkstation: true
            })}
            style={{
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              padding: '6px 12px',
              fontSize: '10px',
              fontWeight: '800',
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            Supplier Staff (Stock Matrix)
          </button>
          <button
            type="button"
            onClick={() => handleSignIn({
              emailOrUsername: 'manager@quickbite.internal',
              password: 'Password123!',
              rememberWorkstation: true
            })}
            style={{
              border: '1px solid #000000',
              backgroundColor: '#ffffff',
              padding: '6px 12px',
              fontSize: '10px',
              fontWeight: '800',
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            Store Manager (Sales Report)
          </button>
        </div>
      </main>

      {/* Decorative Horizontal Divider Line matching the Figma mockup */}
      <div style={{
        width: '92%',
        maxWidth: '1200px',
        height: '1.5px',
        backgroundColor: '#000000',
        margin: '0 auto 24px auto'
      }} />

      {/* Info Modal */}
      {modalContent && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '2px solid #000000',
            padding: '24px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1.5px solid #000', paddingBottom: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '900', textTransform: 'uppercase' }}>
                {modalContent.title}
              </h3>
              <button
                type="button"
                onClick={() => setModalContent(null)}
                style={{
                  border: '1.5px solid #000',
                  backgroundColor: '#ffffff',
                  fontWeight: '900',
                  padding: '2px 8px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
            {modalContent.content}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setModalContent(null)}
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  padding: '8px 16px',
                  fontWeight: '800',
                  fontSize: '11px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
