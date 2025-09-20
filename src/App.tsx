import React, { useState } from 'react';
import { AuthContext, useAuthState, useAuth } from './hooks/useAuth';
import LoginForm from './components/Auth/LoginForm';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import AppointmentsList from './components/Appointments/AppointmentsList';
import PatientsList from './components/Patients/PatientsList';
import DoctorCalendar from './components/Calendar/DoctorCalendar';
import BookAppointment from './components/Appointments/BookAppointment';
import EditAppointment from './components/Appointments/EditAppointment';
import AddPatient from './components/Patients/AddPatient';
import CurrentAppointment from './components/Appointments/CurrentAppointment';
import { mockAppointments, mockPatients } from './utils/mockData';
import { Patient, Appointment } from './types';

const MainApp: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [patients, setPatients] = useState<Patient[]>(mockPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [currentAppointment, setCurrentAppointment] = useState<Appointment | null>(null);
  const { user } = useAuth();

  const addPatient = (newPatient: Patient) => {
    setPatients(prev => [...prev, newPatient]);
  };

  const addAppointment = (newAppointment: Appointment) => {
    setAppointments(prev => [...prev, newAppointment]);
  };

  const updateAppointment = (updatedAppointment: Appointment) => {
    setAppointments(prev => 
      prev.map(apt => apt.id === updatedAppointment.id ? updatedAppointment : apt)
    );
  };

  const deleteAppointment = (appointmentId: string) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
    }
  };

  // Filter patients and appointments based on user role
  const getFilteredPatients = (): Patient[] => {
    if (user?.role === 'doctor') {
      // Doctors can only see patients they have appointments with
      const doctorAppointmentPatientIds = appointments
        .filter(apt => apt.doctorId === user.id)
        .map(apt => apt.patientId);
      return patients.filter(patient => doctorAppointmentPatientIds.includes(patient.id));
    }
    return patients;
  };

  const getFilteredAppointments = (): Appointment[] => {
    if (user?.role === 'doctor') {
      return appointments.filter(apt => apt.doctorId === user.id);
    }
    return appointments;
  };

  if (!user) {
    return <LoginForm />;
  }

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard 
          onNavigate={setActiveView} 
          appointments={getFilteredAppointments()} 
          onUpdateAppointment={updateAppointment}
        />;
      case 'appointments':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
              <p className="text-gray-600 mt-2">Manage all appointments across your clinics</p>
            </div>
            <AppointmentsList 
              appointments={getFilteredAppointments()} 
              onEditAppointment={setEditingAppointment}
              onDeleteAppointment={deleteAppointment}
              onStartAppointment={setCurrentAppointment}
              onUpdateAppointment={updateAppointment}
            />
          </div>
        );
      case 'patients':
        return <PatientsList 
          patients={getFilteredPatients()} 
          appointments={getFilteredAppointments()} 
          onNavigate={(view, patientId) => {
            if (patientId) {
              // Store the selected patient ID for pre-selection
              sessionStorage.setItem('selectedPatientId', patientId);
            }
            setActiveView(view);
          }} 
        />;
      case 'book-appointment':
        return <BookAppointment patients={getFilteredPatients()} onAddAppointment={addAppointment} appointments={getFilteredAppointments()} />;
      case 'add-patient':
        return <AddPatient onAddPatient={addPatient} />;
      case 'calendar':
        return <DoctorCalendar 
          appointments={getFilteredAppointments()} 
          onEditAppointment={setEditingAppointment}
          onDeleteAppointment={deleteAppointment}
          onUpdateAppointment={updateAppointment}
        />;
      case 'clinics':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Clinic Management</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-600">Clinic management features coming soon...</p>
            </div>
          </div>
        );
      case 'doctors':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Doctor Management</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-600">Doctor management features coming soon...</p>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-600">Settings panel coming soon...</p>
            </div>
          </div>
        );
      default:
        return <Dashboard onNavigate={setActiveView} appointments={getFilteredAppointments()} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {renderContent()}
        </div>
      </main>
      
      {/* Edit Appointment Modal */}
      {editingAppointment && (
        <EditAppointment
          appointment={editingAppointment}
          patients={getFilteredPatients()}
          appointments={getFilteredAppointments()}
          onUpdateAppointment={updateAppointment}
          onClose={() => setEditingAppointment(null)}
        />
      )}
      
      {/* Current Appointment Modal */}
      {currentAppointment && (
        <CurrentAppointment
          appointment={currentAppointment}
          onUpdateAppointment={(updatedAppointment) => {
            updateAppointment(updatedAppointment);
            setCurrentAppointment(null);
          }}
          onAddAppointment={addAppointment}
          appointments={getFilteredAppointments()}
          onClose={() => setCurrentAppointment(null)}
        />
      )}
    </div>
  );
};

function App() {
  const authState = useAuthState();

  return (
    <AuthContext.Provider value={authState}>
      <MainApp />
    </AuthContext.Provider>
  );
}

export default App;