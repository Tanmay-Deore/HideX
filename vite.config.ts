import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function devHmrCspPlugin(): Plugin {
  return {
    name: 'hidex-dev-hmr-csp',
    apply: 'serve',
    transformIndexHtml(html) {
      // Allow Vite React Fast Refresh inline preamble and local HMR websocket strictly in dev server.
      // Production builds preserve the locked-down script-src 'self' & connect-src 'self' meta in index.html.
      return html.replace(
        "script-src 'self';",
        "script-src 'self' 'unsafe-inline';"
      ).replace(
        "connect-src 'self';",
        "connect-src 'self' ws: wss:;"
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), devHmrCspPlugin()],
  worker: {
    format: 'es',
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          gsap: ['gsap'],
        },
      },
    },
  },
});
