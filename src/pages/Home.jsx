import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listTripsForUser } from "../api/trips";
import { useUser } from "../context/UserContext";

export default function Home() {
  const { identity, clearIdentity } = useUser();
  const [trips, setTrips] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"

  useEffect(() => {
    let cancelled = false;

    async function loadTrips() {
      setStatus("loading");
      try {
        const data = await listTripsForUser(identity.userId);
        if (!cancelled) {
          setTrips(data.trips);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    loadTrips();
    return () => {
      cancelled = true;
    };
  }, [identity.userId]);

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-8">
      <div className="mx-auto max-w-md">
        <header>
          <p className="text-sm text-zinc-500">Welcome back</p>
          <h1 className="text-xl font-semibold text-zinc-100">{identity?.name}</h1>
        </header>

        <section className="mt-8">
          <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Your trips
          </h2>

          {status === "loading" && (
            <p className="mt-3 text-sm text-zinc-500">Loading trips…</p>
          )}

          {status === "error" && (
            <p className="mt-3 text-sm text-red-400">
              Couldn't load your trips. Try again shortly.
            </p>
          )}

          {status === "ready" && trips.length === 0 && (
            <div className="mt-3 rounded-lg border border-dashed border-zinc-800 px-4 py-6 text-center">
              <p className="text-sm text-zinc-400">No trips yet.</p>
              <p className="mt-1 text-xs text-zinc-500">
                Create one or join with a Trip ID from a friend.
              </p>
            </div>
          )}

          {status === "ready" && trips.length > 0 && (
            <ul className="mt-3 space-y-2">
              {trips.map((trip) => (
                <li key={trip.id}>
                  <Link
                    to={`/trips/${trip.id}`}
                    className="block rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 transition-colors hover:border-teal-600"
                  >
                    <p className="font-medium text-zinc-100">{trip.name}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">Started {trip.start_date}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <Link
            to="/trips/new"
            className="rounded-lg bg-teal-500 px-4 py-3 text-center font-medium text-zinc-950 transition-colors hover:bg-teal-400"
          >
            Create Trip
          </Link>
          <Link
            to="/trips/join"
            className="rounded-lg border border-zinc-700 px-4 py-3 text-center font-medium text-zinc-100 transition-colors hover:border-zinc-500"
          >
            Join via Trip ID
          </Link>
        </div>

        <button
          onClick={clearIdentity}
          className="mt-10 text-xs text-zinc-600 underline hover:text-zinc-400"
        >
          Not you? Switch identity
        </button>
      </div>
    </div>
  );
}