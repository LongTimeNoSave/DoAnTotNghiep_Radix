import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const ProtectedRoute = ({ allowedRoles, children }) => {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || role === 'guest') {
    const redirectTarget = encodeURIComponent(
      location.pathname + location.search
    );
    return <Navigate to={`/login?redirect=${redirectTarget}`} replace />;
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(role)) {
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (role === 'technician') return <Navigate to="/worker/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children || <Outlet />;
};
