import { useEffect, useState } from 'react'
import { Lock, RefreshCw, ShieldCheck } from 'lucide-react'

function formatRemaining(ms) {
  if (ms <= 0) return '00:00'
  const totalSec = Math.floor(ms / 1000)
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0')
  const secs = String(totalSec % 60).padStart(2, '0')
  return `${mins}:${secs}`
}

/** Thanh trạng thái phiên xác thực bổ sung 15 phút cho Người thụ hưởng. */
export default function StepUpStatusBanner({ stepUp, onOpenStepUp, loading = false }) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!stepUp?.verified || !stepUp?.expiresAt) return undefined
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [stepUp?.verified, stepUp?.expiresAt])

  const expiresMs = stepUp?.expiresAt ? new Date(stepUp.expiresAt).getTime() : 0
  const remainingMs = stepUp?.verified && expiresMs ? Math.max(0, expiresMs - nowMs) : 0
  const isActive = Boolean(stepUp?.verified && remainingMs > 0)

  if (loading && !stepUp) {
    return (
      <div className="av-stepup-banner" aria-busy="true">
        <div className="av-stepup-lead">
          <div>
            <div className="av-stepup-title">Đang kiểm tra trạng thái xác thực bảo mật...</div>
            <div className="av-stepup-desc">Vui lòng chờ hệ thống đồng bộ phiên xác thực danh tính của bạn.</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`av-stepup-banner ${isActive ? 'is-verified' : 'is-locked'}`}>
      <div className="av-stepup-lead">
        <span className="av-stepup-icon" aria-hidden="true">
          {isActive ? <ShieldCheck size={22} /> : <Lock size={22} />}
        </span>
        <div>
          <div className="av-stepup-title">
            {isActive
              ? `Phiên xác thực OTP đang hiệu lực (${formatRemaining(remainingMs)})`
              : 'Yêu cầu xác thực danh tính OTP để mở khóa chi tiết tài sản'}
          </div>
          <div className="av-stepup-desc">
            {isActive
              ? 'Bạn đã hoàn tất xác thực bổ sung trong vòng 15 phút gần nhất và có thể xem khóa khôi phục, hướng dẫn chi tiết và tải tài liệu bàn giao.'
              : 'Để bảo vệ tài sản số, thông tin giải mã và tệp tài liệu chỉ hiển thị sau khi bạn xác nhận mã OTP gửi tới email đã đăng ký.'}
          </div>
        </div>
      </div>

      <div className="av-stepup-actions">
        <button
          type="button"
          className={isActive ? 'av-ghost-btn is-sm' : 'av-btn is-sm'}
          onClick={onOpenStepUp}
        >
          {isActive ? <RefreshCw size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
          <span>{isActive ? 'Gia hạn xác thực OTP' : 'Xác thực OTP ngay'}</span>
        </button>
      </div>
    </div>
  )
}
