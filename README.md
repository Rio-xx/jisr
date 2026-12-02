# جسر — بلاغات الأجهزة الطبية (v1.2.0)

جسر منصة ثنائية اللغة (عربي/إنجليزي) تعمل كطبقة دعم قرار لربط **الممارسين الصحيين** و**الهندسة الطبية** و**ضابط اتصال NCMDR** عند تعطل الأجهزة الطبية أو ظهور إنذارات السلامة.

> **تنبيهات مهمة:**
> - أداة دعم قرار؛ القرار النهائي للمهندس الطبي وضابط الاتصال.
> - يجهّز نص البلاغ ولا يرسله إلى الهيئة.
> - بيانات تجريبية فقط — غير مخصص للاستخدام السريري.
> - قواعد تصنيف السلامة اجتهاد مبني على متطلبات الهيئة ولم يراجعها مهندس طبي بعد.

الموقع المباشر: https://rio-xx.github.io/jisr/

أُعدّ المشروع ضمن برنامج **الذكاء الاصطناعي لرفع الإنتاجية** من أكاديمية سدايا. حساب الأكاديمية على GitHub: [SDAIAAcademy](https://github.com/SDAIAAcademy)

[English Documentation below ↓](#jisr--medical-device-failure-reporting--decision-support-v120)

---

## المشكلة

- يبدأ التبليغ غالباً باتصال أو تحويلة، من دون سجل موحد لتفاصيل العطل أو رقم الأصل.
- الاعتماد على تصنيف أحادي يخلط بين الأولوية التشغيلية وخطورة السلامة (مثلاً مضخة حقن تعمل لكن تعطي جرعات خاطئة قد تُصنّف خطأً «منخفضة»).
- يتطلب الاستفسار عن حالة الجهاز متابعةً بالاتصال بين القسم والهندسة الطبية.
- قد تغيب حلقة الربط الموثّقة بين الهندسة الطبية وضابط اتصال NCMDR في البلاغات ذات الأثر التنظيمي أو إنذارات السلامة الأسبوعية.

## الحل

| الجانب | الوضع الحالي (As-Is) | الوضع المستهدف (To-Be) |
|---|---|---|
| التبليغ | اتصال أو تحويلة | تسجيل البلاغ مع اختيار الجهاز من سجل الأصول |
| تحديد الأولوية | تصنيف يدوي أو أحادي | تصنيف آلي ثلاثي المحاور (السلامة، التشغيل، المراجعة التنظيمية) مع أسباب واضحة |
| متابعة البلاغ | اتصالات للاستفسار عن الحالة | متابعة البلاغ وتحديثاته في المنصة |
| الإشعار | إشعار شفهي | تحديث الحالة وتوثيق الردود والقرارات في المنصة |
| إنذارات السلامة | متابعة يدوية متفرقة | مطابقة إنذارات السلامة مع سجل الأجهزة وتوثيق رد المنشأة |
| زمن الاستلام | نحو 4 ساعات تقديرياً | 30 دقيقة للبلاغات الحرجة |
| زمن الإصلاح | من 2 إلى 3 أيام تقديرياً | يوم واحد |

أرقام الوضع الحالي تقديرية من واقع العمل، والمستهدف هدف مستقبلي؛ لا تمثل هذه الأرقام قياساً تشغيلياً أو ضماناً زمنياً في النموذج الحالي.

## مؤشرات الأداء

تحسب لوحة الهندسة الطبية ستة مؤشرات تلقائياً من سجل البلاغات والإنذارات:

- **البلاغات المفتوحة:** كل بلاغ لم يصل إلى حالة «تم الإصلاح».
- **متوسط زمن الاستلام:** من إرسال البلاغ إلى أول تغيير في حالته (بالدقائق).
- **متوسط زمن الإصلاح:** من إرسال البلاغ إلى «تم الإصلاح» (بالساعات).
- **بلاغات سلامة عالية مفتوحة:** البلاغات المفتوحة المصنّفة بخطورة سلامة عالية.
- **بانتظار قرار ضابط الاتصال:** البلاغات التي تحمل مؤشر المراجعة التنظيمية ولم يُسجّل قرارها بعد.
- **إنذارات بلا رد:** إنذارات السلامة المفتوحة التي لم يُوثّق رد المنشأة عليها بعد.

بعد أسبوعين من الاستخدام الفعلي، تُستبدل الأرقام التقديرية في جدول الحل بالقياس الفعلي.

## الأدوار الثلاثة ومزايا الواجهات

### 1. الممارس الصحي
- اختيار الجهاز من قائمة قابلة للبحث ومصفاة حسب القسم (مع تعبئة فئة الجهاز تلقائياً) وخيار بديل «غير موجود في السجل».
- الإجابة عن أسئلة التشغيل والسلامة، ومعاينة **المحاور الثلاثة وأسبابها** قبل الإرسال.
- عرض **إرشاد حفظ الأدلة** المكوّن من 5 خطوات مع إقرار إلزامي «قرأت الإرشاد» عند ارتفاع خطورة السلامة أو وجود/احتمال أذى، مع حقول اختيارية للحاضرين وحفظ الجهاز.
- **حارس بيانات المرضى:** تلميح دائم فوق وصف العطل، وفحص فوري قبل الإرسال ينبّه عبر نافذة داخل الصفحة عند رصد رقم من 10 أرقام أو كلمات تدل على بيانات مريض.
- متابعة البلاغات وحالاتها وآخر رد من الهندسة الطبية.

### 2. الهندسة الطبية
- ستة مؤشرات أداء وقائمة بلاغات مرتبة حسب: **خطورة السلامة (عالية ← منخفضة)، ثم الأولوية التشغيلية (حرج ← منخفض)، ثم الأقدم**.
- تصفية حسب الحالة والقسم، وتحديث الحالة المباشر مع سجل التوقيت.
- خيار «فشل الجهاز في اختبار مطلوب» لإعادة تقييم مؤشر المراجعة التنظيمية تلقائياً.
- تعديل يدوي مستقل للأولوية التشغيلية وخطورة السلامة ومؤشر المراجعة مع توثيق (القيمة، اسم المهندس، الوقت، السبب) وبقاء التصنيف التلقائي الأصلي ظاهراً بجانبه.
- عرض تفاصيل حفظ الأدلة وإضافة ردود محمية بحارس بيانات المرضى.

### 3. ضابط اتصال NCMDR
- تبويب **بانتظار القرار** للبلاغات ذات مؤشر «يحتاج مراجعة ضابط الاتصال»، وتبويب **تم البت فيها**.
- توثيق القرار (`يُبلَّغ للهيئة` / `لا يُبلَّغ` / `قيد المراجعة`) مع **سبب إلزامي** لكلا القرارين النهائيين، وحقول تاريخ العلم، وتاريخ الإبلاغ، ورقم مرجع NCMDR، واسم ضابط الاتصال.
- عدّاد الأيام المنقضية منذ تاريخ العلم مع ملاحظة مرجعية استرشادية وفق متطلبات الهيئة (دون تقديمها كحكم قانوني).
- زر **«تجهيز البلاغ»** لتوليد نص منظّم ثنائي اللغة قابل للنسخ إلى الحافظة دون أي إرسال آلي للهيئة.
- تبويب **إنذارات السلامة** لمطابقة الإنذارات مع سجل الأجهزة (على مستوى الرقم التسلسلي أو الطراز)، وتوثيق رد المنشأة لإغلاق الإنذار، مع تحذير وإقرار تحقق يدوي إلزامي عند عدم وجود تطابق في السجل.

## نموذج الأولويات الثلاثي وقواعد التصنيف الآلي

يستبدل الإصدار `1.2.0` التصنيف الأحادي بثلاثة مخرجات مستقلة:

| المحور | القيم | قواعد الاحتساب الآلي |
|---|---|---|
| **خطورة السلامة** (`safety`) | **عالية** (`high`) | إذا تحقق أيٌّ من: أذى لمريض أو موظف = نعم؛ أو نتائج/جرعات غير صحيحة = نعم؛ أو خطر كهربائي/حريق/تلوث = نعم؛ أو (الفئة = دعم حياة **و** توقف الرعاية/الخطر = نعم). |
| | **متوسطة** (`medium`) | وإلا إذا تحقق أيٌّ من: أذى = غير متأكد؛ أو الفئة = دعم حياة. |
| | **منخفضة** (`low`) | في غير ذلك. |
| **الأولوية التشغيلية** (`operational`) | **حرج** (`critical`) | إذا (توقف الرعاية = نعم **و** لا يوجد بديل) أو (الفئة = دعم حياة **و** لا يوجد بديل). |
| | **متوسط** (`medium`) | وإلا إذا (توقف الرعاية = نعم **و** يوجد بديل). |
| | **منخفض** (`low`) | في غير ذلك. |
| | **قاعدة الرفع التلقائي** | إذا كانت **خطورة السلامة = عالية**، تُرفع الأولوية التشغيلية إلى **متوسط على الأقل** (السبب: «جهاز غير آمن يجب سحبه من الخدمة»). |
| **مراجعة ضابط الاتصال** (`regulatoryReview`) | **يحتاج مراجعة** (`true`) | إذا تحقق أيٌّ من: خطورة السلامة = عالية؛ أو أذى = غير متأكد؛ أو وجود إنذار سلامة مفتوح على الجهاز المختار؛ أو تحديد «فشل الجهاز في اختبار مطلوب». |
| | **لا يحتاج مراجعة** (`false`) | في غير ذلك. هذا المؤشر يعني «يحتاج مراجعة» فقط، ولا يعني أبداً «يجب الإبلاغ». |

## المراجع التنظيمية

بُني التصميم المفاهيمي لهذا النموذج استرشاداً بمتطلبات الهيئة العامة للغذاء والدواء (SFDA):
- **MDS-REQ 11** — متطلبات ما بعد التسويق للأجهزة والمستلزمات الطبية.
- **MDS-REQ 3** — متطلبات الاستخدام الآمن للأجهزة والمستلزمات الطبية في المنشآت الصحية.

## التشغيل والاستخدام

افتح `index.html` مباشرة في المتصفح (يعمل عبر `file://` دون خادم أو تثبيت)، أو استخدم الموقع المباشر. كما يمكنك فتح `tests/priority.html` لتشغيل مصفوفة اختبارات القبول الثمانية لقواعد التصنيف.

الواجهة متاحة بالعربية والإنجليزية عبر زر **English / عربي** في الشريط العلوي، ويُحفظ اختيارك على الجهاز.

1. اختر واجهة **ممارس صحي**، واختر القسم ثم الجهاز من السجل (أو «غير موجود في السجل»)، وأجب عن الأسئلة الخمسة وراجع التقييم ثلاثي المحاور قبل الإرسال.
2. افتح واجهة **هندسة طبية** لمتابعة المؤشرات الستة وفرز البلاغات وتحديث الحالة أو التعديل اليدوي أو إضافة رد.
3. افتح واجهة **ضابط اتصال NCMDR** لمراجعة البلاغات المؤشّرة، وتوثيق القرار، وتجهيز نص البلاغ، وإدارة إنذارات السلامة.

## صور الواجهات (v1.2.0)

### الممارس الصحي
![واجهة الممارس الصحي](assets/screenshots/practitioner.png)

### الهندسة الطبية
![واجهة الهندسة الطبية](assets/screenshots/engineering.png)

### ضابط اتصال NCMDR
![واجهة ضابط اتصال NCMDR](assets/screenshots/liaison.png)

## الخصوصية

لا يحتوي النموذج على حقول لبيانات المرضى، ويُظهر تلميحاً دائماً وحارساً تحذيرياً لمنع إدخال أسماء أو أرقام ملفات أو هويات المرضى في النصوص الحرة. تُحفظ البيانات محلياً في `localStorage` فقط على المتصفح الحالي دون مزامنة أو إرسال شبكي.

## التقنيات

HTML وCSS وJavaScript صافية (Classic Scripts بنطاق موحد `window.Jisr`)، دون مكتبات خارجية أو خطوة بناء أو خادم، ومنشورة عبر GitHub Pages.

## بنية المشروع

```text
.
├── index.html
├── favicon.svg
├── css/
│   └── styles.css
├── js/
│   ├── i18n.js
│   ├── priority.js
│   ├── registry.js
│   ├── store.js
│   └── app.js
├── tests/
│   └── priority.html
├── docs/
│   └── TECHNICAL.md
├── assets/
│   └── screenshots/
├── README.md
├── CHANGELOG.md
└── LICENSE
```

## التوثيق

- التوثيق الفني: [docs/TECHNICAL.md](docs/TECHNICAL.md)
- سجل التغييرات: [CHANGELOG.md](CHANGELOG.md)
- صفحة اختبارات التصنيف: [tests/priority.html](tests/priority.html)

## إدارة الإصدارات

يتبع المشروع الإصدار الدلالي (Semantic Versioning)، ورسائل commit بصيغة Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`).

## القيود والخطوات القادمة

- أداة دعم قرار؛ القرار النهائي للمهندس الطبي وضابط الاتصال.
- يجهّز نص البلاغ ولا يرسله إلى الهيئة.
- بيانات تجريبية فقط — غير مخصص للاستخدام السريري.
- قواعد تصنيف السلامة اجتهاد مبني على متطلبات الهيئة ولم يراجعها مهندس طبي بعد.
- لا يوجد خادم أو قاعدة بيانات أو تسجيل دخول أو إشعارات فورية أو رفع صور أو ربط API مع الهيئة.

## الفريق

- عبدالمجيد عبدالعزيز المسعر
- حمد محمد المطيري

## الترخيص

هذا المشروع مرخّص بموجب [MIT License](LICENSE).

---

## Jisr — Medical Device Failure Reporting & Decision Support (v1.2.0)

Jisr is a zero-dependency, bilingual (Arabic RTL / English LTR) static web prototype acting as a decision-support layer connecting **Healthcare Practitioners**, **Biomedical Engineering**, and the hospital's **SFDA NCMDR Liaison Officer**.

> **Important Disclaimers:**
> - Decision support only; final decisions rest with biomedical engineering and the liaison officer.
> - Prepares report text; does not submit to SFDA.
> - Demo data only; not validated for clinical use.
> - Safety classification rules are a reasoned draft based on SFDA requirements, not yet reviewed by a biomedical engineer.

### Three Roles
1. **Practitioner (`clinician`)**: Department-filtered searchable device registry picker (auto-fills device category) with "Not in registry" manual fallback, five operational/safety questions with live three-axis preview, five-step post-incident evidence-preservation guidance with required acknowledgment, and an in-page patient-data guard.
2. **Biomedical Engineering (`engineering`)**: Six metrics (open reports, average receive time, average repair time, open high-safety reports, awaiting liaison decision, unanswered safety alerts), queue sorted by safety severity → operational priority → oldest first, audited manual overrides (`{value, by, at, reason}`) displayed alongside automatic results, "Device failed a required test" flag, evidence-preservation summary, and patient-data guarded replies.
3. **NCMDR Liaison Officer (`liaison`)**: Pending and Decided review tabs, mandatory rationale for both `report` and `no_report` decisions, awareness/reported dates with elapsed-day counter and indicative SFDA MDS-REQ 11 note, read-only bilingual **Prepare report** text builder with copy-to-clipboard, and a **Safety Alerts** module matching alerts against the fictional demo asset registry (`serial` and `model` matching) with mandatory response documentation and zero-match manual verification.

### Three-Axis Priority Classification Rules

| Axis | Values | Automatic Rules |
|---|---|---|
| **Safety severity** (`safety`) | **High** | Any of: patient/staff harm = yes; wrong results/doses = yes; electrical/fire/contamination hazard = yes; (`life_support` AND care stopped = yes). |
| | **Medium** | Else if any of: harm = unsure; category = `life_support`. |
| | **Low** | Otherwise. |
| **Operational priority** (`operational`) | **Critical** | (`careStopped = yes` AND `replacement = no`) OR (`category = life_support` AND `replacement = no`). |
| | **Medium** | Else if `careStopped = yes` AND `replacement = yes`. |
| | **Low** | Otherwise. |
| | **Safety lift** | If `safety = high`, raise `operational` to at least `medium` ("Unsafe device — must be removed from service"). |
| **Regulatory review** (`regulatoryReview`) | **True** ("Needs liaison officer review") | Any of: `safety = high`; `harm = unsure`; selected asset has an open safety alert; engineer ticked "Device failed a required test". Means review is needed, never that submission is mandatory. |
| | **False** | Otherwise. |

### Regulatory Basis & Running Locally
- Informed by SFDA requirements: **MDS-REQ 11** (Post-Market Surveillance) and **MDS-REQ 3** (Safe Use of Medical Devices in Healthcare Facilities).
- Open `index.html` directly from disk (`file://`) or GitHub Pages — no build step, no dependencies, no network calls.
- Open `tests/priority.html` directly in any browser to run the 8-case priority acceptance test matrix.

### Limitations
- Decision support only; final decisions rest with biomedical engineering and the liaison officer.
- Prepares report text; does not submit to SFDA.
- Demo data only; not validated for clinical use.
- Safety classification rules are a reasoned draft based on SFDA requirements, not yet reviewed by a biomedical engineer.
- Local `localStorage` prototype only: no backend, authentication, cross-device sync, notifications, photo uploads, or external API calls.
