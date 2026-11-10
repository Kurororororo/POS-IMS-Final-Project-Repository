// POS Service - Connects via apiService to ASP.NET Core & Supabase PostgreSQL
import { apiService } from './apiService';

export const posService = {
  async getMenuCatalog(category = 'SET MEALS [COMBO]') {
    try {
      const items = await apiService.getMenuItems(category);
      return (items || []).map(item => ({
        id: item.id,
        mealId: item.id,
        name: item.name,
        category: item.category,
        price: Number(item.price),
        unitPrice: Number(item.price),
        sku: `${item.category.toUpperCase()} · #${item.id}`,
        currentStock: item.currentStock,
        reorderPar: item.reorderPar,
        isActive: item.isActive
      }));
    } catch (err) {
      console.error('[POS Service] Failed to load catalog from API:', err);
      throw err;
    }
  },

  async recordSale({ type, items, cashTendered }) {
    const res = await apiService.createOrder({
      orderType: type === 'TAKEAWAY' ? 'Takeaway' : 'DineIn',
      cashTendered: Number(cashTendered),
      items
    });

    return {
      success: true,
      transactionId: res.orderId,
      orderNumber: res.orderId,
      subtotal: res.subtotal,
      tax: res.tax,
      total: res.total,
      cashTendered: res.cashTendered,
      changeDue: res.changeDue,
      status: 'COMPLETED'
    };
  },

  async printReceipt({ orderNumber, items, total, cashTendered, changeDue }) {
    console.log('[POS Service] Printing receipt for order #', orderNumber, { items, total, cashTendered, changeDue });
    return true;
  }
};
