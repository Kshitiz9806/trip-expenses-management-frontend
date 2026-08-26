import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

// Wraps any route that requires a local identity to exist first.
// Redirects to /welcome (name entry) if the device hasn't registered one.
export default function RequireIdentity({ children }) {
  const { identity } = useUser();

  if (!identity) {
    return <Navigate to="/welcome" replace />;
  }

  return children;
}
