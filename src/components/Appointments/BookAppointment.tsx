import React, { useState } from 'react';
import { Calendar, Clock, User, Stethoscope, FileText, Save, History } from 'lucide-react';
import { mockDoctors } from '../../utils/mockData';
import { Patient, Appointment } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../hooks/useAuth';
import { format } from 'date-fns';

interface BookAppointmentProps {
  patients: Patient[];
  onAddAppointment: (appointment: Appointment) => void;
  appointments: Appointment[];
}

const BookAppointment: React.FC<BookAppointmentProps> = ({ patients, onAddAppointment, appointments }) => {
  const { user } = useAuth();
  
  // Check if there's a pre-selected patient from navigation
  const preSelectedPatientId = sessionStorage.getItem('selectedPatientId');
  
  const [formData, setFormData] = useState({
    patientId: preSelectedPatientId || '',
    doctorId: user?.role === 'doctor' ? user.id : '',
    date: '',
    time: '',
    duration: 60,
    type: 'Consultation',
    notes: ''
  });
  const [showPatientHistory, setShowPatientHistory] = useState(false);

  // Clear the pre-selected patient ID and show history if patient was pre-selected
  React.useEffect(() => {
    if (preSelectedPatientId) {
      setShowPatientHistory(true);
      sessionStorage.removeItem('selectedPatientId');
    }
  }, [preSelectedPatientId]);

  const appointmentTypes = [
    'Consultation',
    'Cleaning',
    'Filling',
    'Root Canal',
    'Extraction',
    'Orthodontic Treatment',
    'Whitening',
    'Crown/Bridge',
    'Emergency'
  ];

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30'
  ];

  // Helper function to check if a time slot has passed for today
  const hasTimePassed = (timeSlot: string): boolean => {
    if (!formData.date) return false;
    
    const selectedDate = new Date(formData.date);
    const today = new Date();
    
    // Only filter for current day
    if (selectedDate.toDateString() !== today.toDateString()) {
      return false;
    }
    
    const [hours, minutes] = timeSlot.split(':').map(Number);
    const slotTime = new Date();
    slotTime.setHours(hours, minutes, 0, 0);
    
    return slotTime < today;
  };

  // Helper function to convert time string to minutes since midnight
  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Helper function to convert minutes since midnight back to time string
  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  // Check if a time slot conflicts with existing appointments (considering duration)
  const isTimeSlotBooked = (time: string): boolean => {
    if (!formData.date || !formData.doctorId) return false;
    
    const selectedTimeMinutes = timeToMinutes(time);
    const selectedDuration = formData.duration;
    const selectedEndTime = selectedTimeMinutes + selectedDuration;
    
    // Debug: Find conflicting appointments for this time slot
    const conflictingAppointments = appointments.filter(appointment => {
      if (appointment.doctorId !== formData.doctorId ||
          appointment.date !== formData.date ||
          appointment.status === 'cancelled') {
        return false;
      }
      
      const appointmentStartMinutes = timeToMinutes(appointment.time);
      const appointmentEndMinutes = appointmentStartMinutes + appointment.duration;
      
      const newStartsBeforeExistingEnds = selectedTimeMinutes < appointmentEndMinutes;
      const newEndsAfterExistingStarts = selectedEndTime > appointmentStartMinutes;
      
      return newStartsBeforeExistingEnds && newEndsAfterExistingStarts;
    });
    
    return appointments.some(appointment => {
      if (appointment.doctorId !== formData.doctorId ||
          appointment.date !== formData.date ||
          appointment.status === 'cancelled') {
        return false;
      }
      
      const appointmentStartMinutes = timeToMinutes(appointment.time);
      const appointmentEndMinutes = appointmentStartMinutes + appointment.duration;
      
      // Check if the time slots overlap
      // New appointment overlaps with existing if:
      // 1. New appointment starts before existing ends AND
      // 2. New appointment ends after existing starts
      const newStartsBeforeExistingEnds = selectedTimeMinutes < appointmentEndMinutes;
      const newEndsAfterExistingStarts = selectedEndTime > appointmentStartMinutes;
      
      return newStartsBeforeExistingEnds && newEndsAfterExistingStarts;
    });
  };

  // Get available time slots (not booked)
  const getAvailableTimeSlots = (): string[] => {
    return timeSlots.filter(time => !isTimeSlotBooked(time) && !hasTimePassed(time));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Double-check if the selected time is still available
    if (isTimeSlotBooked(formData.time)) {
      alert('This time slot is no longer available. Please select a different time.');
      return;
    }
    
    const newAppointment: Appointment = {
      id: uuidv4(),
      ...formData,
      clinicId: '1',
      status: 'scheduled'
    };
    
    // Add appointment to the state
    onAddAppointment(newAppointment);
    
    // Show success message
    alert('Appointment booked successfully!');
    
    // Reset form
    setFormData({
      patientId: '',
      doctorId: user?.role === 'doctor' ? user.id : '',
      date: '',
      time: '',
      duration: 60,
      type: 'Consultation',
      notes: ''
    });
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Show patient history when patient is selected
    if (field === 'patientId' && value) {
      setShowPatientHistory(true);
    } else if (field === 'patientId' && !value) {
      setShowPatientHistory(false);
    }
  };

  const getPatientHistory = (): Appointment[] => {
    if (!formData.patientId) return [];
    return appointments
      .filter(apt => apt.patientId === formData.patientId && apt.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getSelectedPatient = (): Patient | undefined => {
    return patients.find(p => p.id === formData.patientId);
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

  const availableTimeSlots = getAvailableTimeSlots();
  const patientHistory = getPatientHistory();
  const selectedPatient = getSelectedPatient();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Book New Appointment</h1>
        <p className="text-gray-600 mt-2">Schedule a new appointment for a patient</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className={`${showPatientHistory ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Patient Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="w-4 h-4 inline mr-2" />
                    Patient
                  </label>
                  <select
                    value={formData.patientId}
                    onChange={(e) => handleInputChange('patientId', e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a patient</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name} - {patient.phone}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Doctor Selection */}
                {user?.role !== 'doctor' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Stethoscope className="w-4 h-4 inline mr-2" />
                      Doctor
                    </label>
                    <select
                      value={formData.doctorId}
                      onChange={(e) => handleInputChange('doctorId', e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a doctor</option>
                      {mockDoctors.map(doctor => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialization}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="w-4 h-4 inline mr-2" />
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="w-4 h-4 inline mr-2" />
                    Time
                  </label>
                  <select
                    value={formData.time}
                    onChange={(e) => handleInputChange('time', e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select time</option>
                    {timeSlots.map(time => {
                      const isBooked = isTimeSlotBooked(time);
                      const isPast = hasTimePassed(time);
                      const isDisabled = isBooked || isPast;
                      return (
                        <option 
                          key={time} 
                          value={time}
                          disabled={isDisabled}
                          style={{ color: isDisabled ? '#9ca3af' : 'inherit' }}
                        >
                          {time} {isBooked ? '(Booked)' : isPast ? '(Past)' : ''}
                        </option>
                      );
                    })}
                  </select>
                  {formData.date && formData.doctorId && availableTimeSlots.length === 0 && (
                    <p className="text-sm text-red-600 mt-1">
                      No available time slots for this date. Please select a different date.
                    </p>
                  )}
                  {formData.date && formData.doctorId && availableTimeSlots.length > 0 && (
                    <p className="text-sm text-green-600 mt-1">
                      {availableTimeSlots.length} time slots available
                    </p>
                  )}
                </div>

                {/* Appointment Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Appointment Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleInputChange('type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {appointmentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (minutes)
                  </label>
                  <select
                    value={formData.duration}
                    onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={90}>1.5 hours</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-2" />
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add any special notes or instructions..."
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!formData.time || isTimeSlotBooked(formData.time)}
                  className={`px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                    !formData.time || isTimeSlotBooked(formData.time)
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  <span>Book Appointment</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Patient History Sidebar */}
        {showPatientHistory && selectedPatient && (
          <div className="space-y-6">
            {/* Patient Info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {selectedPatient.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedPatient.name}</h3>
                  <p className="text-sm text-gray-600">{selectedPatient.phone}</p>
                </div>
              </div>
              
              {selectedPatient.medicalHistory && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm font-medium text-yellow-800 mb-1">Medical History:</p>
                  <p className="text-sm text-yellow-700">{selectedPatient.medicalHistory}</p>
                </div>
              )}
            </div>

            {/* Patient History */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <History className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">Visit History</h3>
              </div>
              
              {patientHistory.length === 0 ? (
                <div className="text-center py-6">
                  <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No previous visits</p>
                  <p className="text-sm text-gray-400 mt-1">This will be the first appointment</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {patientHistory.map((appointment) => (
                    <div key={appointment.id} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {format(new Date(appointment.date), 'MMM dd, yyyy')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                          {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p><strong>Type:</strong> {appointment.type}</p>
                        <p><strong>Time:</strong> {appointment.time} ({appointment.duration} min)</p>
                        {appointment.notes && (
                          <p className="mt-2 bg-gray-50 p-2 rounded text-xs">
                            <strong>Notes:</strong> {appointment.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointment;