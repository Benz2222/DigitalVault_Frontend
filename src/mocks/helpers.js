import { HttpResponse } from 'msw'
import { db } from './db'

export function jsonError(status, message) {
  return HttpResponse.json({ message }, { status })
}

export function userFromRequest(request) {
  const auth = request.headers.get('Authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '')
  const userId = db().accessTokens[token]
  // Người dùng mock theo hợp đồng /api/v1 dùng trường `id` (xem mocks/db.js).
  return db().users.find((u) => u.id === userId) || null
}
