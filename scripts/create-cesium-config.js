
const fs = require('node:fs');
const path = require('node:path');

const token = process.env.CESIUM_ACCESS_TOKEN;

if (!token) {
  console.error('Missing CESIUM_ACCESS_TOKEN environment variable.');
  process.exit(1);
}

const outputPath = path.join(
  __dirname,
  '..',
  'src',
  'app',
  'cesium-config.ts'
);

fs.writeFileSync(
  outputPath,
  `export const CESIUM_ACCESS_TOKEN = ${JSON.stringify(token)};\n`
);

console.log('Cesium configuration generated successfully.');
