/* ARIAMIR Speed — popup logic (برند آریامیر)
   ساختهٔ امیر سیدی (Amir Seyedi) · ARIAMIR — https://ariamir.ct.ws · مجوز MIT */
"use strict";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 5];
const $ = (sel) => document.querySelector(sel);

const fmt = (r) =>
  (r % 1 === 0 ? String(r) : String(r).replace(/0+$/, "").replace(/\.$/, "")) + "×";

/* ---------- تم ---------- */
const THEME_CYCLE = ["dark", "light", "system"];
const THEME_ICON = { dark: "🌙", light: "☀️", system: "◐" };
const THEME_TITLE = {
  dark: "تم: تیره (برای تغییر بزن)",
  light: "تم: روشن (برای تغییر بزن)",
  system: "تم: هماهنگ با سیستم (برای تغییر بزن)"
};

const resolvedTheme = (t) => {
  if (t === "system") {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return t === "light" ? "light" : "dark";
};

function applyTheme(t) {
  const resolved = resolvedTheme(t);
  document.documentElement.setAttribute("data-theme", resolved);
  const mark = $(".pop-mark");
  if (mark) mark.src = resolved === "light" ? "../icons/mark-green.png" : "../icons/mark-dark.png";
  const btn = $("#themeBtn");
  if (btn) {
    btn.textContent = THEME_ICON[t] || "◐";
    btn.title = THEME_TITLE[t] || "تغییر تم";
  }
}

/* ---------- ساخت چیپ‌ها ---------- */
const chipsBox = $("#chips");
const chipButtons = [];
for (const s of SPEEDS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = fmt(s);
  b.dataset.rate = String(s);
  b.addEventListener("click", () => setSpeed(s));
  chipsBox.appendChild(b);
  chipButtons.push(b);
}

function paintSpeed(rate) {
  $("#speedValue").textContent = fmt(rate);
  for (const b of chipButtons) {
    b.classList.toggle("is-active", Math.abs(Number(b.dataset.rate) - rate) < 0.01);
  }
}

function setYouTubeState(onYT) {
  $("#liveDot").classList.toggle("is-off", !onYT);
  for (const b of chipButtons) b.disabled = !onYT;
  $("#speedHint").textContent = onYT
    ? "تغییرات بلافاصله روی ویدیوی باز اعمال می‌شود."
    : "این صفحه یوتیوب نیست؛ برای استفاده، یک ویدیو از youtube.com باز کن.";
}

/* ---------- ارتباط با تب فعال ---------- */
function withActiveYouTubeTab(cb) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || tab.id == null) return cb(null);
    chrome.tabs.sendMessage(tab.id, { type: "ariamir-speed:get" }, (resp) => {
      if (chrome.runtime.lastError || !resp) return cb(null);
      cb(resp);
    });
  });
}

function refresh() {
  withActiveYouTubeTab((resp) => {
    if (!resp) {
      setYouTubeState(false);
      $("#speedValue").textContent = "—";
      return;
    }
    setYouTubeState(true);
    paintSpeed(resp.speed);
    $("#swEnabled").checked = resp.enabled;
    $("#swPlayerButton").checked = resp.playerButton;
    $("#swRemember").checked = resp.rememberPerVideo;
  });
}

function setSpeed(rate) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs && tabs[0];
    if (!tab || tab.id == null) return;
    chrome.tabs.sendMessage(tab.id, { type: "ariamir-speed:set", rate }, (resp) => {
      if (chrome.runtime.lastError || !resp) return;
      paintSpeed(resp.speed);
    });
  });
}

/* ---------- سوییچ‌ها (نوشتن مستقیم در storage؛ محتوا خودش ری‌اکتش می‌کند) ---------- */
const bindSwitch = (id, key) => {
  $(id).addEventListener("change", (e) => {
    chrome.storage.local.set({ [key]: e.target.checked });
  });
};
bindSwitch("#swEnabled", "enabled");
bindSwitch("#swPlayerButton", "playerButton");
bindSwitch("#swRemember", "rememberPerVideo");

/* ---------- تم ---------- */
$("#themeBtn").addEventListener("click", () => {
  chrome.storage.local.get(["theme"], (items) => {
    const cur = (items && items.theme) || "dark";
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(cur) + 1) % THEME_CYCLE.length];
    chrome.storage.local.set({ theme: next });
    applyTheme(next);
  });
});

/* ---------- دکمه تنظیمات ---------- */
$("#openOptions").addEventListener("click", () => chrome.runtime.openOptionsPage());

/* ---------- init ---------- */
chrome.storage.local.get(["theme"], (items) => {
  applyTheme((items && items.theme) || "dark");
});
refresh();
