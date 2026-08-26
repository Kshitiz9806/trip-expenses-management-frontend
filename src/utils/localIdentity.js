const STORAGE_KEY = 'trip-expense-tracker:identity';

// Identity shape: { userId: string, name: string }
// This is the ONLY thing localStorage is used for — "who am I on this
// device." All trip/expense/limit data always lives on the backend.

export function getStoredIdentity() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeIdentity({ userId, name }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ userId, name }));
}

export function clearStoredIdentity() {
  localStorage.removeItem(STORAGE_KEY);
}
