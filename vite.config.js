import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
    server: {
    host: "0.0.0.0", // Allows access on mobile (LAN)
    port: 5173,      // You can change if needed
  },
  plugins: [react(),  tailwindcss(),],
})
