import { useEffect } from 'react'

/**
 * Hiện dần các phần tử có class `av-reveal` bên trong `rootRef` khi cuộn tới.
 * Mỗi phần tử có thể đặt `style={{ '--delay': '120ms' }}` để xuất hiện lần lượt.
 * Trình duyệt không có IntersectionObserver → hiện ngay.
 * Người dùng bật "giảm chuyển động" → CSS chỉ làm mờ dần, không trượt (xem index.css).
 */
export function useScrollReveal(rootRef, refreshKey) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const items = Array.from(root.querySelectorAll('.av-reveal'))
    if (typeof window.IntersectionObserver !== 'function') {
      items.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target) // chỉ chạy một lần
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // refreshKey: chạy lại khi nội dung được render (vd trang hết trạng thái "đang tải").
  }, [rootRef, refreshKey])
}
