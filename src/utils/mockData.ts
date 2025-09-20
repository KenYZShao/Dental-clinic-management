import { User, Clinic, Patient, Appointment, Doctor } from '../types';

export const mockClinics: Clinic[] = [
  {
    id: '1',
    name: 'Dublin City Dental',
    address: '123 Grafton Street, Dublin 2',
    phone: '+353 1 234 5678',
    email: 'info@dublincitydental.ie'
  },
  {
    id: '2',
    name: 'Southside Dental Care',
    address: '456 Ranelagh Road, Dublin 6',
    phone: '+353 1 345 6789',
    email: 'info@southsidedental.ie'
  },
  {
    id: '3',
    name: 'Northside Dental Practice',
    address: '789 Phibsborough Road, Dublin 7',
    phone: '+353 1 456 7890',
    email: 'info@northsidedental.ie'
  }
];

export const mockDoctors: Doctor[] = [
  {
    id: '1',
    name: 'Dr. Sarah O\'Connor',
    email: 'sarah.oconnor@dublincitydental.ie',
    specialization: 'General Dentistry',
    clinicId: '1'
  },
  {
    id: '2',
    name: 'Dr. Michael Walsh',
    email: 'michael.walsh@dublincitydental.ie',
    specialization: 'Orthodontics',
    clinicId: '1'
  },
  {
    id: '3',
    name: 'Dr. Emma Kelly',
    email: 'emma.kelly@southsidedental.ie',
    specialization: 'Pediatric Dentistry',
    clinicId: '2'
  }
];

export const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'John Murphy',
    email: 'john.murphy@email.com',
    phone: '+353 87 123 4567',
    dateOfBirth: '1985-03-15',
    address: '12 Temple Bar, Dublin 2',
    clinicId: '1',
    medicalHistory: 'No known allergies',
    lastVisit: '2024-11-15'
  },
  {
    id: '2',
    name: 'Mary Fitzgerald',
    email: 'mary.fitzgerald@email.com',
    phone: '+353 86 234 5678',
    dateOfBirth: '1992-07-22',
    address: '45 Stephen\'s Green, Dublin 2',
    clinicId: '1',
    medicalHistory: 'Allergic to penicillin',
    lastVisit: '2024-12-01'
  },
  {
    id: '3',
    name: 'David Ryan',
    email: 'david.ryan@email.com',
    phone: '+353 85 345 6789',
    dateOfBirth: '1978-11-08',
    address: '78 Ranelagh Village, Dublin 6',
    clinicId: '2',
    medicalHistory: 'Diabetes Type 2',
    lastVisit: '2024-11-28'
  }
];

export const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientId: '1',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0], // Today's date
    time: '09:00',
    duration: 60,
    type: 'Consultation',
    status: 'scheduled',
    notes: 'Regular checkup'
  },
  {
    id: '2',
    patientId: '2',
    doctorId: '1',
    clinicId: '1',
    date: new Date().toISOString().split('T')[0], // Today's date
    time: '10:30',
    duration: 90,
    type: 'Orthodontic Treatment',
    status: 'completed',
    notes: 'Braces adjustment'
  },
  {
    id: '3',
    patientId: '3',
    doctorId: '1',
    clinicId: '2',
    date: new Date().toISOString().split('T')[0], // Today's date
    time: '14:00',
    duration: 45,
    type: 'Cleaning',
    status: 'scheduled',
    notes: 'Deep cleaning completed'
  }
];

export const getCurrentUser = (): User => {
  // Mock current user - in real app this would come from authentication
  return {
    id: '1',
    name: 'Dr. Sarah O\'Connor',
    email: 'sarah.oconnor@dublincitydental.ie',
    role: 'doctor',
    clinicId: '1'
  };
};
// Dummy users for login testing
export const dummyUsers = {
  admin: {
    email: 'admin@dublincitydental.ie',
    password: 'admin123',
    user: {
      id: 'admin-1',
      name: 'Admin Manager',
      email: 'admin@dublincitydental.ie',
      role: 'admin' as const,
      clinicId: '1'
    }
  },
  doctor: {
    email: 'doctor@dublincitydental.ie',
    password: 'doctor123',
    user: {
      id: '1',
      name: 'Dr. Sarah O\'Connor',
      email: 'doctor@dublincitydental.ie',
      role: 'doctor' as const,
      clinicId: '1'
    }
  },
  receptionist: {
    email: 'receptionist@dublincitydental.ie',
    password: 'receptionist123',
    user: {
      id: 'receptionist-1',
      name: 'Mary Johnson',
      email: 'receptionist@dublincitydental.ie',
      role: 'receptionist' as const,
      clinicId: '1'
    }
  }
};
