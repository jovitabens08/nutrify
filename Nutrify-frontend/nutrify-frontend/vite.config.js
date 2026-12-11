import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development every request that starts with /api is forwarded to your
// Express server, so the browser never has to deal with CORS.
// Change the target if your backend runs on another port.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.BACKEND_URL || 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
