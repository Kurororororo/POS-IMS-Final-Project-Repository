import { useState, useEffect } from 'react';
import Header from '../common/Header';
import MetricCard from '../common/MetricCard';
import StockMatrix from './StockMatrix';
import StockInForm from './StockInForm';
import WasteForm from './WasteForm';
import AuditLogs from './AuditLogs';
import { inventoryService } from '../../api/inventoryService';
import { INITIAL_SET_MEALS, INITIAL_AUDIT_LOGS } from '../../constants/mockData';
import '../../styles/quickbite.css';

export default function StockControl({
  currentUser = null,
  onSwitchUser = () => {}
}) {
  const [items, setItems] = useState(INITIAL_SET_MEALS);
  const [summary, setSummary] = useState({
    totalSkus: 6,
    adequate: 4,
    lowWarning: 1,
    criticalLow: 1,
    totalUnits: 161
  });
  const [logs, setLogs] = useState(INITIAL_AUDIT_LOGS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    inventoryService.getStockMatrix().then((matrixRes) => {
      if (isMounted && matrixRes?.items) {
        setItems(matrixRes.items);
        setSummary(matrixRes.summary);
      }
    });
    inventoryService.getAuditLogs().then((logsRes) => {
      if (isMounted && logsRes) {
        setLogs(logsRes);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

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
    }
  };

  const handleStockIn = async (formData) => {
    setIsSubmitting(true);
    try {
      await inventoryService.recordStockIn({
        ...formData,
        operator: currentUser?.name || 'Operator [Supplier]'
      });
      await loadData();
      alert(`Stock in recorded successfully!`);
    } catch (err) {
      alert(`Error recording stock-in: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogWaste = async (formData) => {
    setIsSubmitting(true);
    try {
      await inventoryService.logWaste({
        ...formData,
        operator: currentUser?.name || 'Operator [Supplier]'
      });
      await loadData();
      alert(`Waste logged successfully!`);
    } catch (err) {
      alert(`Error logging waste: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportLedger = async () => {
    const res = await inventoryService.exportLedger();
    if (res && res.downloadUrl) {
      const link = document.createElement('a');
      link.href = res.downloadUrl;
      link.download = `QuickBite_Stock_Ledger_${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
    }
  };

  return (
    <div className="qb-app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        terminalName="INVENTORY TERMINAL"
        terminalMode="STOCK MATRIX // INTAKE & WASTE LOGGING"
        manager={{ name: currentUser?.name || 'Operator', role: currentUser?.role || 'Supplier Staff', shift: '04:15:30' }}
        showCashier={false}
        showSwitchUser={true}
        onSwitchUser={onSwitchUser}
      />

      <main style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
        {/* Title & Actions Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{
            fontSize: '26px',
            fontWeight: '900',
            letterSpacing: '-0.5px',
            margin: 0,
            color: '#000000',
            textTransform: 'uppercase'
          }}>
            SET-MEAL STOCK CONTROL
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              border: '1.5px solid #000000',
              padding: '8px 14px',
              fontSize: '11px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              AGGREGATED ACTIVE UNITS: <strong style={{ fontSize: '14px', fontFamily: 'var(--qb-mono)' }}>{summary.totalUnits}</strong>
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

        {/* 4 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          <MetricCard
            title="TOTAL MEAL SKUS"
            value={String(summary.totalSkus).padStart(2, '0')}
            subtitle="ACTIVE CONFIGURATIONS"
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
            subtitle="MEAL B NEAR THRESHOLD"
            icon="⚠"
          />
          <MetricCard
            title="CRITICAL LOW"
            value={String(summary.criticalLow).padStart(2, '0')}
            subtitle="MEAL D REQUIRES INTAKE"
            icon="❗"
          />
        </div>

        {/* Stock Matrix Table */}
        <StockMatrix
          items={items}
          onStockInClick={(item) => handleStockIn({ mealId: item.id, quantity: 10, batchTag: 'BT-MANUAL', notes: 'Quick Add' })}
          onLogWasteClick={(item) => handleLogWaste({ mealId: item.id, quantity: 1, reasonCode: 'Dropped / Floor Contamination', attestation: 'Verified' })}
        />

        {/* Split: Stock-In & Waste Registration Forms */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <StockInForm meals={items} onSubmit={handleStockIn} isSubmitting={isSubmitting} />
          <WasteForm meals={items} onSubmit={handleLogWaste} isSubmitting={isSubmitting} />
        </div>

        {/* Audit Logs */}
        <AuditLogs logs={logs} />
      </main>

      <footer style={{
        padding: '10px 24px',
        borderTop: '1px solid #000000',
        display: 'flex',
        justifyContent: 'flex-end',
        fontSize: '10px',
        fontWeight: '800',
        letterSpacing: '0.5px'
      }}>
        © QUICKBITE OS. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}
