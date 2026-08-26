import { request } from './client';

// GET /trips?user_id=
export function listTripsForUser(userId) {
  return request('/trips', { params: { user_id: userId } });
}

// POST /trips
// limits: array of { category, daily_limit_amount } — any subset of
// categories is accepted; omitted categories default to 0 server-side.
export function createTrip({ name, startDate, creatorUserId, limits }) {
  return request('/trips', {
    method: 'POST',
    body: {
      name,
      start_date: startDate,
      creator_user_id: creatorUserId,
      limits,
    },
  });
}

// GET /trips/{trip_id}
export function getTrip(tripId) {
  return request(`/trips/${tripId}`);
}

// PUT /trips/{trip_id}/users/{user_id}  (idempotent join)
export function joinTrip(tripId, userId) {
  return request(`/trips/${tripId}/users/${userId}`, { method: 'PUT' });
}

// PUT /trips/{trip_id}/limits
// Partial update — only the categories included in `limits` are changed.
export function setTripLimits(tripId, limits) {
  return request(`/trips/${tripId}/limits`, {
    method: 'PUT',
    body: { limits },
  });
}
