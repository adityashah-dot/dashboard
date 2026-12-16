import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim();
    }
  }
}

function localApiPlugin() {
  return {
    name: 'local-read-only-api',
    configureServer(server) {
      loadEnvLocal();
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || '').split('?')[0];
        if (urlPath !== '/api/leaderboard' && urlPath !== '/api/targets') {
          return next();
        }
        try {
          const fileName = urlPath === '/api/leaderboard' ? 'leaderboard.js' : 'targets.js';
          const filePath = path.resolve(process.cwd(), 'api', fileName);
          const mtime = fs.statSync(filePath).mtimeMs;
          const modUrl = `${pathToFileURL(filePath).href}?t=${mtime}`;
          const { default: handler } = await import(modUrl);
          const url = new URL(req.url, 'http://localhost');
          const fakeReq = {
            method: req.method || 'GET',
            query: Object.fromEntries(url.searchParams.entries()),
          };
          const fakeRes = {
            statusCode: 200,
            setHeader(k, v) {
              res.setHeader(k, v);
            },
            status(code) {
              this.statusCode = code;
              return this;
            },
            json(payload) {
              res.statusCode = this.statusCode;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(payload));
            },
          };
          await handler(fakeReq, fakeRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    port: 5174,
    open: false,
  },
});
