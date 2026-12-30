import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DashboardHeader from './DashboardHeader';
import {
  classifyLabResult,
  COMMUNICATION_METHODS,
  DATE_FILTERS,
  formatDateTime,
  hasCriticalResult,
  hoursFromNow,
  isDelayedOrder,
  isOverdue,
  LAB_CATEGORIES,
  LAB_PRIORITIES,
  LAB_SAMPLE_TYPES,
  LAB_STAFF,
  LAB_TEST_CATALOGUE,
  LAB_VERIFIERS,
  laboratoryCriticalAlertsSampleData,
  laboratoryOrdersSampleData,
  makeBarcodeValue,
  matchesDateFilter,
  nextAlertId,
  nextLabOrderId,
  nextSampleId,
  nowLocalInput,
  orderCategories,
  orderTestNames,
  PRIORITY_RANK,
  referenceRangeText,
  resultSummary,
  SLA_HOURS,
  timeRemainingText,
  todayISO,
} from './laboratorySampleData';
import '../styles/PatientsPage.css';
import '../styles/Laboratory.css';

const TABS = [
  { id: 'all', label: 'All Orders', placeholder: 'Search order, patient, test, doctor or status...' },
  { id: 'collection', label: 'Sample Collection', placeholder: 'Search orders pending collection or recollection...' },
  { id: 'processing', label: 'Processing', placeholder: 'Search collected or processing orders...' },
  { id: 'result', label: 'Result Entry', placeholder: 'Search orders ready for result entry...' },
  { id: 'review', label: 'Review & Approval', placeholder: 'Search orders awaiting review...' },
  { id: 'release', label: 'Report Release', placeholder: 'Search approved or released reports...' },
  { id: 'critical', label: 'Critical Results', placeholder: 'Search critical alerts...' },
  { id: 'catalogue', label: 'Test Catalogue', placeholder: 'Search test code, name, category or sample...' },
];

const QUICK_FILTER_LABELS = {
  pending: 'Pending Orders',
  processing: 'Processing',
  awaiting: 'Awaiting Approval',
  delayed: 'Delayed',
  criticalUnacked: 'Critical Unacknowledged',
};

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);
const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);
const KebabIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="19" r="1.7" />
  </svg>
);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTimeDisplay(value) {
  if (!value) return '-';
  const raw = String(value);
  const d = new Date(raw.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return raw.slice(0, 16).replace('T', ' ');
  const day = d.getDate();
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const time = d.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${day} ${month}, ${time.replace(' ', ' ')}`;
}

function formatTimeOnly(value) {
  if (!value) return '-';
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(' ', '\u00A0');
}

function delayText(dueAt) {
  if (!dueAt) return '';
  const diffMs = Date.now() - Date.parse(dueAt);
  if (!Number.isFinite(diffMs) || diffMs <= 0) return '';
  const mins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs > 0 && rem > 0) return `Delayed by ${hrs}h ${rem}m`;
  if (hrs > 0) return `Delayed by ${hrs}h`;
  return `Delayed by ${rem}m`;
}

function dueText(order) {
  if (isDelayedOrder(order)) return delayText(order.dueAt) || 'Delayed';
  if (!order.dueAt) return '-';
  return `Due ${formatTimeOnly(order.dueAt)}`;
}

function displayFlag(test, rawValue) {
  const value = String(rawValue ?? '').trim();
  if (!value) return '';
  if (test?.resultType === 'text') {
    const upper = value.toUpperCase();
    const critical = (test.criticalValues || []).some((i) => i.toUpperCase() === upper);
    if (critical) return 'Critical';
    const abnormal = (test.abnormalValues || []).some((i) => i.toUpperCase() === upper)
      || (test.expectedText ? test.expectedText.toUpperCase() !== upper : false);
    if (!abnormal) return 'Normal';
    return 'Abnormal';
  }
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  if ((test?.criticalLow != null && n <= test.criticalLow) || (test?.criticalHigh != null && n >= test.criticalHigh)) return 'Critical';
  if (test?.refLow != null && n < test.refLow) return 'Low';
  if (test?.refHigh != null && n > test.refHigh) return 'High';
  return 'Normal';
}
function FieldError({ message }) {
  return message ? <em className="lab-field-error">{message}</em> : null;
}
function byNewest(a, b) {
  return (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3)
    || Number(isDelayedOrder(b)) - Number(isDelayedOrder(a))
    || String(a.orderedAt).localeCompare(String(b.orderedAt));
}
function buildResultFormState(order, catalogueByCode) {
  const state = {};
  (order.testCodes || []).forEach((code) => {
    const test = catalogueByCode[code];
    const saved = order.results?.[code];
    state[code] = {
      value: saved?.value || '',
      unit: saved?.unit ?? test?.unit ?? '',
      referenceRange: saved?.referenceRange || referenceRangeText(test),
      flag: saved?.flag || 'Auto',
    };
  });
  return state;
}
function barcodeBars(value) {
  // Simple deterministic visual barcode (not for real scanners). Encodes chars as bar widths.
  const str = makeBarcodeValue(value || 'SMP-0');
  const pattern = [];
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    const bits = (code % 7) + 1;
    pattern.push(bits % 3 === 0 ? 3 : bits % 2 === 0 ? 2 : 1);
    pattern.push((code % 2 === 0) ? 1 : 2);
  }
  let x = 10;
  const bars = [];
  for (let i = 0; i < pattern.length; i += 1) {
    const w = pattern[i];
    if (i % 2 === 0) bars.push({ x, w, h: 60 });
    x += w;
  }
  const width = Math.max(220, x + 10);
  const rects = bars.map((b, idx) => `<rect x="${b.x}" y="10" width="${b.w}" height="${b.h}" fill="#0F172A" />`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="90" viewBox="0 0 ${width} 90" role="img" aria-label="Barcode ${escapeHtml(str)}"><rect width="${width}" height="90" fill="#FFFFFF"/>${rects}<text x="${width / 2}" y="84" text-anchor="middle" font-family="Consolas, monospace" font-size="12" fill="#0F172A">${escapeHtml(str)}</text></svg>`;
}

export default function LaboratoryPage({ patients = [] }) {
  const [orders, setOrders] = useState(laboratoryOrdersSampleData);
  const [catalogue, setCatalogue] = useState(LAB_TEST_CATALOGUE);
  const [criticalAlerts, setCriticalAlerts] = useState(laboratoryCriticalAlertsSampleData);
  const [dateFilter, setDateFilter] = useState('Today');
  const [activeTab, setActiveTab] = useState('all');
  const [quickFilter, setQuickFilter] = useState('');
  const [selectedCard, setSelectedCard] = useState('allOrders');
  const [search, setSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [openActionMenu, setOpenActionMenu] = useState(null);
  const tabsRef = useRef(null);

  const patientMap = useMemo(() => new Map(patients.map((p) => [p.id, p])), [patients]);
  const catalogueByCode = useMemo(() => Object.fromEntries(catalogue.map((t) => [t.code, t])), [catalogue]);
  const activeCatalogue = useMemo(() => catalogue.filter((t) => t.active !== false), [catalogue]);

  const patientNameOf = useCallback((order) => patientMap.get(order.patientId)?.name || order.patientName || order.patientId, [patientMap]);
  const doctorName = (order) => order.doctor || '-';

  const sortedOrders = useMemo(() => [...orders].sort(byNewest), [orders]);
  const dateOrders = useMemo(() => sortedOrders.filter((o) => matchesDateFilter(o, dateFilter)), [sortedOrders, dateFilter]);

  const isUnackedCritical = (a) => !a.acknowledgedAt;
  const isOverdueUnacked = (a) => isUnackedCritical(a) && (Date.now() - Date.parse(a.flaggedAt || 0) > 15 * 60000);

  const kpis = useMemo(() => [
    { id: 'allOrders', label: 'All Orders', value: dateOrders.length, tone: 'neutral' },
    { id: 'pending', label: 'Pending Orders', value: dateOrders.filter((r) => ['Ordered', 'Returned'].includes(r.status)).length, tone: 'neutral' },
    { id: 'processing', label: 'Processing', value: dateOrders.filter((r) => ['Collected', 'Processing'].includes(r.status)).length, tone: 'neutral' },
    { id: 'awaiting', label: 'Awaiting Approval', value: dateOrders.filter((r) => r.status === 'Result Entered').length, tone: 'neutral' },
    { id: 'delayed', label: 'Delayed', value: dateOrders.filter(isDelayedOrder).length, tone: 'amber' },
    { id: 'criticalUnacked', label: 'Critical Unacknowledged', value: criticalAlerts.filter(isUnackedCritical).length, tone: 'critical' },
  ], [dateOrders, criticalAlerts]);

  const matchesQuickFilter = useCallback((order, key) => {
    if (!key) return true;
    if (key === 'pending') return ['Ordered', 'Returned'].includes(order.status);
    if (key === 'processing') return ['Collected', 'Processing'].includes(order.status);
    if (key === 'awaiting') return order.status === 'Result Entered';
    if (key === 'delayed') return isDelayedOrder(order);
    if (key === 'criticalUnacked') return criticalAlerts.some((a) => a.orderId === order.id && isUnackedCritical(a));
    return true;
  }, [criticalAlerts]);

  const matchesTab = (order, tab) => {
    if (tab === 'collection') return order.status === 'Ordered' || (order.sample && order.sample.rejected && order.status === 'Ordered');
    if (tab === 'processing') return ['Collected', 'Processing'].includes(order.status);
    if (tab === 'result') return ['Processing', 'Returned'].includes(order.status);
    if (tab === 'review') return order.status === 'Result Entered';
    if (tab === 'release') return ['Approved', 'Released'].includes(order.status);
    return true;
  };

  const tabRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (activeTab === 'catalogue') {
      const rows = catalogue.filter((t) => {
        if (!query) return true;
        return [t.code, t.name, t.category, t.sampleType, t.unit, t.active === false ? 'inactive' : 'active']
          .join(' ').toLowerCase().includes(query);
      });
      return rows;
    }
    if (activeTab === 'critical') {
      const rows = criticalAlerts
        .filter((a) => (dateFilter === 'All Dates' ? true : matchesDateFilter({ orderedAt: a.flaggedAt }, dateFilter)))
        .filter((a) => {
          if (!query) return true;
          return [a.id, a.orderId, a.patientName, a.patientId, a.testName, a.testCode, a.value, a.doctor, a.notifiedTo, a.acknowledgedBy, a.escalatedTo, isUnackedCritical(a) ? 'unacknowledged' : 'acknowledged']
            .join(' ').toLowerCase().includes(query);
        })
        .sort((a, b) => Number(isUnackedCritical(b)) - Number(isUnackedCritical(a)) || String(b.flaggedAt).localeCompare(String(a.flaggedAt)));
      return rows;
    }
    const rows = dateOrders
      .filter((order) => matchesTab(order, activeTab) && matchesQuickFilter(order, quickFilter))
      .map((order) => {
        const name = patientNameOf(order);
        return {
          ...order,
          patientNameDisplay: name,
          searchText: [
            order.id, name, order.patientId, ...orderTestNames(order.testCodes),
            ...order.testCodes, orderCategories(order.testCodes), order.doctor, order.priority, order.status,
            resultSummary(order), order.sample?.sampleId || '', order.returnedReason || '', order.processing?.technician || '',
          ].join(' ').toLowerCase(),
        };
      });
    return query ? rows.filter((r) => r.searchText.includes(query)) : rows;
  }, [activeTab, search, catalogue, criticalAlerts, dateFilter, dateOrders, quickFilter, matchesQuickFilter, patientNameOf]);

  const totalPages = Math.max(1, Math.ceil(tabRows.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageRows = tabRows.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const resetPaging = () => setPage(1);
  const updateField = (name, value) => {
    setForm((c) => ({ ...c, [name]: value }));
    setErrors((c) => ({ ...c, [name]: '' }));
  };
  const updateResultField = (code, field, value) => {
    setForm((c) => ({ ...c, results: { ...(c.results || {}), [code]: { ...(c.results?.[code] || {}), [field]: value } } }));
    setErrors((c) => ({ ...c, [`result-${code}`]: '' }));
  };

  const closeModal = useCallback(() => {
    setModal(null);
    setForm({});
    setErrors({});
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { if (modal) closeModal(); setOpenActionMenu(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, closeModal]);

  useEffect(() => {
    const close = (e) => { if (!e.target.closest('.lab-action-menu-wrap')) setOpenActionMenu(null); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const openModal = (type, extra = {}) => {
    const order = extra.order;
    setModal({ type, ...extra });
    setErrors({});
    setNotice('');
    if (type === 'newOrder') {
      setForm({ patientId: '', doctor: LAB_VERIFIERS[0], priority: 'Routine', category: 'All Categories', testCodes: [] });
    } else if (type === 'collect') {
      const usedIds = orders.flatMap((r) => [r.sample?.sampleId, ...(r.sampleHistory || []).map((s) => s.sampleId)]).filter(Boolean);
      const last = usedIds.sort((a, b) => Number(String(a).replace(/\D/g, '')) - Number(String(b).replace(/\D/g, ''))).pop();
      setForm({ sampleType: catalogueByCode[order.testCodes[0]]?.sampleType || LAB_SAMPLE_TYPES[0], sampleId: nextSampleId(last || 'SMP-26000'), collectedBy: LAB_STAFF[0], collectedAt: nowLocalInput() });
    } else if (type === 'rejectSample') {
      setForm({ rejectedBy: LAB_STAFF[0], rejectedAt: nowLocalInput(), reason: '' });
    } else if (type === 'processing') {
      setForm({ technician: order?.processing?.technician || LAB_STAFF[0], receivedAt: order?.processing?.receivedAt || nowLocalInput(), startedAt: order?.processing?.startedAt || nowLocalInput() });
    } else if (type === 'result') {
      setForm({ results: buildResultFormState(order, catalogueByCode), resultEnteredBy: LAB_STAFF[0], resultAt: nowLocalInput() });
    } else if (type === 'review') {
      setForm({ decision: 'Approve', approvedBy: order?.doctor || LAB_VERIFIERS[0], reason: '' });
    } else if (type === 'release') {
      setForm({ releasedBy: 'Reception Desk', releasedAt: nowLocalInput() });
    } else if (type === 'amend') {
      setForm({ results: buildResultFormState(order, catalogueByCode), amendedBy: LAB_STAFF[0], amendedAt: nowLocalInput(), reason: '' });
    } else if (type === 'notifyCritical') {
      const alert = extra.alert;
      setForm({ notifiedTo: alert?.notifiedTo || order?.doctor || '', notifiedBy: alert?.notifiedBy || 'Reception Desk', method: alert?.method || COMMUNICATION_METHODS[0], notifiedAt: alert?.notifiedAt || nowLocalInput(), note: '' });
    } else if (type === 'ackCritical') {
      const alert = extra.alert;
      setForm({ acknowledgedBy: alert?.notifiedTo || order?.doctor || '', acknowledgedAt: nowLocalInput(), acknowledgementNote: '' });
    } else if (type === 'escalateCritical') {
      const alert = extra.alert;
      setForm({ escalatedTo: '', escalationMethod: COMMUNICATION_METHODS[0], escalatedAt: nowLocalInput(), escalatedBy: 'Reception Desk', escalationNote: '' });
    } else if (type === 'testForm') {
      const test = extra.test;
      setForm(test ? {
        code: test.code, originalCode: test.code, name: test.name, category: test.category, sampleType: test.sampleType,
        resultType: test.resultType, unit: test.unit || '', refLow: test.refLow ?? '', refHigh: test.refHigh ?? '',
        criticalLow: test.criticalLow ?? '', criticalHigh: test.criticalHigh ?? '', options: (test.options || []).join(', '),
        expectedText: test.expectedText || '', abnormalValues: (test.abnormalValues || []).join(', '), criticalValues: (test.criticalValues || []).join(', '),
        turnaroundHours: test.turnaroundHours ?? '', price: test.price ?? '', active: test.active !== false,
      } : {
        code: '', originalCode: '', name: '', category: LAB_CATEGORIES[0], sampleType: LAB_SAMPLE_TYPES[0], resultType: 'numeric',
        unit: '', refLow: '', refHigh: '', criticalLow: '', criticalHigh: '', options: '', expectedText: '', abnormalValues: '', criticalValues: '',
        turnaroundHours: 4, price: 0, active: true,
      });
    } else {
      setForm({});
    }
  };

  const appendHistory = (order, entry) => ({ ...order, history: [...(order.history || []), entry] });

  const validate = () => {
    const e = {};
    if (modal.type === 'newOrder') {
      if (!form.patientId) e.patientId = 'Select a patient.';
      if (!form.doctor) e.doctor = 'Select the ordering doctor.';
      if (!form.priority) e.priority = 'Select a priority.';
      if (!form.testCodes || form.testCodes.length === 0) e.testCodes = 'Select at least one test.';
    } else if (modal.type === 'collect') {
      if (!form.sampleType) e.sampleType = 'Select a sample type.';
      if (!String(form.sampleId || '').trim()) e.sampleId = 'Enter a sample ID.';
      else if (orders.some((r) => r.id !== modal.order.id && (r.sample?.sampleId === String(form.sampleId).trim() || (r.sampleHistory || []).some((s) => s.sampleId === String(form.sampleId).trim())))) e.sampleId = 'This sample ID is already in use.';
      if (!form.collectedBy) e.collectedBy = 'Select who collected the sample.';
      if (!form.collectedAt) e.collectedAt = 'Select collection time.';
    } else if (modal.type === 'rejectSample') {
      if (!form.rejectedBy) e.rejectedBy = 'Select who rejected the sample.';
      if (!form.rejectedAt) e.rejectedAt = 'Select rejection time.';
      if (!String(form.reason || '').trim()) e.reason = 'Rejection reason is required.';
    } else if (modal.type === 'processing') {
      if (!form.technician) e.technician = 'Assign a technician.';
      if (!form.receivedAt) e.receivedAt = 'Select receive time.';
      if (!form.startedAt) e.startedAt = 'Select processing start time.';
    } else if (modal.type === 'result' || modal.type === 'amend') {
      (modal.order.testCodes || []).forEach((code) => {
        const test = catalogueByCode[code];
        const entry = form.results?.[code] || {};
        const value = String(entry.value ?? '').trim();
        if (!value) e[`result-${code}`] = 'Enter a result value.';
        else if (test?.resultType === 'numeric' && !Number.isFinite(Number(value))) e[`result-${code}`] = 'Enter a numeric value.';
        else if (test?.resultType === 'text' && (test.options || []).length > 0 && !(test.options || []).includes(value)) e[`result-${code}`] = 'Select a valid result.';
      });
      if (modal.type === 'result') {
        if (!form.resultEnteredBy) e.resultEnteredBy = 'Select who entered the result.';
        if (!form.resultAt) e.resultAt = 'Select result time.';
      }
      if (modal.type === 'amend') {
        if (!form.amendedBy) e.amendedBy = 'Select who is amending.';
        if (!form.amendedAt) e.amendedAt = 'Select amendment time.';
        if (!String(form.reason || '').trim()) e.reason = 'Amendment reason is required.';
      }
    } else if (modal.type === 'review') {
      if (form.decision === 'Approve' && !form.approvedBy) e.approvedBy = 'Select approving user.';
      if (form.decision === 'Return' && !String(form.reason || '').trim()) e.reason = 'Reason is required when returning.';
    } else if (modal.type === 'release') {
      if (!form.releasedBy) e.releasedBy = 'Select who released the report.';
      if (!form.releasedAt) e.releasedAt = 'Select release time.';
    } else if (modal.type === 'notifyCritical') {
      if (!String(form.notifiedTo || '').trim()) e.notifiedTo = 'Enter who was informed.';
      if (!form.notifiedBy) e.notifiedBy = 'Select who communicated the alert.';
      if (!form.method) e.method = 'Select communication method.';
      if (!form.notifiedAt) e.notifiedAt = 'Select communication time.';
    } else if (modal.type === 'ackCritical') {
      if (!String(form.acknowledgedBy || '').trim()) e.acknowledgedBy = 'Enter who acknowledged.';
      if (!form.acknowledgedAt) e.acknowledgedAt = 'Select acknowledgement time.';
    } else if (modal.type === 'escalateCritical') {
      if (!String(form.escalatedTo || '').trim()) e.escalatedTo = 'Select/enter doctor to escalate to.';
      if (!form.escalationMethod) e.escalationMethod = 'Select method.';
      if (!form.escalatedAt) e.escalatedAt = 'Select escalation time.';
      if (!form.escalatedBy) e.escalatedBy = 'Select who escalated.';
    } else if (modal.type === 'testForm') {
      const code = String(form.code || '').trim().toUpperCase();
      if (!code) e.code = 'Test code is required.';
      else if (!/^[A-Z0-9-]+$/.test(code)) e.code = 'Use letters, numbers, hyphen only.';
      else if (catalogue.some((t) => t.code === code && t.code !== form.originalCode)) e.code = 'This test code already exists.';
      if (!String(form.name || '').trim()) e.name = 'Test name is required.';
      if (!form.category) e.category = 'Select category.';
      if (!form.sampleType) e.sampleType = 'Select sample type.';
      if (!form.resultType) e.resultType = 'Select result type.';
      if (form.resultType === 'numeric') {
        if (form.refLow !== '' && !Number.isFinite(Number(form.refLow))) e.refLow = 'Numeric value required.';
        if (form.refHigh !== '' && !Number.isFinite(Number(form.refHigh))) e.refHigh = 'Numeric value required.';
        if (form.criticalLow !== '' && !Number.isFinite(Number(form.criticalLow))) e.criticalLow = 'Numeric value required.';
        if (form.criticalHigh !== '' && !Number.isFinite(Number(form.criticalHigh))) e.criticalHigh = 'Numeric value required.';
      } else {
        const opts = String(form.options || '').split(',').map((s) => s.trim()).filter(Boolean);
        if (opts.length === 0) e.options = 'Provide comma-separated options for text results.';
      }
      if (form.turnaroundHours === '' || !Number.isFinite(Number(form.turnaroundHours)) || Number(form.turnaroundHours) < 0) e.turnaroundHours = 'Enter turnaround hours (0 or more).';
      if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) e.price = 'Enter a valid price.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildResults = (order, formResults) => {
    const results = {};
    (order.testCodes || []).forEach((code) => {
      const test = catalogueByCode[code];
      const entry = formResults?.[code] || {};
      const value = String(entry.value ?? '').trim();
      const classified = classifyLabResult(test, value, entry.flag || 'Auto');
      results[code] = {
        value,
        unit: String(entry.unit ?? test?.unit ?? '').trim(),
        referenceRange: String(entry.referenceRange ?? referenceRangeText(test)).trim(),
        flag: classified.flag,
        abnormal: classified.abnormal,
        critical: classified.critical,
      };
    });
    return results;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!modal || !validate()) return;
    const at = nowLocalInput();
    const order = modal.order;

    if (modal.type === 'newOrder') {
      const id = nextLabOrderId(orders);
      const patient = patientMap.get(form.patientId);
      const newOrder = {
        id,
        patientId: form.patientId,
        patientName: patient?.name || form.patientId,
        doctor: form.doctor,
        priority: form.priority,
        testCodes: [...form.testCodes],
        status: 'Ordered',
        orderedAt: at,
        dueAt: hoursFromNow(SLA_HOURS[form.priority] || 24),
        sample: null,
        sampleHistory: [],
        processing: null,
        results: {},
        resultAt: null,
        resultEnteredBy: null,
        approvedAt: null,
        approvedBy: null,
        releasedAt: null,
        releasedBy: null,
        returnedReason: '',
        versions: [],
        currentVersion: 0,
        history: [{ action: 'Order placed', user: 'Reception Desk', at, reason: `Priority: ${form.priority}` }],
      };
      setOrders((curr) => [newOrder, ...curr]);
      setNotice(`Lab order ${id} created for ${newOrder.patientName}.`);
    } else if (modal.type === 'collect') {
      const sample = {
        type: form.sampleType,
        sampleId: String(form.sampleId).trim(),
        collectedBy: form.collectedBy,
        collectedAt: form.collectedAt,
        rejected: false,
        rejectionReason: '',
        rejectedBy: '',
        rejectedAt: '',
      };
      setOrders((curr) => curr.map((r) => {
        if (r.id !== order.id) return r;
        const next = {
          ...r,
          status: 'Collected',
          sample,
          returnedReason: '',
          history: [...(r.history || []), { action: 'Sample collected', user: form.collectedBy, at: form.collectedAt, reason: `${sample.sampleId} | ${sample.type}` }],
        };
        return next;
      }));
      setNotice(`Sample ${String(form.sampleId).trim()} collected for ${order.id}. Label can be printed from the row action.`);
    } else if (modal.type === 'rejectSample') {
      const reason = String(form.reason).trim();
      setOrders((curr) => curr.map((r) => {
        if (r.id !== order.id) return r;
        const rejectedSample = { ...(r.sample || {}), rejected: true, rejectionReason: reason, rejectedBy: form.rejectedBy, rejectedAt: form.rejectedAt };
        const sampleHistory = [...(r.sampleHistory || []), rejectedSample];
        return {
          ...r,
          status: 'Ordered',
          sample: rejectedSample,
          sampleHistory,
          processing: null,
          history: [...(r.history || []), { action: 'Sample rejected - recollection required', user: form.rejectedBy, at: form.rejectedAt, reason: `${rejectedSample.sampleId || 'Sample'}: ${reason}` }],
        };
      }));
      setNotice(`Sample rejected for ${order.id}. Order moved back for recollection.`);
    } else if (modal.type === 'processing') {
      setOrders((curr) => curr.map((r) => {
        if (r.id !== order.id) return r;
        const wasProcessing = r.status === 'Processing';
        return {
          ...r,
          status: 'Processing',
          processing: { technician: form.technician, receivedAt: form.receivedAt, startedAt: form.startedAt },
          history: [...(r.history || []), { action: wasProcessing ? 'Processing updated' : 'Processing started', user: form.technician, at: form.startedAt, reason: `Received ${formatDateTimeDisplay(form.receivedAt)}` }],
        };
      }));
      setNotice(`${order.id} is now Processing (technician: ${form.technician}).`);
    } else if (modal.type === 'result') {
      const results = buildResults(order, form.results);
      const criticalEntries = Object.entries(results).filter(([, v]) => v.critical);
      if (criticalEntries.length > 0) {
        const names = criticalEntries.map(([code]) => catalogueByCode[code]?.name || code).join(', ');
        const ok = window.confirm(`Critical value detected for: ${names}.\n\nSaving will raise a critical alert immediately. Continue?`);
        if (!ok) return;
      }
      const wasReturned = order.status === 'Returned';
      const newAlerts = criticalEntries.map(([code, v]) => {
        const test = catalogueByCode[code];
        return {
          orderId: order.id,
          patientId: order.patientId,
          patientName: patientNameOf(order),
          doctor: order.doctor,
          testCode: code,
          testName: test?.name || code,
          value: String(v.value),
          unit: v.unit || test?.unit || '',
          flaggedAt: form.resultAt,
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
          history: [{ action: 'Critical alert raised', user: form.resultEnteredBy, at: form.resultAt, reason: `${test?.name || code} = ${v.value} ${v.unit || ''} (critical)` }],
        };
      });
      let nextIdBase = Number((nextAlertId(criticalAlerts) || 'CRA-9001').replace(/\D/g, ''));
      const finalAlerts = newAlerts.map((a) => ({ ...a, id: `CRA-${nextIdBase++}` }));

      setOrders((curr) => curr.map((r) => {
        if (r.id !== order.id) return r;
        return {
          ...r,
          status: 'Result Entered',
          results,
          resultAt: form.resultAt,
          resultEnteredBy: form.resultEnteredBy,
          returnedReason: '',
          history: [
            ...(r.history || []),
            { action: wasReturned ? 'Result re-entered' : 'Result entered', user: form.resultEnteredBy, at: form.resultAt, reason: '' },
            ...finalAlerts.map((a) => ({ action: 'Critical alert raised', user: form.resultEnteredBy, at: form.resultAt, reason: `${a.testName}: ${a.value} ${a.unit}` })),
          ],
        };
      }));
      if (finalAlerts.length > 0) setCriticalAlerts((curr) => [...finalAlerts, ...curr]);
      setNotice(finalAlerts.length > 0
        ? `Results saved for ${order.id}. ${finalAlerts.length} critical alert(s) raised and require acknowledgement.`
        : `Results saved for ${order.id}. Awaiting review and approval.`);
    } else if (modal.type === 'review') {
      if (form.decision === 'Approve') {
        const version = { version: 1, results: order.results, user: form.approvedBy, at, reason: 'Original approved result' };
        setOrders((curr) => curr.map((r) => r.id === order.id ? {
          ...r, status: 'Approved', approvedAt: at, approvedBy: form.approvedBy, returnedReason: '',
          versions: r.versions && r.versions.length > 0 ? r.versions : [version],
          currentVersion: r.currentVersion || 1,
          history: [...(r.history || []), { action: 'Result approved', user: form.approvedBy, at, reason: '' }],
        } : r));
        setNotice(`${order.id} approved. Report can now be released.`);
      } else {
        const reason = String(form.reason).trim();
        setOrders((curr) => curr.map((r) => r.id === order.id ? {
          ...r, status: 'Returned', returnedReason: reason,
          history: [...(r.history || []), { action: 'Result returned for correction', user: 'Super Admin', at, reason }],
        } : r));
        setNotice(`${order.id} returned for correction.`);
      }
    } else if (modal.type === 'release') {
      if (order.status !== 'Approved') { setNotice('Only approved results can be released.'); closeModal(); return; }
      setOrders((curr) => curr.map((r) => r.id === order.id ? {
        ...r, status: 'Released', releasedAt: form.releasedAt, releasedBy: form.releasedBy,
        history: [...(r.history || []), { action: 'Report released', user: form.releasedBy, at: form.releasedAt, reason: '' }],
      } : r));
      setNotice(`Report ${order.id} released by ${form.releasedBy}.`);
    } else if (modal.type === 'amend') {
      const results = buildResults(order, form.results);
      const criticalEntries = Object.entries(results).filter(([, v]) => v.critical);
      if (criticalEntries.length > 0) {
        const names = criticalEntries.map(([code]) => catalogueByCode[code]?.name || code).join(', ');
        const ok = window.confirm(`Critical value detected for: ${names}.\n\nSaving this amendment will raise a critical alert immediately. Continue?`);
        if (!ok) return;
      }
      const reason = String(form.reason).trim();
      const nextVersion = (order.currentVersion || order.versions?.length || 1) + 1;
      const versionEntry = { version: nextVersion, results, user: form.amendedBy, at: form.amendedAt, reason };
      let nextIdBase = Number((nextAlertId(criticalAlerts) || 'CRA-9001').replace(/\D/g, ''));
      const finalAlerts = criticalEntries.map(([code, v]) => {
        const test = catalogueByCode[code];
        const id = `CRA-${nextIdBase++}`;
        return { id, orderId: order.id, patientId: order.patientId, patientName: patientNameOf(order), doctor: order.doctor, testCode: code, testName: test?.name || code, value: String(v.value), unit: v.unit || test?.unit || '', flaggedAt: form.amendedAt, notifiedTo: '', notifiedBy: '', method: '', notifiedAt: '', acknowledgedAt: '', acknowledgedBy: '', escalatedTo: '', escalatedAt: '', escalationMethod: '', escalationNote: '', history: [{ action: 'Critical alert raised (amendment)', user: form.amendedBy, at: form.amendedAt, reason: `${test?.name || code} = ${v.value} ${v.unit || ''} (critical)` }] };
      });
      setOrders((curr) => curr.map((r) => r.id === order.id ? {
        ...r,
        results,
        status: 'Released', // amended released report stays released but with new version
        currentVersion: nextVersion,
        versions: [...(r.versions || []), versionEntry],
        amendedBy: form.amendedBy,
        amendedAt: form.amendedAt,
        amendedReason: reason,
        history: [...(r.history || []), { action: `Report amended (version ${nextVersion})`, user: form.amendedBy, at: form.amendedAt, reason }, ...finalAlerts.map((a) => ({ action: 'Critical alert raised (amendment)', user: form.amendedBy, at: form.amendedAt, reason: `${a.testName}: ${a.value} ${a.unit}` }))],
      } : r));
      if (finalAlerts.length > 0) setCriticalAlerts((curr) => [...finalAlerts, ...curr]);
      setNotice(`Amendment saved for ${order.id} as version ${nextVersion}. Previous versions retained.`);
    } else if (modal.type === 'notifyCritical') {
      const alert = modal.alert;
      setCriticalAlerts((curr) => curr.map((a) => a.id === alert.id ? {
        ...a, notifiedTo: String(form.notifiedTo).trim(), notifiedBy: form.notifiedBy, method: form.method, notifiedAt: form.notifiedAt,
        history: [...(a.history || []), { action: 'Critical value communicated', user: form.notifiedBy, at: form.notifiedAt, reason: `Informed ${String(form.notifiedTo).trim()} via ${form.method}${form.note ? ` | ${form.note}` : ''}` }],
      } : a));
      setOrders((curr) => curr.map((r) => r.id === alert.orderId ? appendHistory(r, { action: 'Critical value communicated', user: form.notifiedBy, at: form.notifiedAt, reason: `${alert.testName}: informed ${String(form.notifiedTo).trim()} via ${form.method}` }) : r));
      setNotice(`Communication recorded for ${alert.id}.`);
    } else if (modal.type === 'ackCritical') {
      const alert = modal.alert;
      setCriticalAlerts((curr) => curr.map((a) => a.id === alert.id ? {
        ...a, acknowledgedBy: String(form.acknowledgedBy).trim(), acknowledgedAt: form.acknowledgedAt,
        history: [...(a.history || []), { action: 'Critical alert acknowledged', user: String(form.acknowledgedBy).trim(), at: form.acknowledgedAt, reason: String(form.acknowledgementNote || '').trim() }],
      } : a));
      setOrders((curr) => curr.map((r) => r.id === alert.orderId ? appendHistory(r, { action: 'Critical alert acknowledged', user: String(form.acknowledgedBy).trim(), at: form.acknowledgedAt, reason: `${alert.testName} acknowledged` }) : r));
      setNotice(`Critical alert ${alert.id} acknowledged.`);
    } else if (modal.type === 'escalateCritical') {
      const alert = modal.alert;
      setCriticalAlerts((curr) => curr.map((a) => a.id === alert.id ? {
        ...a, escalatedTo: String(form.escalatedTo).trim(), escalatedAt: form.escalatedAt, escalationMethod: form.escalationMethod, escalatedBy: form.escalatedBy, escalationNote: String(form.escalationNote || '').trim(),
        history: [...(a.history || []), { action: 'Critical alert escalated', user: form.escalatedBy, at: form.escalatedAt, reason: `Escalated to ${String(form.escalatedTo).trim()} via ${form.escalationMethod}${form.escalationNote ? ` | ${form.escalationNote}` : ''}` }],
      } : a));
      setOrders((curr) => curr.map((r) => r.id === alert.orderId ? appendHistory(r, { action: 'Critical alert escalated', user: form.escalatedBy, at: form.escalatedAt, reason: `${alert.testName} escalated to ${String(form.escalatedTo).trim()}` }) : r));
      setNotice(`Critical alert ${alert.id} escalated to ${String(form.escalatedTo).trim()}.`);
    } else if (modal.type === 'testForm') {
      const code = String(form.code).trim().toUpperCase();
      const test = {
        code,
        name: String(form.name).trim(),
        category: form.category,
        sampleType: form.sampleType,
        resultType: form.resultType,
        unit: form.resultType === 'numeric' ? String(form.unit || '').trim() : '',
        refLow: form.resultType === 'numeric' && form.refLow !== '' ? Number(form.refLow) : null,
        refHigh: form.resultType === 'numeric' && form.refHigh !== '' ? Number(form.refHigh) : null,
        criticalLow: form.resultType === 'numeric' && form.criticalLow !== '' ? Number(form.criticalLow) : null,
        criticalHigh: form.resultType === 'numeric' && form.criticalHigh !== '' ? Number(form.criticalHigh) : null,
        options: form.resultType === 'text' ? String(form.options || '').split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        expectedText: form.resultType === 'text' ? String(form.expectedText || '').trim() : undefined,
        abnormalValues: form.resultType === 'text' ? String(form.abnormalValues || '').split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        criticalValues: form.resultType === 'text' ? String(form.criticalValues || '').split(',').map((s) => s.trim()).filter(Boolean) : undefined,
        turnaroundHours: Number(form.turnaroundHours),
        price: Number(form.price),
        active: Boolean(form.active),
      };
      if (form.originalCode) {
        setCatalogue((curr) => curr.map((t) => (t.code === form.originalCode ? { ...t, ...test } : t)));
        // if code changed, update orders? better keep codes as-is in history; but for simplicity update references
        if (form.originalCode !== code) {
          setOrders((curr) => curr.map((r) => ({ ...r, testCodes: r.testCodes.map((c) => (c === form.originalCode ? code : c)), results: r.results?.[form.originalCode] ? { ...Object.fromEntries(Object.entries(r.results).filter(([k]) => k !== form.originalCode)), [code]: r.results[form.originalCode] } : r.results })));
        }
        setNotice(`Test ${code} updated.`);
      } else {
        setCatalogue((curr) => [...curr, test]);
        setNotice(`Test ${code} added to catalogue.`);
      }
    }

    closeModal();
  };

  const printLabel = (order) => {
    if (!order.sample?.sampleId) return;
    const tests = orderTestNames(order.testCodes).join(', ');
    const barcode = barcodeBars(order.sample.sampleId);
    const html = `<!doctype html><html><head><meta charset="utf-8" /><title>Sample Label ${escapeHtml(order.sample.sampleId)}</title>
      <style>
        body{font-family:Segoe UI,Arial,sans-serif;color:#0F172A;padding:16px;}
        .label{width:360px;border:1px solid #0F172A;border-radius:8px;padding:14px;}
        .row{display:flex;justify-content:space-between;gap:8px;font-size:12px;margin:4px 0;}
        .name{font-size:15px;font-weight:700;margin:0 0 6px;}
        .muted{color:#475569;font-size:11px;}
        .barcode{margin-top:10px;text-align:center;}
        .tests{font-size:12px;margin-top:8px;}
        @page{margin:8mm;}
      </style></head><body>
      <div class="label">
        <p class="name">${escapeHtml(patientNameOf(order))}</p>
        <div class="row"><span><span class="muted">Patient ID</span><br/><strong>${escapeHtml(order.patientId)}</strong></span><span><span class="muted">Sample ID</span><br/><strong>${escapeHtml(order.sample.sampleId)}</strong></span></div>
        <div class="row"><span><span class="muted">Sample Type</span><br/><strong>${escapeHtml(order.sample.type || '-')}</strong></span><span><span class="muted">Collected</span><br/><strong>${escapeHtml(formatDateTimeDisplay(order.sample.collectedAt))}</strong></span></div>
        <div class="tests"><span class="muted">Tests</span><br/><strong>${escapeHtml(tests)}</strong></div>
        <div class="barcode">${barcode}</div>
      </div>
      <script>window.onload=()=>{window.print();}</script>
      </body></html>`;
    const w = window.open('', '_blank', 'width=520,height=520');
    if (!w) { setNotice('Popup blocked. Allow popups to print the label.'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    setNotice(`Label opened for printing (${order.sample.sampleId}).`);
  };

  const printReport = (order) => {
    if (!['Approved', 'Released'].includes(order.status)) return;
    const testRows = (order.testCodes || []).map((code) => {
      const test = catalogueByCode[code];
      const entry = order.results?.[code] || {};
      const flagClass = entry.flag === 'Critical' ? 'critical' : entry.flag === 'Abnormal' ? 'abnormal' : '';
      return `<tr><td>${escapeHtml(test?.name || code)}</td><td>${escapeHtml(entry.value || '-')} ${escapeHtml(entry.unit || '')}</td><td>${escapeHtml(entry.referenceRange || '-')}</td><td class="${flagClass}">${escapeHtml(entry.flag || '-')}</td></tr>`;
    }).join('');
    const amendment = (order.versions || []).length > 1
      ? `<p><strong>Amendment:</strong> Version ${order.currentVersion} on ${escapeHtml(formatDateTimeDisplay(order.amendedAt))} by ${escapeHtml(order.amendedBy || '')}. Reason: ${escapeHtml(order.amendedReason || '')}. Previous versions retained in audit trail.</p>`
      : '';
    const html = `<!doctype html><html><head><meta charset="utf-8" /><title>Laboratory Report - ${escapeHtml(order.id)}</title>
      <style>
        body{font-family:Segoe UI,Arial,sans-serif;color:#0F172A;padding:24px;font-size:12px}
        h1{margin:0 0 4px;font-size:18px} h2{margin:18px 0 8px;font-size:14px}
        p{margin:4px 0;color:#475569}
        .meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0;padding:12px;border:1px solid #E5E9F0;border-radius:6px;background:#F7F9FC}
        .meta span{display:block;color:#64748B;font-size:10px}.meta strong{font-size:12px}
        table{border-collapse:collapse;width:100%}th,td{border:1px solid #E5E9F0;padding:7px;text-align:left}th{background:#F7F9FC}
        .critical{color:#DE350B;font-weight:700}.abnormal{color:#B65C00;font-weight:700}
        .footer{margin-top:18px;font-size:11px;color:#64748B}
        @page{margin:14mm}
      </style></head><body>
      <h1>Laboratory Report - ${escapeHtml(order.id)}</h1>
      <p>${order.status} report | Version ${order.currentVersion || 1} | Reference ranges are for testing only</p>
      <div class="meta">
        <div><span>Patient</span><strong>${escapeHtml(patientNameOf(order))} (${escapeHtml(order.patientId)})</strong></div>
        <div><span>Ordered By</span><strong>${escapeHtml(order.doctor)}</strong></div>
        <div><span>Priority</span><strong>${escapeHtml(order.priority)}</strong></div>
        <div><span>Ordered At</span><strong>${escapeHtml(formatDateTimeDisplay(order.orderedAt))}</strong></div>
        <div><span>Sample</span><strong>${escapeHtml(order.sample?.sampleId || '-')} | ${escapeHtml(order.sample?.type || '-')}</strong></div>
        <div><span>Approved / Released</span><strong>${escapeHtml(formatDateTimeDisplay(order.approvedAt))} by ${escapeHtml(order.approvedBy || '-')} ${order.releasedAt ? ` / Released ${escapeHtml(formatDateTimeDisplay(order.releasedAt))} by ${escapeHtml(order.releasedBy || '-')}` : ''}</strong></div>
      </div>
      <h2>Results</h2>
      <table><thead><tr><th>Test</th><th>Result</th><th>Reference Range</th><th>Flag</th></tr></thead><tbody>${testRows}</tbody></table>
      ${amendment}
      <p class="footer">This is a system-generated report. Communication was recorded in the system; no real messages were sent.</p>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) { setNotice('Popup blocked. Allow popups to print the report.'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    w.print();
    setNotice(`Print dialog opened for ${order.id}.`);
  };

  const handleCardClick = (key) => {
    if (key === 'allOrders' || quickFilter === key) {
      setQuickFilter('');
      setSelectedCard('allOrders');
      setActiveTab('all');
    } else {
      setQuickFilter(key);
      setSelectedCard(key);
      setActiveTab(key === 'criticalUnacked' ? 'critical' : 'all');
    }
    setSearch('');
    setPage(1);
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleTestSelection = (code) => {
    setForm((curr) => {
      const selected = new Set(curr.testCodes || []);
      if (selected.has(code)) selected.delete(code); else selected.add(code);
      return { ...curr, testCodes: Array.from(selected) };
    });
    setErrors((curr) => ({ ...curr, testCodes: '' }));
  };

  const filteredCatalogueForOrder = activeCatalogue.filter((t) => form.category === 'All Categories' || !form.category || t.category === form.category);
  const catalogueGroups = LAB_CATEGORIES.map((cat) => ({ cat, tests: filteredCatalogueForOrder.filter((t) => t.category === cat) })).filter((g) => g.tests.length > 0);

  const statusBadge = (status) => {
    const cls = status === 'Released' ? 'lab-badge lab-badge--verified'
      : status === 'Approved' ? 'lab-badge lab-badge--verified'
      : status === 'Returned' ? 'lab-badge lab-badge--returned'
      : 'lab-badge';
    return <span className={cls}>{status}</span>;
  };
  const priorityBadge = (p) => <span className={`lab-badge ${p === 'STAT' ? 'lab-badge--stat' : p === 'Urgent' ? 'lab-badge--urgent' : ''}`}>{p}</span>;

  const renderFooter = () => (
    <div className="patients-footer lab-footer">
      <span>Showing {tabRows.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}-{Math.min(safePage * rowsPerPage, tabRows.length)} of {tabRows.length}</span>
      <div className="lab-footer-controls">
        <label className="patients-rows-per-page">
          <span>Rows per page:</span>
          <select value={rowsPerPage} onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }} aria-label="Rows per page">
            <option value={5}>5</option><option value={10}>10</option><option value={25}>25</option>
          </select>
        </label>
        <nav className="patients-pagination" aria-label="Pagination">
          <button type="button" disabled={safePage === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 8).map((n) => (
            <button key={n} type="button" className={n === safePage ? 'is-current' : ''} onClick={() => setPage(n)}>{n}</button>
          ))}
          <button type="button" disabled={safePage === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
        </nav>
      </div>
    </div>
  );

  const orderActions = (order) => {
    const items = [];
    if (order.status === 'Ordered') items.push({ key: 'collect', label: 'Collect Sample', onClick: () => openModal('collect', { order }), primary: true });
    if (order.status === 'Collected') {
      items.push({ key: 'proc', label: 'Start Processing', onClick: () => openModal('processing', { order }), primary: true });
      items.push({ key: 'label', label: 'Print Label', onClick: () => printLabel(order) });
      items.push({ key: 'reject', label: 'Reject Sample', onClick: () => openModal('rejectSample', { order }), danger: true });
    }
    if (order.status === 'Processing') {
      items.push({ key: 'result', label: 'Enter Result', onClick: () => openModal('result', { order }), primary: true });
      items.push({ key: 'proc', label: 'Update Processing', onClick: () => openModal('processing', { order }) });
    }
    if (order.status === 'Result Entered') {
      items.push({ key: 'review', label: 'Review', onClick: () => openModal('review', { order }), primary: true });
      items.push({ key: 'view', label: 'View Details', onClick: () => openModal('viewOrder', { order }) });
    }
    if (order.status === 'Returned') {
      items.push({ key: 'reenter', label: 'Re-enter Result', onClick: () => openModal('result', { order }), primary: true });
      items.push({ key: 'view', label: 'View Details', onClick: () => openModal('viewOrder', { order }) });
    }
    if (order.status === 'Approved') {
      items.push({ key: 'release', label: 'Release Report', onClick: () => openModal('release', { order }), primary: true });
      items.push({ key: 'view', label: 'View Details', onClick: () => openModal('viewOrder', { order }) });
    }
    if (order.status === 'Released') {
      items.push({ key: 'print', label: 'Print Report', onClick: () => printReport(order), primary: true });
      items.push({ key: 'view', label: 'View Details', onClick: () => openModal('viewOrder', { order }) });
      items.push({ key: 'amend', label: 'Amend Report', onClick: () => openModal('amend', { order }) });
    }
    if (items.length === 0) items.push({ key: 'view', label: 'View Details', onClick: () => openModal('viewOrder', { order }), primary: true });
    const primary = items.find((i) => i.primary) || items[0];
    const rest = items.filter((i) => i.key !== primary.key);
    const menuKey = `order-${order.id}`;
    return (
      <div className="lab-actions">
        <button type="button" className="lab-action-primary" onClick={primary.onClick}>{primary.label}</button>
        {rest.length > 0 && (
          <div className="lab-action-menu-wrap">
            <button type="button" className="lab-kebab-btn" aria-label="More actions" aria-haspopup="menu" aria-expanded={openActionMenu === menuKey} onClick={() => setOpenActionMenu((c) => (c === menuKey ? null : menuKey))}>
              <KebabIcon />
            </button>
            {openActionMenu === menuKey && (
              <div className="lab-action-menu" role="menu">
                {rest.map((item) => (
                  <button key={item.key} type="button" role="menuitem" className={`lab-action-menu-item ${item.danger ? 'is-danger' : ''}`} onClick={() => { setOpenActionMenu(null); item.onClick(); }}>
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const currentTab = TABS.find((t) => t.id === activeTab) || TABS[0];

  return (
    <div className="lab-page">
      <DashboardHeader title="Laboratory" breadcrumb="Laboratory" />
      <main className="lab-content">
        <div className="lab-page-head">
          <div>
            <p className="lab-breadcrumb">Home &gt; Laboratory</p>
            <h2 className="lab-title">Laboratory</h2>
          </div>
          <div className="lab-header-controls">
            <label className="lab-filter">
              <span className="lab-sr-only">Date filter</span>
              <select value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}>
                {DATE_FILTERS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <button type="button" className="patients-btn patients-btn--blue lab-new-order-btn" onClick={() => openModal('newOrder')}>
              <PlusIcon />
              <span>New Test Order</span>
            </button>
          </div>
        </div>

        {notice && <p className="lab-notice" role="status" aria-live="polite">{notice}</p>}

        <section className="lab-kpis" aria-label="Laboratory summary">
          {kpis.map((kpi) => (
            <button
              key={kpi.id}
              type="button"
              className={`lab-kpi-card ${selectedCard === kpi.id ? 'is-active' : ''}`}
              onClick={() => handleCardClick(kpi.id)}
            >
              <span className="lab-kpi-label">{kpi.label}</span>
              <span className={`lab-kpi-value ${kpi.tone === 'critical' ? 'lab-kpi-value--critical' : kpi.tone === 'amber' ? 'lab-kpi-value--amber' : ''}`}>{kpi.value}</span>
            </button>
          ))}
        </section>

        <section className="lab-card" ref={tabsRef}>
          <div className="lab-tabs-head">
            <div className="lab-tabs" role="tablist" aria-label="Laboratory tabs">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`lab-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => { setActiveTab(tab.id); setPage(1); setSearch(''); setQuickFilter(''); setSelectedCard('allOrders'); }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <label className="patients-search lab-search" aria-label={`Search ${currentTab.label}`}>
              <span className="patients-search-icon"><SearchIcon /></span>
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={currentTab.placeholder} />
            </label>
          </div>

          {activeTab !== 'catalogue' && activeTab !== 'critical' && (
            <div className="patients-toolbar lab-toolbar">
              <div className="patients-toolbar-left">
                <span className="lab-toolbar-meta">
                  {quickFilter ? <>Filtered: <strong>{QUICK_FILTER_LABELS[quickFilter]}</strong> <button type="button" className="lab-filter-chip" onClick={() => { setQuickFilter(''); setSelectedCard('allOrders'); setPage(1); }}>Clear</button></> : <>Showing <strong>{currentTab.label}</strong> ({dateFilter})</>}
                </span>
              </div>
            </div>
          )}

          {activeTab === 'catalogue' && (
            <div className="patients-toolbar lab-toolbar">
              <div className="patients-toolbar-left"><span className="lab-toolbar-meta">Manage lab test catalogue. Deactivated tests stay in history and cannot be ordered.</span></div>
              <div className="patients-toolbar-right">
                <button type="button" className="lab-btn lab-btn-secondary" onClick={() => openModal('testForm', {})}><PlusIcon /><span>Add Test</span></button>
              </div>
            </div>
          )}

          {activeTab !== 'critical' && activeTab !== 'catalogue' && (
            <div className="lab-table-scroll">
              <table className="patients-table lab-table">
                <thead>
                  <tr>
                    <th className="lab-col-order">Order No.</th>
                    <th>Patient</th>
                    <th>Tests</th>
                    <th>Doctor</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>{activeTab === 'processing' ? 'Processing / TAT' : activeTab === 'release' ? 'Release' : 'Timing'}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={8} className="lab-empty">No records found for this view.</td></tr>
                  ) : pageRows.map((order) => (
                    <tr key={order.id}>
                      <td className="lab-col-order">
                        <div className="lab-cell-strong lab-nowrap">{order.id}</div>
                        <div className="lab-subline lab-nowrap">{formatDateTimeDisplay(order.orderedAt)}</div>
                      </td>
                      <td>
                        <div>{order.patientNameDisplay || order.patientName}</div>
                        <div className="lab-subline">{order.patientId}</div>
                      </td>
                      <td className="lab-tests-cell">
                        <div>{orderTestNames(order.testCodes).join(', ')}</div>
                        <div className="lab-subline">{orderCategories(order.testCodes)}{order.sample?.sampleId ? ` | ${order.sample.sampleId}` : ''}</div>
                      </td>
                      <td>{order.doctor}</td>
                      <td>{priorityBadge(order.priority)}</td>
                      <td>
                        {statusBadge(order.status)}
                        {order.returnedReason && <div className="lab-subline lab-amber">Returned: {order.returnedReason}</div>}
                      </td>
                      <td>
                        {activeTab === 'processing' ? (
                          <>
                            <div>{order.processing?.technician || '-'}</div>
                            <div className={`lab-subline ${isOverdue(order.dueAt) ? 'lab-critical' : ''}`}>{timeRemainingText(order.dueAt)}</div>
                          </>
                        ) : activeTab === 'release' ? (
                          <>
                            <div>{order.status === 'Released' ? `Released ${formatDateTimeDisplay(order.releasedAt)}` : 'Approved, not released'}</div>
                            <div className="lab-subline">{order.status === 'Released' ? `By ${order.releasedBy || '-'}` : `Approved by ${order.approvedBy || '-'}`}</div>
                          </>
                        ) : (
                          <>
                            <div className={isDelayedOrder(order) ? 'lab-amber' : ''}>{dueText(order)}</div>
                            <div className="lab-subline">{resultSummary(order)}</div>
                          </>
                        )}
                      </td>
                      <td>{orderActions(order)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'critical' && (
            <div className="lab-table-scroll">
              <table className="patients-table lab-table">
                <thead>
                  <tr>
                    <th>Alert</th>
                    <th>Patient</th>
                    <th>Test / Value</th>
                    <th>Flagged</th>
                    <th>Informed</th>
                    <th>Acknowledgement</th>
                    <th>Escalation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={8} className="lab-empty">No critical alerts found.</td></tr>
                  ) : pageRows.map((alert) => {
                    const overdue = isOverdueUnacked(alert);
                    return (
                      <tr key={alert.id} className={isUnackedCritical(alert) ? 'lab-row-critical' : ''}>
                        <td>
                          <div className="lab-cell-strong">{alert.id}</div>
                          <div className="lab-subline">{alert.orderId}</div>
                        </td>
                        <td>
                          <div>{alert.patientName}</div>
                          <div className="lab-subline">{alert.patientId} | {alert.doctor}</div>
                        </td>
                        <td>
                          <div className="lab-critical">{alert.testName}</div>
                          <div className="lab-subline">{alert.value} {alert.unit}</div>
                        </td>
                        <td>
                          <div>{formatDateTimeDisplay(alert.flaggedAt)}</div>
                          <div className={`lab-subline ${overdue ? 'lab-critical' : ''}`}>{isUnackedCritical(alert) ? (overdue ? 'Unacknowledged > 15 min' : 'Unacknowledged') : 'Acknowledged'}</div>
                        </td>
                        <td>
                          <div>{alert.notifiedTo || <span className="lab-amber">Not recorded</span>}</div>
                          <div className="lab-subline">{alert.notifiedAt ? `${alert.method} by ${alert.notifiedBy} at ${formatDateTimeDisplay(alert.notifiedAt)}` : '-'}</div>
                        </td>
                        <td>
                          <div>{alert.acknowledgedBy || <span className="lab-amber">Pending</span>}</div>
                          <div className="lab-subline">{alert.acknowledgedAt ? formatDateTimeDisplay(alert.acknowledgedAt) : '-'}</div>
                        </td>
                        <td>
                          <div>{alert.escalatedTo || '-'}</div>
                          <div className="lab-subline">{alert.escalatedAt ? `${alert.escalationMethod} at ${formatDateTimeDisplay(alert.escalatedAt)}` : ''}</div>
                        </td>
                        <td>
                          <div className="lab-actions">
                            <button type="button" className="lab-link-btn" onClick={() => openModal('notifyCritical', { alert, order: orders.find((o) => o.id === alert.orderId) })}>{alert.notifiedAt ? 'Update Comms' : 'Record Comms'}</button>
                            {!alert.acknowledgedAt && <><span className="lab-action-sep">|</span><button type="button" className="lab-link-btn" onClick={() => openModal('ackCritical', { alert, order: orders.find((o) => o.id === alert.orderId) })}>Acknowledge</button></>}
                            {isUnackedCritical(alert) && overdue && <><span className="lab-action-sep">|</span><button type="button" className="lab-link-btn" onClick={() => openModal('escalateCritical', { alert, order: orders.find((o) => o.id === alert.orderId) })}>Escalate</button></>}
                            {isUnackedCritical(alert) && !overdue && <><span className="lab-action-sep">|</span><button type="button" className="lab-link-btn" onClick={() => openModal('escalateCritical', { alert, order: orders.find((o) => o.id === alert.orderId) })}>Escalate</button></>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'catalogue' && (
            <div className="lab-table-scroll">
              <table className="patients-table lab-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Test Name</th>
                    <th>Category</th>
                    <th>Sample</th>
                    <th>Units / Range</th>
                    <th>Critical Limits</th>
                    <th>TAT</th>
                    <th>Price (₹)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.length === 0 ? (
                    <tr><td colSpan={10} className="lab-empty">No catalogue tests found.</td></tr>
                  ) : pageRows.map((test) => (
                    <tr key={test.code} className={test.active === false ? 'lab-row-muted' : ''}>
                      <td className="lab-cell-strong">{test.code}</td>
                      <td>{test.name}</td>
                      <td>{test.category}</td>
                      <td>{test.sampleType}</td>
                      <td>
                        <div>{test.unit || (test.resultType === 'text' ? 'Text' : '-')}</div>
                        <div className="lab-subline">{referenceRangeText(test)}</div>
                      </td>
                      <td>
                        <div className="lab-subline">{test.resultType === 'numeric' ? `Low: ${test.criticalLow ?? '-'} / High: ${test.criticalHigh ?? '-'}` : `Critical: ${(test.criticalValues || []).join(', ') || '-'}`}</div>
                      </td>
                      <td>{test.turnaroundHours} hrs</td>
                      <td>₹{Number(test.price || 0).toLocaleString('en-IN')}</td>
                      <td>{test.active === false ? <span className="lab-badge lab-badge--returned">Inactive</span> : <span className="lab-badge lab-badge--verified">Active</span>}</td>
                      <td>
                        <div className="lab-actions">
                          <button type="button" className="lab-link-btn" onClick={() => openModal('testForm', { test })}>Edit</button>
                          <span className="lab-action-sep">|</span>
                          <button type="button" className="lab-link-btn" onClick={() => { setCatalogue((curr) => curr.map((t) => t.code === test.code ? { ...t, active: t.active === false } : t)); setNotice(`${test.code} ${test.active === false ? 'activated' : 'deactivated'}.`); }}>
                            {test.active === false ? 'Activate' : 'Deactivate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {renderFooter()}
        </section>

        {modal && (
          <div className="patients-modal-backdrop" role="dialog" aria-modal="true">
            <div className={`patients-modal ${modal.type === 'viewOrder' || modal.type === 'testForm' || modal.type === 'newOrder' || modal.type === 'result' || modal.type === 'amend' ? 'lab-modal-wide' : ''}`}>
              <div className="patients-modal-header">
                <div>
                  <h3 className="patients-modal-title">
                    {modal.type === 'newOrder' && 'New Test Order'}
                    {modal.type === 'collect' && `Collect Sample - ${modal.order?.id}`}
                    {modal.type === 'rejectSample' && `Reject Sample - ${modal.order?.id}`}
                    {modal.type === 'processing' && `Processing - ${modal.order?.id}`}
                    {modal.type === 'result' && `Result Entry - ${modal.order?.id}`}
                    {modal.type === 'review' && `Review & Approval - ${modal.order?.id}`}
                    {modal.type === 'release' && `Release Report - ${modal.order?.id}`}
                    {modal.type === 'amend' && `Amend Report - ${modal.order?.id}`}
                    {modal.type === 'notifyCritical' && `Record Critical Communication - ${modal.alert?.id}`}
                    {modal.type === 'ackCritical' && `Acknowledge Critical Alert - ${modal.alert?.id}`}
                    {modal.type === 'escalateCritical' && `Escalate Critical Alert - ${modal.alert?.id}`}
                    {modal.type === 'testForm' && (form.originalCode ? `Edit Test - ${form.originalCode}` : 'Add Test to Catalogue')}
                    {modal.type === 'viewOrder' && `Order Details - ${modal.order?.id}`}
                  </h3>
                  <p className="patients-modal-sub">
                    {modal.type === 'newOrder' && 'Select patient, doctor, tests and priority. Orders are recorded with history.'}
                    {modal.type === 'collect' && 'Record sample details and generate a unique sample ID. You can print the label after saving.'}
                    {modal.type === 'rejectSample' && 'Rejecting a sample records the reason and moves the order back for recollection. No records are deleted.'}
                    {modal.type === 'processing' && 'Receive the sample, assign a technician, and track processing time.'}
                    {modal.type === 'result' && 'Enter values with units/ranges. Abnormal and critical flags are auto-calculated from catalogue limits.'}
                    {modal.type === 'review' && 'Approve the result or return it with a reason for correction.'}
                    {modal.type === 'release' && 'Only approved results can be released. Release records who and when.'}
                    {modal.type === 'amend' && 'Amendments create a new version. Previous versions are retained in the audit trail.'}
                    {modal.type === 'notifyCritical' && 'Record who was informed, how, and when. No real message is sent.'}
                    {modal.type === 'ackCritical' && 'Record acknowledgement of the critical alert.'}
                    {modal.type === 'escalateCritical' && 'Escalate to another doctor. Communication is recorded only.'}
                    {modal.type === 'testForm' && 'Catalogue tests define ranges, critical limits, turnaround time and price.'}
                    {modal.type === 'viewOrder' && 'Full order details and audit history.'}
                  </p>
                </div>
                <button type="button" className="patients-modal-close" onClick={closeModal} aria-label="Close"><CloseIcon /></button>
              </div>

              {modal.type === 'viewOrder' && modal.order && (
                <div className="lab-modal-body">
                  <div className="lab-report-details">
                    <div><span>Patient</span><strong>{patientNameOf(modal.order)} ({modal.order.patientId})</strong></div>
                    <div><span>Doctor</span><strong>{modal.order.doctor}</strong></div>
                    <div><span>Priority</span><strong>{modal.order.priority}</strong></div>
                    <div><span>Status</span><strong>{modal.order.status}</strong></div>
                    <div><span>Ordered At</span><strong>{formatDateTimeDisplay(modal.order.orderedAt)}</strong></div>
                    <div><span>Due</span><strong className={isDelayedOrder(modal.order) ? 'lab-critical' : ''}>{formatDateTimeDisplay(modal.order.dueAt)} {isDelayedOrder(modal.order) ? '(Delayed)' : ''}</strong></div>
                    <div><span>Sample</span><strong>{modal.order.sample?.sampleId || '-'} {modal.order.sample?.type ? `| ${modal.order.sample.type}` : ''}</strong></div>
                    <div><span>Collected</span><strong>{modal.order.sample?.collectedAt ? `${formatDateTimeDisplay(modal.order.sample.collectedAt)} by ${modal.order.sample.collectedBy}` : '-'}</strong></div>
                    <div><span>Processing</span><strong>{modal.order.processing?.technician ? `${modal.order.processing.technician} (started ${formatDateTimeDisplay(modal.order.processing.startedAt)})` : '-'}</strong></div>
                    <div><span>Result Entered</span><strong>{modal.order.resultAt ? `${formatDateTimeDisplay(modal.order.resultAt)} by ${modal.order.resultEnteredBy || '-'}` : '-'}</strong></div>
                    <div><span>Approved</span><strong>{modal.order.approvedAt ? `${formatDateTimeDisplay(modal.order.approvedAt)} by ${modal.order.approvedBy || '-'}` : '-'}</strong></div>
                    <div><span>Released</span><strong>{modal.order.releasedAt ? `${formatDateTimeDisplay(modal.order.releasedAt)} by ${modal.order.releasedBy || '-'}` : '-'}</strong></div>
                  </div>

                  <div className="lab-modal-section">
                    <h5>Results</h5>
                    <table className="patients-table lab-report-table">
                      <thead><tr><th>Test</th><th>Value</th><th>Reference</th><th>Flag</th></tr></thead>
                      <tbody>
                        {(modal.order.testCodes || []).map((code) => {
                          const test = catalogueByCode[code];
                          const r = modal.order.results?.[code];
                          return (
                            <tr key={code}>
                              <td>{test?.name || code}</td>
                              <td>{r ? `${r.value} ${r.unit || ''}` : <span className="lab-subline">Pending</span>}</td>
                              <td>{r?.referenceRange || referenceRangeText(test)}</td>
                              <td className={r?.flag === 'Critical' ? 'lab-critical' : r?.flag === 'Abnormal' ? 'lab-amber' : ''}>{r?.flag || '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="lab-modal-section">
                    <h5>Audit History (never deleted)</h5>
                    <div className="lab-history-list">
                      {(modal.order.history || []).map((h, idx) => (
                        <div key={`${h.at}-${idx}`} className="lab-history-item">
                          <div className="lab-history-main"><strong>{h.action}</strong> <span className="lab-subline">by {h.user || '-'} at {formatDateTimeDisplay(h.at)}</span></div>
                          {h.reason && <div className="lab-subline">{h.reason}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="lab-modal-footer">
                    {modal.order.sample?.sampleId && <button type="button" className="lab-btn lab-btn-secondary" onClick={() => printLabel(modal.order)}>Print Label</button>}
                    {['Approved', 'Released'].includes(modal.order.status) && <button type="button" className="lab-btn lab-btn-secondary" onClick={() => printReport(modal.order)}>Print Report</button>}
                    <button type="button" className="lab-btn lab-btn-primary" onClick={closeModal}>Close</button>
                  </div>
                </div>
              )}

              {modal.type === 'newOrder' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Patient *
                      <select className="lab-input" value={form.patientId} onChange={(e) => updateField('patientId', e.target.value)}>
                        <option value="">Select patient</option>
                        {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.id})</option>)}
                      </select>
                      <FieldError message={errors.patientId} />
                    </label>
                    <label className="lab-field">Ordering Doctor *
                      <select className="lab-input" value={form.doctor} onChange={(e) => updateField('doctor', e.target.value)}>
                        {LAB_VERIFIERS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <FieldError message={errors.doctor} />
                    </label>
                    <label className="lab-field">Priority *
                      <select className="lab-input" value={form.priority} onChange={(e) => updateField('priority', e.target.value)}>
                        {LAB_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <FieldError message={errors.priority} />
                    </label>
                    <label className="lab-field">Catalogue Category
                      <select className="lab-input" value={form.category} onChange={(e) => updateField('category', e.target.value)}>
                        <option value="All Categories">All Categories</option>
                        {LAB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="lab-modal-section">
                    <h5>Select Tests *</h5>
                    <div className="lab-catalogue-list">
                      {catalogueGroups.length === 0 ? <p className="lab-subline">No active tests in this category.</p> : catalogueGroups.map((group) => (
                        <div key={group.cat} className="lab-catalogue-group">
                          <div className="lab-catalogue-group-title">{group.cat}</div>
                          {group.tests.map((test) => (
                            <label key={test.code} className="lab-catalogue-option">
                              <input type="checkbox" checked={(form.testCodes || []).includes(test.code)} onChange={() => toggleTestSelection(test.code)} />
                              <span>
                                <strong>{test.code}</strong> — {test.name}
                                <span className="lab-catalogue-meta">{test.sampleType} | TAT {test.turnaroundHours}h | ₹{test.price}</span>
                              </span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>
                    <FieldError message={errors.testCodes} />
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Create Order</button>
                  </div>
                </form>
              )}

              {modal.type === 'collect' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Sample Type *
                      <select className="lab-input" value={form.sampleType} onChange={(e) => updateField('sampleType', e.target.value)}>
                        {LAB_SAMPLE_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.sampleType} />
                    </label>
                    <label className="lab-field">Sample ID (unique) *
                      <input className="lab-input" value={form.sampleId} onChange={(e) => updateField('sampleId', e.target.value)} />
                      <FieldError message={errors.sampleId} />
                    </label>
                    <label className="lab-field">Collected By *
                      <select className="lab-input" value={form.collectedBy} onChange={(e) => updateField('collectedBy', e.target.value)}>
                        {LAB_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.collectedBy} />
                    </label>
                    <label className="lab-field">Collection Time *
                      <input className="lab-input" type="datetime-local" value={form.collectedAt} onChange={(e) => updateField('collectedAt', e.target.value)} />
                      <FieldError message={errors.collectedAt} />
                    </label>
                  </div>
                  <p className="lab-modal-note">After saving, use <strong>Print Label</strong> from the row action to print barcode label (patient name, ID, test, time).</p>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Save Collection</button>
                  </div>
                </form>
              )}

              {modal.type === 'rejectSample' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Rejected By *
                      <select className="lab-input" value={form.rejectedBy} onChange={(e) => updateField('rejectedBy', e.target.value)}>
                        {LAB_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.rejectedBy} />
                    </label>
                    <label className="lab-field">Rejection Time *
                      <input className="lab-input" type="datetime-local" value={form.rejectedAt} onChange={(e) => updateField('rejectedAt', e.target.value)} />
                      <FieldError message={errors.rejectedAt} />
                    </label>
                  </div>
                  <label className="lab-field">Reason for rejection *
                    <textarea className="lab-textarea" value={form.reason} onChange={(e) => updateField('reason', e.target.value)} placeholder="e.g. Hemolyzed sample, insufficient volume, wrong container" />
                    <FieldError message={errors.reason} />
                  </label>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Reject & Request Recollection</button>
                  </div>
                </form>
              )}

              {modal.type === 'processing' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Assigned Technician *
                      <select className="lab-input" value={form.technician} onChange={(e) => updateField('technician', e.target.value)}>
                        {LAB_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.technician} />
                    </label>
                    <label className="lab-field">Received At *
                      <input className="lab-input" type="datetime-local" value={form.receivedAt} onChange={(e) => updateField('receivedAt', e.target.value)} />
                      <FieldError message={errors.receivedAt} />
                    </label>
                    <label className="lab-field">Processing Started At *
                      <input className="lab-input" type="datetime-local" value={form.startedAt} onChange={(e) => updateField('startedAt', e.target.value)} />
                      <FieldError message={errors.startedAt} />
                    </label>
                    <div className="lab-field">TAT / Due
                      <div className={`lab-inline-info ${isOverdue(modal.order?.dueAt) ? 'lab-critical' : ''}`}>{timeRemainingText(modal.order?.dueAt)} (Due {formatDateTimeDisplay(modal.order?.dueAt)})</div>
                    </div>
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Save Processing</button>
                  </div>
                </form>
              )}

              {(modal.type === 'result' || modal.type === 'amend') && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-modal-scroll">
                    <div className="lab-result-table-wrap">
                      <table className="lab-result-table">
                        <thead>
                          <tr>
                            <th>Test</th>
                            <th>Value <span className="lab-required">*</span></th>
                            <th>Unit</th>
                            <th>Reference Range</th>
                            <th>Flag</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(modal.order.testCodes || []).map((code) => {
                            const test = catalogueByCode[code];
                            const entry = form.results?.[code] || {};
                            const flag = displayFlag(test, entry.value);
                            const range = referenceRangeText(test);
                            return (
                              <tr key={code}>
                                <td>
                                  <div className="lab-result-test-name">{test?.name || code}</div>
                                  <div className="lab-subline">{code}</div>
                                </td>
                                <td>
                                  {test?.resultType === 'text' ? (
                                    <select className="lab-result-input" value={entry.value} onChange={(e) => updateResultField(code, 'value', e.target.value)}>
                                      <option value="">Select value</option>
                                      {(test.options || []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                  ) : (
                                    <input
                                      className="lab-result-input"
                                      type="text"
                                      inputMode="decimal"
                                      placeholder="Enter value"
                                      value={entry.value}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        if (v === '' || /^-?\d*\.?\d*$/.test(v)) updateResultField(code, 'value', v);
                                      }}
                                    />
                                  )}
                                  <FieldError message={errors[`result-${code}`]} />
                                </td>
                                <td className="lab-result-readonly">{test?.unit || '-'}</td>
                                <td className="lab-result-readonly">{range || '-'}</td>
                                <td>
                                  <span className={`lab-flag-pill ${flag === 'Critical' ? 'is-critical' : flag === 'High' || flag === 'Low' || flag === 'Abnormal' ? 'is-abnormal' : flag === 'Normal' ? 'is-normal' : ''}`}>
                                    {flag || '-'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {modal.type === 'result' && (
                      <div className="lab-form-grid">
                        <label className="lab-field">Result Entered By <span className="lab-required">*</span>
                          <select className="lab-input" value={form.resultEnteredBy} onChange={(e) => updateField('resultEnteredBy', e.target.value)}>
                            {LAB_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <FieldError message={errors.resultEnteredBy} />
                        </label>
                        <label className="lab-field">Result Time <span className="lab-required">*</span>
                          <input className="lab-input" type="datetime-local" value={form.resultAt} onChange={(e) => updateField('resultAt', e.target.value)} />
                          <FieldError message={errors.resultAt} />
                        </label>
                      </div>
                    )}

                    {modal.type === 'amend' && (
                      <div className="lab-form-grid">
                        <label className="lab-field">Amended By <span className="lab-required">*</span>
                          <select className="lab-input" value={form.amendedBy} onChange={(e) => updateField('amendedBy', e.target.value)}>
                            {LAB_STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <FieldError message={errors.amendedBy} />
                        </label>
                        <label className="lab-field">Amendment Time <span className="lab-required">*</span>
                          <input className="lab-input" type="datetime-local" value={form.amendedAt} onChange={(e) => updateField('amendedAt', e.target.value)} />
                          <FieldError message={errors.amendedAt} />
                        </label>
                        <label className="lab-field lab-field-full">Reason for amendment <span className="lab-required">*</span>
                          <textarea className="lab-textarea" value={form.reason} onChange={(e) => updateField('reason', e.target.value)} placeholder="Reason for amendment" />
                          <FieldError message={errors.reason} />
                        </label>
                      </div>
                    )}
                    <p className="lab-modal-note">Critical values raise an alert immediately on save. You will be asked to confirm before saving a critical value.</p>
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">{modal.type === 'amend' ? 'Save Amendment' : 'Save Results'}</button>
                  </div>
                </form>
              )}

              {modal.type === 'review' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-modal-section">
                    <h5>Result Summary</h5>
                    <table className="patients-table lab-report-table">
                      <thead><tr><th>Test</th><th>Value</th><th>Reference</th><th>Flag</th></tr></thead>
                      <tbody>
                        {(modal.order.testCodes || []).map((code) => {
                          const test = catalogueByCode[code];
                          const r = modal.order.results?.[code];
                          return <tr key={code}><td>{test?.name || code}</td><td>{r?.value || '-'} {r?.unit || ''}</td><td>{r?.referenceRange || '-'}</td><td className={r?.flag === 'Critical' ? 'lab-critical' : r?.flag === 'Abnormal' ? 'lab-amber' : ''}>{r?.flag || '-'}</td></tr>;
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="lab-form-grid">
                    <label className="lab-field">Decision *
                      <select className="lab-input" value={form.decision} onChange={(e) => updateField('decision', e.target.value)}>
                        <option value="Approve">Approve</option>
                        <option value="Return">Return for correction</option>
                      </select>
                    </label>
                    {form.decision === 'Approve' && (
                      <label className="lab-field">Approved By *
                        <select className="lab-input" value={form.approvedBy} onChange={(e) => updateField('approvedBy', e.target.value)}>
                          {LAB_VERIFIERS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <FieldError message={errors.approvedBy} />
                      </label>
                    )}
                    {form.decision === 'Return' && (
                      <label className="lab-field" style={{ gridColumn: '1 / -1' }}>Return Reason *
                        <textarea className="lab-textarea" value={form.reason} onChange={(e) => updateField('reason', e.target.value)} placeholder="Reason for returning to result entry" />
                        <FieldError message={errors.reason} />
                      </label>
                    )}
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">{form.decision === 'Approve' ? 'Approve Result' : 'Return for Correction'}</button>
                  </div>
                </form>
              )}

              {modal.type === 'release' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <p className="lab-modal-note">Only approved results can be released. Releasing records who released the report and when. After release the report can be viewed and printed.</p>
                  <div className="lab-form-grid">
                    <label className="lab-field">Released By *
                      <select className="lab-input" value={form.releasedBy} onChange={(e) => updateField('releasedBy', e.target.value)}>
                        {['Reception Desk', 'Lab Front Desk', ...LAB_STAFF].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.releasedBy} />
                    </label>
                    <label className="lab-field">Release Time *
                      <input className="lab-input" type="datetime-local" value={form.releasedAt} onChange={(e) => updateField('releasedAt', e.target.value)} />
                      <FieldError message={errors.releasedAt} />
                    </label>
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Release Report</button>
                  </div>
                </form>
              )}

              {modal.type === 'notifyCritical' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <p className="lab-modal-note">Critical: <strong>{modal.alert?.testName}</strong> = {modal.alert?.value} {modal.alert?.unit} ({modal.alert?.patientName}, {modal.alert?.orderId}). Record communication only; no real message is sent.</p>
                  <div className="lab-form-grid">
                    <label className="lab-field">Who was informed *
                      <input className="lab-input" value={form.notifiedTo} onChange={(e) => updateField('notifiedTo', e.target.value)} placeholder="Doctor / nurse name" />
                      <FieldError message={errors.notifiedTo} />
                    </label>
                    <label className="lab-field">Informed by *
                      <select className="lab-input" value={form.notifiedBy} onChange={(e) => updateField('notifiedBy', e.target.value)}>
                        {['Reception Desk', ...LAB_STAFF].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.notifiedBy} />
                    </label>
                    <label className="lab-field">Method *
                      <select className="lab-input" value={form.method} onChange={(e) => updateField('method', e.target.value)}>
                        {COMMUNICATION_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <FieldError message={errors.method} />
                    </label>
                    <label className="lab-field">Time *
                      <input className="lab-input" type="datetime-local" value={form.notifiedAt} onChange={(e) => updateField('notifiedAt', e.target.value)} />
                      <FieldError message={errors.notifiedAt} />
                    </label>
                  </div>
                  <label className="lab-field">Note (optional)
                    <textarea className="lab-textarea" value={form.note || ''} onChange={(e) => updateField('note', e.target.value)} />
                  </label>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Save Communication Record</button>
                  </div>
                </form>
              )}

              {modal.type === 'ackCritical' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Acknowledged By *
                      <input className="lab-input" value={form.acknowledgedBy} onChange={(e) => updateField('acknowledgedBy', e.target.value)} placeholder="Name of doctor/nurse acknowledging" />
                      <FieldError message={errors.acknowledgedBy} />
                    </label>
                    <label className="lab-field">Acknowledgement Time *
                      <input className="lab-input" type="datetime-local" value={form.acknowledgedAt} onChange={(e) => updateField('acknowledgedAt', e.target.value)} />
                      <FieldError message={errors.acknowledgedAt} />
                    </label>
                  </div>
                  <label className="lab-field">Note (optional)
                    <textarea className="lab-textarea" value={form.acknowledgementNote || ''} onChange={(e) => updateField('acknowledgementNote', e.target.value)} />
                  </label>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Record Acknowledgement</button>
                  </div>
                </form>
              )}

              {modal.type === 'escalateCritical' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <p className="lab-modal-note">Unacknowledged critical alerts should be escalated. This records the escalation only (no real message sent).</p>
                  <div className="lab-form-grid">
                    <label className="lab-field">Escalate To (doctor) *
                      <select className="lab-input" value={form.escalatedTo} onChange={(e) => updateField('escalatedTo', e.target.value)}>
                        <option value="">Select doctor</option>
                        {LAB_VERIFIERS.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <FieldError message={errors.escalatedTo} />
                    </label>
                    <label className="lab-field">Method *
                      <select className="lab-input" value={form.escalationMethod} onChange={(e) => updateField('escalationMethod', e.target.value)}>
                        {COMMUNICATION_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                      </select>
                      <FieldError message={errors.escalationMethod} />
                    </label>
                    <label className="lab-field">Escalated By *
                      <select className="lab-input" value={form.escalatedBy} onChange={(e) => updateField('escalatedBy', e.target.value)}>
                        {['Reception Desk', ...LAB_STAFF].map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.escalatedBy} />
                    </label>
                    <label className="lab-field">Escalation Time *
                      <input className="lab-input" type="datetime-local" value={form.escalatedAt} onChange={(e) => updateField('escalatedAt', e.target.value)} />
                      <FieldError message={errors.escalatedAt} />
                    </label>
                  </div>
                  <label className="lab-field">Note (optional)
                    <textarea className="lab-textarea" value={form.escalationNote || ''} onChange={(e) => updateField('escalationNote', e.target.value)} />
                  </label>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">Record Escalation</button>
                  </div>
                </form>
              )}

              {modal.type === 'testForm' && (
                <form className="lab-modal-form" onSubmit={handleSave}>
                  <div className="lab-form-grid">
                    <label className="lab-field">Test Code *
                      <input className="lab-input" value={form.code} onChange={(e) => updateField('code', e.target.value.toUpperCase())} placeholder="e.g. CBC-HB" />
                      <FieldError message={errors.code} />
                    </label>
                    <label className="lab-field">Test Name *
                      <input className="lab-input" value={form.name} onChange={(e) => updateField('name', e.target.value)} />
                      <FieldError message={errors.name} />
                    </label>
                    <label className="lab-field">Category *
                      <select className="lab-input" value={form.category} onChange={(e) => updateField('category', e.target.value)}>
                        {LAB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <FieldError message={errors.category} />
                    </label>
                    <label className="lab-field">Sample Type *
                      <select className="lab-input" value={form.sampleType} onChange={(e) => updateField('sampleType', e.target.value)}>
                        {LAB_SAMPLE_TYPES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <FieldError message={errors.sampleType} />
                    </label>
                    <label className="lab-field">Result Type *
                      <select className="lab-input" value={form.resultType} onChange={(e) => updateField('resultType', e.target.value)}>
                        <option value="numeric">Numeric</option>
                        <option value="text">Text / Options</option>
                      </select>
                    </label>
                    <label className="lab-field">Units
                      <input className="lab-input" value={form.unit} onChange={(e) => updateField('unit', e.target.value)} placeholder="e.g. mg/dL" disabled={form.resultType !== 'numeric'} />
                    </label>
                    <label className="lab-field">Ref Low
                      <input className="lab-input" value={form.refLow} onChange={(e) => updateField('refLow', e.target.value)} disabled={form.resultType !== 'numeric'} />
                      <FieldError message={errors.refLow} />
                    </label>
                    <label className="lab-field">Ref High
                      <input className="lab-input" value={form.refHigh} onChange={(e) => updateField('refHigh', e.target.value)} disabled={form.resultType !== 'numeric'} />
                      <FieldError message={errors.refHigh} />
                    </label>
                    <label className="lab-field">Critical Low
                      <input className="lab-input" value={form.criticalLow} onChange={(e) => updateField('criticalLow', e.target.value)} disabled={form.resultType !== 'numeric'} />
                      <FieldError message={errors.criticalLow} />
                    </label>
                    <label className="lab-field">Critical High
                      <input className="lab-input" value={form.criticalHigh} onChange={(e) => updateField('criticalHigh', e.target.value)} disabled={form.resultType !== 'numeric'} />
                      <FieldError message={errors.criticalHigh} />
                    </label>
                    <label className="lab-field">Text Options (comma separated)
                      <input className="lab-input" value={form.options} onChange={(e) => updateField('options', e.target.value)} placeholder="Negative, Positive" disabled={form.resultType !== 'text'} />
                      <FieldError message={errors.options} />
                    </label>
                    <label className="lab-field">Expected / Normal Text
                      <input className="lab-input" value={form.expectedText} onChange={(e) => updateField('expectedText', e.target.value)} disabled={form.resultType !== 'text'} />
                    </label>
                    <label className="lab-field">Abnormal Values (comma separated)
                      <input className="lab-input" value={form.abnormalValues} onChange={(e) => updateField('abnormalValues', e.target.value)} disabled={form.resultType !== 'text'} />
                    </label>
                    <label className="lab-field">Critical Values (comma separated)
                      <input className="lab-input" value={form.criticalValues} onChange={(e) => updateField('criticalValues', e.target.value)} disabled={form.resultType !== 'text'} />
                    </label>
                    <label className="lab-field">Turnaround Time (hours) *
                      <input className="lab-input" type="number" min="0" value={form.turnaroundHours} onChange={(e) => updateField('turnaroundHours', e.target.value)} />
                      <FieldError message={errors.turnaroundHours} />
                    </label>
                    <label className="lab-field">Price (₹) *
                      <input className="lab-input" type="number" min="0" value={form.price} onChange={(e) => updateField('price', e.target.value)} />
                      <FieldError message={errors.price} />
                    </label>
                    <label className="patients-label lab-check-label">
                      <span>Active</span>
                      <input type="checkbox" checked={!!form.active} onChange={(e) => updateField('active', e.target.checked)} />
                    </label>
                  </div>
                  <div className="lab-modal-footer">
                    <button type="button" className="lab-btn lab-btn-secondary" onClick={closeModal}>Cancel</button>
                    <button type="submit" className="lab-btn lab-btn-primary">{form.originalCode ? 'Save Test' : 'Add Test'}</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}


