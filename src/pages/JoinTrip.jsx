import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/client';
import { joinTrip } from '../api/trips';
import { useUser } from '../context/UserContext';

export default function JoinTrip() {
  const { identity } = useUser();
  const navigate = useNavigate();

  const [tripId, setTripId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = tripId.trim();
    if (!trimmed) {
      setError('Enter a Trip ID.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      // PUT .../users/{user_id} is idempotent and already validates the
      // trip exists server-side (404 if not) — no need for a separate
      // existence check before joining.
      await joinTrip(trimmed, identity.userId);
      navigate(`/trips/${trimmed}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError('No trip found with that ID. Double-check it with your friend.');
      } else if (err instanceof ApiError && err.status === 422) {
        setError("That doesn't look like a valid Trip ID.");
      } else {
        setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8">
      <div className="mx-auto max-w-sm">
        <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-300">
          ← Back
        </Link>

        <h1 className="mt-3 text-xl font-semibold text-zinc-100">Join a trip</h1>
        <p className="mt-1 text-sm text-zinc-400">Ask whoever created the trip for its Trip ID.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Trip ID
            </label>
            <input
              type="text"
              value={tripId}
              onChange={(event) => setTripId(event.target.value)}
              placeholder="e.g. 3fa85f64-5717-4562-b3fc-2c963f66afa6"
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-teal-500 px-4 py-3 font-medium text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Joining…' : 'Join trip'}
          </button>
        </form>
      </div>
    </div>
  );
}
