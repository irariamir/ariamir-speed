<div align="center" dir="ltr">

<img src="icons/icon128.png" width="88" height="88" alt="نشان ARIAMIR Speed">

# ARIAMIR Speed · آریامیر اسپید

### سرعت پخش یوتیوب تا ۵ برابر

افزونهٔ رایگان و متن‌باز کروم و اج برای بالا بردن سقف سرعت پخش ویدیوهای یوتیوب: ۲٫۵، ۳، ۳٫۵، ۴ و ۵ برابر — مستقیماً داخل منوی «سرعت پخش» خود یوتیوب، با ظاهر بومی و تیک خودِ یوتیوب.

[![Manifest V3](https://img.shields.io/badge/manifest-v3-4285F4?logo=googlechrome&logoColor=white)](manifest.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-3ECF8E)](LICENSE)
[![Zero network requests](https://img.shields.io/badge/network-zero%20requests-3ECF8E)](SECURITY.md)
[![CI](https://github.com/irariamir/ariamir-speed/actions/workflows/ci.yml/badge.svg)](https://github.com/irariamir/ariamir-speed/actions/workflows/ci.yml)

[**دانلود آخرین نسخه**](https://github.com/irariamir/ariamir-speed/releases/latest) · [گزارش باگ](https://github.com/irariamir/ariamir-speed/issues) · [سایت آریامیر](https://ariamir.ct.ws)

</div>

<div dir="rtl">

## فهرست

- [این افزونه چه می‌کند؟](#این-افزونه-چه-می‌کند)
- [برای چه کسی مناسب است؟](#برای-چه-کسی-مناسب-است)
- [نصب](#نصب)
- [حریم خصوصی](#حریم-خصوصی)
- [خطای «Unusual traffic»](#خطای-unusual-traffic)
- [دکمه را ندیدید؟](#دکمه-را-ندیدید)
- [زیر کاپوت](#زیر-کاپوت)
- [مشارکت](#مشارکت)
- [سازنده](#سازنده)

## این افزونه چه می‌کند؟

یوتیوب در منوی خودش بیشتر از ۲ برابر اجازهٔ پخش نمی‌دهد. آریامیر اسپید این سقف را بالا می‌برد: گزینه‌های ۲٫۵ تا ۵ برابر را به زیر «⚙ ← سرعت پخش» اضافه می‌کند و کنار دکمهٔ تنظیمات پلیر یک دکمه می‌گذارد که سرعت فعلی را نشان می‌دهد و با یک کلیک عوضش می‌کند.

- **۱۲ سرعت:** ‏۰٫۵، ۰٫۷۵، ۱، ۱٫۲۵، ۱٫۵، ۱٫۷۵، ۲، ۲٫۵، ۳، ۳٫۵، ۴ و ۵
- **داخل منوی خود یوتیوب:** گزینه‌های ۲٫۵ تا ۵ زیر «سرعت پخش / Playback speed»، کپی از همان آیتم‌های بومی (role=menuitemradio + تیک وضعیت)
- **دکمه و پنل داخل پلیر:** سرعت فعلی همیشه جلوی چشم است؛ انتخاب با یک کلیک
- **کلیدهای میانبر:** ‏`Alt`+`→` تندتر · `Alt`+`←` کندتر · `Alt`+`0` سرعت عادی · `Esc` بستن پنل
- **سرعت پیش‌فرض:** هر ویدیوی تازه با سرعت دلخواه شما (مثلاً ۳ برابر) باز می‌شود
- **یادآوری هر ویدیو:** سرعت انتخابی شما برای هر ویدیو حفظ می‌شود
- **تم تیره/روشن/سیستم:** پیش‌فرض تیرهٔ برند آریامیر
- **بدون درخواست شبکه:** نه تله‌متری، نه آمار، نه گزارش خطا؛ تنظیمات فقط در `chrome.storage.local` همان دستگاه ذخیره می‌شوند

## برای چه کسی مناسب است؟

برای کسی که ویدیوهای آموزشی طولانی می‌بیند، پادکست ویدئویی گوش می‌دهد یا دوره‌ای را جلو می‌برد. یک توضیح صادقانه: بالای ۲ برابر صدا تند ولی قابل‌درک می‌ماند؛ بالای ۴ برابر معمولاً درک گفتار سخت می‌شود. ویدیو بدون خطا تا ۵ برابر پخش می‌شود، اما مغز آدم محدودیت دارد و هیچ افزونه‌ای این را عوض نمی‌کند.

## نصب

<p align="center">
  <img src="docs/install.gif" alt="آموزش نصب آریامیر اسپید به‌صورت گام‌به‌گام" width="720">
</p>

> این افزونه هنوز در کروم‌وب‌استور منتشر نشده است؛ تا آن زمان با «Load unpacked» نصب می‌شود. حدود دو دقیقه زمان می‌برد.
> ویدیوی کامل با کیفیت اصلی: [`docs/install.mp4`](docs/install.mp4)

۱. آخرین نسخه را از [**صفحهٔ Releases**](https://github.com/irariamir/ariamir-speed/releases/latest) دانلود و در یک پوشهٔ **ثابت و جدید** اکسترکت کنید (مثلاً `ariamir-speed`).

```
ariamir-speed-1.5.0.zip
```

۲. در کروم به `chrome://extensions` بروید.
۳. **Developer mode** را روشن کنید (بالای صفحه).
۴. روی **Load unpacked** بزنید و همان پوشه را انتخاب کنید.
۵. یوتیوب را باز کنید و `Ctrl`+`F5` بزنید؛ دکمهٔ سرعت کنار ⚙ پلیر ظاهر می‌شود.

برای حذف: `chrome://extensions` ← «Remove». برای به‌روزرسانی: نسخهٔ تازه را در پوشه‌ای جدید اکسترکت کنید ← افزونهٔ قدیمی را Remove کنید ← Load unpacked ← `Ctrl`+`F5`. افزونهٔ «Load unpacked» هرگز خودکار به‌روز نمی‌شود؛ این رفتار خود کروم است.

### استفاده

- روی دکمهٔ سرعت کنار ⚙ بزنید و سرعت را انتخاب کنید.
- یا: ⚙ ← «سرعت پخش» ← گزینه‌های ۲٫۵ تا ۵ (بعد از یک بار ریلود).
- یا با کلید: `Alt`+`→` و `Alt`+`←` میان ۱۲ سرعت می‌چرخد.
- تنظیمات کامل (سرعت پیش‌فرض، حافظه، بازنشانی): کلیک روی آیکون افزونه ← «تنظیمات کامل».
- هنگام باز کردن صفحهٔ تنظیمات، پیشنهادی برای عضویت در [کانال @ariamir_academy](https://t.me/ariamir_academy) نمایش داده می‌شود که قابل بستن است و هیچ داده‌ای ارسال نمی‌کند.

## حریم خصوصی

- هیچ درخواست شبکه‌ای از این افزونه خارج نمی‌شود.
- تنظیمات فقط در `chrome.storage.local` روی همان دستگاه نگه‌داری می‌شوند.
- تنها مجوزها: `storage` و میزبان `youtube.com`.
- کد کامل در همین مخزن است و مجوزش MIT است؛ اگر به متن این صفحه اکتفا نمی‌کنید، خودتان بخوانید.

جزئیات بیشتر در [`SECURITY.md`](SECURITY.md).

## خطای «Unusual traffic»

این خطا از طرف گوگل/یوتیوب است (فیلتر ضد‌بات روی IP یا سِشن)، نه از افزونه؛ این افزونه اساساً شبکه‌ای ندارد که چیزی بفرستد. خلاصه: با حساب گوگل وارد باشید، سرور VPN را عوض کنید، در google.com کپچا را حل کنید و ۱۵ تا ۶۰ دقیقه به یوتیوب فرصت بدهید. جزئیات کامل با منابع: [`docs/unusual-traffic.md`](docs/unusual-traffic.md)

## دکمه را ندیدید؟

۱. افزونهٔ قدیمی را از `chrome://extensions` کاملاً **Remove** کنید.
۲. فایل نسخهٔ جدید را در پوشهٔ **جدیدی** اکسترکت کنید (روی پوشهٔ قبلی بازنویسی نکنید؛ کروم آن را کش می‌کند).
۳. **Load unpacked** ← پوشهٔ جدید ← در تب یوتیوب `Ctrl`+`F5`.
۴. در انتهای آدرس ویدیو `?ariamir-debug=1` را اضافه کنید؛ نوار دیباگ روی پلیر وضعیت را نشان می‌دهد (`mode=pill` یا `mode=fab` یعنی همه‌چیز برقرار است).
۵. اگر باز هم ندیدید: `F12` ← در کنسول `__ariamirSpeed` را تایپ کنید؛ خروجی یا اسکرین‌شات از نوار دیباگ را به‌[عنوان باگ](https://github.com/irariamir/ariamir-speed/issues) یا در [@ARIAMIR451](https://t.me/ARIAMIR451) بفرستید.
۶. و اگر در حالت ناشناس (Incognito) تست می‌کنید، تیک Allow in Incognito را روی کارت افزونه بزنید.

## زیر کاپوت

جاوااسکریپت خالص و Manifest V3؛ بدون فریم‌ورک، بدون مرحلهٔ بیلد و بدون هیچ وابستگی — هر چیزی که در این مخزن است همان چیزی است که اجرا می‌شود. معماری پروژه، جریان داده، ترتیب تزریق رابط و مدیریت تبلیغات در [`docs/architecture.md`](docs/architecture.md) آمده است.

### ساختار پروژه

```
ariamir-speed/
├── manifest.json              # Manifest V3 — فقط storage + میزبان یوتیوب
├── background.js              # سرویس‌ورکر (فقط باز کردن صفحهٔ تنظیمات)
├── content/                   # دکمه و پنل داخل پلیر
├── popup/                     # پاپ‌آپ کنار آیکون
├── options/                   # صفحهٔ تنظیمات کامل
├── shared/brand.css           # توکن‌های رنگ و فونت برند
├── fonts/                     # Kalameh + IRANYekan
├── icons/                     # نشان آریامیر
├── docs/                      # معماری و مستندات فنی
├── CHANGELOG.md               # تاریخچهٔ نسخه‌ها
├── CONTRIBUTING.md            # راهنمای مشارکت
├── SECURITY.md                # گزارش خصوصی آسیب‌پذیری
└── LICENSE                    # MIT
```

## مشارکت

گزارش باگ و پیشنهاد قابلیت خوش‌آمد است. پیش از [`CONTRIBUTING.md`](CONTRIBUTING.md) بخوانید: این پروژه عمداً بدون بیلد است و هر تغییر رفتاری باید با یک سناریوی بازتولید مشخص ثابت شود؛ «فکر می‌کنم درست شد» کافی نیست. برای آسیب‌پذیری‌ها [`SECURITY.md`](SECURITY.md) را ببینید.

## سازنده

امیر سیدی — مؤسس و معمار **آریامیر (ARIAMIR — House of Brands)**.

- سایت: [ariamir.ct.ws](https://ariamir.ct.ws)
- تلگرام کاری: [@ARIAMIR451](https://t.me/ARIAMIR451) · کانال اصلی: [@ariamir_academy](https://t.me/ariamir_academy)

نسخهٔ فعلی: **۱٫۵٫۰**. جزئیات هر نسخه در [`CHANGELOG.md`](CHANGELOG.md) و فایل‌های آمادهٔ نصب در [**Releases**](https://github.com/irariamir/ariamir-speed/releases).

</div>

<div dir="ltr">

## English summary

**ARIAMIR Speed** is a free, open-source (MIT) Chromium extension by **Amir Seyedi · ARIAMIR** that lifts YouTube's 2× playback-speed ceiling. It adds native-looking **2.5×, 3×, 3.5×, 4× and 5×** options directly into YouTube's own ⚙ *Playback speed* menu, plus an in-player button with a speed panel, 12 selectable speeds (0.5×–5×), keyboard shortcuts, per-video speed memory and an optional default speed. It makes **zero network requests**, stores everything in `chrome.storage.local`, needs only the `storage` permission, and ships as plain JavaScript on Manifest V3 — no build step, no dependencies. Above 2× speech gets fast to follow; above 4× it gets hard. Playback itself never breaks. Persian-first UI, dark theme by default, brand tokens by ARIAMIR.

**Keywords:** YouTube playback speed, speed up YouTube, YouTube 4x speed, YouTube 5x speed, YouTube speed extension, سرعت پخش یوتیوب، افزایش سرعت یوتیوب، افزونه سرعت یوتیوب

© 1405 Amir Seyedi · ARIAMIR. Licensed under [MIT](LICENSE). The ARIAMIR name and logo are trademarks; they may not be reused outside this project without permission.

</div>
