import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useAuthStore } from '../../store/authStore';

export const ProtectedRoute: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const token = authService.getStoredToken();

  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
