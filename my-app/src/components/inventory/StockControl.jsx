import { useState, useEffect } from 'react';
import Header from '../common/Header';
import MetricCard from '../common/MetricCard';
import StockMatrix from './StockMatrix';
import StockInForm from './StockInForm';
import WasteForm from './WasteForm';
import AuditLogs from './AuditLogs';
import MenuManagement from './MenuManagement';
import { inventoryService } from '../../api/inventoryService';
import '../../styles/quickbite.css';

export default function StockControl({
  currentUser = null,
  onSwitchUser = () => {},
  currentView = 'INVENTORY',
  onNavigate = null,
  isManager = true
}) {
  const [activeTab, setActiveTab] = useState('STOCK'); // 'STOCK' | 'MENU_MANAGEMENT'
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    totalSkus: 0,
    adequate: 0,
    lowWarning: 0,
    criticalLow: 0,
    totalUnits: 0
  });
  const [logs, setLogs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ text: '', type: '' });

  const loadData = async () => {
    try {
      const matrixRes = await inventoryService.getStockMatrix();
      if (matrixRes?.items) {
        setItems(matrixRes.items);
        setSummary(matrixRes.summary);
      }
      const logsRes = await inventoryService.getAuditLogs();
      if (logsRes) {
        setLogs(logsRes);
      }
    } catch (err) {
      console.error('Failed to load inventory data:', err);
      setNotification({ text: `Failed to load inventory: ${err.message}`, type: 'error' });
    }
  };

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      inventoryService.getStockMatrix(),
      inventoryService.getAuditLogs()
    ]).then(([matrixRes, logsRes]) => {
      if (!isMounted) return;
      if (matrixRes?.items) {
        setItems(matrixRes.items);
        setSummary(matrixRes.summary);
      }
      if (logsRes) {
        setLogs(logsRes);
      }
    }).catch(err => {
      if (isMounted) setNotification({ text: `Failed to load inventory: ${err.message}`, type: 'error' });
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleStockIn = async (formData) => {
    setIsSubmitting(true);
    setNotification({ text: '', type: '' });
    try {
      await inventoryService.recordStockIn({
        menuItemId: formData.menuItemId || formData.mealId,
        quantity: formData.quantity,
        batchTag: formData.batchTag,
        notes: formData.notes
      });
      await loadData();
      setNotification({ text: 'Stock-in intake recorded and saved to database successfully!', type: 'success' });
    } catch (err) {
      setNotification({ text: `Error recording stock-in: ${err.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogWaste = async (formData) => {
    setIsSubmitting(true);
    setNotification({ text: '', type: '' });
    try {
      await inventoryService.recordWaste({
        menuItemId: formData.menuItemId || formData.mealId,
        quantity: formData.quantity,
        reasonCode: formData.reasonCode,
        attestation: formData.attestation,
        notes: formData.notes
      });
      await loadData();
      setNotification({ text: 'Waste and spoilage entry recorded and saved to database successfully!', type: 'success' });
    } catch (err) {
      setNotification({ text: `Error logging waste: ${err.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportLedger = async () => {
    try {
      const res = await inventoryService.exportLedger();
      if (res && res.downloadUrl) {
        const link = document.createElement('a');
        link.href = res.downloadUrl;
        link.download = `QuickBite_Stock_Ledger_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
      }
    } catch (err) {
      alert(`Export error: ${err.message}`);
    }
  };

  return (
    <div className="qb-app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        terminalName="INVENTORY &amp; MENU CONSOLE"
        terminalMode="STOCK MATRIX // INTAKE, WASTE &amp; CATALOG MANAGEMENT"
        manager={{ name: currentUser?.name || 'Store Manager', role: 'MANAGER', shift: 'Active Session' }}
        showCashier={false}
        showSwitchUser={true}
        onSwitchUser={onSwitchUser}
        currentView={currentView}
        onNavigate={onNavigate}
        isManager={isManager}
      />

      <main style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
        {/* Notification Banner */}
        {notification.text && (
          <div style={{
            border: '1.5px solid #000000',
            padding: '12px 16px',
            backgroundColor: notification.type === 'error' ? '#fee2e2' : '#dcfce7',
            color: notification.type === 'error' ? '#991b1b' : '#166534',
            fontWeight: '800',
            fontSize: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>{notification.text}</span>
            <button
              type="button"
              onClick={() => setNotification({ text: '', type: '' })}
              style={{ border: 'none', background: 'transparent', fontWeight: '900', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Title & Actions Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{
              fontSize: '26px',
              fontWeight: '900',
              letterSpacing: '-0.5px',
              margin: 0,
              color: '#000000',
              textTransform: 'uppercase'
            }}>
              INVENTORY &amp; MENU CONTROL
            </h1>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '800', marginTop: '2px' }}>
              OPERATOR ROLE: MANAGER (FULL PRIVILEGES)
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* View Sub-Tabs */}
            <div style={{ display: 'flex', border: '1.5px solid #000000' }}>
              <button
                type="button"
                onClick={() => setActiveTab('STOCK')}
                style={{
                  backgroundColor: activeTab === 'STOCK' ? '#000000' : '#ffffff',
                  color: activeTab === 'STOCK' ? '#ffffff' : '#000000',
                  border: 'none',
                  borderRight: '1.5px solid #000000',
                  padding: '8px 14px',
                  fontSize: '11px',
                  fontWeight: '800',
                  letterSpacing: '0.5px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                STOCK MATRIX &amp; LOGS
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('MENU_MANAGEMENT')}
                style={{
                  backgroundColor: activeTab === 'MENU_MANAGEMENT' ? '#000000' : '#ffffff',
                  color: activeTab === 'MENU_MANAGEMENT' ? '#ffffff' : '#000000',
                  border: 'none',
                  padding: '8px 14px',
                  fontSize: '11px',
                  fontWeight: '800',
                  letterSpacing: '0.5px',
                  cursor: 'pointer',
                  textTransform: 'uppercase'
                }}
              >
                + MENU ITEMS (ADD/EDIT/DELETE)
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportLedger}
              style={{
                backgroundColor: '#ffffff',
                color: '#000000',
                border: '1.5px solid #000000',
                padding: '8px 14px',
                fontSize: '11px',
                fontWeight: '900',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                textTransform: 'uppercase'
              }}
            >
              <span>📥</span>
              <span>EXPORT LEDGER</span>
            </button>
          </div>
        </div>

        {activeTab === 'STOCK' && (
          <>
            {/* 4 Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
              <MetricCard
                title="TOTAL MENU SKUS"
                value={String(summary.totalSkus).padStart(2, '0')}
                subtitle="ACTIVE INVENTORY ITEMS"
                icon="🍔"
              />
              <MetricCard
                title="ADEQUATE STOCK"
                value={String(summary.adequate).padStart(2, '0')}
                subtitle="ABOVE PAR BUFFER"
                icon="☑"
              />
              <MetricCard
                title="LOW WARNING"
                value={String(summary.lowWarning).padStart(2, '0')}
                subtitle="NEAR REORDER PAR"
                icon="⚠"
              />
              <MetricCard
                title="CRITICAL LOW"
                value={String(summary.criticalLow).padStart(2, '0')}
                subtitle="REQUIRES IMMEDIATE INTAKE"
                icon="❗"
              />
            </div>

            {/* Stock Matrix Table */}
            <StockMatrix
              items={items}
              onStockInClick={(item) => handleStockIn({ menuItemId: item.id, quantity: 10, batchTag: 'QUICK-IN', notes: 'Quick Add' })}
              onLogWasteClick={(item) => handleLogWaste({ menuItemId: item.id, quantity: 1, reasonCode: 'EXPIRED', attestation: 'Manager Attested' })}
            />

            {/* Split: Stock-In & Waste Registration Forms */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <StockInForm meals={items} onSubmit={handleStockIn} isSubmitting={isSubmitting} />
              <WasteForm meals={items} onSubmit={handleLogWaste} isSubmitting={isSubmitting} />
            </div>

            {/* Audit Logs */}
            <AuditLogs logs={logs} />
          </>
        )}

        {activeTab === 'MENU_MANAGEMENT' && (
          <MenuManagement onMenuChanged={loadData} />
        )}
      </main>

      <footer style={{
        padding: '10px 24px',
        borderTop: '1px solid #000000',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '10px',
        fontWeight: '800',
        letterSpacing: '0.5px'
      }}>
        <span>QUICKBITE OS · CONNECTED TO SUPABASE POSTGRESQL</span>
        <span>© QUICKBITE OS. ALL RIGHTS RESERVED.</span>
      </footer>
    </div>
  );
}
