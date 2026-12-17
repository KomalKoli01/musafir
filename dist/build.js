const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const output = path.resolve(root, 'dist');

function loadEnv() {
  const values = {};
  try {
    for (const line of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match && !match[1].startsWith('#')) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  } catch {}
  return { ...values, ...process.env };
}

if (!output.startsWith(`${root}${path.sep}`)) {
  throw new Error('Build output must stay inside the project directory.');
}

fs.mkdirSync(output, { recursive: true });

const files = [
  'index.html',
  'styles.css',
  'cinematic.css',
  'brand.css',
  'cinematic.js',
  'app.js',
  'motion.js',
  'config',
  'data',
  'services',
  'build.js',
  'server.js',
  'package.json',
  '404.html',
  'assets',
  'vendor',
];

for (const file of files) {
  fs.cpSync(path.join(root, file), path.join(output, file), { recursive: true });
}

const env = loadEnv();
const apiBaseUrl = env.VITE_API_BASE_URL || '';
const googleClientId = env.VITE_GOOGLE_CLIENT_ID || '';
const seedEnabled = !/^(false|0|no)$/i.test(env.VITE_ENABLE_SEED_DATA || 'true');
fs.writeFileSync(path.join(output, 'runtime-config.js'), `window.MUSAFIR_CONFIG = ${JSON.stringify({
  apiBaseUrl, googleClientId, seedData: { enabled: seedEnabled }, timeoutMs: Number(env.VITE_API_TIMEOUT_MS) || 10000,
  endpoints: { vehicles: '/vehicles', bookings: '/bookings', login: '/auth/login', register: '/auth/register', googleLogin: '/auth/google' }
})};\n`);

console.log(`Built MUSAFIR site into ${path.relative(root, output)}/`);
