import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.argv[2] !== 'firefox') throw new Error('Usage: node scripts/package.mjs firefox');

const root = realpathSync(fileURLToPath(new URL('..', import.meta.url)));
const chromeManifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const firefoxManifest = readFileSync(join(root, 'manifest.firefox.json'), 'utf8');
if (JSON.parse(firefoxManifest).version !== chromeManifest.version) {
  throw new Error('manifest.firefox.json must use the same version as manifest.json');
}

const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });
const target = join(dist, 'firefox');
if (realpathSync(dist) !== dist || (existsSync(target) && realpathSync(target) !== target)) {
  throw new Error('The Firefox package must be built inside this repository');
}

rmSync(target, { recursive: true, force: true });
mkdirSync(target);
for (const file of ['newtab.html', 'styles.css', 'engine.html', 'engine.css', 'js', 'assets', 'vendor', 'LICENSE']) {
  cpSync(join(root, file), join(target, file), { recursive: true });
}
writeFileSync(join(target, 'manifest.json'), firefoxManifest);
console.log('Built dist/firefox/manifest.json');
