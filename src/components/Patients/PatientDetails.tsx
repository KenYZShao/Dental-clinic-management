import React from 'react';
import { X, User, Mail, Phone, Calendar, MapPin, FileText, Clock, Stethoscope } from 'lucide-react';
import { Patient, Appointment } from '../../types';
import { format, calculateAge } from 'date-fns';
import { mockDoctors } from '../../utils/mockData';

interface PatientDetailsProps {
  patient: Patient;
  appointments: Appointment[];
  onClose: () => void;
}

const PatientDetails: React.FC<PatientDetailsProps> = ({ patient, appointments, onClose }) => {
  // Get all appointments for this patient, sorted by date (most recent first)
  const patientAppointments = appointments
    .filter(apt => apt.patientId === patient.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getDoctorName = (doctorId: string): string => {
    const doctor = mockDoctors.find(d => d.id === doctorId);
    return doctor?.name || 'Unknown Doctor';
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

  const calculatePatientAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const completedAppointments = patientAppointments.filter(apt => apt.status === 'completed');
  const upcomingAppointments = patientAppointments.filter(apt => apt.status === 'scheduled');
  const totalVisits = completedAppointments.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[95vh] overflow-y-auto my-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-2xl">
                {patient.name.charAt(0)}
              </span>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{patient.name}</h2>
              <p className="text-gray-600">Patient Details & History</p>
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
          {/* Patient Information */}
          <div className="lg:col-span-1 space-y-6">
            {/* Basic Info */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-blue-600" />
                Personal Information
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{patient.email}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{patient.phone}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    {format(new Date(patient.dateOfBirth), 'MMM dd, yyyy')} 
                    <span className="ml-2 text-gray-500">({calculatePatientAge(patient.dateOfBirth)} years old)</span>
                  </span>
                </div>
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                  <span className="text-sm text-gray-600">{patient.address}</span>
                </div>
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

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Patient Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-blue-100">Total Visits</span>
                  <span className="font-semibold">{totalVisits}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Upcoming Appointments</span>
                  <span className="font-semibold">{upcomingAppointments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Last Visit</span>
                  <span className="font-semibold">
                    {patient.lastVisit ? format(new Date(patient.lastVisit), 'MMM dd, yyyy') : 'Never'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-100">Patient Since</span>
                  <span className="font-semibold">
                    {completedAppointments.length > 0 
                      ? format(new Date(completedAppointments[completedAppointments.length - 1].date), 'MMM yyyy')
                      : 'New Patient'
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment History */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-blue-600" />
                  Appointment History
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({patientAppointments.length} total)
                  </span>
                </h3>
              </div>

              {patientAppointments.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No appointments found</p>
                  <p className="text-sm text-gray-400 mt-1">This patient hasn't had any appointments yet</p>
                </div>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  <div className="divide-y divide-gray-200">
                    {patientAppointments.map((appointment, index) => (
                      <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 font-semibold text-sm">
                                #{patientAppointments.length - index}
                              </span>
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="text-lg font-semibold text-gray-900">
                                  {format(new Date(appointment.date), 'EEEE, MMMM dd, yyyy')}
                                </h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                                </span>
                              </div>
                              <div className="flex items-center space-x-4 text-sm text-gray-600">
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{appointment.time}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Stethoscope className="w-4 h-4" />
                                  <span>{getDoctorName(appointment.doctorId)}</span>
                                </div>
                                <span>•</span>
                                <span>{appointment.duration} minutes</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium text-gray-900 mb-1">
                              {appointment.type}
                            </div>
                            {appointment.status === 'completed' && (
                              <div className="text-xs text-green-600 font-medium">
                                ✓ Completed
                              </div>
                            )}
                          </div>
                        </div>

                        {appointment.notes && (
                          <div className="ml-13 bg-gray-50 rounded-lg p-3 border-l-4 border-blue-200">
                            <div className="flex items-start space-x-2">
                              <FileText className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm font-medium text-gray-700 mb-1">Treatment Notes:</p>
                                <p className="text-sm text-gray-600">{appointment.notes}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {index < patientAppointments.length - 1 && (
                          <div className="mt-4 border-b border-gray-100"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientDetails;