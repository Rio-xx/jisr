# جسر — منصة إدارة البلاغات وسير العمل (v2.0.0)

**جسر (JISR)** منصة مؤسسية قابلة للتهيئة لإدارة البلاغات والفرز الذكي وسير العمل والقرارات الموثّقة. صُمّمت لتعمل عبر مختلف القطاعات (الرعاية الصحية، تقنية المعلومات، المرافق والصيانة، العمليات المؤسسية والجهات الحكومية)، مع **قالب الرعاية الصحية والأجهزة الطبية (SFDA)** كمسار عمل ابتدائي مدمج وقابل للتخصيص.

> **تنبيهات مهمة (لقالب الرعاية الصحية والنموذج الأولي):**
> - أداة دعم قرار؛ القرار النهائي للمهندس الطبي وضابط الاتصال.
> - يجهّز نص البلاغ ولا يرسله إلى الهيئة.
> - بيانات تجريبية فقط — غير مخصص للاستخدام السريري.
> - قواعد تصنيف السلامة اجتهاد مبني على متطلبات الهيئة ولم يراجعها مهندس طبي بعد.

الموقع المباشر: https://rio-xx.github.io/jisr/

[English Documentation below ↓](#jisr--enterprise-reporting--workflow-management-platform-v200)

---

## أبرز تحولات الإصدار `v2.0.0`

- **واجهة SaaS مؤسسية متكاملة:** شريط جانبي قابل للطي يتكيّف مع صلاحيات كل دور، شريط علوي مع مسار تنقل (Breadcrumbs)، بحث فوري شامل (اختصار `/` أو `Ctrl+K`)، مركز إشعارات حيّ، وتبديل سلس بين **الوضع الفاتح والداكن** و**العربية (RTL) والإنجليزية (LTR)** بخط `IBM Plex Sans Arabic`.
- **مصمم مسارات العمل المرئي (Visual Workflow Builder):** تهيئة بصرية لمراحل سير العمل (`المُشغّل ← الشروط ← الإسناد ← التنفيذ ← الاعتماد ← الإغلاق`)، مع قوالب جاهزة متعددة القطاعات (الرعاية الصحية SFDA، إدارة خدمات تقنية المعلومات ITSM، إدارة المرافق والصيانة)، وتعديل الأسئلة متعددة الخيارات وفرق الإسناد ومستويات SLA دون تعديل الكود.
- **نموذج بلاغ إرشادي من 4 خطوات (Guided Wizard):** اختيار القالب والقسم والأصل من السجل (مع بديل الإدخال اليدوي)، إدخال الوصف والأسئلة وحارس بيانات المرضى، معاينة فورية للتصنيف ثلاثي المحاور وإرشاد حفظ الأدلة، ثم شاشة مراجعة وتأكيد قبل الحفظ.
- **جدول بيانات مؤسسي + مساحة إدارة الحالة (Case Workspace):** بحث وتصفية متعددة الأبعاد، طرق عرض محفوظة (Saved Views)، إجراءات جماعية (Bulk Actions)، ترقيم صفحات، وصفحة تفاصيل حالة متكاملة بالمحادثة والخط الزمني الموحّد وسجل التدقيق.
- **لوحات تحكم وتحليلات حسب الدور:** لوحة مخصصة لكل دور (الممارس الصحي، الهندسة الطبية، ضابط اتصال NCMDR، مدير المنصة) مع وحدة تحليلات بصرية بمرشحات زمنية وقسمية.
- **الحفاظ الكامل على منطق السلامة التنظيمية:** الإبقاء التام على دالة `classify()` النقية ثلاثية المحاور (8/8 PASS في `tests/priority.html`)، وإرشاد حفظ الأدلة، وحارس بيانات المرضى، ومطابقة إنذارات السلامة مع التحقق اليدوي الإلزامي، والترحيل الآمن `v1 → v2`.

## الأدوار والصلاحيات

| الدور | المسؤوليات والوحدات المتاحة |
|---|---|
| **ممارس صحي** (`clinician`) | لوحة شخصية، نموذج البلاغ الإرشادي (4 خطوات)، بلاغاتي، الإشعارات، الإعدادات. |
| **الهندسة الطبية** (`engineering`) | لوحة عمليات بـ 6 مؤشرات، جميع البلاغات (جدول + إجراءات جماعية)، المسندة إليّ، مساحة الحالة والتعديل الموثّق للأولوية وخيار فشل الاختبار، الأقسام، التحليلات. |
| **ضابط اتصال NCMDR** (`liaison`) | لوحة اليقظة والتنظيم، قائمة مراجعة NCMDR (بانتظار القرار / تم البت فيها) مع سبب إلزامي وعدّاد أيام العلم، «تجهيز البلاغ» ثنائي اللغة، ووحدة إنذارات السلامة مع مطابقة السجل. |
| **مدير المنصة** (`admin`) | مصمم مسارات العمل المرئي، إدارة الأقسام، مصفوفة الأدوار والصلاحيات، سجل الأصول، والتحليلات الشاملة. |

## نموذج الأولويات الثلاثي وقواعد التصنيف الآلي

| المحور | القيم | قواعد الاحتساب الآلي |
|---|---|---|
| **خطورة السلامة** (`safety`) | **عالية** (`high`) | أذى = نعم؛ أو نتائج/جرعات غير صحيحة = نعم؛ أو خطر كهربائي/حريق/تلوث = نعم؛ أو (`life_support` و توقف الرعاية = نعم). |
| | **متوسطة** (`medium`) | وإلا إذا أذى = غير متأكد؛ أو الفئة = `life_support`. |
| | **منخفضة** (`low`) | في غير ذلك. |
| **الأولوية التشغيلية** (`operational`) | **حرج** (`critical`) | (توقف الرعاية = نعم و لا يوجد بديل) أو (`life_support` و لا يوجد بديل). |
| | **متوسط** (`medium`) | وإلا إذا (توقف الرعاية = نعم و يوجد بديل). |
| | **منخفض** (`low`) | في غير ذلك. |
| | **قاعدة الرفع** | عند `safety = high` تُرفع الأولوية التشغيلية إلى **متوسط على الأقل** («جهاز غير آمن يجب سحبه من الخدمة»). |
| **مراجعة ضابط الاتصال** (`regulatoryReview`) | **نعم** (`true`) | عند `safety = high` أو `harm = unsure` أو وجود إنذار سلامة مفتوح على الأصل أو تحديد «فشل الجهاز في اختبار مطلوب». |

## صور الواجهات (`v2.0.0`)

### الممارس الصحي (الوضع الفاتح — عربي RTL)
![لوحة الممارس الصحي](assets/screenshots/practitioner.png)

### الهندسة الطبية (لوحة العمليات — 6 مؤشرات)
![لوحة الهندسة الطبية](assets/screenshots/engineering.png)

### ضابط اتصال NCMDR
![لوحة ضابط اتصال NCMDR](assets/screenshots/liaison.png)

### مصمم مسارات العمل المرئي (الوضع الداكن)
![مصمم مسارات العمل المرئي](assets/screenshots/workflows-dark.png)

## المراجع التنظيمية

- **SFDA MDS-REQ 11** — متطلبات ما بعد التسويق للأجهزة والمستلزمات الطبية.
- **SFDA MDS-REQ 3** — متطلبات الاستخدام الآمن للأجهزة والمستلزمات الطبية في المنشآت الصحية.

## التشغيل والاختبار

- افتح `index.html` مباشرة من القرص (`file://`) أو عبر GitHub Pages — بدون خادم أو خطوة بناء أو اعتماديات.
- افتح `tests/priority.html` لتشغيل مصفوفة القبول (8/8 PASS).
- التوثيق الفني: [docs/TECHNICAL.md](docs/TECHNICAL.md) · سجل التغييرات: [CHANGELOG.md](CHANGELOG.md).

---

## JISR — Enterprise Reporting & Workflow Management Platform (v2.0.0)

JISR is a configurable, zero-dependency, bilingual (Arabic RTL / English LTR) enterprise SaaS platform connecting people, departments, and operational teams through structured reporting, multi-axis triage, visual workflow configuration, and auditable decisions. Healthcare & Medical Device vigilance (SFDA) is included as the active initial workflow template alongside IT Service Management (ITSM) and Facilities Operations templates.

> **Important Disclaimers:**
> - Decision support only; final decisions rest with biomedical engineering and the liaison officer.
> - Prepares report text; does not submit to SFDA.
> - Demo data only; not validated for clinical use.
> - Safety classification rules are a reasoned draft based on SFDA requirements, not yet reviewed by a biomedical engineer.

### Key Capabilities
- **Enterprise Application Shell**: Collapsible role-adaptive sidebar, topbar with breadcrumbs, instant global search (`/` or `Ctrl+K`), live notifications popover, Light & Dark themes, and Arabic RTL / English LTR switching.
- **Guided 4-Step Report Wizard**: Workflow & department selection, searchable asset picker with manual fallback, configurable questions, patient-data guard, live 3-axis classification preview, conditional 5-step evidence-preservation guidance, and review-before-submit.
- **Data Table & Case Management Workspace**: Saved filter views, multi-column search/filtering/sorting, bulk status & team assignment actions, pagination, and a split case workspace with full event timeline, audited overrides, comments, and related cases.
- **Visual Workflow Builder**: Interactive 6-stage pipeline (`Trigger → Conditions → Assignment → Action → Approval → Completion`) supporting industry templates, custom questions, routing teams, and SLA targets.
- **NCMDR Liaison & Safety Alerts**: Mandatory-rationale decisions, MDS-REQ 11 elapsed-days reference, read-only bilingual report text builder with copy, and normalized `serial`/`model` alert matching with zero-match manual verification.
- **Analytics & Settings**: Filterable KPIs, status/safety/department/team distributions, pure-SVG trend chart, JSON snapshot export, and non-destructive demo reset.

### Limitations
- Decision support only; final decisions rest with biomedical engineering and the liaison officer.
- Prepares report text; does not submit to SFDA.
- Demo data only; not validated for clinical use.
- Safety classification rules are a reasoned draft based on SFDA requirements, not yet reviewed by a biomedical engineer.
- Static `localStorage` prototype only: no backend server, authentication, real-time sync, or binary file upload.
