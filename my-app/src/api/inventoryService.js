// Inventory Service - Connected via Database Connector
import { dbConnector, DB_TABLES } from './databaseConnector';
import { INITIAL_SET_MEALS, INITIAL_AUDIT_LOGS } from '../constants/mockData';

// Seed connector cache with baseline definitions
dbConnector.initTransitionalData(INITIAL_SET_MEALS, INITIAL_AUDIT_LOGS);

export const inventoryService = {
  async getStockMatrix() {
    const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    const totalSkus = items.length;
    const adequate = items.filter(i => i.status === 'ADEQUATE').length;
    const lowWarning = items.filter(i => i.status === 'LOW STOCK').length;
    const criticalLow = items.filter(i => i.status === 'CRITICAL LOW').length;
    const totalUnits = items.reduce((sum, item) => sum + item.currentStock, 0);

    return {
      items,
      summary: {
        totalSkus,
        adequate,
        lowWarning,
        criticalLow,
        totalUnits
      }
    };
  },

  async recordStockIn({ mealId, quantity, batchTag, notes, operator = 'Operator [Supplier]' }) {
    const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    const item = items.find(i => i.id === mealId || i.sku === mealId || i.name.toLowerCase().includes(mealId?.toLowerCase()));

    let updatedItem = item;
    if (item) {
      const newStock = item.currentStock + Number(quantity);
      const newStatus = newStock > item.reorderPar ? 'ADEQUATE' : item.status;
      updatedItem = await dbConnector.update(DB_TABLES.INVENTORY_STOCK, item.id, {
        currentStock: newStock,
        status: newStatus
      });
    }

    const newLog = await dbConnector.insert(DB_TABLES.AUDIT_LOGS, {
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      eventType: 'STOCK_IN',
      skuName: item ? item.name : 'Unknown SKU',
      adjustment: `+${quantity}`,
      operator,
      memo: `Batch ${batchTag} · ${notes || 'Stock intake'}`
    });

    return { success: true, item: updatedItem, log: newLog };
  },

  async logWaste({ mealId, quantity, reasonCode, attestation, operator = 'Operator [Supplier]' }) {
    const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    const item = items.find(i => i.id === mealId || i.sku === mealId || i.name.toLowerCase().includes(mealId?.toLowerCase()));

    let updatedItem = item;
    if (item) {
      const newStock = Math.max(0, item.currentStock - Number(quantity));
      let newStatus = 'ADEQUATE';
      if (newStock <= item.reorderPar * 0.5) {
        newStatus = 'CRITICAL LOW';
      } else if (newStock <= item.reorderPar) {
        newStatus = 'LOW STOCK';
      }

      updatedItem = await dbConnector.update(DB_TABLES.INVENTORY_STOCK, item.id, {
        currentStock: newStock,
        status: newStatus
      });
    }

    const newLog = await dbConnector.insert(DB_TABLES.AUDIT_LOGS, {
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      eventType: 'WASTE',
      skuName: item ? item.name : 'Unknown SKU',
      adjustment: `-${quantity}`,
      operator,
      memo: `${reasonCode} · ${attestation || 'Verified by Supervisor'}`
    });

    return { success: true, item: updatedItem, log: newLog };
  },

  async getAuditLogs() {
    return await dbConnector.select(DB_TABLES.AUDIT_LOGS);
  },

  async exportLedger() {
    const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items, null, 2));
    return { success: true, downloadUrl: dataStr };
  }
};
