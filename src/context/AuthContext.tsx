import React, { createContext, useContext, useState } from 'react';

export type PortalRole = 'citizen' | 'shopkeeper' | 'admin';

export interface AuthUser {
  role: PortalRole;
  name: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  login: (role: PortalRole, name: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('parkwise_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (role: PortalRole, name: string, email: string) => {
    const next = { role, name: name.trim() || role.toUpperCase(), email: email.trim() };
    setUser(next);
    localStorage.setItem('parkwise_auth_user', JSON.stringify(next));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('parkwise_auth_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
