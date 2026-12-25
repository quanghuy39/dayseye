// Cấu hình Vite: bật React và Tailwind CSS.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Ô soạn thảo TipTap làm file JS lớn hơn mức cảnh báo mặc định 500 kB (khi tải về được nén còn khoảng 1/3).
  build: { chunkSizeWarningLimit: 1200 },
})
