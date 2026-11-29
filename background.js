/* ARIAMIR Speed — background service worker (MV3)
   فقط یک کار: باز کردن صفحهٔ تنظیمات از دکمهٔ داخل پلیر.
   ساختهٔ امیر سیدی (Amir Seyedi) · ARIAMIR — https://ariamir.ct.ws · مجوز MIT */

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "ariamir-speed:open-options") {
    chrome.runtime.openOptionsPage();
    sendResponse({ ok: true });
  }
  return true;
});
