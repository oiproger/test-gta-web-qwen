import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cesium from 'cesium';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      cesium: path.resolve(__dirname, './node_modules/cesium')
    }
  },
  define: {
    CESIUM_BASE_URL: JSON.stringify('/cesium/')
  },
  publicDir: 'public',
  server: {
    port: 3000
  }
});
