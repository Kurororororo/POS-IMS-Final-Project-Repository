// POS / Sales Service - Connected via Database Connector
import { dbConnector, DB_TABLES } from './databaseConnector';

export const posService = {
  async getMenuCatalog(category = 'SET MEALS [COMBO]') {
    const items = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    if (!category || category === 'SET MEALS [COMBO]') {
      return items;
    }
    return items.filter(m => m.category === category);
  },

  async recordSale({ orderNumber, type, items, subtotal, tax, total, cashTendered, changeDue, cashierId = 'EMP-9402' }) {
    // 1. Insert order record into database connector
    const orderRecord = await dbConnector.insert(DB_TABLES.SALES_ORDERS, {
      orderNumber,
      orderType: type,
      items: items.map(item => ({
        mealId: item.id,
        sku: item.sku,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.price,
        subtotal: item.price * item.quantity
      })),
      subtotal,
      tax,
      total,
      cashTendered,
      changeDue,
      cashierId,
      timestamp: new Date().toISOString()
    });

    // 2. Deduct live stock from database connector
    const stockItems = await dbConnector.select(DB_TABLES.INVENTORY_STOCK);
    for (const orderItem of items) {
      const stock = stockItems.find(s => s.id === orderItem.id || s.sku === orderItem.sku);
      if (stock) {
        const remaining = Math.max(0, stock.currentStock - orderItem.quantity);
        let newStatus = 'ADEQUATE';
        if (remaining <= stock.reorderPar * 0.5) {
          newStatus = 'CRITICAL LOW';
        } else if (remaining <= stock.reorderPar) {
          newStatus = 'LOW STOCK';
        }

        await dbConnector.update(DB_TABLES.INVENTORY_STOCK, stock.id, {
          currentStock: remaining,
          status: newStatus
        });
      }
    }

    // 3. Write sale event to audit logs connector
    await dbConnector.insert(DB_TABLES.AUDIT_LOGS, {
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      eventType: 'SALE',
      skuName: items[0]?.name || 'POS Checkout',
      adjustment: `-${items.reduce((s, i) => s + i.quantity, 0)}`,
      operator: `Cashier [${cashierId}]`,
      memo: `Order #${orderNumber} (${type})`
    });

    return {
      success: true,
      transactionId: orderRecord.id,
      orderNumber,
      total,
      changeDue,
      status: 'COMPLETED'
    };
  },

  async printReceipt(orderData) {
    return {
      success: true,
      message: `Receipt dispatched for Order #${orderData.orderNumber}`
    };
  }
};
