// Made-up Nursing Station records (nurses, assignments, vitals, medicines,
// notes, handovers). Admitted patients, beds and doctors come from the
// existing IPD data in patientReportsSampleData.js; records here are linked
// by patientId / bed / ward.

import { IPD_BED_GROUPS } from './patientReportsSampleData';

export const ALL_WARDS = 'All Wards';
export const ALL_SHIFTS = 'All';
export const SAMPLE_DATE = '2026-12-29';

const WARD_NURSES = {
  'General Ward - Ground Floor': 'Sr. Nurse Kavita Deshmukh',
  'General Ward - Floor 1': 'Sr. Nurse Anjali Kulkarni',
  'General Ward - Floor 2': 'Sr. Nurse Ritu Sharma',
  'General Ward - Floor 3': 'Sr. Nurse Sneha Patil',
  ICU: 'Sr. Nurse Priya Menon',
};

export const NURSING_WARDS = IPD_BED_GROUPS.map((group) => ({
  name: group.name,
  beds: group.beds,
  nurse: WARD_NURSES[group.name] || 'Unassigned',
}));

export const NURSING_STAFF_MEMBERS = [
  { id: 'NS-1001', name: 'Sr. Nurse Kavita Deshmukh', status: 'Active' },
  { id: 'NS-1002', name: 'Sr. Nurse Anjali Kulkarni', status: 'Active' },
  { id: 'NS-1003', name: 'Sr. Nurse Ritu Sharma', status: 'Active' },
  { id: 'NS-1004', name: 'Sr. Nurse Sneha Patil', status: 'Active' },
  { id: 'NS-1005', name: 'Sr. Nurse Priya Menon', status: 'Active' },
  { id: 'NS-1006', name: 'Nurse Snehal Jadhav', status: 'Active' },
  { id: 'NS-1007', name: 'Nurse Deepak More', status: 'Active' },
  { id: 'NS-1008', name: 'Nurse Farah Khan', status: 'Active' },
];

export const NURSING_STAFF = NURSING_STAFF_MEMBERS.map((member) => member.name);

export function getStaffId(name) {
  return NURSING_STAFF_MEMBERS.find((member) => member.name === name)?.id || '—';
}

export const NURSING_SHIFTS = ['Morning', 'Evening', 'Night'];
export const MEDICATION_ROUTES = ['Oral', 'IV', 'IM', 'SC', 'Inhalation', 'Topical'];

export function todayISO() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateOf(value) {
  return String(value || '').slice(0, 10);
}

export function getShiftForTime(time) {
  const hour = Number(String(time || '').slice(0, 2));
  if (!Number.isFinite(hour)) return '';
  if (hour >= 6 && hour < 14) return 'Morning';
  if (hour >= 14 && hour < 22) return 'Evening';
  return 'Night';
}

export function getShiftForDateTime(value) {
  return getShiftForTime(String(value || '').slice(11, 16));
}

export function matchesDateShift(date, shift, dateFilter, shiftFilter) {
  if (dateFilter && date !== dateFilter) return false;
  if (shiftFilter !== ALL_SHIFTS && shift !== shiftFilter) return false;
  return true;
}

// Due doses scheduled before this cutoff on the selected date count as overdue.
export function getOverdueCutoff(dateFilter) {
  return `${dateFilter || SAMPLE_DATE}T11:00`;
}

export function getWardForBed(bed) {
  const group = NURSING_WARDS.find((ward) => ward.beds.includes(bed));
  return group ? group.name : '';
}

export function isCriticalVitals(vitals) {
  if (!vitals) return false;
  const systolic = Number(String(vitals.bp || '').split('/')[0]);
  const pulse = Number(vitals.pulse);
  const spo2 = Number(vitals.spo2);
  return (
    (Number.isFinite(systolic) && (systolic < 90 || systolic > 180))
    || (Number.isFinite(pulse) && (pulse < 50 || pulse > 120))
    || (Number.isFinite(spo2) && spo2 < 92)
  );
}

export function latestVitals(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return null;
  return entries[entries.length - 1];
}

export function formatVitalsPair(vitals) {
  if (!vitals) return '— / — / —';
  return `${vitals.bp || '—'} / ${vitals.pulse || '—'} / ${vitals.spo2 ? `${vitals.spo2}%` : '—'}`;
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const nursingAssignmentsSampleData = [
  { id: 'AS-5001', nurse: 'Sr. Nurse Kavita Deshmukh', staffId: 'NS-1001', ward: 'General Ward - Ground Floor', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5002', nurse: 'Sr. Nurse Anjali Kulkarni', staffId: 'NS-1002', ward: 'General Ward - Floor 1', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5003', nurse: 'Sr. Nurse Ritu Sharma', staffId: 'NS-1003', ward: 'General Ward - Floor 2', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5004', nurse: 'Sr. Nurse Sneha Patil', staffId: 'NS-1004', ward: 'General Ward - Floor 3', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5005', nurse: 'Sr. Nurse Priya Menon', staffId: 'NS-1005', ward: 'ICU', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5006', nurse: 'Nurse Snehal Jadhav', staffId: 'NS-1006', ward: 'General Ward - Floor 1', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:05:00', createdBy: 'Super Admin' },
  { id: 'AS-5007', nurse: 'Nurse Deepak More', staffId: 'NS-1007', ward: 'ICU', shift: 'Morning', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:05:00', createdBy: 'Super Admin' },
  { id: 'AS-5008', nurse: 'Nurse Farah Khan', staffId: 'NS-1008', ward: 'ICU', shift: 'Evening', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:10:00', createdBy: 'Super Admin' },
  { id: 'AS-5009', nurse: 'Nurse Snehal Jadhav', staffId: 'NS-1006', ward: 'General Ward - Floor 1', shift: 'Evening', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:10:00', createdBy: 'Super Admin' },
  { id: 'AS-5010', nurse: 'Sr. Nurse Ritu Sharma', staffId: 'NS-1003', ward: 'General Ward - Floor 2', shift: 'Evening', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:10:00', createdBy: 'Super Admin' },
  { id: 'AS-5011', nurse: 'Nurse Farah Khan', staffId: 'NS-1008', ward: 'ICU', shift: 'Night', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:15:00', createdBy: 'Super Admin' },
  { id: 'AS-5012', nurse: 'Nurse Deepak More', staffId: 'NS-1007', ward: 'General Ward - Floor 1', shift: 'Night', date: '2026-12-29', status: 'On Duty', createdAt: '2026-12-29T06:15:00', createdBy: 'Super Admin' },
  { id: 'AS-5013', nurse: 'Sr. Nurse Priya Menon', staffId: 'NS-1005', ward: 'ICU', shift: 'Evening', date: '2026-12-28', status: 'On Duty', createdAt: '2026-12-28T06:00:00', createdBy: 'Super Admin' },
  { id: 'AS-5014', nurse: 'Sr. Nurse Anjali Kulkarni', staffId: 'NS-1002', ward: 'General Ward - Floor 1', shift: 'Evening', date: '2026-12-28', status: 'On Duty', createdAt: '2026-12-28T06:00:00', createdBy: 'Super Admin' },
];

export const nursingVitalsSampleData = {
  'PAT-1001': [
    { id: 'V-1001-1', bp: '138/86', pulse: '82', spo2: '97', recordedAt: '2026-12-28T08:15:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
    { id: 'V-1001-2', bp: '134/84', pulse: '78', spo2: '98', recordedAt: '2026-12-29T08:10:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1002': [
    { id: 'V-1002-1', bp: '118/76', pulse: '88', spo2: '98', recordedAt: '2026-12-29T08:20:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1003': [
    { id: 'V-1003-1', bp: '116/74', pulse: '94', spo2: '95', recordedAt: '2026-12-28T20:00:00', recordedBy: 'Nurse Snehal Jadhav' },
    { id: 'V-1003-2', bp: '120/78', pulse: '96', spo2: '94', recordedAt: '2026-12-29T08:25:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1004': [
    { id: 'V-1004-1', bp: '188/104', pulse: '108', spo2: '91', recordedAt: '2026-12-28T22:10:00', recordedBy: 'Sr. Nurse Priya Menon' },
    { id: 'V-1004-2', bp: '186/102', pulse: '112', spo2: '90', recordedAt: '2026-12-29T08:05:00', recordedBy: 'Sr. Nurse Priya Menon' },
  ],
  'PAT-1006': [
    { id: 'V-1006-1', bp: '124/80', pulse: '84', spo2: '98', recordedAt: '2026-12-29T08:30:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1007': [
    { id: 'V-1007-1', bp: '172/102', pulse: '92', spo2: '96', recordedAt: '2026-12-28T20:30:00', recordedBy: 'Nurse Deepak More' },
    { id: 'V-1007-2', bp: '176/104', pulse: '96', spo2: '96', recordedAt: '2026-12-29T08:35:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1008': [
    { id: 'V-1008-1', bp: '146/92', pulse: '90', spo2: '97', recordedAt: '2026-12-29T08:40:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1009': [
    { id: 'V-1009-1', bp: '122/78', pulse: '98', spo2: '93', recordedAt: '2026-12-29T08:45:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1010': [
    { id: 'V-1010-1', bp: '132/82', pulse: '124', spo2: '94', recordedAt: '2026-12-28T22:40:00', recordedBy: 'Sr. Nurse Priya Menon' },
    { id: 'V-1010-2', bp: '136/84', pulse: '126', spo2: '91', recordedAt: '2026-12-29T08:00:00', recordedBy: 'Sr. Nurse Priya Menon' },
  ],
  'PAT-1011': [
    { id: 'V-1011-1', bp: '118/74', pulse: '74', spo2: '99', recordedAt: '2026-12-29T08:50:00', recordedBy: 'Sr. Nurse Anjali Kulkarni' },
  ],
  'PAT-1012': [
    { id: 'V-1012-1', bp: '120/76', pulse: '80', spo2: '98', recordedAt: '2026-12-29T08:55:00', recordedBy: 'Sr. Nurse Ritu Sharma' },
  ],
  'PAT-1013': [
    { id: 'V-1013-1', bp: '128/82', pulse: '104', spo2: '89', recordedAt: '2026-12-28T22:55:00', recordedBy: 'Sr. Nurse Priya Menon' },
    { id: 'V-1013-2', bp: '130/84', pulse: '106', spo2: '88', recordedAt: '2026-12-29T08:12:00', recordedBy: 'Sr. Nurse Priya Menon' },
  ],
};

export const nursingMedicinesSampleData = [
  { id: 'MED-2001', date: '2026-12-29', time: '08:00', patientId: 'PAT-1001', bed: 'B-101', medicine: 'Metformin 500mg', dose: '1 tablet', route: 'Oral', status: 'Given', givenBy: 'Sr. Nurse Anjali Kulkarni', givenAt: '2026-12-29T08:05:00', reason: '' },
  { id: 'MED-2002', date: '2026-12-29', time: '09:00', patientId: 'PAT-1001', bed: 'B-101', medicine: 'Insulin Glargine', dose: '12 units', route: 'SC', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2003', date: '2026-12-29', time: '09:00', patientId: 'PAT-1002', bed: 'B-102', medicine: 'Ferrous Sulphate 200mg', dose: '1 tablet', route: 'Oral', status: 'Given', givenBy: 'Sr. Nurse Anjali Kulkarni', givenAt: '2026-12-29T09:04:00', reason: '' },
  { id: 'MED-2004', date: '2026-12-29', time: '09:30', patientId: 'PAT-1003', bed: 'B-105', medicine: 'Salbutamol Inhaler', dose: '2 puffs', route: 'Inhalation', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2005', date: '2026-12-29', time: '08:00', patientId: 'PAT-1004', bed: 'ICU-01', medicine: 'Amlodipine 5mg', dose: '1 tablet', route: 'Oral', status: 'Given', givenBy: 'Sr. Nurse Priya Menon', givenAt: '2026-12-29T08:10:00', reason: '' },
  { id: 'MED-2006', date: '2026-12-29', time: '09:00', patientId: 'PAT-1004', bed: 'ICU-01', medicine: 'Furosemide 20mg', dose: '1 ampoule', route: 'IV', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2007', date: '2026-12-29', time: '09:15', patientId: 'PAT-1006', bed: 'B-108', medicine: 'Amoxicillin 500mg', dose: '1 capsule', route: 'Oral', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2008', date: '2026-12-29', time: '08:30', patientId: 'PAT-1007', bed: 'B-110', medicine: 'Telmisartan 40mg', dose: '1 tablet', route: 'Oral', status: 'Missed', givenBy: 'Sr. Nurse Anjali Kulkarni', givenAt: '2026-12-29T08:45:00', reason: 'Patient fasting for investigation' },
  { id: 'MED-2009', date: '2026-12-29', time: '09:30', patientId: 'PAT-1007', bed: 'B-110', medicine: 'Hydrochlorothiazide 25mg', dose: '1 tablet', route: 'Oral', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2010', date: '2026-12-29', time: '09:00', patientId: 'PAT-1008', bed: 'B-112', medicine: 'Methyldopa 250mg', dose: '1 tablet', route: 'Oral', status: 'Given', givenBy: 'Sr. Nurse Anjali Kulkarni', givenAt: '2026-12-29T09:06:00', reason: '' },
  { id: 'MED-2011', date: '2026-12-29', time: '10:00', patientId: 'PAT-1009', bed: 'B-115', medicine: 'Azithromycin 250mg', dose: '1 tablet', route: 'Oral', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2012', date: '2026-12-29', time: '08:00', patientId: 'PAT-1010', bed: 'ICU-02', medicine: 'Atorvastatin 20mg', dose: '1 tablet', route: 'Oral', status: 'Given', givenBy: 'Sr. Nurse Priya Menon', givenAt: '2026-12-29T08:14:00', reason: '' },
  { id: 'MED-2013', date: '2026-12-29', time: '09:00', patientId: 'PAT-1010', bed: 'ICU-02', medicine: 'Heparin 5000 IU', dose: '0.5 ml', route: 'SC', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2014', date: '2026-12-29', time: '09:30', patientId: 'PAT-1011', bed: 'B-120', medicine: 'Levothyroxine 50mcg', dose: '1 tablet', route: 'Oral', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2015', date: '2026-12-29', time: '10:00', patientId: 'PAT-1012', bed: 'B-210', medicine: 'Paracetamol 650mg', dose: '1 tablet', route: 'Oral', status: 'Missed', givenBy: 'Sr. Nurse Ritu Sharma', givenAt: '2026-12-29T10:08:00', reason: 'Patient advised nil per mouth before review' },
  { id: 'MED-2016', date: '2026-12-29', time: '08:15', patientId: 'PAT-1013', bed: 'ICU-03', medicine: 'Oxygen Therapy', dose: '2 L/min', route: 'Inhalation', status: 'Given', givenBy: 'Sr. Nurse Priya Menon', givenAt: '2026-12-29T08:18:00', reason: '' },
  { id: 'MED-2017', date: '2026-12-29', time: '09:00', patientId: 'PAT-1013', bed: 'ICU-03', medicine: 'Budesonide Nebulisation', dose: '1 nebule', route: 'Inhalation', status: 'Due', givenBy: '', givenAt: '', reason: '' },
  { id: 'MED-2018', date: '2026-12-29', time: '10:30', patientId: 'PAT-1003', bed: 'B-105', medicine: 'Montelukast 5mg', dose: '1 tablet', route: 'Oral', status: 'Due', givenBy: '', givenAt: '', reason: '' },
];

export const nursingNotesSampleData = [
  { id: 'NOTE-3001', dateTime: '2026-12-29T08:05:00', patientId: 'PAT-1004', bed: 'ICU-01', note: 'BP 186/102, SpO2 90% on room air. Doctor informed; oxygen started and close monitoring continued.', nurse: 'Sr. Nurse Priya Menon' },
  { id: 'NOTE-3002', dateTime: '2026-12-29T08:12:00', patientId: 'PAT-1013', bed: 'ICU-03', note: 'Increased work of breathing, SpO2 88%. Nebulisation due at 09:00; consultant notified.', nurse: 'Sr. Nurse Priya Menon' },
  { id: 'NOTE-3003', dateTime: '2026-12-29T08:20:00', patientId: 'PAT-1007', bed: 'B-110', note: 'Patient fasting for morning investigation; antihypertensive dose withheld and documented.', nurse: 'Sr. Nurse Anjali Kulkarni' },
  { id: 'NOTE-3004', dateTime: '2026-12-29T08:28:00', patientId: 'PAT-1001', bed: 'B-101', note: 'Blood glucose checked before breakfast; patient comfortable, ambulating with assistance.', nurse: 'Sr. Nurse Anjali Kulkarni' },
  { id: 'NOTE-3005', dateTime: '2026-12-29T08:35:00', patientId: 'PAT-1002', bed: 'B-102', note: 'Antenatal monitoring completed, fetal heart rate stable, no complaints reported.', nurse: 'Sr. Nurse Anjali Kulkarni' },
  { id: 'NOTE-3006', dateTime: '2026-12-29T08:42:00', patientId: 'PAT-1003', bed: 'B-105', note: 'Mild wheeze on auscultation; inhaler due at 09:30, spacer technique reinforced.', nurse: 'Sr. Nurse Anjali Kulkarni' },
  { id: 'NOTE-3007', dateTime: '2026-12-29T09:00:00', patientId: 'PAT-1010', bed: 'ICU-02', note: 'Pulse 126/min at 08:00 review; ECG monitored, consultant reviewed and plan confirmed.', nurse: 'Sr. Nurse Priya Menon' },
  { id: 'NOTE-3008', dateTime: '2026-12-29T09:20:00', patientId: 'PAT-1012', bed: 'B-210', note: 'Ankle sprain stable, ice pack applied; analgesic held pending doctor review.', nurse: 'Sr. Nurse Ritu Sharma' },
  { id: 'NOTE-3009', dateTime: '2026-12-29T09:40:00', patientId: 'PAT-1008', bed: 'B-112', note: 'Blood pressure monitored after methyldopa; patient resting, no headache.', nurse: 'Sr. Nurse Anjali Kulkarni' },
  { id: 'NOTE-3010', dateTime: '2026-12-28T22:30:00', patientId: 'PAT-1006', bed: 'B-108', note: 'Post-operative dressing clean and dry; pain score 2/10.', nurse: 'Nurse Farah Khan' },
];

export const nursingHandoversSampleData = [
  { id: 'HO-4001', dateTime: '2026-12-29T07:55:00', shift: 'Morning', ward: 'ICU', from: 'Nurse Farah Khan', to: 'Sr. Nurse Priya Menon', summary: '3 occupied beds. ICU-01 BP 186/102 and SpO2 90%, ICU-03 SpO2 88%, ICU-02 pulse 126. IV medicines and oxygen therapy in progress.', status: 'Pending' },
  { id: 'HO-4002', dateTime: '2026-12-29T07:50:00', shift: 'Morning', ward: 'General Ward - Floor 1', from: 'Nurse Deepak More', to: 'Sr. Nurse Anjali Kulkarni', summary: '8 occupied beds. Two antenatal patients stable; several morning medicines due, one dose withheld for fasting.', status: 'Pending' },
  { id: 'HO-4003', dateTime: '2026-12-29T07:45:00', shift: 'Morning', ward: 'General Ward - Floor 2', from: 'Nurse Farah Khan', to: 'Sr. Nurse Ritu Sharma', summary: '1 occupied bed (B-210). Ankle sprain stable, analgesic held pending review.', status: 'Accepted' },
  { id: 'HO-4004', dateTime: '2026-12-28T19:45:00', shift: 'Evening', ward: 'ICU', from: 'Sr. Nurse Priya Menon', to: 'Nurse Farah Khan', summary: 'Evening vitals charted for all ICU patients; continuous monitoring advised overnight.', status: 'Accepted' },
  { id: 'HO-4005', dateTime: '2026-12-28T19:40:00', shift: 'Evening', ward: 'General Ward - Floor 1', from: 'Sr. Nurse Anjali Kulkarni', to: 'Nurse Deepak More', summary: 'Routine evening rounds completed; bedside coverage arranged for B-105 respiratory review.', status: 'Accepted' },
  { id: 'HO-4006', dateTime: '2026-12-29T08:10:00', shift: 'Morning', ward: 'General Ward - Ground Floor', from: 'Nurse Snehal Jadhav', to: 'Sr. Nurse Kavita Deshmukh', summary: 'No occupied beds on this floor; emergency bay equipment checked and ready.', status: 'Pending' },
  { id: 'HO-4007', dateTime: '2026-12-28T19:35:00', shift: 'Evening', ward: 'General Ward - Floor 3', from: 'Sr. Nurse Sneha Patil', to: 'Nurse Snehal Jadhav', summary: 'No occupied beds; linen and crash cart checklist completed.', status: 'Accepted' },
  { id: 'HO-4008', dateTime: '2026-12-29T14:05:00', shift: 'Evening', ward: 'ICU', from: 'Sr. Nurse Priya Menon', to: 'Nurse Farah Khan', summary: 'ICU-01 BP 186/102 and SpO2 90%, ICU-03 SpO2 88%. Continue oxygen therapy and hourly observations.', status: 'Pending' },
  { id: 'HO-4009', dateTime: '2026-12-29T21:50:00', shift: 'Night', ward: 'General Ward - Floor 1', from: 'Nurse Snehal Jadhav', to: 'Nurse Deepak More', summary: '8 occupied beds. Two antenatal patients stable; night vitals and remaining due medicines to be reviewed.', status: 'Pending' },
];
