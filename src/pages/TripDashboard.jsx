import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getTrip } from '../api/trips';
import { ApiError } from '../api/client';
import TripDetailsModal from '../components/TripDetailsModal';
import AddExpenseTab from './trip-tabs/AddExpenseTab';
import ExpenseListTab from './trip-tabs/ExpenseListTab';
import SummaryTab from './trip-tabs/SummaryTab';

const TABS = [
  { key: 'add', label: 'Add Expense', Component: AddExpenseTab },
  { key: 'expenses', label: 'Expenses', Component: ExpenseListTab },
  { key: 'summary', label: 'Summary', Component: SummaryTab },
];

export default function TripDashboard() {
  const { tripId } = useParams();

  const [trip, setTrip] = useState(null);
  const [status, setStatus] = useState('loading'); // "loading" | "ready" | "not-found" | "error"
  const [activeTab, setActiveTab] = useState('add');
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTrip() {
      setStatus('loading');
      try {
        const data = await getTrip(tripId);
        if (!cancelled) {
          setTrip(data);
          setStatus('ready');
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setStatus('not-found');
        } else {
          setStatus('error');
        }
      }
    }

    loadTrip();
    return () => {
      cancelled = true;
    };
  }, [tripId]);

  // Keeps local trip state in sync after limits are edited in the modal,
  // without needing a full refetch of the trip.
  function handleLimitsUpdated(updatedLimits) {
    setTrip((prev) => ({ ...prev, limits: updatedLimits }));
  }

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <p className="text-sm text-zinc-500">Loading trip…</p>
      </div>
    );
  }

  if (status === 'not-found') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
        <div className="text-center">
          <p className="text-sm text-zinc-300">This trip doesn't exist.</p>
          <Link to="/" className="mt-3 inline-block text-sm text-teal-400 hover:text-teal-300">
            ← Back to your trips
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
        <p className="text-sm text-red-400">Couldn't load this trip. Try again shortly.</p>
      </div>
    );
  }

  const ActiveTabComponent = TABS.find((tab) => tab.key === activeTab).Component;

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-6">
      <div className="mx-auto max-w-md">
        <Link to="/" className="text-sm text-zinc-500 hover:text-zinc-300">
          ← All trips
        </Link>

        <header className="mt-3">
          <h1 className="text-xl font-semibold text-zinc-100">{trip.name}</h1>
          <p className="mt-0.5 text-xs text-zinc-500">Started {trip.start_date}</p>

          <button
            onClick={() => setShowDetailsModal(true)}
            className="mt-2 flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-400 transition-colors hover:border-zinc-600 hover:text-zinc-200"
          >
            <span>Trip details &amp; limits</span>
          </button>
        </header>

        <nav className="mt-5 flex gap-1 rounded-lg bg-zinc-900 p-1">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === key
                  ? 'bg-teal-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <ActiveTabComponent trip={trip} />

        {showDetailsModal && (
          <TripDetailsModal
            trip={trip}
            onClose={() => setShowDetailsModal(false)}
            onLimitsUpdated={handleLimitsUpdated}
          />
        )}
      </div>
    </div>
  );
}
