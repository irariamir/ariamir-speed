/* ARIAMIR Speed — منطق صفحهٔ تنظیمات
   ساختهٔ امیر سیدی (Amir Seyedi) · ARIAMIR — https://ariamir.ct.ws · مجوز MIT */
"use strict";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 5];
const DEFAULT_SPEED_CHOICES = [1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 5];

const DEFAULTS = {
  enabled: true,
  playerButton: true,
  applyDefault: true,
  rememberPerVideo: true,
  defaultSpeed: 1,
  theme: "dark",
  perVideo: {}
};

const $ = (sel) => document.querySelector(sel);
const faNum = (n) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const fmt = (r) =>
  (r % 1 === 0 ? String(r) : String(r).replace(/0+$/, "").replace(/\.$/, "")) + "×";

/* ---------- تُست (طبق برندبوک: ۲۴۰ms ورود) ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3000);
}

/* ---------- تم ---------- */
const THEME_CYCLE = ["dark", "light", "system"];
const THEME_ICON = { dark: "🌙", light: "☀️", system: "◐" };

const resolvedTheme = (t) => {
  if (t === "system") {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return t === "light" ? "light" : "dark";
};

function applyTheme(t) {
  const resolved = resolvedTheme(t);
  document.documentElement.setAttribute("data-theme", resolved);
  $("#brandMark").src = resolved === "light" ? "../icons/mark-green.png" : "../icons/mark-dark.png";
  const btn = $("#themeBtn");
  btn.textContent = THEME_ICON[t] || "◐";
  btn.title = t === "dark" ? "تم: تیره" : t === "light" ? "تم: روشن" : "تم: هماهنگ با سیستم";
}

$("#themeBtn").addEventListener("click", () => {
  chrome.storage.local.get(["theme"], (items) => {
    const cur = (items && items.theme) || "dark";
    const next = THEME_CYCLE[(THEME_CYCLE.indexOf(cur) + 1) % THEME_CYCLE.length];
    chrome.storage.local.set({ theme: next }, () => applyTheme(next));
  });
});

/* ---------- چیپ‌های سرعت پیش‌فرض ---------- */
const chipsBox = $("#defaultSpeedChips");
const chipButtons = [];
for (const s of DEFAULT_SPEED_CHOICES) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip";
  b.textContent = fmt(s);
  b.dataset.rate = String(s);
  b.addEventListener("click", () => {
    chrome.storage.local.set({ defaultSpeed: s }, () => {
      paintDefaultSpeed(s);
      toast("سرعت پیش‌فرض روی " + fmt(s) + " تنظیم شد.");
    });
  });
  chipsBox.appendChild(b);
  chipButtons.push(b);
}
function paintDefaultSpeed(rate) {
  for (const b of chipButtons) {
    b.classList.toggle("is-active", Math.abs(Number(b.dataset.rate) - rate) < 0.01);
  }
}

/* ---------- سوییچ‌ها ---------- */
const bindSwitch = (id, key, onAfter) => {
  $(id).addEventListener("change", (e) => {
    chrome.storage.local.set({ [key]: e.target.checked }, () => {
      if (onAfter) onAfter(e.target.checked);
    });
  });
};
bindSwitch("#swApplyDefault", "applyDefault", (v) => {
  toast(v ? "سرعت پیش‌فرض روی ویدیوهای جدید اعمال می‌شود." : "ویدیوهای جدید با سرعت ۱× باز می‌شوند.");
});
bindSwitch("#swEnabled", "enabled", (v) => {
  toast(v ? "ARIAMIR Speed فعال شد." : "غیرفعال شد؛ سرعت به ۱× برمی‌گردد.");
});
bindSwitch("#swPlayerButton", "playerButton", (v) => {
  toast(v ? "دکمهٔ سرعت داخل پلیر نمایش داده می‌شود." : "دکمهٔ سرعت از پلیر حذف شد.");
});
bindSwitch("#swRemember", "rememberPerVideo", (v) => {
  toast(v ? "سرعت هر ویدیو جداگانه به خاطر سپرده می‌شود." : "یادآوری سرعتِ هر ویدیو خاموش شد.");
});

/* ---------- حافظه ---------- */
function refreshMemory() {
  chrome.storage.local.get(["perVideo"], (items) => {
    const count = items && items.perVideo ? Object.keys(items.perVideo).length : 0;
    $("#perVideoCount").textContent = faNum(count);
  });
}

$("#clearMemory").addEventListener("click", () => {
  chrome.storage.local.set({ perVideo: {} }, () => {
    refreshMemory();
    toast("حافظهٔ سرعت پاک شد.");
  });
});

/* ---------- بازنشانی همه ---------- */
$("#resetAll").addEventListener("click", () => {
  const ok = window.confirm("همهٔ تنظیمات به پیش‌فرض برمی‌گردد و حافظهٔ سرعت پاک می‌شود. ادامه می‌دهید؟");
  if (!ok) return;
  chrome.storage.local.set({ ...DEFAULTS }, () => {
    paintDefaultSpeed(DEFAULTS.defaultSpeed);
    refreshMemory();
    chrome.storage.local.get(["theme"], (items) => applyTheme(items.theme || "dark"));
    syncSwitches(DEFAULTS);
    toast("همه چیز به پیش‌فرض برگشت.");
  });
});

function syncSwitches(s) {
  $("#swApplyDefault").checked = s.applyDefault;
  $("#swEnabled").checked = s.enabled;
  $("#swPlayerButton").checked = s.playerButton;
  $("#swRemember").checked = s.rememberPerVideo;
}

/* ---------- init ---------- */
chrome.storage.local.get(
  ["enabled", "playerButton", "applyDefault", "rememberPerVideo", "defaultSpeed", "theme", "perVideo"],
  (items) => {
    const s = { ...DEFAULTS, ...(items || {}) };
    applyTheme(s.theme);
    syncSwitches(s);
    paintDefaultSpeed(s.defaultSpeed);
    refreshMemory();
  }
);


/* ---------- پاپ‌آپ عضویت کانال — فقط صفحهٔ تنظیمات ---------- */
(() => {
  const modal = document.getElementById("joinModal");
  if (!modal) return;
  const hide = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  };
  modal.querySelectorAll("[data-join-close]").forEach((el) => {
    el.addEventListener("click", hide);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) hide();
  });
  // کمی بعد از باز شدن صفحه، پاپ‌آپ را نشان بده
  setTimeout(() => {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    const cta = modal.querySelector(".join-cta");
    if (cta) { try { cta.focus({ preventScroll: true }); } catch (_) { /* بی‌خطر */ } }
  }, 1400);
})();
