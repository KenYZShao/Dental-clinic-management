import React, { useState } from 'react';
import { X, Send, MessageSquare, Mail, Phone, Clock } from 'lucide-react';
import { Patient, Appointment } from '../../types';
import { format } from 'date-fns';

interface SendReminderModalProps {
  patient: Patient;
  appointment: Appointment;
  onSendReminder: (method: string, message: string) => void;
  onClose: () => void;
}

const SendReminderModal: React.FC<SendReminderModalProps> = ({ 
  patient, 
  appointment, 
  onSendReminder, 
  onClose 
}) => {
  const [reminderMethod, setReminderMethod] = useState<'email' | 'sms' | 'both'>('email');
  const [customMessage, setCustomMessage] = useState('');
  const [useTemplate, setUseTemplate] = useState(true);

  const defaultMessage = `Dear ${patient.name},

This is a friendly reminder about your upcoming appointment:

Date: ${format(new Date(appointment.date), 'EEEE, MMMM dd, yyyy')}
Time: ${appointment.time}
Type: ${appointment.type}
Duration: ${appointment.duration} minutes

Please arrive 15 minutes early for check-in. If you need to reschedule or cancel, please contact us at least 24 hours in advance.

Thank you,
DentalCare Team`;

  const handleSendReminder = () => {
    const message = useTemplate ? defaultMessage : customMessage;
    
    if (!useTemplate && !customMessage.trim()) {
      alert('Please enter a custom message or use the default template.');
      return;
    }

    onSendReminder(reminderMethod, message);
    
    // Show success message
    const methodText = reminderMethod === 'both' ? 'email and SMS' : reminderMethod;
    alert(`Reminder sent successfully via ${methodText}!`);
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-yellow-50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <Send className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Send Reminder</h2>
              <p className="text-gray-600">Send appointment reminder to {patient.name}</p>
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
          {/* Appointment Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Appointment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Patient:</span>
                <span className="ml-2 text-gray-600">{patient.name}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Phone:</span>
                <span className="ml-2 text-gray-600">{patient.phone}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Email:</span>
                <span className="ml-2 text-gray-600">{patient.email}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Date:</span>
                <span className="ml-2 text-gray-600">
                  {format(new Date(appointment.date), 'MMM dd, yyyy')}
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Time:</span>
                <span className="ml-2 text-gray-600">{appointment.time}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Type:</span>
                <span className="ml-2 text-gray-600">{appointment.type}</span>
              </div>
            </div>
          </div>

          {/* Reminder Method */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Reminder Method
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setReminderMethod('email')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  reminderMethod === 'email'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Mail className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Email</span>
              </button>
              <button
                type="button"
                onClick={() => setReminderMethod('sms')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  reminderMethod === 'sms'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <MessageSquare className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">SMS</span>
              </button>
              <button
                type="button"
                onClick={() => setReminderMethod('both')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  reminderMethod === 'both'
                    ? 'border-orange-500 bg-orange-50 text-orange-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex justify-center space-x-1 mb-2">
                  <Mail className="w-5 h-5" />
                  <MessageSquare className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">Both</span>
              </button>
            </div>
          </div>

          {/* Message Template Toggle */}
          <div className="mb-4">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="useTemplate"
                checked={useTemplate}
                onChange={(e) => setUseTemplate(e.target.checked)}
                className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
              />
              <label htmlFor="useTemplate" className="text-sm font-medium text-gray-700">
                Use default template
              </label>
            </div>
          </div>

          {/* Message Content */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message Content
            </label>
            {useTemplate ? (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-medium text-gray-700">Default Template</span>
                </div>
                <pre className="text-sm text-gray-600 whitespace-pre-wrap font-sans">
                  {defaultMessage}
                </pre>
              </div>
            ) : (
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={8}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Enter your custom reminder message..."
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSendReminder}
              className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Send Reminder</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendReminderModal;