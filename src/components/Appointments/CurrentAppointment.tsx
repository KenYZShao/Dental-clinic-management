import React, { useState } from 'react';
import { X, Clock, User, FileText, CheckCircle, Save, Calendar } from 'lucide-react';
import { Appointment, Patient } from '../../types';
import { format } from 'date-fns';
import { mockPatients, mockDoctors } from '../../utils/mockData';
import PatientHistoryModal from './PatientHistoryModal';
import ScheduleFollowupModal from './ScheduleFollowupModal';
import SendReminderModal from './SendReminderModal';

interface CurrentAppointmentProps {
  appointment: Appointment;
  onUpdateAppointment: (appointment: Appointment) => void;
  onAddAppointment?: (appointment: Appointment) => void;
  appointments?: Appointment[];
  onClose: () => void;
}

const CurrentAppointment: React.FC<CurrentAppointmentProps> = ({ 
  appointment, 
  onUpdateAppointment, 
  onAddAppointment,
  appointments = [],
  onClose 
}) => {
  const [notes, setNotes] = useState(appointment.notes || '');
  const [isCompleting, setIsCompleting] = useState(false);
  const [showPatientHistory, setShowPatientHistory] = useState(false);
  const [showScheduleFollowup, setShowScheduleFollowup] = useState(false);
  const [showSendReminder, setShowSendReminder] = useState(false);

  const getPatientName = (patientId: string): string => {
    const patient = mockPatients.find(p => p.id === patientId);
    return patient?.name || 'Unknown Patient';
  };

  const getDoctorName = (doctorId: string): string => {
    const doctor = mockDoctors.find(d => d.id === doctorId);
    return doctor?.name || 'Unknown Doctor';
  };

  const getPatient = (patientId: string): Patient | undefined => {
    return mockPatients.find(p => p.id === patientId);
  };

  const handleSaveNotes = () => {
    const updatedAppointment: Appointment = {
      ...appointment,
      notes: notes
    };
    onUpdateAppointment(updatedAppointment);
    alert('Notes saved successfully!');
  };

  const handleMarkCompleted = () => {
    setIsCompleting(true);
    const updatedAppointment: Appointment = {
      ...appointment,
      status: 'completed',
      notes: notes
    };
    onUpdateAppointment(updatedAppointment);
    setTimeout(() => {
      setIsCompleting(false);
      onClose();
    }, 1000);
  };

  const handleMarkNoShow = () => {
    const updatedAppointment: Appointment = {
      ...appointment,
      status: 'no-show',
      notes: notes
    };
    onUpdateAppointment(updatedAppointment);
    onClose();
  };

  const handleScheduleFollowup = (followupAppointment: Appointment) => {
    if (onAddAppointment) {
      onAddAppointment(followupAppointment);
    }
  };

  const handleSendReminder = (method: string, message: string) => {
    // In a real app, this would integrate with email/SMS services
    console.log(`Sending ${method} reminder:`, message);
  };

  const patient = getPatient(appointment.patientId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Current Appointment</h2>
              <p className="text-gray-600">Manage appointment details and completion</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-50 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Appointment Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Appointment Info */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-600" />
                Appointment Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Patient</label>
                  <p className="text-lg font-semibold text-gray-900">{getPatientName(appointment.patientId)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Doctor</label>
                  <p className="text-lg font-semibold text-gray-900">{getDoctorName(appointment.doctorId)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Date & Time</label>
                  <p className="text-lg font-semibold text-gray-900">
                    {format(new Date(appointment.date), 'EEEE, MMM dd, yyyy')} at {appointment.time}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Type & Duration</label>
                  <p className="text-lg font-semibold text-gray-900">
                    {appointment.type} ({appointment.duration} min)
                  </p>
                </div>
              </div>
            </div>

            {/* Treatment Notes */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2 text-green-600" />
                Treatment Notes
              </h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="Add treatment notes, observations, recommendations, or any other relevant information..."
              />
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSaveNotes}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Notes</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Complete Appointment</h3>
              <div className="flex space-x-4">
                <button
                  onClick={handleMarkCompleted}
                  disabled={isCompleting}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-6 rounded-lg font-semibold transition-colors ${
                    isCompleting
                      ? 'bg-green-400 text-white cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>{isCompleting ? 'Completing...' : 'Mark as Completed'}</span>
                </button>
                <button
                  onClick={handleMarkNoShow}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-lg font-semibold transition-colors"
                >
                  Mark as No Show
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-3 text-center">
                Marking as completed will save all notes and update the appointment status.
              </p>
            </div>
          </div>

          {/* Patient Information Sidebar */}
          {patient && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-lg">
                      {patient.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{patient.name}</h3>
                    <p className="text-sm text-gray-600">{patient.phone}</p>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium text-gray-700">Email:</span> {patient.email}</p>
                  <p><span className="font-medium text-gray-700">DOB:</span> {format(new Date(patient.dateOfBirth), 'MMM dd, yyyy')}</p>
                  <p><span className="font-medium text-gray-700">Address:</span> {patient.address}</p>
                </div>
              </div>

              {/* Medical History */}
              {patient.medicalHistory && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Medical History
                  </h3>
                  <p className="text-sm text-yellow-700">{patient.medicalHistory}</p>
                </div>
              )}

              {/* Quick Actions */}
              <div className="bg-gray-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => setShowPatientHistory(true)}
                    className="w-full text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm font-medium text-gray-700 transition-colors"
                  >
                    View Patient History
                  </button>
                  <button 
                    onClick={() => setShowScheduleFollowup(true)}
                    className="w-full text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm font-medium text-gray-700 transition-colors"
                  >
                    Schedule Follow-up
                  </button>
                  <button 
                    onClick={() => setShowSendReminder(true)}
                    className="w-full text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm font-medium text-gray-700 transition-colors"
                  >
                    Send Reminder
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Patient History Modal */}
      {showPatientHistory && patient && (
        <PatientHistoryModal
          patient={patient}
          appointments={appointments}
          onClose={() => setShowPatientHistory(false)}
        />
      )}

      {/* Schedule Follow-up Modal */}
      {showScheduleFollowup && patient && (
        <ScheduleFollowupModal
          patient={patient}
          currentAppointment={appointment}
          appointments={appointments}
          onScheduleFollowup={handleScheduleFollowup}
          onClose={() => setShowScheduleFollowup(false)}
        />
      )}

      {/* Send Reminder Modal */}
      {showSendReminder && patient && (
        <SendReminderModal
          patient={patient}
          appointment={appointment}
          onSendReminder={handleSendReminder}
          onClose={() => setShowSendReminder(false)}
        />
      )}
    </div>
  );
};

export default CurrentAppointment;