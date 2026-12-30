// TabTrail service worker (Manifest V3)
const API = 'http://localhost:5000/api';
const STALE_DAYS = 3;

async function getToken() {
  const { token } = await chrome.storage.local.get('token');
  return token || null;
}

async function api(path, options = {}) {
  const token = await getToken();
  if (!token) throw new Error('Not logged in');
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || res.statusText);
  return res.json();
}

// tabId -> noteId  (kept in storage because the service worker can be killed at any time)
async function getTabMap() {
  const { tabMap } = await chrome.storage.local.get('tabMap');
  return tabMap || {};
}
async function setTabMap(tabMap) {
  await chrome.storage.local.set({ tabMap });
}

// Tabs the user chose to skip this session, so we don't nag.
async function getSkipped() {
  const { skipped } = await chrome.storage.session.get('skipped');
  return skipped || {};
}
async function setSkipped(skipped) {
  await chrome.storage.session.set({ skipped });
}

const isTrackable = (url) => /^https?:\/\//.test(url || '');

// Ask "why are you here?" when a page finishes loading in a tab with no intent yet.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !isTrackable(tab.url)) return;
  if (!(await getToken())) return;

  const tabMap = await getTabMap();
  if (tabMap[tabId]) return;

  const skipped = await getSkipped();
  if (skipped[tabId]) return;

  chrome.tabs.sendMessage(tabId, { type: 'ASK_INTENT' }).catch(() => {});
});

// Mark a note as "seen" whenever its tab is focused, so only forgotten tabs get nudged.
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tabMap = await getTabMap();
    const noteId = tabMap[tabId];
    if (noteId) {
      await api(`/notes/${noteId}`, {
        method: 'PATCH',
        body: JSON.stringify({ lastSeenAt: new Date().toISOString() }),
      });
    }
  } catch {
    /* offline or logged out: ignore */
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const tabMap = await getTabMap();
  if (tabMap[tabId]) {
    delete tabMap[tabId];
    await setTabMap(tabMap);
  }
  const skipped = await getSkipped();
  if (skipped[tabId]) {
    delete skipped[tabId];
    await setSkipped(skipped);
  }
});

// Messages from the content script
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const tab = sender.tab;
  if (!tab) return;

  if (msg.type === 'SAVE_INTENT') {
    (async () => {
      try {
        const note = await api('/notes', {
          method: 'POST',
          body: JSON.stringify({
            intent: msg.intent,
            url: tab.url,
            title: tab.title,
            favicon: tab.favIconUrl || '',
          }),
        });
        const tabMap = await getTabMap();
        tabMap[tab.id] = note._id;
        await setTabMap(tabMap);
        sendResponse({ ok: true });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true; // async response
  }

  if (msg.type === 'SKIP_INTENT') {
    (async () => {
      const skipped = await getSkipped();
      skipped[tab.id] = true;
      await setSkipped(skipped);
      sendResponse({ ok: true });
    })();
    return true;
  }
});

// Gentle nudges for forgotten tabs
chrome.alarms.create('checkStale', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'checkStale') return;
  try {
    const stale = await api(`/notes/stale?days=${STALE_DAYS}`);
    if (!stale.length) return;

    const first = stale[0];
    chrome.notifications.create('tabtrail-stale', {
      type: 'basic',
      iconUrl:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="14" fill="%234f46e5"/></svg>',
      title: `${stale.length} forgotten tab${stale.length > 1 ? 's' : ''}`,
      message: `You opened "${first.title || first.url}" to: ${first.intent}. Still need it?`,
    });
  } catch {
    /* not logged in or offline */
  }
});

chrome.notifications.onClicked.addListener(() => {
  // Opening the popup programmatically isn't allowed everywhere, so just clear the notification.
  chrome.notifications.clear('tabtrail-stale');
});
