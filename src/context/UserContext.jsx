import { createContext, useCallback, useContext, useState } from 'react';
import { clearStoredIdentity, getStoredIdentity, storeIdentity } from '../utils/localIdentity';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [identity, setIdentityState] = useState(() => getStoredIdentity());

  const setIdentity = useCallback((newIdentity) => {
    storeIdentity(newIdentity);
    setIdentityState(newIdentity);
  }, []);

  const clearIdentity = useCallback(() => {
    clearStoredIdentity();
    setIdentityState(null);
  }, []);

  return (
    <UserContext.Provider value={{ identity, setIdentity, clearIdentity }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return ctx;
}
