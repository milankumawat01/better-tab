const api = globalThis.browser;
let identities = [];

export const hasContainers = () => typeof api?.contextualIdentities?.query === 'function';
export const listContainers = () => identities;
export const getContainer = (id) => identities.find((identity) => identity.cookieStoreId === id);

export async function watchContainers(onChange) {
  if (!hasContainers()) return;
  let revision = 0;
  const load = async () => {
    const request = ++revision;
    const list = await api.contextualIdentities.query({}).catch(() => []);
    if (request !== revision) return;
    identities = list;
    onChange();
  };
  for (const event of ['onCreated', 'onUpdated', 'onRemoved']) {
    api.contextualIdentities[event].addListener(load);
  }
  await load();
}

export function resolveContainer(app, mode, folderId) {
  if (!app?.builtin) return getContainer(app?.container || folderId || mode?.container);
}

export async function openInContainer(url, cookieStoreId, { newTab = false } = {}) {
  if (!hasContainers() || !/^https?:\/\//i.test(url) || !URL.canParse(url)) return;
  const current = await api.tabs.getCurrent().catch(() => null);
  const tab = { url, windowId: current?.windowId };
  if (getContainer(cookieStoreId)) {
    try {
      await api.tabs.create({ ...tab, cookieStoreId });
    } catch {
      if (newTab) await api.tabs.create(tab).catch(() => {});
      else location.assign(url);
      return;
    }
    if (!newTab && current && location.pathname === '/newtab.html') {
      await api.tabs.remove(current.id).catch(() => {});
    }
  } else if (newTab) {
    await api.tabs.create(tab).catch(() => {});
  } else {
    location.assign(url);
  }
}

export function containerLink(event, identity, url = event.currentTarget.href) {
  const link = event.currentTarget;
  if (!identity || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || !/^https?:$/.test(link.protocol)) return;
  event.preventDefault();
  void openInContainer(url, identity.cookieStoreId, { newTab: link.target === '_blank' });
}

export function containerDot(identity) {
  const dot = document.createElement('span');
  dot.className = 'c-dot';
  dot.style.setProperty('--container-color', identity.colorCode);
  dot.title = identity.name;
  dot.setAttribute('aria-hidden', 'true');
  return dot;
}

export function fillContainerPicker(select, value, defaultLabel = 'Default (use mode)') {
  select.replaceChildren(new Option(defaultLabel, ''), ...identities.map((entry) => new Option(entry.name, entry.cookieStoreId)));
  select.value = getContainer(value) ? value : '';
}

export function containerPicker(label, value, onChange, defaultLabel) {
  const select = document.createElement('select');
  select.className = 's-input container-picker';
  select.setAttribute('aria-label', label);
  fillContainerPicker(select, value, defaultLabel);
  select.addEventListener('change', () => onChange(select.value));
  return select;
}
