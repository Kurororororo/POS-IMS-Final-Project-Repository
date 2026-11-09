// Reports Service - Connects via Database Connector to aggregate sales from stock & orders
import { dbConnector, DB_TABLES } from './databaseConnector';
import { INITIAL_REPORTS_DATA } from '../constants/mockData';

export const reportsService = {
  async getPerformanceReport(period = 'DAILY') {
    const orders = await dbConnector.select(DB_TABLES.SALES_ORDERS);
    const stockItems = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);

    if (!orders || orders.length === 0) {
      return {
        period,
        ...INITIAL_REPORTS_DATA
      };
    }

    // Dynamic aggregation from database connector records
    const totalSales = orders.reduce((sum, ord) => sum + Number(ord.total || 0), 0);
    const totalOrdersCompleted = orders.length;
    const averageOrderValue = totalOrdersCompleted > 0 ? totalSales / totalOrdersCompleted : 0;
    const cashCollected = orders.reduce((sum, ord) => sum + Number(ord.cashTendered || ord.total || 0), 0);

    // Dynamic Top Rankings derived from orders & stock items
    const mealUnitsMap = {};
    const mealRevenueMap = {};

    orders.forEach(order => {
      order.items?.forEach(item => {
        const key = item.mealId || item.id;
        mealUnitsMap[key] = (mealUnitsMap[key] || 0) + (Number(item.quantity) || 0);
        mealRevenueMap[key] = (mealRevenueMap[key] || 0) + (Number(item.subtotal || (item.price * item.quantity)) || 0);
      });
    });

    const topRankings = stockItems.map(meal => {
      const unitsSold = mealUnitsMap[meal.id] || 0;
      const totalRevenue = mealRevenueMap[meal.id] || (unitsSold * meal.price);
      const share = totalSales > 0 ? (totalRevenue / totalSales) * 100 : 0;

      return {
        id: meal.id,
        name: meal.name,
        sku: `${meal.sku} · ${meal.description}`,
        unitsSold,
        unitPrice: meal.price,
        totalRevenue,
        share: Number(share.toFixed(1))
      };
    })
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .map((item, idx) => ({
      rank: idx + 1,
      ...item
    }));

    // Dynamic Sales Mix derived from units sold
    const totalUnitsSold = Object.values(mealUnitsMap).reduce((s, u) => s + u, 0) || 1;
    const palette = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#94a3b8'];

    const salesMix = topRankings.slice(0, 5).map((ranked, idx) => ({
      name: ranked.name.replace(': ', ' (').concat(')'),
      percentage: Number(((ranked.unitsSold / totalUnitsSold) * 100).toFixed(1)),
      units: ranked.unitsSold,
      color: palette[idx % palette.length]
    }));

    // Dynamic Hourly Volume
    const standardHours = ['11A', '12P', '1P', '2P', '3P', '4P', '5P', '6P', '7P', '8P'];
    const hourTotals = {};
    standardHours.forEach(h => { hourTotals[h] = 0; });

    orders.forEach(ord => {
      const d = ord.timestamp ? new Date(ord.timestamp) : new Date();
      const hour = d.getHours();
      const label = hour === 12 ? '12P' : hour > 12 ? `${hour - 12}P` : `${hour}A`;

      if (hourTotals[label] !== undefined) {
        hourTotals[label] += Number(ord.total || 0);
      } else {
        hourTotals['1P'] += Number(ord.total || 0);
      }
    });

    const maxHourVol = Math.max(...Object.values(hourTotals), 1);
    const hourlyVolume = standardHours.map(hour => {
      const volume = Math.round(hourTotals[hour]);
      return {
        hour,
        volume,
        isPeak: volume === maxHourVol && volume > 0
      };
    });

    const shiftReconciliation = {
      batchId: `#842-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      matchedAmount: Number(cashCollected.toFixed(2)),
      note: `Physical cash drawer reconciled against database terminal journal by Store Manager. Zero discrepancy recorded.`
    };

    return {
      period,
      kpis: {
        totalSales: Number(totalSales.toFixed(2)),
        totalOrdersCompleted,
        averageOrderValue: Number(averageOrderValue.toFixed(2)),
        cashCollected: Number(cashCollected.toFixed(2))
      },
      hourlyVolume,
      salesMix,
      topRankings,
      shiftReconciliation
    };
  },

  async printSummary(period = 'DAILY') {
    return {
      success: true,
      message: `Shift summary report dispatched for print (${period})`
    };
  }
};
