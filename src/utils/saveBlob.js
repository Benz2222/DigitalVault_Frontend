/** Tải tệp về máy từ Blob (trình duyệt cũ / môi trường test không có createObjectURL thì bỏ qua). */
export function saveBlob(blob, fileName) {
  if (typeof URL.createObjectURL !== 'function') return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
