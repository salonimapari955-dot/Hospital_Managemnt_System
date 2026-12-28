// Made-up visit reports and extra patient details, linked by patient id.
// Module combinations vary by patient: OPD-only, all five modules, and one with none.

export const REPORT_MODULES = [
  {
    key: 'OPD',
    label: 'OPD',
    columns: ['OPD No', 'Case ID', 'Date', 'Checkup ID', 'Doctor', 'Symptoms', 'Findings'],
    fields: ['opdNo', 'caseId', 'date', 'checkupId', 'doctor', 'symptoms', 'findings'],
  },
  {
    key: 'IPD',
    label: 'IPD',
    columns: ['IPD No', 'Case ID', 'Admission Date', 'Discharge Date', 'Doctor', 'Bed', 'Diagnosis'],
    fields: ['ipdNo', 'caseId', 'admissionDate', 'dischargeDate', 'doctor', 'bed', 'diagnosis'],
  },
  {
    key: 'Radiology',
    label: 'Radiology',
    columns: ['Bill No', 'Date', 'Test', 'Doctor', 'Status', 'Result'],
    fields: ['billNo', 'date', 'test', 'doctor', 'status', 'result'],
  },
  {
    key: 'Laboratory',
    label: 'Laboratory',
    columns: ['Bill No', 'Date', 'Test', 'Sample', 'Doctor', 'Status', 'Result'],
    fields: ['billNo', 'date', 'test', 'sample', 'doctor', 'status', 'result'],
  },
  {
    key: 'Pharmacy',
    label: 'Pharmacy',
    columns: ['Bill No', 'Date', 'Medicines', 'Quantity', 'Amount (₹)'],
    fields: ['billNo', 'date', 'medicines', 'quantity', 'amount'],
  },
];

// Extra info card fields; empty strings are displayed as "-" in Patient Details.
export const patientExtraInfoSampleData = {
  'PAT-1001': { bloodGroup: 'O+', maritalStatus: 'Married', email: 'rohan.deshmukh@example.invalid', allergies: 'None', remarks: 'Routine review advised', tpa: 'Star Health', tpaId: 'TPA-77301', tpaValidity: '2027-06-30', nationalId: 'ABCPD1234E' },
  'PAT-1002': { bloodGroup: 'A+', maritalStatus: 'Single', email: 'meera.joshi@example.invalid', allergies: 'Penicillin', remarks: '', tpa: '', tpaId: '', tpaValidity: '', nationalId: 'ABCPD2234F' },
  'PAT-1003': { bloodGroup: 'B+', maritalStatus: 'Single', email: '', allergies: 'None', remarks: 'Disabled patient — guardian accompanies', tpa: 'ICICI Lombard', tpaId: 'TPA-77402', tpaValidity: '2027-03-15', nationalId: '' },
  'PAT-1004': { bloodGroup: 'AB+', maritalStatus: 'Married', email: 'sunita.kulkarni@example.invalid', allergies: 'Sulfa drugs', remarks: 'Post-operative follow-up', tpa: 'HDFC ERGO', tpaId: 'TPA-77503', tpaValidity: '2027-11-20', nationalId: 'ABCPD4434H' },
  'PAT-1005': { bloodGroup: 'O-', maritalStatus: 'Married', email: '', allergies: '', remarks: 'Deceased — record retained for audit', tpa: '', tpaId: '', tpaValidity: '', nationalId: 'ABCPD5534J' },
  'PAT-1006': { bloodGroup: 'A-', maritalStatus: 'Single', email: 'ananya.iyer@example.invalid', allergies: 'None', remarks: '', tpa: '', tpaId: '', tpaValidity: '', nationalId: 'ABCPD6634K' },
  'PAT-1007': { bloodGroup: 'B-', maritalStatus: 'Married', email: 'sanket.more@example.invalid', allergies: 'Dust', remarks: 'Regular BP monitoring', tpa: 'Niva Bupa', tpaId: 'TPA-77604', tpaValidity: '2027-08-09', nationalId: 'ABCPD7734L' },
  'PAT-1008': { bloodGroup: 'O+', maritalStatus: 'Single', email: '', allergies: 'None', remarks: '', tpa: '', tpaId: '', tpaValidity: '', nationalId: '' },
  'PAT-1009': { bloodGroup: 'AB-', maritalStatus: 'Single', email: '', allergies: 'Latex', remarks: 'Disabled patient — accessibility support', tpa: 'Care Health', tpaId: 'TPA-77705', tpaValidity: '2027-01-25', nationalId: 'ABCPD9934N' },
  'PAT-1010': { bloodGroup: 'A+', maritalStatus: 'Married', email: 'mahesh.pawar@example.invalid', allergies: 'None', remarks: 'Long-term cardiac care', tpa: 'Star Health', tpaId: 'TPA-77806', tpaValidity: '2028-02-14', nationalId: 'ABCPD1034P' },
  'PAT-1011': { bloodGroup: 'B+', maritalStatus: 'Single', email: 'neha.kulkarni@example.invalid', allergies: 'None', remarks: '', tpa: '', tpaId: '', tpaValidity: '', nationalId: 'ABCPD1134Q' },
  'PAT-1012': { bloodGroup: 'O+', maritalStatus: 'Single', email: '', allergies: 'Peanuts', remarks: '', tpa: 'ICICI Lombard', tpaId: 'TPA-77907', tpaValidity: '2027-05-03', nationalId: '' },
  'PAT-1013': { bloodGroup: 'A+', maritalStatus: 'Widowed', email: '', allergies: 'Aspirin', remarks: 'Daily medication', tpa: '', tpaId: '', tpaValidity: '', nationalId: 'ABCPD1334S' },
  'PAT-1014': { bloodGroup: 'AB+', maritalStatus: 'Married', email: 'nikhil.chavan@example.invalid', allergies: 'None', remarks: 'Insurance pre-authorisation done', tpa: 'HDFC ERGO', tpaId: 'TPA-78008', tpaValidity: '2027-12-12', nationalId: 'ABCPD1434T' },
  'PAT-1015': { bloodGroup: '', maritalStatus: 'Single', email: '', allergies: '', remarks: 'Newly registered — no visits yet', tpa: '', tpaId: '', tpaValidity: '', nationalId: '' },
};

export const patientReportsSampleData = {
  // OPD only
  'PAT-1001': {
    OPD: [
      { opdNo: 'OPD-2041', caseId: 'CASE-881', date: '2026-11-12', checkupId: 'CHK-4012', doctor: 'Dr. Neha Kulkarni', symptoms: 'Fever, dry cough', findings: 'Viral upper respiratory infection' },
      { opdNo: 'OPD-2188', caseId: 'CASE-902', date: '2026-12-20', checkupId: 'CHK-4189', doctor: 'Dr. Neha Kulkarni', symptoms: 'Follow-up', findings: 'Recovered, no medication required' },
    ],
  },
  'PAT-1002': {
    OPD: [
      { opdNo: 'OPD-2055', caseId: 'CASE-884', date: '2026-10-08', checkupId: 'CHK-4055', doctor: 'Dr. Rohan Joshi', symptoms: 'Knee pain', findings: 'Mild ligament strain' },
    ],
    Laboratory: [
      { billNo: 'LAB-9021', date: '2026-10-08', test: 'CBC', sample: 'Blood', doctor: 'Dr. Rohan Joshi', status: 'Completed', result: 'Within normal limits' },
      { billNo: 'LAB-9044', date: '2026-10-08', test: 'Vitamin D', sample: 'Blood', doctor: 'Dr. Rohan Joshi', status: 'Completed', result: 'Deficient — supplement advised' },
    ],
  },
  'PAT-1003': {
    OPD: [
      { opdNo: 'OPD-2110', caseId: 'CASE-901', date: '2026-12-05', checkupId: 'CHK-4110', doctor: 'Dr. Meera Iyer', symptoms: 'Wheezing', findings: 'Mild asthma, inhaler prescribed' },
    ],
    Pharmacy: [
      { billNo: 'PHR-3310', date: '2026-12-05', medicines: 'Salbutamol Inhaler, Montelukast 5mg', quantity: 2, amount: 860 },
    ],
  },
  // All five modules
  'PAT-1004': {
    OPD: [
      { opdNo: 'OPD-1988', caseId: 'CASE-812', date: '2026-09-14', checkupId: 'CHK-3988', doctor: 'Dr. Priya Nair', symptoms: 'Chest discomfort', findings: 'Referred for cardiac evaluation' },
    ],
    IPD: [
      { ipdNo: 'IPD-5402', caseId: 'CASE-812', admissionDate: '2026-09-16', dischargeDate: '2026-09-22', doctor: 'Dr. Priya Nair', bed: 'B-204', diagnosis: 'Angina pectoris' },
    ],
    Radiology: [
      { billNo: 'RAD-4412', date: '2026-09-16', test: 'Chest X-Ray', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'Normal cardiac silhouette' },
      { billNo: 'RAD-4430', date: '2026-09-17', test: '2D Echocardiography', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'Mild LV hypertrophy' },
    ],
    Laboratory: [
      { billNo: 'LAB-8761', date: '2026-09-16', test: 'Lipid Profile', sample: 'Blood', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'LDL slightly elevated' },
      { billNo: 'LAB-8775', date: '2026-09-17', test: 'Troponin I', sample: 'Blood', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'Negative' },
    ],
    Pharmacy: [
      { billNo: 'PHR-2911', date: '2026-09-22', medicines: 'Atorvastatin 20mg, Aspirin 75mg', quantity: 30, amount: 1240 },
    ],
  },
  'PAT-1005': {
    OPD: [
      { opdNo: 'OPD-1870', caseId: 'CASE-770', date: '2026-07-03', checkupId: 'CHK-3870', doctor: 'Dr. Anil Pawar', symptoms: 'Headache, dizziness', findings: 'Referred for CT scan' },
    ],
    IPD: [
      { ipdNo: 'IPD-5210', caseId: 'CASE-770', admissionDate: '2026-07-04', dischargeDate: '2026-07-11', doctor: 'Dr. Anil Pawar', bed: 'ICU-03', diagnosis: 'Intracerebral haemorrhage' },
    ],
  },
  'PAT-1006': {
    OPD: [
      { opdNo: 'OPD-2145', caseId: 'CASE-895', date: '2026-11-28', checkupId: 'CHK-4145', doctor: 'Dr. Sameer Phadke', symptoms: 'Dental pain', findings: 'Molar caries, referred for imaging' },
    ],
    Radiology: [
      { billNo: 'RAD-4501', date: '2026-11-28', test: 'Dental OPG', doctor: 'Dr. Sameer Phadke', status: 'Completed', result: 'Lower left molar caries' },
    ],
  },
  'PAT-1007': {
    OPD: [
      { opdNo: 'OPD-2012', caseId: 'CASE-864', date: '2026-10-19', checkupId: 'CHK-4012', doctor: 'Dr. Neha Kulkarni', symptoms: 'Fatigue', findings: 'Hypertension, BP 150/95' },
    ],
    IPD: [
      { ipdNo: 'IPD-5348', caseId: 'CASE-864', admissionDate: '2026-10-21', dischargeDate: '2026-10-24', doctor: 'Dr. Neha Kulkarni', bed: 'B-118', diagnosis: 'Uncontrolled hypertension' },
    ],
    Laboratory: [
      { billNo: 'LAB-9102', date: '2026-10-21', test: 'Kidney Function Test', sample: 'Blood', doctor: 'Dr. Neha Kulkarni', status: 'Completed', result: 'Creatinine 1.2 mg/dL' },
    ],
  },
  // OPD only
  'PAT-1008': {
    OPD: [
      { opdNo: 'OPD-2195', caseId: 'CASE-910', date: '2026-12-22', checkupId: 'CHK-4195', doctor: 'Dr. Priya Nair', symptoms: 'Palpitations', findings: 'Benign ectopics, reassured' },
    ],
  },
  'PAT-1009': {
    OPD: [
      { opdNo: 'OPD-2132', caseId: 'CASE-906', date: '2026-12-09', checkupId: 'CHK-4132', doctor: 'Dr. Meera Iyer', symptoms: 'Recurrent fever', findings: 'Mild respiratory infection' },
    ],
    Pharmacy: [
      { billNo: 'PHR-3340', date: '2026-12-09', medicines: 'Amoxicillin 250mg, Paracetamol 500mg', quantity: 12, amount: 420 },
    ],
  },
  // All five modules
  'PAT-1010': {
    OPD: [
      { opdNo: 'OPD-1902', caseId: 'CASE-798', date: '2026-08-11', checkupId: 'CHK-3902', doctor: 'Dr. Priya Nair', symptoms: 'Breathlessness on exertion', findings: 'Suspected coronary artery disease' },
    ],
    IPD: [
      { ipdNo: 'IPD-5188', caseId: 'CASE-798', admissionDate: '2026-08-13', dischargeDate: '2026-08-20', doctor: 'Dr. Priya Nair', bed: 'B-301', diagnosis: 'Coronary artery disease' },
    ],
    Radiology: [
      { billNo: 'RAD-4320', date: '2026-08-13', test: 'Coronary Angiography', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'Single-vessel blockage' },
    ],
    Laboratory: [
      { billNo: 'LAB-8510', date: '2026-08-13', test: 'HbA1c', sample: 'Blood', doctor: 'Dr. Priya Nair', status: 'Completed', result: '6.4%' },
      { billNo: 'LAB-8524', date: '2026-08-14', test: 'Lipid Profile', sample: 'Blood', doctor: 'Dr. Priya Nair', status: 'Completed', result: 'Elevated LDL' },
    ],
    Pharmacy: [
      { billNo: 'PHR-2805', date: '2026-08-20', medicines: 'Clopidogrel 75mg, Metoprolol 25mg', quantity: 30, amount: 1680 },
    ],
  },
  // Laboratory + Pharmacy (no OPD)
  'PAT-1011': {
    Laboratory: [
      { billNo: 'LAB-9210', date: '2026-12-01', test: 'Thyroid Profile', sample: 'Blood', doctor: 'Dr. Sameer Phadke', status: 'Completed', result: 'TSH mildly elevated' },
    ],
    Pharmacy: [
      { billNo: 'PHR-3388', date: '2026-12-02', medicines: 'Levothyroxine 50mcg', quantity: 30, amount: 310 },
    ],
  },
  'PAT-1012': {
    OPD: [
      { opdNo: 'OPD-2160', caseId: 'CASE-899', date: '2026-11-18', checkupId: 'CHK-4160', doctor: 'Dr. Rohan Joshi', symptoms: 'Ankle injury', findings: 'Grade 1 sprain' },
    ],
    Radiology: [
      { billNo: 'RAD-4480', date: '2026-11-18', test: 'Ankle X-Ray', doctor: 'Dr. Rohan Joshi', status: 'Completed', result: 'No fracture detected' },
    ],
    Pharmacy: [
      { billNo: 'PHR-3325', date: '2026-11-18', medicines: 'Ibuprofen 400mg, Diclofenac Gel', quantity: 10, amount: 540 },
    ],
  },
  'PAT-1013': {
    IPD: [
      { ipdNo: 'IPD-5395', caseId: 'CASE-925', admissionDate: '2026-12-02', dischargeDate: '2026-12-07', doctor: 'Dr. Anil Pawar', bed: 'B-042', diagnosis: 'Chronic bronchitis exacerbation' },
    ],
    Laboratory: [
      { billNo: 'LAB-9245', date: '2026-12-02', test: 'Sputum Culture', sample: 'Sputum', doctor: 'Dr. Anil Pawar', status: 'Completed', result: 'No growth after 48 hours' },
    ],
  },
  'PAT-1014': {
    OPD: [
      { opdNo: 'OPD-2174', caseId: 'CASE-908', date: '2026-12-14', checkupId: 'CHK-4174', doctor: 'Dr. Rohan Joshi', symptoms: 'Lower back pain', findings: 'Lumbar strain' },
    ],
    IPD: [
      { ipdNo: 'IPD-5422', caseId: 'CASE-908', admissionDate: '2026-12-16', dischargeDate: '2026-12-18', doctor: 'Dr. Rohan Joshi', bed: 'B-210', diagnosis: 'Acute lumbar disc prolapse' },
    ],
    Radiology: [
      { billNo: 'RAD-4550', date: '2026-12-16', test: 'Lumbar Spine MRI', doctor: 'Dr. Rohan Joshi', status: 'Completed', result: 'L4-L5 disc bulge' },
    ],
    Laboratory: [
      { billNo: 'LAB-9301', date: '2026-12-16', test: 'CBC', sample: 'Blood', doctor: 'Dr. Rohan Joshi', status: 'Completed', result: 'Normal' },
    ],
  },
  // No records at all
  'PAT-1015': {},
};
