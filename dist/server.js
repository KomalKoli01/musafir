const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT) || 5173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.hdr': 'application/octet-stream',
  '.ico': 'image/x-icon',
};

function readEnvFile() {
  const values = {};
  try {
    for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match && !match[1].startsWith('#')) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  } catch {}
  return { ...values, ...process.env };
}

http.createServer((req, res) => {
  const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
  let requested;
  try {
    requested = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }

  const relative = requested === '/' ? 'index.html' : requested.replace(/^\/+/, '');
  if (relative === 'runtime-config.js') {
    const env = readEnvFile();
    const config = { apiBaseUrl: env.VITE_API_BASE_URL || '', googleClientId: env.VITE_GOOGLE_CLIENT_ID || '', seedData: { enabled: !/^(false|0|no)$/i.test(env.VITE_ENABLE_SEED_DATA || 'true') }, timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10000, endpoints: { vehicles: '/vehicles', bookings: '/bookings', login: '/auth/login', register: '/auth/register', googleLogin: '/auth/google' } };
    res.writeHead(200, { 'Content-Type': types['.js'], 'Cache-Control': 'no-store' }).end(`window.MUSAFIR_CONFIG = ${JSON.stringify(config)};`);
    return;
  }
  if (relative.split('/').some(part => part.startsWith('.') && part !== '.well-known')) {
    res.writeHead(404).end('Not found');
    return;
  }
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(file, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        fs.readFile(path.join(root, '404.html'), (pageError, page) => {
          res.writeHead(404, { 'Content-Type': pageError ? 'text/plain; charset=utf-8' : types['.html'] });
          res.end(pageError ? 'Not found' : page);
        });
        return;
      }
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Server error');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(content);
  });
}).listen(port, '0.0.0.0', () => {
  console.log(`MUSAFIR is running at http://localhost:${port}`);
});
