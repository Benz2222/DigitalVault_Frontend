import { useState } from 'react'
import { KeyRound, MailCheck, RotateCw, ShieldCheck } from 'lucide-react'
import { requestStepUpOtp, verifyStepUpOtp } from '../../callapi/beneficiaryApi'
import { translateApiError } from '../../utils/apiErrors'
import { validateOtp } from '../../utils/validators'
import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import TextField from '../common/TextField'

/** Hộp thoại xác thực danh tính bổ sung bằng OTP (hiệu lực phiên 15 phút theo BR-25). */
export default function StepUpOtpModal({ show, onHide, channelHint = '', onVerified }) {
  const [challenge, setChallenge] = useState(null)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [apiError, setApiError] = useState('')
  const [requesting, setRequesting] = useState(false)
  const [verifying, setVerifying] = useState(false)

  const handleClose = () => {
    setChallenge(null)
    setCode('')
    setCodeError('')
    setApiError('')
    onHide?.()
  }

  const handleRequestOtp = async () => {
    setApiError('')
    setCodeError('')
    setRequesting(true)
    try {
      const res = await requestStepUpOtp()
      setChallenge(res)
    } catch (err) {
      setApiError(translateApiError(err))
    } finally {
      setRequesting(false)
    }
  }

  const handleVerify = async (event) => {
    event.preventDefault()
    if (!challenge?.challengeId) return
    const msg = validateOtp(code)
    if (msg) {
      setCodeError(msg)
      return
    }
    setCodeError('')
    setApiError('')
    setVerifying(true)
    try {
      const status = await verifyStepUpOtp({
        challengeId: challenge.challengeId,
        code: code.trim(),
        channelHint,
      })
      onVerified?.(status)
      handleClose()
    } catch (err) {
      setApiError(translateApiError(err))
    } finally {
      setVerifying(false)
    }
  }

  return (
    <AvModal
      show={show}
      onHide={handleClose}
      title="Xác thực danh tính OTP"
      subtitle="Phiên mở khóa thông tin giải mã và tài liệu bàn giao có hiệu lực trong 15 phút."
      footer={
        challenge ? (
          <>
            <button type="button" className="av-ghost-btn is-sm" onClick={handleClose} disabled={verifying}>
              Hủy bỏ
            </button>
            <button
              type="button"
              className="av-ghost-btn is-sm"
              onClick={handleRequestOtp}
              disabled={requesting || verifying}
            >
              <RotateCw size={15} aria-hidden="true" />
              <span>{requesting ? 'Đang gửi lại...' : 'Gửi lại mã'}</span>
            </button>
            <button type="submit" form="av-stepup-verify-form" className="av-btn is-sm" disabled={verifying}>
              <ShieldCheck size={16} aria-hidden="true" />
              <span>{verifying ? 'Đang xác nhận...' : 'Xác nhận OTP'}</span>
            </button>
          </>
        ) : (
          <>
            <button type="button" className="av-ghost-btn is-sm" onClick={handleClose} disabled={requesting}>
              Đóng
            </button>
            <button type="button" className="av-btn is-sm" onClick={handleRequestOtp} disabled={requesting}>
              <MailCheck size={16} aria-hidden="true" />
              <span>{requesting ? 'Đang gửi mã...' : 'Gửi mã xác thực OTP'}</span>
            </button>
          </>
        )
      }
    >
      {apiError && <Alert variant="error">{apiError}</Alert>}

      {!challenge ? (
        <div className="av-panel p-3">
          <div className="d-flex align-items-start gap-3">
            <span className="av-icon-tile flex-shrink-0">
              <KeyRound size={20} aria-hidden="true" />
            </span>
            <div>
              <div className="fw-semibold mb-1" style={{ color: 'var(--av-text)' }}>
                Yêu cầu xác thực bổ sung trước khi xem bí mật tài sản
              </div>
              <p className="mb-0" style={{ fontSize: 14, color: 'var(--av-text-soft)', lineHeight: 1.6 }}>
                Hệ thống sẽ gửi mã OTP 6 chữ số tới email đã đăng ký{' '}
                {channelHint ? <strong>({channelHint})</strong> : ''}. Sau khi xác nhận thành công, bạn có thể xem thông tin giải mã và tải tài liệu được bàn giao trong 15 phút.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form id="av-stepup-verify-form" onSubmit={handleVerify} noValidate>
          <Alert variant="success">
            Mã xác thực OTP đã được gửi tới <strong>{challenge.channelHint || channelHint}</strong>.
          </Alert>
          <TextField
            label="Mã xác thực OTP (6 chữ số)"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="Nhập mã 6 chữ số"
            maxLength={8}
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if (codeError) setCodeError('')
              if (apiError) setApiError('')
            }}
            error={codeError}
            hint="Mã OTP có hiệu lực trong 5 phút. Kiểm tra hộp thư đến hoặc thư rác."
            autoFocus
          />
        </form>
      )}
    </AvModal>
  )
}
