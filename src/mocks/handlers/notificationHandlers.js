import { http, HttpResponse } from 'msw'
import { db, persist } from '../db'
import { jsonError, userFromRequest } from '../helpers'

// FE gọi tương đối theo gốc /api/v1 (axiosClient). BE thật hiện chưa có API thông báo → chỉ mock.
const API = '*/api/v1/notifications'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function authorizeRole(request, role) {
  const user = userFromRequest(request)
  if (!user) return { err: jsonError(401, 'Phiên đăng nhập đã hết hạn.') }
  if (role && !user.roles.includes(role)) {
    return { err: jsonError(403, 'Bạn không có quyền xem thông báo của cổng này.') }
  }
  return { user }
}

function scopedNotifications(user, role) {
  const allowedRoles = role ? [role] : user.roles
  return db().notifications
    .filter((item) => allowedRoles.includes(item.role))
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const notificationHandlers = [
  http.get(`${API}/unread-count`, ({ request }) => {
    const url = new URL(request.url)
    const role = url.searchParams.get('role') || ''
    const { user, err } = authorizeRole(request, role)
    if (err) return err
    const unreadCount = scopedNotifications(user, role).filter((n) => !n.isRead).length
    return HttpResponse.json({ count: unreadCount, unreadCount })
  }),

  http.get(API, ({ request }) => {
    const url = new URL(request.url)
    const role = url.searchParams.get('role') || ''
    const status = url.searchParams.get('status') || 'all'
    const category = url.searchParams.get('category') || 'all'
    const search = normalizeText(url.searchParams.get('search'))
    const page = Math.max(1, Number(url.searchParams.get('page') || 1))
    const pageSize = Math.max(1, Math.min(50, Number(url.searchParams.get('pageSize') || 6)))

    const { user, err } = authorizeRole(request, role)
    if (err) return err

    const baseList = scopedNotifications(user, role)
    const unreadCount = baseList.filter((n) => !n.isRead).length
    const urgentUnreadCount = baseList.filter(
      (n) => !n.isRead && (n.priority === 'High' || n.priority === 'Critical'),
    ).length

    const filtered = baseList.filter((item) => {
      if (status === 'unread' && item.isRead) return false
      if (status === 'read' && !item.isRead) return false
      if (category !== 'all' && item.category !== category) return false
      if (search) {
        const hay = normalizeText(`${item.title} ${item.summary} ${item.content} ${item.referenceCode}`)
        if (!hay.includes(search)) return false
      }
      return true
    })

    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize)

    return HttpResponse.json({
      items,
      total,
      totalAll: baseList.length,
      unreadCount,
      urgentUnreadCount,
      page,
      pageSize,
    })
  }),

  http.post(`${API}/read-all`, async ({ request }) => {
    const url = new URL(request.url)
    const body = await request.json().catch(() => ({}))
    const role = url.searchParams.get('role') || body?.role || ''
    const { user, err } = authorizeRole(request, role)
    if (err) return err

    const allowedRoles = role ? [role] : user.roles
    const now = new Date().toISOString()
    let updatedCount = 0

    for (const item of db().notifications) {
      if (allowedRoles.includes(item.role) && !item.isRead) {
        item.isRead = true
        item.readAt = now
        updatedCount += 1
      }
    }
    if (updatedCount > 0) persist()
    return HttpResponse.json({ updatedCount })
  }),

  http.post(`${API}/:id/read`, ({ request, params }) => {
    const user = userFromRequest(request)
    if (!user) return jsonError(401, 'Phiên đăng nhập đã hết hạn.')

    const item = db().notifications.find((n) => n.id === params.id)
    if (!item) return jsonError(404, 'Không tìm thấy thông báo.')
    if (!user.roles.includes(item.role)) return jsonError(403, 'Bạn không có quyền thao tác thông báo này.')

    if (!item.isRead) {
      item.isRead = true
      item.readAt = new Date().toISOString()
      persist()
    }
    return HttpResponse.json(item)
  }),
]
