/* ==========================================================
   ARIAMIR Speed — content script
   سرعت پخش یوتیوب فراتر از سقف ۲×: ۲٫۵ · ۳ · ۳٫۵ · ۴ · ۵
   بدون ارسال داده؛ تنظیمات فقط در chrome.storage.local
   ساختهٔ امیر سیدی (Amir Seyedi) · ARIAMIR — https://ariamir.ct.ws
   مجوز MIT · متن‌باز
   ========================================================== */
"use strict";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 5];
const YT_MENU_SPEEDS = [2.5, 3, 3.5, 4, 5]; // گزینه‌های اضافی داخل منوی «سرعت پخش» خود یوتیوب
const PER_VIDEO_MAX = 50;

const DEFAULTS = {
  enabled: true,          // فعال‌سازی روی یوتیوب
  playerButton: true,     // دکمه داخل نوار کنترل پلیر
  applyDefault: true,     // اعمال خودکار سرعت پیش‌فرض روی هر ویدیو
  rememberPerVideo: true, // یادآوری سرعت انتخابی برای هر ویدیو
  defaultSpeed: 1,        // سرعت پیش‌فرض ویدیوهای جدید
  theme: "dark",          // dark | light | system — برای پاپ‌آپ/تنظیمات
  perVideo: {}            // { videoId: rate }
};

let state = { ...DEFAULTS };
let videoEl = null;
let desiredRate = 1;
let lastProgrammaticSet = { rate: null, at: 0 };
let observer = null;
let lastAdEndedAt = 0;

const isAdShowing = () => {
  const player = document.querySelector(".html5-video-player");
  return !!(
    player &&
    (player.classList.contains("ad-showing") ||
      player.classList.contains("ad-interrupting"))
  );
};

/* ---------- helpers ---------- */

const fmt = (r) =>
  (r % 1 === 0 ? String(r) : String(r).replace(/0+$/, "").replace(/\.$/, "")) + "×";

const videoId = () => {
  try {
    const u = new URL(location.href);
    if (u.pathname === "/watch") return u.searchParams.get("v");
    const m = u.pathname.match(/^\/(shorts|live)\/([^/?]+)/);
    if (m) return m[2];
    return null;
  } catch {
    return null;
  }
};

const getVideo = () =>
  document.querySelector("video.html5-main-video") ||
  document.querySelector("video");

const clampRate = (r) => {
  const n = Number(r);
  return Number.isFinite(n) ? Math.min(Math.max(n, 0.25), 5) : 1;
};

const loadState = () =>
  new Promise((resolve) => {
    chrome.storage.local.get(
      ["enabled", "playerButton", "applyDefault", "rememberPerVideo", "defaultSpeed", "theme", "perVideo"],
      (items) => {
        state = { ...DEFAULTS, ...items, perVideo: (items && items.perVideo) || {} };
        resolve(state);
      }
    );
  });

const savePartial = (patch) => {
  state = { ...state, ...patch };
  chrome.storage.local.set(patch);
};

const rememberForVideo = (rate) => {
  if (!state.rememberPerVideo) return;
  const id = videoId();
  if (!id) return;
  const perVideo = { ...state.perVideo, [id]: rate };
  const keys = Object.keys(perVideo);
  if (keys.length > PER_VIDEO_MAX) {
    // حذف قدیمی‌ترین‌ها (ترتیب درج آبجکت)
    for (const k of keys.slice(0, keys.length - PER_VIDEO_MAX)) delete perVideo[k];
  }
  savePartial({ perVideo });
};

/* ---------- rate application ---------- */

function setRate(rate, opts = {}) {
  const { user = true, persist = true } = opts;
  const v = getVideo();
  desiredRate = clampRate(rate);
  if (v) {
    lastProgrammaticSet = { rate: desiredRate, at: Date.now() };
    try {
      v.playbackRate = desiredRate;
      v.defaultPlaybackRate = desiredRate;
    } catch (_) { /* برخی ویدیوها اجازهٔ تغییر نمی‌دهند */ }
  }
  if (user && state.enabled) {
    if (persist) rememberForVideo(desiredRate);
    updatePlayerUI(desiredRate);
  }
  return desiredRate;
}

function initialRateForThisVideo() {
  const id = videoId();
  if (id && state.perVideo && typeof state.perVideo[id] === "number") {
    return clampRate(state.perVideo[id]); // سرعت یادگرفته‌شدهٔ همین ویدیو
  }
  if (state.applyDefault) return clampRate(state.defaultSpeed);
  return 1;
}

function applyInitialRate() {
  const v = getVideo();
  if (!state.enabled) return;
  setRate(initialRateForThisVideo(), { user: false, persist: false });
}

function stepRate(direction) {
  const v = getVideo();
  const current = v ? v.playbackRate : desiredRate;
  // نزدیک‌ترین ایندکس به سرعت فعلی
  let idx = SPEEDS.findIndex((s) => Math.abs(s - current) < 0.01);
  if (idx === -1) {
    idx = SPEEDS.reduce(
      (best, s, i) => (Math.abs(s - current) < Math.abs(SPEEDS[best] - current) ? i : best),
      0
    );
  }
  const next = SPEEDS[Math.min(Math.max(idx + direction, 0), SPEEDS.length - 1)];
  setRate(next, { user: true, persist: true });
}

/* ---------- player UI (دکمه و پنل داخل پلیر) ---------- */

const SPEED_PANEL_ID = "ariamir-speed-panel";
const BTN_ID = "ariamir-speed-btn";
const FAB_ID = "ariamir-speed-fab";

window.__ariamirSpeed = window.__ariamirSpeed || {
  controls: "unknown",
  mode: "none",
  at: 0
};

/* ---------- تزریق گزینه‌ها داخل منوی «سرعت پخش» خود یوتیوب ---------- */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const normalizeMenuLabel = (s) =>
  String(s || "")
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٫,]/g, ".")
    .replace(/×|x$/i, "")
    .trim()
    .toLowerCase();

const SPEED_MENU_TOKENS = new Set([
  "0.25", "0.5", "0.75",
  "normal", "عادی", "معمولی",
  "1", "1.25", "1.5", "1.75", "2"
]);

function isSpeedMenu(menu) {
  const labels = [...menu.querySelectorAll(".ytp-menuitem-label")].map((el) =>
    normalizeMenuLabel(el.textContent)
  );
  if (labels.length < 5) return false;
  const hits = labels.filter((l) => SPEED_MENU_TOKENS.has(l)).length;
  return hits >= 4; // منوی سرعت است، نه کیفیت/کپشن/زیرنویس
}

const menuItemRate = (item) => {
  const lab = item.querySelector(".ytp-menuitem-label");
  const n = Number(normalizeMenuLabel(lab && lab.textContent));
  return Number.isFinite(n) ? n : NaN;
};

function syncNativeInjectedItems(rate) {
  document.querySelectorAll("[data-ariamir-speed-item]").forEach((el) => {
    el.setAttribute(
      "aria-checked",
      Math.abs(Number(el.dataset.rate) - rate) < 0.01 ? "true" : "false"
    );
  });
}

function injectIntoSpeedMenu(menu) {
  try {
    if (!menu || menu.dataset.ariamirInjected === "1") return;
    if (!isSpeedMenu(menu)) return;

    // قالب را از آیتم واقعی «2» بگیر تا ظاهر و ساختار بومی بماند
    const template =
      [...menu.querySelectorAll(".ytp-menuitem")].find((el) => menuItemRate(el) === 2) ||
      menu.querySelector(".ytp-menuitem");
    if (!template) return;

    const currentRate = getVideo() ? getVideo().playbackRate : desiredRate;

    for (const speed of YT_MENU_SPEEDS) {
      const item = template.cloneNode(true);
      item.dataset.ariamirSpeedItem = "1";
      item.dataset.rate = String(speed);
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("tabindex", "0");
      item.setAttribute("title", fmt(speed) + " — ARIAMIR Speed");
      item.classList.add("ariamir-menuitem-extra");

      const lab = item.querySelector(".ytp-menuitem-label");
      if (lab) lab.textContent = String(speed); // مثل خود یوتیوب: عدد خام بدون ×

      item.setAttribute(
        "aria-checked",
        Math.abs(currentRate - speed) < 0.01 ? "true" : "false"
      );

      item.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          setRate(speed, { user: true, persist: true }); // ذخیره برای همین ویدیو
          syncNativeInjectedItems(speed);
          // بستن منوی خود یوتیوب با همان دکمه‌ای که بازش کرده بود
          const toggle = document.querySelector(".ytp-settings-button");
          if (toggle) toggle.click();
        },
        true
      );
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });

      menu.appendChild(item);
    }

    menu.dataset.ariamirInjected = "1";
  } catch (_) {
    /* اگر ساختار منوی یوتیوب عوض شد، پلیر نباید بشکند */
  }
}

let injectQueued = false;
function queueSpeedMenuInjection() {
  if (injectQueued) return;
  injectQueued = true;
  setTimeout(() => {
    injectQueued = false;
    try {
      document.querySelectorAll(".ytp-panel-menu").forEach(injectIntoSpeedMenu);
    } catch (_) { /* بی‌خطر */ }
  }, 60);
}

function nearestSpeedIndex(rate) {
  const r = clampRate(rate);
  let best = 0;
  for (let k = 0; k < SPEEDS.length; k++) {
    if (Math.abs(SPEEDS[k] - r) < Math.abs(SPEEDS[best] - r)) best = k;
  }
  return best;
}

const BACK_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
  '<path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>' +
  "</svg>";

function buildPanel(container) {
  let panel = container.querySelector("#" + SPEED_PANEL_ID);
  if (panel) return panel;

  panel = document.createElement("div");
  panel.id = SPEED_PANEL_ID;
  panel.className = "ariamir-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "سرعت پخش");
  panel.innerHTML =
    '<div class="ariamir-panel-head">' +
      '<button class="ariamir-back" type="button" aria-label="بستن">' + BACK_SVG + "</button>" +
      '<span class="ariamir-panel-title">سرعت پخش</span>' +
    "</div>" +
    '<div class="ariamir-value" dir="ltr">1.00x</div>' +
    '<div class="ariamir-slider-row" dir="ltr">' +
      '<button class="ariamir-step" type="button" data-step="-1" aria-label="کندتر">−</button>' +
      '<input class="ariamir-range" type="range" min="0" max="' + (SPEEDS.length - 1) +
        '" step="1" value="2" aria-label="سرعت پخش">' +
      '<button class="ariamir-step" type="button" data-step="1" aria-label="تندتر">+</button>' +
    "</div>" +
    '<div class="ariamir-chips" dir="ltr"></div>' +
    '<div class="ariamir-normal">«عادی» همان ۱× است</div>';

  const grid = panel.querySelector(".ariamir-chips");
  for (const speed of SPEEDS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ariamir-chip";
    b.textContent = fmt(speed);
    b.dataset.rate = String(speed);
    b.addEventListener("click", () => setRate(speed, { user: true, persist: true }));
    grid.appendChild(b);
  }

  panel.querySelector(".ariamir-back").addEventListener("click", () => togglePanel(false));
  panel.querySelectorAll(".ariamir-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cur = getVideo() ? getVideo().playbackRate : desiredRate;
      const next = Math.min(
        Math.max(nearestSpeedIndex(cur) + Number(btn.dataset.step), 0),
        SPEEDS.length - 1
      );
      setRate(SPEEDS[next], { user: true, persist: true });
    });
  });
  panel.querySelector(".ariamir-range").addEventListener("input", (e) => {
    const i = Math.min(Math.max(Number(e.target.value) || 0, 0), SPEEDS.length - 1);
    setRate(SPEEDS[i], { user: true, persist: true });
  });

  container.appendChild(panel);
  return panel;
}

function togglePanel(force) {
  const player = document.querySelector(".html5-video-player");
  if (!player) return;
  const existing = player.querySelector("#" + SPEED_PANEL_ID) || document.getElementById(SPEED_PANEL_ID);
  if (force === false && !existing) return; // چیزی برای بستن نیست
  const panel = existing || buildPanel(player);
  const show = typeof force === "boolean" ? force : panel.classList.contains("is-open") === false;
  panel.classList.toggle("is-open", show);
  if (show) syncPanel(getVideo() ? getVideo().playbackRate : desiredRate);
}

function syncPanel(rate) {
  const panel = document.getElementById(SPEED_PANEL_ID);
  if (!panel) return;
  const idx = nearestSpeedIndex(rate);
  for (const chip of panel.querySelectorAll(".ariamir-chip")) {
    chip.classList.toggle("is-active", Math.abs(Number(chip.dataset.rate) - rate) < 0.01);
  }
  const value = panel.querySelector(".ariamir-value");
  if (value) value.textContent = Number(rate).toFixed(2) + "x";
  const range = panel.querySelector(".ariamir-range");
  if (range) {
    if (Number(range.value) !== idx) range.value = String(idx);
    range.style.setProperty("--p", (idx / (SPEEDS.length - 1)) * 100 + "%");
  }
}

function updatePlayerUI(rate) {
  const btn = document.getElementById(BTN_ID) || document.getElementById(FAB_ID);
  if (btn) {
    btn.textContent = fmt(rate);
    btn.classList.toggle("is-fast", Math.abs(rate - 1) > 0.01);
    btn.setAttribute("aria-label", "سرعت پخش: " + fmt(rate) + " — تغییر سرعت");
  }
  syncPanel(rate);
  syncNativeInjectedItems(rate);
}

let __lastReportedMode = null;
function reportMode(mode, controls, error) {
  window.__ariamirSpeed = {
    mode,
    controls,
    error: error || null,
    enabled: state.enabled,
    playerButton: state.playerButton,
    at: Date.now()
  };
  if (__lastReportedMode !== mode) {
    __lastReportedMode = mode;
    try { console.info("[ARIAMIR Speed] mode =", mode, window.__ariamirSpeed); } catch (_) {}
  }
  updateDebugBadge();
}

/* دیباج روی خود پلیر — فقط با ?ariamir-debug=1 در آدرس فعال می‌شود */
let debugBadge = null;
const debugEnabled = () => /[?&]ariamir-debug=1/.test(location.search);
function updateDebugBadge() {
  if (!debugEnabled()) return;
  const player = document.querySelector(".html5-video-player") || document.body;
  if (!player) return;
  if (!debugBadge || !debugBadge.isConnected) {
    debugBadge = document.createElement("div");
    debugBadge.className = "ariamir-debug-badge";
    player.appendChild(debugBadge);
  }
  const s = window.__ariamirSpeed || {};
  debugBadge.textContent =
    "ARIAMIR DEBUG · mode=" + s.mode +
    " · controls=" + s.controls +
    (s.error ? " · err=" + s.error : "") +
    " · enabled=" + s.enabled +
    " · playerButton=" + s.playerButton;
}

const findRightControls = () =>
  document.querySelector(".html5-video-player .ytp-right-controls") ||
  document.querySelector(".ytp-right-controls") ||
  document.querySelector("ytd-player .ytp-right-controls") ||
  null;

function makeSpeedButton(id, className) {
  const btn = document.createElement("button");
  const initialRate = getVideo() ? getVideo().playbackRate : desiredRate;
  btn.id = id;
  btn.type = "button";
  btn.className = className + (Math.abs(initialRate - 1) > 0.01 ? " is-fast" : "");
  btn.textContent = fmt(initialRate);
  btn.title = "ARIAMIR Speed — سرعت پخش";
  btn.setAttribute("aria-label", "تغییر سرعت پخش");
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    togglePanel();
  });
  return btn;
}

function removeFab() {
  const fab = document.getElementById(FAB_ID);
  if (fab) fab.remove();
}

function ensureFallbackButton() {
  const player = document.querySelector(".html5-video-player");
  if (!player) return;
  if (document.getElementById(FAB_ID)) return; // FAB از قبل هست؛ دست نزن
  const fab = makeSpeedButton(FAB_ID, "ariamir-speed-fab");
  player.appendChild(fab);
}

function ensurePlayerButton() {
  try {
    const wants = state.enabled && state.playerButton;

    if (!wants) {
      const stale = document.getElementById(BTN_ID);
      if (stale) stale.remove();
      removeFab();
      const panel = document.getElementById(SPEED_PANEL_ID);
      if (panel) panel.remove();
      reportMode("off", "unknown", null);
      return;
    }

    const controls = findRightControls();
    let pillOk = false;
    let error = null;

    if (controls) {
      try {
        let btn = document.getElementById(BTN_ID);
        if (!btn) {
          btn = makeSpeedButton(BTN_ID, "ytp-button ariamir-speed-btn");
          const settingsBtn =
            controls.querySelector(".ytp-settings-button") ||
            controls.querySelector("button[aria-label*='settings' i]") ||
            controls.querySelector("button[aria-label*='تنظ']");
          if (settingsBtn) controls.insertBefore(btn, settingsBtn);
          else controls.prepend(btn);
        }
        pillOk = !!document.getElementById(BTN_ID);
      } catch (err) {
        error = String((err && err.message) || err);
      }
    }

    if (pillOk) {
      removeFab(); // دکمهٔ اصلی سر جایش است؛ FAB لازم نیست
      reportMode("pill", "found", null);
    } else {
      try {
        ensureFallbackButton(); // دکمهٔ شناور روی پلیر — همیشه دیده می‌شود
      } catch (err) {
        error = error || String((err && err.message) || err);
      }
      reportMode(document.getElementById(FAB_ID) ? "fab" : "error", controls ? "found" : "missing", error);
    }
  } catch (err) {
    try { reportMode("error", "unknown", String((err && err.message) || err)); } catch (_) {}
    try { console.error("[ARIAMIR Speed] ensurePlayerButton failed:", err); } catch (_) {}
  }
}

function watchAdTransitions() {
  const player = document.querySelector(".html5-video-player");
  if (!player || player.dataset.ariamirAdWatch === "1") return;
  player.dataset.ariamirAdWatch = "1";
  let wasAd = isAdShowing();
  const adObserver = new MutationObserver(() => {
    const nowAd = isAdShowing();
    if (wasAd && !nowAd) {
      lastAdEndedAt = Date.now();
      // بلافاصله بعد از پایان تبلیغ، سرعت انتخابی برگردان
      setTimeout(() => {
        const v = getVideo();
        if (v && state.enabled && Math.abs(v.playbackRate - desiredRate) > 0.01) {
          setRate(desiredRate, { user: false, persist: false });
        }
      }, 120);
    }
    wasAd = nowAd;
  });
  adObserver.observe(player, { attributes: true, attributeFilter: ["class"] });
}

function watchPlayer() {
  if (observer) return;
  let uiQueued = false;
  observer = new MutationObserver(() => {
    // مهار فشردگی DOM (مثل نوار پیشرفت تبلیغ) — کار را با تأخیر و یک‌بار انجام بده
    if (uiQueued) return;
    uiQueued = true;
    setTimeout(() => {
      uiQueued = false;
      if (
        !document.getElementById(BTN_ID) &&
        !document.getElementById(FAB_ID)
      ) {
        ensurePlayerButton();
      }
      watchAdTransitions();
      queueSpeedMenuInjection();
    }, 150);
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

/* بستن پنل با کلیک بیرون یا Escape */
document.addEventListener(
  "click",
  (e) => {
    const panel = document.getElementById(SPEED_PANEL_ID);
    if (!panel || !panel.classList.contains("is-open")) return;
    if (panel.contains(e.target)) return;
    if (e.target && e.target.id === BTN_ID) return;
    togglePanel(false);
  },
  true
);
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape") {
      togglePanel(false);
      return;
    }
    const video = getVideo();
    if (!video || !state.enabled) return;
    // Alt + →  تندتر | Alt + ←  کندتر | Alt + 0  سرعت عادی
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (e.key === "ArrowRight") { e.preventDefault(); stepRate(+1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); stepRate(-1); }
      else if (e.key === "0") { e.preventDefault(); setRate(1, { user: true, persist: true }); }
    }
  },
  true
);

/* ---------- wiring ---------- */

function bindVideo() {
  videoEl = getVideo();
  if (!videoEl) return false;

  // سرعت کنونی را با خواست کاربر هم‌راستا کن
  applyInitialRate();

  videoEl.addEventListener("loadedmetadata", () => {
    // بعد از تغییر منبع/کیفیت، دوباره اعمال کن
    const idRate = initialRateForThisVideo();
    setRate(idRate, { user: false, persist: false });
  });

  videoEl.addEventListener("ratechange", () => {
    const now = Date.now();
    const cur = videoEl.playbackRate;
    const ours =
      lastProgrammaticSet.rate !== null &&
      Math.abs(cur - lastProgrammaticSet.rate) < 0.01 &&
      now - lastProgrammaticSet.at < 1500;
    if (ours) {
      updatePlayerUI(cur);
      return;
    }
    // یوتیوب موقع تبلیغ سرعت را به‌اجبار ۱× می‌کند — این خواست کاربر نیست
    if (isAdShowing()) return;
    // بازنشانیِ ریخته‌شده از تبلیغ تا ۳ ثانیه پس از پایان آن هم نادیده گرفته می‌شود
    if (
      lastAdEndedAt &&
      now - lastAdEndedAt < 3000 &&
      Math.abs(cur - desiredRate) > 0.01
    ) {
      return;
    }
    // کاربر از منوی خود یوتیوب سرعت را عوض کرده؛ آن را به‌عنوان خواست او بپذیر
    desiredRate = cur;
    rememberForVideo(cur);
    updatePlayerUI(cur);
  });

  ensurePlayerButton();
  watchAdTransitions();
  return true;
}

function boot() {
  loadState().then(() => {
    const tryBind = (attempt) => {
      if (bindVideo()) return;
      if (attempt < 60) setTimeout(() => tryBind(attempt + 1), 250);
    };
    tryBind(0);
    ensurePlayerButton(); // شامل FAB فوری است
    watchPlayer();
    updateDebugBadge();
  });

  // یوتیوب اپ تک‌صفحه‌ای است؛ بعد از هر ناوبری دوباره اعمال کن
  document.addEventListener("yt-navigate-finish", () => {
    // کمی صبر تا ویدیوی جدید آماده شود
    setTimeout(() => {
      const v = getVideo();
      if (!v || v !== videoEl) bindVideo();
      else {
        applyInitialRate();
        ensurePlayerButton();
      }
      queueSpeedMenuInjection();
    }, 150);
  });

  // تور ایمنی: هر ثانیه سرعت انتخابی را بررسی و در صورت بازنشانی برگردان (نه حین تبلیغ)
  setInterval(() => {
    if (!state.enabled || document.hidden) return; // تب مخفی = صفر کار
    ensurePlayerButton(); // اگر یوتیوب کنترل‌ها را بازسازی کرد، دکمه برگردد
    const v = getVideo();
    if (!v || isAdShowing()) return;
    if (Math.abs(v.playbackRate - desiredRate) > 0.01) {
      setRate(desiredRate, { user: false, persist: false });
    }
  }, 1000);

  // تغییرات تنظیمات از پاپ‌آپ/صفحهٔ تنظیمات
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const keys = Object.keys(changes);
    if (keys.length === 0) return;
    loadState().then(() => {
      if ("enabled" in changes || "playerButton" in changes) {
        if (!state.enabled) {
          const btn = document.getElementById(BTN_ID);
          if (btn) btn.remove();
          const panel = document.getElementById(SPEED_PANEL_ID);
          if (panel) panel.remove();
          // پس از غیرفعال‌سازی، سرعت به حالت عادی برمی‌گردد تا کاربر بدون UI نماند
          setRate(1, { user: false, persist: false });
        } else {
          ensurePlayerButton();
          applyInitialRate();
        }
      }
      if ("defaultSpeed" in changes || "applyDefault" in changes) {
        // اعمال نمی‌کنیم تا وسط پخش ویدیو سرعت‌پرش رخ ندهد؛ روی ویدیوی بعدی اثر می‌کند
      }
      if ("perVideo" in changes && videoEl) {
        updatePlayerUI(videoEl.playbackRate);
      }
    });
  });
}

/* پیام‌ها از پاپ‌آپ */
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || !msg.type) return;
  const v = getVideo();
  if (msg.type === "ariamir-speed:get") {
    sendResponse({
      onYouTubePage: true,
      enabled: state.enabled,
      playerButton: state.playerButton,
      rememberPerVideo: state.rememberPerVideo,
      applyDefault: state.applyDefault,
      defaultSpeed: state.defaultSpeed,
      theme: state.theme,
      speed: v ? v.playbackRate : desiredRate,
      videoId: videoId()
    });
    return true;
  }
  if (msg.type === "ariamir-speed:set") {
    const r = setRate(msg.rate, { user: true, persist: true });
    sendResponse({ ok: true, speed: r });
    return true;
  }
  if (msg.type === "ariamir-speed:toggle") {
    savePartial({ enabled: !state.enabled });
    sendResponse({ ok: true, enabled: state.enabled });
    return true;
  }
});

boot();
