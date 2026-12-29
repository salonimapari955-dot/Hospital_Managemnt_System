const patients = [
  {
    id: 'PAT-1001',
    name: 'Rohan Deshmukh',
    dob: '1988-04-12',
    gender: 'Male',
    phone: '90000 00001',
    guardianName: 'Sanjay Deshmukh',
    address: 'Flat 402, Shivaji Nagar, Pune, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1002',
    name: 'Meera Joshi',
    dob: '1995-09-25',
    gender: 'Female',
    phone: '90000 00002',
    guardianName: 'Prakash Joshi',
    address: '21 Lake View Road, Nashik, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1003',
    name: 'Kabir Shaikh',
    dob: '2018-02-08',
    gender: 'Male',
    phone: '90000 00003',
    guardianName: 'Imran Shaikh',
    address: 'B-12, Green Park, Aurangabad, Maharashtra',
    dead: 'no',
    disabled: 'yes',
  },
];

function nextPatientId() {
  const maxNumber = patients.reduce((max, patient) => {
    const numericPart = Number(String(patient.id).replace(/\D/g, ''));
    return Number.isFinite(numericPart) && numericPart > max ? numericPart : max;
  }, 1000);
  return `PAT-${maxNumber + 1}`;
}

export function listPatients() {
  return patients;
}

export function getPatientById(id) {
  return patients.find((patient) => patient.id.toLowerCase() === String(id).toLowerCase()) || null;
}

export function createPatient(payload = {}) {
  const name = String(payload.name || '').trim();
  const phone = String(payload.phone || '').trim();

  if (!name || !phone) {
    const error = new Error('Patient name and phone are required.');
    error.status = 400;
    throw error;
  }

  const patient = {
    id: payload.id ? String(payload.id) : nextPatientId(),
    name,
    dob: payload.dob || '',
    gender: payload.gender || '',
    phone,
    guardianName: payload.guardianName || '',
    address: payload.address || '',
    dead: payload.dead || 'no',
    disabled: payload.disabled || 'no',
  };

  patients.push(patient);
  return patient;
}
