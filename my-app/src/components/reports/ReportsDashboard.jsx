import { useState, useEffect } from 'react';
import Header from '../common/Header';
import MetricCard from '../common/MetricCard';
import HourlySalesChart from './HourlySalesChart';
import SalesMixChart from './SalesMixChart';
import TopRankings from './TopRankings';
import ReconciliationNotice from './ReconciliationNotice';
import { reportsService } from '../../api/reportsService';
import { INITIAL_REPORTS_DATA } from '../../constants/mockData';
import '../../styles/quickbite.css';

export default function ReportsDashboard({
  currentUser = null,
  onSwitchUser = () => {},
  currentView = 'REPORTS',
  onNavigate = null,
  isManager = true
}) {
  const [period, setPeriod] = useState('DAILY');
  const [reportsData, setReportsData] = useState(INITIAL_REPORTS_DATA);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    reportsService.getPerformanceReport(period).then((data) => {
      if (data) setReportsData(data);
    }).catch(err => console.error('Reports fetch error:', err));
  }, [period]);

  const handlePrintSummary = async () => {
    setIsPrinting(true);
    try {
      await reportsService.printSummary(period);
      alert(`Shift summary printed for ${period} report.`);
    } finally {
      setIsPrinting(false);
    }
  };

  const { kpis, hourlyVolume, salesMix, topRankings, shiftReconciliation } = reportsData;

  return (
    <div className="qb-app-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        terminalName="MANAGERIAL CONSOLE"
        terminalMode="ANALYTICS // SALES PERFORMANCE"
        manager={{ name: currentUser?.name || 'Manager', role: currentUser?.role || 'Manager', shift: 'Active Session' }}
        showCashier={false}
        showSwitchUser={true}
        onSwitchUser={onSwitchUser}
        currentView={currentView}
        onNavigate={onNavigate}
        isManager={isManager}
      />

      <main style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
        {/* Header Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{
            fontSize: '26px',
            fontWeight: '900',
            letterSpacing: '-0.5px',
            margin: 0,
            color: '#000000',
            textTransform: 'uppercase'
          }}>
            SALES PERFORMANCE REPORT
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Filter Toggle Buttons */}
            <div style={{ display: 'flex', border: '1.5px solid #000000' }}>
              {['DAILY', 'WEEKLY', 'MONTHLY'].map((p) => {
                const isActive = period === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeriod(p)}
                    style={{
                      backgroundColor: isActive ? '#2563eb' : '#ffffff',
                      color: isActive ? '#ffffff' : '#000000',
                      border: 'none',
                      borderRight: p !== 'MONTHLY' ? '1px solid #000000' : 'none',
                      padding: '8px 14px',
                      fontSize: '11px',
                      fontWeight: '800',
                      letterSpacing: '0.5px',
                      cursor: 'pointer',
                      textTransform: 'uppercase'
                    }}
                  >
                    {p}
                  </button>
                );
              })}
            </div>

            {/* Print Summary Button */}
            <button
              type="button"
              disabled={isPrinting}
              onClick={handlePrintSummary}
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '8px 16px',
                fontSize: '11px',
                fontWeight: '900',
                cursor: isPrinting ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                textTransform: 'uppercase'
              }}
            >
              <span>🖨</span>
              <span>{isPrinting ? 'PRINTING...' : 'PRINT SUMMARY'}</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
          <MetricCard
            title="TOTAL SALES"
            value={kpis.totalSales}
            subtitle="Daily Gross Shift Volume"
            icon="💵"
            isCurrency={true}
          />
          <MetricCard
            title="TOTAL ORDERS COMPLETED"
            value={`${kpis.totalOrdersCompleted} Orders`}
            subtitle="100% Finalized (0 Pending)"
            icon="☑"
          />
          <MetricCard
            title="AVERAGE ORDER VALUE"
            value={kpis.averageOrderValue}
            subtitle="Per Completed Transaction"
            icon="⊞"
            isCurrency={true}
          />
          <MetricCard
            title="CASH COLLECTED"
            value={kpis.cashCollected}
            subtitle="Physical Drawer Reconciled"
            icon="🏦"
            isCurrency={true}
          />
        </div>

        {/* Charts Split Row */}
        <div style={{ display: 'flex', gap: '16px' }}>
          <HourlySalesChart hourlyData={hourlyVolume} />
          <SalesMixChart totalUnits={kpis.totalOrdersCompleted} mixData={salesMix} />
        </div>

        {/* Top-Selling Rankings */}
        <TopRankings rankings={topRankings} />

        {/* Shift Cash Reconciliation Notice */}
        <ReconciliationNotice
          batchId={shiftReconciliation.batchId}
          matchedAmount={shiftReconciliation.matchedAmount}
          note={shiftReconciliation.note}
        />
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
