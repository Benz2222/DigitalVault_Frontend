import { ShieldCheck } from 'lucide-react'

export default function Logo({ subtitle }) {
  return (
    <span className="av-logo">
      <span className="av-logo-mark"><ShieldCheck size={20} /></span>
      <span className="av-logo-text">
        AeternaVault
        {subtitle && <span className="av-logo-sub">{subtitle}</span>}
      </span>
    </span>
  )
}
