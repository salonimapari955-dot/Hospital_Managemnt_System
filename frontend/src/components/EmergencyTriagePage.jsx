import { useEffect, useMemo, useState } from 'react';
import { calculateAge } from './patientsSampleData';
import {
  getFreeBeds,
  getNextIpdMeta,
  getNextPatientId,
  IPD_CONSULTANT_DOCTORS,
} from './patientReportsSampleData';
import { emergencyCasesSampleData, ER_BEDS_TOTAL } from './emergencyTriageSampleData';
import '../styles/PatientsPage.css';
import '../styles/EmergencyTriagePage.css';

const TRIAGE_ORDER = { Red: 0, Yellow: 1, Green: 2 };
const TRIAGE_COLORS = { Red: '#DE350B', Yellow: '#F29D12', Green: '#00875A' };
const ACTIVE_STATUSES = ['Registered', 'Waiting', 'Under Observation', 'In Treatment'];

function ActionIcon({ name }) {
  const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  switch (name) {
    case 'triage': return <svg {...common}><path d="M12 3v18" /><path d="M5 8h14" /><circle cx="12" cy="12" r="9" /></svg>;
    case 'file': return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>;
    case 'alert': return <svg {...common}><path d="M12 3 2 20h20L12 3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>;
    case 'trauma': return <svg {...common}><path d="M12 2v4" /><path d="M12 18v4" /><path d="M2 12h4" /><path d="M18 12h4" /><path d="m4.9 4.9 2.8 2.8" /><path d="m16.3 16.3 2.8 2.8" /></svg>;
    case 'ambulance': return <svg {...common}><path d="M10 10H6" /><path d="M8 8v4" /><path d="M3 7h11v8H3z" /><path d="M14 10h4l3 3v2h-7v-5Z" /><circle cx="7.5" cy="17.5" r="1.5" /><circle cx="17.5" cy="17.5" r="1.5" /></svg>;
    case 'heart': return <svg {...common}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /><path d="M3.22 12H9.5l.7-1 2.1 4.5 1.6-3.5H20.8" /></svg>;
    case 'ot': return <svg {...common}><path d="M3 10h18" /><path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /><path d="M12 4v3" /><path d="M7 14h10" /><path d="M9 18h6" /><path d="M10 14l-1 4" /><path d="M14 14l1 4" /></svg>;
    case 'bed': return <svg {...common}><path d="M2 4v16" /><path d="M2 8h18a2 2 0 0 1 2 2v10" /><path d="M2 17h20" /><path d="M6 8v9" /></svg>;
    case 'lab': return <svg {...common}><path d="M10 2v7.31" /><path d="M14 9.3V2" /><path d="M8.5 2h7" /><path d="M14 9.3a6.5 6.5 0 1 1-4 0" /><path d="M5.52 16h12.96" /></svg>;
    case 'poison': return <svg {...common}><path d="M9 3h6" /><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" /><path d="M7.5 15h9" /></svg>;
    case 'death': return <svg {...common}><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z" /><path d="m9 9 6 6" /><path d="m15 9-6 6" /></svg>;
    case 'upload': return <svg {...common}><path d="M12 16V3" /><path d="m7 8 5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>;
    default: return <svg {...common}><circle cx="12" cy="12" r="9" /></svg>;
  }
}

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);

function nowIso() {
  return new Date().toISOString();
}

function formatTimeIn(iso) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '-';
  return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function waitMinutes(iso, now) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return 0;
  return Math.max(0, Math.floor((now - dt.getTime()) / 60000));
}

function formatWait(minutes) {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function dobFromAge(years) {
  const y = Number(years || 0);
  const today = new Date();
  return `${today.getFullYear() - y}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function emptyTriageForm() {
  return {
    nameOrId: '',
    age: '',
    gender: '',
    modeOfArrival: '',
    triage: '',
    chiefComplaint: '',
    gcs: '',
    painScore: '',
    bp: '',
    pulse: '',
    spo2: '',
    rr: '',
    temp: '',
    bloodSugar: '',
  };
}

function getNextErNo(cases) {
  const max = cases.reduce((acc, item) => {
    const n = Number(String(item.erNo || '').replace(/\D/g, ''));
    return Number.isFinite(n) && n > acc ? n : acc;
  }, 1000);
  return `ER-${max + 1}`;
}

function display(value) {
  return value !== undefined && value !== null && String(value).trim() !== '' ? value : '-';
}

function emptyVitalsEntry() {
  return { bp: '', pulse: '', spo2: '', gcs: '', rr: '', temp: '' };
}

function historyValue(value) {
  return value !== undefined && value !== null && String(value).trim() !== '' ? value : '—';
}

function formatAgeGender(age, gender) {
  const ageText = display(age);
  const genderText = { Male: 'M', Female: 'F', Other: 'O' }[gender] || display(gender);
  return `${ageText === '-' ? '—' : `${ageText}y`} / ${genderText === '-' ? '—' : genderText}`;
}

function formatVitals(vitals = {}) {
  const spo2 = display(vitals.spo2);
  return `${display(vitals.bp)} / ${display(vitals.pulse)} / ${spo2 === '-' ? '-' : `${spo2}%`} · GCS ${display(vitals.gcs)}`;
}

function EmergencyTriagePage({
  patients = [],
  setPatients,
  admissions = [],
  setAdmissions,
}) {
  const [cases, setCases] = useState(emergencyCasesSampleData);
  const [form, setForm] = useState(emptyTriageForm);
  const [formErrors, setFormErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now());
  const [detailsErNo, setDetailsErNo] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [vitalsEntry, setVitalsEntry] = useState(emptyVitalsEntry);
  const [popupOpen, setPopupOpen] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setVitalsEntry(emptyVitalsEntry());
  }, [detailsErNo]);

  const sortedCases = useMemo(() => [...cases].sort((a, b) => {
    const byTriage = (TRIAGE_ORDER[a.triage] ?? 9) - (TRIAGE_ORDER[b.triage] ?? 9);
    if (byTriage !== 0) return byTriage;
    return waitMinutes(b.timeIn, now) - waitMinutes(a.timeIn, now);
  }), [cases, now]);

  const totalPages = Math.max(1, Math.ceil(sortedCases.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const pageCases = sortedCases.slice(startIndex, startIndex + rowsPerPage);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  const activeCases = useMemo(
    () => cases.filter((item) => ACTIVE_STATUSES.includes(item.status)),
    [cases],
  );

  const counts = useMemo(() => {
    const red = activeCases.filter((item) => item.triage === 'Red').length;
    const yellow = activeCases.filter((item) => item.triage === 'Yellow').length;
    const green = activeCases.filter((item) => item.triage === 'Green').length;
    const bedsUsed = activeCases.length;
    const avgWait = activeCases.length
      ? Math.round(activeCases.reduce((sum, item) => sum + waitMinutes(item.timeIn, now), 0) / activeCases.length)
      : 0;
    return { red, yellow, green, bedsUsed, avgWait };
  }, [activeCases, now]);

  const selectedCase = useMemo(
    () => (detailsErNo ? cases.find((item) => item.erNo === detailsErNo) || null : null),
    [detailsErNo, cases],
  );

  const showNotice = (message) => setNotice(message);

  const updateForm = (patch) => {
    setForm((current) => ({ ...current, ...patch }));
  };

  const handleNameOrIdChange = (value) => {
    const patch = { nameOrId: value };
    const query = value.trim().toLowerCase();
    if (query) {
      const found = patients.find((p) => (
        p.id.toLowerCase() === query || p.name.toLowerCase() === query
      ));
      if (found) {
        if (found.dob) {
          const { years, months, days } = calculateAge(found.dob);
          patch.age = String(years);
        }
        if (found.gender) patch.gender = found.gender;
      }
    }
    setForm((current) => ({ ...current, ...patch }));
    setFormErrors((current) => ({
      ...current,
      nameOrId: undefined,
      age: undefined,
      gender: undefined,
    }));
  };

  const validateTriageForm = () => {
    const errors = {};
    if (!form.nameOrId.trim()) errors.nameOrId = 'Name or patient ID is required.';
    if (!form.triage) errors.triage = 'Select a triage category.';
    if (!form.chiefComplaint.trim()) errors.chiefComplaint = 'Chief complaint is required.';

    const numericFields = [
      ['age', 'Age', 0, 120],
      ['gcs', 'GCS', 3, 15],
      ['painScore', 'Pain Score', 0, 10],
      ['pulse', 'Pulse', 0, 300],
      ['spo2', 'SpO2', 0, 100],
      ['rr', 'Respiratory Rate', 0, 100],
      ['temp', 'Temperature', 25, 45],
      ['bloodSugar', 'Blood Sugar', 0, 1000],
    ];
    numericFields.forEach(([field, label, min, max]) => {
      const raw = String(form[field] || '').trim();
      if (raw === '') return;
      const value = Number(raw);
      if (!Number.isFinite(value) || value < min || value > max) {
        errors[field] = `${label} must be between ${min} and ${max}.`;
      }
    });
    if (form.bp.trim() && !/^\d{2,3}\s*\/\s*\d{2,3}$/.test(form.bp.trim())) {
      errors.bp = 'Use format 120/80.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = (event) => {
    event.preventDefault();
    if (!validateTriageForm()) return;

    const query = form.nameOrId.trim().toLowerCase();
    const existing = patients.find((p) => (
      p.id.toLowerCase() === query || p.name.toLowerCase() === query
    ));

    let patientId = existing?.id || '';
    let patientName = existing?.name || form.nameOrId.trim();
    if (!existing && typeof setPatients === 'function') {
      patientId = getNextPatientId(patients);
      const ageYears = form.age !== '' ? Number(form.age) : 0;
      const newPatient = {
        id: patientId,
        name: patientName,
        dob: dobFromAge(ageYears),
        gender: form.gender || '',
        phone: '',
        guardianName: '',
        address: '',
        dead: 'no',
        disabled: 'no',
      };
      setPatients((current) => [newPatient, ...current]);
    }

    const vitals = {
      bp: form.bp.trim(),
      pulse: form.pulse.trim(),
      spo2: form.spo2.trim(),
      gcs: form.gcs.trim(),
      rr: form.rr.trim(),
      temp: form.temp.trim(),
      bloodSugar: form.bloodSugar.trim(),
      painScore: form.painScore.trim(),
    };
    const timestamp = nowIso();
    const newCase = {
      erNo: getNextErNo(cases),
      timeIn: timestamp,
      patient: patientName,
      patientId,
      age: form.age !== '' ? Number(form.age) : (existing?.dob ? calculateAge(existing.dob).years : ''),
      gender: form.gender || existing?.gender || '',
      chiefComplaint: form.chiefComplaint.trim(),
      triage: form.triage,
      vitals,
      vitalsHistory: [{ time: timestamp, bp: vitals.bp, pulse: vitals.pulse, spo2: vitals.spo2, gcs: vitals.gcs, rr: vitals.rr, temp: vitals.temp }],
      doctor: 'Unassigned',
      status: 'Registered',
      modeOfArrival: form.modeOfArrival || 'Walk-in',
    };

    setCases((current) => [newCase, ...current]);
    setForm(emptyTriageForm());
    setFormErrors({});
    setPopupOpen(false);
    setPage(1);
    showNotice(`Registered ${newCase.patient} as ${newCase.erNo} (${newCase.triage}).`);
  };

  const updateCase = (erNo, patch) => {
    setCases((current) => current.map((item) => (item.erNo === erNo ? { ...item, ...patch } : item)));
  };

  const openDetails = (erNo) => {
    setVitalsEntry(emptyVitalsEntry());
    setDetailsErNo(erNo);
  };

  const hasVitalsEntry = Object.values(vitalsEntry).some((value) => String(value || '').trim() !== '');

  const updateVitalsEntry = (field, value) => {
    setVitalsEntry((current) => ({ ...current, [field]: value }));
  };

  const recordVitals = (erNo) => {
    const caseItem = cases.find((item) => item.erNo === erNo);
    if (!caseItem || !hasVitalsEntry) return;
    const timestamp = nowIso();
    const reading = Object.fromEntries(
      Object.entries(vitalsEntry).map(([field, value]) => [field, String(value ?? '').trim()]),
    );
    const filled = Object.fromEntries(
      Object.entries(reading).filter(([, value]) => value !== ''),
    );
    updateCase(erNo, {
      vitals: { ...caseItem.vitals, ...filled },
      vitalsHistory: [
        ...(caseItem.vitalsHistory || []),
        { time: timestamp, ...reading },
      ],
    });
    setVitalsEntry(emptyVitalsEntry());
    showNotice(`Vitals recorded for ${erNo}.`);
  };

  const admitToIpd = (caseItem) => {
    const freeBeds = getFreeBeds(admissions);
    if (freeBeds.length === 0) {
      showNotice('No free IPD beds are available right now.');
      return;
    }
    const meta = getNextIpdMeta(admissions);
    const newAdmission = {
      ipdNo: meta.ipdNo,
      caseId: meta.caseId,
      patientId: caseItem.patientId || caseItem.erNo,
      generatedBy: 'Emergency / Triage',
      doctor: caseItem.doctor && caseItem.doctor !== 'Unassigned' ? caseItem.doctor : IPD_CONSULTANT_DOCTORS[0],
      bed: freeBeds[0],
      admissionDate: new Date().toISOString().slice(0, 10),
      dischargeDate: '',
      isAntenatal: 'No',
      previousMedicalIssue: caseItem.chiefComplaint,
      creditLimit: 20000,
      erNo: caseItem.erNo,
    };
    if (typeof setAdmissions === 'function') setAdmissions((current) => [newAdmission, ...current]);
    updateCase(caseItem.erNo, { status: 'Admitted to IPD' });
    setDetailsErNo(null);
    showNotice(`${caseItem.patient} admitted to IPD (${meta.ipdNo}, bed ${newAdmission.bed}).`);
  };

  const completeAction = (caseItem, action) => {
    if (action === 'Discharge') {
      updateCase(caseItem.erNo, { status: 'Discharged' });
      showNotice(`${caseItem.patient} discharged from Emergency.`);
    } else if (action === 'Refer') {
      updateCase(caseItem.erNo, { status: 'Referred' });
      showNotice(`${caseItem.patient} marked as referred.`);
    } else if (action === 'Death Declaration') {
      updateCase(caseItem.erNo, { status: 'Deceased' });
      showNotice(`Death declaration recorded for ${caseItem.patient} (${caseItem.erNo}).`);
    }
    setConfirmAction(null);
    setDetailsErNo(null);
  };

  const openNewEmergency = () => {
    setForm(emptyTriageForm());
    setFormErrors({});
    setPopupOpen(true);
  };

  const closeNewEmergency = () => {
    const hasData = Object.values(form).some((value) => String(value || '').trim() !== '');
    if (hasData && !window.confirm('Discard the entered triage assessment?')) return;
    setPopupOpen(false);
    setForm(emptyTriageForm());
    setFormErrors({});
  };

  const stats = [
    { label: 'Critical', hint: 'Red triage', value: counts.red, color: '#DE350B', tint: '#FFEBE6', icon: 'alert' },
    { label: 'Urgent', hint: 'Yellow triage', value: counts.yellow, color: '#F29D12', tint: '#FFF7E6', icon: 'trauma' },
    { label: 'Non-Urgent', hint: 'Green triage', value: counts.green, color: '#00875A', tint: '#E3FCEF', icon: 'heart' },
    { label: 'ER Beds Used', hint: `of ${ER_BEDS_TOTAL} beds`, value: `${counts.bedsUsed}/${ER_BEDS_TOTAL}`, color: '#0052CC', tint: '#E9F2FF', icon: 'bed' },
    { label: 'Avg Wait Time', hint: 'active cases', value: formatWait(counts.avgWait), color: '#6554C0', tint: '#F3F0FF', icon: 'triage' },
  ];

  return (
    <div className="er-page">
      <div className="er-header">
        <div>
          <h1 className="er-title">Emergency / Triage</h1>
          <p className="er-subtitle">Emergency intake · Triage · Rapid assessment</p>
        </div>
        <button type="button" className="er-primary-btn" onClick={openNewEmergency}>New Emergency</button>
      </div>

      {notice && <p className="er-notice" role="status">{notice}</p>}

      <div className="er-stats">
        {stats.map((stat) => (
          <div className="er-stat-card" key={stat.label} style={{ borderTopColor: stat.color }}>
            <div className="er-stat-icon" style={{ background: stat.tint, color: stat.color }}>
              <ActionIcon name={stat.icon} />
            </div>
            <div className="er-stat-copy">
              <span className="er-stat-label">{stat.label}</span>
              <strong className="er-stat-value">{stat.value}</strong>
              <span className="er-stat-hint">{stat.hint}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="er-card er-cases-card" aria-label="Active Emergency Cases">
        <div className="er-card-head er-cases-head">
          <div className="er-cases-title">
            <span className="er-cases-icon" aria-hidden="true"><ActionIcon name="ambulance" /></span>
            <h3>Active Emergency Cases</h3>
          </div>
          <span className="er-cases-hint">Sorted by triage priority · Waits over 30 min highlighted</span>
        </div>
        <div className="er-table-scroll er-cases-scroll">
          <table className="er-table er-cases-table">
            <colgroup>
              <col style={{ width: '7%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '20%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '9%' }} />
              <col style={{ width: '7%' }} />
            </colgroup>
            <thead>
              <tr>
                <th>ER No.</th>
                <th>Time In</th>
                <th>Patient</th>
                <th>Age/Gender</th>
                <th>Chief Complaint</th>
                <th>Triage</th>
                <th>Vitals</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pageCases.length > 0 ? pageCases.map((item) => {
                const waited = waitMinutes(item.timeIn, now);
                const longWait = waited > 30 && ACTIVE_STATUSES.includes(item.status);
                return (
                  <tr key={item.erNo}>
                    <td className="er-cell-strong">{item.erNo}</td>
                    <td className={longWait ? 'er-long-wait-time' : undefined}>{formatTimeIn(item.timeIn)}</td>
                    <td className="er-cell-strong">{item.patient}</td>
                    <td>{formatAgeGender(item.age, item.gender)}</td>
                    <td className="er-complaint" title={item.chiefComplaint}>{item.chiefComplaint}</td>
                    <td><span className={`er-pill er-triage-${String(item.triage || '').toLowerCase()}`}>{item.triage}</span></td>
                    <td className="er-vitals-cell">{formatVitals(item.vitals)}</td>
                    <td>{item.doctor && item.doctor !== 'Unassigned' ? item.doctor : '—'}</td>
                    <td><span className="er-status-pill">{item.status}</span></td>
                    <td><button type="button" className="er-view-btn" onClick={() => openDetails(item.erNo)}>View</button></td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={10} className="er-empty">No emergency cases.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="er-cases-footer">
          <div className="er-cases-footer-left">
            <span className="er-cases-entries">
              Showing {sortedCases.length === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(startIndex + rowsPerPage, sortedCases.length)} of {sortedCases.length} entries
            </span>
            <label className="er-cases-rows">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(1); }}
                aria-label="Rows per page"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>
          <nav className="patients-pagination er-cases-pagination" aria-label="Pagination">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            {pageNumbers.map((number) => (
              <button
                key={number}
                type="button"
                className={number === safePage ? 'is-current' : ''}
                onClick={() => setPage(number)}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next
            </button>
          </nav>
        </div>
      </section>

      {popupOpen && (
        <div className="patients-modal-backdrop er-triage-backdrop" onClick={closeNewEmergency}>
          <div className="patients-modal er-triage-modal" role="dialog" aria-modal="true" aria-label="Triage Assessment" onClick={(e) => e.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>Triage Assessment</h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={closeNewEmergency}><CloseIcon /></button>
            </div>
            <form onSubmit={handleRegister} noValidate className="er-triage-form">
              <div className="er-triage-body">
                <div className="er-form-grid">
                  <label className="er-field er-span-2">
                    <span>Name or patient ID <span className="er-req">*</span></span>
                    <input type="text" value={form.nameOrId} onChange={(e) => handleNameOrIdChange(e.target.value)} placeholder="Enter patient name or existing ID" />
                    {formErrors.nameOrId && <em className="er-error">{formErrors.nameOrId}</em>}
                  </label>
                  <label className="er-field">
                    <span>Age</span>
                    <input type="number" min="0" max="120" value={form.age} onChange={(e) => updateForm({ age: e.target.value })} placeholder="Years" />
                    {formErrors.age && <em className="er-error">{formErrors.age}</em>}
                  </label>
                  <label className="er-field">
                    <span>Gender</span>
                    <select value={form.gender} onChange={(e) => updateForm({ gender: e.target.value })}>
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="er-field">
                    <span>Mode of Arrival</span>
                    <select value={form.modeOfArrival} onChange={(e) => updateForm({ modeOfArrival: e.target.value })}>
                      <option value="">Select</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Ambulance">Ambulance</option>
                      <option value="Police">Police</option>
                      <option value="Referred">Referred</option>
                    </select>
                  </label>
                  <label className="er-field">
                    <span>Triage Category <span className="er-req">*</span></span>
                    <select value={form.triage} onChange={(e) => updateForm({ triage: e.target.value })}>
                      <option value="">Select triage (nurse)</option>
                      <option value="Red">Red — Critical</option>
                      <option value="Yellow">Yellow — Urgent</option>
                      <option value="Green">Green — Non-Urgent</option>
                    </select>
                    {formErrors.triage && <em className="er-error">{formErrors.triage}</em>}
                  </label>
                  <label className="er-field er-span-2">
                    <span>Chief Complaint <span className="er-req">*</span></span>
                    <textarea rows={3} value={form.chiefComplaint} onChange={(e) => updateForm({ chiefComplaint: e.target.value })} placeholder="Describe the chief complaint" />
                    {formErrors.chiefComplaint && <em className="er-error">{formErrors.chiefComplaint}</em>}
                  </label>
                  <label className="er-field">
                    <span>GCS</span>
                    <input type="number" min="3" max="15" value={form.gcs} onChange={(e) => updateForm({ gcs: e.target.value })} placeholder="3-15" />
                    {formErrors.gcs && <em className="er-error">{formErrors.gcs}</em>}
                  </label>
                  <label className="er-field">
                    <span>Pain Score</span>
                    <input type="number" min="0" max="10" value={form.painScore} onChange={(e) => updateForm({ painScore: e.target.value })} placeholder="0-10" />
                    {formErrors.painScore && <em className="er-error">{formErrors.painScore}</em>}
                  </label>
                  <label className="er-field">
                    <span>BP</span>
                    <input type="text" value={form.bp} onChange={(e) => updateForm({ bp: e.target.value })} placeholder="120/80" />
                    {formErrors.bp && <em className="er-error">{formErrors.bp}</em>}
                  </label>
                  <label className="er-field">
                    <span>Pulse</span>
                    <input type="number" min="0" max="300" value={form.pulse} onChange={(e) => updateForm({ pulse: e.target.value })} placeholder="bpm" />
                    {formErrors.pulse && <em className="er-error">{formErrors.pulse}</em>}
                  </label>
                  <label className="er-field">
                    <span>SpO2</span>
                    <input type="number" min="0" max="100" value={form.spo2} onChange={(e) => updateForm({ spo2: e.target.value })} placeholder="%" />
                    {formErrors.spo2 && <em className="er-error">{formErrors.spo2}</em>}
                  </label>
                  <label className="er-field">
                    <span>Respiratory Rate</span>
                    <input type="number" min="0" max="100" value={form.rr} onChange={(e) => updateForm({ rr: e.target.value })} placeholder="/min" />
                    {formErrors.rr && <em className="er-error">{formErrors.rr}</em>}
                  </label>
                  <label className="er-field">
                    <span>Temperature</span>
                    <input type="number" min="25" max="45" step="0.1" value={form.temp} onChange={(e) => updateForm({ temp: e.target.value })} placeholder="°C" />
                    {formErrors.temp && <em className="er-error">{formErrors.temp}</em>}
                  </label>
                  <label className="er-field">
                    <span>Blood Sugar</span>
                    <input type="number" min="0" max="1000" value={form.bloodSugar} onChange={(e) => updateForm({ bloodSugar: e.target.value })} placeholder="mg/dL" />
                    {formErrors.bloodSugar && <em className="er-error">{formErrors.bloodSugar}</em>}
                  </label>
                </div>
              </div>
              <div className="patients-modal-footer">
                <button type="button" className="patients-btn patients-btn--secondary" onClick={closeNewEmergency}>Cancel</button>
                <button type="submit" className="patients-btn patients-btn--blue">Register ER Case</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCase && (
        <div className="patients-modal-backdrop er-details-backdrop" onClick={() => setDetailsErNo(null)}>
          <div className="patients-modal er-details-modal" role="dialog" aria-modal="true" aria-label={`Emergency case ${selectedCase.erNo}`} onClick={(e) => e.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>
                {selectedCase.erNo} · {selectedCase.patient}
                <span className="er-pill" style={{ marginLeft: 10, background: `${TRIAGE_COLORS[selectedCase.triage] || '#64748B'}1A`, color: TRIAGE_COLORS[selectedCase.triage] || '#64748B' }}>{selectedCase.triage}</span>
              </h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={() => setDetailsErNo(null)}><CloseIcon /></button>
            </div>
            <div className="er-details-body">
              <div className="er-details-meta">
                <span><b>Time In:</b> {formatTimeIn(selectedCase.timeIn)}</span>
                <span><b>Wait:</b> {formatWait(waitMinutes(selectedCase.timeIn, now))}</span>
                <span><b>Age/Gender:</b> {display(selectedCase.age)}{selectedCase.age !== '' ? ' Y' : ''} / {display(selectedCase.gender)}</span>
                <span><b>Arrival:</b> {display(selectedCase.modeOfArrival)}</span>
                <span><b>Status:</b> {selectedCase.status}</span>
              </div>
              <p className="er-details-complaint"><b>Chief Complaint:</b> {selectedCase.chiefComplaint}</p>

              <div className="er-details-grid">
                <label className="er-field">
                  <span>Assign Doctor</span>
                  <select
                    value={selectedCase.doctor}
                    onChange={(e) => {
                      updateCase(selectedCase.erNo, { doctor: e.target.value });
                      showNotice(`Doctor updated for ${selectedCase.erNo}.`);
                    }}
                  >
                    <option value="Unassigned">Unassigned</option>
                    {IPD_CONSULTANT_DOCTORS.map((doctor) => <option key={doctor} value={doctor}>{doctor}</option>)}
                  </select>
                </label>
                <label className="er-field">
                  <span>Triage Category (nurse)</span>
                  <select
                    value={selectedCase.triage}
                    onChange={(e) => {
                      updateCase(selectedCase.erNo, { triage: e.target.value });
                      showNotice(`Triage for ${selectedCase.erNo} set to ${e.target.value}.`);
                    }}
                  >
                    <option value="Red">Red — Critical</option>
                    <option value="Yellow">Yellow — Urgent</option>
                    <option value="Green">Green — Non-Urgent</option>
                  </select>
                </label>
                <label className="er-field">
                  <span>Status</span>
                  <select
                    value={selectedCase.status}
                    onChange={(e) => {
                      updateCase(selectedCase.erNo, { status: e.target.value });
                      showNotice(`Status for ${selectedCase.erNo} set to ${e.target.value}.`);
                    }}
                  >
                    {['Registered', 'Waiting', 'Under Observation', 'In Treatment', 'Admitted to IPD', 'Discharged', 'Referred', 'Deceased'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>

              <h5 className="er-details-subhead">Record New Vitals</h5>
              <div className="er-details-grid">
                <label className="er-field"><span>BP</span><input type="text" value={vitalsEntry.bp} onChange={(e) => updateVitalsEntry('bp', e.target.value)} placeholder="120/80" /></label>
                <label className="er-field"><span>Pulse</span><input type="number" min="0" max="300" value={vitalsEntry.pulse} onChange={(e) => updateVitalsEntry('pulse', e.target.value)} placeholder="bpm" /></label>
                <label className="er-field"><span>SpO2</span><input type="number" min="0" max="100" value={vitalsEntry.spo2} onChange={(e) => updateVitalsEntry('spo2', e.target.value)} placeholder="%" /></label>
                <label className="er-field"><span>GCS</span><input type="number" min="3" max="15" value={vitalsEntry.gcs} onChange={(e) => updateVitalsEntry('gcs', e.target.value)} placeholder="3-15" /></label>
                <label className="er-field"><span>Resp. Rate</span><input type="number" min="0" max="100" value={vitalsEntry.rr} onChange={(e) => updateVitalsEntry('rr', e.target.value)} placeholder="/min" /></label>
                <label className="er-field"><span>Temperature</span><input type="number" min="25" max="45" step="0.1" value={vitalsEntry.temp} onChange={(e) => updateVitalsEntry('temp', e.target.value)} placeholder="°C" /></label>
                <button type="button" className="er-secondary-btn er-span-2" onClick={() => recordVitals(selectedCase.erNo)} disabled={!hasVitalsEntry}>Save Vitals</button>
              </div>

              <h5 className="er-details-subhead">Vitals History</h5>
              <div className="er-history-scroll">
                <table className="er-history-table">
                  <thead>
                    <tr><th>Time</th><th>BP</th><th>Pulse</th><th>SpO2</th><th>GCS</th><th>RR</th><th>Temp</th></tr>
                  </thead>
                  <tbody>
                    {(selectedCase.vitalsHistory || []).slice().reverse().map((entry, idx) => (
                      <tr key={`${entry.time}-${idx}`}>
                        <td>{formatTimeIn(entry.time)}</td>
                        <td>{historyValue(entry.bp)}</td>
                        <td>{historyValue(entry.pulse)}</td>
                        <td>{historyValue(entry.spo2)}</td>
                        <td>{historyValue(entry.gcs)}</td>
                        <td>{historyValue(entry.rr)}</td>
                        <td>{historyValue(entry.temp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="er-details-actions">
                <button type="button" className="er-primary-btn" onClick={() => admitToIpd(selectedCase)} disabled={selectedCase.status === 'Admitted to IPD'}>Admit to IPD</button>
                <button type="button" className="er-secondary-btn" onClick={() => setConfirmAction('Discharge')} disabled={selectedCase.status === 'Discharged'}>Discharge</button>
                <button type="button" className="er-secondary-btn" onClick={() => setConfirmAction('Refer')} disabled={selectedCase.status === 'Referred'}>Refer</button>
                <button type="button" className="er-danger-btn" onClick={() => setConfirmAction('Death Declaration')} disabled={selectedCase.status === 'Deceased'}>Death Declaration</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmAction && selectedCase && (
        <div className="patients-modal-backdrop er-details-backdrop" onClick={() => setConfirmAction(null)}>
          <div className="patients-modal patients-modal--confirm" role="dialog" aria-modal="true" aria-label={`Confirm ${confirmAction}`} onClick={(e) => e.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>Confirm {confirmAction}</h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={() => setConfirmAction(null)}><CloseIcon /></button>
            </div>
            <p className="patients-confirm-copy">
              Are you sure you want to record <strong>{confirmAction}</strong> for {selectedCase.patient} ({selectedCase.erNo})?
            </p>
            <div className="patients-modal-footer">
              <button type="button" className="patients-btn patients-btn--secondary" onClick={() => setConfirmAction(null)}>Cancel</button>
              <button type="button" className="patients-btn patients-btn--danger" onClick={() => completeAction(selectedCase, confirmAction)}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmergencyTriagePage;