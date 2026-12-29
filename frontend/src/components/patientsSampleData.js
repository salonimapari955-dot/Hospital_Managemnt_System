// Made-up patient records for the Patients page.
// Phone numbers are intentionally fake (90000 00001 ... 90000 00015).
// 1 patient is dead and 2 patients are disabled.

export const patientsSampleData = [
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
  {
    id: 'PAT-1004',
    name: 'Sunita Kulkarni',
    dob: '1962-11-03',
    gender: 'Female',
    phone: '90000 00004',
    guardianName: 'Anil Kulkarni',
    address: 'Plot 18, Civil Lines, Nagpur, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1005',
    name: 'Vikram Patil',
    dob: '1975-06-19',
    gender: 'Male',
    phone: '90000 00005',
    guardianName: 'Bhausaheb Patil',
    address: 'Near Station Road, Kolhapur, Maharashtra',
    dead: 'yes',
    disabled: 'no',
  },
  {
    id: 'PAT-1006',
    name: 'Ananya Iyer',
    dob: '2003-01-30',
    gender: 'Female',
    phone: '90000 00006',
    guardianName: 'Ramesh Iyer',
    address: 'Sector 7, Navi Mumbai, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1007',
    name: 'Sanket More',
    dob: '1990-07-14',
    gender: 'Male',
    phone: '90000 00007',
    guardianName: 'Dattatray More',
    address: 'Kothrud, Pune, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1008',
    name: 'Priya Nair',
    dob: '1983-12-21',
    gender: 'Female',
    phone: '90000 00008',
    guardianName: 'Madhavan Nair',
    address: 'Vashi, Navi Mumbai, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1009',
    name: 'Aditi Gokhale',
    dob: '2012-05-09',
    gender: 'Female',
    phone: '90000 00009',
    guardianName: 'Suresh Gokhale',
    address: 'Model Colony, Pune, Maharashtra',
    dead: 'no',
    disabled: 'yes',
  },
  {
    id: 'PAT-1010',
    name: 'Mahesh Pawar',
    dob: '1970-03-17',
    gender: 'Male',
    phone: '90000 00010',
    guardianName: 'Ganpat Pawar',
    address: 'Gangapur Road, Nashik, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1011',
    name: 'Neha Kulkarni',
    dob: '1998-08-26',
    gender: 'Female',
    phone: '90000 00011',
    guardianName: 'Vinayak Kulkarni',
    address: 'Sadashiv Peth, Pune, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1012',
    name: 'Farhan Qureshi',
    dob: '2008-10-04',
    gender: 'Male',
    phone: '90000 00012',
    guardianName: 'Nadeem Qureshi',
    address: 'Cantonment Area, Aurangabad, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1013',
    name: 'Rajeshwari Bhosale',
    dob: '1955-02-11',
    gender: 'Female',
    phone: '90000 00013',
    guardianName: 'Shivaji Bhosale',
    address: 'Pratap Nagar, Nagpur, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1014',
    name: 'Nikhil Chavan',
    dob: '1992-06-02',
    gender: 'Male',
    phone: '90000 00014',
    guardianName: 'Balasaheb Chavan',
    address: 'Shahupuri, Kolhapur, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
  {
    id: 'PAT-1015',
    name: 'Tanvi Deshpande',
    dob: '2016-04-28',
    gender: 'Female',
    phone: '90000 00015',
    guardianName: 'Milind Deshpande',
    address: 'Aundh, Pune, Maharashtra',
    dead: 'no',
    disabled: 'no',
  },
];

export function calculateAge(dob) {
  if (!dob) return { years: 0, months: 0, days: 0 };
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return { years: 0, months: 0, days: 0 };

  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function formatAge(dob) {
  const { years, months, days } = calculateAge(dob);
  return `${years} Y, ${months} M, ${days} D`;
}
