import { useState, useEffect, createContext, useContext } from 'react';
import { User } from '../types';
import { getCurrentUser, dummyUsers } from '../utils/mockData';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate auth check
    setTimeout(() => {
      setUser(getCurrentUser());
      setIsLoading(false);
    }, 1000);
  }, []);

  const login = async (email: string, password: string, role: string) => {
    setIsLoading(true);
    
    // Check dummy users for authentication
    setTimeout(() => {
      const dummyUser = Object.values(dummyUsers).find(
        user => user.email === email && user.password === password && user.user.role === role
      );
      
      if (dummyUser) {
        setUser(dummyUser.user);
        localStorage.setItem('user', JSON.stringify(dummyUser.user));
      } else {
        // If no dummy user matches, create a generic user (for demo purposes)
        const mockUser: User = {
          id: `${role}-demo`,
          name: role === 'admin' ? 'Demo Admin' : role === 'doctor' ? 'Demo Doctor' : 'Demo Receptionist',
          email,
          role: role as User['role'],
          clinicId: '1'
        };
        setUser(mockUser);
        localStorage.setItem('user', JSON.stringify(mockUser));
      }
      setIsLoading(false);
    }, 1500);
  };

  const logout = () => {
    setUser(null);
    // Clear any stored auth data if using localStorage/sessionStorage
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
  };

  return { user, login, logout, isLoading };
};