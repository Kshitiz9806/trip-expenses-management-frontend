import { useEffect, useMemo, useState } from "react";
import { getSummary } from "../../api/summary";
import { CATEGORIES, PAYMENT_TYPES } from "../../utils/categories";
import { formatCurrency } from "../../utils/format";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// Builds the list of selectable days: trip.start_date through today
// (inclusive). If the trip hasn't started yet (future start_date), falls
// back to just [start_date] so the dropdown is never empty.
function generateDayOptions(startDate) {
  const start = new Date(`${startDate}T00:00:00Z`);
  const today = new Date();
  const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const end = start > todayUTC ? start : todayUTC;

  const days = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

function formatDayLabel(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function progressWidth(spent, limit) {
  if (limit <= 0) return spent > 0 ? 100 : 0;
  return Math.min((spent / limit) * 100, 100);
}

function progressColor(spent, limit) {
  if (limit <= 0) return spent > 0 ? "bg-red-500" : "bg-zinc-700";
  const ratio = spent / limit;
  if (ratio > 1) return "bg-red-500";
  if (ratio >= 0.8) return "bg-amber-500";
  return "bg-teal-500";
}

export default function SummaryTab({ trip }) {
  const dayOptions = useMemo(() => generateDayOptions(trip.start_date), [trip.start_date]);
  const defaultDay = dayOptions.includes(todayISO()) ? todayISO() : "";

  const [day, setDay] = useState(defaultDay);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("loading"); // "loading" | "ready" | "error"

  useEffect(() => {
    let cancelled = false;

    async function loadSummary() {
      setStatus("loading");
      try {
        const data = await getSummary(trip.id, day || undefined);
        if (!cancelled) {
          setSummary(data);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    loadSummary();
    return () => {
      cancelled = true;
    };
  }, [trip.id, day]);

  return (
    <div className="space-y-4 pt-6">
      <select
        value={day}
        onChange={(event) => setDay(event.target.value)}
        className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
      >
        <option value="">All time</option>
        {dayOptions.map((iso) => (
          <option key={iso} value={iso}>
            {formatDayLabel(iso)}
          </option>
        ))}
      </select>

      {status === "loading" && <p className="text-sm text-zinc-500">Loading summary…</p>}
      {status === "error" && (
        <p className="text-sm text-red-400">Couldn't load the summary. Try again.</p>
      )}

      {status === "ready" && (
        <div className="space-y-4">
          {summary.users.map((user) => (
            <div
              key={user.user_id}
              className="rounded-lg border border-zinc-800 bg-zinc-900 p-4"
            >
              <div className="flex items-baseline justify-between">
                <h3 className="font-medium text-zinc-100">{user.user_name}</h3>
                <span className="text-sm text-zinc-400">
                  {formatCurrency(user.total_spent)} total
                </span>
              </div>

              <div className="mt-3 space-y-3">
                {user.by_category.map((cat) => {
                  const label = CATEGORIES.find((c) => c.key === cat.category)?.label ?? cat.category;
                  return (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-400">{label}</span>
                        <span className={cat.remaining < 0 ? "text-red-400" : "text-zinc-500"}>
                          {formatCurrency(cat.spent)} / {formatCurrency(cat.limit)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className={`h-full rounded-full transition-all ${progressColor(cat.spent, cat.limit)}`}
                          style={{ width: `${progressWidth(cat.spent, cat.limit)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {Object.keys(user.by_payment_type).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
                  {PAYMENT_TYPES.filter(({ key }) => user.by_payment_type[key]).map(
                    ({ key, label }) => (
                      <span key={key}>
                        {label}: {formatCurrency(user.by_payment_type[key])}
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}