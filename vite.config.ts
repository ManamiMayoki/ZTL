import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

function vercelApiDevPlugin(): Plugin {
  return {
    name: 'meridian-local-api',
    configureServer(server) {
      server.middlewares.use('/api', async (req: IncomingMessage, res: ServerResponse, next) => {
        const urlPath = (req.url || '/').split('?')[0].replace(/^\/+|\/+$/g, '');
        const routeMap: Record<string, string> = {
          health: '/api/health.ts',
          analyze: '/api/analyze.ts',
          plan: '/api/plan.ts',
          copilot: '/api/copilot.ts',
          'audit/verify': '/api/audit/verify.ts',
          'security/redteam': '/api/security/redteam.ts',
        };
        const modulePath = routeMap[urlPath];
        if (!modulePath) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'API route not found', path: `/api/${urlPath}` }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          let parsedBody: unknown = undefined;
          if (rawBody.trim().length > 0) {
            try {
              parsedBody = JSON.parse(rawBody);
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Invalid JSON request body' }));
              return;
            }
          }

          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod.default;
          const fullUrl = new URL(req.url || '/', 'http://localhost:5173');
          const query: Record<string, string> = {};
          fullUrl.searchParams.forEach((v, k) => {
            query[k] = v;
          });

          const mockReq = Object.assign(req, { body: parsedBody, query });
          const mockRes = Object.assign(res, {
            status(code: number) {
              res.statusCode = code;
              return mockRes;
            },
            json(payload: unknown) {
              if (!res.headersSent) {
                res.setHeader('Content-Type', 'application/json');
              }
              res.end(JSON.stringify(payload));
              return mockRes;
            },
            send(payload: unknown) {
              if (typeof payload === 'string' || Buffer.isBuffer(payload)) {
                res.end(payload);
              } else {
                if (!res.headersSent) {
                  res.setHeader('Content-Type', 'application/json');
                }
                res.end(JSON.stringify(payload));
              }
              return mockRes;
            },
          });

          await handler(mockReq, mockRes);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), vercelApiDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
          gsap: ['gsap'],
          router: ['react-router-dom'],
        },
      },
    },
  },
});
