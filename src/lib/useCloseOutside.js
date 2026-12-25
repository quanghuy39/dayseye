// Bấm ra ngoài thì đóng, dùng cho menu tài khoản và danh sách chọn.
// refs là các phần được tính là "bên trong".
import { useEffect } from 'react'

export function useCloseOutside(open, onClose, ...refs) {
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event) {
      if (!refs.some((ref) => ref.current?.contains(event.target))) onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])
}
