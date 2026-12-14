import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from '../common/LoadingSpinner';

export default function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, token, verifying, user } = useSelector(
    (state) => state.auth
  );

  if (verifying && !user) {
    return <LoadingSpinner fullScreen label="Verifying your session..." />;
  }

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
