import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DashboardHeader from './DashboardHeader';
import { calculateAge, formatAge, patientsSampleData } from './patientsSampleData';
import { getPatientIpdReportRows, patientExtraInfoSampleData, patientReportsSampleData, REPORT_MODULES } from './patientReportsSampleData';
import '../styles/PatientsPage.css';

const COLUMNS = [
  { key: 'name', label: 'Patient Name' },
  { key: 'age', label: 'Age' },
  { key: 'gender', label: 'Gender' },
  { key: 'phone', label: 'Phone' },
  { key: 'guardianName', label: 'Guardian Name' },
  { key: 'address', label: 'Address' },
  { key: 'dead', label: 'Dead' },
];

const COLUMN_KEYS = ['id', 'name', 'dob', 'gender', 'phone', 'guardianName', 'address', 'dead', 'disabled'];
const EXPORT_HEADERS = ['ID', 'Name', 'DOB', 'Age', 'Gender', 'Phone', 'Guardian Name', 'Address', 'Dead', 'Disabled'];

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14" /><path d="M5 12h14" />
  </svg>
);
const ImportIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 16V3" /><path d="m7 8 5-5 5 5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
  </svg>
);
const DisabledListIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="5" r="2" /><path d="M12 8v5" /><path d="M8 12h8" />
    <path d="m9 21 3-8 3 8" />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16" /><path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" /><path d="M9 7V4h6v3" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);
const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
  </svg>
);
const ExcelIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 9v12" />
    <path d="m12 13 6 6" /><path d="m18 13-6 6" />
  </svg>
);
const CsvIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" />
  </svg>
);
const PdfIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" /><path d="M8 15h8" /><path d="M8 18h5" />
  </svg>
);
const PrintIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9V3h12v6" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="7" rx="1" />
  </svg>
);
const KebabIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" />
  </svg>
);
const MenuLinesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);
const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);
const DisableIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="m5.6 5.6 12.8 12.8" />
  </svg>
);
const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

function emptyForm(nextId) {
  return {
    id: nextId,
    name: '',
    dob: '',
    gender: '',
    phone: '',
    guardianName: '',
    address: '',
    dead: 'no',
    disabled: 'no',
  };
}

function validatePatient(form, existingIds = []) {
  const errors = {};
  if (!form.id.trim()) errors.id = 'Patient ID is required';
  else if (existingIds.includes(form.id.trim())) errors.id = 'Patient ID already exists';
  if (!form.name.trim()) errors.name = 'Patient name is required';
  if (!form.dob) errors.dob = 'Date of birth is required';
  else {
    const birth = new Date(`${form.dob}T00:00:00`);
    if (Number.isNaN(birth.getTime()) || birth > new Date()) errors.dob = 'Enter a valid date of birth';
  }
  if (!form.gender) errors.gender = 'Select a gender';
  if (!form.phone.trim()) errors.phone = 'Phone number is required';
  else if (!/^\d{5}\s?\d{5}$/.test(form.phone.trim())) errors.phone = 'Enter 10 digits, e.g. 90000 00001';
  if (!form.guardianName.trim()) errors.guardianName = 'Guardian name is required';
  if (!form.address.trim()) errors.address = 'Address is required';
  return errors;
}

function normalizeYesNo(value) {
  const cleaned = String(value || '').trim().toLowerCase();
  return cleaned === 'yes' || cleaned === 'true' || cleaned === '1' ? 'yes' : 'no';
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let inQuotes = false;
  const source = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!source) return [];

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (inQuotes) {
      if (ch === '"' && source[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        value += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(value.trim());
      value = '';
    } else if (ch === '\n') {
      row.push(value.trim());
      rows.push(row);
      row = [];
      value = '';
    } else {
      value += ch;
    }
  }
  row.push(value.trim());
  rows.push(row);
  return rows.filter((item) => item.some(Boolean));
}

function rowsToCsv(rows) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [EXPORT_HEADERS.map(escape).join(',')];
  rows.forEach((patient) => {
    lines.push([
      patient.id,
      patient.name,
      patient.dob,
      formatAge(patient.dob),
      patient.gender,
      patient.phone,
      patient.guardianName,
      patient.address,
      patient.dead,
      patient.disabled,
    ].map(escape).join(','));
  });
  return lines.join('\r\n');
}

function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function rowsToHtml(rows) {
  const cells = (items, tag) => `<tr>${items.map((item) => `<${tag}>${String(item ?? '')}</${tag}>`).join('')}</tr>`;
  const body = rows.map((patient) => cells([
    patient.id,
    patient.name,
    patient.dob,
    formatAge(patient.dob),
    patient.gender,
    patient.phone,
    patient.guardianName,
    patient.address,
    patient.dead,
    patient.disabled,
  ], 'td')).join('');
  return `<table border="1" cellspacing="0" cellpadding="6">${cells(EXPORT_HEADERS, 'th')}${body}</table>`;
}

function nextPatientId(patients) {
  const numbers = patients
    .map((patient) => Number(patient.id.replace(/\D/g, '')))
    .filter((number) => Number.isFinite(number));
  const max = numbers.length ? Math.max(...numbers) : 1000;
  return `PAT-${max + 1}`;
}

function formatAmount(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function getReportRowsForModule(patientId, moduleKey, ipdAdmissions) {
  if (moduleKey === 'IPD' && Array.isArray(ipdAdmissions)) {
    return getPatientIpdReportRows(ipdAdmissions, patientId);
  }
  return patientReportsSampleData[patientId]?.[moduleKey] || [];
}

function getPatientModuleKeys(patientId, ipdAdmissions) {
  return REPORT_MODULES
    .filter((module) => getReportRowsForModule(patientId, module.key, ipdAdmissions).length > 0)
    .map((module) => module.key);
}

function getInitials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function exportModuleExcel(patient, module, rows) {
  const header = `<tr>${module.columns.map((label) => `<th>${label}</th>`).join('')}</tr>`;
  const body = rows.map((row) => `<tr>${module.fields.map((field) => (
    `<td>${field === 'amount' ? formatAmount(row[field]) : (row[field] ?? '')}</td>`
  )).join('')}</tr>`).join('');
  const html = `<table border="1" cellspacing="0" cellpadding="6">${header}${body}</table>`;
  downloadFile(html, `Patient_${patient.id}_${module.key}.xls`, 'application/vnd.ms-excel');
}

const SAMPLE_IMPORT_CSV = [
  'id,name,dob,gender,phone,guardianName,address,dead,disabled',
  'PAT-1016,Devika Patil,1994-03-11,Female,90000 00016,Vasant Patil,"Baner, Pune, Maharashtra",no,no',
  'PAT-1017,Arjun Kale,2007-08-19,Male,90000 00017,Sandeep Kale,"Trimurti Chowk, Nashik, Maharashtra",no,no',
].join('\n');

function PatientDetailsOverlay({ patient, modules, onClose, onEdit, onToggleDisabled, onPrint, ipdAdmissions, patientExtraInfo }) {
  const extra = (patientExtraInfo || patientExtraInfoSampleData)[patient.id] || {};
  const display = (value) => (value && String(value).trim() ? value : '-');
  const infoFields = [
    ['Guardian', patient.guardianName],
    ['Gender', patient.gender],
    ['Blood Group', extra.bloodGroup],
    ['Marital Status', extra.maritalStatus],
    ['Age', formatAge(patient.dob)],
    ['Phone', patient.phone],
    ['Email', extra.email],
    ['Address', patient.address],
    ['Allergies', extra.allergies],
    ['Remarks', extra.remarks],
    ['TPA', extra.tpa],
    ['TPA ID', extra.tpaId],
    ['TPA Validity', extra.tpaValidity],
    ['National ID', extra.nationalId],
  ];
  const visibleModules = modules.filter((key) => getReportRowsForModule(patient.id, key, ipdAdmissions).length > 0);
  const reportModules = REPORT_MODULES.filter((module) => visibleModules.includes(module.key));

  return (
    <div className="patient-details-overlay" role="dialog" aria-modal="true" aria-label="Patient Details">
      <div className="patient-details-header">
        <h3>Patient Details</h3>
        <div className="patient-details-header-actions">
          <button type="button" onClick={() => onEdit(patient)}><EditIcon /><span>Edit</span></button>
          <button type="button" onClick={() => onToggleDisabled(patient)}><DisableIcon /><span>{patient.disabled === 'yes' ? 'Enable' : 'Disable'}</span></button>
          <button type="button" onClick={onClose}><CloseIcon /><span>Close</span></button>
        </div>
      </div>

      <div className="patient-details-body">
        <div className="patient-info-card">
          <div className="patient-info-identity">
            <span className="patient-avatar">{getInitials(patient.name)}</span>
            <div>
              <strong>{patient.name}</strong>
              <span>{patient.id}</span>
            </div>
          </div>
          <div className="patient-info-grid">
            {infoFields.map(([label, value]) => (
              <div className="patient-info-field" key={label}>
                <span>{label}</span>
                <strong>{display(value)}</strong>
              </div>
            ))}
          </div>
        </div>

        <h4 className="patient-report-title">Patient Visit Report</h4>

        {reportModules.length === 0 ? (
          <div className="patient-no-reports">No visit reports available for this patient.</div>
        ) : reportModules.map((module) => {
          const rows = getReportRowsForModule(patient.id, module.key, ipdAdmissions);
          return (
            <section className="patient-report-card" key={module.key}>
              <div className="patient-report-card-head">
                <h4>{module.label}</h4>
                <div className="patient-report-card-actions">
                  <button
                    type="button"
                    className="patients-icon-btn"
                    title={`Print ${module.label} report`}
                    aria-label={`Print ${module.label} report`}
                    onClick={() => onPrint({ patient, module, rows })}
                  >
                    <PrintIcon />
                  </button>
                  <button
                    type="button"
                    className="patients-icon-btn"
                    title={`Export ${module.label} report as Excel`}
                    aria-label={`Export ${module.label} report as Excel`}
                    onClick={() => exportModuleExcel(patient, module, rows)}
                  >
                    <ExcelIcon />
                  </button>
                </div>
              </div>
              <div className="patient-report-scroll">
                <table className="patients-table">
                  <thead>
                    <tr>{module.columns.map((label) => <th key={label} scope="col">{label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr key={`${module.key}-${index}`}>
                        {module.fields.map((field) => (
                          <td key={field} className={field === 'amount' ? 'patient-report-amount' : undefined}>
                            {field === 'amount' ? formatAmount(row[field]) : display(row[field])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PatientsPage({ ipdAdmissions, patients: patientsProp, setPatients: setPatientsProp, patientExtraInfo: patientExtraInfoProp, setPatientExtraInfo: setPatientExtraInfoProp }) {
  const [localPatients, setLocalPatients] = useState(patientsSampleData);
  const [localExtraInfo, setLocalExtraInfo] = useState(patientExtraInfoSampleData);
  const patients = patientsProp ?? localPatients;
  const setPatients = setPatientsProp ?? setLocalPatients;
  const patientExtraInfo = patientExtraInfoProp ?? localExtraInfo;
  const setPatientExtraInfo = setPatientExtraInfoProp ?? setLocalExtraInfo;
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [moduleMenu, setModuleMenu] = useState(null);
  const [details, setDetails] = useState(null);
  const [printPayload, setPrintPayload] = useState(null);
  const [formModal, setFormModal] = useState(null);
  const [form, setForm] = useState(emptyForm('PAT-1016'));
  const [formErrors, setFormErrors] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [notice, setNotice] = useState('');
  const selectAllRef = useRef(null);
  const moduleMenuRef = useRef(null);
  const importFileInputRef = useRef(null);

  const baseRows = useMemo(
    () => (view === 'disabled' ? patients.filter((patient) => patient.disabled === 'yes') : patients),
    [patients, view],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = query
      ? baseRows.filter((patient) => [
        patient.id, patient.name, patient.dob, formatAge(patient.dob),
        patient.gender, patient.phone, patient.guardianName, patient.address,
        patient.dead, patient.disabled,
      ].some((field) => String(field).toLowerCase().includes(query)))
      : baseRows;

    if (!sortConfig.key) return matches;
    const getSortValue = (patient) => {
      if (sortConfig.key === 'age') {
        const { years, months, days } = calculateAge(patient.dob);
        return years * 10000 + months * 100 + days;
      }
      return String(patient[sortConfig.key] || '').toLowerCase();
    };
    return [...matches].sort((a, b) => {
      const left = getSortValue(a);
      const right = getSortValue(b);
      if (left < right) return sortConfig.direction === 'asc' ? -1 : 1;
      if (left > right) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [baseRows, search, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * rowsPerPage;
  const pageRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);
  const allPageSelected = pageRows.length > 0 && pageRows.every((patient) => selectedIds.includes(patient.id));
  const somePageSelected = pageRows.some((patient) => selectedIds.includes(patient.id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = somePageSelected && !allPageSelected;
    }
  }, [somePageSelected, allPageSelected]);

  useEffect(() => {
    if (!moduleMenu) return undefined;
    const handleOutside = (event) => {
      const insideMenu = moduleMenuRef.current?.contains(event.target);
      const insideTrigger = moduleMenu.trigger?.contains(event.target);
      if (!insideMenu && !insideTrigger) setModuleMenu(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setModuleMenu(null);
    };
    const handleReposition = () => setModuleMenu(null);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [moduleMenu]);

  useEffect(() => {
    if (!printPayload) return undefined;
    const frame = window.requestAnimationFrame(() => window.print());
    return () => window.cancelAnimationFrame(frame);
  }, [printPayload]);

  useEffect(() => {
    const clearPrint = () => setPrintPayload(null);
    window.addEventListener('afterprint', clearPrint);
    return () => window.removeEventListener('afterprint', clearPrint);
  }, []);

  const showNotice = (message) => setNotice(message);

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const toggleRow = (id) => {
    setSelectedIds((current) => (
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    ));
  };

  const toggleAllPage = () => {
    const pageIds = pageRows.map((patient) => patient.id);
    setSelectedIds((current) => (
      allPageSelected
        ? current.filter((id) => !pageIds.includes(id))
        : [...new Set([...current, ...pageIds])]
    ));
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    setConfirmDelete(true);
  };

  const confirmDeleteSelected = () => {
    setPatients((current) => current.filter((patient) => !selectedIds.includes(patient.id)));
    showNotice(`Deleted ${selectedIds.length} patient${selectedIds.length === 1 ? '' : 's'}.`);
    setSelectedIds([]);
    setConfirmDelete(false);
  };

  const openAddModal = () => {
    setForm(emptyForm(nextPatientId(patients)));
    setFormErrors({});
    setFormModal('add');
  };

  const toggleModuleMenu = (event, patient) => {
    const trigger = event.currentTarget;
    if (moduleMenu?.patient.id === patient.id) {
      setModuleMenu(null);
      return;
    }
    const modules = getPatientModuleKeys(patient.id, ipdAdmissions);
    if (modules.length === 0) return;

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 140;
    const menuHeight = modules.length * 34 + 8;
    const openBelow = rect.bottom + 4 + menuHeight <= window.innerHeight || rect.top - menuHeight - 4 < 0;
    setModuleMenu({
      patient,
      modules,
      trigger,
      top: openBelow ? rect.bottom + 4 : rect.top - menuHeight - 4,
      left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
    });
  };

  const openDetails = (patient, modules = null) => {
    setDetails({ patient, modules: modules ?? getPatientModuleKeys(patient.id, ipdAdmissions) });
    setModuleMenu(null);
  };

  const openEditModal = (patient) => {
    setForm({ ...patient });
    setFormErrors({});
    setFormModal('edit');
    setDetails(null);
  };

  const handleToggleDisabled = (patient) => {
    const nextDisabled = patient.disabled === 'yes' ? 'no' : 'yes';
    setPatients((current) => current.map((item) => (
      item.id === patient.id ? { ...item, disabled: nextDisabled } : item
    )));
    showNotice(`${patient.name} ${nextDisabled === 'yes' ? 'added to' : 'removed from'} the disabled patient list.`);
    setDetails(null);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    const otherIds = formModal === 'edit'
      ? patients.filter((patient) => patient.id !== form.id).map((patient) => patient.id)
      : patients.map((patient) => patient.id);
    const errors = validatePatient(form, otherIds);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const cleaned = {
      ...form,
      id: form.id.trim(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      guardianName: form.guardianName.trim(),
      address: form.address.trim(),
      dead: normalizeYesNo(form.dead),
      disabled: normalizeYesNo(form.disabled),
    };

    if (formModal === 'edit') {
      setPatients((current) => current.map((patient) => (patient.id === form.id ? cleaned : patient)));
      showNotice(`Updated ${cleaned.name}.`);
    } else {
      setPatients((current) => [...current, cleaned]);
      showNotice(`Added ${cleaned.name}.`);
    }
    setFormModal(null);
  };

  const importPreview = useMemo(() => {
    const rows = parseCsv(importText);
    if (rows.length === 0) return [];
    const first = rows[0].map((cell) => cell.toLowerCase());
    const hasHeader = first.some((cell) => ['name', 'patient name', 'id', 'dob'].includes(cell));
    const alias = {
      id: ['id', 'patient id'],
      name: ['name', 'patient name'],
      dob: ['dob', 'date of birth', 'dateofbirth'],
      gender: ['gender'],
      phone: ['phone', 'mobile'],
      guardianName: ['guardian name', 'guardianname', 'guardian'],
      address: ['address'],
      dead: ['dead'],
      disabled: ['disabled'],
    };
    const dataRows = hasHeader ? rows.slice(1) : rows;
    const usedIds = new Set(patients.map((patient) => patient.id));
    let autoId = Number(nextPatientId(patients).replace(/\D/g, ''));

    return dataRows.map((cells) => {
      const record = {};
      COLUMN_KEYS.forEach((key, index) => {
        const headerIndex = hasHeader ? first.findIndex((cell) => alias[key].includes(cell)) : -1;
        record[key] = headerIndex >= 0 ? (cells[headerIndex] || '') : (cells[index] || '');
      });
      if (!record.id.trim()) {
        record.id = `PAT-${autoId}`;
        autoId += 1;
      }
      const errors = validatePatient(record, [...usedIds]);
      usedIds.add(record.id);
      return {
        patient: {
          ...record,
          dead: normalizeYesNo(record.dead),
          disabled: normalizeYesNo(record.disabled),
        },
        valid: Object.keys(errors).length === 0,
        error: Object.values(errors)[0] || '',
      };
    });
  }, [importText, patients]);

  const validImportRows = importPreview.filter((item) => item.valid).map((item) => item.patient);

  const handleImportFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportError('');
    const reader = new FileReader();
    reader.onload = () => setImportText(String(reader.result || ''));
    reader.onerror = () => setImportError('Could not read the selected file.');
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (validImportRows.length === 0) return;
    setPatients((current) => [...current, ...validImportRows]);
    setView('all');
    setPage(1);
    setImportOpen(false);
    setImportText('');
    setImportError('');
    showNotice(`Imported ${validImportRows.length} patient${validImportRows.length === 1 ? '' : 's'}.`);
  };

  const handleCopy = () => {
    const text = filteredRows.map((patient) => [
      patient.id, patient.name, formatAge(patient.dob), patient.gender,
      patient.phone, patient.guardianName, patient.address, patient.dead,
    ].join('\t')).join('\n');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showNotice(`Copied ${filteredRows.length} rows.`))
        .catch(() => showNotice('Clipboard access was blocked.'));
    } else {
      showNotice('Clipboard access is unavailable.');
    }
  };

  const handleExcel = () => {
    downloadFile(rowsToHtml(filteredRows), 'patients.xls', 'application/vnd.ms-excel');
    showNotice(`Exported ${filteredRows.length} rows to Excel.`);
  };

  const handleCsv = () => {
    downloadFile(`\uFEFF${rowsToCsv(filteredRows)}`, 'patients.csv', 'text/csv;charset=utf-8');
    showNotice(`Exported ${filteredRows.length} rows to CSV.`);
  };

  const handlePdf = () => {
    showNotice(`Print dialog ready for ${filteredRows.length} rows — choose "Save as PDF".`);
    window.print();
  };

  const handlePrint = () => {
    showNotice(`Printing ${filteredRows.length} filtered rows.`);
    window.print();
  };

  const renderSortHeader = (column) => (
    <th key={column.key} scope="col" aria-sort={
      sortConfig.key === column.key
        ? (sortConfig.direction === 'asc' ? 'ascending' : 'descending')
        : 'none'
    }>
      <button type="button" className="patients-sort-btn" onClick={() => handleSort(column.key)}>
        <span>{column.label}</span>
      </button>
    </th>
  );

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="patients-page">
      <DashboardHeader
        title="Patients"
        breadcrumb="Patients"
        searchValue={search}
        onSearchChange={handleSearch}
        onNewPatient={openAddModal}
      />

      <div className="patients-content">
        <div className="patients-heading">
          <h2 className="patients-heading-title">Patients</h2>
          <p className="patients-heading-breadcrumb">Home &gt; Patients</p>
        </div>

        <section className="patients-card" aria-label="Patient list">
          <div className="patients-card-header">
            <h3 className="patients-card-title">
              {view === 'disabled' ? 'Disabled Patient List' : 'Patient List'}
            </h3>
            <div className="patients-header-actions">
              <button type="button" className="patients-btn patients-btn--blue" onClick={openAddModal}>
                <PlusIcon />
                <span>Add New Patient</span>
              </button>
              <button
                type="button"
                className="patients-btn patients-btn--blue"
                onClick={() => { setImportText(''); setImportError(''); setImportOpen(true); }}
              >
                <ImportIcon />
                <span>Import Patient</span>
              </button>
              {view === 'disabled' ? (
                <button
                  type="button"
                  className="patients-btn patients-btn--blue"
                  onClick={() => { setView('all'); setPage(1); setSelectedIds([]); }}
                >
                  <BackIcon />
                  <span>Back</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="patients-btn patients-btn--blue"
                  onClick={() => { setView('disabled'); setPage(1); setSelectedIds([]); }}
                >
                  <DisabledListIcon />
                  <span>Disabled Patient List</span>
                </button>
              )}
            </div>
          </div>

          <div className="patients-delete-row">
            <button
              type="button"
              className="patients-btn patients-btn--danger"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
            >
              <TrashIcon />
              <span>Delete Selected</span>
              {selectedIds.length > 0 && <span className="patients-selected-count">{selectedIds.length}</span>}
            </button>
          </div>

          <div className="patients-toolbar">
            <label className="patients-search">
              <SearchIcon />
              <input
                type="text"
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search patient..."
                aria-label="Search patients"
              />
            </label>
            <div className="patients-toolbar-right">
              <label className="patients-rows-per-page">
                <span>Rows per page:</span>
                <select
                  value={rowsPerPage}
                  onChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(1); }}
                  aria-label="Rows per page"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </label>
              <div className="patients-export-buttons">
                <button type="button" className="patients-icon-btn" title="Copy" aria-label="Copy rows" onClick={handleCopy}><CopyIcon /></button>
                <button type="button" className="patients-icon-btn" title="Excel" aria-label="Export Excel" onClick={handleExcel}><ExcelIcon /></button>
                <button type="button" className="patients-icon-btn" title="CSV" aria-label="Export CSV" onClick={handleCsv}><CsvIcon /></button>
                <button type="button" className="patients-icon-btn" title="PDF" aria-label="Export PDF" onClick={handlePdf}><PdfIcon /></button>
                <button type="button" className="patients-icon-btn" title="Print" aria-label="Print rows" onClick={handlePrint}><PrintIcon /></button>
              </div>
            </div>
          </div>

          {notice && <p className="patients-notice" role="status">{notice}</p>}

          <div className="patients-table-wrap">
            <table className="patients-table">
              <thead>
                <tr>
                  <th scope="col" className="patients-check-col">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleAllPage}
                      aria-label="Select all rows on this page"
                    />
                    <span>#</span>
                  </th>
                  {COLUMNS.map(renderSortHeader)}
                  <th scope="col" className="patients-action-col">Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length > 0 ? pageRows.map((patient, index) => (
                  <tr key={patient.id} className={selectedIds.includes(patient.id) ? 'is-selected' : ''}>
                    <td className="patients-check-col">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(patient.id)}
                        onChange={() => toggleRow(patient.id)}
                        aria-label={`Select ${patient.name}`}
                      />
                      <span>{startIndex + index + 1}</span>
                    </td>
                    <td>
                      <div className="patients-name-cell">
                        <strong>{patient.name}</strong>
                      </div>
                    </td>
                    <td>{formatAge(patient.dob)}</td>
                    <td>{patient.gender}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.guardianName}</td>
                    <td>{patient.address}</td>
                    <td>
                      <span className={patient.dead === 'yes' ? 'patients-dead-yes' : 'patients-dead-no'}>
                        {patient.dead === 'yes' ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="patients-action-col">
                      <div className="patients-action-buttons">
                        {patient.dead !== 'yes' && getPatientModuleKeys(patient.id, ipdAdmissions).length > 0 && (
                          <button
                            type="button"
                            className="patients-action-btn"
                            title="Show"
                            aria-label={`Show reports for ${patient.name}`}
                            aria-expanded={moduleMenu?.patient.id === patient.id}
                            onClick={(event) => toggleModuleMenu(event, patient)}
                          >
                            <KebabIcon />
                          </button>
                        )}
                        <button
                          type="button"
                          className="patients-action-btn"
                          title="View all reports"
                          aria-label={`View all reports for ${patient.name}`}
                          onClick={() => openDetails(patient)}
                        >
                          <MenuLinesIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={9} className="patients-empty">No patients match your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="patients-footer">
            <span className="patients-entries">
              Showing {filteredRows.length === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(startIndex + rowsPerPage, filteredRows.length)} of {filteredRows.length} entries
            </span>
            <nav className="patients-pagination" aria-label="Pagination">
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
      </div>

      {moduleMenu && createPortal(
        <div
          ref={moduleMenuRef}
          className="patients-action-menu patients-action-menu--portal"
          role="menu"
          style={{ top: moduleMenu.top, left: moduleMenu.left }}
        >
          {moduleMenu.modules.map((key) => (
            <button
              key={key}
              type="button"
              role="menuitem"
              onClick={() => openDetails(moduleMenu.patient, [key])}
            >
              {key}
            </button>
          ))}
        </div>,
        document.body,
      )}

      {/* Print / PDF output uses all filtered rows, not just the current page. */}
      {!details && <div className="patients-print-only">
        <h1>Patient List{view === 'disabled' ? ' - Disabled' : ''}</h1>
        <table>
          <thead>
            <tr>{EXPORT_HEADERS.map((header) => <th key={header}>{header}</th>)}</tr>
          </thead>
          <tbody>
            {filteredRows.map((patient) => (
              <tr key={patient.id}>
                <td>{patient.id}</td><td>{patient.name}</td><td>{patient.dob}</td>
                <td>{formatAge(patient.dob)}</td><td>{patient.gender}</td><td>{patient.phone}</td>
                <td>{patient.guardianName}</td><td>{patient.address}</td>
                <td>{patient.dead}</td><td>{patient.disabled}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {printPayload && (
        <div className="patient-report-print-only">
          <h1>{printPayload.patient.name} ({printPayload.patient.id}) — {printPayload.module.label}</h1>
          <table>
            <thead>
              <tr>{printPayload.module.columns.map((label) => <th key={label}>{label}</th>)}</tr>
            </thead>
            <tbody>
              {printPayload.rows.map((row, index) => (
                <tr key={index}>
                  {printPayload.module.fields.map((field) => (
                    <td key={field}>{field === 'amount' ? formatAmount(row[field]) : (row[field] ?? '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {details && (
        <PatientDetailsOverlay
          patient={details.patient}
          modules={details.modules}
          onClose={() => setDetails(null)}
          onEdit={openEditModal}
          onToggleDisabled={handleToggleDisabled}
          onPrint={setPrintPayload}
          ipdAdmissions={ipdAdmissions}
          patientExtraInfo={patientExtraInfo}
        />
      )}

      {formModal && (
        <div className="patients-modal-backdrop" onClick={() => setFormModal(null)}>
          <div className="patients-modal patients-modal--form" role="dialog" aria-modal="true" aria-label={formModal === 'edit' ? 'Edit patient' : 'Add new patient'} onClick={(event) => event.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>{formModal === 'edit' ? 'Edit Patient' : 'Add New Patient'}</h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={() => setFormModal(null)}><CloseIcon /></button>
            </div>
            <form onSubmit={handleFormSubmit} noValidate>
              <div className="patients-form-grid">
                <label>
                  <span>Patient ID</span>
                  <input value={form.id} onChange={(event) => setForm({ ...form, id: event.target.value })} />
                  {formErrors.id && <em>{formErrors.id}</em>}
                </label>
                <label>
                  <span>Patient Name</span>
                  <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                  {formErrors.name && <em>{formErrors.name}</em>}
                </label>
                <label>
                  <span>Date of Birth</span>
                  <input type="date" value={form.dob} onChange={(event) => setForm({ ...form, dob: event.target.value })} />
                  {formErrors.dob && <em>{formErrors.dob}</em>}
                </label>
                <label>
                  <span>Gender</span>
                  <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {formErrors.gender && <em>{formErrors.gender}</em>}
                </label>
                <label>
                  <span>Phone</span>
                  <input value={form.phone} placeholder="90000 00001" onChange={(event) => setForm({ ...form, phone: event.target.value })} />
                  {formErrors.phone && <em>{formErrors.phone}</em>}
                </label>
                <label>
                  <span>Guardian Name</span>
                  <input value={form.guardianName} onChange={(event) => setForm({ ...form, guardianName: event.target.value })} />
                  {formErrors.guardianName && <em>{formErrors.guardianName}</em>}
                </label>
                <label className="patients-form-full">
                  <span>Address</span>
                  <input value={form.address} placeholder="Street, City, Maharashtra" onChange={(event) => setForm({ ...form, address: event.target.value })} />
                  {formErrors.address && <em>{formErrors.address}</em>}
                </label>
                <label>
                  <span>Dead</span>
                  <select value={form.dead} onChange={(event) => setForm({ ...form, dead: event.target.value })}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </label>
                <label>
                  <span>Disabled</span>
                  <select value={form.disabled} onChange={(event) => setForm({ ...form, disabled: event.target.value })}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </label>
              </div>
              <div className="patients-modal-footer">
                <button type="button" className="patients-btn patients-btn--secondary" onClick={() => setFormModal(null)}>Cancel</button>
                <button type="submit" className="patients-btn patients-btn--blue">{formModal === 'edit' ? 'Save Changes' : 'Add Patient'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {importOpen && (
        <div className="patients-modal-backdrop" onClick={() => setImportOpen(false)}>
          <div className="patients-modal patients-modal--import" role="dialog" aria-modal="true" aria-label="Import patients" onClick={(event) => event.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>Import Patient (CSV Preview)</h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={() => setImportOpen(false)}><CloseIcon /></button>
            </div>
            <div className="patients-import-body">
              <div className="patients-import-controls">
                <input ref={importFileInputRef} type="file" accept=".csv,text/csv" onChange={handleImportFile} aria-label="Choose CSV file" />
                <button type="button" className="patients-btn patients-btn--secondary" onClick={() => setImportText(SAMPLE_IMPORT_CSV)}>Use sample CSV</button>
              </div>
              <p className="patients-import-hint">Columns: id, name, dob, gender, phone, guardianName, address, dead, disabled</p>
              <textarea
                rows={4}
                value={importText}
                placeholder="Paste CSV content or choose a file above..."
                onChange={(event) => { setImportText(event.target.value); setImportError(''); }}
                aria-label="CSV content"
              />
              {importError && <p className="patients-import-error">{importError}</p>}
              {importPreview.length > 0 && (
                <div className="patients-import-preview">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th><th>Name</th><th>DOB</th><th>Gender</th><th>Phone</th>
                        <th>Guardian</th><th>Address</th><th>Dead</th><th>Disabled</th><th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importPreview.map((item, index) => (
                        <tr key={`${item.patient.id}-${index}`} className={item.valid ? '' : 'is-invalid'}>
                          <td>{item.patient.id}</td>
                          <td>{item.patient.name}</td>
                          <td>{item.patient.dob}</td>
                          <td>{item.patient.gender}</td>
                          <td>{item.patient.phone}</td>
                          <td>{item.patient.guardianName}</td>
                          <td>{item.patient.address}</td>
                          <td>{item.patient.dead}</td>
                          <td>{item.patient.disabled}</td>
                          <td>{item.valid ? 'Valid' : item.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="patients-modal-footer">
              <button type="button" className="patients-btn patients-btn--secondary" onClick={() => setImportOpen(false)}>Cancel</button>
              <button
                type="button"
                className="patients-btn patients-btn--blue"
                disabled={validImportRows.length === 0}
                onClick={handleConfirmImport}
              >
                Add {validImportRows.length} Patient{validImportRows.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="patients-modal-backdrop" onClick={() => setConfirmDelete(false)}>
          <div className="patients-modal patients-modal--confirm" role="dialog" aria-modal="true" aria-label="Confirm delete" onClick={(event) => event.stopPropagation()}>
            <div className="patients-modal-header">
              <h4>Delete Selected Patients</h4>
              <button type="button" className="patients-modal-close" aria-label="Close" onClick={() => setConfirmDelete(false)}><CloseIcon /></button>
            </div>
            <p className="patients-confirm-copy">
              Are you sure you want to delete {selectedIds.length} selected patient{selectedIds.length === 1 ? '' : 's'}? This cannot be undone.
            </p>
            <div className="patients-modal-footer">
              <button type="button" className="patients-btn patients-btn--secondary" onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button type="button" className="patients-btn patients-btn--danger" onClick={confirmDeleteSelected}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientsPage;
