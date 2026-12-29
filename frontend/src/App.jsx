import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import AppointmentManagement from './components/AppointmentManagement';
import PatientsPage from './components/PatientsPage';
import IpdPage from './components/IpdPage';
import EmergencyTriagePage from './components/EmergencyTriagePage';
import NursingStationPage from './components/NursingStationPage';
import { ipdAdmissionsSampleData, patientExtraInfoSampleData } from './components/patientReportsSampleData';
import { patientsSampleData } from './components/patientsSampleData';
import { apiClient } from './api/client';
import './App.css';

const hashToItem = {
  '#/patients': 'patients',
  '#/appointments': 'appointments',
  '#/ipd': 'ipd',
  '#/emergency': 'emergency',
  '#/nursing': 'nursing',
};

const itemToHash = {
  patients: '#/patients',
  appointments: '#/appointments',
  ipd: '#/ipd',
  emergency: '#/emergency',
  nursing: '#/nursing',
};

function getActiveItemFromHash() {
  return hashToItem[window.location.hash] || 'dashboard';
}

function App() {
  const [activeItem, setActiveItem] = useState(getActiveItemFromHash);
  const [ipdAdmissions, setIpdAdmissions] = useState(ipdAdmissionsSampleData);
  const [patients, setPatients] = useState(patientsSampleData);
  const [patientExtraInfo, setPatientExtraInfo] = useState(patientExtraInfoSampleData);

  useEffect(() => {
    const handleHashChange = () => {
      setActiveItem(getActiveItemFromHash());
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let isMounted = true;

    apiClient
      .getHealth()
      .then((result) => {
        if (isMounted) {
          console.info('[HMS] Backend API connected:', result);
        }
      })
      .catch((error) => {
        if (isMounted) {
          console.warn('[HMS] Backend API not reachable:', error.message);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelect = (itemId) => {
    setActiveItem(itemId);

    const nextHash = itemToHash[itemId];
    if (nextHash) {
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    } else if (Object.values(itemToHash).includes(window.location.hash)) {
      window.location.hash = '';
    }
  };

  const renderActivePage = () => {
    if (activeItem === 'patients') {
      return (
        <PatientsPage
          ipdAdmissions={ipdAdmissions}
          patients={patients}
          setPatients={setPatients}
          patientExtraInfo={patientExtraInfo}
          setPatientExtraInfo={setPatientExtraInfo}
        />
      );
    }
    if (activeItem === 'appointments') {
      return <AppointmentManagement />;
    }
    if (activeItem === 'ipd') {
      return (
        <IpdPage
          admissions={ipdAdmissions}
          setAdmissions={setIpdAdmissions}
          patients={patients}
          setPatients={setPatients}
          patientExtraInfo={patientExtraInfo}
          setPatientExtraInfo={setPatientExtraInfo}
        />
      );
    }
    if (activeItem === 'emergency') {
      return (
        <EmergencyTriagePage
          patients={patients}
          setPatients={setPatients}
          admissions={ipdAdmissions}
          setAdmissions={setIpdAdmissions}
        />
      );
    }
    if (activeItem === 'nursing') {
      return (
        <NursingStationPage
          admissions={ipdAdmissions}
          patients={patients}
        />
      );
    }
    return <SuperAdminDashboard />;
  };

  return (
    <div className="app-layout">
      <Sidebar activeItem={activeItem} onSelect={handleSelect} />
      <main className="main-content">
        {renderActivePage()}
      </main>
    </div>
  );
}

export default App;
