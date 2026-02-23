import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const { user, token } = useAuthStore();

  if (!user && !token) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
};

export default PrivateRoute;
