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

// ---------------------------------------------------------------------------
// IPD admissions sample data for the IPD / Bed Mgmt page.
// Includes the existing IPD report records above plus made-up current and
// discharged admissions, all linked by patientId to patientsSampleData.
// A bed is occupied only while its admission has an empty dischargeDate.
// ---------------------------------------------------------------------------

export const IPD_BEDS = [
  'B-042', 'B-101', 'B-102', 'B-105', 'B-108', 'B-110', 'B-112', 'B-115',
  'B-118', 'B-120', 'B-122', 'B-204', 'B-210', 'B-215', 'B-220', 'B-225',
  'B-301', 'B-305', 'B-310', 'B-312', 'ICU-01', 'ICU-02', 'ICU-03', 'ICU-05',
  'ICU-06', 'ICU-08',
];

export const IPD_CONSULTANT_DOCTORS = [
  'Dr. Neha Kulkarni',
  'Dr. Rohan Joshi',
  'Dr. Priya Nair',
  'Dr. Sameer Phadke',
  'Dr. Anil Pawar',
  'Dr. Meera Iyer',
  'Dr. Asha Patil',
  'Dr. Vikram Singh',
];

export const IPD_BED_GROUPS = [
  { name: 'General Ward - Ground Floor', beds: ['B-042'] },
  { name: 'General Ward - Floor 1', beds: ['B-101', 'B-102', 'B-105', 'B-108', 'B-110', 'B-112', 'B-115', 'B-118', 'B-120', 'B-122'] },
  { name: 'General Ward - Floor 2', beds: ['B-204', 'B-210', 'B-215', 'B-220', 'B-225'] },
  { name: 'General Ward - Floor 3', beds: ['B-301', 'B-305', 'B-310', 'B-312'] },
  { name: 'ICU', beds: ['ICU-01', 'ICU-02', 'ICU-03', 'ICU-05', 'ICU-06', 'ICU-08'] },
];

export const IPD_SYMPTOM_TYPES = [
  'General',
  'Respiratory',
  'Cardiac',
  'Gastrointestinal',
  'Neurological',
  'Musculoskeletal',
  'Dermatological',
  'Other',
];

export const IPD_ICD10_GROUPS = [
  { code: 'A00-B99', label: 'Certain infectious and parasitic diseases' },
  { code: 'E00-E89', label: 'Endocrine, nutritional and metabolic diseases' },
  { code: 'I00-I99', label: 'Diseases of the circulatory system' },
  { code: 'J00-J99', label: 'Diseases of the respiratory system' },
  { code: 'K00-K95', label: 'Diseases of the digestive system' },
  { code: 'M00-M99', label: 'Diseases of the musculoskeletal system' },
  { code: 'N00-N99', label: 'Diseases of the genitourinary system' },
  { code: 'O00-O9A', label: 'Pregnancy, childbirth and the puerperium' },
  { code: 'R00-R99', label: 'Symptoms, signs and abnormal clinical findings' },
  { code: 'S00-T88', label: 'Injury, poisoning and other external causes' },
];

export const IPD_ICD10_DIAGNOSES = {
  'A00-B99': ['A09 - Infectious gastroenteritis and colitis', 'A15 - Respiratory tuberculosis', 'B34 - Viral infection, unspecified'],
  'E00-E89': ['E11 - Type 2 diabetes mellitus', 'E78 - Disorders of lipoprotein metabolism', 'E03 - Hypothyroidism'],
  'I00-I99': ['I10 - Essential (primary) hypertension', 'I20 - Angina pectoris', 'I25 - Chronic ischaemic heart disease'],
  'J00-J99': ['J06 - Acute upper respiratory infection', 'J18 - Pneumonia, unspecified organism', 'J45 - Asthma'],
  'K00-K95': ['K21 - Gastro-oesophageal reflux disease', 'K35 - Acute appendicitis', 'K80 - Cholelithiasis'],
  'M00-M99': ['M54 - Dorsalgia', 'M17 - Osteoarthritis of knee', 'M79 - Other soft tissue disorders'],
  'N00-N99': ['N39 - Other disorders of urinary system', 'N18 - Chronic kidney disease', 'N20 - Calculus of kidney and ureter'],
  'O00-O9A': ['O14 - Pre-eclampsia', 'O24 - Diabetes mellitus in pregnancy', 'O80 - Single spontaneous delivery'],
  'R00-R99': ['R50 - Fever of other and unknown origin', 'R10 - Abdominal and pelvic pain', 'R07 - Pain in throat and chest'],
  'S00-T88': ['S06 - Intracranial injury', 'S52 - Fracture of forearm', 'T14 - Injury of unspecified body region'],
};

const existingIpdMeta = {
  'IPD-5402': { generatedBy: 'Admin', isAntenatal: 'No', creditLimit: 35000 },
  'IPD-5210': { generatedBy: 'Emergency Desk', isAntenatal: 'No', creditLimit: 80000 },
  'IPD-5348': { generatedBy: 'Reception', isAntenatal: 'No', creditLimit: 30000 },
  'IPD-5188': { generatedBy: 'Insurance Desk', isAntenatal: 'No', creditLimit: 100000 },
  'IPD-5395': { generatedBy: 'Admin', isAntenatal: 'No', creditLimit: 45000 },
  'IPD-5422': { generatedBy: 'Reception', isAntenatal: 'No', creditLimit: 55000 },
};

const existingIpdAdmissions = Object.entries(patientReportsSampleData).flatMap(([patientId, reports]) =>
  (reports.IPD || []).map((item) => {
    const meta = existingIpdMeta[item.ipdNo] || {};
    return {
      ipdNo: item.ipdNo,
      caseId: item.caseId,
      patientId,
      generatedBy: meta.generatedBy || 'Admin',
      doctor: item.doctor,
      bed: item.bed,
      admissionDate: item.admissionDate,
      dischargeDate: item.dischargeDate || '',
      isAntenatal: meta.isAntenatal || 'No',
      previousMedicalIssue: item.diagnosis,
      creditLimit: meta.creditLimit ?? 50000,
    };
  }),
);

const additionalIpdAdmissions = [
  // 12 current admissions (empty dischargeDate; unique beds; living patients)
  { ipdNo: 'IPD-5441', caseId: 'CASE-931', patientId: 'PAT-1001', generatedBy: 'Admin', doctor: 'Dr. Neha Kulkarni', bed: 'B-101', admissionDate: '2026-12-20', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Type 2 diabetes mellitus', creditLimit: 50000 },
  { ipdNo: 'IPD-5442', caseId: 'CASE-932', patientId: 'PAT-1002', generatedBy: 'Reception', doctor: 'Dr. Priya Nair', bed: 'B-102', admissionDate: '2026-12-21', dischargeDate: '', isAntenatal: 'Yes', previousMedicalIssue: 'Anemia in pregnancy', creditLimit: 75000 },
  { ipdNo: 'IPD-5443', caseId: 'CASE-933', patientId: 'PAT-1003', generatedBy: 'Nursing Desk', doctor: 'Dr. Meera Iyer', bed: 'B-105', admissionDate: '2026-12-22', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Bronchial asthma', creditLimit: 30000 },
  { ipdNo: 'IPD-5444', caseId: 'CASE-934', patientId: 'PAT-1004', generatedBy: 'Admin', doctor: 'Dr. Priya Nair', bed: 'ICU-01', admissionDate: '2026-12-23', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Hypertension and cardiac history', creditLimit: 120000 },
  { ipdNo: 'IPD-5445', caseId: 'CASE-935', patientId: 'PAT-1006', generatedBy: 'Reception', doctor: 'Dr. Sameer Phadke', bed: 'B-108', admissionDate: '2026-12-23', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Acute dental abscess', creditLimit: 25000 },
  { ipdNo: 'IPD-5446', caseId: 'CASE-936', patientId: 'PAT-1007', generatedBy: 'Insurance Desk', doctor: 'Dr. Neha Kulkarni', bed: 'B-110', admissionDate: '2026-12-24', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Uncontrolled hypertension', creditLimit: 60000 },
  { ipdNo: 'IPD-5447', caseId: 'CASE-937', patientId: 'PAT-1008', generatedBy: 'Admin', doctor: 'Dr. Priya Nair', bed: 'B-112', admissionDate: '2026-12-24', dischargeDate: '', isAntenatal: 'Yes', previousMedicalIssue: 'Pregnancy induced hypertension', creditLimit: 85000 },
  { ipdNo: 'IPD-5448', caseId: 'CASE-938', patientId: 'PAT-1009', generatedBy: 'Nursing Desk', doctor: 'Dr. Meera Iyer', bed: 'B-115', admissionDate: '2026-12-25', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Recurrent respiratory infection', creditLimit: 40000 },
  { ipdNo: 'IPD-5449', caseId: 'CASE-939', patientId: 'PAT-1010', generatedBy: 'Reception', doctor: 'Dr. Priya Nair', bed: 'ICU-02', admissionDate: '2026-12-26', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Coronary artery disease, dyslipidemia', creditLimit: 150000 },
  { ipdNo: 'IPD-5450', caseId: 'CASE-940', patientId: 'PAT-1011', generatedBy: 'Admin', doctor: 'Dr. Rohan Joshi', bed: 'B-120', admissionDate: '2026-12-27', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Hypothyroidism', creditLimit: 35000 },
  { ipdNo: 'IPD-5451', caseId: 'CASE-941', patientId: 'PAT-1012', generatedBy: 'Emergency Desk', doctor: 'Dr. Rohan Joshi', bed: 'B-210', admissionDate: '2026-12-27', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Old ankle sprain', creditLimit: 45000 },
  { ipdNo: 'IPD-5452', caseId: 'CASE-942', patientId: 'PAT-1013', generatedBy: 'Admin', doctor: 'Dr. Anil Pawar', bed: 'ICU-03', admissionDate: '2026-12-28', dischargeDate: '', isAntenatal: 'No', previousMedicalIssue: 'Chronic bronchitis, COPD', creditLimit: 95000 },
  // 3 made-up discharged admissions
  { ipdNo: 'IPD-5431', caseId: 'CASE-921', patientId: 'PAT-1015', generatedBy: 'Nursing Desk', doctor: 'Dr. Meera Iyer', bed: 'B-122', admissionDate: '2026-12-10', dischargeDate: '2026-12-14', isAntenatal: 'No', previousMedicalIssue: 'Febrile seizure, history of febrile fits', creditLimit: 35000 },
  { ipdNo: 'IPD-5432', caseId: 'CASE-922', patientId: 'PAT-1011', generatedBy: 'Reception', doctor: 'Dr. Neha Kulkarni', bed: 'B-215', admissionDate: '2026-11-25', dischargeDate: '2026-11-29', isAntenatal: 'No', previousMedicalIssue: 'Thyroid disorder exacerbation', creditLimit: 40000 },
  { ipdNo: 'IPD-5433', caseId: 'CASE-923', patientId: 'PAT-1002', generatedBy: 'Admin', doctor: 'Dr. Rohan Joshi', bed: 'B-220', admissionDate: '2026-11-14', dischargeDate: '2026-11-19', isAntenatal: 'No', previousMedicalIssue: 'Meniscal tear left knee', creditLimit: 55000 },
];

export const ipdAdmissionsSampleData = [
  ...additionalIpdAdmissions.filter((item) => !item.dischargeDate),
  ...existingIpdAdmissions,
  ...additionalIpdAdmissions.filter((item) => item.dischargeDate),
];

export function formatCreditLimit(value) {
  const numeric = Number(value);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  return safe.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function getFreeBeds(admissions) {
  const occupiedBeds = new Set(
    admissions.filter((item) => !item.dischargeDate).map((item) => item.bed),
  );
  return IPD_BEDS.filter((bed) => !occupiedBeds.has(bed));
}

export function getFreeBedsByGroup(admissions, groupName) {
  const group = IPD_BED_GROUPS.find((item) => item.name === groupName);
  if (!group) return [];
  const occupiedBeds = new Set(
    admissions.filter((item) => !item.dischargeDate).map((item) => item.bed),
  );
  return group.beds.filter((bed) => !occupiedBeds.has(bed));
}

export function getNextPatientId(patients) {
  const maxId = patients.reduce((max, patient) => {
    const numeric = Number(String(patient.id || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 1000);
  return `PAT-${maxId + 1}`;
}

export function getNextIpdMeta(admissions) {
  const maxIpd = admissions.reduce((max, item) => {
    const numeric = Number(String(item.ipdNo || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 5400);

  const allCaseIds = [
    ...Object.values(patientReportsSampleData).flatMap((reports) =>
      Object.values(reports).flatMap((rows) => rows.map((row) => row.caseId).filter(Boolean)),
    ),
    ...admissions.map((item) => item.caseId),
  ];
  const maxCase = allCaseIds.reduce((max, value) => {
    const numeric = Number(String(value || '').replace(/\D/g, ''));
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 900);

  return {
    ipdNo: `IPD-${maxIpd + 1}`,
    caseId: `CASE-${maxCase + 1}`,
  };
}

export function getPatientIpdReportRows(admissions, patientId) {
  return admissions
    .filter((item) => item.patientId === patientId)
    .slice()
    .sort((a, b) => (
      String(b.admissionDate).localeCompare(String(a.admissionDate))
      || String(b.ipdNo).localeCompare(String(a.ipdNo))
    ))
    .map((item) => ({
      ipdNo: item.ipdNo,
      caseId: item.caseId,
      admissionDate: item.admissionDate,
      dischargeDate: item.dischargeDate || '',
      doctor: item.doctor,
      bed: item.bed,
      diagnosis: item.previousMedicalIssue || '',
    }));
}
