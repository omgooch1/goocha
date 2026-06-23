import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createRequire } from 'module';
import { readBody } from './scripts/devApiUtils.js';

const require = createRequire(import.meta.url);

const routeMap = {
  '/api/catalog': './api/catalog.js',
  '/api/applications': './api/applications.js',
  '/api/feedback': './api/feedback.js',
  '/api/telegram': './api/telegram.js',
  '/api/admin/login': './api/admin/login.js',
  '/api/admin/logout': './api/admin/logout.js',
  '/api/admin/data': './api/admin/data.js',
  '/api/admin/catalog': './api/admin/catalog.js',
  '/api/admin/applications': './api/admin/applications.js',
};

function apiDevPlugin() {
  return {
    name: 'api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0];
        const handlerPath = routeMap[url];
        if (!handlerPath) return next();

        try {
          const handler = require(handlerPath);
          const bodyText =
            req.method && ['POST', 'PUT', 'PATCH'].includes(req.method)
              ? await readBody(req)
              : '';

          const mockReq = {
            method: req.method,
            headers: req.headers,
            body: bodyText ? JSON.parse(bodyText) : undefined,
          };

          const mockRes = {
            statusCode: 200,
            headers: {},
            setHeader(key, value) {
              this.headers[key.toLowerCase()] = value;
            },
            status(code) {
              this.statusCode = code;
              return this;
            },
            end(payload) {
              res.statusCode = this.statusCode;
              Object.entries(this.headers).forEach(([k, v]) => res.setHeader(k, v));
              res.end(payload);
            },
          };

          await handler(mockReq, mockRes);
        } catch (error) {
          console.error('[api-dev]', error);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Internal server error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), apiDevPlugin()],
});
