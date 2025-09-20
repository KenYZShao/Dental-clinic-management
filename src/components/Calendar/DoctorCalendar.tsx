import React, { useState } from 'react';
import Calendar from 'react-calendar';
import { format, isSameDay, parseISO } from 'date-fns';
import { Clock, User, MapPin, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Appointment, Patient } from '../../types';
import { mockPatients } from '../../utils/mockData';
import { useAuth } from '../../hooks/useAuth';
import 'react-calendar/dist/Calendar.css';

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

interface DoctorCalendarProps {
  appointments: Appointment[];
  onEditAppointment?: (appointment: Appointment) => void;
  onDeleteAppointment?: (appointmentId: string) => void;
  onUpdateAppointment?: (appointment: Appointment) => void;
}

const DoctorCalendar: React.FC<DoctorCalendarProps> = ({ 
  appointments, 
  onEditAppointment, 
  onDeleteAppointment,
  onUpdateAppointment 
}) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarValue, setCalendarValue] = useState<Value>(new Date());
  const { user } = useAuth();

  // Filter appointments for the current doctor
  const doctorAppointments = appointments.filter(
    appointment => appointment.doctorId === user?.id
  );

  const getPatientName = (patientId: string): string => {
    const patient = mockPatients.find(p => p.id === patientId);
    return patient?.name || 'Unknown Patient';
  };

  const getAppointmentsForDate = (date: Date): Appointment[] => {
    return doctorAppointments.filter(appointment =>
      isSameDay(parseISO(appointment.date), date)
    );
  };

  const hasAppointments = (date: Date): boolean => {
    return getAppointmentsForDate(date).length > 0;
  };

  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'no-show': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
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

  const selectedDateAppointments = getAppointmentsForDate(selectedDate);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Calendar</h1>
        <p className="text-gray-600 mt-2">View and manage your appointment schedule</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {format(selectedDate, 'MMMM yyyy')}
              </h2>
              <div className="flex items-center space-x-2">
                <CalendarIcon className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-600">
                  {doctorAppointments.length} total appointments
                </span>
              </div>
            </div>

            <div className="calendar-container">
              <Calendar
                onChange={(value) => {
                  setCalendarValue(value);
                  if (value instanceof Date) {
                    setSelectedDate(value);
                  }
                }}
                value={calendarValue}
                locale="en-US"
                calendarType="gregory"
                tileClassName={({ date }) => {
                  const appointments = getAppointmentsForDate(date);
                  if (appointments.length === 0) return '';
                  
                  const hasScheduled = appointments.some(apt => apt.status === 'scheduled');
                  const hasCompleted = appointments.some(apt => apt.status === 'completed');
                  
                  if (hasScheduled) return 'has-scheduled-appointments';
                  if (hasCompleted) return 'has-completed-appointments';
                  return 'has-appointments';
                }}
                tileContent={({ date }) => {
                  const appointmentCount = getAppointmentsForDate(date).length;
                  if (appointmentCount > 0) {
                    return (
                      <div className="appointment-indicator">
                        <span className="appointment-count">{appointmentCount}</span>
                      </div>
                    );
                  }
                  return null;
                }}
                className="custom-calendar"
              />
            </div>
          </div>
        </div>

        {/* Daily Schedule */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {format(selectedDate, 'EEEE, MMM dd')}
              </h3>
              <span className="text-sm text-gray-500">
                {selectedDateAppointments.length} appointments
              </span>
            </div>

            {selectedDateAppointments.length === 0 ? (
              <div className="text-center py-8">
                <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No appointments scheduled</p>
                <p className="text-sm text-gray-400 mt-1">Enjoy your free day!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDateAppointments
                  .sort((a, b) => a.time.localeCompare(b.time))
                  .map((appointment) => (
                    <div 
                      key={appointment.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-gray-700">{appointment.time}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                              {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                            </span>
                            {appointment.status === 'scheduled' && (
                              <div className="flex space-x-1">
                                <button 
                                  onClick={() => handleMarkCompleted(appointment)}
                                  className="p-1 hover:bg-green-100 rounded transition-colors group"
                                  title="Mark as completed"
                                >
                                  <CheckCircle className="w-3 h-3 text-gray-400 group-hover:text-green-600" />
                                </button>
                                <button 
                                  onClick={() => handleMarkNoShow(appointment)}
                                  className="p-1 hover:bg-red-100 rounded transition-colors group"
                                  title="Mark as no-show"
                                >
                                  <XCircle className="w-3 h-3 text-gray-400 group-hover:text-red-600" />
                                </button>
                              </div>
                            )}
                            {onEditAppointment && (
                              <button 
                                onClick={() => onEditAppointment(appointment)}
                                className="p-1 hover:bg-blue-100 rounded transition-colors group"
                                title="Edit appointment"
                              >
                                <Edit className="w-3 h-3 text-gray-400 group-hover:text-blue-600" />
                              </button>
                            )}
                            {onDeleteAppointment && (
                              <button 
                                onClick={() => onDeleteAppointment(appointment.id)}
                                className="p-1 hover:bg-red-100 rounded transition-colors group"
                                title="Delete appointment"
                              >
                                <Trash2 className="w-3 h-3 text-gray-400 group-hover:text-red-600" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-700">
                          {getPatientName(appointment.patientId)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{appointment.type}</span>
                        <span className="text-sm text-gray-400">•</span>
                        <span className="text-sm text-gray-600">{appointment.duration} min</span>
                      </div>
                      
                      {appointment.notes && (
                        <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                          {appointment.notes}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">Today's Overview</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-blue-100">Total Appointments</span>
                <span className="font-semibold">
                  {getAppointmentsForDate(new Date()).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-100">Completed</span>
                <span className="font-semibold">
                  {getAppointmentsForDate(new Date()).filter(apt => apt.status === 'completed').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-100">Remaining</span>
                <span className="font-semibold">
                  {getAppointmentsForDate(new Date()).filter(apt => apt.status === 'scheduled').length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorCalendar;