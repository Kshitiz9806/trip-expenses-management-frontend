import { request } from './client'

// POST /users
export function createUser (name) {
  return request('/users', { method: 'POST', body: { name } })
}
