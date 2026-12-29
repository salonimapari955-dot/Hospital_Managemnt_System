import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SHIFTS,
  ALL_WARDS,
  dateOf,
  formatDateTime,
  formatVitalsPair,
  getOverdueCutoff,
  getShiftForDateTime,
  getShiftForTime,
  getStaffId,
  getWardForBed,
  isCriticalVitals,
  latestVitals,
  matchesDateShift,
  NURSING_SHIFTS,
  NURSING_STAFF,
  NURSING_WARDS,
  nursingAssignmentsSampleData,
  nursingHandoversSampleData,
  nursingMedicinesSampleData,
  nursingNotesSampleData,
  nursingVitalsSampleData,
  SAMPLE_DATE,
} from './nursingStationSampleData';
import '../styles/PatientsPage.css';
import '../styles/NursingStation.css';

const TABS = [
  { id: 'patients', label: 'Patients', placeholder: 'Search patient, bed, doctor or nurse...' },
  { id: 'medication', label: 'Medication', placeholder: 'Search medicine, patient or status...' },
  { id: 'nurses', label: 'Nurses', placeholder: 'Search name, staff ID, ward or shift...' },
  { id: 'notes', label: 'Nursing Notes', placeholder: 'Search note, patient or nurse...' },
  { id: 'handovers', label: 'Handovers', placeholder: 'Search shift, ward, nurse or summary...' },
];

const EXPORT_COLUMNS = {
  patients: [
    { label: 'Patient', value: (row) => row.patientName },
    { label: 'Patient ID', value: (row) => row.patientId },
    { label: 'Bed', value: (row) => row.bed },
    { label: 'Doctor', value: (row) => row.doctor },
    { label: 'Assigned Nurse', value: (row) => row.assignedNurse },
    { label: 'Latest Vitals (BP / Pulse / SpO2)', value: (row) => formatVitalsPair(row.latest) },
    { label: 'Last Recorded', value: (row) => formatDateTime(row.latest?.recordedAt) },
  ],
  medication: [
    { label: 'Date', value: (row) => row.date },
    { label: 'Time', value: (row) => row.time },
    { label: 'Patient', value: (row) => row.patientName },
    { label: 'Bed', value: (row) => row.bed },
    { label: 'Medicine', value: (row) => row.medicine },
    { label: 'Dose', value: (row) => row.dose },
    { label: 'Route', value: (row) => row.route },
    { label: 'Status', value: (row) => row.status },
    { label: 'Given By', value: (row) => row.givenBy || '—' },
  ],
  nurses: [
    { label: 'Name', value: (row) => row.nurse },
    { label: 'Staff ID', value: (row) => row.staffId },
    { label: 'Ward', value: (row) => row.ward },
    { label: 'Shift', value: (row) => row.shift },
    { label: 'Date', value: (row) => row.date },
    { label: 'Patient Count', value: (row) => row.patientCount },
    { label: 'Status', value: (row) => row.status },
  ],
  notes: [
    { label: 'Date and Time', value: (row) => formatDateTime(row.dateTime) },
    { label: 'Patient', value: (row) => row.patientName },
    { label: 'Bed', value: (row) => row.bed },
    { label: 'Note', value: (row) => row.note },
    { label: 'Nurse', value: (row) => row.nurse },
  ],
  handovers: [
    { label: 'Shift', value: (row) => row.shift },
    { label: 'Ward', value: (row) => row.ward },
    { label: 'From', value: (row) => row.from },
    { label: 'To', value: (row) => row.to },
    { label: 'Summary', value: (row) => row.summary },
    { label: 'Status', value: (row) => row.status === 'Pending' ? 'Pending' : 'Accepted' },
  ],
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

function nowLocalInput() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function nextId(prefix, rows) {
  const max = rows.reduce((current, row) => {
    const numeric = Number(String(row.id || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > current ? numeric : current;
  }, 0);
  return `${prefix}-${max + 1}`;
}

function wardMatches(filter, ward) {
  return filter === ALL_WARDS || ward === filter;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function FieldError({ message }) {
  return message ? <em className="ns-field-error">{message}</em> : null;
}

function NursingStationPage({ admissions = [], patients = [] }) {
  const [dateFilter, setDateFilter] = useState(SAMPLE_DATE);
  const [shiftFilter, setShiftFilter] = useState(ALL_SHIFTS);
  const [wardFilter, setWardFilter] = useState(ALL_WARDS);
  const [activeTab, setActiveTab] = useState('patients');
  const [search, setSearch] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [page, setPage] = useState(1);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [vitalsByPatient, setVitalsByPatient] = useState(nursingVitalsSampleData);
  const [medicines, setMedicines] = useState(nursingMedicinesSampleData);
  const [notes] = useState(nursingNotesSampleData);
  const [handovers] = useState(nursingHandoversSampleData);
  const [assignments, setAssignments] = useState(nursingAssignmentsSampleData);
  const [modal, setModal] = useState(null);
  const [drawerPatientId, setDrawerPatientId] = useState(null);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');
  const tabsRef = useRef(null);

  const patientMap = useMemo(
    () => new Map(patients.map((patient) => [patient.id, patient])),
    [patients],
  );

  const activePatientRows = useMemo(
    () => admissions
      .filter((admission) => !admission.dischargeDate)
      .map((admission) => ({
        ...admission,
        patientName: patientMap.get(admission.patientId)?.name || admission.patientId,
        ward: getWardForBed(admission.bed),
        vitals: vitalsByPatient[admission.patientId] || [],
      })),
    [admissions, patientMap, vitalsByPatient],
  );

  const activeAssignments = useMemo(
    () => assignments.filter((assignment) => assignment.active !== false),
    [assignments],
  );

  const coverageAssignments = useMemo(
    () => activeAssignments.filter((assignment) => matchesDateShift(assignment.date, assignment.shift, dateFilter, shiftFilter)),
    [activeAssignments, dateFilter, shiftFilter],
  );

  const filteredAssignments = useMemo(
    () => coverageAssignments.filter((assignment) => wardMatches(wardFilter, assignment.ward)),
    [coverageAssignments, wardFilter],
  );

  const filteredVitalsByPatient = useMemo(() => {
    const result = {};
    Object.entries(vitalsByPatient).forEach(([patientId, entries]) => {
      result[patientId] = entries.filter((entry) => matchesDateShift(
        dateOf(entry.recordedAt),
        getShiftForDateTime(entry.recordedAt),
        dateFilter,
        shiftFilter,
      ));
    });
    return result;
  }, [vitalsByPatient, dateFilter, shiftFilter]);

  const filteredMedicines = useMemo(
    () => medicines.filter((row) => (
      matchesDateShift(row.date || SAMPLE_DATE, getShiftForTime(row.time), dateFilter, shiftFilter)
      && wardMatches(wardFilter, getWardForBed(row.bed))
    )),
    [medicines, dateFilter, shiftFilter, wardFilter],
  );

  const filteredNotes = useMemo(
    () => notes.filter((row) => (
      matchesDateShift(dateOf(row.dateTime), getShiftForDateTime(row.dateTime), dateFilter, shiftFilter)
      && wardMatches(wardFilter, getWardForBed(row.bed))
    )),
    [notes, dateFilter, shiftFilter, wardFilter],
  );

  const filteredHandovers = useMemo(
    () => handovers.filter((row) => (
      matchesDateShift(dateOf(row.dateTime), row.shift, dateFilter, shiftFilter)
      && wardMatches(wardFilter, row.ward)
    )),
    [handovers, dateFilter, shiftFilter, wardFilter],
  );

  const patientRows = useMemo(() => {
    const wardIndex = {};
    return activePatientRows.map((row) => {
      if (!wardMatches(wardFilter, row.ward)) return { ...row, assignedNurse: 'Unassigned', covered: false, latest: null };
      const candidates = coverageAssignments.filter((assignment) => assignment.ward === row.ward);
      const index = wardIndex[row.ward] || 0;
      wardIndex[row.ward] = index + 1;
      return {
        ...row,
        assignedNurse: candidates.length > 0 ? candidates[index % candidates.length].nurse : 'Unassigned',
        covered: candidates.length > 0,
        latest: latestVitals(filteredVitalsByPatient[row.patientId]),
      };
    });
  }, [activePatientRows, coverageAssignments, filteredVitalsByPatient, wardFilter]);

  const filteredPatients = useMemo(
    () => patientRows.filter((row) => (shiftFilter === ALL_SHIFTS || row.covered) && wardMatches(wardFilter, row.ward)),
    [patientRows, shiftFilter, wardFilter],
  );

  const nameOf = (patientId) => patientMap.get(patientId)?.name || patientId;

  const kpis = [
    { id: 'admitted', label: 'Admitted Patients', value: filteredPatients.length, tone: 'neutral', tab: 'patients' },
    { id: 'nurses', label: 'Nurses on Duty', value: filteredAssignments.length, tone: 'neutral', tab: 'nurses' },
    { id: 'due', label: 'Medicines Due', value: filteredMedicines.filter((row) => row.status === 'Due').length, tone: 'amber', tab: 'medication' },
    { id: 'missed', label: 'Missed Medicines', value: filteredMedicines.filter((row) => row.status === 'Missed').length, tone: 'amber', tab: 'medication' },
    { id: 'critical', label: 'Critical Alerts', value: filteredPatients.filter((row) => isCriticalVitals(row.latest)).length, tone: 'critical', tab: 'patients' },
  ];

  const wardOverview = useMemo(() => NURSING_WARDS.map((ward) => {
    const wardPatients = activePatientRows.filter((row) => row.ward === ward.name);
    const wardNurses = coverageAssignments.filter((assignment) => assignment.ward === ward.name);
    const wardMedicines = medicines.filter((row) => (
      wardMatches(ward.name, getWardForBed(row.bed))
      && matchesDateShift(row.date || SAMPLE_DATE, getShiftForTime(row.time), dateFilter, shiftFilter)
    ));
    const alerts = wardPatients.filter((row) => isCriticalVitals(latestVitals(filteredVitalsByPatient[row.patientId]))).length;
    return {
      name: ward.name,
      occupied: wardPatients.length,
      total: ward.beds.length,
      nurses: wardNurses.length,
      perNurse: wardNurses.length > 0 ? (wardPatients.length / wardNurses.length).toFixed(1) : '0',
      due: wardMedicines.filter((row) => row.status === 'Due').length,
      missed: wardMedicines.filter((row) => row.status === 'Missed').length,
      alerts,
    };
  }), [activePatientRows, coverageAssignments, medicines, dateFilter, shiftFilter, filteredVitalsByPatient]);

  const attentionItems = useMemo(() => {
    const items = [];
    const cutoff = getOverdueCutoff(dateFilter);
    const nameOf = (patientId) => patientMap.get(patientId)?.name || patientId;

    filteredPatients.forEach((row) => {
      if (!isCriticalVitals(row.latest)) return;
      items.push({
        id: `critical-${row.patientId}`,
        priority: 1,
        tone: 'critical',
        category: 'Critical vitals',
        title: `${row.patientName} (${row.bed})`,
        detail: formatVitalsPair(row.latest),
        meta: row.ward,
        sortTime: row.latest?.recordedAt || '',
        viewKind: 'patient',
        patientId: row.patientId,
      });
    });

    filteredMedicines.forEach((row) => {
      if (row.status === 'Missed') {
        items.push({
          id: `missed-${row.id}`,
          priority: 2,
          tone: 'amber',
          category: 'Missed medicine',
          title: `${row.medicine} - ${nameOf(row.patientId)} (${row.bed})`,
          detail: row.reason || `Scheduled ${row.time} - reason not recorded`,
          meta: getWardForBed(row.bed),
          sortTime: `${row.date || SAMPLE_DATE}T${row.time}`,
          viewKind: 'patient',
          patientId: row.patientId,
        });
      } else if (row.status === 'Due' && `${row.date || SAMPLE_DATE}T${row.time}` < cutoff) {
        items.push({
          id: `overdue-${row.id}`,
          priority: 3,
          tone: 'amber',
          category: 'Overdue medicine',
          title: `${row.medicine} - ${nameOf(row.patientId)} (${row.bed})`,
          detail: `${row.dose} / ${row.route} - scheduled ${row.time}`,
          meta: getWardForBed(row.bed),
          sortTime: `${row.date || SAMPLE_DATE}T${row.time}`,
          viewKind: 'patient',
          patientId: row.patientId,
        });
      }
    });

    filteredHandovers.forEach((row) => {
      if (row.status !== 'Pending') return;
      items.push({
        id: `handover-${row.id}`,
        priority: 4,
        tone: 'amber',
        category: 'Pending handover',
        title: `${row.shift} - ${row.ward}`,
        detail: `${row.from} to ${row.to} - ${row.summary}`,
        meta: row.ward,
        sortTime: dateOf(row.dateTime) === dateFilter ? row.dateTime.slice(11, 16) : row.dateTime,
        viewKind: 'handover',
        row,
      });
    });

    return items.sort((a, b) => a.priority - b.priority || String(a.sortTime).localeCompare(String(b.sortTime)));
  }, [filteredPatients, filteredMedicines, filteredHandovers, dateFilter, patientMap]);

  const tabRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const nameOf = (patientId) => patientMap.get(patientId)?.name || patientId;
    let rows;

    if (activeTab === 'patients') {
      rows = filteredPatients
        .filter((row) => !criticalOnly || isCriticalVitals(row.latest))
        .map((row) => ({
          ...row,
          searchText: [row.patientName, row.patientId, row.bed, row.doctor, row.assignedNurse, row.ward, formatVitalsPair(row.latest)].join(' '),
        }));
    } else if (activeTab === 'medication') {
      rows = filteredMedicines.map((row) => ({
        ...row,
        patientName: nameOf(row.patientId),
        searchText: [row.date, row.time, nameOf(row.patientId), row.patientId, row.bed, row.medicine, row.dose, row.route, row.status, row.givenBy, row.reason].join(' '),
      }));
    } else if (activeTab === 'nurses') {
      rows = filteredAssignments.map((row) => ({
        ...row,
        staffId: row.staffId || getStaffId(row.nurse),
        patientCount: filteredPatients.filter((patient) => patient.assignedNurse === row.nurse).length,
        searchText: [row.nurse, row.staffId, row.ward, row.shift, row.date, row.status].join(' '),
      }));
    } else if (activeTab === 'notes') {
      rows = filteredNotes.map((row) => ({
        ...row,
        patientName: nameOf(row.patientId),
        searchText: [formatDateTime(row.dateTime), nameOf(row.patientId), row.patientId, row.bed, row.note, row.nurse].join(' '),
      }));
    } else {
      rows = filteredHandovers.map((row) => ({
        ...row,
        searchText: [row.shift, row.ward, row.from, row.to, row.summary, row.status].join(' '),
      }));
    }

    if (!query) return rows;
    return rows.filter((row) => String(row.searchText).toLowerCase().includes(query));
  }, [activeTab, search, criticalOnly, filteredPatients, filteredMedicines, filteredAssignments, filteredNotes, filteredHandovers, patientMap]);

  const totalPages = Math.max(1, Math.ceil(tabRows.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageRows = tabRows.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const changeWard = (nextWard) => {
    setWardFilter(nextWard);
    setPage(1);
  };

  const changeTab = (nextTab, options = {}) => {
    setActiveTab(nextTab);
    setSearch(options.search || '');
    setCriticalOnly(Boolean(options.criticalOnly));
    setPage(1);
    setNotice('');
  };

  const handleCardClick = (kpi) => {
    if (kpi.id === 'due') changeTab('medication', { search: 'Due' });
    else if (kpi.id === 'missed') changeTab('medication', { search: 'Missed' });
    else if (kpi.id === 'critical') changeTab('patients', { criticalOnly: true });
    else changeTab(kpi.tab);
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const openModal = (type, extra = {}) => {
    setModal({ type, ...extra });
    setErrors({});
    setNotice('');
    if (type === 'assign') {
      const source = extra.row;
      setForm({
        nurse: source?.nurse || '',
        ward: source?.ward || '',
        shift: source?.shift || '',
        date: source?.date || dateFilter || '',
      });
    } else if (type === 'given' || type === 'missed') {
      setForm({ givenBy: '', givenAt: nowLocalInput(), reason: '' });
    } else if (type === 'correction') {
      setForm({ status: '', givenBy: '', givenAt: nowLocalInput(), reason: '' });
    } else if (type === 'vitalsCorrection') {
      const entry = extra.entry;
      setForm({
        bp: entry?.bp || '',
        pulse: entry?.pulse || '',
        spo2: entry?.spo2 || '',
        recordedBy: '',
        recordedAt: nowLocalInput(),
        reason: '',
      });
    } else {
      setForm({});
    }
  };

  const closeModal = useCallback(() => {
    let hasData = false;
    if (modal?.type === 'assign') {
      const source = modal.row || {};
      hasData = ['nurse', 'ward', 'shift', 'date'].some((key) => String(form[key] || '') !== String(source[key] || ''));
    } else if (['given', 'missed', 'correction'].includes(modal?.type)) {
      hasData = ['givenBy', 'reason', 'status'].some((key) => String(form[key] || '').trim() !== '');
    } else if (modal?.type === 'vitalsCorrection') {
      const source = modal.entry || {};
      hasData = ['recordedBy', 'reason'].some((key) => String(form[key] || '').trim() !== '')
        || ['bp', 'pulse', 'spo2'].some((key) => String(form[key] || '') !== String(source[key] || ''));
    }
    if (hasData && !window.confirm('Discard the entered details?')) return;
    setModal(null);
    setForm({});
    setErrors({});
  }, [modal, form]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (drawerPatientId) setDrawerPatientId(null);
        else if (modal) closeModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerPatientId, modal, form, closeModal]);

  const validateForm = () => {
    const nextErrors = {};
    if (modal.type === 'assign') {
      if (!form.nurse) nextErrors.nurse = 'Select a nurse.';
      if (!form.ward) nextErrors.ward = 'Select a ward.';
      if (!form.shift) nextErrors.shift = 'Select a shift.';
      if (!form.date) nextErrors.date = 'Select a date.';
      const overlap = activeAssignments.some((assignment) => (
        assignment.id !== modal.row?.id
        && assignment.nurse === form.nurse
        && assignment.date === form.date
        && assignment.shift === form.shift
      ));
      if (form.nurse && form.date && form.shift && overlap) {
        nextErrors.nurse = 'This nurse already has an assignment for that date and shift.';
      }
    } else if (modal.type === 'given' || modal.type === 'missed' || modal.type === 'correction') {
      if (!form.givenBy) nextErrors.givenBy = 'Select the user recording this entry.';
      if (!form.givenAt) nextErrors.givenAt = 'Select the time.';
      if (modal.type === 'correction' && !form.status) nextErrors.status = 'Select the corrected status.';
      if (!String(form.reason || '').trim()) {
        nextErrors.reason = modal.type === 'correction' ? 'A correction reason is required.' : 'A reason is required for a missed dose.';
      }
    } else if (modal.type === 'vitalsCorrection') {
      const bp = String(form.bp || '').trim();
      const bpParts = bp.split('/');
      const systolic = Number(bpParts[0]);
      const diastolic = Number(bpParts[1]);
      if (!/^\d{2,3}\/\d{2,3}$/.test(bp) || systolic < 50 || systolic > 300 || diastolic < 30 || diastolic > 200) {
        nextErrors.bp = 'Enter BP as systolic/diastolic (e.g. 120/80).';
      }
      const pulse = Number(form.pulse);
      if (!String(form.pulse || '').trim() || !Number.isFinite(pulse) || pulse < 30 || pulse > 220) {
        nextErrors.pulse = 'Enter pulse between 30 and 220.';
      }
      const spo2 = Number(form.spo2);
      if (!String(form.spo2 || '').trim() || !Number.isFinite(spo2) || spo2 < 50 || spo2 > 100) {
        nextErrors.spo2 = 'Enter SpO2 between 50 and 100.';
      }
      if (!form.recordedBy) nextErrors.recordedBy = 'Select the user recording this correction.';
      if (!form.recordedAt) nextErrors.recordedAt = 'Select the time.';
      if (!String(form.reason || '').trim()) nextErrors.reason = 'A correction reason is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    if (modal.type === 'assign') {
      const id = nextId('AS-', assignments);
      const entry = {
        id,
        nurse: form.nurse,
        staffId: getStaffId(form.nurse),
        ward: form.ward,
        shift: form.shift,
        date: form.date,
        status: 'On Duty',
        createdAt: nowLocalInput(),
        createdBy: 'Super Admin',
        ...(modal.row ? { correctionOf: modal.row.id } : {}),
      };
      setAssignments((current) => [
        ...current.map((row) => (row.id === modal.row?.id ? { ...row, active: false, supersededBy: id } : row)),
        entry,
      ]);
      setNotice(modal.row ? 'Assignment updated as a new entry; previous assignment retained.' : 'Nurse assignment saved.');
    } else if (modal.type === 'given' || modal.type === 'missed') {
      const status = modal.type === 'given' ? 'Given' : 'Missed';
      setMedicines((current) => current.map((row) => (
        row.id === modal.row.id
          ? {
            ...row,
            status,
            givenBy: form.givenBy,
            givenAt: form.givenAt,
            reason: status === 'Missed' ? String(form.reason).trim() : '',
          }
          : row
      )));
      setNotice(status === 'Given' ? 'Dose confirmed as given.' : 'Missed dose recorded with reason.');
    } else if (modal.type === 'correction') {
      setMedicines((current) => [...current, {
        ...modal.row,
        id: nextId('MED-', current),
        status: form.status,
        givenBy: form.givenBy,
        givenAt: form.givenAt,
        reason: String(form.reason).trim(),
        correctionOf: modal.row.id,
      }]);
      setNotice('Medication correction saved as a new entry.');
    } else if (modal.type === 'vitalsCorrection') {
      setVitalsByPatient((current) => ({
        ...current,
        [modal.patientId]: [...(current[modal.patientId] || []), {
          id: nextId('V-', Object.values(current).flat()),
          bp: String(form.bp).trim(),
          pulse: String(form.pulse).trim(),
          spo2: String(form.spo2).trim(),
          recordedAt: form.recordedAt,
          recordedBy: form.recordedBy,
          reason: String(form.reason).trim(),
          correctionOf: modal.entry.id,
        }],
      }));
      setNotice('Vitals correction saved as a new entry.');
    }

    setModal(null);
    setForm({});
    setErrors({});
  };

  const openView = (item) => {
    if (item.viewKind === 'patient') setDrawerPatientId(item.patientId);
    else openModal('handoverView', { row: item.row });
  };

  const exportCurrentTab = (kind) => {
    const columns = EXPORT_COLUMNS[activeTab];
    const title = TABS.find((tab) => tab.id === activeTab)?.label || activeTab;
    const fileBase = `nursing-${activeTab}-${dateFilter || 'all-dates'}`;
    const filterText = `${dateFilter ? `Date: ${dateFilter}` : 'Date: All'} | Shift: ${shiftFilter} | Ward: ${wardFilter}`;

    if (kind === 'excel') {
      const header = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
      const body = tabRows.map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(column.value(row))}</td>`).join('')}</tr>`).join('');
      const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8" /></head><body><h3>Nursing Station - ${escapeHtml(title)}</h3><p>${escapeHtml(filterText)}</p><table border="1"><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></body></html>`;
      const blob = new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileBase}.xls`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setNotice(`Exported ${tabRows.length} ${title} row(s) to Excel.`);
      return;
    }

    const header = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('');
    const body = tabRows.length > 0
      ? tabRows.map((row) => `<tr>${columns.map((column) => `<td>${escapeHtml(column.value(row))}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columns.length}">No records match the current filters.</td></tr>`;
    const printHtml = `<!doctype html><html><head><meta charset="utf-8" /><title>Nursing Station - ${escapeHtml(title)}</title><style>body{font-family:Segoe UI,Arial,sans-serif;color:#0F172A;padding:24px;font-size:12px}h2{margin:0 0 6px;font-size:18px}p{margin:0 0 16px;color:#475569}table{border-collapse:collapse;width:100%}th,td{border:1px solid #E5E9F0;padding:8px;text-align:left;vertical-align:top}th{background:#F7F9FC;font-weight:600}@page{size:landscape;margin:14mm}</style></head><body><h2>Nursing Station - ${escapeHtml(title)}</h2><p>${escapeHtml(filterText)}</p><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></body></html>`;
    const frame = document.createElement('iframe');
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    document.body.appendChild(frame);
    frame.contentDocument.open();
    frame.contentDocument.write(printHtml);
    frame.contentDocument.close();
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 1000);
    setNotice('Print dialog opened - choose Save as PDF.');
  };

  const renderSectionTable = (headers, children, extraClass = '') => (
    <div className={`ns-table-scroll ns-view-scroll ${extraClass}`}>
      <table className="patients-table ns-table ns-view-table">
        <thead>
          <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );

  const renderFooter = () => (
    <div className="patients-footer ns-footer">
      <span>
        Showing {tabRows.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}-
        {Math.min(safePage * rowsPerPage, tabRows.length)} of {tabRows.length}
      </span>
      <div className="ns-footer-controls">
        <label className="patients-rows-per-page">
          <span>Rows per page:</span>
          <select
            value={rowsPerPage}
            onChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(1); }}
            aria-label="Rows per page"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
          </select>
        </label>
        <nav className="patients-pagination" aria-label="Pagination">
          <button type="button" disabled={safePage === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
            <button
              key={number}
              type="button"
              className={number === safePage ? 'is-current' : ''}
              onClick={() => setPage(number)}
            >
              {number}
            </button>
          ))}
          <button type="button" disabled={safePage === totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>
            Next
          </button>
        </nav>
      </div>
    </div>
  );

  const renderTabTable = () => {
    if (activeTab === 'patients') {
      return renderSectionTable(
        ['Patient', 'Bed', 'Doctor', 'Assigned Nurse', 'Latest Vitals (BP / Pulse / SpO2)', 'Last Recorded', 'Action'],
        pageRows.length === 0
          ? <tr><td className="ns-empty" colSpan={7}>No admitted patients match the current filters.</td></tr>
          : pageRows.map((row) => (
            <tr key={row.patientId}>
              <td>
                <strong>{row.patientName}</strong>
                <div className="ns-subline">{row.patientId}</div>
              </td>
              <td>{row.bed}</td>
              <td>{row.doctor}</td>
              <td>{row.assignedNurse}</td>
              <td className={isCriticalVitals(row.latest) ? 'ns-critical' : ''}>{formatVitalsPair(row.latest)}</td>
              <td>{formatDateTime(row.latest?.recordedAt)}</td>
              <td>
                <button type="button" className="ns-link-btn" onClick={() => setDrawerPatientId(row.patientId)}>View</button>
              </td>
            </tr>
          )),
        'ns-tab-scroll',
      );
    }

    if (activeTab === 'medication') {
      return renderSectionTable(
        ['Time', 'Patient', 'Medicine', 'Dose', 'Route', 'Status', 'Given By', 'Action'],
        pageRows.length === 0
          ? <tr><td className="ns-empty" colSpan={8}>No medication records match the current filters.</td></tr>
          : pageRows.map((row) => (
            <tr key={row.id}>
              <td>{row.time}</td>
              <td>
                <strong>{row.patientName}</strong>
                <div className="ns-subline">{row.patientId} / {row.bed}</div>
              </td>
              <td>
                {row.medicine}
                {row.correctionOf && <div className="ns-subline">Correction of {row.correctionOf}</div>}
                {row.reason && <div className="ns-subline">Reason: {row.reason}</div>}
              </td>
              <td>{row.dose}</td>
              <td>{row.route}</td>
              <td className={row.status === 'Missed' ? 'ns-amber' : 'ns-status'}>{row.status}</td>
              <td>{row.givenBy || '—'}</td>
              <td>
                <div className="ns-actions">
                  {row.status === 'Due' ? (
                    <>
                      <button type="button" className="ns-link-btn" onClick={() => openModal('given', { row })}>Given</button>
                      <span className="ns-action-sep">|</span>
                      <button type="button" className="ns-link-btn" onClick={() => openModal('missed', { row })}>Missed</button>
                    </>
                  ) : (
                    <button type="button" className="ns-link-btn" onClick={() => openModal('correction', { row })}>Correct</button>
                  )}
                </div>
              </td>
            </tr>
          )),
        'ns-tab-scroll',
      );
    }

    if (activeTab === 'nurses') {
      return renderSectionTable(
        ['Name', 'Staff ID', 'Ward', 'Shift', 'Patient Count', 'Status', 'Action'],
        pageRows.length === 0
          ? <tr><td className="ns-empty" colSpan={7}>No nurse assignments match the current filters.</td></tr>
          : pageRows.map((row) => (
            <tr key={row.id}>
              <td><strong>{row.nurse}</strong></td>
              <td>{row.staffId}</td>
              <td>{row.ward}</td>
              <td>{row.shift}</td>
              <td>{row.patientCount}</td>
              <td className="ns-status">{row.status}</td>
              <td>
                <button type="button" className="ns-link-btn" onClick={() => openModal('assign', { row })}>Edit Assignment</button>
              </td>
            </tr>
          )),
        'ns-tab-scroll',
      );
    }

    if (activeTab === 'notes') {
      return renderSectionTable(
        ['Date and Time', 'Patient', 'Note', 'Nurse'],
        pageRows.length === 0
          ? <tr><td className="ns-empty" colSpan={4}>No nursing notes match the current filters.</td></tr>
          : pageRows.map((row) => (
            <tr key={row.id}>
              <td>{formatDateTime(row.dateTime)}</td>
              <td>
                <strong>{row.patientName}</strong>
                <div className="ns-subline">{row.patientId} / {row.bed}</div>
              </td>
              <td className="ns-note-cell">{row.note}</td>
              <td>{row.nurse}</td>
            </tr>
          )),
        'ns-tab-scroll',
      );
    }

    return renderSectionTable(
      ['Shift', 'Ward', 'From', 'To', 'Summary', 'Status', 'Action'],
      pageRows.length === 0
        ? <tr><td className="ns-empty" colSpan={7}>No shift handovers match the current filters.</td></tr>
        : pageRows.map((row) => (
          <tr key={row.id}>
            <td>{row.shift}</td>
            <td>{row.ward}</td>
            <td>{row.from}</td>
            <td>{row.to}</td>
            <td className="ns-note-cell">{row.summary}</td>
            <td className={row.status === 'Pending' ? 'ns-amber' : 'ns-status'}>{row.status === 'Pending' ? 'Pending' : 'Accepted'}</td>
            <td>
              <button type="button" className="ns-link-btn" onClick={() => openModal('handoverView', { row })}>View</button>
            </td>
          </tr>
        )),
      'ns-tab-scroll',
    );
  };

  const renderDrawerContent = () => {
    const patient = patientRows.find((row) => row.patientId === drawerPatientId);
    if (!patient) return <p className="ns-empty">Patient record is no longer active.</p>;
    const patientVitals = filteredVitalsByPatient[patient.patientId] || [];
    const patientMedicines = medicines.filter((row) => (
      row.patientId === patient.patientId
      && matchesDateShift(row.date || SAMPLE_DATE, getShiftForTime(row.time), dateFilter, ALL_SHIFTS)
    ));
    const patientNotes = notes.filter((row) => (
      row.patientId === patient.patientId
      && matchesDateShift(dateOf(row.dateTime), getShiftForDateTime(row.dateTime), dateFilter, ALL_SHIFTS)
    ));

    return (
      <>
        <div className="ns-drawer-details">
          <div><span>Patient ID</span><strong>{patient.patientId}</strong></div>
          <div><span>Bed</span><strong>{patient.bed}</strong></div>
          <div><span>Ward</span><strong>{patient.ward}</strong></div>
          <div><span>Doctor</span><strong>{patient.doctor}</strong></div>
          <div><span>Assigned Nurse</span><strong>{patient.assignedNurse}</strong></div>
          <div><span>Admitted</span><strong>{patient.admissionDate}</strong></div>
          <div className="ns-drawer-wide"><span>Previous Medical Issue</span><strong>{patient.previousMedicalIssue || '—'}</strong></div>
        </div>

        <div className="ns-modal-section">
          <h5>Vitals History</h5>
          {renderSectionTable(
            ['Date and Time', 'BP', 'Pulse', 'SpO2', 'Recorded By', 'Action'],
            patientVitals.length === 0
              ? <tr><td className="ns-empty" colSpan={6}>No vitals recorded for the selected filters.</td></tr>
              : patientVitals.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatDateTime(entry.recordedAt)}</td>
                  <td className={isCriticalVitals(entry) ? 'ns-critical' : ''}>{entry.bp}</td>
                  <td className={isCriticalVitals(entry) ? 'ns-critical' : ''}>{entry.pulse}</td>
                  <td className={isCriticalVitals(entry) ? 'ns-critical' : ''}>{entry.spo2}%</td>
                  <td>{entry.recordedBy}</td>
                  <td>
                    <button
                      type="button"
                      className="ns-link-btn"
                      onClick={() => openModal('vitalsCorrection', { patientId: patient.patientId, entry })}
                    >
                      Correct
                    </button>
                    {entry.reason && <div className="ns-subline">Reason: {entry.reason}</div>}
                  </td>
                </tr>
              )),
          )}
        </div>

        <div className="ns-modal-section">
          <h5>Medicines</h5>
          {renderSectionTable(
            ['Time', 'Medicine', 'Dose', 'Route', 'Status', 'Given By'],
            patientMedicines.length === 0
              ? <tr><td className="ns-empty" colSpan={6}>No medicines recorded for the selected date.</td></tr>
              : patientMedicines.map((row) => (
                <tr key={row.id}>
                  <td>{row.time}</td>
                  <td>{row.medicine}</td>
                  <td>{row.dose}</td>
                  <td>{row.route}</td>
                  <td className={row.status === 'Missed' ? 'ns-amber' : 'ns-status'}>{row.status}</td>
                  <td>{row.givenBy || '—'}</td>
                </tr>
              )),
          )}
        </div>

        <div className="ns-modal-section">
          <h5>Nursing Notes</h5>
          {renderSectionTable(
            ['Date and Time', 'Note', 'Nurse'],
            patientNotes.length === 0
              ? <tr><td className="ns-empty" colSpan={3}>No nursing notes recorded for the selected date.</td></tr>
              : patientNotes.map((row) => (
                <tr key={row.id}>
                  <td>{formatDateTime(row.dateTime)}</td>
                  <td>{row.note}</td>
                  <td>{row.nurse}</td>
                </tr>
              )),
          )}
        </div>
      </>
    );
  };

  const renderModalContent = () => {
    if (modal.type === 'handoverView') {
      const row = modal.row;
      return (
        <div className="ns-modal-note ns-handover-details">
          <div><strong>Shift:</strong> {row.shift}</div>
          <div><strong>Ward:</strong> {row.ward}</div>
          <div><strong>Date and Time:</strong> {formatDateTime(row.dateTime)}</div>
          <div><strong>From:</strong> {row.from}</div>
          <div><strong>To:</strong> {row.to}</div>
          <div><strong>Status:</strong> {row.status === 'Pending' ? 'Pending' : 'Accepted'}</div>
          <div><strong>Summary:</strong> {row.summary}</div>
        </div>
      );
    }

    if (modal.type === 'assign') {
      return (
        <form id="ns-modal-form" onSubmit={handleSave} className="patients-form-grid">
          <label>
            Nurse
            <select value={form.nurse} onChange={(event) => updateField('nurse', event.target.value)}>
              <option value="">Select nurse</option>
              {NURSING_STAFF.map((nurse) => <option key={nurse} value={nurse}>{nurse} ({getStaffId(nurse)})</option>)}
            </select>
            <FieldError message={errors.nurse} />
          </label>
          <label>
            Ward
            <select value={form.ward} onChange={(event) => updateField('ward', event.target.value)}>
              <option value="">Select ward</option>
              {NURSING_WARDS.map((ward) => <option key={ward.name} value={ward.name}>{ward.name}</option>)}
            </select>
            <FieldError message={errors.ward} />
          </label>
          <label>
            Shift
            <select value={form.shift} onChange={(event) => updateField('shift', event.target.value)}>
              <option value="">Select shift</option>
              {NURSING_SHIFTS.map((shift) => <option key={shift} value={shift}>{shift}</option>)}
            </select>
            <FieldError message={errors.shift} />
          </label>
          <label>
            Date
            <input type="date" value={form.date} onChange={(event) => updateField('date', event.target.value)} />
            <FieldError message={errors.date} />
          </label>
          {modal.row && <div className="patients-form-full ns-modal-note">Updating an assignment saves a new entry and keeps the previous assignment in history.</div>}
        </form>
      );
    }

    if (modal.type === 'vitalsCorrection') {
      return (
        <form id="ns-modal-form" onSubmit={handleSave} className="patients-form-grid">
          <div className="patients-form-full ns-modal-note">
            Correction for {formatDateTime(modal.entry.recordedAt)} ({modal.entry.bp} / {modal.entry.pulse} / {modal.entry.spo2}%). Saved as a new entry; the original record is kept.
          </div>
          <label>
            BP (systolic/diastolic)
            <input type="text" value={form.bp} onChange={(event) => updateField('bp', event.target.value)} />
            <FieldError message={errors.bp} />
          </label>
          <label>
            Pulse (bpm)
            <input type="text" value={form.pulse} onChange={(event) => updateField('pulse', event.target.value)} />
            <FieldError message={errors.pulse} />
          </label>
          <label>
            SpO2 (%)
            <input type="text" value={form.spo2} onChange={(event) => updateField('spo2', event.target.value)} />
            <FieldError message={errors.spo2} />
          </label>
          <label>
            Recorded By
            <select value={form.recordedBy} onChange={(event) => updateField('recordedBy', event.target.value)}>
              <option value="">Select user</option>
              {NURSING_STAFF.map((nurse) => <option key={nurse} value={nurse}>{nurse}</option>)}
            </select>
            <FieldError message={errors.recordedBy} />
          </label>
          <label className="patients-form-full">
            Time
            <input type="datetime-local" value={form.recordedAt} onChange={(event) => updateField('recordedAt', event.target.value)} />
            <FieldError message={errors.recordedAt} />
          </label>
          <label className="patients-form-full">
            Correction Reason
            <textarea
              className="ns-textarea"
              rows={3}
              value={form.reason}
              onChange={(event) => updateField('reason', event.target.value)}
              placeholder="Enter reason for this correction"
            />
            <FieldError message={errors.reason} />
          </label>
        </form>
      );
    }

    const isCorrection = modal.type === 'correction';
    return (
      <form id="ns-modal-form" onSubmit={handleSave} className="patients-form-grid">
        <div className="patients-form-full ns-modal-note">
          <div><strong>{nameOf(modal.row.patientId)}</strong> ({modal.row.patientId}) - Bed {modal.row.bed}</div>
          <div>{modal.row.date} {modal.row.time} | {modal.row.medicine} | {modal.row.dose} | {modal.row.route}</div>
          {modal.type === 'given' && <div>Confirm that this dose was given to the patient.</div>}
          {isCorrection && <div>Corrections are saved as a new entry with user and time; the original record is kept.</div>}
        </div>
        {isCorrection && (
          <label>
            Corrected Status
            <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
              <option value="">Select status</option>
              <option value="Given">Given</option>
              <option value="Missed">Missed</option>
            </select>
            <FieldError message={errors.status} />
          </label>
        )}
        <label>
          {isCorrection ? 'Recorded By' : 'Given By'}
          <select value={form.givenBy} onChange={(event) => updateField('givenBy', event.target.value)}>
            <option value="">Select user</option>
            {NURSING_STAFF.map((nurse) => <option key={nurse} value={nurse}>{nurse}</option>)}
          </select>
          <FieldError message={errors.givenBy} />
        </label>
        <label>
          Time
          <input type="datetime-local" value={form.givenAt} onChange={(event) => updateField('givenAt', event.target.value)} />
          <FieldError message={errors.givenAt} />
        </label>
        {(modal.type === 'missed' || isCorrection) && (
          <label className="patients-form-full">
            {isCorrection ? 'Correction Reason' : 'Reason for Missed Dose'}
            <textarea
              className="ns-textarea"
              rows={3}
              value={form.reason}
              onChange={(event) => updateField('reason', event.target.value)}
              placeholder={isCorrection ? 'Enter reason for this correction' : 'Enter reason for missed dose'}
            />
            <FieldError message={errors.reason} />
          </label>
        )}
      </form>
    );
  };

  const isViewModal = modal?.type === 'handoverView';
  const isConfirmModal = ['given', 'missed', 'correction', 'vitalsCorrection'].includes(modal?.type);
  const modalTitle = {
    assign: modal?.row ? 'Edit Nurse Assignment' : 'Assign Nurse',
    given: 'Confirm Dose Given',
    missed: 'Record Missed Dose',
    correction: 'Add Medication Correction',
    vitalsCorrection: 'Correct Vitals Entry',
    handoverView: 'Handover Details',
  }[modal?.type] || '';

  const drawerPatient = patientRows.find((row) => row.patientId === drawerPatientId);

  return (
    <div className="ns-page">
      <div className="ns-content">
        <header className="ns-header">
          <div>
            <h1 className="ns-title">Nursing Station</h1>
            <p className="ns-subtitle">Ward coverage, medication safety and shift handovers</p>
          </div>
          <div className="ns-header-controls">
            <label className="ns-filter">
              <span className="ns-sr-only">Date</span>
              <input
                type="date"
                value={dateFilter}
                onChange={(event) => { setDateFilter(event.target.value); setPage(1); }}
                aria-label="Date filter"
              />
            </label>
            <label className="ns-filter">
              <span className="ns-sr-only">Shift filter</span>
              <select
                value={shiftFilter}
                onChange={(event) => { setShiftFilter(event.target.value); setPage(1); }}
                aria-label="Shift filter"
              >
                <option value={ALL_SHIFTS}>All Shifts</option>
                {NURSING_SHIFTS.map((shift) => <option key={shift} value={shift}>{shift}</option>)}
              </select>
            </label>
            <label className="ns-filter">
              <span className="ns-sr-only">Ward filter</span>
              <select
                value={wardFilter}
                onChange={(event) => changeWard(event.target.value)}
                aria-label="Ward filter"
              >
                <option value={ALL_WARDS}>{ALL_WARDS}</option>
                {NURSING_WARDS.map((ward) => <option key={ward.name} value={ward.name}>{ward.name}</option>)}
              </select>
            </label>
            <button type="button" className="patients-btn patients-btn--blue" onClick={() => openModal('assign')}>
              <PlusIcon />
              <span>Assign Nurse</span>
            </button>
          </div>
        </header>

        {notice && <p className="ns-notice" role="status">{notice}</p>}

        <section className="ns-kpis" aria-label="Nursing Station metrics">
          {kpis.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ns-kpi-card"
              onClick={() => handleCardClick(item)}
              aria-label={`${item.label}: ${item.value}. Open related list`}
            >
              <span className="ns-kpi-label">{item.label}</span>
              <strong className={`ns-kpi-value ${item.tone === 'critical' && item.value > 0 ? 'ns-kpi-value--critical' : ''} ${item.tone === 'amber' && item.value > 0 ? 'ns-kpi-value--amber' : ''}`}>
                {item.value}
              </strong>
              <span className="ns-kpi-link">View list</span>
            </button>
          ))}
        </section>

        <section className="ns-card" aria-label="Needs Attention">
          <div className="ns-card-head">
            <h2 className="ns-card-title">Needs Attention</h2>
            <span className="ns-card-meta">{attentionItems.length} item{attentionItems.length === 1 ? '' : 's'}</span>
          </div>
          {attentionItems.length === 0 ? (
            <p className="ns-empty">No critical vitals, overdue or missed medicines, or pending handovers for the selected filters.</p>
          ) : (
            <div className="ns-attention-list">
              {attentionItems.map((item) => (
                <div className={`ns-attention-row ns-attention-row--${item.tone}`} key={item.id}>
                  <div className="ns-attention-copy">
                    <div className="ns-attention-top">
                      <span className="ns-attention-category">{item.category}</span>
                      <strong>{item.title}</strong>
                    </div>
                    <div className="ns-attention-detail">{item.detail}</div>
                    <div className="ns-subline">{item.meta}</div>
                  </div>
                  <button type="button" className="ns-link-btn" onClick={() => openView(item)}>View</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ns-card" aria-label="Ward Overview">
          <h2 className="ns-card-title">Ward Overview</h2>
          <div className="ns-table-scroll">
            <table className="patients-table ns-table ns-ward-table">
              <thead>
                <tr>
                  <th>Ward</th>
                  <th>Occupied / Total Beds</th>
                  <th>Nurses on Duty</th>
                  <th>Patients per Nurse</th>
                  <th>Medicines Due</th>
                  <th>Missed</th>
                  <th>Alerts</th>
                </tr>
              </thead>
              <tbody>
                {wardOverview.map((row) => (
                  <tr
                    key={row.name}
                    className={`ns-ward-row ${wardFilter === row.name ? 'is-active' : ''}`}
                    onClick={() => changeWard(wardFilter === row.name ? ALL_WARDS : row.name)}
                  >
                    <td>
                      <button
                        type="button"
                        className="ns-ward-link"
                        onClick={(event) => {
                          event.stopPropagation();
                          changeWard(wardFilter === row.name ? ALL_WARDS : row.name);
                        }}
                      >
                        {row.name}
                      </button>
                    </td>
                    <td>{row.occupied} / {row.total}</td>
                    <td>{row.nurses}</td>
                    <td>{row.perNurse}</td>
                    <td>{row.due}</td>
                    <td className={row.missed > 0 ? 'ns-amber' : ''}>{row.missed}</td>
                    <td className={row.alerts > 0 ? 'ns-critical' : ''}>{row.alerts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="ns-card ns-tabs-card" aria-label="Nursing Station records" ref={tabsRef}>
          <div className="ns-tabs-head">
            <div className="ns-tabs" role="tablist" aria-label="Nursing Station sections">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`ns-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                  onClick={() => changeTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="ns-export-buttons">
              <button type="button" className="patients-btn patients-btn--secondary" onClick={() => exportCurrentTab('excel')}>
                Export Excel
              </button>
              <button type="button" className="patients-btn patients-btn--secondary" onClick={() => exportCurrentTab('pdf')}>
                Export PDF
              </button>
            </div>
          </div>

          <div className="patients-toolbar ns-toolbar">
            <label className="patients-search">
              <SearchIcon />
              <input
                type="text"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                placeholder={TABS.find((tab) => tab.id === activeTab)?.placeholder}
                aria-label={`Search ${activeTab}`}
              />
            </label>
            <div className="patients-toolbar-right">
              {criticalOnly && (
                <button type="button" className="ns-filter-chip" onClick={() => { setCriticalOnly(false); setPage(1); }}>
                  Critical only - clear
                </button>
              )}
              <span className="ns-ward-active">
                {dateFilter ? dateFilter : 'All dates'} | {shiftFilter === ALL_SHIFTS ? 'All Shifts' : shiftFilter} | {wardFilter}
              </span>
            </div>
          </div>

          <div className="ns-tab-content">
            {renderTabTable()}
            {renderFooter()}
          </div>
        </section>
      </div>

      {drawerPatient && (
        <div className="ns-drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDrawerPatientId(null); }}>
          <aside className="ns-drawer" role="dialog" aria-modal="true" aria-label={`Patient view - ${drawerPatient.patientName}`}>
            <div className="ns-drawer-header">
              <div>
                <h4>{drawerPatient.patientName}</h4>
                <span className="ns-subline">{drawerPatient.patientId} | Bed {drawerPatient.bed} | {drawerPatient.ward}</span>
              </div>
              <button type="button" className="patients-modal-close" onClick={() => setDrawerPatientId(null)} aria-label="Close patient view">
                <CloseIcon />
              </button>
            </div>
            <div className="ns-drawer-body">{renderDrawerContent()}</div>
          </aside>
        </div>
      )}

      {modal && (
        <div className="patients-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div
            className={`patients-modal ${isViewModal ? 'patients-modal--confirm' : isConfirmModal ? 'patients-modal--confirm' : 'patients-modal--form'}`}

            role="dialog"
            aria-modal="true"
            aria-label={modalTitle}
          >
            <div className="patients-modal-header">
              <h4>{modalTitle}</h4>
              <button type="button" className="patients-modal-close" onClick={closeModal} aria-label="Close">
                <CloseIcon />
              </button>
            </div>
            {renderModalContent()}
            <div className="patients-modal-footer">
              <button type="button" className="patients-btn patients-btn--secondary" onClick={closeModal}>
                {isViewModal ? 'Close' : 'Cancel'}
              </button>
              {!isViewModal && (
                <button type="submit" form="ns-modal-form" className="patients-btn patients-btn--blue">
                  {modal.type === 'given' ? 'Confirm Given' : 'Save'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NursingStationPage;
