import React from 'react';
import { Clock, User, MapPin, MoreHorizontal, Edit, Trash2, Play, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { Appointment, Patient, Doctor } from '../../types';
import { mockPatients, mockDoctors } from '../../utils/mockData';

interface AppointmentsListProps {
  appointments: Appointment[];
  showActions?: boolean;
  onEditAppointment?: (appointment: Appointment) => void;
  onDeleteAppointment?: (appointmentId: string) => void;
  onStartAppointment?: (appointment: Appointment) => void;
  onUpdateAppointment?: (appointment: Appointment) => void;
}

const AppointmentsList: React.FC<AppointmentsListProps> = ({ 
  appointments, 
  showActions = true, 
  onEditAppointment, 
  onDeleteAppointment,
  onStartAppointment,
  onUpdateAppointment
}) => {
  const getPatientName = (patientId: string): string => {
    const patient = mockPatients.find(p => p.id === patientId);
    return patient?.name || 'Unknown Patient';
  };

  const getDoctorName = (doctorId: string): string => {
    const doctor = mockDoctors.find(d => d.id === doctorId);
    return doctor?.name || 'Unknown Doctor';
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'no-show': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleMarkCompleted = (appointment: Appointment, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateAppointment) {
      onUpdateAppointment({
        ...appointment,
        status: 'completed'
      });
    }
  };

  const handleMarkNoShow = (appointment: Appointment, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onUpdateAppointment) {
      onUpdateAppointment({
        ...appointment,
        status: 'no-show'
      });
    }
  };

  const handleStartAppointment = (appointment: Appointment, e: React.MouseEvent) => {
    e.stopPropagation();
    if (onStartAppointment) {
      onStartAppointment(appointment);
    }
  };
  const isToday = (dateString: string): boolean => {
    const appointmentDate = new Date(dateString);
    const today = new Date();
    return appointmentDate.toDateString() === today.toDateString();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Recent Appointments</h3>
      </div>
      <div className="divide-y divide-gray-200">
        {appointments.map((appointment) => (
          <div 
            key={appointment.id} 
            className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
            onClick={(e) => {
              // Only trigger if clicking on the main area, not on action buttons
              if (!(e.target as HTMLElement).closest('button')) {
                onStartAppointment && onStartAppointment(appointment);
              }
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">
                    {getPatientName(appointment.patientId)}
                  </h4>
                  <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{appointment.time} - {appointment.type}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{getDoctorName(appointment.doctorId)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                </span>
                {showActions && (
                  <div className="flex items-center space-x-2">
                    {/* Current Appointment Actions */}
                    {appointment.status === 'scheduled' && isToday(appointment.date) && (
                      <>
                        <button 
                          onClick={(e) => handleStartAppointment(appointment, e)}
                          className="p-2 hover:bg-green-100 rounded-lg transition-colors group"
                          title="Start appointment"
                        >
                          <Play className="w-4 h-4 text-gray-400 group-hover:text-green-600" />
                        </button>
                        <button 
                          onClick={(e) => handleMarkCompleted(appointment, e)}
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors group"
                          title="Mark as completed"
                        >
                          <CheckCircle className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                        </button>
                        <button 
                          onClick={(e) => handleMarkNoShow(appointment, e)}
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors group"
                          title="Mark as no-show"
                        >
                          <XCircle className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                        </button>
                      </>
                    )}
                    {/* Standard Actions */}
                    {onEditAppointment && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditAppointment(appointment);
                        }}
                        className="p-2 hover:bg-blue-100 rounded-lg transition-colors group"
                        title="Edit appointment"
                      >
                        <Edit className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                      </button>
                    )}
                    {onDeleteAppointment && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAppointment(appointment.id);
                        }}
                        className="p-2 hover:bg-red-100 rounded-lg transition-colors group"
                        title="Delete appointment"
                      >
                        <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600" />
                      </button>
                    )}
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            {appointment.notes && (
              <p className="mt-3 text-sm text-gray-600 ml-16">{appointment.notes}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AppointmentsList;