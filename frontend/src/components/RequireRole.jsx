import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth.js';

export default function RequireRole({ allowedRoles, children }) {
  const { token } = useAuth();
  const role = token ? (() => {
    try {
      return JSON.parse(atob(token.split('.')[1])).role;
    } catch {
      return null;
    }
  })() : null;

  if (!token || !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
