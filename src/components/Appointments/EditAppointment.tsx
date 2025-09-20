import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Stethoscope, FileText, Save, X, History } from 'lucide-react';
import { mockDoctors } from '../../utils/mockData';
import { Patient, Appointment } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { format } from 'date-fns';

interface EditAppointmentProps {
  appointment: Appointment;
  patients: Patient[];
  appointments: Appointment[];
  onUpdateAppointment: (appointment: Appointment) => void;
  onClose: () => void;
}

const EditAppointment: React.FC<EditAppointmentProps> = ({ 
  appointment, 
  patients, 
  appointments,
  onUpdateAppointment, 
  onClose 
}) => {
  const { user } = useAuth();
  const isCompleted = appointment.status === 'completed';
  const [formData, setFormData] = useState({
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    date: appointment.date,
    time: appointment.time,
    duration: appointment.duration,
    type: appointment.type,
    status: appointment.status,
    notes: appointment.notes || ''
  });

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

  const statusOptions = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'no-show', label: 'No Show' }
  ];

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30'
  ];

  // Helper function to convert time string to minutes since midnight
  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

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

  // Check if a time slot conflicts with existing appointments (excluding current appointment)
  const isTimeSlotBooked = (time: string): boolean => {
    if (!formData.date || !formData.doctorId) return false;
    
    const selectedTimeMinutes = timeToMinutes(time);
    const selectedDuration = formData.duration;
    const selectedEndTime = selectedTimeMinutes + selectedDuration;
    
    return appointments.some(apt => {
      // Skip the current appointment being edited
      if (apt.id === appointment.id) return false;
      
      if (apt.doctorId !== formData.doctorId ||
          apt.date !== formData.date ||
          apt.status === 'cancelled') {
        return false;
      }
      
      const appointmentStartMinutes = timeToMinutes(apt.time);
      const appointmentEndMinutes = appointmentStartMinutes + apt.duration;
      
      // Check if the time slots overlap
      const newStartsBeforeExistingEnds = selectedTimeMinutes < appointmentEndMinutes;
      const newEndsAfterExistingStarts = selectedEndTime > appointmentStartMinutes;
      
      return newStartsBeforeExistingEnds && newEndsAfterExistingStarts;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if the selected time is available (excluding current appointment)
    if (isTimeSlotBooked(formData.time)) {
      alert('This time slot is no longer available. Please select a different time.');
      return;
    }
    
    const updatedAppointment: Appointment = {
      ...appointment,
      ...formData
    };
    
    onUpdateAppointment(updatedAppointment);
    onClose();
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getPatientHistory = (): Appointment[] => {
    if (!formData.patientId) return [];
    return appointments
      .filter(apt => apt.patientId === formData.patientId && apt.status === 'completed' && apt.id !== appointment.id)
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

  const patientHistory = getPatientHistory();
  const selectedPatient = getSelectedPatient();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[95vh] overflow-y-auto my-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {isCompleted ? 'View Appointment' : 'Edit Appointment'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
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
                    disabled={isCompleted}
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
                      disabled={isCompleted}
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
                    disabled={isCompleted}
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
                    disabled={isCompleted}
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
                </div>

                {/* Appointment Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Appointment Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleInputChange('type', e.target.value)}
                    disabled={isCompleted}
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
                    disabled={isCompleted}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={90}>1.5 hours</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value as Appointment['status'])}
                    disabled={isCompleted}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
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
                  disabled={isCompleted}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add any special notes or instructions..."
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                {!isCompleted && (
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
                    <span>Update Appointment</span>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Patient History Sidebar */}
          {selectedPatient && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="bg-gray-50 rounded-xl p-6">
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
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <History className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Visit History</h3>
                </div>
                
                {patientHistory.length === 0 ? (
                  <div className="text-center py-6">
                    <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No previous visits</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {patientHistory.map((historyAppointment) => (
                      <div key={historyAppointment.id} className="bg-white border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">
                            {format(new Date(historyAppointment.date), 'MMM dd, yyyy')}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(historyAppointment.status)}`}>
                            {historyAppointment.status.charAt(0).toUpperCase() + historyAppointment.status.slice(1)}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p><strong>Type:</strong> {historyAppointment.type}</p>
                          <p><strong>Time:</strong> {historyAppointment.time} ({historyAppointment.duration} min)</p>
                          {historyAppointment.notes && (
                            <p className="mt-2 bg-gray-50 p-2 rounded text-xs">
                              <strong>Notes:</strong> {historyAppointment.notes}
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
    </div>
  );
};

export default EditAppointment;