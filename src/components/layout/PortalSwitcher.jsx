import { useNavigate } from 'react-router-dom'
import { ROLE_INFO, roleLabel } from '../../utils/roleRoutes'
import { setPortalPreference } from '../../utils/tokenStorage'

/** Chỉ hiện khi tài khoản có từ 2 vai trò trở lên. */
export default function PortalSwitcher({ roles, current }) {
  const navigate = useNavigate()
  if (!roles || roles.length < 2) return null

  const onChange = (e) => {
    const role = e.target.value
    setPortalPreference(role)
    navigate(ROLE_INFO[role].home)
  }

  return (
    <div className="av-portal-switch">
      <label htmlFor="portal-switch">Bạn đang dùng với vai trò</label>
      <select id="portal-switch" className="av-input" value={current} onChange={onChange}>
        {roles.map((r) => (
          <option key={r} value={r}>{roleLabel(r)}</option>
        ))}
      </select>
    </div>
  )
}
