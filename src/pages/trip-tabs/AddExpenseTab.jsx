import { useEffect, useState } from 'react';
import { ApiError } from '../../api/client';
import { addExpense } from '../../api/expenses';
import { getSummary } from '../../api/summary';
import { suggestPayer } from '../../api/suggestPayer';
import { useUser } from '../../context/UserContext';
import { CATEGORIES, PAYMENT_TYPES } from '../../utils/categories';
import { formatCurrency } from '../../utils/format';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// For a given category, finds whichever trip member has the least
// remaining headroom today (could be negative if already over limit).
// Powers the passive "closest to limit" signal.
function closestToLimit(users, categoryKey) {
  const candidates = users
    .map((user) => {
      const spend = user.by_category.find((c) => c.category === categoryKey);
      return spend ? { userName: user.user_name, remaining: spend.remaining } : null;
    })
    .filter(Boolean);

  if (candidates.length === 0) return null;
  return candidates.reduce((closest, cur) => (cur.remaining < closest.remaining ? cur : closest));
}

export default function AddExpenseTab({ trip }) {
  const { identity } = useUser();

  const [category, setCategory] = useState(CATEGORIES[0].key);
  const [paymentType, setPaymentType] = useState(PAYMENT_TYPES[0].key);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [payerUserId, setPayerUserId] = useState(identity.userId);
  const [date, setDate] = useState(todayISO());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [justAdded, setJustAdded] = useState(false);

  const [summary, setSummary] = useState(null);
  const [summaryStatus, setSummaryStatus] = useState('loading');

  const [suggestion, setSuggestion] = useState(null);
  const [suggestionStatus, setSuggestionStatus] = useState('idle'); // idle | loading | ready | error

  async function loadSummary() {
    setSummaryStatus('loading');
    try {
      const data = await getSummary(trip.id, todayISO());
      setSummary(data);
      setSummaryStatus('ready');
    } catch {
      setSummaryStatus('error');
    }
  }

  useEffect(() => {
    loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!amount || parsedAmount <= 0) {
      setSubmitError('Enter an amount greater than 0.');
      return;
    }

    const isToday = date === todayISO();
    const timestamp = isToday ? undefined : `${date}T12:00:00.000Z`;

    setIsSubmitting(true);
    setSubmitError(null);
    setJustAdded(false);
    try {
      await addExpense(trip.id, {
        userId: payerUserId,
        category,
        paymentType,
        amount: parsedAmount,
        description: description.trim() || undefined,
        timestamp,
      });
      setAmount('');
      setDescription('');
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
      loadSummary(); // refresh the passive signal with the new spend
      setSuggestion(null); // stale now that a new expense has landed
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : "Couldn't log that expense. Try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSuggestPayer() {
    if (date !== todayISO()) return; // only meaningful for expenses about to be paid today
    setSuggestionStatus('loading');
    setSuggestion(null);
    try {
      const result = await suggestPayer(trip.id, {
        category,
        day: todayISO(),
        amount: amount ? Number(amount) : undefined,
      });
      setSuggestion(result);
      setSuggestionStatus('ready');
    } catch {
      setSuggestionStatus('error');
    }
  }

  return (
    <div className="space-y-6 pt-6">
      {/* Passive limit signal */}
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          Closest to today's limit
        </h2>

        {summaryStatus === 'loading' && <p className="mt-2 text-xs text-zinc-500">Loading…</p>}
        {summaryStatus === 'error' && (
          <p className="mt-2 text-xs text-red-400">Couldn't load spend status.</p>
        )}
        {summaryStatus === 'ready' && (
          <ul className="mt-2 space-y-1.5">
            {CATEGORIES.map(({ key, label }) => {
              const closest = closestToLimit(summary.users, key);
              return (
                <li key={key} className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">{label}</span>
                  {closest ? (
                    <span className={closest.remaining < 0 ? 'text-red-400' : 'text-zinc-200'}>
                      {closest.userName} ·{' '}
                      {closest.remaining < 0
                        ? `over by ${formatCurrency(Math.abs(closest.remaining))}`
                        : `${formatCurrency(closest.remaining)} left`}
                    </span>
                  ) : (
                    <span className="text-zinc-600">—</span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Expense form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Paid by
          </label>
          <select
            value={payerUserId}
            onChange={(event) => setPayerUserId(event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {trip.users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">Date</label>
          <input
            type="date"
            value={date}
            min={trip.start_date}
            max={todayISO()}
            onChange={(event) => {
              setDate(event.target.value);
              setSuggestion(null);
            }}
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Category
            </label>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setSuggestion(null);
              }}
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {CATEGORIES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Payment
            </label>
            <select
              value={paymentType}
              onChange={(event) => setPaymentType(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-3 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {PAYMENT_TYPES.map(({ key, label }) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Amount
          </label>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0"
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Description <span className="normal-case text-zinc-600">(optional)</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Dinner at the beach shack"
            className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {submitError && <p className="text-sm text-red-400">{submitError}</p>}
        {justAdded && <p className="text-sm text-teal-400">Expense added ✓</p>}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSuggestPayer}
            disabled={suggestionStatus === 'loading' || date !== todayISO()}
            className="flex-1 rounded-lg border border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {suggestionStatus === 'loading'
              ? 'Checking…'
              : date !== todayISO()
                ? 'Only available for today'
                : 'Who should pay?'}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 rounded-lg bg-teal-500 px-4 py-3 text-sm font-medium text-zinc-950 transition-colors hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Adding…' : 'Add expense'}
          </button>
        </div>
      </form>

      {/* Suggest-payer result */}
      {suggestionStatus === 'error' && (
        <p className="text-sm text-red-400">Couldn't get a suggestion. Try again.</p>
      )}
      {suggestionStatus === 'ready' && suggestion && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
          <h3 className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Suggested payer — {CATEGORIES.find((c) => c.key === category)?.label}
          </h3>
          {suggestion.suggested_user_id === null && (
            <p className="mt-2 text-sm text-amber-400">
              No one has enough headroom left today for this amount.
            </p>
          )}
          <ul className="mt-2 space-y-1.5">
            {suggestion.candidates.map((candidate) => {
              const isSuggested = candidate.user_id === suggestion.suggested_user_id;
              return (
                <li
                  key={candidate.user_id}
                  className={`flex items-center justify-between text-sm ${
                    candidate.eligible ? 'text-zinc-200' : 'text-zinc-600'
                  }`}
                >
                  <span>
                    {candidate.user_name}
                    {isSuggested && (
                      <span className="ml-2 rounded-full bg-teal-500/20 px-2 py-0.5 text-xs font-medium text-teal-400">
                        Suggested
                      </span>
                    )}
                  </span>
                  <span>
                    {candidate.headroom < 0
                      ? `over by ${formatCurrency(Math.abs(candidate.headroom))}`
                      : `${formatCurrency(candidate.headroom)} left`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
