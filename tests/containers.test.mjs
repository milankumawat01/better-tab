import assert from 'node:assert/strict';
import { test } from 'node:test';

test('container launches fall back when a container goes away and only replace a tab after creating its successor', async () => {
  const identity = { cookieStoreId: 'firefox-container-1', name: 'Business' };
  const calls = [];
  const changes = {};
  let listed = [identity];
  let failCreate = false;
  globalThis.location = { pathname: '/newtab.html', assign: (url) => calls.push(['navigate', url]) };
  globalThis.browser = {
    contextualIdentities: {
      query: async () => listed,
      ...Object.fromEntries(['onCreated', 'onUpdated', 'onRemoved'].map((event) => [
        event, { addListener: (fn) => { changes[event] = fn; } },
      ])),
    },
    tabs: {
      getCurrent: async () => ({ id: 1, windowId: 2 }),
      create: async ({ cookieStoreId }) => {
        if (failCreate && cookieStoreId) throw new Error('Container removed');
        calls.push(['create', cookieStoreId || 'default']);
      },
      remove: async (id) => { calls.push(['close', id]); },
    },
  };

  try {
    const { watchContainers, resolveContainer, openInContainer } = await import('../js/containers.js');
    await watchContainers(() => {});
    const mode = { container: identity.cookieStoreId };
    assert.equal(resolveContainer({}, mode), identity);
    assert.equal(resolveContainer({ builtin: 'notes' }, mode), undefined);
    assert.equal(resolveContainer({ container: 'deleted' }, mode), undefined);
    const url = 'https://example.com/';
    await openInContainer(url, identity.cookieStoreId);
    assert.deepEqual(calls.splice(0), [['create', identity.cookieStoreId], ['close', 1]]);

    failCreate = true;
    await openInContainer(url, identity.cookieStoreId, { newTab: true });
    assert.deepEqual(calls.splice(0), [['create', 'default']]);

    listed = [];
    await changes.onRemoved();
    assert.equal(resolveContainer({}, mode), undefined);
    await openInContainer(url, identity.cookieStoreId);
    assert.deepEqual(calls, [['navigate', url]]);
  } finally {
    delete globalThis.browser;
    delete globalThis.location;
  }
});
