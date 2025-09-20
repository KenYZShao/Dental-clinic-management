import React from 'react';
import { 
  Calendar, 
  Users, 
  Building2, 
  UserCheck, 
  Settings, 
  LogOut,
  Stethoscope,
  ClipboardList,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { user, logout } = useAuth();

  const getMenuItems = () => {
    const commonItems = [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'appointments', label: 'Appointments', icon: Calendar },
      { id: 'patients', label: 'Patients', icon: Users },
    ];

    const roleSpecificItems = {
      admin: [
        { id: 'add-patient', label: 'Add Patient', icon: Users },
        { id: 'book-appointment', label: 'Book Appointment', icon: Calendar },
        { id: 'add-patient', label: 'Add Patient', icon: Users },
        { id: 'clinics', label: 'Clinics', icon: Building2 },
        { id: 'doctors', label: 'Doctors', icon: Stethoscope },
        { id: 'staff', label: 'Staff', icon: UserCheck },
      ],
      doctor: [
        { id: 'book-appointment', label: 'Book Appointment', icon: Calendar },
        { id: 'calendar', label: 'My Calendar', icon: Calendar },
      ],
      receptionist: [
        { id: 'add-patient', label: 'Add Patient', icon: Users },
        { id: 'book-appointment', label: 'Book Appointment', icon: Calendar },
        { id: 'add-patient', label: 'Add Patient', icon: Users },
        { id: 'check-in', label: 'Check-in', icon: UserCheck },
      ]
    };

    return [
      ...commonItems,
      ...(roleSpecificItems[user?.role || 'doctor'] || []),
      { id: 'settings', label: 'Settings', icon: Settings }
    ];
  };

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <Stethoscope className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">DentalCare</h1>
            <p className="text-sm text-gray-500">Management System</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <div className="mb-6">
          <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-semibold text-blue-600">
                {user?.name.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        <nav className="space-y-2">
          {getMenuItems().map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                activeView === item.id
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;