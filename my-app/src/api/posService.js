// POS / Sales Service - Validates order, calculates totals, records cash sales
import { apiClient } from './apiClient';
import { INITIAL_SET_MEALS } from '../constants/mockData';

let localMeals = [...INITIAL_SET_MEALS];

export const posService = {
  async getMenuCatalog(category = 'SET MEALS [COMBO]') {
    return apiClient.get(`/pos/catalog?category=${encodeURIComponent(category)}`, () => {
      if (!category || category === 'SET MEALS [COMBO]') {
        return localMeals;
      }
      return localMeals.filter(m => m.category === category);
    });
  },

  async recordSale({ orderNumber, type, items, subtotal, tax, total, cashTendered, changeDue, cashierId }) {
    return apiClient.post('/pos/sales', {
      orderNumber,
      orderType: type,
      items: items.map(item => ({
        mealId: item.id,
        sku: item.sku,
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
    }, () => {
      // Local mock inventory deduction (emulating Application Layer event)
      items.forEach(orderItem => {
        const found = localMeals.find(m => m.id === orderItem.id);
        if (found) {
          found.currentStock = Math.max(0, found.currentStock - orderItem.quantity);
          if (found.currentStock <= found.reorderPar * 0.5) {
            found.status = 'CRITICAL LOW';
          } else if (found.currentStock <= found.reorderPar) {
            found.status = 'LOW STOCK';
          }
        }
      });

      return {
        success: true,
        transactionId: `TXN-${Date.now()}`,
        orderNumber,
        total,
        changeDue,
        status: 'COMPLETED'
      };
    });
  },

  async printReceipt(orderData) {
    return apiClient.post('/pos/receipt/print', { orderData }, () => ({
      success: true,
      message: `Receipt dispatched for Order #${orderData.orderNumber}`
    }));
  }
};
