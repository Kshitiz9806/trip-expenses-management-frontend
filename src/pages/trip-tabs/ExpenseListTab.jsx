import { useEffect, useState } from 'react';
import { listExpenses } from '../../api/expenses';
import { CATEGORIES, PAYMENT_TYPES } from '../../utils/categories';
import { formatCurrency } from '../../utils/format';

function formatTimestamp(iso) {
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function categoryLabel(key) {
  return CATEGORIES.find((c) => c.key === key)?.label ?? key;
}

function paymentTypeLabel(key) {
  return PAYMENT_TYPES.find((p) => p.key === key)?.label ?? key;
}

export default function ExpenseListTab({ trip }) {
  const [userId, setUserId] = useState('');
  const [category, setCategory] = useState('');
  const [day, setDay] = useState('');

  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading'); // "loading" | "ready" | "error"

  useEffect(() => {
    let cancelled = false;

    async function loadExpenses() {
      setStatus('loading');
      try {
        const data = await listExpenses(trip.id, {
          userId: userId || undefined,
          category: category || undefined,
          day: day || undefined,
        });
        if (!cancelled) {
          setExpenses(data.expenses);
          setStatus('ready');
        }
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    loadExpenses();
    return () => {
      cancelled = true;
    };
  }, [trip.id, userId, category, day]);

  function userName(id) {
    return trip.users.find((user) => user.id === id)?.name ?? 'Unknown';
  }

  function clearFilters() {
    setUserId('');
    setCategory('');
    setDay('');
  }

  const hasActiveFilters = userId || category || day;

  return (
    <div className="space-y-4 pt-6">
      {/* Filters */}
      <div className="grid grid-cols-3 gap-2">
        <select
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="">All people</option>
          {trip.users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          <option value="">All categories</option>
          {CATEGORIES.map(({ key, label }) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={day}
          onChange={(event) => setDay(event.target.value)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-2 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="text-xs text-zinc-500 underline hover:text-zinc-300"
        >
          Clear filters
        </button>
      )}

      {/* List */}
      {status === 'loading' && <p className="text-sm text-zinc-500">Loading expenses…</p>}

      {status === 'error' && (
        <p className="text-sm text-red-400">Couldn't load expenses. Try again.</p>
      )}

      {status === 'ready' && expenses.length === 0 && (
        <div className="rounded-lg border border-dashed border-zinc-800 px-4 py-6 text-center">
          <p className="text-sm text-zinc-400">No expenses match these filters.</p>
        </div>
      )}

      {status === 'ready' && expenses.length > 0 && (
        <ul className="space-y-2">
          {expenses.map((expense) => (
            <li
              key={expense.id}
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-zinc-100">
                    {categoryLabel(expense.category)}
                    {expense.description && (
                      <span className="font-normal text-zinc-400"> · {expense.description}</span>
                    )}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {userName(expense.user_id)} · {paymentTypeLabel(expense.payment_type)} ·{' '}
                    {formatTimestamp(expense.timestamp)}
                  </p>
                </div>
                <p className="whitespace-nowrap font-medium text-zinc-100">
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
