const api = globalThis.browser ?? globalThis.chrome;
const toggle = document.querySelector("#toggle");
const status = document.querySelector("#status");

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "เปิดใช้งานบน BiliBili" : "ปิดใช้งาน";
}

toggle.disabled = true;
api.storage.local.get({ darkMode: true }).then(({ darkMode }) => {
  render(darkMode);
  toggle.disabled = false;
});

api.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.darkMode) render(changes.darkMode.newValue ?? true);
});

toggle.addEventListener("change", () => {
  const darkMode = toggle.checked;
  render(darkMode);
  api.storage.local.set({ darkMode }).catch(() => {
    render(!darkMode);
    status.textContent = "บันทึกไม่สำเร็จ ลองอีกครั้ง";
  });
});
