import { useMemo, useState } from 'react';
import DashboardHeader from './DashboardHeader';
import '../styles/SuperAdminDashboard.css';

const periodOptions = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

const dashboardData = {
  today: {
    stats: [
      { id: 'patients', label: 'Total Patients', value: '12,480', meta: '+38 new this month', tone: 'blue', icon: 'patients' },
      { id: 'doctors', label: 'Total Doctors', value: '86', meta: '6 on duty now', tone: 'teal', icon: 'doctors' },
      { id: 'staff', label: 'Total Staff', value: '245', meta: '12 departments active', tone: 'indigo', icon: 'staff' },
      { id: 'appointments', label: "Today's Appointments", value: '128', meta: '+12% vs yesterday', tone: 'orange', icon: 'appointments' },
      { id: 'opd', label: "Today's OPD Patients", value: '96', meta: '18 awaiting consultation', tone: 'cyan', icon: 'opd' },
      { id: 'ipd', label: 'Current IPD Patients', value: '54', meta: '8 admissions today', tone: 'rose', icon: 'ipd' },
      { id: 'beds', label: 'Available Beds', value: '38', meta: 'Out of 120 total beds', tone: 'green', icon: 'beds' },
      { id: 'revenue', label: "Today's Revenue", value: '₹2,84,500', meta: '+8.4% vs yesterday', tone: 'violet', icon: 'revenue' },
    ],
  },
  week: {
    stats: [
      { id: 'patients', label: 'Total Patients', value: '12,480', meta: '+214 new this week', tone: 'blue', icon: 'patients' },
      { id: 'doctors', label: 'Total Doctors', value: '86', meta: '72 active this week', tone: 'teal', icon: 'doctors' },
      { id: 'staff', label: 'Total Staff', value: '245', meta: '96% attendance rate', tone: 'indigo', icon: 'staff' },
      { id: 'appointments', label: "Today's Appointments", value: '128', meta: '864 appointments this week', tone: 'orange', icon: 'appointments' },
      { id: 'opd', label: "Today's OPD Patients", value: '96', meta: '642 OPD visits this week', tone: 'cyan', icon: 'opd' },
      { id: 'ipd', label: 'Current IPD Patients', value: '54', meta: '41 admissions this week', tone: 'rose', icon: 'ipd' },
      { id: 'beds', label: 'Available Beds', value: '38', meta: 'Avg. occupancy 68%', tone: 'green', icon: 'beds' },
      { id: 'revenue', label: "Today's Revenue", value: '₹2,84,500', meta: '₹17.6L this week', tone: 'violet', icon: 'revenue' },
    ],
  },
  month: {
    stats: [
      { id: 'patients', label: 'Total Patients', value: '12,480', meta: '+920 new this month', tone: 'blue', icon: 'patients' },
      { id: 'doctors', label: 'Total Doctors', value: '86', meta: '4 joined this month', tone: 'teal', icon: 'doctors' },
      { id: 'staff', label: 'Total Staff', value: '245', meta: '9 new hires this month', tone: 'indigo', icon: 'staff' },
      { id: 'appointments', label: "Today's Appointments", value: '128', meta: '3,540 appointments this month', tone: 'orange', icon: 'appointments' },
      { id: 'opd', label: "Today's OPD Patients", value: '96', meta: '2,760 OPD visits this month', tone: 'cyan', icon: 'opd' },
      { id: 'ipd', label: 'Current IPD Patients', value: '54', meta: '186 admissions this month', tone: 'rose', icon: 'ipd' },
      { id: 'beds', label: 'Available Beds', value: '38', meta: 'Avg. occupancy 71%', tone: 'green', icon: 'beds' },
      { id: 'revenue', label: "Today's Revenue", value: '₹2,84,500', meta: '₹74.2L this month', tone: 'violet', icon: 'revenue' },
    ],
  },
};

const statIcons = {
  patients: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  doctors: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
      <path d="M5 20.5c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
      <path d="M8 11.5v1a4 4 0 0 0 8 0v-1" />
    </svg>
  ),
  staff: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  appointments: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-5" />
    </svg>
  ),
  opd: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 12h6" />
      <path d="M12 9v6" />
      <circle cx="12" cy="12" r="9" />
    </svg>
  ),
  ipd: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 4v16" />
      <path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" />
      <path d="M6 8v9" />
    </svg>
  ),
  beds: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8" />
      <path d="M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" />
      <path d="M3 18h18" />
    </svg>
  ),
  revenue: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 6h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 2v20" />
    </svg>
  ),
};

const quickActions = [
  { id: 'new-patient', label: 'New Patient', icon: 'userPlus' },
  { id: 'book-appointment', label: 'Book Appointment', icon: 'calendar' },
  { id: 'admit-patient', label: 'Admit Patient', icon: 'bed' },
  { id: 'pharmacy', label: 'Pharmacy', icon: 'pill' },
  { id: 'lab-orders', label: 'Lab Orders', icon: 'flask' },
  { id: 'billing', label: 'Billing', icon: 'receipt' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'all-departments', label: 'All Departments', icon: 'building' },
];

const actionIcons = {
  userPlus: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M19 8v6" />
      <path d="M22 11h-6" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
      <path d="M10 14h4" />
      <path d="M12 12v4" />
    </svg>
  ),
  bed: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 4v16" />
      <path d="M2 8h18a2 2 0 0 1 2 2v10" />
      <path d="M2 17h20" />
      <path d="M6 8v9" />
    </svg>
  ),
  pill: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
      <path d="m8.5 8.5 7 7" />
    </svg>
  ),
  flask: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 2v7.31" />
      <path d="M14 9.3V2" />
      <path d="M8.5 2h7" />
      <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
      <path d="M5.52 16h12.96" />
    </svg>
  ),
  receipt: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8" />
      <path d="M8 17h5" />
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="M18 17V9" />
      <path d="M13 17V5" />
      <path d="M8 17v-3" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.27l-.13-.13a2 2 0 0 0-2.83 0l-.31.31a2 2 0 0 0 0 2.83l.13.13a2 2 0 0 1 .27 2.1l-.09.15a2 2 0 0 1-1.74 1H2a2 2 0 0 0-2 2v.44a2 2 0 0 0 2 2h.18a2 2 0 0 1 1.74 1l.09.15a2 2 0 0 1-.27 2.1l-.13.13a2 2 0 0 0 0 2.83l.31.31a2 2 0 0 0 2.83 0l.13-.13a2 2 0 0 1 2.1-.27l.15.09a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.27l.13.13a2 2 0 0 0 2.83 0l.31-.31a2 2 0 0 0 0-2.83l-.13-.13a2 2 0 0 1-.27-2.1l.09-.15a2 2 0 0 1 1.74-1H22a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2h-.18a2 2 0 0 1-1.74-1l-.09-.15a2 2 0 0 1 .27-2.1l.13-.13a2 2 0 0 0 0-2.83l-.31-.31a2 2 0 0 0-2.83 0l-.13.13a2 2 0 0 1-2.1.27l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  building: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  ),
};

const appointments = [
  { id: 'APT-1041', time: '09:30 AM', patientName: 'Aarav Patil', doctorName: 'Dr. Neha Kulkarni', type: 'OPD Consultation', status: 'Confirmed' },
  { id: 'APT-1042', time: '10:00 AM', patientName: 'Sunita Deshmukh', doctorName: 'Dr. Rohan Joshi', type: 'Follow-up', status: 'Waiting' },
  { id: 'APT-1043', time: '10:45 AM', patientName: 'Mohit Sharma', doctorName: 'Dr. Priya Nair', type: 'Cardiology', status: 'Completed' },
  { id: 'APT-1044', time: '11:15 AM', patientName: 'Kavita More', doctorName: 'Dr. Sameer Phadke', type: 'Gynecology', status: 'Confirmed' },
  { id: 'APT-1045', time: '12:00 PM', patientName: 'Imran Shaikh', doctorName: 'Dr. Anil Pawar', type: 'Neurology', status: 'Cancelled' },
  { id: 'APT-1046', time: '12:30 PM', patientName: 'Riya Kulkarni', doctorName: 'Dr. Meera Iyer', type: 'Pediatrics', status: 'Waiting' },
];

const complianceItems = [
  { label: 'Consent Coverage', value: 96, tone: 'green' },
  { label: 'NABH Readiness', value: 88, tone: 'orange' },
  { label: 'Audit Log Coverage', value: 99, tone: 'green' },
  { label: 'Biomedical Waste Records', value: 94, tone: 'red' },
];

const weeklyRevenue = [
  { day: 'Mon', revenue: 185000 },
  { day: 'Tue', revenue: 224000 },
  { day: 'Wed', revenue: 198000 },
  { day: 'Thu', revenue: 262000 },
  { day: 'Fri', revenue: 284500 },
  { day: 'Sat', revenue: 246000 },
  { day: 'Sun', revenue: 161500 },
];

const topDoctors = [
  { name: 'Dr. Neha Kulkarni', department: 'General Medicine', patients: 24, revenue: '₹42,000', initials: 'NK', color: '#0757c7' },
  { name: 'Dr. Priya Nair', department: 'Cardiology', patients: 18, revenue: '₹58,500', initials: 'PN', color: '#00875a' },
  { name: 'Dr. Rohan Joshi', department: 'Orthopedics', patients: 16, revenue: '₹36,800', initials: 'RJ', color: '#6554c0' },
  { name: 'Dr. Sameer Phadke', department: 'Gynecology', patients: 14, revenue: '₹31,200', initials: 'SP', color: '#ff8b00' },
  { name: 'Dr. Meera Iyer', department: 'Pediatrics', patients: 13, revenue: '₹24,600', initials: 'MI', color: '#de350b' },
];

const recentActivities = [
  { id: 1, activity: 'New patient registered', detail: 'Aarav Patil (P-20481) was registered at reception.', time: '5 min ago', tone: 'green' },
  { id: 2, activity: 'Appointment booked', detail: 'OPD appointment booked with Dr. Neha Kulkarni.', time: '18 min ago', tone: 'blue' },
  { id: 3, activity: 'Patient admitted', detail: 'Mohit Sharma admitted to IPD (Bed B-204).', time: '35 min ago', tone: 'orange' },
  { id: 4, activity: 'Lab report completed', detail: 'CBC report completed for Sunita Deshmukh.', time: '1h ago', tone: 'purple' },
  { id: 5, activity: 'Payment received', detail: '₹4,500 payment received for invoice INV-3088.', time: '1h ago', tone: 'red' },
];

function StatusBadge({ status }) {
  const toneMap = {
    Confirmed: 'status-confirmed',
    Waiting: 'status-waiting',
    Completed: 'status-completed',
    Cancelled: 'status-cancelled',
  };

  return <span className={`status-badge ${toneMap[status] || ''}`}>{status}</span>;
}

function formatCompactCurrency(value) {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  return `₹${Math.round(value / 1000)}K`;
}

function formatCurrency(value) {
  return `₹${value.toLocaleString('en-IN')}`;
}

function SuperAdminDashboard() {
  const [period, setPeriod] = useState('today');
  const [search, setSearch] = useState('');
  const [activeAction, setActiveAction] = useState('new-patient');
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [showAllAppointments, setShowAllAppointments] = useState(false);

  const activeData = dashboardData[period];

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return appointments;
    return appointments.filter((item) => {
      return (
        item.patientName.toLowerCase().includes(query) ||
        item.doctorName.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query) ||
        item.time.toLowerCase().includes(query)
      );
    });
  }, [search]);

  const visibleAppointments = showAllAppointments ? filteredAppointments : filteredAppointments.slice(0, 5);
  const totalWeeklyRevenue = weeklyRevenue.reduce((sum, item) => sum + item.revenue, 0);
  const maxDailyRevenue = Math.max(...weeklyRevenue.map((item) => item.revenue));
  const selectedAppointment = appointments.find((item) => item.id === selectedAppointmentId);
  const doneCount = appointments.filter((item) => item.status === 'Completed').length;
  const waitingCount = appointments.filter((item) => item.status === 'Waiting').length;

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 17 ? 'Good Afternoon' : 'Good Evening';
  const todayDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const openAppointments = () => {
    setShowAllAppointments(true);
    document.getElementById('todays-appointments')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="dashboard-page">
      <DashboardHeader
        searchValue={search}
        onSearchChange={setSearch}
        onNewPatient={() => setActiveAction('new-patient')}
      />

      <div className="dashboard-content">
        <div className="greeting-row">
          <div className="greeting-copy">
            <h2 className="greeting-title">{greeting}, Admin</h2>
            <p className="greeting-subtitle">{todayDate} · Multispeciality Hospital</p>
          </div>
          <div className="greeting-actions">
            <label className="period-filter" htmlFor="dashboard-period">
              <select
                id="dashboard-period"
                className="period-select"
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
              >
                {periodOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="btn btn-primary" onClick={openAppointments}>
              Today's Schedule
            </button>
          </div>
        </div>

        <section className="stats-grid" aria-label="Dashboard statistics">
          {activeData.stats.map((stat) => (
            <article className={`stat-card tone-${stat.tone}`} key={stat.id}>
              <div className={`stat-icon tone-${stat.tone}`}>
                {statIcons[stat.icon]}
              </div>
              <p className="stat-value">{stat.value}</p>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-meta">{stat.meta}</p>
            </article>
          ))}
        </section>

        <section className="quick-actions-bar" aria-label="Quick actions">
          <span className="role-badge">Super Admin</span>
          {quickActions.map((action) => (
            <button
              key={action.id}
              type="button"
              className={`quick-action-btn ${activeAction === action.id ? 'is-active' : ''}`}
              aria-pressed={activeAction === action.id}
              onClick={() => setActiveAction(action.id)}
            >
              <span className="quick-action-icon">{actionIcons[action.icon]}</span>
              <span className="quick-action-label">{action.label}</span>
            </button>
          ))}
          <span className="toolbar-caption">Dashboard - showing role-relevant metrics</span>
        </section>

        <section className="layout-75">
          <article className="card" id="todays-appointments">
            <div className="card-header">
              <div>
                <div className="card-title">Today's Appointments</div>
                <div className="card-subtitle">
                  {appointments.length} scheduled · {doneCount} done · {waitingCount} waiting
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setShowAllAppointments((value) => !value)}
              >
                {showAllAppointments ? 'Show Less' : 'View All'}
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleAppointments.length > 0 ? (
                    visibleAppointments.map((appointment) => (
                      <tr key={appointment.id} className={selectedAppointmentId === appointment.id ? 'row-selected' : ''}>
                        <td><span className="table-chip">{appointment.time}</span></td>
                        <td>
                          <strong>{appointment.patientName}</strong>
                          <span className="table-secondary-inline">{appointment.id}</span>
                        </td>
                        <td>{appointment.doctorName}</td>
                        <td><span className="badge badge-blue">{appointment.type}</span></td>
                        <td><StatusBadge status={appointment.status} /></td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline btn-xs"
                            onClick={() => setSelectedAppointmentId((current) => (current === appointment.id ? null : appointment.id))}
                          >
                            {selectedAppointmentId === appointment.id ? 'Hide' : 'View'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="empty-row">No appointments match your search.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {selectedAppointment && (
              <div className="appointment-detail">
                <strong>Selected appointment:</strong> {selectedAppointment.patientName} · {selectedAppointment.doctorName} · {selectedAppointment.time} ({selectedAppointment.status})
              </div>
            )}
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-title">Compliance Score</div>
              <span className="badge badge-green">92% Overall</span>
            </div>
            <div className="card-body compliance-body">
              <div className="compliance-ring" role="img" aria-label="Overall compliance 92 percent">
                <div className="compliance-ring-inner">
                  <span className="compliance-ring-value">92%</span>
                  <span className="compliance-ring-label">Overall</span>
                </div>
              </div>
              <div className="compliance-list">
                {complianceItems.map((item) => (
                  <div className="compliance-item" key={item.label}>
                    <div className="compliance-row">
                      <span>{item.label}</span>
                      <strong className={`compliance-percent text-${item.tone}`}>{item.value}%</strong>
                    </div>
                    <div className="progress-track" aria-hidden="true">
                      <div className={`progress-fill fill-${item.tone}`} style={{ width: `${item.value}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>

        <section className="layout-50">
          <article className="card">
            <div className="card-header">
              <div className="card-title">Revenue – Last 7 Days</div>
              <span className="badge badge-green">{formatCompactCurrency(totalWeeklyRevenue)} this week</span>
            </div>
            <div className="card-body">
              <div className="chart-bars">
                {weeklyRevenue.map((item) => (
                  <div className="bar-column" key={item.day} title={`${item.day}: ${formatCurrency(item.revenue)}`}>
                    <span className="bar-value">{formatCompactCurrency(item.revenue)}</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ height: `${Math.round((item.revenue / maxDailyRevenue) * 100)}%` }}
                      ></div>
                    </div>
                    <span className="bar-day">{item.day}</span>
                  </div>
                ))}
              </div>
              <div className="revenue-total-row">
                <span>Total Weekly Revenue</span>
                <strong>{formatCurrency(totalWeeklyRevenue)}</strong>
              </div>
            </div>
          </article>

          <article className="card">
            <div className="card-header">
              <div className="card-title">Top Doctors Today</div>
              <span className="badge badge-blue">Revenue Leaders</span>
            </div>
            <div className="card-body mini-list">
              {topDoctors.map((doctor, index) => (
                <div className="mini-list-item" key={doctor.name}>
                  <span className="mini-list-rank" style={{ background: doctor.color }}>{index + 1}</span>
                  <div className="mini-list-info">
                    <strong>{doctor.name}</strong>
                    <span>{doctor.department} · {doctor.patients} patients</span>
                  </div>
                  <strong className="mini-list-revenue">{doctor.revenue}</strong>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">Recent Activities</div>
            <span className="badge badge-grey">Latest updates</span>
          </div>
          <div className="card-body recent-activity-list">
            {recentActivities.map((activity) => (
              <div className="activity-row" key={activity.id}>
                <span className={`activity-dot tone-${activity.tone}`} aria-hidden="true"></span>
                <div className="activity-copy">
                  <span className="activity-main"><strong>{activity.activity}:</strong> {activity.detail}</span>
                </div>
                <span className="activity-time">{activity.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;
