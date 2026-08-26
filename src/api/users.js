import { request } from './client';

// POST /users
export function loginOrRegister(name, passkey) {
  return request('/users', { method: 'POST', body: { name, passkey } });
}
