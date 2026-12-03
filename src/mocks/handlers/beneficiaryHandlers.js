import { http, HttpResponse } from 'msw'
import { DEMO_OTP, db, persist, randomId } from '../db'
import { userFromRequest } from '../helpers'

const API = '*/api/v1/beneficiary'

function jsonError(status, message, code) {
  return HttpResponse.json(code ? { message, code } : { message }, { status })
}
const STEP_UP_TTL_MS = 15 * 60 * 1000
const CHALLENGE_TTL_MS = 5 * 60 * 1000

const RELEASED_HANDOVER_STATUSES = new Set(['InProgress', 'Completed'])

function activeStepUpSession(userId) {
  const session = db().stepUpSessions?.[userId]
  if (!session) return null
  if (Date.now() >= session.expiresAt) {
    delete db().stepUpSessions[userId]
    persist()
    return null
  }
  return session
}

function stepUpPayload(user, session) {
  return {
    verified: !!session,
    verifiedAt: session ? new Date(session.verifiedAt).toISOString() : null,
    expiresAt: session ? new Date(session.expiresAt).toISOString() : null,
    remainingSeconds: session ? Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000)) : 0,
    channelHint: user?.email || 'Email đã đăng ký',
  }
}

function requireBeneficiaryUser(request) {
  const user = userFromRequest(request)
  if (!user) return { error: jsonError(401, 'Chưa đăng nhập', 'UNAUTHENTICATED') }
  if (!user.roles?.includes('Beneficiary')) {
    return { error: jsonError(403, 'Chỉ tài khoản Người thụ hưởng mới được phép truy cập.', 'FORBIDDEN') }
  }
  return { user }
}

/** BR-24: chỉ hiển thị và trả về quyền tiếp nhận thuộc về người thụ hưởng hiện tại và hồ sơ đã mở khóa (InProgress/Completed). */
function ownedReleasedGrants(userId) {
  return (db().beneficiaryGrants || []).filter(
    (g) => g.beneficiaryUserId === userId && RELEASED_HANDOVER_STATUSES.has(g.handoverStatus),
  )
}

function toListSummary(grant) {
  return {
    id: grant.id,
    vaultId: grant.vaultId,
    vaultName: grant.vaultName,
    ownerName: grant.ownerName,
    handoverCode: grant.handoverCode,
    handoverStatus: grant.handoverStatus,
    grantStatus: grant.grantStatus,
    assetTitle: grant.assetTitle,
    assetType: grant.assetType,
    sharePercentage: grant.sharePercentage,
    summaryNote: grant.summaryNote,
    unlockedAt: grant.unlockedAt,
    receiptCode: grant.receiptCode,
    receiptConfirmedAt: grant.receiptConfirmedAt,
    documentCount: grant.documents?.length || 0,
    secretCount: grant.secrets?.length || 0,
  }
}

function syncCaseCompletionAndNotification(grant, user) {
  const allGrants = db().beneficiaryGrants || []
  const siblings = allGrants.filter(
    (item) => item.handoverCode === grant.handoverCode && item.beneficiaryUserId === user.id,
  )
  const caseCompleted = siblings.length > 0 && siblings.every((item) => item.grantStatus === 'Confirmed')
  const nowIso = grant.receiptConfirmedAt || new Date().toISOString()

  if (caseCompleted) {
    siblings.forEach((item) => {
      item.handoverStatus = 'Completed'
      const hasCompletedStep = item.timeline?.some((t) => t.stage === 'Completed')
      if (!hasCompletedStep) {
        item.timeline = [
          ...(item.timeline || []),
          {
            stage: 'Completed',
            title: 'Hoàn tất bàn giao toàn bộ hồ sơ',
            at: nowIso,
            actor: `${user.fullName} (Người thụ hưởng)`,
            note: `Tất cả tài sản thuộc hồ sơ ${grant.handoverCode} đã được xác nhận nhận bàn giao.`,
          },
        ]
      }
    })
  } else {
    grant.timeline = [
      ...(grant.timeline || []),
      {
        stage: 'Confirmed',
        title: `Đã xác nhận biên nhận ${grant.receiptCode}`,
        at: nowIso,
        actor: `${user.fullName} (Người thụ hưởng)`,
        note: grant.receiptNote || 'Người thụ hưởng đã xác nhận tiếp nhận tài sản.',
      },
    ]
  }

  // Đánh dấu thông báo nhắc xác nhận biên nhận tương ứng nếu có
  const notifs = db().notifications || []
  notifs.forEach((n) => {
    if (n.role === 'Beneficiary' && n.referenceCode === grant.receiptCode && !n.isRead) {
      n.isRead = true
      n.readAt = nowIso
    }
  })

  return caseCompleted
}

export const beneficiaryHandlers = [
  http.get(`${API}/step-up/status`, ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error
    const session = activeStepUpSession(auth.user.id)
    return HttpResponse.json(stepUpPayload(auth.user, session))
  }),

  http.post(`${API}/step-up/request`, ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error
    const challengeId = `su-${randomId(10)}`
    const expiresAt = Date.now() + CHALLENGE_TTL_MS
    db().stepUpChallenges = db().stepUpChallenges || {}
    db().stepUpChallenges[auth.user.id] = { challengeId, expiresAt }
    persist()
    return HttpResponse.json({
      challengeId,
      expiresAt: new Date(expiresAt).toISOString(),
      channelHint: auth.user.email,
      message: 'Mã xác thực OTP đã được gửi tới email đã đăng ký.',
    })
  }),

  http.post(`${API}/step-up/verify`, async ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error
    const body = await request.json().catch(() => ({}))
    const challenge = db().stepUpChallenges?.[auth.user.id]
    if (!challenge || challenge.challengeId !== body.challengeId || Date.now() >= challenge.expiresAt) {
      return jsonError(400, 'Phiên gửi mã OTP đã hết hạn hoặc không hợp lệ. Vui lòng gửi lại mã mới.', 'INVALID_OTP')
    }
    if ((body.code || '').trim() !== DEMO_OTP) {
      return jsonError(400, 'Mã xác thực OTP không đúng. Vui lòng kiểm tra và thử lại.', 'INVALID_OTP')
    }

    delete db().stepUpChallenges[auth.user.id]
    const verifiedAt = Date.now()
    const expiresAt = verifiedAt + STEP_UP_TTL_MS
    db().stepUpSessions = db().stepUpSessions || {}
    db().stepUpSessions[auth.user.id] = { verifiedAt, expiresAt }
    persist()
    return HttpResponse.json(stepUpPayload(auth.user, db().stepUpSessions[auth.user.id]))
  }),

  http.get(`${API}/assets`, ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const url = new URL(request.url)
    const status = (url.searchParams.get('status') || '').trim()
    const search = (url.searchParams.get('search') || '').trim().toLowerCase()

    const allOwned = ownedReleasedGrants(auth.user.id)
    const filtered = allOwned.filter((g) => {
      if (status && g.grantStatus !== status) return false
      if (search) {
        const hay = `${g.assetTitle} ${g.vaultName} ${g.handoverCode} ${g.ownerName} ${g.receiptCode}`.toLowerCase()
        if (!hay.includes(search)) return false
      }
      return true
    })

    const session = activeStepUpSession(auth.user.id)
    return HttpResponse.json({
      items: filtered.map(toListSummary),
      stepUp: stepUpPayload(auth.user, session),
      stats: {
        total: allOwned.length,
        pendingReceipt: allOwned.filter((g) => g.grantStatus === 'PendingReceipt').length,
        confirmed: allOwned.filter((g) => g.grantStatus === 'Confirmed').length,
      },
    })
  }),

  http.get(`${API}/assets/:grantId`, ({ request, params }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const grant = ownedReleasedGrants(auth.user.id).find((g) => g.id === params.grantId)
    if (!grant) {
      return jsonError(
        404,
        'Không tìm thấy tài sản bàn giao hoặc hồ sơ chưa được mở khóa cho tài khoản của bạn.',
        'GRANT_NOT_ACCESSIBLE',
      )
    }

    const session = activeStepUpSession(auth.user.id)
    if (!session) {
      return jsonError(
        403,
        'Cần hoàn tất xác thực danh tính OTP trước khi xem thông tin giải mã và tài liệu bàn giao.',
        'STEP_UP_REQUIRED',
      )
    }

    return HttpResponse.json({
      grant: {
        ...toListSummary(grant),
        executorName: grant.executorName,
        verifierName: grant.verifierName,
        instructions: grant.instructions,
        receiptNote: grant.receiptNote,
        receiptProofHash: grant.receiptProofHash,
        secrets: grant.secrets,
        documents: (grant.documents || []).map((d) => ({
          id: d.id,
          name: d.name,
          mimeType: d.mimeType,
          size: d.size,
          uploadedAt: d.uploadedAt,
        })),
        timeline: grant.timeline,
      },
      stepUp: stepUpPayload(auth.user, session),
    })
  }),

  http.get(`${API}/assets/:grantId/documents/:docId/download`, ({ request, params }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const grant = ownedReleasedGrants(auth.user.id).find((g) => g.id === params.grantId)
    if (!grant) {
      return jsonError(404, 'Không tìm thấy tài liệu trong danh sách quyền tiếp nhận của bạn.', 'GRANT_NOT_ACCESSIBLE')
    }

    const session = activeStepUpSession(auth.user.id)
    if (!session) {
      return jsonError(403, 'Phiên xác thực OTP đã hết hạn. Vui lòng xác thực lại để tải tài liệu.', 'STEP_UP_REQUIRED')
    }

    const doc = (grant.documents || []).find((d) => d.id === params.docId)
    if (!doc) {
      return jsonError(404, 'Không tìm thấy tệp tài liệu yêu cầu.')
    }

    const downloadUrl =
      doc.previewUrl ||
      `data:${doc.mimeType || 'text/plain'};charset=utf-8,${encodeURIComponent(doc.previewText || '')}`

    return HttpResponse.json({
      id: doc.id,
      name: doc.name,
      mimeType: doc.mimeType,
      size: doc.size,
      previewText: doc.previewText || '',
      downloadUrl,
    })
  }),

  http.get(`${API}/handovers/status`, ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const grants = ownedReleasedGrants(auth.user.id)
    const map = new Map()

    grants.forEach((g) => {
      if (!map.has(g.handoverCode)) {
        map.set(g.handoverCode, {
          handoverCode: g.handoverCode,
          vaultName: g.vaultName,
          ownerName: g.ownerName,
          executorName: g.executorName,
          verifierName: g.verifierName,
          handoverStatus: g.handoverStatus,
          unlockedAt: g.unlockedAt,
          timeline: g.timeline || [],
          grants: [],
        })
      }
      map.get(g.handoverCode).grants.push({
        id: g.id,
        assetTitle: g.assetTitle,
        sharePercentage: g.sharePercentage,
        grantStatus: g.grantStatus,
        receiptCode: g.receiptCode,
        receiptConfirmedAt: g.receiptConfirmedAt,
      })
    })

    const cases = Array.from(map.values()).map((c) => {
      const confirmedCount = c.grants.filter((g) => g.grantStatus === 'Confirmed').length
      return {
        ...c,
        totalGrants: c.grants.length,
        confirmedGrants: confirmedCount,
      }
    })

    return HttpResponse.json({ cases })
  }),

  http.get(`${API}/receipts`, ({ request }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const grants = ownedReleasedGrants(auth.user.id)
    const items = grants.map((g) => ({
      grantId: g.id,
      receiptCode: g.receiptCode,
      handoverCode: g.handoverCode,
      handoverStatus: g.handoverStatus,
      vaultName: g.vaultName,
      ownerName: g.ownerName,
      assetTitle: g.assetTitle,
      assetType: g.assetType,
      sharePercentage: g.sharePercentage,
      grantStatus: g.grantStatus,
      unlockedAt: g.unlockedAt,
      receiptConfirmedAt: g.receiptConfirmedAt,
      receiptNote: g.receiptNote || '',
      receiptProofHash: g.receiptProofHash || null,
    }))

    return HttpResponse.json({
      items,
      stats: {
        total: items.length,
        pending: items.filter((i) => i.grantStatus === 'PendingReceipt').length,
        confirmed: items.filter((i) => i.grantStatus === 'Confirmed').length,
      },
    })
  }),

  http.post(`${API}/receipts/:grantId/confirm`, async ({ request, params }) => {
    const auth = requireBeneficiaryUser(request)
    if (auth.error) return auth.error

    const grant = ownedReleasedGrants(auth.user.id).find((g) => g.id === params.grantId)
    if (!grant) {
      return jsonError(404, 'Không tìm thấy biên nhận bàn giao thuộc quyền của bạn.', 'GRANT_NOT_ACCESSIBLE')
    }
    if (grant.grantStatus === 'Confirmed') {
      return jsonError(409, 'Biên nhận này đã được xác nhận trước đó.', 'RECEIPT_ALREADY_CONFIRMED')
    }

    const body = await request.json().catch(() => ({}))
    const nowIso = new Date().toISOString()
    grant.grantStatus = 'Confirmed'
    grant.receiptConfirmedAt = nowIso
    grant.receiptNote = (body.note || '').trim()
    grant.receiptProofHash = `sha256:${randomId(64)}`

    const caseCompleted = syncCaseCompletionAndNotification(grant, auth.user)
    persist()

    return HttpResponse.json({
      receipt: {
        grantId: grant.id,
        receiptCode: grant.receiptCode,
        handoverCode: grant.handoverCode,
        handoverStatus: grant.handoverStatus,
        vaultName: grant.vaultName,
        ownerName: grant.ownerName,
        assetTitle: grant.assetTitle,
        assetType: grant.assetType,
        sharePercentage: grant.sharePercentage,
        grantStatus: grant.grantStatus,
        unlockedAt: grant.unlockedAt,
        receiptConfirmedAt: grant.receiptConfirmedAt,
        receiptNote: grant.receiptNote,
        receiptProofHash: grant.receiptProofHash,
      },
      caseCompleted,
    })
  }),
]
