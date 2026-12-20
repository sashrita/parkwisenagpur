import React, { createContext, useContext, useState } from 'react';

export type PortalRole = 'citizen' | 'shopkeeper' | 'admin';

export interface AuthUser {
  role: PortalRole;
  username: string;
  password?: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  registeredAt?: string;
}

const DEFAULT_USERS: AuthUser[] = [
  {
    role: 'citizen',
    username: 'citizen1',
    password: 'citizenPass',
    name: 'Citizen One',
    firstName: 'Citizen',
    lastName: 'One',
    email: 'citizen1@parkwise.nagpur.gov.in',
    phone: '+91 98230 11111',
    registeredAt: 'Default',
  },
  {
    role: 'shopkeeper',
    username: 'shopkeeper1',
    password: 'shopPass',
    name: 'Shopkeeper One',
    firstName: 'Shopkeeper',
    lastName: 'One',
    email: 'shopkeeper1@parkwise.nagpur.gov.in',
    phone: '+91 98230 22222',
    registeredAt: 'Default',
  },
  {
    role: 'admin',
    username: 'admin1',
    password: 'adminPass',
    name: 'Admin One',
    firstName: 'Admin',
    lastName: 'One',
    email: 'admin1@parkwise.nagpur.gov.in',
    phone: '+91 712 256 7001',
    registeredAt: 'Default',
  },
];

interface AuthContextValue {
  user: AuthUser | null;
  registeredUsers: AuthUser[];
  login: (role: PortalRole, identifier: string, password: string) => { ok: boolean; error?: string };
  signup: (role: PortalRole, firstName: string, lastName: string, email: string, phone: string, password: string) => { ok: boolean; error?: string };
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

  const [registeredUsers, setRegisteredUsers] = useState<AuthUser[]>(() => {
    try {
      const saved = localStorage.getItem('parkwise_registered_users');
      const parsed: AuthUser[] = saved ? JSON.parse(saved) : [];
      const merged = [...DEFAULT_USERS];
      parsed.forEach((u) => {
        if (!merged.some((d) => d.role === u.role && (d.username === u.username || d.email === u.email))) {
          merged.push(u);
        }
      });
      return merged;
    } catch {
      return DEFAULT_USERS;
    }
  });

  const login = (role: PortalRole, identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase();
    const match = registeredUsers.find(
      (u) =>
        u.role === role &&
        (u.username?.toLowerCase() === clean || u.email.toLowerCase() === clean) &&
        u.password === password
    );
    if (!match) {
      return {
        ok: false,
        error: 'Account not found or invalid password. Please Sign Up first or use the default portal credentials.',
      };
    }
    setUser(match);
    localStorage.setItem('parkwise_auth_user', JSON.stringify(match));
    return { ok: true };
  };

  const signup = (role: PortalRole, firstName: string, lastName: string, email: string, phone: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const exists = registeredUsers.some((u) => u.role === role && u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { ok: false, error: 'An account with this email already exists. Please login.' };
    }
    const newUser: AuthUser = {
      role,
      username: cleanEmail.split('@')[0],
      password,
      name: `${firstName} ${lastName}`.trim() || cleanEmail.split('@')[0],
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      registeredAt: new Date().toLocaleDateString('en-IN'),
    };
    const updated = [newUser, ...registeredUsers];
    setRegisteredUsers(updated);
    localStorage.setItem('parkwise_registered_users', JSON.stringify(updated));
    setUser(newUser);
    localStorage.setItem('parkwise_auth_user', JSON.stringify(newUser));
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("parkwise_user");
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, registeredUsers, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
