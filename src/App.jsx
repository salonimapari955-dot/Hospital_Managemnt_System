import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import AppointmentManagement from './components/AppointmentManagement';
import './App.css';

function getActiveItemFromHash() {
  return window.location.hash === '#/appointments' ? 'appointments' : 'dashboard';
}

function App() {
  const [activeItem, setActiveItem] = useState(getActiveItemFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveItem(getActiveItemFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelect = (itemId) => {
    setActiveItem(itemId);

    if (itemId === 'appointments') {
      if (window.location.hash !== '#/appointments') {
        window.location.hash = '#/appointments';
      }
    } else if (window.location.hash === '#/appointments') {
      window.location.hash = '';
    }
  };

  const isAppointments = activeItem === 'appointments';

  return (
    <div className="app-layout">
      <Sidebar activeItem={activeItem} onSelect={handleSelect} />
      <main className="main-content">
        {isAppointments ? <AppointmentManagement /> : <SuperAdminDashboard />}
      </main>
    </div>
  );
}

export default App;
