import { request } from './client';

// POST /trips/{trip_id}/expenses
// expense: { userId, category, paymentType, amount, description?, timestamp? }
export function addExpense(tripId, expense) {
  return request(`/trips/${tripId}/expenses`, {
    method: 'POST',
    body: {
      user_id: expense.userId,
      category: expense.category,
      payment_type: expense.paymentType,
      amount: expense.amount,
      description: expense.description,
      timestamp: expense.timestamp,
    },
  });
}

// GET /trips/{trip_id}/expenses?user_id=&category=&day=
export function listExpenses(tripId, { userId, category, day } = {}) {
  return request(`/trips/${tripId}/expenses`, {
    params: { user_id: userId, category, day },
  });
}
