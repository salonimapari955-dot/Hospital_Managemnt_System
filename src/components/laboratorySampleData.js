// Made-up Laboratory orders, catalogue tests, reference ranges and results.
// All ranges and values are for testing only. Patients come from the existing
// patientsSampleData and doctors from IPD_CONSULTANT_DOCTORS.

import { patientsSampleData } from './patientsSampleData';
import { IPD_CONSULTANT_DOCTORS } from './patientReportsSampleData';

export const LAB_CATEGORIES = [
  'Haematology',
  'Biochemistry',
  'Microbiology',
  'Clinical Pathology',
  'Histopathology',
];

export const LAB_PRIORITIES = ['STAT', 'Urgent', 'Routine'];

export const LAB_STATUSES = [
  'Ordered',
  'Collected',
  'Processing',
  'Result Entered',
  'Approved',
  'Released',
  'Returned',
];

export const DATE_FILTERS = ['Today', 'Yesterday', 'Last 7 Days', 'All Dates'];
export const ALL_DATES = 'All Dates';

export const SLA_HOURS = { STAT: 2, Urgent: 6, Routine: 24 };
export const PRIORITY_RANK = { STAT: 0, Urgent: 1, Routine: 2 };

export const LAB_STAFF = [
  'Lab Tech Snehal Jadhav',
  'Lab Tech Deepak More',
  'Lab Tech Farah Khan',
  'Microbiologist Ritu Sharma',
  'Pathologist Dr. Meera Iyer',
  'Pathologist Dr. Asha Patil',
];

export const LAB_VERIFIERS = IPD_CONSULTANT_DOCTORS;

export const LAB_SAMPLE_TYPES = [
  'EDTA Whole Blood',
  'Serum',
  'Plasma',
  'Urine',
  'Stool',
  'Blood Culture',
  'Sputum',
  'Tissue Biopsy',
];

export const COMMUNICATION_METHODS = ['Phone Call', 'In-person', 'Intercom', 'Ward Message'];

// Made-up catalogue. Ranges are for testing only and must not be used clinically.
export const LAB_TEST_CATALOGUE = [
  {
    code: 'CBC-HB',
    name: 'Haemoglobin',
    category: 'Haematology',
    sampleType: 'EDTA Whole Blood',
    resultType: 'numeric',
    unit: 'g/dL',
    refLow: 12.0,
    refHigh: 17.5,
    criticalLow: 7.0,
    criticalHigh: 20.0,
    turnaroundHours: 4,
    price: 150,
    active: true,
  },
  {
    code: 'CBC-WBC',
    name: 'Total WBC Count',
    category: 'Haematology',
    sampleType: 'EDTA Whole Blood',
    resultType: 'numeric',
    unit: 'x10^3/uL',
    refLow: 4.0,
    refHigh: 11.0,
    criticalLow: 2.0,
    criticalHigh: 30.0,
    turnaroundHours: 4,
    price: 150,
    active: true,
  },
  {
    code: 'CBC-PLT',
    name: 'Platelet Count',
    category: 'Haematology',
    sampleType: 'EDTA Whole Blood',
    resultType: 'numeric',
    unit: 'x10^3/uL',
    refLow: 150,
    refHigh: 450,
    criticalLow: 50,
    criticalHigh: 1000,
    turnaroundHours: 4,
    price: 150,
    active: true,
  },
  {
    code: 'HCT',
    name: 'Packed Cell Volume',
    category: 'Haematology',
    sampleType: 'EDTA Whole Blood',
    resultType: 'numeric',
    unit: '%',
    refLow: 36,
    refHigh: 52,
    criticalLow: 20,
    criticalHigh: 65,
    turnaroundHours: 4,
    price: 120,
    active: true,
  },
  {
    code: 'BGL',
    name: 'Blood Glucose (Fasting)',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'mg/dL',
    refLow: 70,
    refHigh: 100,
    criticalLow: 45,
    criticalHigh: 400,
    turnaroundHours: 2,
    price: 100,
    active: true,
  },
  {
    code: 'SCr',
    name: 'Serum Creatinine',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'mg/dL',
    refLow: 0.6,
    refHigh: 1.3,
    criticalLow: null,
    criticalHigh: 4.0,
    turnaroundHours: 4,
    price: 180,
    active: true,
  },
  {
    code: 'ALT',
    name: 'Alanine Aminotransferase (ALT)',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'U/L',
    refLow: 7,
    refHigh: 55,
    criticalLow: null,
    criticalHigh: 500,
    turnaroundHours: 6,
    price: 200,
    active: true,
  },
  {
    code: 'K',
    name: 'Serum Potassium',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'mmol/L',
    refLow: 3.5,
    refHigh: 5.1,
    criticalLow: 2.5,
    criticalHigh: 6.5,
    turnaroundHours: 2,
    price: 160,
    active: true,
  },
  {
    code: 'NA',
    name: 'Serum Sodium',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'mmol/L',
    refLow: 136,
    refHigh: 145,
    criticalLow: 120,
    criticalHigh: 160,
    turnaroundHours: 2,
    price: 160,
    active: true,
  },
  {
    code: 'LIP',
    name: 'Serum Lipase',
    category: 'Biochemistry',
    sampleType: 'Serum',
    resultType: 'numeric',
    unit: 'U/L',
    refLow: 13,
    refHigh: 60,
    criticalLow: null,
    criticalHigh: 300,
    turnaroundHours: 6,
    price: 350,
    active: true,
  },
  {
    code: 'BC',
    name: 'Blood Culture',
    category: 'Microbiology',
    sampleType: 'Blood Culture',
    resultType: 'text',
    unit: '',
    options: ['No growth', 'Growth seen', 'Growth - Gram positive cocci', 'Growth - Gram negative bacilli'],
    expectedText: 'No growth',
    abnormalValues: ['Growth seen', 'Growth - Gram positive cocci', 'Growth - Gram negative bacilli'],
    criticalValues: ['Growth - Gram negative bacilli'],
    turnaroundHours: 48,
    price: 600,
    active: true,
  },
  {
    code: 'URINE-C',
    name: 'Urine Culture',
    category: 'Microbiology',
    sampleType: 'Urine',
    resultType: 'text',
    unit: '',
    options: ['No growth', 'Growth seen', 'Growth - Gram negative bacilli'],
    expectedText: 'No growth',
    abnormalValues: ['Growth seen', 'Growth - Gram negative bacilli'],
    criticalValues: ['Growth - Gram negative bacilli'],
    turnaroundHours: 24,
    price: 450,
    active: true,
  },
  {
    code: 'UR-PROT',
    name: 'Urine Protein',
    category: 'Clinical Pathology',
    sampleType: 'Urine',
    resultType: 'text',
    unit: '',
    options: ['Negative', 'Trace', '+1', '+2', '+3'],
    expectedText: 'Negative',
    abnormalValues: ['Trace', '+1', '+2', '+3'],
    criticalValues: ['+3'],
    turnaroundHours: 4,
    price: 120,
    active: true,
  },
  {
    code: 'STOOL-OB',
    name: 'Stool Occult Blood',
    category: 'Clinical Pathology',
    sampleType: 'Stool',
    resultType: 'text',
    unit: '',
    options: ['Negative', 'Positive', 'Positive - Large'],
    expectedText: 'Negative',
    abnormalValues: ['Positive', 'Positive - Large'],
    criticalValues: ['Positive - Large'],
    turnaroundHours: 6,
    price: 180,
    active: true,
  },
  {
    code: 'BIOP',
    name: 'Biopsy Histopathology',
    category: 'Histopathology',
    sampleType: 'Tissue Biopsy',
    resultType: 'text',
    unit: '',
    options: ['Benign', 'Atypical', 'Malignant'],
    expectedText: 'Benign',
    abnormalValues: ['Atypical', 'Malignant'],
    criticalValues: ['Malignant'],
    turnaroundHours: 72,
    price: 1200,
    active: true,
  },
];

export const TEST_BY_CODE = Object.fromEntries(LAB_TEST_CATALOGUE.map((test) => [test.code, test]));

export function referenceRangeText(test) {
  if (!test) return '';
  if (test.resultType === 'text') return test.expectedText || '';
  const low = test.refLow ?? '-';
  const high = test.refHigh ?? '-';
  return test.unit ? `${low} - ${high} ${test.unit}` : `${low} - ${high}`;
}

export function classifyLabResult(test, rawValue, forcedFlag = 'Auto') {
  const value = String(rawValue ?? '').trim();
  if (!value) return { flag: '', abnormal: false, critical: false };

  let abnormal;
  let critical = false;
  if (test?.resultType === 'text') {
    const upper = value.toUpperCase();
    critical = (test.criticalValues || []).some((item) => item.toUpperCase() === upper);
    abnormal = critical || (test.abnormalValues || []).some((item) => item.toUpperCase() === upper)
      || (test.expectedText ? test.expectedText.toUpperCase() !== upper : false);
  } else {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) {
      abnormal = true;
    } else {
      critical = (test?.criticalLow != null && numeric <= test.criticalLow)
        || (test?.criticalHigh != null && numeric >= test.criticalHigh);
      abnormal = critical || (test?.refLow != null && numeric < test.refLow)
        || (test?.refHigh != null && numeric > test.refHigh);
    }
  }

  const autoFlag = critical ? 'Critical' : abnormal ? 'Abnormal' : 'Normal';
  const flag = ['Normal', 'Abnormal', 'Critical'].includes(forcedFlag) ? forcedFlag : autoFlag;
  return {
    flag,
    abnormal: flag === 'Abnormal' || flag === 'Critical' || abnormal,
    critical: flag === 'Critical' || critical,
  };
}

export function todayISO() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateOf(value) {
  return String(value || '').slice(0, 10);
}

export function localInput(date, withSeconds = false) {
  const pad = (value) => String(value).padStart(2, '0');
  const seconds = withSeconds ? `:${pad(date.getSeconds())}` : '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}${seconds}`;
}

export function nowLocalInput() {
  return localInput(new Date());
}

export function formatDateTime(value) {
  if (!value) return '-';
  const [date, time] = String(value).split('T');
  if (!date) return String(value);
  return `${date} ${String(time || '').slice(0, 5)}`;
}

export function minutesAgoToday(minutes) {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 1);
  const candidate = new Date(now.getTime() - minutes * 60000);
  const chosen = candidate < midnight
    ? new Date(Math.max(midnight.getTime(), now.getTime() - 1000))
    : candidate;
  return localInput(chosen, true);
}

export function hoursFromNow(hours) {
  return localInput(new Date(Date.now() + hours * 3600000), true);
}

export function minutesFromNow(minutes) {
  return localInput(new Date(Date.now() + minutes * 60000), true);
}

function shiftDateISO(iso, deltaDays) {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + deltaDays);
  return localInput(date).slice(0, 10);
}

export function matchesDateFilter(order, filter) {
  if (filter === ALL_DATES) return true;
  const orderDate = dateOf(order.orderedAt);
  const today = todayISO();
  if (filter === 'Today') return orderDate === today;
  if (filter === 'Yesterday') return orderDate === shiftDateISO(today, -1);
  if (filter === 'Last 7 Days') {
    const start = shiftDateISO(today, -6);
    return orderDate >= start && orderDate <= today;
  }
  return true;
}

export function isDelayedOrder(order) {
  if (['Approved', 'Released'].includes(order.status)) return false;
  const due = Date.parse(order.dueAt);
  return Number.isFinite(due) && Date.now() > due;
}

export function orderCategories(codes) {
  const categories = [...new Set(codes.map((code) => TEST_BY_CODE[code]?.category).filter(Boolean))];
  if (categories.length === 0) return '-';
  if (categories.length === 1) return categories[0];
  return 'Multiple categories';
}

export function orderTestNames(codes) {
  return codes.map((code) => TEST_BY_CODE[code]?.name || code);
}

export function hasCriticalResult(order) {
  return Object.values(order.results || {}).some((entry) => entry.critical);
}

export function hasAbnormalResult(order) {
  return Object.values(order.results || {}).some((entry) => entry.abnormal);
}

export function resultSummary(order) {
  if (['Approved', 'Released'].includes(order.status)) {
    const entries = Object.values(order.results || {});
    const critical = entries.filter((entry) => entry.critical).length;
    const abnormal = entries.filter((entry) => entry.abnormal).length;
    if (critical > 0) return `${critical} Critical`;
    if (abnormal > 0) return `${abnormal} Abnormal`;
    return 'Normal';
  }
  if (order.status === 'Result Entered' || order.status === 'Returned') {
    const entries = Object.values(order.results || {});
    const critical = entries.filter((entry) => entry.critical).length;
    const abnormal = entries.filter((entry) => entry.abnormal).length;
    if (critical > 0) return `${critical} Critical`;
    if (abnormal > 0) return `${abnormal} Abnormal`;
    return 'Awaiting review';
  }
  return 'Pending';
}

export function nextLabOrderId(orders) {
  const max = orders.reduce((current, order) => {
    const numeric = Number(String(order.id || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > current ? numeric : current;
  }, 26000);
  return `LAB-${max + 1}`;
}

export function nextSampleId(sampleId) {
  const numeric = Number(String(sampleId || '').replace(/\D/g, ''));
  return `SMP-${(Number.isFinite(numeric) ? numeric : 26000) + 1}`;
}

export function nextAlertId(alerts) {
  const max = (alerts || []).reduce((current, alert) => {
    const numeric = Number(String(alert.id || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > current ? numeric : current;
  }, 9000);
  return `CRA-${max + 1}`;
}

export function makeBarcodeValue(sampleId) {
  return String(sampleId || '').replace(/[^A-Z0-9-]/gi, '').toUpperCase();
}

export function timeRemainingText(dueAt) {
  if (!dueAt) return '-';
  const diffMs = Date.parse(dueAt) - Date.now();
  const abs = Math.abs(diffMs);
  const mins = Math.floor(abs / 60000);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  const label = hrs > 0 ? `${hrs}h ${remMins}m` : `${remMins}m`;
  return diffMs < 0 ? `Overdue by ${label}` : `${label} remaining`;
}

export function isOverdue(dueAt) {
  const t = Date.parse(dueAt);
  return Number.isFinite(t) && t < Date.now();
}

function buildResults(entries, catalogueByCode = null) {
  const results = {};
  entries.forEach(({ code, value, flag }) => {
    const test = (catalogueByCode && catalogueByCode[code]) || TEST_BY_CODE[code];
    if (!test) return;
    const classified = classifyLabResult(test, value, flag || 'Auto');
    results[code] = {
      value: String(value),
      unit: test.unit || '',
      referenceRange: referenceRangeText(test),
      flag: classified.flag,
      abnormal: classified.abnormal,
      critical: classified.critical,
    };
  });
  return results;
}

function makeOrder({
  id,
  patientId,
  doctor,
  priority,
  codes,
  status,
  orderedAt = minutesAgoToday(120),
  dueAt,
  delayed = false,
  sample = null,
  processing = null,
  results = {},
  resultAt = null,
  resultEnteredBy = null,
  approvedAt = null,
  approvedBy = null,
  releasedAt = null,
  releasedBy = null,
  returnedReason = '',
  versions = [],
  currentVersion = 0,
  history = null,
}) {
  const patient = patientsSampleData.find((item) => item.id === patientId);
  const computedDueAt = delayed
    ? minutesAgoToday(20)
    : (dueAt || hoursFromNow(SLA_HOURS[priority]));
  const defaultHistory = [
    { action: 'Order placed', user: 'Reception Desk', at: orderedAt, reason: '' },
  ];
  if (sample && !sample.rejected) {
    defaultHistory.push({
      action: 'Sample collected',
      user: sample.collectedBy,
      at: sample.collectedAt,
      reason: `${sample.sampleId} | ${sample.type}`,
    });
  }
  if (sample && sample.rejected) {
    defaultHistory.push({
      action: 'Sample rejected',
      user: sample.rejectedBy || sample.collectedBy,
      at: sample.rejectedAt || sample.collectedAt,
      reason: sample.rejectionReason || '',
    });
  }
  if (processing) {
    defaultHistory.push({
      action: 'Sample received for processing',
      user: processing.technician,
      at: processing.receivedAt || processing.startedAt,
      reason: '',
    });
    if (processing.startedAt) {
      defaultHistory.push({
        action: 'Processing started',
        user: processing.technician,
        at: processing.startedAt,
        reason: '',
      });
    }
  }
  if (Object.keys(results).length > 0 && resultAt) {
    defaultHistory.push({
      action: status === 'Returned' ? 'Result returned' : 'Result entered',
      user: resultEnteredBy || LAB_STAFF[0],
      at: resultAt,
      reason: status === 'Returned' ? returnedReason : '',
    });
  }
  if (status === 'Returned' && returnedReason) {
    // reason already recorded on result entry/return action in history builder above when needed
  }
  if (approvedAt) {
    defaultHistory.push({
      action: 'Result approved',
      user: approvedBy || LAB_VERIFIERS[0],
      at: approvedAt,
      reason: '',
    });
  }
  if (releasedAt) {
    defaultHistory.push({
      action: 'Report released',
      user: releasedBy || 'Reception Desk',
      at: releasedAt,
      reason: '',
    });
  }

  return {
    id,
    patientId,
    patientName: patient?.name || patientId,
    doctor,
    priority,
    testCodes: codes,
    status,
    orderedAt,
    dueAt: computedDueAt,
    sample,
    processing,
    results,
    resultAt,
    resultEnteredBy,
    approvedAt,
    approvedBy,
    releasedAt,
    releasedBy,
    returnedReason,
    versions,
    currentVersion,
    history: history || defaultHistory,
  };
}

export const laboratoryOrdersSampleData = [
  makeOrder({
    id: 'LAB-26001',
    patientId: 'PAT-1001',
    doctor: IPD_CONSULTANT_DOCTORS[0],
    priority: 'STAT',
    codes: ['CBC-HB', 'BGL', 'K'],
    status: 'Ordered',
    orderedAt: minutesAgoToday(190),
    delayed: true,
  }),
  makeOrder({
    id: 'LAB-26002',
    patientId: 'PAT-1002',
    doctor: IPD_CONSULTANT_DOCTORS[1],
    priority: 'Urgent',
    codes: ['CBC-WBC', 'BC'],
    status: 'Ordered',
    orderedAt: minutesAgoToday(35),
  }),
  makeOrder({
    id: 'LAB-26003',
    patientId: 'PAT-1003',
    doctor: IPD_CONSULTANT_DOCTORS[2],
    priority: 'Routine',
    codes: ['URINE-C', 'UR-PROT'],
    status: 'Collected',
    orderedAt: minutesAgoToday(60),
    sample: {
      type: 'Urine',
      sampleId: 'SMP-26003',
      collectedBy: LAB_STAFF[0],
      collectedAt: minutesAgoToday(45),
      rejected: false,
      rejectionReason: '',
    },
  }),
  makeOrder({
    id: 'LAB-26004',
    patientId: 'PAT-1004',
    doctor: IPD_CONSULTANT_DOCTORS[3],
    priority: 'STAT',
    codes: ['CBC-HB', 'SCr', 'K'],
    status: 'Processing',
    orderedAt: minutesAgoToday(95),
    sample: {
      type: 'EDTA Whole Blood',
      sampleId: 'SMP-26004',
      collectedBy: LAB_STAFF[0],
      collectedAt: minutesAgoToday(80),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[2],
      receivedAt: minutesAgoToday(75),
      startedAt: minutesAgoToday(70),
    },
  }),
  makeOrder({
    id: 'LAB-26005',
    patientId: 'PAT-1006',
    doctor: IPD_CONSULTANT_DOCTORS[4],
    priority: 'Urgent',
    codes: ['BGL', 'ALT', 'NA'],
    status: 'Result Entered',
    orderedAt: minutesAgoToday(120),
    sample: {
      type: 'Serum',
      sampleId: 'SMP-26005',
      collectedBy: LAB_STAFF[1],
      collectedAt: minutesAgoToday(100),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[1],
      receivedAt: minutesAgoToday(95),
      startedAt: minutesAgoToday(90),
    },
    results: buildResults([
      { code: 'BGL', value: '92' },
      { code: 'ALT', value: '44' },
      { code: 'NA', value: '140' },
    ]),
    resultAt: minutesAgoToday(20),
    resultEnteredBy: LAB_STAFF[1],
  }),
  makeOrder({
    id: 'LAB-26006',
    patientId: 'PAT-1007',
    doctor: IPD_CONSULTANT_DOCTORS[5],
    priority: 'Routine',
    codes: ['BC', 'CBC-PLT', 'HCT'],
    status: 'Processing',
    orderedAt: minutesAgoToday(210),
    sample: {
      type: 'Blood Culture',
      sampleId: 'SMP-26006',
      collectedBy: LAB_STAFF[2],
      collectedAt: minutesAgoToday(180),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[3],
      receivedAt: minutesAgoToday(170),
      startedAt: minutesAgoToday(165),
    },
  }),
  makeOrder({
    id: 'LAB-26007',
    patientId: 'PAT-1008',
    doctor: IPD_CONSULTANT_DOCTORS[0],
    priority: 'STAT',
    codes: ['K', 'BGL'],
    status: 'Result Entered',
    orderedAt: minutesAgoToday(70),
    sample: {
      type: 'Serum',
      sampleId: 'SMP-26007',
      collectedBy: LAB_STAFF[0],
      collectedAt: minutesAgoToday(60),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[0],
      receivedAt: minutesAgoToday(58),
      startedAt: minutesAgoToday(55),
    },
    results: buildResults([
      { code: 'K', value: '6.8' },
      { code: 'BGL', value: '88' },
    ]),
    resultAt: minutesAgoToday(15),
    resultEnteredBy: LAB_STAFF[0],
  }),
  makeOrder({
    id: 'LAB-26008',
    patientId: 'PAT-1005',
    doctor: IPD_CONSULTANT_DOCTORS[2],
    priority: 'Urgent',
    codes: ['SCr', 'NA'],
    status: 'Approved',
    orderedAt: minutesAgoToday(240),
    sample: {
      type: 'Serum',
      sampleId: 'SMP-26008',
      collectedBy: LAB_STAFF[1],
      collectedAt: minutesAgoToday(220),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[1],
      receivedAt: minutesAgoToday(215),
      startedAt: minutesAgoToday(210),
    },
    results: buildResults([
      { code: 'SCr', value: '1.1' },
      { code: 'NA', value: '141' },
    ]),
    resultAt: minutesAgoToday(60),
    resultEnteredBy: LAB_STAFF[1],
    approvedAt: minutesAgoToday(30),
    approvedBy: IPD_CONSULTANT_DOCTORS[2],
    versions: [
      {
        version: 1,
        results: buildResults([
          { code: 'SCr', value: '1.1' },
          { code: 'NA', value: '141' },
        ]),
        user: IPD_CONSULTANT_DOCTORS[2],
        at: minutesAgoToday(30),
        reason: 'Original approved result',
      },
    ],
    currentVersion: 1,
  }),
  makeOrder({
    id: 'LAB-26009',
    patientId: 'PAT-1009',
    doctor: IPD_CONSULTANT_DOCTORS[1],
    priority: 'Routine',
    codes: ['CBC-HB', 'CBC-WBC'],
    status: 'Released',
    orderedAt: minutesAgoToday(300),
    sample: {
      type: 'EDTA Whole Blood',
      sampleId: 'SMP-26009',
      collectedBy: LAB_STAFF[2],
      collectedAt: minutesAgoToday(280),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[2],
      receivedAt: minutesAgoToday(275),
      startedAt: minutesAgoToday(270),
    },
    results: buildResults([
      { code: 'CBC-HB', value: '13.2' },
      { code: 'CBC-WBC', value: '7.8' },
    ]),
    resultAt: minutesAgoToday(120),
    resultEnteredBy: LAB_STAFF[2],
    approvedAt: minutesAgoToday(90),
    approvedBy: IPD_CONSULTANT_DOCTORS[1],
    releasedAt: minutesAgoToday(70),
    releasedBy: 'Reception Desk',
    versions: [
      {
        version: 1,
        results: buildResults([
          { code: 'CBC-HB', value: '13.2' },
          { code: 'CBC-WBC', value: '7.8' },
        ]),
        user: IPD_CONSULTANT_DOCTORS[1],
        at: minutesAgoToday(90),
        reason: 'Original approved result',
      },
    ],
    currentVersion: 1,
  }),
  makeOrder({
    id: 'LAB-26010',
    patientId: 'PAT-1010',
    doctor: IPD_CONSULTANT_DOCTORS[4],
    priority: 'Urgent',
    codes: ['LIP', 'ALT'],
    status: 'Returned',
    orderedAt: minutesAgoToday(150),
    sample: {
      type: 'Serum',
      sampleId: 'SMP-26010',
      collectedBy: LAB_STAFF[1],
      collectedAt: minutesAgoToday(130),
      rejected: false,
      rejectionReason: '',
    },
    processing: {
      technician: LAB_STAFF[1],
      receivedAt: minutesAgoToday(125),
      startedAt: minutesAgoToday(120),
    },
    results: buildResults([
      { code: 'LIP', value: '55' },
      { code: 'ALT', value: '40' },
    ]),
    resultAt: minutesAgoToday(50),
    resultEnteredBy: LAB_STAFF[1],
    returnedReason: 'Please recheck lipase value; comment missing for borderline result.',
  }),
];

export const laboratoryCriticalAlertsSampleData = [
  {
    id: 'CRA-9001',
    orderId: 'LAB-26007',
    patientId: 'PAT-1008',
    patientName: patientsSampleData.find((p) => p.id === 'PAT-1008')?.name || 'PAT-1008',
    doctor: IPD_CONSULTANT_DOCTORS[0],
    testCode: 'K',
    testName: 'Serum Potassium',
    value: '6.8',
    unit: 'mmol/L',
    flaggedAt: minutesAgoToday(15),
    notifiedTo: '',
    notifiedBy: '',
    method: '',
    notifiedAt: '',
    acknowledgedAt: '',
    acknowledgedBy: '',
    escalatedTo: '',
    escalatedAt: '',
    escalationMethod: '',
    escalationNote: '',
    history: [
      { action: 'Critical alert raised', user: LAB_STAFF[0], at: minutesAgoToday(15), reason: 'K = 6.8 mmol/L (critical high)' },
    ],
  },
];
