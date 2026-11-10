// Inventory Service - Connects via apiService to ASP.NET Core & Supabase PostgreSQL
import { apiService } from './apiService';

export const inventoryService = {
  async getStockMatrix() {
    try {
      const res = await apiService.getStockMatrix();
      return {
        items: res.items || [],
        summary: res.summary || {
          totalSkus: 0,
          adequate: 0,
          lowWarning: 0,
          criticalLow: 0,
          totalUnits: 0
        }
      };
    } catch (err) {
      console.error('[Inventory Service] Failed to load stock matrix:', err);
      throw err;
    }
  },

  async recordStockIn({ menuItemId, mealId, quantity, batchTag, notes }) {
    return await apiService.recordStockIn({
      menuItemId: menuItemId ?? mealId,
      quantity,
      batchTag,
      notes
    });
  },

  async recordWaste({ menuItemId, mealId, quantity, reasonCode, attestation, notes }) {
    return await apiService.recordWaste({
      menuItemId: menuItemId ?? mealId,
      quantity,
      reasonCode,
      attestation,
      notes
    });
  },

  async logWaste(params) {
    return await this.recordWaste(params);
  },

  async getAuditLogs() {
    try {
      return await apiService.getInventoryLogs();
    } catch (err) {
      console.error('[Inventory Service] Failed to load audit logs:', err);
      throw err;
    }
  },

  // Menu Management
  async getMenuItems(includeInactive = true) {
    return await apiService.getMenuItems('', includeInactive);
  },

  async createMenuItem(data) {
    return await apiService.createMenuItem(data);
  },

  async updateMenuItem(id, data) {
    return await apiService.updateMenuItem(id, data);
  },

  async deleteMenuItem(id) {
    return await apiService.deleteMenuItem(id);
  },

  async exportLedger() {
    const logs = await this.getAuditLogs();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    return { downloadUrl: dataStr };
  }
};
