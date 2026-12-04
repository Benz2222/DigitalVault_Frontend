import axiosClient from './axiosClient'

export const NOTIFICATION_UPDATED_EVENT = 'aeterna:notifications-updated'

export function emitNotificationsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NOTIFICATION_UPDATED_EVENT))
  }
}

function inferCategory(type) {
  const t = String(type || '').toLowerCase()
  if (t.includes('handover') || t.includes('case') || t.includes('receipt') || t.includes('grant')) return 'Handover'
  if (t.includes('legal') || t.includes('verif')) return 'Verification'
  if (t.includes('asset') || t.includes('vault') || t.includes('alloc')) return 'Asset'
  if (t.includes('security') || t.includes('otp') || t.includes('2fa') || t.includes('login')) return 'Security'
  return 'System'
}

function normalizeNotification(item) {
  if (!item) return item
  const body = item.content ?? item.message ?? ''
  const summary = item.summary ?? item.message ?? body
  return {
    ...item,
    category: item.category || inferCategory(item.type),
    priority: item.priority || 'Normal',
    summary,
    content: body,
    referenceCode:
      item.referenceCode ||
      (item.relatedEntityType && item.relatedEntityId ? `${item.relatedEntityType}-${item.relatedEntityId}` : ''),
  }
}

/** GET /notifications → hỗ trợ cả BE Swagger (`NotificationDtoPagedResult`) lẫn MSW mock. */
export async function getNotifications(params = {}) {
  const query = {
    ...params,
    Page: params.Page ?? params.page ?? 1,
    PageSize: params.PageSize ?? params.pageSize ?? 20,
  }
  if (params.status === 'unread') query.IsRead = false
  else if (params.status === 'read') query.IsRead = true

  const res = await axiosClient.get('/notifications', { params: query })
  const data = res.data || {}
  const items = Array.isArray(data.items) ? data.items.map(normalizeNotification) : []
  const total = data.total ?? data.totalCount ?? items.length
  const totalAll = data.totalAll ?? data.totalCount ?? total
  const unreadCount = data.unreadCount ?? items.filter((n) => !n.isRead).length
  const urgentUnreadCount =
    data.urgentUnreadCount ??
    items.filter((n) => !n.isRead && (n.priority === 'High' || n.priority === 'Critical')).length

  return {
    ...data,
    items,
    total,
    totalAll,
    unreadCount,
    urgentUnreadCount,
    page: data.page ?? query.Page,
    pageSize: data.pageSize ?? query.PageSize,
  }
}

/** GET /notifications/unread-count → Swagger UnreadCountDto { count } (chuẩn hóa thêm unreadCount). */
export async function getUnreadCount(role) {
  const res = await axiosClient.get('/notifications/unread-count', {
    params: role ? { role } : undefined,
  })
  const count = res.data?.count ?? res.data?.unreadCount ?? 0
  return { count, unreadCount: count }
}

/** POST /notifications/{notificationId}/read → 204 No Content (BE thật) hoặc NotificationDto (mock). */
export async function markNotificationRead(notificationId) {
  const res = await axiosClient.post(`/notifications/${notificationId}/read`)
  emitNotificationsUpdated()
  return res.data ? normalizeNotification(res.data) : null
}

/** POST /notifications/read-all → 204 No Content (BE thật) hoặc { updatedCount } (mock). */
export async function markAllNotificationsRead(role) {
  const res = await axiosClient.post('/notifications/read-all', undefined, {
    params: role ? { role } : undefined,
  })
  emitNotificationsUpdated()
  return res.data || { updatedCount: 0 }
}
