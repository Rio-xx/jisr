# التوثيق التقني — جسر (v1.2.0)

## البنية والملفات

التطبيق واجهة ويب ثابتة خالية تماماً من الاعتماديات وخطوات البناء، وتعمل مباشرة عبر `file://` أو GitHub Pages باستخدام سكربتات كلاسيكية مرتبة تتشارك نطاقاً عاماً واحداً `window.Jisr`:

- `index.html`: نقطة الدخول، الشريط العلوي مع مبدّل الأدوار الثلاثة (`clinician` / `engineering` / `liaison`)، زر تبديل اللغة، منطقة التنبيهات `aria-live`، حاوية النوافذ الحوارية `#modal-root`، ورقم الإصدار `v1.2.0` في التذييل.
- `css/styles.css`: نظام التصميم المتجاوب بخصائص منطقية (`inline-start`/`inline-end`) ليعكس التخطيط تلقائياً بين RTL وLTR.
- `js/i18n.js`: قاموس النصوص الثنائي (`ar`/`en`)، دالة `t(key, ...args)`، حفظ اللغة في `jisr.lang`، ومترجمات العرض للحالات والأقسام والفئات ونصوص العرض التجريبي.
- `js/priority.js`: وحدة **نقية بالكامل** (لا تستخدم DOM ولا `localStorage`) تحوي `classify(input)`، و`effectiveClassification()`، ومقارِن الفرز `compareEngineeringQueue()`.
- `js/registry.js`: سجل الأصول التجريبي (15 جهازاً بأسماء شركات مصنّعة وهمية) وإنذاري سلامة تجريبيين، ودوال تطبيع النص ومطابقة الإنذارات `matchAlertToAssets()` و`hasOpenAlertForAsset()`.
- `js/store.js`: طبقة `localStorage`، وترحيل `v1 → v2` غير المدمر، وبذور البيانات التجريبية المغطية لحالات الاختبار 1–8.
- `js/app.js`: عرض الواجهات الثلاث وإدارة الأحداث النظيفة المرتبطة بحاوية كل واجهة لمنع تسرب المستمعين بين الأدوار، وإرشاد حفظ الأدلة، وحارس بيانات المرضى، ومولّد نص البلاغ الثنائي.
- `tests/priority.html`: صفحة اختبار مستقلة تحمّل `js/priority.js` فقط وتنفذ مصفوفة القبول المكوّنة من 8 حالات.
- `assets/screenshots/`: لقطات الواجهات الثلاث للإصدار `1.2.0`.

## اللغات

تدعم الواجهة العربية (الافتراضية، RTL) والإنجليزية (LTR). تُحفظ قيم الحالة والقسم بالعربية للتوافق مع بيانات الإصدار الأول، بينما تُخزّن قيم التعدادات الجديدة (`category`, `safety`, `operational`, `liaison.decision`, `alert.status`) برموز محايدة لغوياً وتُترجم عند العرض فقط. جميع المدخلات النصية للمستخدم تمر عبر `escapeHTML()` قبل العرض.

## نماذج البيانات والتخزين المحلي

يستخدم الإصدار `1.2.0` المفاتيح التالية في `localStorage`:

### 1. البلاغات (`jisr.reports.v2`)
```json
{
  "id": "JSR-261201",
  "department": "العناية المركزة",
  "assetId": "AST-ICU-01",
  "equipment": "جهاز تنفس صناعي",
  "equipmentNumber": "AST-ICU-01",
  "category": "life_support",
  "description": "...",
  "reporter": "...",
  "extension": "2418",
  "careStopped": "yes",
  "replacement": "yes",
  "harm": "no",
  "wrongOutput": "no",
  "hazard": "no",
  "failedRequiredTest": false,
  "classification": {
    "operational": "medium",
    "safety": "high",
    "regulatoryReview": true,
    "reasons": { "operational": [], "safety": [], "regulatory": [] }
  },
  "overrides": {
    "operational": null,
    "safety": null,
    "regulatoryReview": null
  },
  "evidence": { "ack": false, "presentPersons": "", "devicePreserved": "" },
  "liaison": {
    "decision": "pending",
    "reason": "",
    "awarenessAt": "ISO-8601",
    "reportedAt": "",
    "ncmdrRef": "",
    "decidedBy": "",
    "decidedAt": ""
  },
  "status": "جديد",
  "createdAt": "ISO-8601",
  "statusEvents": [{ "status": "جديد", "at": "ISO-8601" }],
  "replies": [{ "text": "...", "at": "ISO-8601" }]
}
```
كل تعديل يدوي في `overrides` يُحفظ بالشكل `{ value, by, at, reason }` مع إبقاء النتيجة التلقائية ظاهرة بجانبه.

### 2. سجل الأصول (`jisr.assets.v1`)
```json
{
  "assetId": "AST-ICU-01",
  "nameAr": "جهاز تنفس صناعي",
  "nameEn": "Mechanical Ventilator",
  "category": "life_support",
  "manufacturer": "Demo Medical Co.",
  "model": "VentDemo 500",
  "serial": "DMV-2025-0014",
  "department": "العناية المركزة"
}
```

### 3. إنذارات السلامة (`jisr.alerts.v1`)
```json
{
  "id": "ALT-DEMO-01",
  "ref": "DEMO-SA-2026-001",
  "issuedAt": "2026-11-28",
  "manufacturer": "Example Devices Ltd.",
  "model": "FlowEx 300",
  "serials": ["EXF-2025-0108"],
  "lots": ["LOT-DEMO-901"],
  "actionRequired": "...",
  "status": "open",
  "response": null
}
```
عند الإغلاق يُحفظ `response`:
`{ result: "affected" | "not_affected", affectedAssetIds: [], checkedBy, checkedAt, manualVerified, note }`.

## الترحيل من الإصدار 1 إلى الإصدار 2 (`v1 → v2`)

عند أول تحميل في `js/store.js`:
1. إذا وُجد `jisr.reports.v2` يُقرأ ويُطبّع مباشرة.
2. وإلا إذا وُجد `jisr.reports.v1`:
   - تُستبعد البلاغات التجريبية القديمة (`JSR-260401` إلى `JSR-260406`) وتُضاف مكانها البلاغات التجريبية الثمانية للإصدار 2، حتى تظهر حالات الاختبار لمن زار الموقع سابقاً. البلاغات التي أنشأها المستخدم تُرحّل وتبقى.
   - يُطبّق تصحيح قسم البلاغ التجريبي `JSR-260406` (`قلب وأوعية دموية ← عيادة الباطنية`) على النسخة المرحّلة.
   - تُحوّل الحقول: `risk → careStopped`، `category = "other"`، `harm = "no"`، `wrongOutput = "no"`، `hazard = "no"`، `assetId = null`.
   - يُعاد احتساب `classification` عبر `Jisr.priority.classify()`.
   - يُنقل `priorityOverride` إن وُجد إلى `overrides.operational`.
   - يُحفظ الناتج في `jisr.reports.v2` **مع ترك `jisr.reports.v1` دون تعديل كنسخة احتياطية**.
3. إذا لم يوجد أي مفتاح، تُولّد 8 بلاغات تجريبية تغطي حالات الاختبار 1–8.

يعيد زر «إعادة تعيين بيانات العرض» في التذييل (`Jisr.store.resetDemoData()`) البلاغات والأصول والإنذارات التجريبية بعد تأكيد المستخدم، ويحذف التعديلات المحفوظة في `v2`، مع ترك `jisr.reports.v1` دون تعديل.

## دالة التصنيف (`Jisr.priority.classify`)

دالة نقية تستقبل `{ category, careStopped, replacement, harm, wrongOutput, hazard, hasOpenAlert, failedRequiredTest }` وتعيد `{ operational, safety, regulatoryReview, reasons: { operational[], safety[], regulatory[] } }` حيث تمثل الأسباب مفاتيح ترجمة في `I18N`:

- **السلامة (`safety`)**: `high` عند `harm === "yes"` أو `wrongOutput === "yes"` أو `hazard === "yes"` أو (`category === "life_support" && careStopped === "yes"`). وإلا `medium` عند `harm === "unsure"` أو `category === "life_support"`. وإلا `low`.
- **التشغيل (`operational`)**: `critical` عند (`careStopped === "yes" && replacement === "no"`) أو (`category === "life_support" && replacement === "no"`). وإلا `medium` عند (`careStopped === "yes" && replacement === "yes"`). وإلا `low`. ثم إذا كانت `safety === "high"` وكانت `operational === "low"` تُرفع إلى `medium` مع السبب `reasonOpUnsafeRemoveFromService`.
- **المراجعة التنظيمية (`regulatoryReview`)**: `true` عند `safety === "high"` أو `harm === "unsure"` أو `hasOpenAlert === true` أو `failedRequiredTest === true`.

ترتيب قائمة الهندسة الطبية: `safety` (`high → medium → low`)، ثم `operational` (`critical → medium → low`)، ثم `createdAt` تصاعدياً (الأقدم أولاً).

## خوارزمية مطابقة إنذارات السلامة (`js/registry.js`)

1. تطبيع النص `normalizeText(value)`: قص الأطراف (`trim`)، تحويل للأحرف الصغيرة (`toLowerCase`)، دمج المسافات المتكررة لمسافة واحدة، ثم إزالة الشرطات (`-`).
2. `matchAlertToAssets(alert, assets)`:
   - إذا احتوى الإنذار على أرقام تسلسلية (`serials`) غير فارغة: يطابق الأجهزة التي يطابق رقمها التسلسلي المطبّع أحد الأرقام المدرجة بمستوى تطابق `serial`.
   - خلاف ذلك: يطابق الأجهزة التي يتطابق فيها `manufacturer` و`model` بعد التطبيع بمستوى تطابق `model`.
3. أي بلاغ مرتبط بـ `assetId` يطابق إنذاراً مفتوحاً يحصل تلقائياً على `hasOpenAlert = true` وبالتالي `regulatoryReview = true` مع السبب `reasonRegOpenAlert`.

## الحدود والخصوصية

هذا النموذج الأولي أداة دعم قرار محلية ببيانات تجريبية فقط، وليس نظام تشغيل سريرياً ولا يرسل أي بيانات عبر الشبكة ولا يتصل بالهيئة العامة للغذاء والدواء (SFDA). يتضمن حارساً تحذيرياً للنصوص الحرة (وصف العطل وردود الهندسة) يرصد الأرقام المكوّنة من 10 أرقام وكلمات بيانات المرضى قبل الحفظ عبر نافذة داخل الصفحة (`role="dialog"`).
