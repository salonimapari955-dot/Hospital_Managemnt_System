import { useMemo, useState } from 'react';
import DashboardHeader from './DashboardHeader';
import '../styles/SuperAdminDashboard.css';
import '../styles/AppointmentManagement.css';
import {
  appointmentStatuses,
  appointmentTypes,
  departments,
  doctors,
  initialAppointments,
  patients,
  timeSlots,
} from '../data/appointmentData';


const emptyForm = {
  patientId: '',
  doctorId: '',
  department: '',
  date: '',
  time: '',
  type: 'OPD',
  status: 'Confirmed',
  reason: '',
  notes: '',
};

const typeTone = {
  OPD: 'badge-blue',
  'Follow-up': 'badge-orange',
  Consultation: 'badge-green',
};

const statusTone = {
  Confirmed: 'status-confirmed',
  Waiting: 'status-waiting',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
  Pending: 'status-pending',
};

const summaryIcons = {
  total: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-5" />
    </svg>
  ),
  today: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
      <path d="M12 14v4" />
      <path d="M10 16h4" />
    </svg>
  ),
  upcoming: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  completed: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  ),
  cancelled: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6" />
      <path d="m15 9-6 6" />
    </svg>
  ),
  pending: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12" />
      <path d="M6 21h12" />
      <path d="M7 3c0 4 2.5 5.5 5 7 2.5-1.5 5-3 5-7" />
      <path d="M7 21c0-4 2.5-5.5 5-7 2.5 1.5 5 3 5 7" />
    </svg>
  ),
};

function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(value) {
  if (!value) return '—';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function AppointmentManagement() {
  const todayISO = getTodayISO();
  const [appointments, setAppointments] = useState(initialAppointments);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    doctorId: '',
    department: '',
    date: '',
    status: '',
  });
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState(null);

  const selectedPatient = patients.find((patient) => patient.id === form.patientId);

  const summary = useMemo(() => {
    return {
      total: appointments.length,
      today: appointments.filter((appointment) => appointment.date === todayISO).length,
      upcoming: appointments.filter(
        (appointment) =>
          appointment.date > todayISO &&
          appointment.status !== 'Cancelled' &&
          appointment.status !== 'Completed',
      ).length,
      completed: appointments.filter((appointment) => appointment.status === 'Completed').length,
      cancelled: appointments.filter((appointment) => appointment.status === 'Cancelled').length,
      pending: appointments.filter(
        (appointment) => appointment.status === 'Pending' || appointment.status === 'Waiting',
      ).length,
    };
  }, [appointments, todayISO]);

  const summaryCards = [
    { id: 'total', label: 'Total Appointments', value: summary.total, meta: 'All bookings', tone: 'blue', icon: summaryIcons.total },
    { id: 'today', label: "Today's Appointments", value: summary.today, meta: 'Scheduled today', tone: 'orange', icon: summaryIcons.today },
    { id: 'upcoming', label: 'Upcoming Appointments', value: summary.upcoming, meta: 'Future bookings', tone: 'teal', icon: summaryIcons.upcoming },
    { id: 'completed', label: 'Completed', value: summary.completed, meta: 'Visits completed', tone: 'green', icon: summaryIcons.completed },
    { id: 'cancelled', label: 'Cancelled', value: summary.cancelled, meta: 'Cancelled bookings', tone: 'rose', icon: summaryIcons.cancelled },
    { id: 'pending', label: 'Pending', value: summary.pending, meta: 'Awaiting confirmation', tone: 'violet', icon: summaryIcons.pending },
  ];

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const matchesSearch =
        !query ||
        [
          appointment.patientName,
          appointment.patientId,
          appointment.doctorName,
          appointment.department,
          appointment.id,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesDoctor = !filters.doctorId || appointment.doctorId === filters.doctorId;
      const matchesDepartment = !filters.department || appointment.department === filters.department;
      const matchesDate = !filters.date || appointment.date === filters.date;
      const matchesStatus = !filters.status || appointment.status === filters.status;

      return matchesSearch && matchesDoctor && matchesDepartment && matchesDate && matchesStatus;
    });
  }, [appointments, search, filters]);

  const hasActiveFilters = Boolean(
    search.trim() || filters.doctorId || filters.department || filters.date || filters.status,
  );

  const clearFilters = () => {
    setSearch('');
    setFilters({ doctorId: '', department: '', date: '', status: '' });
  };

  const openAddModal = () => {
    setForm({ ...emptyForm, date: todayISO });
    setFormError('');
    setModal({ mode: 'add' });
  };

  const openEditModal = (appointment) => {
    setForm({
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      department: appointment.department,
      date: appointment.date,
      time: appointment.time,
      type: appointment.type,
      status: appointment.status,
      reason: appointment.reason || '',
      notes: appointment.notes || '',
    });
    setFormError('');
    setModal({ mode: 'edit', appointment });
  };

  const openViewModal = (appointment) => {
    setFormError('');
    setModal({ mode: 'view', appointment });
  };

  const closeModal = () => {
    setModal(null);
    setFormError('');
  };

  const handleDoctorChange = (event) => {
    const doctorId = event.target.value;
    const doctor = doctors.find((item) => item.id === doctorId);
    setForm((current) => ({
      ...current,
      doctorId,
      department: doctor ? doctor.department : current.department,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    const errors = [];

    if (!form.patientId) errors.push('Please select a patient.');
    if (!form.doctorId) errors.push('Please select a doctor.');
    if (!form.department) errors.push('Please select a department.');
    if (!form.date) {
      errors.push('Please select an appointment date.');
    } else if (form.date < todayISO) {
      errors.push('Appointment date cannot be in the past.');
    }
    if (!form.time) errors.push('Please select a time slot.');
    if (!form.type) errors.push('Please select an appointment type.');
    if (!form.status) errors.push('Please select a booking status.');
    if (!form.reason.trim()) errors.push('Please enter the reason for visit.');

    if (errors.length === 0) {
      const conflict = appointments.find(
        (appointment) =>
          appointment.id !== modal.appointment?.id &&
          appointment.doctorId === form.doctorId &&
          appointment.date === form.date &&
          appointment.time === form.time &&
          appointment.status !== 'Cancelled',
      );

      if (conflict) {
        errors.push(
          `${conflict.doctorName} already has an appointment on ${formatDisplayDate(form.date)} at ${form.time}.`,
        );
      }
    }

    if (errors.length > 0) {
      setFormError(errors.join(' '));
      return;
    }

    const patient = patients.find((item) => item.id === form.patientId);
    const doctor = doctors.find((item) => item.id === form.doctorId);
    const payload = {
      patientId: form.patientId,
      patientName: patient?.name || '',
      doctorId: form.doctorId,
      doctorName: doctor?.name || '',
      specialization: doctor?.specialization || '',
      department: form.department,
      date: form.date,
      time: form.time,
      type: form.type,
      status: form.status,
      reason: form.reason.trim(),
      notes: form.notes.trim(),
    };

    if (modal.mode === 'edit') {
      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === modal.appointment.id ? { ...appointment, ...payload } : appointment,
        ),
      );
      setNotice({ type: 'success', text: 'Appointment updated successfully.' });
    } else {
      const nextNumber =
        appointments.reduce((max, appointment) => {
          const numericId = Number(appointment.id.replace(/\D/g, ''));
          return Number.isFinite(numericId) && numericId > max ? numericId : max;
        }, 1000) + 1;

      setAppointments((current) => [{ id: `APT-${nextNumber}`, ...payload }, ...current]);
      setNotice({ type: 'success', text: 'Appointment booked successfully.' });
    }

    closeModal();
  };

  const handleCancel = (appointment) => {
    setAppointments((current) =>
      current.map((item) =>
        item.id === appointment.id ? { ...item, status: 'Cancelled' } : item,
      ),
    );
    setNotice({ type: 'success', text: `${appointment.patientName}'s appointment was cancelled.` });
  };

  const modalTitle =
    modal?.mode === 'add'
      ? 'Book New Appointment'
      : modal?.mode === 'edit'
        ? 'Edit Appointment'
        : 'Appointment Details';

  const modalSubtitle =
    modal?.mode === 'add'
      ? 'Fill in the details to schedule a patient appointment.'
      : modal?.mode === 'edit'
        ? `Update appointment ${modal.appointment.id}.`
        : `Appointment ${modal?.appointment?.id ?? ''}`;

  const viewPatient = modal?.appointment
    ? patients.find((patient) => patient.id === modal.appointment.patientId)
    : null;
  const viewDoctor = modal?.appointment
    ? doctors.find((doctor) => doctor.id === modal.appointment.doctorId)
    : null;

  return (
    <div className="dashboard-page">
      <DashboardHeader
        title="Appointments"
        breadcrumb="Appointments"
        searchValue={search}
        onSearchChange={setSearch}
        onNewPatient={() => {}}
      />

      <div className="dashboard-content">
        <div className="greeting-row">
          <div className="greeting-copy">
            <h2 className="greeting-title">Appointment Management</h2>
            <p className="greeting-subtitle">
              Book, track and manage patient appointments across departments.
            </p>
          </div>
          <div className="greeting-actions">
            <button type="button" className="btn btn-primary" onClick={openAddModal}>
              + Add New Appointment
            </button>
          </div>
        </div>

        {notice && (
          <div className={`appt-alert appt-alert-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button
              type="button"
              className="appt-notice-close"
              aria-label="Dismiss message"
              onClick={() => setNotice(null)}
            >
              ×
            </button>
          </div>
        )}

        <section className="stats-grid appt-stats" aria-label="Appointment summary">
          {summaryCards.map((card) => (
            <article className={`stat-card tone-${card.tone}`} key={card.id}>
              <div className={`stat-icon tone-${card.tone}`}>{card.icon}</div>
              <p className="stat-value">{card.value}</p>
              <p className="stat-label">{card.label}</p>
              <p className="stat-meta">{card.meta}</p>
            </article>
          ))}
        </section>

        <article className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Appointments</div>
              <div className="card-subtitle">
                {filteredAppointments.length} of {appointments.length} appointments shown
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-xs"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
            >
              Reset Filters
            </button>
          </div>

          <div className="appt-filters">
            <label className="appt-field">
              <span className="appt-label">Search</span>
              <input
                type="text"
                className="appt-input"
                placeholder="Patient name or ID"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            <label className="appt-field">
              <span className="appt-label">Doctor</span>
              <select
                className="appt-input"
                value={filters.doctorId}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, doctorId: event.target.value }))
                }
              >
                <option value="">All doctors</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="appt-field">
              <span className="appt-label">Department</span>
              <select
                className="appt-input"
                value={filters.department}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, department: event.target.value }))
                }
              >
                <option value="">All departments</option>
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </label>

            <label className="appt-field">
              <span className="appt-label">Date</span>
              <input
                type="date"
                className="appt-input"
                value={filters.date}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, date: event.target.value }))
                }
              />
            </label>

            <label className="appt-field">
              <span className="appt-label">Status</span>
              <select
                className="appt-input"
                value={filters.status}
                onChange={(event) =>
                  setFilters((current) => ({ ...current, status: event.target.value }))
                }
              >
                <option value="">All statuses</option>
                {appointmentStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="table-wrap">
            <table className="data-table appt-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length > 0 ? (
                  filteredAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>
                        <strong>{appointment.patientName}</strong>
                        <span className="table-secondary-inline">
                          {appointment.patientId} · {appointment.id}
                        </span>
                      </td>
                      <td>
                        <strong>{appointment.doctorName}</strong>
                        <span className="table-secondary-inline">{appointment.specialization}</span>
                      </td>
                      <td>{appointment.department}</td>
                      <td>{formatDisplayDate(appointment.date)}</td>
                      <td>
                        <span className="table-chip">{appointment.time}</span>
                      </td>
                      <td>
                        <span className={`badge ${typeTone[appointment.type] || 'badge-blue'}`}>
                          {appointment.type}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${statusTone[appointment.status] || ''}`}>
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <div className="appt-actions">
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => openViewModal(appointment)}
                          >
                            View
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => openEditModal(appointment)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs appt-btn-danger"
                            disabled={
                              appointment.status === 'Cancelled' ||
                              appointment.status === 'Completed'
                            }
                            onClick={() => handleCancel(appointment)}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="empty-row">
                      No appointments match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      {modal && (
        <div className="appt-modal-backdrop" role="presentation" onMouseDown={closeModal}>
          <div
            className="appt-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appt-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="appt-modal-header">
              <div>
                <h3 id="appt-modal-title" className="appt-modal-title">
                  {modalTitle}
                </h3>
                <p className="appt-modal-subtitle">{modalSubtitle}</p>
              </div>
              <button
                type="button"
                className="appt-modal-close"
                aria-label="Close dialog"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            {modal.mode === 'view' ? (
              <>
                <div className="appt-detail-grid">
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Patient</span>
                    <span className="appt-detail-value">{modal.appointment.patientName}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Patient ID</span>
                    <span className="appt-detail-value">{modal.appointment.patientId}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Age / Gender</span>
                    <span className="appt-detail-value">
                      {viewPatient ? `${viewPatient.age} years · ${viewPatient.gender}` : '—'}
                    </span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Phone</span>
                    <span className="appt-detail-value">{viewPatient?.phone || '—'}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Doctor</span>
                    <span className="appt-detail-value">{modal.appointment.doctorName}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Specialization</span>
                    <span className="appt-detail-value">
                      {viewDoctor?.specialization || modal.appointment.specialization}
                    </span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Department</span>
                    <span className="appt-detail-value">{modal.appointment.department}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Date</span>
                    <span className="appt-detail-value">
                      {formatDisplayDate(modal.appointment.date)}
                    </span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Time</span>
                    <span className="appt-detail-value">{modal.appointment.time}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Type</span>
                    <span className="appt-detail-value">{modal.appointment.type}</span>
                  </div>
                  <div className="appt-detail-item">
                    <span className="appt-detail-label">Status</span>
                    <span className="appt-detail-value">
                      <span
                        className={`status-badge ${statusTone[modal.appointment.status] || ''}`}
                      >
                        {modal.appointment.status}
                      </span>
                    </span>
                  </div>
                  <div className="appt-detail-item appt-detail-full">
                    <span className="appt-detail-label">Reason for Visit</span>
                    <span className="appt-detail-value">{modal.appointment.reason || '—'}</span>
                  </div>
                  <div className="appt-detail-item appt-detail-full">
                    <span className="appt-detail-label">Additional Notes</span>
                    <span className="appt-detail-value">{modal.appointment.notes || '—'}</span>
                  </div>
                </div>
                <div className="appt-detail-footer">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </>
            ) : (
              <form className="appt-form" onSubmit={handleSave} noValidate>
                {formError && (
                  <div className="appt-alert appt-alert-error" role="alert">
                    <span>{formError}</span>
                  </div>
                )}

                <div className="appt-form-grid">
                  <label className="appt-field">
                    <span className="appt-label">
                      Patient <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.patientId}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, patientId: event.target.value }))
                      }
                    >
                      <option value="">Select patient</option>
                      {patients.map((patient) => (
                        <option key={patient.id} value={patient.id}>
                          {patient.name} ({patient.id})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">Patient ID</span>
                    <input
                      type="text"
                      className="appt-input"
                      value={selectedPatient?.id || ''}
                      placeholder="Auto-filled from patient"
                      readOnly
                    />
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Doctor <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.doctorId}
                      onChange={handleDoctorChange}
                    >
                      <option value="">Select doctor</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name} — {doctor.specialization}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Department <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.department}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, department: event.target.value }))
                      }
                    >
                      <option value="">Select department</option>
                      {departments.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Appointment Date <span className="appt-required">*</span>
                    </span>
                    <input
                      type="date"
                      className="appt-input"
                      min={todayISO}
                      value={form.date}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, date: event.target.value }))
                      }
                    />
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Time Slot <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.time}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, time: event.target.value }))
                      }
                    >
                      <option value="">Select time slot</option>
                      {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Appointment Type <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.type}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, type: event.target.value }))
                      }
                    >
                      {appointmentTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field">
                    <span className="appt-label">
                      Booking Status <span className="appt-required">*</span>
                    </span>
                    <select
                      className="appt-input"
                      value={form.status}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, status: event.target.value }))
                      }
                    >
                      {appointmentStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="appt-field appt-field-full">
                    <span className="appt-label">
                      Reason for Visit <span className="appt-required">*</span>
                    </span>
                    <input
                      type="text"
                      className="appt-input"
                      placeholder="e.g. Fever, follow-up checkup"
                      value={form.reason}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, reason: event.target.value }))
                      }
                    />
                  </label>

                  <label className="appt-field appt-field-full">
                    <span className="appt-label">Additional Notes</span>
                    <textarea
                      className="appt-input appt-textarea"
                      rows="3"
                      placeholder="Any additional information for the doctor..."
                      value={form.notes}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, notes: event.target.value }))
                      }
                    />
                  </label>
                </div>

                <div className="appt-modal-footer">
                  <button type="button" className="btn btn-outline" onClick={closeModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {modal.mode === 'edit' ? 'Save Changes' : 'Book Appointment'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentManagement;
