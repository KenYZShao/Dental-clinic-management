import React, { useState } from 'react';
import { X, Calendar, Clock, Save, User } from 'lucide-react';
import { Patient, Appointment } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../hooks/useAuth';

interface ScheduleFollowupModalProps {
  patient: Patient;
  currentAppointment: Appointment;
  appointments: Appointment[];
  onScheduleFollowup: (appointment: Appointment) => void;
  onClose: () => void;
}

const ScheduleFollowupModal: React.FC<ScheduleFollowupModalProps> = ({ 
  patient, 
  currentAppointment,
  appointments,
  onScheduleFollowup, 
  onClose 
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    duration: 60,
    type: 'Follow-up',
    notes: `Follow-up for ${currentAppointment.type} on ${new Date(currentAppointment.date).toLocaleDateString()}`
  });

  const appointmentTypes = [
    'Follow-up',
    'Consultation',
    'Cleaning',
    'Filling',
    'Root Canal',
    'Extraction',
    'Orthodontic Treatment',
    'Whitening',
    'Crown/Bridge'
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

  // Check if a time slot conflicts with existing appointments
  const isTimeSlotBooked = (time: string): boolean => {
    if (!formData.date || !user?.id) return false;
    
    const selectedTimeMinutes = timeToMinutes(time);
    const selectedDuration = formData.duration;
    const selectedEndTime = selectedTimeMinutes + selectedDuration;
    
    return appointments.some(appointment => {
      if (appointment.doctorId !== user.id ||
          appointment.date !== formData.date ||
          appointment.status === 'cancelled') {
        return false;
      }
      
      const appointmentStartMinutes = timeToMinutes(appointment.time);
      const appointmentEndMinutes = appointmentStartMinutes + appointment.duration;
      
      // Check if the time slots overlap
      const newStartsBeforeExistingEnds = selectedTimeMinutes < appointmentEndMinutes;
      const newEndsAfterExistingStarts = selectedEndTime > appointmentStartMinutes;
      
      return newStartsBeforeExistingEnds && newEndsAfterExistingStarts;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isTimeSlotBooked(formData.time)) {
      alert('This time slot is no longer available. Please select a different time.');
      return;
    }
    
    const followupAppointment: Appointment = {
      id: uuidv4(),
      patientId: patient.id,
      doctorId: user?.id || currentAppointment.doctorId,
      clinicId: currentAppointment.clinicId,
      date: formData.date,
      time: formData.time,
      duration: formData.duration,
      type: formData.type,
      status: 'scheduled',
      notes: formData.notes
    };
    
    onScheduleFollowup(followupAppointment);
    alert('Follow-up appointment scheduled successfully!');
    onClose();
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Schedule Follow-up</h2>
              <p className="text-gray-600">Book a follow-up appointment for {patient.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-50 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Patient Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {patient.name.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                <p className="text-sm text-gray-600">{patient.phone} • {patient.email}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                  min={minDate}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="">Select time</option>
                  {timeSlots.map(time => {
                    const isBooked = isTimeSlotBooked(time);
                    return (
                      <option 
                        key={time} 
                        value={time}
                        disabled={isBooked}
                        style={{ color: isBooked ? '#9ca3af' : 'inherit' }}
                      >
                        {time} {isBooked ? '(Booked)' : ''}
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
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
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Add any notes for the follow-up appointment..."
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
              <button
                type="submit"
                disabled={!formData.time || isTimeSlotBooked(formData.time)}
                className={`px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                  !formData.time || isTimeSlotBooked(formData.time)
                    ? 'bg-gray-400 cursor-not-allowed text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                <Save className="w-4 h-4" />
                <span>Schedule Follow-up</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ScheduleFollowupModal;