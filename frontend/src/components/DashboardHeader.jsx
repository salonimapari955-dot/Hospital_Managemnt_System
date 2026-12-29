import { useEffect, useRef, useState } from 'react';
import '../styles/DashboardHeader.css';

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const BellIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7Z" />
    <path d="M10 19a2 2 0 0 0 4 0" />
  </svg>
);

const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a15 15 0 0 1 0 18" />
    <path d="M12 3a15 15 0 0 0 0 18" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const languages = ['English', 'हिंदी', 'मराठी'];

const notifications = [
  { id: 1, title: 'New appointment booked', time: '2 min ago' },
  { id: 2, title: 'Lab report uploaded', time: '15 min ago' },
  { id: 3, title: 'Bed B-204 marked available', time: '35 min ago' },
];

function DashboardHeader({
  searchValue = '',
  onSearchChange,
  onNewPatient,
  title = 'Dashboard',
  breadcrumb = 'Dashboard',
}) {
  const [language, setLanguage] = useState('English');
  const [openMenu, setOpenMenu] = useState(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const toggleMenu = (menuName) => {
    setOpenMenu((current) => (current === menuName ? null : menuName));
  };

  const handleLanguageSelect = (value) => {
    setLanguage(value);
    setOpenMenu(null);
  };

  return (
    <header className="dashboard-header" ref={headerRef}>
      <div className="dashboard-header-left">
        <div>
          <p className="breadcrumb">
            <span>Home</span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{breadcrumb}</span>
          </p>
          <h1 className="page-title">{title}</h1>
        </div>
      </div>

      <div className="dashboard-header-right">
        <label className="header-search" aria-label="Global patient search">
          <span className="header-search-icon">
            <SearchIcon />
          </span>
          <input
            type="text"
            className="header-search-input"
            placeholder="Search patient, doctor, appointment..."
            value={searchValue}
            onChange={(event) => onSearchChange?.(event.target.value)}
          />
        </label>

        <div className="header-actions">
          <div className="header-dropdown-wrap">
            <button
              type="button"
              className="header-icon-btn"
              aria-label="Notifications"
              aria-expanded={openMenu === 'notifications'}
              aria-haspopup="true"
              onClick={() => toggleMenu('notifications')}
            >
              <BellIcon />
              <span className="notification-dot" aria-hidden="true"></span>
            </button>

            {openMenu === 'notifications' && (
              <div className="header-dropdown notification-dropdown" role="menu">
                <p className="dropdown-title">Notifications</p>
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="dropdown-item notification-item"
                    onClick={() => setOpenMenu(null)}
                  >
                    <span className="notification-title">{item.title}</span>
                    <span className="notification-time">{item.time}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="header-dropdown-wrap">
            <button
              type="button"
              className="header-chip-btn"
              aria-label="Language selector"
              aria-expanded={openMenu === 'language'}
              aria-haspopup="true"
              onClick={() => toggleMenu('language')}
            >
              <span className="chip-icon">
                <GlobeIcon />
              </span>
              <span className="chip-label">{language}</span>
              <span className="chip-caret">
                <ChevronDownIcon />
              </span>
            </button>

            {openMenu === 'language' && (
              <div className="header-dropdown" role="menu">
                <p className="dropdown-title">Language</p>
                {languages.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`dropdown-item ${language === item ? 'is-selected' : ''}`}
                    onClick={() => handleLanguageSelect(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="header-dropdown-wrap">
            <button
              type="button"
              className="profile-trigger"
              aria-label="Super admin profile menu"
              aria-expanded={openMenu === 'profile'}
              aria-haspopup="true"
              onClick={() => toggleMenu('profile')}
            >
              <span className="profile-avatar">A</span>
              <span className="profile-meta">
                <span className="profile-name">Admin</span>
                <span className="profile-role">Super Admin</span>
              </span>
              <span className="chip-caret profile-caret">
                <ChevronDownIcon />
              </span>
            </button>

            {openMenu === 'profile' && (
              <div className="header-dropdown profile-dropdown" role="menu">
                <p className="dropdown-title">Account</p>
                <button type="button" className="dropdown-item" onClick={() => setOpenMenu(null)}>
                  My Profile
                </button>
                <button type="button" className="dropdown-item" onClick={() => setOpenMenu(null)}>
                  Account Settings
                </button>
                <button type="button" className="dropdown-item" onClick={() => setOpenMenu(null)}>
                  Sign Out
                </button>
              </div>
            )}
          </div>

          <button type="button" className="btn-new-patient" onClick={onNewPatient}>
            New Patient
          </button>
        </div>
      </div>
    </header>
  );
}

export default DashboardHeader;
