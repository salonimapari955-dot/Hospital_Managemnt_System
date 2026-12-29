function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function todayISO() {
  return formatISODate(new Date());
}

const appointments = [
  {
    id: 'APT-1041',
    patientId: 'P-20481',
    patientName: 'Aarav Patil',
    doctorId: 'D-01',
    doctorName: 'Dr. Neha Kulkarni',
    specialization: 'General Medicine',
    department: 'General Medicine',
    date: todayISO(),
    time: '09:30 AM',
    type: 'OPD',
    status: 'Confirmed',
    reason: 'Fever and persistent cough',
    notes: 'Patient reports symptoms for the last 3 days.',
  },
  {
    id: 'APT-1042',
    patientId: 'P-20482',
    patientName: 'Sunita Deshmukh',
    doctorId: 'D-02',
    doctorName: 'Dr. Rohan Joshi',
    specialization: 'Orthopedics',
    department: 'Orthopedics',
    date: todayISO(),
    time: '10:00 AM',
    type: 'Follow-up',
    status: 'Waiting',
    reason: 'Knee pain follow-up',
    notes: '',
  },
];

function nextAppointmentId() {
  const maxNumber = appointments.reduce((max, appointment) => {
    const numericPart = Number(String(appointment.id).replace(/\D/g, ''));
    return Number.isFinite(numericPart) && numericPart > max ? numericPart : max;
  }, 1040);
  return `APT-${maxNumber + 1}`;
}

export function listAppointments() {
  return appointments;
}

export function getAppointmentById(id) {
  return (
    appointments.find(
      (appointment) => appointment.id.toLowerCase() === String(id).toLowerCase()
    ) || null
  );
}

export function createAppointment(payload = {}) {
  const patientName = String(payload.patientName || '').trim();
  const doctorName = String(payload.doctorName || '').trim();
  const date = String(payload.date || '').trim();
  const time = String(payload.time || '').trim();

  if (!patientName || !doctorName || !date || !time) {
    const error = new Error('patientName, doctorName, date, and time are required.');
    error.status = 400;
    throw error;
  }

  const appointment = {
    id: payload.id ? String(payload.id) : nextAppointmentId(),
    patientId: payload.patientId || '',
    patientName,
    doctorId: payload.doctorId || '',
    doctorName,
    specialization: payload.specialization || '',
    department: payload.department || payload.specialization || '',
    date,
    time,
    type: payload.type || 'OPD',
    status: payload.status || 'Pending',
    reason: payload.reason || '',
    notes: payload.notes || '',
  };

  appointments.push(appointment);
  return appointment;
}
