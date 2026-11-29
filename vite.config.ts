import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import crypto from 'crypto';

function localCloudinarySignPlugin(): Plugin {
  return {
    name: 'local-cloudinary-sign',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      server.middlewares.use('/api/cloudinary-sign', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });
        req.on('end', () => {
          let requestedCloudName = '';
          try {
            const parsed = rawBody ? JSON.parse(rawBody) : {};
            if (typeof parsed?.cloudName === 'string') {
              requestedCloudName = parsed.cloudName.trim();
            }
          } catch {}

          const envCloudName = (env.CLOUDINARY_CLOUD_NAME || env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
          const cloudName =
            (requestedCloudName && /^[a-zA-Z0-9_-]+$/.test(requestedCloudName) ? requestedCloudName : '') ||
            (envCloudName && envCloudName !== 'brandshoots' ? envCloudName : '') ||
            envCloudName;
          const apiKey = (env.CLOUDINARY_API_KEY || env.VITE_CLOUDINARY_API_KEY || '').trim();
          const apiSecret = (env.CLOUDINARY_API_SECRET || '').trim();

          res.setHeader('Content-Type', 'application/json');
          if (!cloudName || !apiKey || !apiSecret) {
            res.statusCode = 503;
            res.end(JSON.stringify({ error: 'Upload signing is not configured' }));
            return;
          }

          const timestamp = Math.floor(Date.now() / 1000);
          const folder = 'brandshoots';
          const signature = crypto
            .createHash('sha1')
            .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
            .digest('hex');

          res.statusCode = 200;
          res.end(JSON.stringify({ cloudName, apiKey, signature, timestamp, folder }));
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localCloudinarySignPlugin()],
  server: {
    port: 3000,
    host: true,
    watch: {
      ignored: ['**/asset-backups/**', '**/reports/**', '**/public/fonts/**', '**/*.woff2']
    }
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-gsap': ['gsap'],
          'vendor-three': ['three'],
          'vendor-lenis': ['lenis'],
          'vendor-firebase': ['firebase/app', 'firebase/database'],
          'vendor-icons': ['lucide-react']
        }
      }
    },
    chunkSizeWarningLimit: 600
  }
});
