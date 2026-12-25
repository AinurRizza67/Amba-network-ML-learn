import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { contentSecurityPolicy } from './security-policy.ts';

function policyPlugin(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
        injectTo: 'head-prepend',
      },
    ],
    generateBundle() {
      const headers = [
        '/*',
        `  Content-Security-Policy: ${contentSecurityPolicy}; frame-ancestors 'none'`,
        '  X-Content-Type-Options: nosniff',
        '  X-Frame-Options: DENY',
        '  Referrer-Policy: no-referrer',
        '  Cross-Origin-Opener-Policy: same-origin',
        '  Cross-Origin-Resource-Policy: same-origin',
        '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()',
        '  Strict-Transport-Security: max-age=31536000',
        '/assets/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '/pyodide/*',
        '  Cache-Control: public, max-age=86400',
        '/models/*',
        '  Cache-Control: public, max-age=86400',
        '',
      ];
      this.emitFile({ type: 'asset', fileName: '_headers', source: headers.join('\n') });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), policyPlugin()],
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['pyodide'] },
  build: { target: 'es2022', assetsInlineLimit: 0, sourcemap: false, chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1' },
});
