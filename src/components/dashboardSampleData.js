// Sample data for dashboard values that do not exist in the original dashboard code.
// Totals are aligned with existing values: 120 beds / 38 available, 128 appointments,
// 245 staff including 86 doctors, ₹74.2L MTD revenue, and ₹4,500 in recent activity.

export const formatINR = (value) => `₹${Math.round(value).toLocaleString('en-IN')}`;

export const formatCompactINR = (value) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  return `₹${Math.round(value / 1000)}K`;
};

// 30px sparkline series for the KPI cards.
// Revenue sparkline reuses the existing weeklyRevenue values in SuperAdminDashboard.jsx.
export const kpiSparklineSampleData = {
  occupancy: [54, 58, 61, 60, 66, 69, 68, 72, 74, 76, 79, 82],
  appointments: [92, 104, 98, 112, 108, 119, 115, 121, 118, 124, 122, 128],
  bills: [38, 41, 39, 44, 42, 46, 45, 43, 47, 44, 46, 42],
};

// KPI values that are not present in the original dashboard data.
export const kpiSampleData = {
  revenue: {
    mtd: 7420000, // Existing month meta: "₹74.2L this month"
    lastMonth: 7280000, // November income in yearlyFinanceSampleData
    changePct: 1.9,
  },
  appointments: {
    confirmed: 96,
    pending: 32, // 96 + 32 = 128 (existing Today's Appointments)
  },
  outstandingBills: {
    amount: 486200,
    unpaid: 42,
    overdue: 11,
  },
};

// Row 2: Medicines Stock card.
export const medicinesStockSampleData = {
  lowStock: 24,
  critical: 6,
  expiringIn30Days: 12,
};

// Row 2: Blood Bank card (4x2 tiles).
export const bloodBankSampleData = {
  groups: [
    { group: 'A+', units: 8 },
    { group: 'A-', units: 2 },
    { group: 'B+', units: 6 },
    { group: 'B-', units: 1 },
    { group: 'AB+', units: 4 },
    { group: 'AB-', units: 2 },
    { group: 'O+', units: 12 },
    { group: 'O-', units: 3 },
  ],
  today: 14,
  thisWeek: 86,
};

// Row 3: 12-month income and expense series.
// December income (74,20,000) equals the MTD revenue; December expense matches
// the Expenses row of "Income by Module".
export const yearlyFinanceSampleData = [
  { month: 'Jan', income: 5840000, expense: 4210000 },
  { month: 'Feb', income: 6120000, expense: 4380000 },
  { month: 'Mar', income: 6450000, expense: 4520000 },
  { month: 'Apr', income: 6280000, expense: 4460000 },
  { month: 'May', income: 6610000, expense: 4630000 },
  { month: 'Jun', income: 6840000, expense: 4710000 },
  { month: 'Jul', income: 6590000, expense: 4680000 },
  { month: 'Aug', income: 6970000, expense: 4820000 },
  { month: 'Sep', income: 7130000, expense: 4940000 },
  { month: 'Oct', income: 7060000, expense: 4890000 },
  { month: 'Nov', income: 7280000, expense: 4960000 },
  { month: 'Dec', income: 7420000, expense: 5040000 },
];

// Row 3 donut & Row 5 "Income by Module" share the same values.
// Income sums to ₹74,20,000 (MTD); Last Month sums to ₹72,80,000 (November income).
export const incomeByModuleSampleData = [
  { name: 'OPD', icon: 'opd', color: '#22A06B', income: 2840000, lastMonth: 2790000 },
  { name: 'IPD', icon: 'ipd', color: '#00A99D', income: 2210000, lastMonth: 2160000 },
  { name: 'Pharmacy', icon: 'pharmacy', color: '#2563EB', income: 1060000, lastMonth: 1030000 },
  { name: 'Pathology', icon: 'pathology', color: '#F29D12', income: 480000, lastMonth: 460000 },
  { name: 'Radiology', icon: 'radiology', color: '#E02424', income: 340000, lastMonth: 330000 },
  { name: 'Blood Bank', icon: 'blood', color: '#8B5CF6', income: 190000, lastMonth: 180000 },
  { name: 'Ambulance', icon: 'ambulance', color: '#EC4899', income: 120000, lastMonth: 110000 },
  { name: 'Other', icon: 'other', color: '#64748B', income: 180000, lastMonth: 220000 },
];

export const monthlyExpensesSampleData = {
  income: 7420000, // December income
  expense: 5040000, // December expense
  lastMonthExpense: 4960000, // November expense
};

// Row 4: Missing fields for the existing recentActivities entries (matched by id).
// Action, Detail and Time stay exactly as in the original dashboard data.
export const recentActivityFieldsSampleData = {
  1: { user: 'Reception Desk', module: 'Patients', amount: null },
  2: { user: 'Front Office', module: 'Appointments', amount: null },
  3: { user: 'IPD Desk', module: 'IPD', amount: null },
  4: { user: 'Lab Technician', module: 'Laboratory', amount: null },
  5: { user: 'Billing Desk', module: 'Billing', amount: 4500 },
};

// Row 5: Staff Attendance. Totals add up to 245, including 86 doctors.
export const staffAttendanceSampleData = [
  { role: 'Doctors', total: 86, present: 80 },
  { role: 'Nurses', total: 72, present: 68 },
  { role: 'Technicians', total: 32, present: 30 },
  { role: 'Pharmacy Staff', total: 20, present: 19 },
  { role: 'Admin & Support', total: 27, present: 26 },
  { role: 'Trainees', total: 8, present: 0 },
];
