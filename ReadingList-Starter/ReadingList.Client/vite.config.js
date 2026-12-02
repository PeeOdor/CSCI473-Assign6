import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The API's CORS policy allows exactly this origin.
    host: 'localhost',
    port: 5051,
    strictPort: true,
    // Optional dev proxy: run with VITE_API_URL=/api/books to send API calls
    // through this server (useful when the browser can't reach port 5050 directly).
    proxy: {
      '/api': 'http://localhost:5050',
    },
  },
})
