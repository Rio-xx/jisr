(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});

  const LANG_KEY = "jisr.lang";
  const STATUSES = ["جديد", "تم الاستلام", "قيد الإصلاح", "بانتظار قطع غيار", "تم الإصلاح"];
  const DEPARTMENTS = [
    "الطوارئ",
    "العناية المركزة",
    "العمليات",
    "الأشعة",
    "المختبر",
    "غسيل الكلى",
    "عيادة الباطنية",
    "عيادة الأطفال",
    "عيادة الأسنان",
    "عيادة العيون"
  ];

  const STATUS_EN = {
    "جديد": "New",
    "تم الاستلام": "Received",
    "قيد الإصلاح": "In repair",
    "بانتظار قطع غيار": "Awaiting parts",
    "تم الإصلاح": "Repaired"
  };

  const DEPARTMENT_EN = {
    "الطوارئ": "Emergency",
    "العناية المركزة": "Intensive Care",
    "العمليات": "Operating Rooms",
    "الأشعة": "Radiology",
    "المختبر": "Laboratory",
    "غسيل الكلى": "Dialysis",
    "عيادة الباطنية": "Internal Medicine Clinic",
    "عيادة الأطفال": "Pediatrics Clinic",
    "عيادة الأسنان": "Dental Clinic",
    "عيادة العيون": "Ophthalmology Clinic"
  };

  // English display text for the seeded demo reports only; anything a user types is shown as written.
  const DEMO_EN = {
    "جهاز تنفس صناعي": "Mechanical ventilator",
    "توقف جهاز التنفس فجأة أثناء الاستخدام؛ تم تحويل المريض مباشرة إلى جهاز التنفس البديل.": "Ventilator stopped abruptly during use; patient was immediately switched to the backup ventilator.",
    "سارة العتيبي": "Sarah Alotaibi",
    "مضخة حقن وريدي": "Infusion pump",
    "الجهاز يعمل لكنه يضخ معدل تدفق أعلى من الجرعة المبرمجة، تم إيقافه وتوفير بديل.": "Pump is running but delivering a higher flow rate than programmed; stopped and replaced with backup.",
    "ريم القحطاني": "Reem Alqahtani",
    "تم سحب المضخة من الخدمة وجارٍ معايرة حساس التدفق.": "Pump removed from service; calibrating the flow sensor.",
    "محلل كيمياء حيوية": "Biochemistry analyzer",
    "يعمل الجهاز لكنه يُخرج نتائج بوتاسيوم غير صحيحة رغم اجتياز فحص الجودة اليومي.": "Analyzer is running but outputting inaccurate potassium values despite passing daily QC.",
    "نورة السالم": "Noura Alsalem",
    "تم تعليق تقارير الجهاز وبدأ فحص وحدة المعايرة.": "Device reporting suspended; inspecting calibration module.",
    "جهاز تنظيف أسنان بالموجات": "Ultrasonic dental scaler",
    "توقف الجهاز بالكامل عن التشغيل ولا يتوفر بديل في العيادة.": "Device completely stopped operating and no backup unit is available in the clinic.",
    "عبدالله الشمري": "Abdullah Alshammari",
    "جهاز أشعة متنقل": "Mobile X-ray unit",
    "تصدر رائحة احتراق كهربائي خفيفة من كابل الطاقة بينما لا يزال الجهاز يعمل.": "Faint electrical burning odor from the power cable while the unit is still running.",
    "خالد الحربي": "Khalid Alharbi",
    "تم فصل الجهاز عن الكهرباء بانتظار فحص وحدة التغذية.": "Device disconnected from mains; awaiting power supply inspection.",
    "جهاز مراقبة العلامات الحيوية": "Vital signs monitor",
    "ومض متقطع في الشاشة بينما القراءات طبيعية ويتوفر جهاز بديل.": "Intermittent screen flicker; readings remain normal and a backup unit is available.",
    "لمياء الزهراني": "Lamia Alzahrani",
    "جهاز غسيل كلى": "Hemodialysis machine",
    "توقف مؤقت مع تنبيه موصلية؛ الفريق السريري غير متأكد إن كان المريض قد تأثر بهبوط عابر في الضغط.": "Brief pause with conductivity warning; clinical team is unsure whether the patient experienced transient hypotension.",
    "فهد العجمي": "Fahad Alajmi",
    "تم استلام البلاغ وتوثيق قراءات الجلسة بانتظار مراجعة ضابط الاتصال.": "Report received and session logs documented awaiting liaison review.",
    "جهاز تخدير": "Anesthesia machine",
    "تأخر بسيط في استجابة شاشة الإعدادات المساعدة دون توقف الرعاية، ولا يوجد جهاز بديل في الغرفة.": "Minor lag in the auxiliary settings display without care interruption; no backup unit in the room.",
    "مازن الدوسري": "Mazen Aldosari",
    "تم تحديد القطعة المطلوبة وجارٍ انتظار وصولها.": "Required component identified; awaiting delivery.",
    "منقول من تعديل الأولوية اليدوي في الإصدار 1": "Carried over from v1 manual priority override",
    "ترحيل تلقائي من الإصدار 1": "Migrated from v1"
  };

  const I18N = {
    ar: {
      locale: "ar-SA-u-ca-gregory",
      pageTitle: "جسر | بلاغات الأجهزة الطبية",
      metaDescription: "جسر للتواصل السريع بين الممارسين الصحيين والهندسة الطبية وضابط اتصال NCMDR عند تعطل الأجهزة.",
      brandName: "جسر", brandLabel: "جسر، الصفحة الرئيسية", brandTagline: "بلاغات الأجهزة الطبية",
      roleGroup: "اختيار نوع المستخدم", roleClinician: "ممارس صحي", roleEngineering: "هندسة طبية", roleLiaison: "ضابط اتصال NCMDR",
      langToggle: "English", langToggleLabel: "Switch to English",
      footerTagline: "جسر — حين يتوقف الجهاز، يبدأ التواصل.", footerStorage: "بيانات محفوظة على هذا الجهاز فقط",
      priority: { critical: "حرج", medium: "متوسط", low: "منخفض" },
      safety: { high: "عالية", medium: "متوسطة", low: "منخفضة" },
      category: {
        life_support: "دعم حياة",
        therapeutic: "علاج",
        monitoring_diagnostic: "مراقبة وتشخيص",
        lab: "مختبر",
        other: "أخرى"
      },
      axisOperational: "الأولوية التشغيلية",
      axisSafety: "خطورة السلامة",
      axisRegulatory: "مراجعة ضابط الاتصال",
      regReviewNeeded: "يحتاج مراجعة ضابط الاتصال",
      regReviewNotNeeded: "لا يتطلب مراجعة تنظيمية حالياً",
      // Classification reason keys
      reasonSafetyHarmYes: "وُثّق تعرض مريض أو موظف لأذى.",
      reasonSafetyWrongOutput: "الجهاز يعمل لكنه يعطي نتائج أو جرعات غير صحيحة.",
      reasonSafetyHazard: "يوجد خطر كهربائي أو حريق أو تلوث.",
      reasonSafetyLifeSupportStopped: "توقف جهاز دعم حياة عن العمل أو تأثرت الرعاية.",
      reasonSafetyHarmUnsure: "احتمال تعرض مريض أو موظف لأذى غير محسوم.",
      reasonSafetyLifeSupport: "الجهاز ضمن فئة دعم الحياة.",
      reasonSafetyLow: "لا توجد مؤشرات خطر سلامة مباشر حالياً.",
      reasonOpStoppedNoBackup: "توقفت الرعاية ولا يتوفر جهاز بديل.",
      reasonOpLifeSupportNoBackup: "جهاز دعم حياة دون توفر جهاز بديل.",
      reasonOpStoppedWithBackup: "توقفت الرعاية مع توفر جهاز بديل.",
      reasonOpLow: "لا يوجد توقف في الرعاية ويسمح الوضع بالجدولة الاعتيادية.",
      reasonOpUnsafeRemoveFromService: "جهاز غير آمن يجب سحبه من الخدمة.",
      reasonRegHighSafety: "خطورة السلامة عالية وتتطلب تقييم ضابط الاتصال.",
      reasonRegHarmUnsure: "عدم التأكد من وجود أذى يتطلب مراجعة ضابط الاتصال.",
      reasonRegOpenAlert: "الجهاز مشمول بإنذار سلامة مفتوح.",
      reasonRegFailedTest: "فشل الجهاز في اختبار مطلوب.",
      readFailed: "تعذر قراءة البلاغات المحلية",
      saveFailed: "تعذر حفظ البيانات على هذا الجهاز. تحقق من مساحة التخزين.",
      minutesAgo: (n) => `منذ ${n} د`, hoursAgo: (n) => `منذ ${n} س`, daysAgo: (n) => `منذ ${n} يوم`,
      reportHeading: "أبلغ عن تعطل جهاز", reportSub: "تفاصيل واضحة تصل مباشرة إلى الهندسة الطبية وضابط الاتصال عند الحاجة.", reportNote: "تقييم سلامة وتشغيل فوري",
      formTitle: "بيانات البلاغ", formSub: "املأ الحقول المطلوبة وأجب عن أسئلة السلامة والتشغيل.",
      department: "القسم / العيادة", departmentPlaceholder: "اختر القسم أو العيادة",
      assetPickerLabel: "الجهاز من سجل الأصول",
      assetSearchLabel: "ابحث في سجل الأجهزة",
      assetSearchPlaceholder: "ابحث بالاسم أو الرمز أو الطراز أو الرقم التسلسلي...",
      assetSelectPlaceholder: "اختر جهازاً من السجل أو اختر غير موجود",
      assetNotInRegistry: "غير موجود في السجل (إدخال يدوي)",
      assetDeptFirst: "اختر القسم أولاً لعرض أجهزة القسم، أو ابحث في جميع الأجهزة.",
      assetNoMatches: "لا توجد أجهزة مطابقة في السجل — يمكنك اختيار «غير موجود في السجل».",
      assetSummary: (asset) => `${asset.assetId} · ${asset.manufacturer} · ${asset.model} · SN: ${asset.serial}`,
      assetMeta: (asset) => `الأصل: ${asset.assetId} (${asset.manufacturer} · ${asset.model} · SN: ${asset.serial})`,
      categoryLabel: "فئة الجهاز", categoryPlaceholder: "اختر فئة الجهاز",
      equipment: "اسم الجهاز", equipmentPlaceholder: "مثال: جهاز تنفس صناعي",
      equipmentNumber: "رقم الجهاز", optional: "اختياري", equipmentNumberPlaceholder: "مثال: ICU-04",
      reporter: "اسم المبلّغ", reporterPlaceholder: "الاسم",
      extension: "التحويلة", extensionPlaceholder: "رقم التحويلة",
      description: "وصف العطل", descriptionPlaceholder: "ما الذي حدث؟ اذكر الرسالة أو السلوك الظاهر على الجهاز.",
      riskQuestion: "هل توقفت الرعاية أو تعرضت السلامة للخطر؟",
      replacementQuestion: "هل يتوفر جهاز بديل؟",
      harmQuestion: "هل تأذى مريض أو موظف؟",
      wrongOutputQuestion: "هل يعمل الجهاز لكن يعطي نتائج أو جرعات غير صحيحة؟",
      hazardQuestion: "هل يوجد خطر كهربائي أو حريق أو تلوث؟",
      yes: "نعم", no: "لا", unsure: "غير متأكد", questionMark: "؟",
      previewTitle: "نتيجة التقييم التلقائي (قبل الإرسال)",
      previewWaiting: "أكمل فئة الجهاز وأسئلة التقييم الخمسة لعرض الأولوية التشغيلية وخطورة السلامة وحالة المراجعة.",
      requiredCaption: "حقول مطلوبة · أدخل بيانات الجهاز والتواصل المطلوبة فقط.", submit: "إرسال البلاغ",
      myReports: "بلاغاتي", myReportsSub: "عرض تجريبي مشترك على هذا الجهاز",
      noReportsTitle: "لا توجد بلاغات بعد", noReportsCopy: "أرسل أول بلاغ ليظهر هنا.",
      lastReplyFrom: (date) => `آخر رد من الهندسة · ${date}`, awaitingUpdate: "بانتظار تحديث فريق الهندسة الطبية",
      incomplete: "أكمل الحقول المطلوبة والإجابات قبل إرسال البلاغ.", emptyRequired: "أدخل قيمة في جميع الحقول المطلوبة.",
      submitted: (id) => `تم إرسال البلاغ بنجاح · رقم البلاغ ${id}`,
      engHeading: "لوحة الهندسة الطبية", engSub: "فرز حسب خطورة السلامة ثم الأولوية التشغيلية ثم الأقدم.", engNote: "السلامة أولاً · ثم التشغيل · ثم الأقدم",
      metricsLabel: "مؤشرات البلاغات", openReports: "بلاغات مفتوحة", unitReport: "بلاغ",
      avgReceive: "متوسط زمن الاستلام", unitMinute: "دقيقة", avgRepair: "متوسط زمن الإصلاح", unitHour: "ساعة",
      queueTitle: "قائمة البلاغات", queueSummary: (visible, total) => `${visible} من ${total} بلاغ · مرتبة حسب السلامة ثم التشغيل ثم الأقدم`,
      filterStatus: "تصفية حسب الحالة", allStatuses: "كل الحالات", filterDepartment: "تصفية حسب القسم", allDepartments: "كل الأقسام",
      noMatchTitle: "لا توجد بلاغات مطابقة", noMatchCopy: "غيّر محددات التصفية لعرض بلاغات أخرى.",
      reporterMeta: (v) => `المبلّغ: ${v}`, extensionMeta: (v) => `التحويلة: ${v}`, deviceNumberMeta: (v) => `رقم الجهاز: ${v}`, categoryMeta: (v) => `الفئة: ${v}`, unspecified: "غير محدد",
      originalAuto: "التصنيف التلقائي",
      lastUpdate: (date) => `آخر تحديث مسجل · ${date}`,
      statusHistory: "سجل الحالة:", historySeparator: " ← ",
      overrideSectionTitle: "تعديل التصنيف يدوياً",
      overrideOperational: "الأولوية التشغيلية",
      overrideSafety: "خطورة السلامة",
      overrideRegulatory: "مراجعة ضابط الاتصال",
      overrideByLabel: "اسم المهندس",
      overrideByPlaceholder: "مثال: م. طارق الحربي",
      overrideReasonLabel: "سبب التعديل",
      overrideReasonPlaceholder: "اذكر مبرر التعديل...",
      overrideSaveBtn: "حفظ التعديل",
      overrideResetBtn: "إعادة للتلقائي",
      overrideNeedReason: "أدخل اسم المهندس وسبب التعديل عند تجاوز التصنيف التلقائي.",
      overrideAudit: (by, date, reason) => `تعديل بواسطة ${by} (${date}): ${reason}`,
      autoOption: (label) => `تلقائي · ${label}`,
      regOptionTrue: "يحتاج مراجعة",
      regOptionFalse: "لا يحتاج مراجعة",
      failedTestLabel: "فشل الجهاز في اختبار مطلوب",
      failedTestSaved: "تم تحديث حالة الاختبار المطلوب وإعادة تقييم المراجعة.",
      statusLabel: "تحديث الحالة", statusAria: (id) => `تحديث حالة البلاغ ${id}`,
      replyLabel: "إضافة رد أو ملاحظة", replyPlaceholder: "رد أو ملاحظة للفريق...", add: "إضافة",
      statusUpdated: (status) => `تم تحديث الحالة إلى «${status}».`,
      overrideSaved: "تم حفظ تعديل التصنيف مع الإبقاء على النتيجة التلقائية ظاهرة.",
      overrideCleared: "عادت جميع التصنيفات إلى النتيجة التلقائية.",
      replyAdded: "أضيفت الملاحظة إلى سجل البلاغ.",
      // Liaison officer view
      liaisonHeading: "لوحة ضابط اتصال NCMDR",
      liaisonSub: "مراجعة البلاغات ذات مؤشر المراجعة التنظيمية وتوثيق قرار الإبلاغ وتجهيز نص البلاغ.",
      liaisonNote: "القرار النهائي لضابط الاتصال · لا يوجد إرسال آلي للهيئة",
      liaisonTabPending: (n) => `بانتظار القرار (${n})`,
      liaisonTabDecided: (n) => `تم البت فيها (${n})`,
      liaisonNoPendingTitle: "لا توجد بلاغات بانتظار قرار",
      liaisonNoPendingCopy: "كل البلاغات ذات مؤشر المراجعة التنظيمية تم البت فيها حالياً.",
      liaisonNoDecidedTitle: "لا توجد قرارات مسجلة بعد",
      liaisonNoDecidedCopy: "ستظهر هنا البلاغات بعد توثيق قرار الإبلاغ أو عدم الإبلاغ.",
      liaisonDecision: { pending: "قيد المراجعة", report: "يُبلَّغ للهيئة", no_report: "لا يُبلَّغ" },
      liaisonDecisionLabel: "قرار ضابط الاتصال",
      liaisonReasonLabel: "سبب القرار (مطلوب للقرار النهائي)",
      liaisonReasonPlaceholder: "اذكر مبرر قرار الإبلاغ أو عدم الإبلاغ...",
      liaisonAwarenessLabel: "تاريخ العلم بالحادثة",
      liaisonReportedAtLabel: "تاريخ الإبلاغ للهيئة",
      liaisonRefLabel: "رقم مرجع NCMDR",
      liaisonRefPlaceholder: "مثال: NCMDR-DEMO-001",
      liaisonDecidedByLabel: "اسم ضابط الاتصال",
      liaisonDecidedByPlaceholder: "الاسم الكامل",
      liaisonSaveBtn: "حفظ القرار",
      liaisonPrepareBtn: "تجهيز البلاغ",
      liaisonCopyBtn: "نسخ النص",
      liaisonCloseDraftBtn: "إغلاق",
      liaisonDraftTitle: "نص البلاغ الجاهز (ثنائي اللغة — للقراءة فقط)",
      liaisonCopied: "تم نسخ نص البلاغ إلى الحافظة.",
      liaisonCopyFailed: "تعذر النسخ التلقائي؛ حدد النص وانسخه يدوياً.",
      liaisonReasonRequired: "يجب كتابة سبب القرار عند اختيار «يُبلَّغ للهيئة» أو «لا يُبلَّغ».",
      liaisonSaved: "تم حفظ قرار ضابط الاتصال.",
      daysSinceAwareness: (n) => `مرّ ${n} يوم منذ تاريخ العلم`,
      mdsReq11Note: "مهل استرشادية وفق MDS-REQ 11 (2 / 10 / 30 يوماً حسب الخطورة) — تحقق من النص الرسمي",
      decidedMeta: (by, date) => `القرار بواسطة ${by || "غير محدد"} · ${date}`,
      notApplicable: "لا ينطبق"
    },
    en: {
      locale: "en-GB",
      pageTitle: "Jisr | Medical Equipment Reports",
      metaDescription: "Jisr connects practitioners, biomedical engineering, and the NCMDR liaison officer when medical devices fail.",
      brandName: "Jisr", brandLabel: "Jisr, home", brandTagline: "Medical equipment reports",
      roleGroup: "Choose user type", roleClinician: "Practitioner", roleEngineering: "Biomedical Eng.", roleLiaison: "NCMDR Liaison",
      langToggle: "عربي", langToggleLabel: "التبديل إلى العربية",
      footerTagline: "Jisr — when a device stops, communication starts.", footerStorage: "Data is stored on this device only",
      priority: { critical: "Critical", medium: "Medium", low: "Low" },
      safety: { high: "High", medium: "Medium", low: "Low" },
      category: {
        life_support: "Life support",
        therapeutic: "Therapeutic",
        monitoring_diagnostic: "Monitoring & diagnostic",
        lab: "Laboratory",
        other: "Other"
      },
      axisOperational: "Operational priority",
      axisSafety: "Safety severity",
      axisRegulatory: "Liaison review",
      regReviewNeeded: "Needs liaison officer review",
      regReviewNotNeeded: "No regulatory review flagged",
      reasonSafetyHarmYes: "Patient or staff harm was reported.",
      reasonSafetyWrongOutput: "Device is running but producing incorrect results or doses.",
      reasonSafetyHazard: "Electrical, fire, or contamination hazard reported.",
      reasonSafetyLifeSupportStopped: "Life-support device stopped or care was interrupted.",
      reasonSafetyHarmUnsure: "Possible patient or staff harm is uncertain.",
      reasonSafetyLifeSupport: "Device is in the life-support category.",
      reasonSafetyLow: "No direct safety hazard indicators reported.",
      reasonOpStoppedNoBackup: "Care stopped and no replacement device is available.",
      reasonOpLifeSupportNoBackup: "Life-support device with no replacement available.",
      reasonOpStoppedWithBackup: "Care stopped, but a replacement device is available.",
      reasonOpLow: "Care is not interrupted; routine scheduling applies.",
      reasonOpUnsafeRemoveFromService: "Unsafe device — must be removed from service.",
      reasonRegHighSafety: "High safety severity requires liaison officer review.",
      reasonRegHarmUnsure: "Uncertain harm requires liaison officer review.",
      reasonRegOpenAlert: "Device is covered by an open safety alert.",
      reasonRegFailedTest: "Device failed a required test.",
      readFailed: "Could not read local reports",
      saveFailed: "Could not save data on this device. Check available storage.",
      minutesAgo: (n) => `${n} min ago`, hoursAgo: (n) => `${n} h ago`, daysAgo: (n) => `${n} ${n === 1 ? "day" : "days"} ago`,
      reportHeading: "Report a device failure", reportSub: "Structured details routed to biomedical engineering and the NCMDR liaison when needed.", reportNote: "Instant safety & operational triage",
      formTitle: "Report details", formSub: "Fill in the required fields and answer the safety and operational questions.",
      department: "Department / clinic", departmentPlaceholder: "Choose a department or clinic",
      assetPickerLabel: "Device from asset registry",
      assetSearchLabel: "Search device registry",
      assetSearchPlaceholder: "Search by name, asset ID, model, or serial...",
      assetSelectPlaceholder: "Choose a registered device or select not in registry",
      assetNotInRegistry: "Not in registry (manual entry)",
      assetDeptFirst: "Select a department to filter devices, or search across all assets.",
      assetNoMatches: "No matching devices in registry — choose \"Not in registry\".",
      assetSummary: (asset) => `${asset.assetId} · ${asset.manufacturer} · ${asset.model} · SN: ${asset.serial}`,
      assetMeta: (asset) => `Asset: ${asset.assetId} (${asset.manufacturer} · ${asset.model} · SN: ${asset.serial})`,
      categoryLabel: "Device category", categoryPlaceholder: "Choose a device category",
      equipment: "Device name", equipmentPlaceholder: "e.g. Mechanical ventilator",
      equipmentNumber: "Device number", optional: "Optional", equipmentNumberPlaceholder: "e.g. ICU-04",
      reporter: "Reporter name", reporterPlaceholder: "Name",
      extension: "Extension", extensionPlaceholder: "Phone extension",
      description: "Fault description", descriptionPlaceholder: "What happened? Mention the message or behavior shown on the device.",
      riskQuestion: "Has care stopped or is safety at risk?",
      replacementQuestion: "Is a replacement device available?",
      harmQuestion: "Was a patient or staff member harmed?",
      wrongOutputQuestion: "Is the device still running but giving wrong results or doses?",
      hazardQuestion: "Is there an electrical, fire, or contamination hazard?",
      yes: "Yes", no: "No", unsure: "Unsure", questionMark: "?",
      previewTitle: "Automatic assessment (before submit)",
      previewWaiting: "Select device category and answer all five questions to preview operational priority, safety severity, and liaison review status.",
      requiredCaption: "Required fields · enter only the device and contact details requested.", submit: "Send report",
      myReports: "My reports", myReportsSub: "Shared demo view on this device",
      noReportsTitle: "No reports yet", noReportsCopy: "Send your first report and it will appear here.",
      lastReplyFrom: (date) => `Latest reply from engineering · ${date}`, awaitingUpdate: "Awaiting an update from biomedical engineering",
      incomplete: "Complete the required fields and answers before sending the report.", emptyRequired: "Enter a value in every required field.",
      submitted: (id) => `Report sent successfully · Report number ${id}`,
      engHeading: "Biomedical engineering dashboard", engSub: "Sorted by safety severity, then operational priority, then oldest first.", engNote: "Safety first · operational · oldest",
      metricsLabel: "Report indicators", openReports: "Open reports", unitReport: "reports",
      avgReceive: "Average time to receive", unitMinute: "min", avgRepair: "Average time to repair", unitHour: "h",
      queueTitle: "Report queue", queueSummary: (visible, total) => `${visible} of ${total} reports · sorted by safety, operational priority, then oldest`,
      filterStatus: "Filter by status", allStatuses: "All statuses", filterDepartment: "Filter by department", allDepartments: "All departments",
      noMatchTitle: "No matching reports", noMatchCopy: "Change the filters to see other reports.",
      reporterMeta: (v) => `Reporter: ${v}`, extensionMeta: (v) => `Extension: ${v}`, deviceNumberMeta: (v) => `Device number: ${v}`, categoryMeta: (v) => `Category: ${v}`, unspecified: "Not specified",
      originalAuto: "Automatic classification",
      lastUpdate: (date) => `Latest logged update · ${date}`,
      statusHistory: "Status history:", historySeparator: " → ",
      overrideSectionTitle: "Manual classification override",
      overrideOperational: "Operational priority",
      overrideSafety: "Safety severity",
      overrideRegulatory: "Liaison review flag",
      overrideByLabel: "Engineer name",
      overrideByPlaceholder: "e.g. Eng. Tariq Alharbi",
      overrideReasonLabel: "Override reason",
      overrideReasonPlaceholder: "State reason for override...",
      overrideSaveBtn: "Save override",
      overrideResetBtn: "Reset to auto",
      overrideNeedReason: "Enter engineer name and reason when overriding automatic classification.",
      overrideAudit: (by, date, reason) => `Overridden by ${by} (${date}): ${reason}`,
      autoOption: (label) => `Auto · ${label}`,
      regOptionTrue: "Needs review",
      regOptionFalse: "No review needed",
      failedTestLabel: "Device failed a required test",
      failedTestSaved: "Required test status updated and regulatory review recalculated.",
      statusLabel: "Update status", statusAria: (id) => `Update status of report ${id}`,
      replyLabel: "Add a reply or note", replyPlaceholder: "Reply or note for the team...", add: "Add",
      statusUpdated: (status) => `Status updated to "${status}".`,
      overrideSaved: "Classification override saved; automatic classification remains visible.",
      overrideCleared: "All classifications returned to automatic results.",
      replyAdded: "Note added to the report log.",
      // Liaison officer view
      liaisonHeading: "NCMDR Liaison Officer Dashboard",
      liaisonSub: "Review flagged reports, record reporting decisions, and prepare bilingual SFDA report text.",
      liaisonNote: "Final decision rests with the liaison officer · no auto-submission",
      liaisonTabPending: (n) => `Pending review (${n})`,
      liaisonTabDecided: (n) => `Decided (${n})`,
      liaisonNoPendingTitle: "No reports awaiting a decision",
      liaisonNoPendingCopy: "All reports flagged for liaison review have been decided.",
      liaisonNoDecidedTitle: "No decisions recorded yet",
      liaisonNoDecidedCopy: "Reports appear here once a report or no-report decision is saved.",
      liaisonDecision: { pending: "Pending", report: "Report to SFDA", no_report: "Do not report" },
      liaisonDecisionLabel: "Liaison decision",
      liaisonReasonLabel: "Decision rationale (required for final decisions)",
      liaisonReasonPlaceholder: "Document the rationale for reporting or not reporting...",
      liaisonAwarenessLabel: "Date of awareness",
      liaisonReportedAtLabel: "Date reported to SFDA",
      liaisonRefLabel: "NCMDR reference number",
      liaisonRefPlaceholder: "e.g. NCMDR-DEMO-001",
      liaisonDecidedByLabel: "Liaison officer name",
      liaisonDecidedByPlaceholder: "Full name",
      liaisonSaveBtn: "Save decision",
      liaisonPrepareBtn: "Prepare report",
      liaisonCopyBtn: "Copy text",
      liaisonCloseDraftBtn: "Close",
      liaisonDraftTitle: "Prepared bilingual report text (read-only)",
      liaisonCopied: "Prepared report text copied to clipboard.",
      liaisonCopyFailed: "Automatic copy failed; please select and copy the text manually.",
      liaisonReasonRequired: "A written rationale is required for both \"Report to SFDA\" and \"Do not report\".",
      liaisonSaved: "Liaison officer decision saved.",
      daysSinceAwareness: (n) => `${n} ${n === 1 ? "day" : "days"} elapsed since awareness`,
      mdsReq11Note: "Indicative timelines per MDS-REQ 11 (2 / 10 / 30 days by severity) — verify against the official text.",
      decidedMeta: (by, date) => `Decided by ${by || "Unspecified"} · ${date}`,
      notApplicable: "Not applicable"
    }
  };

  function loadLanguage() {
    try { return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar"; } catch { return "ar"; }
  }

  let lang = loadLanguage();

  function getLang() { return lang; }

  function setLang(next) {
    lang = next === "en" ? "en" : "ar";
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* choice will not persist */ }
    return lang;
  }

  function t(key, ...args) {
    const value = I18N[lang][key];
    return typeof value === "function" ? value(...args) : value;
  }

  function statusLabel(status) {
    return (lang === "en" && STATUS_EN[status]) || status;
  }

  function departmentLabel(department) {
    return (lang === "en" && DEPARTMENT_EN[department]) || department;
  }

  function categoryLabel(category) {
    return (I18N[lang].category && I18N[lang].category[category]) || category;
  }

  function demoText(value) {
    return (lang === "en" && DEMO_EN[value]) || value;
  }

  Jisr.STATUSES = STATUSES;
  Jisr.DEPARTMENTS = DEPARTMENTS;
  Jisr.I18N = I18N;
  Jisr.i18n = {
    I18N,
    DEMO_EN,
    STATUS_EN,
    DEPARTMENT_EN,
    getLang,
    setLang,
    t,
    statusLabel,
    departmentLabel,
    categoryLabel,
    demoText
  };
  Jisr.t = t;
})();
