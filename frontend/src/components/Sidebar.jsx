import { useState } from 'react';
import '../styles/Sidebar.css';

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const HospitalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M12 7v6" />
    <path d="M9 10h6" />
  </svg>
);

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const DashboardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.2" />
    <rect x="14" y="3" width="7" height="7" rx="1.2" />
    <rect x="14" y="14" width="7" height="7" rx="1.2" />
    <rect x="3" y="14" width="7" height="7" rx="1.2" />
  </svg>
);

const PatientsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const AppointmentsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M3 10h18" />
    <path d="M10 14h4" />
    <path d="M12 12v4" />
  </svg>
);

const OpdIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.8 2.3A.3.3 0 1 0 5 2a.3.3 0 0 0-.2.3Z" />
    <path d="M10 2v2" />
    <path d="M14 2v2" />
    <path d="M17 6.5a5 5 0 0 0-10 0c0 2.8 2.2 5 5 5s5-2.2 5-5Z" />
    <path d="M8 15a6 6 0 0 0 12 0v-3" />
    <circle cx="20" cy="10" r="2" />
  </svg>
);

const IpdIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 4v16" />
    <path d="M2 8h18a2 2 0 0 1 2 2v10" />
    <path d="M2 17h20" />
    <path d="M6 8v9" />
  </svg>
);

const EmergencyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 18v-2a5 5 0 0 1 10 0v2" />
    <path d="M12 3v3" />
    <path d="M5 7l2 2" />
    <path d="M19 7l-2 2" />
    <path d="M4 13h3" />
    <path d="M17 13h3" />
    <path d="M5 18h14" />
    <path d="M8 21h8" />
  </svg>
);

const NursingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    <path d="M3.22 12H9.5l.7-1 2.1 4.5 1.6-3.5H20.8" />
  </svg>
);

const LaboratoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 2v7.31" />
    <path d="M14 9.3V2" />
    <path d="M8.5 2h7" />
    <path d="M14 9.3a6.5 6.5 0 1 1-4 0" />
    <path d="M5.52 16h12.96" />
  </svg>
);

const PharmacyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
    <path d="m8.5 8.5 7 7" />
  </svg>
);

const RadiologyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3v3" />
    <path d="M12 18v3" />
    <path d="M3 12h3" />
    <path d="M18 12h3" />
  </svg>
);

const OtIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10h18" />
    <path d="M6 10V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" />
    <path d="M12 4v3" />
    <path d="M7 14h10" />
    <path d="M9 18h6" />
    <path d="M10 14l-1 4" />
    <path d="M14 14l1 4" />
  </svg>
);

const BloodBankIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.5s-6 6.4-6 10.2a6 6 0 1 0 12 0c0-3.8-6-10.2-6-10.2Z" />
    <path d="M9 13.5h6" />
    <path d="M12 10.5v6" />
  </svg>
);

const AmbulanceIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10 10H6" />
    <path d="M8 8v4" />
    <path d="M3 7h11v8H3z" />
    <path d="M14 10h4l3 3v2h-7v-5Z" />
    <circle cx="7.5" cy="17.5" r="1.5" />
    <circle cx="17.5" cy="17.5" r="1.5" />
  </svg>
);

const DoctorIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
    <path d="M5 20.5c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
    <path d="M16.5 13.5h3" />
    <path d="M18 12v3" />
  </svg>
);

const StaffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <rect x="16" y="11" width="6" height="8" rx="1.5" />
    <path d="M18 14h2" />
  </svg>
);

const DepartmentIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4" />
    <path d="M10 10h4" />
    <path d="M10 14h4" />
    <path d="M10 18h4" />
  </svg>
);

const UserManagementIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <circle cx="18" cy="15" r="2.5" />
    <path d="M18 12.5v1" />
    <path d="M18 16.5v1" />
    <path d="M15.8 13.8l.7.7" />
    <path d="M19.5 17.5l.7.7" />
    <path d="M15.5 15h1" />
    <path d="M19.5 15h1" />
    <path d="M15.8 16.2l.7-.7" />
    <path d="M19.5 12.5l.7.7" />
  </svg>
);

const RolesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3 20 6v5c0 5.25-3.4 8.3-8 10-4.6-1.7-8-4.75-8-10V6l8-3Z" />
    <path d="m9 12 2 2 4-5" />
  </svg>
);

const BillingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8" />
    <path d="M8 17h5" />
    <path d="M8 9h2" />
  </svg>
);

const InsuranceIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M12 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    <path d="m10.5 15 1 1 2-2" />
  </svg>
);

const AccountsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2.5" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const InventoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 8 12 3 3 8l9 5 9-5Z" />
    <path d="m3 8 9 5 9-5" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);

const SupplierIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 18V6a2 2 0 0 0-2-2H4v14" />
    <path d="M14 9h4l3 3v6h-7V9Z" />
    <circle cx="7.5" cy="18" r="2" />
    <circle cx="17.5" cy="18" r="2" />
    <path d="M9.5 18h6" />
  </svg>
);

const HrIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M3 10h18" />
    <path d="M12 14v3l2 1" />
    <circle cx="12" cy="16" r="3.5" />
  </svg>
);

const ReportsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 3v16a2 2 0 0 0 2 2h16" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </svg>
);

const AuditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8" />
    <path d="M16 13H8" />
    <path d="M16 17H8" />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.27l-.13-.13a2 2 0 0 0-2.83 0l-.31.31a2 2 0 0 0 0 2.83l.13.13a2 2 0 0 1 .27 2.1l-.09.15a2 2 0 0 1-1.74 1H2a2 2 0 0 0-2 2v.44a2 2 0 0 0 2 2h.18a2 2 0 0 1 1.74 1l.09.15a2 2 0 0 1-.27 2.1l-.13.13a2 2 0 0 0 0 2.83l.31.31a2 2 0 0 0 2.83 0l.13-.13a2 2 0 0 1 2.1-.27l.15.09a2 2 0 0 1 1 1.74V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.27l.13.13a2 2 0 0 0 2.83 0l.31-.31a2 2 0 0 0 0-2.83l-.13-.13a2 2 0 0 1-.27-2.1l.09-.15a2 2 0 0 1 1.74-1H22a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2h-.18a2 2 0 0 1-1.74-1l-.09-.15a2 2 0 0 1 .27-2.1l.13-.13a2 2 0 0 0 0-2.83l-.31-.31a2 2 0 0 0-2.83 0l-.13.13a2 2 0 0 1-2.1.27l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const menuSections = [
  {
    title: 'CLINICAL',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
      { id: 'patients', label: 'Patients', icon: PatientsIcon },
      { id: 'appointments', label: 'Appointments', icon: AppointmentsIcon },
      { id: 'opd', label: 'OPD / Encounters', icon: OpdIcon },
      { id: 'ipd', label: 'IPD / Bed Mgmt', icon: IpdIcon },
      { id: 'emergency', label: 'Emergency / Triage', icon: EmergencyIcon },
      { id: 'nursing', label: 'Nursing Station', icon: NursingIcon },
      { id: 'laboratory', label: 'Laboratory', icon: LaboratoryIcon },
      { id: 'pharmacy', label: 'Pharmacy', icon: PharmacyIcon },
      { id: 'radiology', label: 'Radiology / PACS', icon: RadiologyIcon },
    ],
  },
  {
    title: 'SURGICAL',
    items: [
      { id: 'ot', label: 'Operation Theatre (OT)', icon: OtIcon },
      { id: 'blood-bank', label: 'Blood Bank', icon: BloodBankIcon },
      { id: 'ambulance', label: 'Ambulance Management', icon: AmbulanceIcon },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { id: 'doctor-management', label: 'Doctor Management', icon: DoctorIcon },
      { id: 'staff-management', label: 'Staff Management', icon: StaffIcon },
      { id: 'department-management', label: 'Department Management', icon: DepartmentIcon },
      { id: 'user-management', label: 'User Management', icon: UserManagementIcon },
      { id: 'roles-permissions', label: 'Roles & Permissions', icon: RolesIcon },
    ],
  },
  {
    title: 'FINANCE',
    items: [
      { id: 'billing', label: 'Billing & Payments', icon: BillingIcon },
      { id: 'insurance', label: 'Insurance & TPA', icon: InsuranceIcon },
      { id: 'accounts', label: 'Accounts & Expenses', icon: AccountsIcon },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { id: 'inventory', label: 'Inventory Management', icon: InventoryIcon },
      { id: 'supplier', label: 'Supplier Management', icon: SupplierIcon },
      { id: 'hr-shifts', label: 'HR & Duty Shifts', icon: HrIcon },
    ],
  },
  {
    title: 'REPORTS & SYSTEM',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: ReportsIcon },
      { id: 'audit-logs', label: 'Audit Logs', icon: AuditIcon },
      { id: 'settings', label: 'Settings', icon: SettingsIcon },
    ],
  },
];

function Sidebar({ activeItem: controlledActiveItem, onSelect } = {}) {
  const [internalActiveItem, setInternalActiveItem] = useState('dashboard');
  const activeItem = controlledActiveItem ?? internalActiveItem;
  const [moduleQuery, setModuleQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const query = moduleQuery.trim().toLowerCase();
  const visibleSections = menuSections
    .map((section) => ({
      ...section,
      items: query
        ? section.items.filter((item) => item.label.toLowerCase().includes(query))
        : section.items,
    }))
    .filter((section) => section.items.length > 0);

  return (
    <>
      <button
        type="button"
        className="sidebar-toggle"
        aria-label="Open navigation"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen(true)}
      >
        <MenuIcon />
      </button>

      {drawerOpen && (
        <div className="sidebar-backdrop" onClick={() => setDrawerOpen(false)} />
      )}

      <aside className={`sidebar ${drawerOpen ? 'is-open' : ''}`} aria-label="Super admin sidebar">
        <div className="sidebar-top">
          <div className="sidebar-hospital-card">
            <span className="sidebar-hospital-icon"><HospitalIcon /></span>
            <span className="sidebar-hospital-name">Multispeciality Hospital</span>
            <button
              type="button"
              className="sidebar-close"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>

          <label className="sidebar-search">
            <span className="sidebar-search-icon"><SearchIcon /></span>
            <input
              type="text"
              className="sidebar-search-input"
              placeholder="Search modules"
              aria-label="Search modules"
              value={moduleQuery}
              onChange={(event) => setModuleQuery(event.target.value)}
            />
          </label>
        </div>

        <nav className="sidebar-nav" aria-label="Super admin navigation">
          {visibleSections.map((section) => (
            <div className="sidebar-section" key={section.title}>
              <p className="sidebar-section-label">{section.title}</p>
              <ul className="sidebar-menu">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeItem === item.id;

                  return (
                    <li key={item.id} className="sidebar-menu-item">
                      <button
                        type="button"
                        className={`menu-button ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          if (controlledActiveItem === undefined) {
                            setInternalActiveItem(item.id);
                          }
                          onSelect?.(item.id);
                          setDrawerOpen(false);
                        }}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <span className="menu-icon">
                          <Icon />
                        </span>
                        <span className="menu-label">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <span className="sidebar-user-avatar">A</span>
          <span className="sidebar-user-meta">
            <span className="sidebar-user-name">Admin</span>
            <span className="sidebar-user-role">Super Admin</span>
          </span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
