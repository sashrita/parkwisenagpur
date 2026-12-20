import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, PortalRole } from '../context/AuthContext';

export const PortalGuard: React.FC<{ allowedRole: PortalRole; children: React.ReactNode }> = ({
  allowedRole,
  children,
}) => {
  const { user } = useAuth();
  if (!user) return <Navigate to={`/auth/${allowedRole}`} replace />;
  if (user.role !== allowedRole) {
    const target = user.role === 'citizen' ? '/app' : user.role === 'shopkeeper' ? '/shopkeeper' : '/admin';
    return <Navigate to={target} replace />;
  }
  return <>{children}</>;
};
