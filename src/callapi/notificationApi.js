import axiosClient from './axiosClient'

export const NOTIFICATION_UPDATED_EVENT = 'aeterna:notifications-updated'

export function emitNotificationsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NOTIFICATION_UPDATED_EVENT))
  }
}

/** GET /notifications → { items, total, unreadCount, page, pageSize } */
export async function getNotifications(params = {}) {
  const res = await axiosClient.get('/notifications', { params })
  return res.data
}

/** GET /notifications/unread-count → { unreadCount } */
export async function getUnreadCount(role) {
  const res = await axiosClient.get('/notifications/unread-count', {
    params: role ? { role } : undefined,
  })
  return res.data
}

/** PATCH /notifications/:id/read → NotificationDto */
export async function markNotificationRead(notificationId) {
  const res = await axiosClient.patch(`/notifications/${notificationId}/read`)
  emitNotificationsUpdated()
  return res.data
}

/** PATCH /notifications/read-all → { updatedCount } */
export async function markAllNotificationsRead(role) {
  const res = await axiosClient.patch('/notifications/read-all', { role })
  emitNotificationsUpdated()
  return res.data
}
