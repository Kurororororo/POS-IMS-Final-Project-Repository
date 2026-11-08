// QuickBite Initial Mock Data - Exactly matching Figma UI mockups

export const INITIAL_STAFF = {
  cashier: {
    name: "John D.",
    role: "Cashier",
    shiftTime: "02:14:08",
    empId: "EMP-9402"
  },
  manager: {
    name: "Sarah M.",
    role: "Manager",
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
    price: 8.50,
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
    price: 10.50,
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
    price: 9.00,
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
    price: 8.00,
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
    price: 6.50,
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
    price: 12.00,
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
    skuName: "Meal C (Crispy Chicken Combo)",
    adjustment: "+30",
    operator: "SM · Sarah M.",
    memo: "Batch BT-AM-0798 · Regular Lunch Tray Replenishment"
  },
  {
    id: "log-2",
    time: "11:18:22",
    eventType: "WASTE",
    skuName: "Meal D (Veggie Delight Meal)",
    adjustment: "-2",
    operator: "SM · Sarah M.",
    memo: "Dropped / Floor Contamination"
  },
  {
    id: "log-3",
    time: "10:55:10",
    eventType: "STOCK_IN",
    skuName: "Meal A (Classic Cheeseburger Combo)",
    adjustment: "+40",
    operator: "SM · Sarah M.",
    memo: "Morning Batch BT-0810 Prepped In-House"
  },
  {
    id: "log-4",
    time: "09:30:15",
    eventType: "WASTE",
    skuName: "Meal B (Double Bacon Meal)",
    adjustment: "-1",
    operator: "SM · Sarah M.",
    memo: "Damaged Assembly / Wrap Rupture during handoff"
  }
];

export const INITIAL_REPORTS_DATA = {
  kpis: {
    totalSales: 3420.00,
    totalOrdersCompleted: 215,
    averageOrderValue: 15.90,
    cashCollected: 3420.00
  },
  hourlyVolume: [
    { hour: "11A", volume: 180, isPeak: false },
    { hour: "12P", volume: 560, isPeak: false },
    { hour: "1P", volume: 710, isPeak: true },
    { hour: "2P", volume: 390, isPeak: false },
    { hour: "3P", volume: 190, isPeak: false },
    { hour: "4P", volume: 210, isPeak: false },
    { hour: "5P", volume: 340, isPeak: false },
    { hour: "6P", volume: 480, isPeak: false },
    { hour: "7P", volume: 240, isPeak: false },
    { hour: "8P", volume: 120, isPeak: false }
  ],
  salesMix: [
    { name: "Meal A (Classic)", percentage: 40.0, units: 86, color: "#2563eb" },
    { name: "Meal B (Double Bacon)", percentage: 24.2, units: 52, color: "#3b82f6" },
    { name: "Meal C (Crispy Chicken)", percentage: 20.5, units: 44, color: "#60a5fa" },
    { name: "Meal E (Kids Tender)", percentage: 10.7, units: 23, color: "#93c5fd" },
    { name: "Meal D (Veggie Delight)", percentage: 4.6, units: 10, color: "#bfdbfe" }
  ],
  topRankings: [
    { rank: 1, name: "Meal A (Classic Combo)", sku: "SET-001 · 1/4LB BURGER, FRIES, DRINK", unitsSold: 86, unitPrice: 8.50, totalRevenue: 731.00, share: 21.4 },
    { rank: 2, name: "Meal B (Double Bacon Meal)", sku: "SET-002 · DOUBLE PATTY, BACON, LARGE FRIES", unitsSold: 52, unitPrice: 10.50, totalRevenue: 546.00, share: 16.0 },
    { rank: 3, name: "Meal C (Crispy Chicken Combo)", sku: "SET-003 · SPICY TENDER SANDWICH, DRINK", unitsSold: 44, unitPrice: 9.00, totalRevenue: 396.00, share: 11.6 },
    { rank: 4, name: "Meal E (Kids Tender Meal)", sku: "SET-005 · 3PC TENDERS, JUICE BOX, TOY", unitsSold: 23, unitPrice: 6.50, totalRevenue: 149.50, share: 4.4 },
    { rank: 5, name: "Meal D (Veggie Delight)", sku: "SET-004 · PLANT PATTY, GARDEN SALAD, WATER", unitsSold: 10, unitPrice: 8.00, totalRevenue: 80.00, share: 2.3 }
  ],
  shiftReconciliation: {
    batchId: "#842-20250514",
    matchedAmount: 3420.00,
    note: "Physical cash drawer reconciled against terminal journal by Sarah M. [Manager] at 21:00. Zero discrepancy recorded."
  }
};
