'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  roles: string[];
  permissions: string[];
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, profile: UserProfile) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Determine Auth state on mount
    const token = localStorage.getItem('freshflow_jwt');
    const savedUser = localStorage.getItem('freshflow_user');
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('freshflow_jwt');
        localStorage.removeItem('freshflow_user');
      }
    }
    
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;

    // Strict navigation guard
    if (!user && pathname !== '/login') {
      router.push('/login');
    } else if (user && pathname === '/login') {
      router.push('/dashboard');
    }
  }, [user, isLoading, pathname, router]);

  const login = (token: string, profile: UserProfile) => {
    localStorage.setItem('freshflow_jwt', token);
    localStorage.setItem('freshflow_user', JSON.stringify(profile));
    setUser(profile);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('freshflow_jwt');
    localStorage.removeItem('freshflow_user');
    setUser(null);
    router.push('/login');
  };

  const hasPermission = (permission: string) => {
    if (!user) return false;
    // Admins have wildcard permissions
    if (user.roles.includes('SYSTEM_ADMIN')) return true;
    return user.permissions.includes(permission);
  };

  const hasRole = (role: string) => {
    if (!user) return false;
    return user.roles.includes(role);
  };

  // Prevent flashing protected routes before auth state resolves
  if (isLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-slate-400 text-sm font-medium animate-pulse">Initializing Auth...</div>
    </div>;
  }

  // Prevent rendering if not logged in and not on login page
  if (!user && pathname !== '/login') {
    return null; 
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, hasPermission, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
