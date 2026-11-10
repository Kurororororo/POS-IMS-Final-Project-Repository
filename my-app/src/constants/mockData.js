// QuickBite Initial Reference Data & Clean Fallbacks

export const INITIAL_STAFF = {
  cashier: {
    name: "Cashier",
    role: "Cashier",
    shiftTime: "00:00:00",
    empId: "EMP-9402"
  },
  manager: {
    name: "Manager",
    role: "Manager",
    shiftTime: "00:00:00",
    empId: "EMP-8011"
  }
};

export const INITIAL_SET_MEALS = [];

export const INITIAL_AUDIT_LOGS = [];

export const INITIAL_REPORTS_DATA = {
  kpis: {
    totalSales: 0.00,
    totalOrdersCompleted: 0,
    averageOrderValue: 0.00,
    cashCollected: 0.00
  },
  hourlyVolume: [
    { hour: "11A", volume: 0, isPeak: false },
    { hour: "12P", volume: 0, isPeak: false },
    { hour: "1P", volume: 0, isPeak: false },
    { hour: "2P", volume: 0, isPeak: false },
    { hour: "3P", volume: 0, isPeak: false },
    { hour: "4P", volume: 0, isPeak: false },
    { hour: "5P", volume: 0, isPeak: false },
    { hour: "6P", volume: 0, isPeak: false },
    { hour: "7P", volume: 0, isPeak: false },
    { hour: "8P", volume: 0, isPeak: false }
  ],
  salesMix: [],
  topRankings: [],
  shiftReconciliation: {
    batchId: "#842-PENDING",
    matchedAmount: 0.00,
    note: "Shift drawer awaiting transactions. Zero sales recorded yet."
  }
};
