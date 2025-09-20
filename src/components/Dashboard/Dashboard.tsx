import React, { useState } from 'react';
import DashboardStats from './DashboardStats';
import AppointmentsList from '../Appointments/AppointmentsList';
import { Appointment } from '../../types';
import { Calendar, Clock, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { mockPatients } from '../../utils/mockData';
import CurrentAppointment from '../Appointments/CurrentAppointment';

interface DashboardProps {
  onNavigate: (view: string) => void;
  appointments: Appointment[];
  onUpdateAppointment?: (appointment: Appointment) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, appointments, onUpdateAppointment }) => {
  const todayAppointments = appointments.slice(0, 3);
  const [selectedCurrentAppointment, setSelectedCurrentAppointment] = useState<Appointment | null>(null);
  
  // Get current appointments (today's scheduled appointments)
  const currentAppointments = appointments.filter(apt => 
    isToday(parseISO(apt.date)) && apt.status === 'scheduled'
  );
  
  // Get next appointment
  const nextAppointment = currentAppointments
    .sort((a, b) => a.time.localeCompare(b.time))[0];
  
  const getPatientName = (patientId: string): string => {
    const patient = mockPatients.find(p => p.id === patientId);
    return patient?.name || 'Unknown Patient';
  };
  
  const handleMarkCompleted = (appointment: Appointment) => {
    if (onUpdateAppointment) {
      onUpdateAppointment({
        ...appointment,
        status: 'completed'
      });
    }
  };
  
  const handleMarkNoShow = (appointment: Appointment) => {
    if (onUpdateAppointment) {
      onUpdateAppointment({
        ...appointment,
        status: 'no-show'
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening at your clinic today.</p>
      </div>

      <DashboardStats />

      {/* Current Appointment Alert */}
      {nextAppointment && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-900">Next Appointment</h3>
                <p className="text-blue-700">
                  <span 
                    className="font-medium cursor-pointer hover:underline"
                    onClick={() => setSelectedCurrentAppointment(nextAppointment)}
                  >
                    {getPatientName(nextAppointment.patientId)}
                  </span>
                  {' '} at {nextAppointment.time} - {nextAppointment.type}
                </p>
                <p className="text-sm text-blue-600 mt-1">
                  Duration: {nextAppointment.duration} minutes
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleMarkCompleted(nextAppointment)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark Completed</span>
              </button>
              <button
                onClick={() => handleMarkNoShow(nextAppointment)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                No Show
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Today's Current Appointments */}
      {currentAppointments.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-orange-600" />
                Today's Appointments ({currentAppointments.length})
              </h3>
              <button
                onClick={() => onNavigate('calendar')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                View Full Schedule
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {currentAppointments
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((appointment) => (
                <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                        <Clock className="w-5 h-5 text-orange-600" />
                      </div>
                      <div 
                        className="cursor-pointer hover:bg-blue-50 rounded p-2 -m-2 transition-colors"
                        onClick={() => setSelectedCurrentAppointment(appointment)}
                      >
                        <h4 className="text-sm font-semibold text-gray-900">
                          {getPatientName(appointment.patientId)}
                        </h4>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                          <span>{appointment.time} - {appointment.type}</span>
                          <span>•</span>
                          <span>{appointment.duration} min</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleMarkCompleted(appointment)}
                        className="bg-green-50 hover:bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Complete</span>
                      </button>
                      <button
                        onClick={() => handleMarkNoShow(appointment)}
                        className="bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                      >
                        No Show
                      </button>
                    </div>
                  </div>
                  {appointment.notes && (
                    <p className="mt-3 text-sm text-gray-600 ml-14">{appointment.notes}</p>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Current Appointment Modal */}
      {selectedCurrentAppointment && (
        <CurrentAppointment
          appointment={selectedCurrentAppointment}
          onUpdateAppointment={(updatedAppointment) => {
            if (onUpdateAppointment) {
              onUpdateAppointment(updatedAppointment);
            }
          }}
          onClose={() => setSelectedCurrentAppointment(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AppointmentsList 
            appointments={todayAppointments} 
            showActions={false}
          />
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="space-y-3">
              <button 
                onClick={() => onNavigate('book-appointment')}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium py-3 px-4 rounded-lg transition-colors text-left"
              >
                Book New Appointment
              </button>
              <button 
                onClick={() => onNavigate('add-patient')}
                className="w-full bg-green-50 hover:bg-green-100 text-green-700 font-medium py-3 px-4 rounded-lg transition-colors text-left"
              >
                Add New Patient
              </button>
              <button 
                onClick={() => onNavigate('calendar')}
                className="w-full bg-orange-50 hover:bg-orange-100 text-orange-700 font-medium py-3 px-4 rounded-lg transition-colors text-left"
              >
                View Schedule
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Today's Schedule</h3>
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">09:00 - 10:00</span>
                <span className="text-sm font-medium text-gray-900">John Murphy</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">10:30 - 12:00</span>
                <span className="text-sm font-medium text-gray-900">Mary Fitzgerald</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">14:00 - 14:45</span>
                <span className="text-sm font-medium text-gray-900">David Ryan</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Weekly Performance</h3>
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-blue-100">Appointments</span>
                <span className="font-semibold">47</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-100">Patient Satisfaction</span>
                <span className="font-semibold">4.8/5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-100">Revenue</span>
                <span className="font-semibold">€12,450</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;