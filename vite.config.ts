import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// public/ (photos, videos, CNAME) is copied to dist/ as it is; the built code goes to dist/build/.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: { assetsDir: 'build', copyPublicDir: !isSsrBuild },
}));
