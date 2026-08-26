import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

// Inverse of RequireIdentity: if a local identity already exists, sends
// the user to the home screen instead of letting them re-run name entry
// (which would silently create a second backend user and overwrite the
// stored identity).
export default function RedirectIfIdentity({ children }) {
  const { identity } = useUser();

  if (identity) {
    return <Navigate to="/" replace />;
  }

  return children;
}
