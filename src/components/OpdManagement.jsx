import { useEffect, useMemo, useState } from 'react';
import DashboardHeader from './DashboardHeader';
import { patientsSampleData, calculateAge } from './patientsSampleData';
import { patientReportsSampleData, patientExtraInfoSampleData } from './patientReportsSampleData';
import {
  OPD_DEPARTMENTS,
  OPD_DOCTORS,
  OPD_MEDICAL_HISTORY,
  initialOpdVisits,
  getTodayISO,
} from './opdSampleData';
import '../styles/OpdManagement.css';

const SELECTABLE_PATIENTS = patientsSampleData.filter((patient) => patient.dead !== 'yes');
const STATUS_OPTIONS = ['Waiting', 'In Consultation', 'Completed', 'On Hold', 'Cancelled'];
const PRIORITY_OPTIONS = ['Normal', 'Urgent', 'Emergency'];
const VISIT_TYPES = ['New', 'Follow-up'];
const PAGE_SIZE = 8;

const TABS = [
  { id: 'queue', label: 'OPD Queue' },
  { id: 'today', label: "Today's Consultations" },
  { id: 'completed', label: 'Completed Visits' },
  { id: 'followups', label: 'Follow-ups' },
];

const ICONS = {
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M8 2v4" /><path d="M16 2v4" /><path d="M3 10h18" /></>,
  calendarPlus: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M8 2v4" /><path d="M16 2v4" /><path d="M3 10h18" /><path d="M12 14v4" /><path d="M10 16h4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></>,
  xCircle: <><circle cx="12" cy="12" r="9" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  play: <path d="m8 5 11 7-11 7Z" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  pill: <><path d="m10.5 20.5 10-10a4.95 4.95 0 0 0-7-7l-10 10a4.95 4.95 0 0 0 7 7Z" /><path d="m8.5 8.5 7 7" /></>,
  flask: <><path d="M9 3h6" /><path d="M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 22h11.6a2 2 0 0 0 1.7-3.5L14 9V3" /><path d="M7.5 15h9" /></>,
  scan: <><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><path d="M7 12h10" /></>,
  share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4" /><path d="m15.4 6.5-6.8 4" /></>,
  save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8" /><path d="M7 3v5h8" /></>,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  alert: <><path d="M10.3 3.5 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.5a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />,
  clipboard: <><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M8 11h8" /><path d="M8 15h6" /></>,
  user: <><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
  heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
};

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function formatDisplayDate(value) {
  if (!value) return '—';
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime12(time) {
  if (!time) return '—';
  const [hourPart, minutePart] = String(time).split(':').map(Number);
  if (Number.isNaN(hourPart)) return time;
  const suffix = hourPart >= 12 ? 'PM' : 'AM';
  const hour12 = hourPart % 12 === 0 ? 12 : hourPart % 12;
  return `${hour12}:${String(Number.isNaN(minutePart) ? 0 : minutePart).padStart(2, '0')} ${suffix}`;
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getBmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', tone: 'amber' };
  if (bmi < 25) return { label: 'Normal', tone: 'green' };
  if (bmi < 30) return { label: 'Overweight', tone: 'amber' };
  return { label: 'Obese', tone: 'red' };
}

function tokenNumber(token) {
  return parseInt(String(token || '').replace(/\D/g, ''), 10) || 0;
}

function patientInitials(name) {
  return String(name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function addDaysISO(days, base = new Date()) {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return getTodayISO(next);
}

function statusSlug(status) {
  return String(status || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function buildPreviousVisits(visit, visits) {
  if (!visit) return [];

  const historical = (patientReportsSampleData[visit.patientId]?.OPD || []).map((report) => ({
    key: `hist-${report.opdNo}`,
    date: report.date,
    department: 'OPD',
    doctor: report.doctor,
    summary: report.findings || report.symptoms,
    symptoms: report.symptoms,
    status: 'Completed',
    historical: true,
  }));

  const current = visits
    .filter((item) => item.patientId === visit.patientId && item.id !== visit.id)
    .map((item) => ({
      key: item.id,
      date: item.date,
      department: item.department,
      doctor: item.doctor,
      summary: item.diagnosis || item.reason || item.symptoms,
      symptoms: item.symptoms,
      status: item.status,
      historical: false,
    }));

  return [...historical, ...current].sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function getLatestVitals(visit, visits) {
  if (!visit) return null;
  if (visit.vitals) return visit.vitals;
  const others = visits
    .filter((item) => item.patientId === visit.patientId && item.vitals)
    .sort((a, b) => String(b.vitals.recordedAt || '').localeCompare(String(a.vitals.recordedAt || '')));
  return others[0]?.vitals || null;
}

function StatusBadge({ status }) {
  return <span className={`opd-badge opd-status--${statusSlug(status)}`}>{status}</span>;
}

function PriorityBadge({ priority }) {
  return <span className={`opd-badge opd-priority--${String(priority).toLowerCase()}`}>{priority}</span>;
}

function ModalShell({ title, subtitle, onClose, children, footer, size = 'md', headerExtra }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="opd-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div className={`opd-modal opd-modal--${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="opd-modal-header">
          <div className="opd-modal-heading">
            <h3 className="opd-modal-title">{title}</h3>
            {subtitle && <p className="opd-modal-subtitle">{subtitle}</p>}
          </div>
          {headerExtra}
          <button type="button" className="opd-icon-btn" onClick={onClose} aria-label="Close dialog">
            <Icon name="x" />
          </button>
        </div>
        <div className="opd-modal-body">{children}</div>
        {footer && <div className="opd-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

function NewConsultationModal({ nextPatientId, onClose, onCreate }) {
  const todayISO = getTodayISO();
  const [mode, setMode] = useState('existing');
  const [patientQuery, setPatientQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [newPatient, setNewPatient] = useState({ name: '', dob: '', gender: '', phone: '' });
  const [form, setForm] = useState({
    department: '',
    doctor: '',
    visitType: 'New',
    date: todayISO,
    time: '13:00',
    priority: 'Normal',
    reason: '',
    symptoms: '',
  });
  const [errors, setErrors] = useState({});

  const selectedPatient = SELECTABLE_PATIENTS.find((patient) => patient.id === selectedPatientId) || null;

  const filteredPatients = SELECTABLE_PATIENTS.filter((patient) => {
    const query = patientQuery.trim().toLowerCase();
    if (!query) return true;
    return [patient.name, patient.id, patient.phone].some((value) =>
      String(value || '').toLowerCase().includes(query),
    );
  });

  const doctors = OPD_DOCTORS.filter((doctor) => !form.department || doctor.department === form.department);

  const clearError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrors({});
  };

  const handleSelectPatient = (patient) => {
    setSelectedPatientId(patient.id);
    clearError('patient');
  };

  const handleNewPatientChange = (key, value) => {
    setNewPatient((prev) => ({ ...prev, [key]: value }));
    clearError(`patient${key.charAt(0).toUpperCase()}${key.slice(1)}`);
  };

  const handleFormChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  };

  const handleDepartmentChange = (value) => {
    setForm((prev) => {
      const currentDoctor = OPD_DOCTORS.find((doctor) => doctor.name === prev.doctor);
      const keepDoctor = currentDoctor && currentDoctor.department === value;
      return { ...prev, department: value, doctor: keepDoctor ? prev.doctor : '' };
    });
    clearError('department');
    clearError('doctor');
  };

  const handleSubmit = () => {
    const nextErrors = {};

    if (mode === 'existing') {
      if (!selectedPatientId) nextErrors.patient = 'Select an existing patient from the list.';
    } else {
      const phoneDigits = newPatient.phone.replace(/\D/g, '');
      if (!newPatient.name.trim()) nextErrors.patientName = 'Patient name is required.';
      if (!newPatient.dob) nextErrors.patientDob = 'Date of birth is required.';
      else if (newPatient.dob > todayISO) nextErrors.patientDob = 'Date of birth cannot be in the future.';
      if (!newPatient.gender) nextErrors.patientGender = 'Select a gender.';
      if (phoneDigits.length !== 10) nextErrors.patientPhone = 'Enter a valid 10-digit mobile number.';
    }

    if (!form.department) nextErrors.department = 'Select a department.';
    if (!form.doctor) nextErrors.doctor = 'Select a consulting doctor.';
    if (!form.visitType) nextErrors.visitType = 'Select a visit type.';
    if (!form.date) nextErrors.date = 'Select the consultation date.';
    if (!form.time) nextErrors.time = 'Select the appointment time.';
    if (!form.priority) nextErrors.priority = 'Select a priority level.';
    if (!form.reason.trim()) nextErrors.reason = 'Reason for visit is required.';
    if (!form.symptoms.trim()) nextErrors.symptoms = 'Symptoms or chief complaint is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    let patientPayload;
    if (mode === 'existing' && selectedPatient) {
      patientPayload = {
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        dob: selectedPatient.dob,
        gender: selectedPatient.gender,
        phone: selectedPatient.phone,
        isNewPatient: false,
      };
    } else {
      const phoneDigits = newPatient.phone.replace(/\D/g, '');
      patientPayload = {
        patientId: nextPatientId,
        patientName: newPatient.name.trim(),
        dob: newPatient.dob,
        gender: newPatient.gender,
        phone: `${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`,
        isNewPatient: true,
      };
    }

    onCreate({
      ...patientPayload,
      department: form.department,
      doctor: form.doctor,
      visitType: form.visitType,
      date: form.date,
      appointmentTime: form.time,
      priority: form.priority,
      reason: form.reason.trim(),
      symptoms: form.symptoms.trim(),
      chiefComplaint: form.symptoms.trim(),
    });
  };

  const newAge = newPatient.dob && newPatient.dob <= todayISO
    ? calculateAge(newPatient.dob).years
    : null;

  return (
    <ModalShell
      title="New Consultation"
      subtitle="Register an OPD patient and add them to the consultation queue."
      onClose={onClose}
      size="lg"
      footer={(
        <>
          <button type="button" className="opd-btn opd-btn-secondary" onClick={onClose}>Cancel</button>
          <div className="opd-footer-actions">
            <button type="button" className="opd-btn opd-btn-primary" onClick={handleSubmit}>
              <Icon name="plus" />Register &amp; Add to Queue
            </button>
          </div>
        </>
      )}
    >
      <div className="opd-form-section">
        <div className="opd-form-section-head">
          <span className="opd-form-section-title">Patient Information</span>
          <div className="opd-segmented" role="group" aria-label="Patient type">
            <button
              type="button"
              className={mode === 'existing' ? 'is-active' : ''}
              onClick={() => handleModeChange('existing')}
            >
              Existing Patient
            </button>
            <button
              type="button"
              className={mode === 'new' ? 'is-active' : ''}
              onClick={() => handleModeChange('new')}
            >
              New Patient
            </button>
          </div>
        </div>

        {mode === 'existing' ? (
          <>
            <label className="opd-search-field">
              <Icon name="search" />
              <input
                type="text"
                value={patientQuery}
                onChange={(event) => setPatientQuery(event.target.value)}
                placeholder="Search sample patient records by name, ID or phone..."
                autoFocus
              />
            </label>
            <div className="opd-patient-list" role="listbox" aria-label="Existing patients">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <button
                    type="button"
                    key={patient.id}
                    role="option"
                    aria-selected={selectedPatientId === patient.id}
                    className={`opd-patient-option ${selectedPatientId === patient.id ? 'is-selected' : ''}`}
                    onClick={() => handleSelectPatient(patient)}
                  >
                    <span className="opd-avatar opd-avatar--sm">{patientInitials(patient.name)}</span>
                    <span className="opd-patient-option-main">
                      <strong>{patient.name}</strong>
                      <span>
                        {patient.id} · {patient.gender} · {calculateAge(patient.dob).years} Y
                      </span>
                    </span>
                    <span className="opd-patient-option-phone">{patient.phone}</span>
                  </button>
                ))
              ) : (
                <p className="opd-empty-inline">No patient records match your search.</p>
              )}
            </div>
            {errors.patient && <span className="opd-field-error" role="alert">{errors.patient}</span>}

            {selectedPatient && (
              <div className="opd-selected-patient">
                <div className="opd-selected-patient-head">
                  <span className="opd-selected-tag">
                    <Icon name="checkCircle" />Selected Patient
                  </span>
                  <span className="opd-selected-note">Details pulled from the Patients module</span>
                </div>
                <div className="opd-info-grid opd-info-grid--compact">
                  <div className="opd-info-item"><span>Patient ID</span><strong>{selectedPatient.id}</strong></div>
                  <div className="opd-info-item"><span>Full Name</span><strong>{selectedPatient.name}</strong></div>
                  <div className="opd-info-item"><span>Date of Birth</span><strong>{formatDisplayDate(selectedPatient.dob)}</strong></div>
                  <div className="opd-info-item"><span>Age / Gender</span><strong>{calculateAge(selectedPatient.dob).years} Y · {selectedPatient.gender}</strong></div>
                  <div className="opd-info-item"><span>Mobile Number</span><strong>{selectedPatient.phone}</strong></div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="opd-form-grid">
            <label className="opd-field">
              <span>Patient ID</span>
              <input type="text" className="opd-input opd-input--readonly" value={nextPatientId} readOnly />
              <small className="opd-field-hint">Generated automatically for the new patient.</small>
            </label>
            <label className="opd-field">
              <span>Patient Name <span className="opd-required">*</span></span>
              <input
                type="text"
                className={`opd-input ${errors.patientName ? 'has-error' : ''}`}
                value={newPatient.name}
                onChange={(event) => handleNewPatientChange('name', event.target.value)}
                placeholder="Enter full name"
              />
              {errors.patientName && <span className="opd-field-error" role="alert">{errors.patientName}</span>}
            </label>
            <label className="opd-field">
              <span>Date of Birth <span className="opd-required">*</span></span>
              <input
                type="date"
                max={todayISO}
                className={`opd-input ${errors.patientDob ? 'has-error' : ''}`}
                value={newPatient.dob}
                onChange={(event) => handleNewPatientChange('dob', event.target.value)}
              />
              {newAge !== null && <small className="opd-field-hint">Age: {newAge} years</small>}
              {errors.patientDob && <span className="opd-field-error" role="alert">{errors.patientDob}</span>}
            </label>
            <label className="opd-field">
              <span>Gender <span className="opd-required">*</span></span>
              <select
                className={`opd-input ${errors.patientGender ? 'has-error' : ''}`}
                value={newPatient.gender}
                onChange={(event) => handleNewPatientChange('gender', event.target.value)}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.patientGender && <span className="opd-field-error" role="alert">{errors.patientGender}</span>}
            </label>
            <label className="opd-field">
              <span>Mobile Number <span className="opd-required">*</span></span>
              <input
                type="tel"
                inputMode="numeric"
                className={`opd-input ${errors.patientPhone ? 'has-error' : ''}`}
                value={newPatient.phone}
                onChange={(event) => handleNewPatientChange('phone', event.target.value)}
                placeholder="10-digit mobile number"
              />
              {errors.patientPhone && <span className="opd-field-error" role="alert">{errors.patientPhone}</span>}
            </label>
          </div>
        )}
      </div>

      <div className="opd-form-section">
        <div className="opd-form-section-head">
          <span className="opd-form-section-title">Consultation Information</span>
        </div>
        <div className="opd-form-grid">
          <label className="opd-field">
            <span>Department <span className="opd-required">*</span></span>
            <select
              className={`opd-input ${errors.department ? 'has-error' : ''}`}
              value={form.department}
              onChange={(event) => handleDepartmentChange(event.target.value)}
            >
              <option value="">Select department</option>
              {OPD_DEPARTMENTS.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
            {errors.department && <span className="opd-field-error" role="alert">{errors.department}</span>}
          </label>
          <label className="opd-field">
            <span>Consulting Doctor <span className="opd-required">*</span></span>
            <select
              className={`opd-input ${errors.doctor ? 'has-error' : ''}`}
              value={form.doctor}
              onChange={(event) => handleFormChange('doctor', event.target.value)}
            >
              <option value="">Select doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.name}>
                  {doctor.name} — {doctor.qualification}
                </option>
              ))}
            </select>
            {errors.doctor && <span className="opd-field-error" role="alert">{errors.doctor}</span>}
          </label>
          <label className="opd-field">
            <span>Visit Type <span className="opd-required">*</span></span>
            <select
              className={`opd-input ${errors.visitType ? 'has-error' : ''}`}
              value={form.visitType}
              onChange={(event) => handleFormChange('visitType', event.target.value)}
            >
              {VISIT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className="opd-field">
            <span>Priority <span className="opd-required">*</span></span>
            <select
              className={`opd-input ${errors.priority ? 'has-error' : ''}`}
              value={form.priority}
              onChange={(event) => handleFormChange('priority', event.target.value)}
            >
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </label>
          <label className="opd-field">
            <span>Consultation Date <span className="opd-required">*</span></span>
            <input
              type="date"
              className={`opd-input ${errors.date ? 'has-error' : ''}`}
              value={form.date}
              onChange={(event) => handleFormChange('date', event.target.value)}
            />
            {errors.date && <span className="opd-field-error" role="alert">{errors.date}</span>}
          </label>
          <label className="opd-field">
            <span>Appointment Time <span className="opd-required">*</span></span>
            <input
              type="time"
              className={`opd-input ${errors.time ? 'has-error' : ''}`}
              value={form.time}
              onChange={(event) => handleFormChange('time', event.target.value)}
            />
            {errors.time && <span className="opd-field-error" role="alert">{errors.time}</span>}
          </label>
          <label className="opd-field opd-field--full">
            <span>Reason for Visit <span className="opd-required">*</span></span>
            <input
              type="text"
              className={`opd-input ${errors.reason ? 'has-error' : ''}`}
              value={form.reason}
              onChange={(event) => handleFormChange('reason', event.target.value)}
              placeholder="e.g. Fever with cough for 3 days"
            />
            {errors.reason && <span className="opd-field-error" role="alert">{errors.reason}</span>}
          </label>
          <label className="opd-field opd-field--full">
            <span>Symptoms / Chief Complaint <span className="opd-required">*</span></span>
            <textarea
              className={`opd-input opd-textarea ${errors.symptoms ? 'has-error' : ''}`}
              rows="3"
              value={form.symptoms}
              onChange={(event) => handleFormChange('symptoms', event.target.value)}
              placeholder="Describe the presenting symptoms and duration"
            />
            {errors.symptoms && <span className="opd-field-error" role="alert">{errors.symptoms}</span>}
          </label>
        </div>
      </div>
    </ModalShell>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="opd-info-item">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function VitalsGrid({ vitals }) {
  if (!vitals) return null;
  const bmiCategory = vitals.bmi ? getBmiCategory(vitals.bmi) : null;

  return (
    <div className="opd-vitals-grid">
      <div className="opd-vital-box">
        <span>Blood Pressure</span>
        <strong>{vitals.bpSystolic}/{vitals.bpDiastolic} <small>mmHg</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>Pulse Rate</span>
        <strong>{vitals.pulse} <small>/min</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>Temperature</span>
        <strong>{vitals.temperature} <small>°C</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>Respiratory Rate</span>
        <strong>{vitals.respiratoryRate} <small>/min</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>SpO₂</span>
        <strong>{vitals.spo2} <small>%</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>Height</span>
        <strong>{vitals.height} <small>cm</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>Weight</span>
        <strong>{vitals.weight} <small>kg</small></strong>
      </div>
      <div className="opd-vital-box">
        <span>BMI</span>
        <strong>
          {vitals.bmi}
          {bmiCategory && <em className={`opd-bmi-tag opd-bmi-tag--${bmiCategory.tone}`}>{bmiCategory.label}</em>}
        </strong>
      </div>
    </div>
  );
}

function PatientDetailsModal({
  visit,
  previousVisits,
  latestVitals,
  onClose,
  onUpdateVitals,
  onStartConsultation,
}) {
  const ageYears = visit.dob ? calculateAge(visit.dob).years : null;
  const canConsult = ['Waiting', 'In Consultation', 'On Hold'].includes(visit.status);
  const allergyIsClear = !visit.allergies || /^none/i.test(visit.allergies);

  return (
    <ModalShell
      title="Patient Details"
      subtitle={`${visit.patientName} · ${visit.patientId}`}
      onClose={onClose}
      size="lg"
      headerExtra={(
        <div className="opd-modal-badges">
          <StatusBadge status={visit.status} />
          <PriorityBadge priority={visit.priority} />
        </div>
      )}
      footer={(
        <>
          <button type="button" className="opd-btn opd-btn-secondary" onClick={onClose}>Close</button>
          <div className="opd-footer-actions">
            <button type="button" className="opd-btn opd-btn-secondary" onClick={() => onUpdateVitals(visit.id)}>
              <Icon name="activity" />Update Vitals
            </button>
            {canConsult && (
              <button type="button" className="opd-btn opd-btn-primary" onClick={() => onStartConsultation(visit.id)}>
                <Icon name="play" />
                {visit.status === 'In Consultation' ? 'Resume Consultation' : 'Start Consultation'}
              </button>
            )}
          </div>
        </>
      )}
    >
      <div className="opd-detail-hero">
        <span className="opd-avatar opd-avatar--lg">{patientInitials(visit.patientName)}</span>
        <div className="opd-detail-hero-main">
          <h4>{visit.patientName}</h4>
          <p>
            {visit.patientId} · {ageYears !== null ? `${ageYears} Y` : 'Age not recorded'} · {visit.gender}
          </p>
          <div className="opd-detail-hero-meta">
            <span><Icon name="phone" />{visit.phone || 'No contact number'}</span>
            <span><Icon name="calendar" />{formatDisplayDate(visit.date)} · {formatTime12(visit.appointmentTime)}</span>
            <span><Icon name="user" />Token {visit.token}</span>
          </div>
        </div>
      </div>

      <div className="opd-detail-section">
        <div className="opd-section-head">
          <span className="opd-section-title">Patient Information</span>
        </div>
        <div className="opd-info-grid">
          <InfoItem label="Patient ID" value={visit.patientId} />
          <InfoItem label="Full Name" value={visit.patientName} />
          <InfoItem label="Age / Gender" value={`${ageYears !== null ? `${ageYears} Y` : '—'} · ${visit.gender}`} />
          <InfoItem label="Contact Number" value={visit.phone || '—'} />
          <InfoItem label="Blood Group" value={visit.bloodGroup || 'Not recorded'} />
          <InfoItem label="Assigned Doctor" value={visit.doctor} />
          <InfoItem label="Department" value={visit.department} />
          <InfoItem label="Current Visit Status" value={<StatusBadge status={visit.status} />} />
          <InfoItem label="Visit Type" value={`${visit.visitType} · Token ${visit.token}`} />
          <InfoItem label="Priority" value={<PriorityBadge priority={visit.priority} />} />
          <InfoItem label="Reason for Visit" value={visit.reason || '—'} />
          <InfoItem label="Registered On" value={formatDateTime(visit.registeredAt || visit.date)} />
        </div>
      </div>

      <div className="opd-detail-two-col">
        <div className={`opd-alert-card ${allergyIsClear ? 'opd-alert-card--clear' : 'opd-alert-card--warning'}`}>
          <div className="opd-alert-card-head">
            <Icon name="alert" />
            <span>Known Allergies</span>
          </div>
          <p>{visit.allergies || 'None recorded'}</p>
        </div>
        <div className="opd-alert-card opd-alert-card--neutral">
          <div className="opd-alert-card-head">
            <Icon name="clipboard" />
            <span>Medical History</span>
          </div>
          <p>{visit.medicalHistory || 'No significant past medical history.'}</p>
        </div>
      </div>

      <div className="opd-detail-section">
        <div className="opd-section-head">
          <span className="opd-section-title">Latest Recorded Vitals</span>
          {latestVitals?.recordedAt && (
            <span className="opd-section-note">Recorded {formatDateTime(latestVitals.recordedAt)}</span>
          )}
        </div>
        {latestVitals ? (
          <VitalsGrid vitals={latestVitals} />
        ) : (
          <div className="opd-empty-box">
            <Icon name="activity" />
            <span>No vitals recorded for this patient yet. Use “Update Vitals” to record them.</span>
          </div>
        )}
      </div>

      <div className="opd-detail-section">
        <div className="opd-section-head">
          <span className="opd-section-title">Previous OPD Visits</span>
          <span className="opd-section-note">{previousVisits.length} record{previousVisits.length === 1 ? '' : 's'}</span>
        </div>
        {previousVisits.length > 0 ? (
          <ul className="opd-history-list">
            {previousVisits.map((item) => (
              <li className="opd-history-item" key={item.key}>
                <div className="opd-history-date">
                  <strong>{formatDisplayDate(item.date)}</strong>
                  <span>{item.historical ? 'Historical record' : 'Current OPD list'}</span>
                </div>
                <div className="opd-history-main">
                  <strong>{item.department} · {item.doctor}</strong>
                  <span>{item.summary || item.symptoms || 'No clinical summary recorded.'}</span>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="opd-empty-box">
            <Icon name="calendar" />
            <span>No previous OPD visits on record for this patient.</span>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

const VITAL_FIELDS = [
  { key: 'bpSystolic', label: 'Systolic BP', unit: 'mmHg', min: 70, max: 250, step: 1, placeholder: '120' },
  { key: 'bpDiastolic', label: 'Diastolic BP', unit: 'mmHg', min: 40, max: 150, step: 1, placeholder: '80' },
  { key: 'pulse', label: 'Pulse Rate', unit: '/min', min: 30, max: 220, step: 1, placeholder: '72' },
  { key: 'temperature', label: 'Temperature', unit: '°C', min: 30, max: 45, step: 0.1, placeholder: '36.8' },
  { key: 'respiratoryRate', label: 'Respiratory Rate', unit: '/min', min: 6, max: 60, step: 1, placeholder: '16' },
  { key: 'spo2', label: 'SpO₂', unit: '%', min: 50, max: 100, step: 1, placeholder: '98' },
  { key: 'height', label: 'Height', unit: 'cm', min: 30, max: 250, step: 0.1, placeholder: '170' },
  { key: 'weight', label: 'Weight', unit: 'kg', min: 1, max: 400, step: 0.1, placeholder: '65' },
];

function VitalsModal({ visit, onClose, onSave }) {
  const existing = visit.vitals || {};
  const [values, setValues] = useState(() => {
    const initial = {};
    VITAL_FIELDS.forEach(({ key }) => {
      initial[key] = existing[key] !== undefined && existing[key] !== null ? String(existing[key]) : '';
    });
    return initial;
  });
  const [errors, setErrors] = useState({});

  const heightValue = Number(values.height);
  const weightValue = Number(values.weight);
  const bmi = heightValue > 0 && weightValue > 0
    ? weightValue / ((heightValue / 100) ** 2)
    : null;
  const bmiCategory = bmi ? getBmiCategory(bmi) : null;

  const handleChange = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key] && !prev.summary) return prev;
      const next = { ...prev };
      delete next[key];
      delete next.summary;
      return next;
    });
  };

  const handleSave = () => {
    const nextErrors = {};
    const numeric = {};

    VITAL_FIELDS.forEach(({ key, label, min, max }) => {
      const raw = String(values[key] ?? '').trim();
      const num = Number(raw);
      if (raw === '' || Number.isNaN(num)) {
        nextErrors[key] = `${label} is required.`;
        return;
      }
      if (num < min || num > max) {
        nextErrors[key] = `${label} must be between ${min} and ${max}.`;
        return;
      }
      numeric[key] = num;
    });

    if (!nextErrors.bpSystolic && !nextErrors.bpDiastolic && numeric.bpDiastolic >= numeric.bpSystolic) {
      nextErrors.bpDiastolic = 'Diastolic BP must be lower than systolic BP.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors({ ...nextErrors, summary: 'Please correct the highlighted vitals before saving.' });
      return;
    }

    const computedBmi = Number((numeric.weight / ((numeric.height / 100) ** 2)).toFixed(1));
    onSave(visit.id, { ...numeric, bmi: computedBmi });
  };

  return (
    <ModalShell
      title="Quick Vitals"
      subtitle={`${visit.patientName} · ${visit.patientId} · Token ${visit.token}`}
      onClose={onClose}
      size="md"
      footer={(
        <>
          <button type="button" className="opd-btn opd-btn-secondary" onClick={onClose}>Cancel</button>
          <div className="opd-footer-actions">
            <button type="button" className="opd-btn opd-btn-primary" onClick={handleSave}>
              <Icon name="save" />Save Vitals
            </button>
          </div>
        </>
      )}
    >
      {errors.summary && (
        <div className="opd-alert-banner opd-alert-banner--danger" role="alert">
          <Icon name="alert" />
          <span>{errors.summary}</span>
        </div>
      )}

      <div className="opd-vitals-layout">
        <div className="opd-form-grid opd-form-grid--vitals">
          {VITAL_FIELDS.map((field) => (
            <label className="opd-field" key={field.key}>
              <span>
                {field.label} <small className="opd-field-unit">({field.unit})</small>
                <span className="opd-required">*</span>
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={field.min}
                max={field.max}
                step={field.step}
                className={`opd-input ${errors[field.key] ? 'has-error' : ''}`}
                value={values[field.key]}
                onChange={(event) => handleChange(field.key, event.target.value)}
                placeholder={field.placeholder}
              />
              {errors[field.key] && <span className="opd-field-error" role="alert">{errors[field.key]}</span>}
            </label>
          ))}
        </div>

        <aside className="opd-bmi-card">
          <span className="opd-bmi-card-label">Body Mass Index</span>
          <strong className="opd-bmi-card-value">{bmi ? bmi.toFixed(1) : '—'}</strong>
          <span className="opd-bmi-card-unit">kg/m²</span>
          {bmiCategory ? (
            <span className={`opd-bmi-tag opd-bmi-tag--${bmiCategory.tone}`}>{bmiCategory.label}</span>
          ) : (
            <span className="opd-bmi-card-hint">Enter height and weight to calculate BMI automatically.</span>
          )}
          <div className="opd-bmi-scale">
            <span>&lt;18.5</span><span>18.5–24.9</span><span>25–29.9</span><span>≥30</span>
          </div>
        </aside>
      </div>
    </ModalShell>
  );
}

function ClinicalActionModal({ type, visit, onClose, onSave }) {
  const config = {
    lab: {
      title: 'Lab Investigation',
      subtitle: `Order laboratory tests for ${visit.patientName}`,
      icon: 'flask',
      submitLabel: 'Send Lab Request',
    },
    radiology: {
      title: 'Radiology Request',
      subtitle: `Raise an imaging request for ${visit.patientName}`,
      icon: 'scan',
      submitLabel: 'Send Radiology Request',
    },
    referral: {
      title: 'Referral',
      subtitle: `Refer ${visit.patientName} to a specialist`,
      icon: 'share',
      submitLabel: 'Create Referral',
    },
    followup: {
      title: 'Follow-up Appointment',
      subtitle: `Schedule a follow-up for ${visit.patientName}`,
      icon: 'calendarPlus',
      submitLabel: 'Schedule Follow-up',
    },
  }[type];

  const [fields, setFields] = useState({
    testName: '',
    priority: 'Routine',
    notes: '',
    department: '',
    doctor: '',
    reason: '',
    date: addDaysISO(7),
    time: '10:00',
  });
  const [errors, setErrors] = useState({});

  const referralDoctors = OPD_DOCTORS.filter((doctor) => !fields.department || doctor.department === fields.department);

  const updateField = (key, value) => {
    setFields((prev) => {
      if (key === 'department') {
        const currentDoctor = OPD_DOCTORS.find((doctor) => doctor.name === prev.doctor);
        const keepDoctor = currentDoctor && currentDoctor.department === value;
        return { ...prev, department: value, doctor: keepDoctor ? prev.doctor : '' };
      }
      return { ...prev, [key]: value };
    });
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = () => {
    const nextErrors = {};

    if (type === 'lab' || type === 'radiology') {
      if (!fields.testName.trim()) nextErrors.testName = type === 'lab' ? 'Test name is required.' : 'Imaging study is required.';
    }
    if (type === 'referral') {
      if (!fields.department) nextErrors.department = 'Select a referral department.';
      if (!fields.reason.trim()) nextErrors.reason = 'Referral reason is required.';
    }
    if (type === 'followup') {
      if (!fields.date) nextErrors.date = 'Follow-up date is required.';
      if (!fields.time) nextErrors.time = 'Follow-up time is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const action = {
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title: config.title,
      detail: '',
      note: '',
      createdAt: new Date().toISOString(),
    };

    if (type === 'lab') {
      action.detail = fields.testName.trim();
      action.note = `${fields.priority} priority${fields.notes.trim() ? ` · ${fields.notes.trim()}` : ''}`;
    } else if (type === 'radiology') {
      action.detail = fields.testName.trim();
      action.note = `${fields.priority} priority${fields.notes.trim() ? ` · ${fields.notes.trim()}` : ''}`;
    } else if (type === 'referral') {
      action.detail = `${fields.department}${fields.doctor ? ` · ${fields.doctor}` : ''}`;
      action.note = `${fields.reason.trim()}${fields.notes.trim() ? ` · ${fields.notes.trim()}` : ''}`;
    } else {
      action.detail = `${formatDisplayDate(fields.date)} · ${formatTime12(fields.time)}`;
      action.note = fields.notes.trim() || 'Follow-up scheduled from consultation workspace.';
    }

    onSave(action);
  };

  return (
    <ModalShell
      title={config.title}
      subtitle={config.subtitle}
      onClose={onClose}
      size="sm"
      headerExtra={<span className="opd-modal-icon-tag"><Icon name={config.icon} /></span>}
      footer={(
        <>
          <button type="button" className="opd-btn opd-btn-secondary" onClick={onClose}>Cancel</button>
          <div className="opd-footer-actions">
            <button type="button" className="opd-btn opd-btn-primary" onClick={handleSubmit}>
              {config.submitLabel}
            </button>
          </div>
        </>
      )}
    >
      <div className="opd-form-grid opd-form-grid--single">
        {(type === 'lab' || type === 'radiology') && (
          <>
            <label className="opd-field">
              <span>{type === 'lab' ? 'Test Name' : 'Imaging Study'} <span className="opd-required">*</span></span>
              <input
                type="text"
                className={`opd-input ${errors.testName ? 'has-error' : ''}`}
                value={fields.testName}
                onChange={(event) => updateField('testName', event.target.value)}
                placeholder={type === 'lab' ? 'e.g. CBC, Lipid Profile, HbA1c' : 'e.g. Chest X-Ray, Ankle X-Ray'}
                autoFocus
              />
              {errors.testName && <span className="opd-field-error" role="alert">{errors.testName}</span>}
            </label>
            <label className="opd-field">
              <span>Priority</span>
              <select
                className="opd-input"
                value={fields.priority}
                onChange={(event) => updateField('priority', event.target.value)}
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="STAT">STAT</option>
              </select>
            </label>
            <label className="opd-field">
              <span>Clinical Notes</span>
              <textarea
                className="opd-input opd-textarea"
                rows="3"
                value={fields.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                placeholder="Additional instructions for the department"
              />
            </label>
          </>
        )}

        {type === 'referral' && (
          <>
            <label className="opd-field">
              <span>Referral Department <span className="opd-required">*</span></span>
              <select
                className={`opd-input ${errors.department ? 'has-error' : ''}`}
                value={fields.department}
                onChange={(event) => updateField('department', event.target.value)}
              >
                <option value="">Select department</option>
                {OPD_DEPARTMENTS.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
              {errors.department && <span className="opd-field-error" role="alert">{errors.department}</span>}
            </label>
            <label className="opd-field">
              <span>Preferred Specialist</span>
              <select
                className="opd-input"
                value={fields.doctor}
                onChange={(event) => updateField('doctor', event.target.value)}
              >
                <option value="">Any available doctor</option>
                {referralDoctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.name}>{doctor.name}</option>
                ))}
              </select>
            </label>
            <label className="opd-field">
              <span>Referral Reason <span className="opd-required">*</span></span>
              <textarea
                className={`opd-input opd-textarea ${errors.reason ? 'has-error' : ''}`}
                rows="2"
                value={fields.reason}
                onChange={(event) => updateField('reason', event.target.value)}
                placeholder="Reason for specialist referral"
              />
              {errors.reason && <span className="opd-field-error" role="alert">{errors.reason}</span>}
            </label>
            <label className="opd-field">
              <span>Additional Notes</span>
              <textarea
                className="opd-input opd-textarea"
                rows="2"
                value={fields.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                placeholder="Optional notes"
              />
            </label>
          </>
        )}

        {type === 'followup' && (
          <>
            <label className="opd-field">
              <span>Follow-up Date <span className="opd-required">*</span></span>
              <input
                type="date"
                min={getTodayISO()}
                className={`opd-input ${errors.date ? 'has-error' : ''}`}
                value={fields.date}
                onChange={(event) => updateField('date', event.target.value)}
              />
              {errors.date && <span className="opd-field-error" role="alert">{errors.date}</span>}
            </label>
            <label className="opd-field">
              <span>Follow-up Time <span className="opd-required">*</span></span>
              <input
                type="time"
                className={`opd-input ${errors.time ? 'has-error' : ''}`}
                value={fields.time}
                onChange={(event) => updateField('time', event.target.value)}
              />
              {errors.time && <span className="opd-field-error" role="alert">{errors.time}</span>}
            </label>
            <label className="opd-field">
              <span>Instructions</span>
              <textarea
                className="opd-input opd-textarea"
                rows="3"
                value={fields.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                placeholder="Review instructions for the patient"
              />
            </label>
          </>
        )}
      </div>
    </ModalShell>
  );
}

function createEmptyRx() {
  return {
    id: `RX-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    medicineName: '',
    dosage: '',
    frequency: '',
    duration: '',
    route: 'Oral',
    instructions: '',
  };
}

const ACTION_ICONS = {
  lab: 'flask',
  radiology: 'scan',
  referral: 'share',
  followup: 'calendarPlus',
};

const RX_ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Topical', 'Inhalation', 'Nasal', 'Ophthalmic', 'Rectal'];

function ConsultationWorkspace({
  visit,
  previousVisits,
  onClose,
  onSaveDraft,
  onComplete,
  onLogAction,
}) {
  const [form, setForm] = useState(() => ({
    chiefComplaint: visit.chiefComplaint || visit.symptoms || '',
    historyOfPresentIllness: visit.historyOfPresentIllness || '',
    medicalHistory: visit.medicalHistory || '',
    examinationFindings: visit.examinationFindings || '',
    diagnosis: visit.diagnosis || '',
    clinicalNotes: visit.clinicalNotes || '',
  }));
  const [prescription, setPrescription] = useState(() => (
    visit.prescription && visit.prescription.length > 0
      ? visit.prescription.map((row) => ({ ...row }))
      : [createEmptyRx()]
  ));
  const [errors, setErrors] = useState({});
  const [savedAt, setSavedAt] = useState(visit.updatedAt || null);
  const [actionType, setActionType] = useState(null);

  const actions = visit.actions || [];
  const ageYears = visit.dob ? calculateAge(visit.dob).years : null;
  const latestVitals = visit.vitals;
  const allergyIsClear = !visit.allergies || /^none/i.test(visit.allergies);

  const handleFieldChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateRx = (id, key, value) => {
    setPrescription((prev) => prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  };

  const addRx = () => {
    setPrescription((prev) => [...prev, createEmptyRx()]);
  };

  const removeRx = (id) => {
    setPrescription((prev) => {
      if (prev.length <= 1) return [createEmptyRx()];
      return prev.filter((row) => row.id !== id);
    });
  };

  const cleanPrescription = () => prescription
    .filter((row) => [row.medicineName, row.dosage, row.frequency, row.duration, row.route, row.instructions]
      .some((value) => String(value || '').trim() !== ''))
    .map((row) => ({ ...row, medicineName: row.medicineName.trim() }));

  const handleSaveDraft = () => {
    onSaveDraft(visit.id, { ...form, prescription: cleanPrescription() });
    setErrors({});
    setSavedAt(new Date().toISOString());
  };

  const handleComplete = () => {
    const nextErrors = {};
    if (!form.chiefComplaint.trim()) nextErrors.chiefComplaint = 'Chief complaint is required.';
    if (!form.diagnosis.trim()) nextErrors.diagnosis = 'Diagnosis is required before completing the consultation.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onComplete(visit.id, { ...form, prescription: cleanPrescription() });
  };

  const handleActionSave = (action) => {
    onLogAction(visit.id, action);
    setActionType(null);
  };

  const handleShellClose = () => {
    if (actionType) return;
    onClose();
  };

  return (
    <>
      <ModalShell
        title="Consultation Workspace"
        subtitle={`${visit.patientName} · ${visit.patientId} · Token ${visit.token} · ${formatTime12(visit.appointmentTime)}`}
        onClose={handleShellClose}
        size="xl"
        headerExtra={(
          <div className="opd-modal-badges">
            <StatusBadge status={visit.status} />
            <PriorityBadge priority={visit.priority} />
            <span className="opd-dept-pill">{visit.department}</span>
          </div>
        )}
        footer={(
          <div className="opd-workspace-footer">
            <div className="opd-workspace-footer-left">
              <button type="button" className="opd-btn opd-btn-ghost" onClick={onClose}>Cancel</button>
              {savedAt && (
                <span className="opd-saved-note">
                  <Icon name="checkCircle" />Draft saved {formatDateTime(savedAt)}
                </span>
              )}
            </div>
            <div className="opd-footer-actions">
              <button type="button" className="opd-btn opd-btn-secondary" onClick={handleSaveDraft}>
                <Icon name="save" />Save Draft
              </button>
              <button type="button" className="opd-btn opd-btn-primary" onClick={handleComplete}>
                <Icon name="checkCircle" />Complete Consultation
              </button>
            </div>
          </div>
        )}
      >
        <div className="opd-workspace-grid">
          <div className="opd-workspace-main">
            <section className="opd-workspace-card">
              <div className="opd-workspace-card-head">
                <span className="opd-section-title"><Icon name="clipboard" />Clinical Documentation</span>
                <span className="opd-workspace-hint">Chief complaint and diagnosis are required to complete</span>
              </div>
              <div className="opd-form-grid">
                <label className="opd-field opd-field--full">
                  <span>Chief Complaint <span className="opd-required">*</span></span>
                  <textarea
                    className={`opd-input opd-textarea ${errors.chiefComplaint ? 'has-error' : ''}`}
                    rows="2"
                    value={form.chiefComplaint}
                    onChange={(event) => handleFieldChange('chiefComplaint', event.target.value)}
                    placeholder="Primary reason for the visit"
                  />
                  {errors.chiefComplaint && <span className="opd-field-error" role="alert">{errors.chiefComplaint}</span>}
                </label>
                <label className="opd-field opd-field--full">
                  <span>History of Present Illness</span>
                  <textarea
                    className="opd-input opd-textarea"
                    rows="3"
                    value={form.historyOfPresentIllness}
                    onChange={(event) => handleFieldChange('historyOfPresentIllness', event.target.value)}
                    placeholder="Onset, duration, progression and associated symptoms"
                  />
                </label>
                <label className="opd-field opd-field--full">
                  <span>Medical History</span>
                  <textarea
                    className="opd-input opd-textarea"
                    rows="2"
                    value={form.medicalHistory}
                    onChange={(event) => handleFieldChange('medicalHistory', event.target.value)}
                    placeholder="Past medical and surgical history"
                  />
                </label>
                <label className="opd-field opd-field--full">
                  <span>Examination Findings</span>
                  <textarea
                    className="opd-input opd-textarea"
                    rows="3"
                    value={form.examinationFindings}
                    onChange={(event) => handleFieldChange('examinationFindings', event.target.value)}
                    placeholder="Vital signs summary and system examination findings"
                  />
                </label>
                <label className="opd-field opd-field--full">
                  <span>Diagnosis <span className="opd-required">*</span></span>
                  <textarea
                    className={`opd-input opd-textarea ${errors.diagnosis ? 'has-error' : ''}`}
                    rows="2"
                    value={form.diagnosis}
                    onChange={(event) => handleFieldChange('diagnosis', event.target.value)}
                    placeholder="Working or final diagnosis"
                  />
                  {errors.diagnosis && <span className="opd-field-error" role="alert">{errors.diagnosis}</span>}
                </label>
                <label className="opd-field opd-field--full">
                  <span>Clinical Notes</span>
                  <textarea
                    className="opd-input opd-textarea"
                    rows="3"
                    value={form.clinicalNotes}
                    onChange={(event) => handleFieldChange('clinicalNotes', event.target.value)}
                    placeholder="Advice, lifestyle measures, red flags and review plan"
                  />
                </label>
              </div>
            </section>

            <section className="opd-workspace-card">
              <div className="opd-workspace-card-head">
                <span className="opd-section-title"><Icon name="pill" />Prescription</span>
                <button type="button" className="opd-btn opd-btn-secondary opd-btn-sm" onClick={addRx}>
                  <Icon name="plus" />Add Medicine
                </button>
              </div>
              <div className="opd-rx-wrap">
                <table className="opd-rx-table">
                  <thead>
                    <tr>
                      <th>Medicine Name</th>
                      <th>Dosage</th>
                      <th>Frequency</th>
                      <th>Duration</th>
                      <th>Route</th>
                      <th>Instructions</th>
                      <th aria-label="Remove row"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {prescription.map((row, index) => (
                      <tr key={row.id}>
                        <td>
                          <input
                            type="text"
                            className="opd-input opd-rx-input"
                            value={row.medicineName}
                            onChange={(event) => updateRx(row.id, 'medicineName', event.target.value)}
                            placeholder="Medicine name"
                            aria-label={`Medicine name row ${index + 1}`}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="opd-input opd-rx-input"
                            value={row.dosage}
                            onChange={(event) => updateRx(row.id, 'dosage', event.target.value)}
                            placeholder="e.g. 500 mg"
                            aria-label={`Dosage row ${index + 1}`}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="opd-input opd-rx-input"
                            value={row.frequency}
                            onChange={(event) => updateRx(row.id, 'frequency', event.target.value)}
                            placeholder="e.g. Twice daily"
                            aria-label={`Frequency row ${index + 1}`}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="opd-input opd-rx-input"
                            value={row.duration}
                            onChange={(event) => updateRx(row.id, 'duration', event.target.value)}
                            placeholder="e.g. 5 days"
                            aria-label={`Duration row ${index + 1}`}
                          />
                        </td>
                        <td>
                          <select
                            className="opd-input opd-rx-input"
                            value={row.route || 'Oral'}
                            onChange={(event) => updateRx(row.id, 'route', event.target.value)}
                            aria-label={`Route row ${index + 1}`}
                          >
                            {RX_ROUTES.map((route) => (
                              <option key={route} value={route}>{route}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="text"
                            className="opd-input opd-rx-input"
                            value={row.instructions}
                            onChange={(event) => updateRx(row.id, 'instructions', event.target.value)}
                            placeholder="e.g. After food"
                            aria-label={`Instructions row ${index + 1}`}
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="opd-icon-btn opd-icon-btn--danger"
                            onClick={() => removeRx(row.id)}
                            aria-label={`Remove medicine row ${index + 1}`}
                            title="Remove medicine"
                          >
                            <Icon name="trash" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="opd-workspace-side">
            <section className="opd-workspace-card">
              <div className="opd-workspace-card-head">
                <span className="opd-section-title"><Icon name="user" />Patient Overview</span>
              </div>
              <div className="opd-overview-patient">
                <span className="opd-avatar">{patientInitials(visit.patientName)}</span>
                <div>
                  <strong>{visit.patientName}</strong>
                  <span>
                    {visit.patientId} · {ageYears !== null ? `${ageYears} Y` : '—'} · {visit.gender} · {visit.bloodGroup || 'Blood group N/A'}
                  </span>
                  <span>{visit.doctor} · {visit.department}</span>
                </div>
              </div>

              <div className="opd-overview-block">
                <span className="opd-overview-label">Current Vitals</span>
                {latestVitals ? (
                  <div className="opd-mini-vitals">
                    <div><span>BP</span><strong>{latestVitals.bpSystolic}/{latestVitals.bpDiastolic}</strong></div>
                    <div><span>Pulse</span><strong>{latestVitals.pulse}</strong></div>
                    <div><span>Temp</span><strong>{latestVitals.temperature}°C</strong></div>
                    <div><span>SpO₂</span><strong>{latestVitals.spo2}%</strong></div>
                    <div><span>RR</span><strong>{latestVitals.respiratoryRate}</strong></div>
                    <div><span>BMI</span><strong>{latestVitals.bmi}</strong></div>
                  </div>
                ) : (
                  <p className="opd-muted-text">No vitals recorded yet. Use Update Vitals from the OPD queue.</p>
                )}
              </div>

              <div className={`opd-overview-alert ${allergyIsClear ? 'is-clear' : 'is-warning'}`}>
                <Icon name="alert" />
                <div>
                  <strong>Allergies</strong>
                  <span>{visit.allergies || 'None recorded'}</span>
                </div>
              </div>

              <div className="opd-overview-block">
                <span className="opd-overview-label">Previous Visit Summary</span>
                {previousVisits.length > 0 ? (
                  <div className="opd-prev-visit">
                    <strong>{formatDisplayDate(previousVisits[0].date)} · {previousVisits[0].department}</strong>
                    <span>{previousVisits[0].doctor}</span>
                    <p>{previousVisits[0].summary || previousVisits[0].symptoms || 'No summary recorded.'}</p>
                  </div>
                ) : (
                  <p className="opd-muted-text">No previous OPD visits on record.</p>
                )}
              </div>
            </section>

            <section className="opd-workspace-card">
              <div className="opd-workspace-card-head">
                <span className="opd-section-title"><Icon name="activity" />Clinical Actions</span>
              </div>
              <div className="opd-action-grid">
                <button type="button" className="opd-action-btn" onClick={() => setActionType('lab')}>
                  <Icon name="flask" /><span>Lab Investigation</span>
                </button>
                <button type="button" className="opd-action-btn" onClick={() => setActionType('radiology')}>
                  <Icon name="scan" /><span>Radiology Request</span>
                </button>
                <button type="button" className="opd-action-btn" onClick={() => setActionType('referral')}>
                  <Icon name="share" /><span>Referral</span>
                </button>
                <button type="button" className="opd-action-btn" onClick={() => setActionType('followup')}>
                  <Icon name="calendarPlus" /><span>Follow-up Appointment</span>
                </button>
              </div>

              {actions.length > 0 && (
                <ul className="opd-action-list">
                  {actions.map((action) => (
                    <li key={action.id}>
                      <span className="opd-action-list-icon"><Icon name={ACTION_ICONS[action.type] || 'activity'} /></span>
                      <div>
                        <strong>{action.title}</strong>
                        <span>{action.detail}</span>
                        {action.note && <p>{action.note}</p>}
                        <time>{formatDateTime(action.createdAt)}</time>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </ModalShell>

      {actionType && (
        <ClinicalActionModal
          type={actionType}
          visit={visit}
          onClose={() => setActionType(null)}
          onSave={handleActionSave}
        />
      )}
    </>
  );
}

function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }) {
  return (
    <ModalShell
      title={title}
      onClose={onClose}
      size="xs"
      footer={(
        <>
          <button type="button" className="opd-btn opd-btn-secondary" onClick={onClose}>Keep Visit</button>
          <div className="opd-footer-actions">
            <button type="button" className="opd-btn opd-btn-danger" onClick={onConfirm}>{confirmLabel}</button>
          </div>
        </>
      )}
    >
      <p className="opd-confirm-text">{message}</p>
    </ModalShell>
  );
}

function OpdManagement() {
  const todayISO = getTodayISO();
  const [visits, setVisits] = useState(initialOpdVisits);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('queue');
  const [department, setDepartment] = useState('');
  const [doctor, setDoctor] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortBy, setSortBy] = useState('token-asc');
  const [page, setPage] = useState(1);
  const [showRegistration, setShowRegistration] = useState(false);
  const [detailsId, setDetailsId] = useState(null);
  const [vitalsId, setVitalsId] = useState(null);
  const [workspaceId, setWorkspaceId] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const pushToast = (message, tone = 'success') => {
    setToast({ id: `${Date.now()}-${Math.random()}`, tone, message });
  };

  const nextPatientId = useMemo(() => {
    const ids = [
      ...patientsSampleData.map((patient) => patient.id),
      ...visits.map((visit) => visit.patientId),
    ];
    const max = ids.reduce((current, id) => Math.max(current, parseInt(String(id).replace(/\D/g, ''), 10) || 0), 0);
    return `PAT-${max + 1}`;
  }, [visits]);

  const summaryCards = useMemo(() => {
    const todayVisits = visits.filter((visit) => visit.date === todayISO);
    const totalToday = todayVisits.length;
    const waiting = todayVisits.filter((visit) => visit.status === 'Waiting').length;
    const inConsultation = todayVisits.filter((visit) => visit.status === 'In Consultation').length;
    const completed = todayVisits.filter((visit) => visit.status === 'Completed').length;
    const cancelled = todayVisits.filter((visit) => visit.status === 'Cancelled').length;
    const newCount = todayVisits.filter((visit) => visit.visitType === 'New').length;
    const followUpCount = todayVisits.filter((visit) => visit.visitType === 'Follow-up').length;
    const urgentWaiting = todayVisits.filter((visit) => visit.status === 'Waiting' && visit.priority !== 'Normal').length;
    const activeDoctors = new Set(
      todayVisits.filter((visit) => visit.status === 'In Consultation').map((visit) => visit.doctor),
    ).size;
    const completionRate = totalToday > 0 ? Math.round((completed / totalToday) * 100) : 0;
    const cancelRate = totalToday > 0 ? Math.round((cancelled / totalToday) * 100) : 0;

    return [
      {
        id: 'registrations',
        label: "Today's OPD Registrations",
        value: totalToday,
        meta: `${newCount} new · ${followUpCount} follow-up`,
        tone: 'blue',
        icon: 'calendar',
      },
      {
        id: 'waiting',
        label: 'Waiting Patients',
        value: waiting,
        meta: urgentWaiting > 0 ? `${urgentWaiting} urgent / emergency` : 'No high-priority waiting',
        tone: 'amber',
        icon: 'clock',
      },
      {
        id: 'consultation',
        label: 'In Consultation',
        value: inConsultation,
        meta: `${activeDoctors} doctor${activeDoctors === 1 ? '' : 's'} attending`,
        tone: 'teal',
        icon: 'activity',
      },
      {
        id: 'completed',
        label: 'Completed Consultations',
        value: completed,
        meta: `${completionRate}% of today's registrations`,
        tone: 'green',
        icon: 'checkCircle',
      },
      {
        id: 'cancelled',
        label: 'Cancelled Consultations',
        value: cancelled,
        meta: `${cancelRate}% of today's registrations`,
        tone: 'red',
        icon: 'xCircle',
      },
    ];
  }, [visits, todayISO]);

  const tabCounts = useMemo(() => ({
    queue: visits.length,
    today: visits.filter((visit) => visit.date === todayISO).length,
    completed: visits.filter((visit) => visit.status === 'Completed').length,
    followups: visits.filter((visit) => visit.visitType === 'Follow-up').length,
  }), [visits, todayISO]);

  const filterDoctors = useMemo(
    () => (department ? OPD_DOCTORS.filter((item) => item.department === department) : OPD_DOCTORS),
    [department],
  );

  const filteredVisits = useMemo(() => {
    const query = search.trim().toLowerCase();
    let base = visits;

    if (activeTab === 'today') base = base.filter((visit) => visit.date === todayISO);
    else if (activeTab === 'completed') base = base.filter((visit) => visit.status === 'Completed');
    else if (activeTab === 'followups') base = base.filter((visit) => visit.visitType === 'Follow-up');

    const filtered = base.filter((visit) => {
      if (department && visit.department !== department) return false;
      if (doctor && visit.doctor !== doctor) return false;
      if (statusFilter && visit.status !== statusFilter) return false;
      if (priorityFilter && visit.priority !== priorityFilter) return false;
      if (!query) return true;
      return [visit.patientName, visit.patientId, visit.token, visit.phone, visit.doctor, visit.department]
        .some((value) => String(value || '').toLowerCase().includes(query));
    });

    return [...filtered].sort((a, b) => {
      if (sortBy.startsWith('token')) {
        const diff = tokenNumber(a.token) - tokenNumber(b.token);
        return sortBy.endsWith('asc') ? diff : -diff;
      }
      const diff = String(a.appointmentTime).localeCompare(String(b.appointmentTime));
      return sortBy.endsWith('asc') ? diff : -diff;
    });
  }, [visits, activeTab, todayISO, department, doctor, statusFilter, priorityFilter, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredVisits.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedVisits = filteredVisits.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const detailsVisit = detailsId ? visits.find((visit) => visit.id === detailsId) || null : null;
  const vitalsVisit = vitalsId ? visits.find((visit) => visit.id === vitalsId) || null : null;
  const workspaceVisit = workspaceId ? visits.find((visit) => visit.id === workspaceId) || null : null;
  const cancelTarget = confirmCancelId ? visits.find((visit) => visit.id === confirmCancelId) || null : null;

  const hasActiveFilters = Boolean(search || department || doctor || statusFilter || priorityFilter);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setPage(1);
  };

  const handleDepartmentChange = (value) => {
    setDepartment(value);
    if (doctor) {
      const selectedDoctor = OPD_DOCTORS.find((item) => item.name === doctor);
      if (selectedDoctor && value && selectedDoctor.department !== value) {
        setDoctor('');
      }
    }
    setPage(1);
  };

  const handleDoctorChange = (value) => {
    setDoctor(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearch('');
    setDepartment('');
    setDoctor('');
    setStatusFilter('');
    setPriorityFilter('');
    setSortBy('token-asc');
    setPage(1);
  };

  const openDetails = (id) => {
    setWorkspaceId(null);
    setVitalsId(null);
    setDetailsId(id);
  };

  const openVitals = (id) => {
    setDetailsId(null);
    setWorkspaceId(null);
    setVitalsId(id);
  };

  const startConsultation = (id) => {
    const target = visits.find((visit) => visit.id === id);
    if (!target) return;
    const shouldStart = target.status === 'Waiting' || target.status === 'On Hold';

    if (shouldStart) {
      setVisits((prev) => prev.map((visit) => (
        visit.id === id
          ? { ...visit, status: 'In Consultation', startedAt: visit.startedAt || new Date().toISOString() }
          : visit
      )));
    }

    setDetailsId(null);
    setVitalsId(null);
    setWorkspaceId(id);

    if (shouldStart) {
      pushToast(`Consultation started for ${target.patientName} (${target.token}).`);
    }
  };

  const handleCreateConsultation = (payload) => {
    const nextTokenNum = visits.reduce((max, visit) => Math.max(max, tokenNumber(visit.token)), 0) + 1;
    const nextVisitNum = visits.reduce(
      (max, visit) => Math.max(max, parseInt(String(visit.id).replace(/\D/g, ''), 10) || 0),
      0,
    ) + 1;
    const extra = patientExtraInfoSampleData[payload.patientId] || {};

    const newVisit = {
      id: `VIS-${nextVisitNum}`,
      token: `T-${nextTokenNum}`,
      ...payload,
      bloodGroup: extra.bloodGroup || 'Not recorded',
      allergies: extra.allergies || 'None recorded',
      medicalHistory: OPD_MEDICAL_HISTORY[payload.patientId] || 'No significant past medical history.',
      status: 'Waiting',
      chiefComplaint: payload.chiefComplaint || payload.symptoms || '',
      historyOfPresentIllness: '',
      examinationFindings: '',
      diagnosis: '',
      clinicalNotes: '',
      prescription: [],
      vitals: null,
      actions: [],
      registeredAt: new Date().toISOString(),
      startedAt: null,
      completedAt: null,
      cancelledAt: null,
      cancelReason: '',
    };

    setVisits((prev) => [...prev, newVisit]);
    setShowRegistration(false);
    setActiveTab('queue');
    setDepartment('');
    setDoctor('');
    setStatusFilter('');
    setPriorityFilter('');
    setSearch('');
    setPage(1);
    pushToast(`Consultation registered — token ${newVisit.token} assigned to ${newVisit.patientName}.`);
  };

  const handleSaveVitals = (id, vitals) => {
    const target = visits.find((visit) => visit.id === id);
    setVisits((prev) => prev.map((visit) => (
      visit.id === id
        ? { ...visit, vitals: { ...vitals, recordedAt: new Date().toISOString() } }
        : visit
    )));
    setVitalsId(null);
    pushToast(`Vitals saved for ${target?.patientName || 'patient'}.`);
  };

  const handleSaveDraft = (id, data) => {
    setVisits((prev) => prev.map((visit) => {
      if (visit.id !== id) return visit;
      const nextStatus = visit.status === 'Waiting' || visit.status === 'On Hold'
        ? 'In Consultation'
        : visit.status;
      return {
        ...visit,
        ...data,
        status: nextStatus,
        startedAt: visit.startedAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }));
    pushToast('Consultation draft saved.');
  };

  const handleCompleteConsultation = (id, data) => {
    const target = visits.find((visit) => visit.id === id);
    setVisits((prev) => prev.map((visit) => (
      visit.id === id
        ? {
          ...visit,
          ...data,
          status: 'Completed',
          startedAt: visit.startedAt || new Date().toISOString(),
          completedAt: new Date().toISOString(),
        }
        : visit
    )));
    setWorkspaceId(null);
    pushToast(`Consultation completed for ${target?.patientName || 'patient'}.`);
  };

  const handleLogAction = (id, action) => {
    const target = visits.find((visit) => visit.id === id);
    setVisits((prev) => prev.map((visit) => (
      visit.id === id
        ? { ...visit, actions: [...(visit.actions || []), action] }
        : visit
    )));
    pushToast(`${action.title} logged for ${target?.patientName || 'patient'}.`);
  };

  const handleMarkCompleted = (id) => {
    const target = visits.find((visit) => visit.id === id);
    if (!target) return;
    setVisits((prev) => prev.map((visit) => (
      visit.id === id
        ? {
          ...visit,
          status: 'Completed',
          startedAt: visit.startedAt || new Date().toISOString(),
          completedAt: new Date().toISOString(),
        }
        : visit
    )));
    pushToast(`${target.patientName}'s consultation marked as completed.`);
  };

  const handleCancelVisit = (id) => {
    const target = visits.find((visit) => visit.id === id);
    if (!target) return;
    setVisits((prev) => prev.map((visit) => (
      visit.id === id
        ? {
          ...visit,
          status: 'Cancelled',
          cancelledAt: new Date().toISOString(),
          cancelReason: 'Cancelled from OPD queue.',
        }
        : visit
    )));
    setConfirmCancelId(null);
    pushToast(`Visit for ${target.patientName} (${target.token}) cancelled.`, 'info');
  };

  return (
    <div className="opd-page">
      <DashboardHeader
        title="OPD Management"
        breadcrumb="OPD Management"
        searchValue={search}
        onSearchChange={handleSearchChange}
        onNewPatient={() => setShowRegistration(true)}
      />

      <div className="opd-content">
        <div className="opd-page-head">
          <div className="opd-page-head-copy">
            <h2 className="opd-page-title">OPD Management</h2>
            <p className="opd-page-subtitle">
              Outpatient Department – Patient Registration, Consultations and Clinical Records.
            </p>
          </div>
          <div className="opd-page-head-right">
            <span className="opd-date-chip">
              <Icon name="calendar" />
              <span>{formatLongDate(new Date())}</span>
            </span>
            <button type="button" className="opd-btn opd-btn-primary" onClick={() => setShowRegistration(true)}>
              <Icon name="plus" />New Consultation
            </button>
          </div>
        </div>

        <section className="opd-summary-grid" aria-label="OPD summary">
          {summaryCards.map((card) => (
            <article className={`opd-summary-card opd-summary-card--${card.tone}`} key={card.id}>
              <div className="opd-summary-head">
                <span className="opd-summary-label">{card.label}</span>
                <span className="opd-summary-icon"><Icon name={card.icon} /></span>
              </div>
              <p className="opd-summary-value">{card.value}</p>
              <p className="opd-summary-meta">{card.meta}</p>
            </article>
          ))}
        </section>

        <section className="opd-card">
          <div className="opd-card-head">
            <div>
              <h3 className="opd-card-title">OPD Queue Management</h3>
              <p className="opd-card-subtitle">
                Search, filter and manage outpatient consultations across all departments.
              </p>
            </div>
            <div className="opd-card-head-meta">
              <Icon name="users" />
              <span>{filteredVisits.length} of {visits.length} records</span>
            </div>
          </div>

          <div className="opd-tabs" role="tablist" aria-label="OPD views">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`opd-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.label}
                <span className="opd-tab-count">{tabCounts[tab.id]}</span>
              </button>
            ))}
          </div>

          <div className="opd-toolbar">
            <label className="opd-search-field opd-toolbar-search">
              <Icon name="search" />
              <input
                type="text"
                value={search}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search patient name, ID or token number..."
              />
            </label>

            <select
              className="opd-input opd-filter"
              value={department}
              onChange={(event) => handleDepartmentChange(event.target.value)}
              aria-label="Filter by department"
            >
              <option value="">All Departments</option>
              {OPD_DEPARTMENTS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              className="opd-input opd-filter"
              value={doctor}
              onChange={(event) => handleDoctorChange(event.target.value)}
              aria-label="Filter by doctor"
            >
              <option value="">All Doctors</option>
              {filterDoctors.map((item) => (
                <option key={item.id} value={item.name}>{item.name}</option>
              ))}
            </select>

            <select
              className="opd-input opd-filter"
              value={statusFilter}
              onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}
              aria-label="Filter by queue status"
            >
              <option value="">All Queue Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <select
              className="opd-input opd-filter"
              value={priorityFilter}
              onChange={(event) => { setPriorityFilter(event.target.value); setPage(1); }}
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>

            <select
              className="opd-input opd-filter opd-filter--sort"
              value={sortBy}
              onChange={(event) => { setSortBy(event.target.value); setPage(1); }}
              aria-label="Sort consultations"
            >
              <option value="token-asc">Sort: Token (Low to High)</option>
              <option value="token-desc">Sort: Token (High to Low)</option>
              <option value="time-asc">Sort: Appointment Time (Earliest)</option>
              <option value="time-desc">Sort: Appointment Time (Latest)</option>
            </select>

            {hasActiveFilters && (
              <button type="button" className="opd-btn opd-btn-ghost opd-btn-sm" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
          </div>

          <div className="opd-table-wrap">
            <table className="opd-table">
              <thead>
                <tr>
                  <th>Token Number</th>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Age / Gender</th>
                  <th>Department</th>
                  <th>Doctor</th>
                  <th>Appointment Time</th>
                  <th>Visit Type</th>
                  <th>Priority</th>
                  <th>Queue Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pagedVisits.length > 0 ? (
                  pagedVisits.map((visit) => {
                    const ageYears = visit.dob ? calculateAge(visit.dob).years : null;
                    const isActive = !['Completed', 'Cancelled'].includes(visit.status);
                    return (
                      <tr key={visit.id}>
                        <td><span className="opd-token">{visit.token}</span></td>
                        <td><span className="opd-patient-id">{visit.patientId}</span></td>
                        <td>
                          <div className="opd-patient-cell">
                            <span className="opd-avatar opd-avatar--sm">{patientInitials(visit.patientName)}</span>
                            <div>
                              <strong>{visit.patientName}</strong>
                              <span>{visit.id}</span>
                            </div>
                          </div>
                        </td>
                        <td>{ageYears !== null ? `${ageYears} Y` : '—'} · {visit.gender}</td>
                        <td>{visit.department}</td>
                        <td>{visit.doctor}</td>
                        <td>
                          <div className="opd-time-cell">
                            <strong>{formatTime12(visit.appointmentTime)}</strong>
                            <span>{formatDisplayDate(visit.date)}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`opd-type-pill ${visit.visitType === 'Follow-up' ? 'is-followup' : 'is-new'}`}>
                            {visit.visitType}
                          </span>
                        </td>
                        <td><PriorityBadge priority={visit.priority} /></td>
                        <td><StatusBadge status={visit.status} /></td>
                        <td>
                          <div className="opd-row-actions">
                            <button type="button" className="opd-mini-btn" onClick={() => openDetails(visit.id)}>
                              View
                            </button>
                            {isActive && (
                              <>
                                <button type="button" className="opd-mini-btn" onClick={() => openVitals(visit.id)}>
                                  Vitals
                                </button>
                                <button
                                  type="button"
                                  className="opd-mini-btn opd-mini-btn--blue"
                                  onClick={() => startConsultation(visit.id)}
                                >
                                  {visit.status === 'In Consultation' ? 'Resume' : 'Start'}
                                </button>
                                <button
                                  type="button"
                                  className="opd-mini-btn opd-mini-btn--green"
                                  onClick={() => handleMarkCompleted(visit.id)}
                                >
                                  Complete
                                </button>
                                <button
                                  type="button"
                                  className="opd-mini-btn opd-mini-btn--red"
                                  onClick={() => setConfirmCancelId(visit.id)}
                                >
                                  Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="11">
                      <div className="opd-empty-box opd-empty-box--table">
                        <Icon name="search" />
                        <span>No OPD consultations match the selected tab and filters.</span>
                        <button type="button" className="opd-btn opd-btn-secondary opd-btn-sm" onClick={clearFilters}>
                          Reset Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="opd-table-footer">
            <span className="opd-table-count">
              {filteredVisits.length === 0
                ? 'No consultations to show'
                : `Showing ${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, filteredVisits.length)} of ${filteredVisits.length} consultations`}
            </span>
            {totalPages > 1 && (
              <div className="opd-pagination">
                <button
                  type="button"
                  className="opd-page-btn"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <Icon name="chevronLeft" />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={`opd-page-btn ${number === currentPage ? 'is-active' : ''}`}
                    onClick={() => setPage(number)}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  className="opd-page-btn"
                  onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <Icon name="chevronRight" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {showRegistration && (
        <NewConsultationModal
          nextPatientId={nextPatientId}
          onClose={() => setShowRegistration(false)}
          onCreate={handleCreateConsultation}
        />
      )}

      {detailsVisit && (
        <PatientDetailsModal
          visit={detailsVisit}
          previousVisits={buildPreviousVisits(detailsVisit, visits)}
          latestVitals={getLatestVitals(detailsVisit, visits)}
          onClose={() => setDetailsId(null)}
          onUpdateVitals={openVitals}
          onStartConsultation={startConsultation}
        />
      )}

      {vitalsVisit && (
        <VitalsModal
          key={vitalsVisit.id}
          visit={vitalsVisit}
          onClose={() => setVitalsId(null)}
          onSave={handleSaveVitals}
        />
      )}

      {workspaceVisit && (
        <ConsultationWorkspace
          key={workspaceVisit.id}
          visit={workspaceVisit}
          previousVisits={buildPreviousVisits(workspaceVisit, visits)}
          onClose={() => setWorkspaceId(null)}
          onSaveDraft={handleSaveDraft}
          onComplete={handleCompleteConsultation}
          onLogAction={handleLogAction}
        />
      )}

      {cancelTarget && (
        <ConfirmDialog
          title="Cancel OPD Visit"
          message={`Cancel the OPD visit for ${cancelTarget.patientName} (${cancelTarget.token})? The consultation will be marked as Cancelled.`}
          confirmLabel="Cancel Visit"
          onConfirm={() => handleCancelVisit(cancelTarget.id)}
          onClose={() => setConfirmCancelId(null)}
        />
      )}

      {toast && (
        <div className={`opd-toast opd-toast--${toast.tone}`} role="status">
          <Icon name={toast.tone === 'success' ? 'checkCircle' : 'alert'} />
          <span>{toast.message}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
            <Icon name="x" />
          </button>
        </div>
      )}
    </div>
  );
}

export default OpdManagement;
