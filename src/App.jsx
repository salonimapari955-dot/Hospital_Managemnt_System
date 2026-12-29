import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import AppointmentManagement from './components/AppointmentManagement';
import PatientsPage from './components/PatientsPage';
import OpdManagement from './components/OpdManagement';
import './App.css';

const PAGE_COMPONENTS = {
  dashboard: SuperAdminDashboard,
  appointments: AppointmentManagement,
  patients: PatientsPage,
  opd: OpdManagement,
};

function getItemFromHash() {
  const route = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return route || 'dashboard';
}

function App() {
  const [activeItem, setActiveItem] = useState(getItemFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveItem(getItemFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelect = (itemId) => {
    setActiveItem(itemId);

    const nextHash = `#/${itemId}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  };

  const ActivePage = PAGE_COMPONENTS[activeItem] || SuperAdminDashboard;

  return (
    <div className="app-layout">
      <Sidebar selectedItem={activeItem} onSelectItem={handleSelect} />
      <main className="main-content">
        <ActivePage />
      </main>
    </div>
  );
}

export default App;
