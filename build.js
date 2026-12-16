const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const output = path.resolve(root, 'dist');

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
  'build.js',
  'server.js',
  'package.json',
  'assets',
  'vendor',
];

for (const file of files) {
  fs.cpSync(path.join(root, file), path.join(output, file), { recursive: true });
}

console.log(`Built MUSAFIR site into ${path.relative(root, output)}/`);
