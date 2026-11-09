// QuickBite Initial Reference Data & Constants

export const INITIAL_STAFF = {
  cashier: {
    name: "Operator",
    role: "Cashier",
    shiftTime: "02:14:08",
    empId: "EMP-9402"
  },
  supplier: {
    name: "Operator",
    role: "Supplier Staff",
    shiftTime: "04:15:30",
    empId: "EMP-5520"
  },
  manager: {
    name: "Operator",
    role: "Store Manager",
    shiftTime: "05:42:19",
    empId: "EMP-8011"
  }
};

export const INITIAL_SET_MEALS = [
  {
    id: "meal-a",
    sku: "MLA",
    code: "COMBO 01",
    name: "Meal A: Classic Burger Combo",
    description: "Single Angus Patty, LTO, Fries (R), Soda (M)",
    price: 279.00,
    currentStock: 40,
    reorderPar: 15,
    status: "ADEQUATE",
    category: "SET MEALS [COMBO]"
  },
  {
    id: "meal-b",
    sku: "MLB",
    code: "COMBO 02",
    name: "Meal B: Double Bacon Meal",
    description: "Double Beef, Smoked Bacon, Cheese, Large Fries, Drink",
    price: 429.00,
    currentStock: 12,
    reorderPar: 20,
    status: "LOW STOCK",
    category: "SET MEALS [COMBO]"
  },
  {
    id: "meal-c",
    sku: "MLC",
    code: "COMBO 03",
    name: "Meal C: Crispy Chicken Combo",
    description: "Spicy Breast Fillet, Slaw, Pickle, Waffle Fries, Soda",
    price: 299.00,
    currentStock: 55,
    reorderPar: 25,
    status: "ADEQUATE",
    category: "SET MEALS [COMBO]"
  },
  {
    id: "meal-d",
    sku: "MLD",
    code: "COMBO 04",
    name: "Meal D: Veggie Delight Meal",
    description: "Black Bean Patty, Avocado Cream, Onion Rings, Lemonade",
    price: 299.00,
    currentStock: 8,
    reorderPar: 10,
    status: "CRITICAL LOW",
    category: "SET MEALS [COMBO]"
  },
  {
    id: "meal-e",
    sku: "MLE",
    code: "COMBO 05",
    name: "Meal E: Kids Tender Meal",
    description: "4pc Chicken Tenders, Applesauce, Sweet Potato Tots, Milk",
    price: 249.00,
    currentStock: 28,
    reorderPar: 15,
    status: "ADEQUATE",
    category: "SET MEALS [COMBO]"
  },
  {
    id: "meal-f",
    sku: "MLF",
    code: "COMBO 06",
    name: "Meal F: Deluxe Feast",
    description: "Triple Beef, Cheddar Melt, Loaded Tots, Jumbo Shake",
    price: 549.00,
    currentStock: 18,
    reorderPar: 15,
    status: "ADEQUATE",
    category: "SET MEALS [COMBO]"
  }
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: "log-1",
    time: "11:42:04",
    eventType: "STOCK_IN",
    skuName: "Meal C: Crispy Chicken Combo",
    adjustment: "+30",
    operator: "Operator [Supplier]",
    memo: "Batch BT-AM-0798 · Regular Lunch Tray Replenishment"
  },
  {
    id: "log-2",
    time: "11:18:22",
    eventType: "WASTE",
    skuName: "Meal D: Veggie Delight Meal",
    adjustment: "-2",
    operator: "Operator [Supplier]",
    memo: "Dropped / Floor Contamination"
  },
  {
    id: "log-3",
    time: "10:55:10",
    eventType: "STOCK_IN",
    skuName: "Meal A: Classic Burger Combo",
    adjustment: "+40",
    operator: "Operator [Supplier]",
    memo: "Morning Batch BT-0810 Prepped In-House"
  },
  {
    id: "log-4",
    time: "09:30:15",
    eventType: "WASTE",
    skuName: "Meal B: Double Bacon Meal",
    adjustment: "-1",
    operator: "Operator [Supplier]",
    memo: "Damaged Assembly / Wrap Rupture during handoff"
  }
];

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
    note: "Shift drawer awaiting reconciliation with database records."
  }
};
