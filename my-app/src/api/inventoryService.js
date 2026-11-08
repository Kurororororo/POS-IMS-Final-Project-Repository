// Inventory Service - Stock matrix, Intake, Waste Logging & Audit stream
import { apiClient } from './apiClient';
import { INITIAL_SET_MEALS, INITIAL_AUDIT_LOGS } from '../constants/mockData';

let inventory = [...INITIAL_SET_MEALS];
let auditLogs = [...INITIAL_AUDIT_LOGS];

export const inventoryService = {
  async getStockMatrix() {
    return apiClient.get('/inventory/matrix', () => {
      const totalSkus = inventory.length;
      const adequate = inventory.filter(i => i.status === 'ADEQUATE').length;
      const lowWarning = inventory.filter(i => i.status === 'LOW STOCK').length;
      const criticalLow = inventory.filter(i => i.status === 'CRITICAL LOW').length;
      const totalUnits = inventory.reduce((sum, item) => sum + item.currentStock, 0);

      return {
        items: inventory,
        summary: {
          totalSkus,
          adequate,
          lowWarning,
          criticalLow,
          totalUnits
        }
      };
    });
  },

  async recordStockIn({ mealId, quantity, batchTag, notes, operator = 'SM · Sarah M.' }) {
    return apiClient.post('/inventory/stock-in', {
      mealId,
      quantity: Number(quantity),
      batchTag,
      notes,
      operator
    }, () => {
      const item = inventory.find(i => i.id === mealId || i.name.toLowerCase().includes(mealId?.toLowerCase()));
      if (item) {
        item.currentStock += Number(quantity);
        if (item.currentStock > item.reorderPar) {
          item.status = 'ADEQUATE';
        }
      }

      const newLog = {
        id: `log-${Date.now()}`,
        time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        eventType: 'STOCK_IN',
        skuName: item ? item.name : 'Unknown SKU',
        adjustment: `+${quantity}`,
        operator,
        memo: `Batch ${batchTag} · ${notes || 'Stock intake'}`
      };
      auditLogs.unshift(newLog);

      return { success: true, item, log: newLog };
    });
  },

  async logWaste({ mealId, quantity, reasonCode, attestation, operator = 'SM · Sarah M.' }) {
    return apiClient.post('/inventory/waste', {
      mealId,
      quantity: Number(quantity),
      reasonCode,
      attestation,
      operator
    }, () => {
      const item = inventory.find(i => i.id === mealId || i.name.toLowerCase().includes(mealId?.toLowerCase()));
      if (item) {
        item.currentStock = Math.max(0, item.currentStock - Number(quantity));
        if (item.currentStock <= item.reorderPar * 0.5) {
          item.status = 'CRITICAL LOW';
        } else if (item.currentStock <= item.reorderPar) {
          item.status = 'LOW STOCK';
        }
      }

      const newLog = {
        id: `log-${Date.now()}`,
        time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        eventType: 'WASTE',
        skuName: item ? item.name : 'Unknown SKU',
        adjustment: `-${quantity}`,
        operator,
        memo: `${reasonCode} · ${attestation || 'Verified'}`
      };
      auditLogs.unshift(newLog);

      return { success: true, item, log: newLog };
    });
  },

  async getAuditLogs() {
    return apiClient.get('/inventory/audit-logs', () => auditLogs);
  },

  async exportLedger() {
    return apiClient.get('/inventory/export-ledger', () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(inventory, null, 2));
      return { success: true, downloadUrl: dataStr };
    });
  }
};
