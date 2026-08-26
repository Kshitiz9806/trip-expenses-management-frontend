import { request } from './client';

// GET /trips/{trip_id}/summary?day=  (day omitted = all-time)
export function getSummary(tripId, day) {
  return request(`/trips/${tripId}/summary`, { params: { day } });
}
