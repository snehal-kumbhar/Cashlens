import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      '/api': {
        target: 'https://api.worqhat.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        secure: true,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Remove all origin-related headers
            proxyReq.removeHeader('origin');
            proxyReq.removeHeader('referer');
            proxyReq.removeHeader('host');
            proxyReq.removeHeader('x-forwarded-host');
            proxyReq.removeHeader('x-forwarded-for');
            proxyReq.removeHeader('x-real-ip');
            
            // Set headers to look like request from API domain itself
            proxyReq.setHeader('host', 'api.worqhat.com');
            proxyReq.setHeader('origin', 'https://api.worqhat.com');
            proxyReq.setHeader('referer', 'https://api.worqhat.com/');
            
            console.log('Proxying request to:', proxyReq.path);
            console.log('Headers:', proxyReq.getHeaders());
          });
          
          proxy.on('error', (err, req, res) => {
            console.error('Proxy error:', err);
          });
          
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log('Response status:', proxyRes.statusCode);
          });
        }
      }
    }
  }
})
