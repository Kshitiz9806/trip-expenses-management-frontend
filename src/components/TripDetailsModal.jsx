import { useState } from "react";
import { ApiError } from "../api/client";
import { setTripLimits } from "../api/trips";
import { CATEGORIES } from "../utils/categories";
import Modal from "./Modal";

export default function TripDetailsModal({ trip, onClose, onLimitsUpdated }) {
  const [limitInputs, setLimitInputs] = useState(() =>
    Object.fromEntries(
      CATEGORIES.map(({ key }) => {
        const existing = trip.limits.find((limit) => limit.category === key);
        return [key, existing ? String(existing.daily_limit_amount) : ""];
      }),
    ),
  );
  const [copied, setCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  function updateLimit(key, value) {
    setLimitInputs((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleCopyTripId() {
    try {
      await navigator.clipboard.writeText(trip.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API can fail silently — the ID is still visible for
      // manual copy, so this isn't worth surfacing as an error.
    }
  }

  async function handleSaveLimits(event) {
    event.preventDefault();
    // Only send categories that have a value — matches the backend's
    // partial-update semantics for PUT .../limits (blank = leave as-is).
    const limits = CATEGORIES.filter(({ key }) => limitInputs[key] !== "").map(({ key }) => ({
      category: key,
      daily_limit_amount: Number(limitInputs[key]),
    }));

    if (limits.length === 0) {
      setError("Enter at least one limit to save.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const response = await setTripLimits(trip.id, limits);
      onLimitsUpdated(response.limits);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save limits. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal title="Trip details" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Trip name</p>
          <p className="mt-1 text-sm text-zinc-100">{trip.name}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Start date</p>
          <p className="mt-1 text-sm text-zinc-100">{trip.start_date}</p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Trip ID</p>
          <button
            onClick={handleCopyTripId}
            className="mt-1 flex w-full items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-left text-xs text-zinc-300 hover:border-zinc-600"
          >
            <span className="truncate font-mono">{trip.id}</span>
            <span className="shrink-0 text-zinc-500">{copied ? "Copied!" : "Copy"}</span>
          </button>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Members ({trip.users.length})
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {trip.users.map((user) => (
              <li
                key={user.id}
                className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs text-zinc-300"
              >
                {user.name}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSaveLimits} className="border-t border-zinc-800 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Daily limit per person
          </p>
          <div className="mt-2 space-y-2">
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
                  className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            ))}
          </div>

          {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
          {saved && <p className="mt-2 text-sm text-teal-400">Limits saved ✓</p>}

          <button
            type="submit"
            disabled={isSaving}
            className="mt-4 w-full rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving…" : "Save limits"}
          </button>
        </form>
      </div>
    </Modal>
  );
}