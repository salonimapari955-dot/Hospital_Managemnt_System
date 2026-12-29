// Emergency / Triage sample data (separate file)
// 6 ER beds total. Wait times are derived from timeIn.

function minutesAgo(min) {
  return new Date(Date.now() - min * 60 * 1000).toISOString();
}

export const ER_BEDS_TOTAL = 6;

export const emergencyCasesSampleData = [
  {
    erNo: 'ER-1001',
    timeIn: minutesAgo(45),
    patient: 'Ramesh Patil',
    patientId: 'PAT-1001',
    age: 58,
    gender: 'Male',
    chiefComplaint: 'Chest pain with sweating and shortness of breath',
    triage: 'Red',
    vitals: { bp: '160/100', pulse: 118, spo2: 91, gcs: 14, rr: 24, temp: 37.2, bloodSugar: 142, painScore: 8 },
    vitalsHistory: [
      { time: minutesAgo(45), bp: '160/100', pulse: 118, spo2: 91, gcs: 14, rr: 24, temp: 37.2 },
      { time: minutesAgo(20), bp: '152/96', pulse: 110, spo2: 93, gcs: 15, rr: 22, temp: 37.1 },
    ],
    doctor: 'Dr. Priya Nair',
    status: 'In Treatment',
    modeOfArrival: 'Ambulance',
  },
  {
    erNo: 'ER-1002',
    timeIn: minutesAgo(35),
    patient: 'Sana Qureshi',
    patientId: 'PAT-2002',
    age: 29,
    gender: 'Female',
    chiefComplaint: 'Arm fracture after a fall from stairs',
    triage: 'Yellow',
    vitals: { bp: '122/78', pulse: 92, spo2: 98, gcs: 15, rr: 18, temp: 36.8, bloodSugar: 104, painScore: 7 },
    vitalsHistory: [
      { time: minutesAgo(35), bp: '122/78', pulse: 92, spo2: 98, gcs: 15, rr: 18, temp: 36.8 },
    ],
    doctor: 'Dr. Rohan Joshi',
    status: 'Waiting',
    modeOfArrival: 'Walk-in',
  },
  {
    erNo: 'ER-1003',
    timeIn: minutesAgo(15),
    patient: 'Aarav Kulkarni',
    patientId: 'PAT-2003',
    age: 6,
    gender: 'Male',
    chiefComplaint: 'High fever with seizure episode at home',
    triage: 'Red',
    vitals: { bp: '100/60', pulse: 140, spo2: 94, gcs: 12, rr: 28, temp: 39.8, bloodSugar: 110, painScore: 5 },
    vitalsHistory: [
      { time: minutesAgo(15), bp: '100/60', pulse: 140, spo2: 94, gcs: 12, rr: 28, temp: 39.8 },
      { time: minutesAgo(5), bp: '102/64', pulse: 132, spo2: 95, gcs: 13, rr: 26, temp: 39.5 },
    ],
    doctor: 'Dr. Meera Iyer',
    status: 'In Treatment',
    modeOfArrival: 'Ambulance',
  },
  {
    erNo: 'ER-1004',
    timeIn: minutesAgo(50),
    patient: 'Neelam Jadhav',
    patientId: 'PAT-2004',
    age: 34,
    gender: 'Female',
    chiefComplaint: 'Forearm cut from kitchen knife, bleeding controlled',
    triage: 'Green',
    vitals: { bp: '118/74', pulse: 78, spo2: 99, gcs: 15, rr: 16, temp: 36.6, bloodSugar: 96, painScore: 3 },
    vitalsHistory: [
      { time: minutesAgo(50), bp: '118/74', pulse: 78, spo2: 99, gcs: 15, rr: 16, temp: 36.6 },
    ],
    doctor: 'Dr. Sameer Phadke',
    status: 'Waiting',
    modeOfArrival: 'Walk-in',
  },
  {
    erNo: 'ER-1005',
    timeIn: minutesAgo(25),
    patient: 'Imran Shaikh',
    patientId: 'PAT-2005',
    age: 42,
    gender: 'Male',
    chiefComplaint: 'Severe abdominal pain with vomiting',
    triage: 'Yellow',
    vitals: { bp: '130/85', pulse: 96, spo2: 97, gcs: 15, rr: 20, temp: 37.6, bloodSugar: 128, painScore: 7 },
    vitalsHistory: [
      { time: minutesAgo(25), bp: '130/85', pulse: 96, spo2: 97, gcs: 15, rr: 20, temp: 37.6 },
    ],
    doctor: 'Dr. Neha Kulkarni',
    status: 'Under Observation',
    modeOfArrival: 'Walk-in',
  },
  {
    erNo: 'ER-1006',
    timeIn: minutesAgo(10),
    patient: 'Kavita More',
    patientId: 'PAT-2006',
    age: 24,
    gender: 'Female',
    chiefComplaint: 'Dog bite on right calf, superficial wound',
    triage: 'Green',
    vitals: { bp: '116/72', pulse: 82, spo2: 99, gcs: 15, rr: 16, temp: 36.7, bloodSugar: 92, painScore: 4 },
    vitalsHistory: [
      { time: minutesAgo(10), bp: '116/72', pulse: 82, spo2: 99, gcs: 15, rr: 16, temp: 36.7 },
    ],
    doctor: 'Unassigned',
    status: 'Registered',
    modeOfArrival: 'Walk-in',
  },
];


