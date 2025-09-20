import React, { useState } from 'react';
import { Stethoscope, Mail, Lock, UserCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'doctor' | 'receptionist'>('doctor');
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password, role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">DentalCare System</h2>
          <p className="mt-2 text-gray-600">Sign in to manage your dental practice</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Role
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['admin', 'doctor', 'receptionist'] as const).map((roleOption) => (
                  <button
                    key={roleOption}
                    type="button"
                    onClick={() => setRole(roleOption)}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      role === roleOption
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <UserCheck className="w-5 h-5 mx-auto mb-1" />
                    <span className="text-xs font-medium capitalize">{roleOption}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <div className="text-sm text-gray-600 space-y-2">
              <p className="font-medium">Demo Credentials:</p>
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div 
                  className="bg-blue-50 p-2 rounded cursor-pointer hover:bg-blue-100 transition-colors"
                  onClick={() => {
                    setRole('admin');
                    setEmail('admin@dublincitydental.ie');
                    setPassword('admin123');
                  }}
                >
                  <strong>Admin:</strong> admin@dublincitydental.ie / admin123
                </div>
                <div 
                  className="bg-green-50 p-2 rounded cursor-pointer hover:bg-green-100 transition-colors"
                  onClick={() => {
                    setRole('doctor');
                    setEmail('doctor@dublincitydental.ie');
                    setPassword('doctor123');
                  }}
                >
                  <strong>Doctor:</strong> doctor@dublincitydental.ie / doctor123
                </div>
                <div 
                  className="bg-orange-50 p-2 rounded cursor-pointer hover:bg-orange-100 transition-colors"
                  onClick={() => {
                    setRole('receptionist');
                    setEmail('receptionist@dublincitydental.ie');
                    setPassword('receptionist123');
                  }}
                >
                  <strong>Receptionist:</strong> receptionist@dublincitydental.ie / receptionist123
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Click on any credential box to auto-fill</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;