import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the Firefox manifest matches the Chrome release and points to runtime files', () => {
  const chrome = JSON.parse(source('../manifest.json'));
  const firefox = JSON.parse(source('../manifest.firefox.json'));
  assert.equal(firefox.version, chrome.version);
  assert.equal(firefox.name, 'ModeHarbor');
  assert.equal(firefox.browser_specific_settings.gecko.id, 'bettertab-zen@milankumawat01.github.io');
  assert.equal(firefox.browser_specific_settings.gecko.strict_min_version, '148.0');
  assert.deepEqual(firefox.host_permissions, ['https://*/*']);
  assert.ok(firefox.permissions.includes('search'));
  assert.deepEqual(firefox.background, { scripts: ['js/background.js'] });
  assert.ok(!firefox.permissions.includes('favicon'));
  assert.match(firefox.browser_specific_settings.gecko.id, /^[^@\s]+@[^@\s]+$/);
  for (const path of [
    ...firefox.background.scripts,
    ...firefox.content_scripts.flatMap((script) => script.js),
    ...Object.values(firefox.icons),
    firefox.chrome_url_overrides.newtab,
  ]) {
    assert.ok(existsSync(new URL('../' + path, import.meta.url)), path);
  }
});

test('the favicon API is used only with Chromium extension URLs', () => {
  const declaration = source('../js/icons.js').match(/^const hasChromeFavicon = .*;$/m)?.[0];
  assert.ok(declaration);
  const hasFavicon = (chrome) => runInNewContext(declaration + 'hasChromeFavicon;', { chrome });
  assert.ok(hasFavicon({ runtime: { getURL: () => 'chrome-extension://id/' } }));
  assert.ok(!hasFavicon({ runtime: { getURL: () => 'moz-extension://id/' } }));
  assert.ok(!hasFavicon(undefined));
});
