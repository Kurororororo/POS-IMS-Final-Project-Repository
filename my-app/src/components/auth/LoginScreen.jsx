import { useState } from 'react';
import Header from '../common/Header';
import SignInCard from './SignInCard';
import { authService } from '../../api/authService';
import '../../styles/quickbite.css';

export default function LoginScreen({ onLoginSuccess = () => {} }) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [modalContent, setModalContent] = useState(null);

  const handleSignIn = async ({ emailOrUsername, password, rememberWorkstation }) => {
    if (!emailOrUsername?.trim() || !password) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await authService.signIn({ emailOrUsername, password, rememberWorkstation });
      if (response && response.user) {
        onLoginSuccess(response.user);
      } else {
        setErrorMessage('Invalid email or password');
      }
    } catch (err) {
      // Displays exact API response message (400, 401, 423, 500)
      // Or "Connection to API failed" if there is truly no network response
      setErrorMessage(err.message || 'Connection to API failed. Please try again.');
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
            <li>Designated system operator roles: <strong>Store Manager</strong> and <strong>Cashier Operator</strong>. Contact your system supervisor for credential provisioning.</li>
          </ul>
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
        <SignInCard
          onSubmit={handleSignIn}
          onForgotPassword={handleForgotPassword}
          isLoading={isLoading}
          errorMessage={errorMessage}
        />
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
