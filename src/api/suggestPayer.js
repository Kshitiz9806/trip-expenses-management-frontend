import { request } from './client';

// POST /trips/{trip_id}/suggest-payer
// day is required — the caller (frontend) decides which day to evaluate.
export function suggestPayer(tripId, { category, day, amount }) {
  return request(`/trips/${tripId}/suggest-payer`, {
    method: 'POST',
    body: { category, day, amount },
  });
}
