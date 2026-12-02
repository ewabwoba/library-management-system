import { Navigate, useLocation } from 'react-router-dom';
import { getToken, isLibrarian } from '../utils/auth.js';

export default function AdminRoute({ children }) {
  const location = useLocation();

  if (!getToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (!isLibrarian()) {
    return <Navigate to="/" replace />;
  }
  return children;
}
