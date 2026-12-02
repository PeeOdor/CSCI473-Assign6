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
  },
})
