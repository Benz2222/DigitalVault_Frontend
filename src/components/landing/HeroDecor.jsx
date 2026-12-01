import { FileText, Fingerprint, Heart, Hourglass, Key, LockKeyhole, Mail, Sparkle } from 'lucide-react'

// Icon nét mảnh, mờ, xoay nhẹ, rải quanh phần mở đầu. Chỉ để trang trí (ẩn với trình đọc màn hình).
// top/left tính theo % khung hero; size theo px; rotate theo độ; mobile: có hiện trên điện thoại không.
const ITEMS = [
  { Icon: Hourglass, top: 52, left: 14, size: 96, rotate: -18, mobile: true },
  { Icon: Mail, top: 14, left: 66, size: 84, rotate: 14 },
  { Icon: Sparkle, top: 48, left: 83, size: 80, rotate: 10, mobile: true },
  { Icon: LockKeyhole, top: 80, left: 72, size: 88, rotate: -10 },
  { Icon: Mail, top: 76, left: 30, size: 92, rotate: -22 },
  { Icon: Key, top: 16, left: 30, size: 64, rotate: 28 },
  { Icon: Heart, top: 22, left: 90, size: 52, rotate: 12 },
  { Icon: FileText, top: 18, left: 4, size: 60, rotate: -8 },
  { Icon: Fingerprint, top: 82, left: 92, size: 58, rotate: 6 },
]

export default function HeroDecor() {
  return (
    <div className="av-hero-decor" aria-hidden="true">
      {ITEMS.map(({ Icon, top, left, size, rotate, mobile }, i) => (
        <span
          key={`${top}-${left}`}
          className={`av-decor-item ${mobile ? '' : 'is-desktop-only'}`}
          style={{ top: `${top}%`, left: `${left}%`, '--r': `${rotate}deg`, animationDelay: `${i * -1.3}s` }}
        >
          <Icon size={size} strokeWidth={1} />
        </span>
      ))}
    </div>
  )
}
