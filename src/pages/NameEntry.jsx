import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { loginOrRegister } from '../api/users';
import { useUser } from '../context/UserContext';

export default function NameEntry() {
  const [name, setName] = useState('');
  const [passkey, setPasskey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { setIdentity } = useUser();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedPasskey = passkey.trim();

    if (!trimmedName) {
      setError('Enter a name to continue.');
      return;
    }
    if (!trimmedPasskey) {
      setError('Enter a passkey to continue.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const user = await loginOrRegister(trimmedName, trimmedPasskey);
      setIdentity({ userId: user.id, name: user.name, passkey: trimmedPasskey });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-zinc-100">What should we call you?</h1>
        <p className="mt-1 text-sm text-zinc-400">
          This is how your friends will see you on shared trips.
        </p>

        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
          autoFocus
          className="mt-6 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
        />

        <div className="mt-4">
          <input
            type="text"
            value={passkey}
            onChange={(event) => setPasskey(event.target.value)}
            placeholder="Pick a passkey"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <p className="mt-1.5 text-xs text-zinc-500">
            Remember this — entering the same name and passkey together again (on this device or any
            other) brings back your trips. Changing either one starts a new identity.
          </p>
        </div>

        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 w-full rounded-lg bg-teal-500 px-4 py-3 font-medium text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Continuing…' : 'Continue'}
        </button>
      </form>
    </div>
  );
}
