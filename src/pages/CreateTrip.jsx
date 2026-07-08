import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { createTrip } from "../api/trips";
import { useUser } from "../context/UserContext";

const CATEGORIES = [
  { key: "food", label: "Food" },
  { key: "cabs", label: "Cabs" },
  { key: "incidental", label: "Incidental" },
];

export default function CreateTrip() {
  const { identity } = useUser();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [limitInputs, setLimitInputs] = useState({ food: "", cabs: "", incidental: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function updateLimit(key, value) {
    setLimitInputs((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Give your trip a name.");
      return;
    }
    if (!startDate) {
      setError("Pick a start date.");
      return;
    }

    // Only send categories the user actually typed a value for — the
    // backend accepts a partial set and defaults anything omitted to 0.
    const limits = CATEGORIES.filter(({ key }) => limitInputs[key] !== "").map(({ key }) => ({
      category: key,
      daily_limit_amount: Number(limitInputs[key]),
    }));

    setIsSubmitting(true);
    setError(null);
    try {
      const trip = await createTrip({
        name: trimmedName,
        startDate,
        creatorUserId: identity.userId,
        limits,
      });
      navigate(`/trips/${trip.id}`, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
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

        <h1 className="mt-3 text-xl font-semibold text-zinc-100">Create a trip</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Set daily limits per category — leave any blank and set them later.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Trip name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Goa 2026"
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Start date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Daily limit per person
            </label>
            <div className="mt-1.5 space-y-2">
              {CATEGORIES.map(({ key, label }) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="w-24 text-sm text-zinc-400">{label}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={limitInputs[key]}
                    onChange={(event) => updateLimit(key, event.target.value)}
                    placeholder="0"
                    className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-teal-500 px-4 py-3 font-medium text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Creating…" : "Create trip"}
          </button>
        </form>
      </div>
    </div>
  );
}