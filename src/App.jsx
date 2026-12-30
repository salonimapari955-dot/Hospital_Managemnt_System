import { useState } from 'react';
import Sidebar from './components/Sidebar';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import PatientsPage from './components/PatientsPage';
import LaboratoryPage from './components/LaboratoryPage';
import './App.css';

function App() {
  const [activeItem, setActiveItem] = useState('dashboard');

  return (
    <div className="app-layout">
      <Sidebar selectedItem={activeItem} onSelectItem={setActiveItem} />
      <main className="main-content">
        {activeItem === 'patients' ? <PatientsPage /> : activeItem === 'laboratory' ? <LaboratoryPage /> : <SuperAdminDashboard />}
      </main>
    </div>
  );
}

export default App;
