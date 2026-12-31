const api = globalThis.browser ?? globalThis.chrome;
let enabled = false;
let addedNightMode = false;
let changedDuringStartup = false;

function ensureTheme() {
  const root = document.documentElement;
  if (!root.classList.contains("night-mode")) {
    addedNightMode = true;
    root.classList.add("night-mode");
  }
}

const observer = new MutationObserver(ensureTheme);

function applyDarkMode(value) {
  const root = document.documentElement;
  if (!root || enabled === value) return;
  enabled = value;
  root.toggleAttribute("data-bili-dark", enabled);
  if (enabled) {
    ensureTheme();
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
  } else {
    observer.disconnect();
    if (addedNightMode) root.classList.remove("night-mode");
    addedNightMode = false;
  }
}

function start() {
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.darkMode) return;
    changedDuringStartup = true;
    applyDarkMode(changes.darkMode.newValue ?? true);
  });
  api.storage.local.get({ darkMode: true }).then(({ darkMode }) => {
    if (!changedDuringStartup) applyDarkMode(darkMode);
  });
}

if (document.documentElement) {
  start();
} else {
  const ready = new MutationObserver(() => {
    if (!document.documentElement) return;
    ready.disconnect();
    start();
  });
  ready.observe(document, { childList: true });
}
