importScripts("content/crt-presets.js");

const SESSION_KEY = "crtTabStates";
const SYNC_KEY = "crtUserDefaults";

function isRestrictedUrl(url) {
  if (!url) return true;
  return (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith("view-source:") ||
    url.startsWith("https://chrome.google.com/webstore") ||
    url.startsWith("https://chromewebstore.google.com")
  );
}

async function getUserDefaults() {
  const res = await chrome.storage.sync.get(SYNC_KEY);
  return { ...CRT_DEFAULT_CONFIG, ...(res[SYNC_KEY] || {}) };
}

async function saveUserDefaults(config) {
  await chrome.storage.sync.set({ [SYNC_KEY]: config });
}

async function getAllTabStates() {
  const res = await chrome.storage.session.get(SESSION_KEY);
  return res[SESSION_KEY] || {};
}

async function getTabState(tabId) {
  const states = await getAllTabStates();
  if (states[tabId]) return states[tabId];
  const defaults = await getUserDefaults();
  return { enabled: false, config: defaults };
}

async function setTabState(tabId, state) {
  const states = await getAllTabStates();
  states[tabId] = state;
  await chrome.storage.session.set({ [SESSION_KEY]: states });
  await updateBadge(tabId, state.enabled);
}

async function clearTabState(tabId) {
  const states = await getAllTabStates();
  if (tabId in states) {
    delete states[tabId];
    await chrome.storage.session.set({ [SESSION_KEY]: states });
  }
}

async function updateBadge(tabId, enabled) {
  try {
    await chrome.action.setBadgeText({ tabId, text: enabled ? "CRT" : "" });
    if (enabled) {
      await chrome.action.setBadgeBackgroundColor({ tabId, color: "#16a34a" });
    }
  } catch (_) {
    // Tab may already be closed
  }
}

async function applyToTab(tabId, state) {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab || isRestrictedUrl(tab.url)) {
    return { ok: false, reason: "restricted_url" };
  }

  try {
    // Check if engine is already injected in this page
    const pingResults = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => Boolean(window.__CRT_ENGINE_LOADED__)
    });
    const loaded = pingResults?.[0]?.result === true;

    if (!loaded && state.enabled) {
      await chrome.scripting.insertCSS({
        target: { tabId },
        files: ["content/retro-base.css"]
      });
      await chrome.scripting.executeScript({
        target: { tabId },
        files: [
          "content/crt-presets.js",
          "content/image-dither.js",
          "content/crt-overlay.js",
          "content/theme-engine.js"
        ]
      });
    }

    if (loaded || state.enabled) {
      await chrome.tabs.sendMessage(tabId, {
        type: "CRT_APPLY_STATE",
        enabled: state.enabled,
        config: state.config
      }).catch(async () => {
        // Fallback if message listener wasn't ready right after executeScript
        await chrome.scripting.executeScript({
          target: { tabId },
          func: (s) => {
            if (window.__CRT_THEME_ENGINE__) {
              window.__CRT_THEME_ENGINE__.apply(s.enabled, s.config);
            }
          },
          args: [state]
        });
      });
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err?.message || "injection_failed" };
  }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") return;
  if (!tab || isRestrictedUrl(tab.url)) return;
  const states = await getAllTabStates();
  const state = states[tabId];
  if (state && state.enabled) {
    await updateBadge(tabId, true);
    await applyToTab(tabId, state);
  }
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  await clearTabState(tabId);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (msg.type === "GET_TAB_STATE") {
      const state = await getTabState(msg.tabId);
      const tab = await chrome.tabs.get(msg.tabId).catch(() => null);
      sendResponse({
        state,
        restricted: !tab || isRestrictedUrl(tab.url),
        url: tab?.url || ""
      });
      return;
    }

    if (msg.type === "SET_TAB_STATE") {
      const nextState = {
        enabled: Boolean(msg.enabled),
        config: { ...CRT_DEFAULT_CONFIG, ...(msg.config || {}) }
      };
      await setTabState(msg.tabId, nextState);
      if (msg.saveAsDefault) {
        await saveUserDefaults(nextState.config);
      }
      const result = await applyToTab(msg.tabId, nextState);
      sendResponse({ state: nextState, result });
      return;
    }
  })();
  return true;
});
