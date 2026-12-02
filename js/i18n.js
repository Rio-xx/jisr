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

  // English display text for the demo reports only; anything a user types is shown as written.
  const DEMO_EN = {
    "جهاز تنفس صناعي": "Mechanical ventilator",
    "إنذار متكرر لانخفاض ضغط الدائرة رغم تبديل الأنبوب وإعادة تشغيل الجهاز.": "Repeated low circuit pressure alarm despite replacing the tubing and restarting the device.",
    "سارة العتيبي": "Sarah Alotaibi",
    "جهاز أشعة متنقل": "Mobile X-ray unit",
    "تعذر تحريك ذراع الجهاز، ويظهر رمز خطأ عند بدء الفحص.": "The device arm will not move, and an error code appears when starting an exam.",
    "خالد الحربي": "Khalid Alharbi",
    "تم استلام البلاغ، والفني في طريقه إلى القسم.": "Report received; a technician is on the way to the department.",
    "محلل كيمياء حيوية": "Biochemistry analyzer",
    "تظهر قراءة غير مستقرة لمسبار الحرارة بعد المعايرة.": "The temperature probe shows unstable readings after calibration.",
    "نورة السالم": "Noura Alsalem",
    "جارٍ فحص وحدة التحكم الحراري.": "Inspecting the thermal control unit.",
    "مضخة حقن": "Infusion pump",
    "تعطل زر بدء الضخ أثناء الفحص الدوري.": "The start-infusion button failed during a routine check.",
    "ريم القحطاني": "Reem Alqahtani",
    "تم تحديد الخلل في لوحة التحكم. ننتظر وصول القطعة البديلة.": "Fault located in the control board. Waiting for the replacement part to arrive.",
    "جهاز تخدير": "Anesthesia machine",
    "تمت صيانة حساس التدفق واختباره بنجاح.": "The flow sensor was serviced and tested successfully.",
    "مازن الدوسري": "Mazen Aldosari",
    "اكتمل الإصلاح واجتاز الجهاز اختبار السلامة.": "Repair complete; the device passed its safety test.",
    "جهاز تخطيط قلب": "ECG machine",
    "الطباعة تتوقف في منتصف التقرير بعد تبديل الورق.": "Printing stops midway through the report after changing the paper.",
    "لمياء الزهراني": "Lamia Alzahrani"
  };

  const I18N = {
    ar: {
      locale: "ar-SA-u-ca-gregory",
      pageTitle: "جسر | بلاغات الأجهزة الطبية",
      metaDescription: "جسر للتواصل السريع بين الممارسين الصحيين والهندسة الطبية عند تعطل الأجهزة.",
      brandName: "جسر", brandLabel: "جسر، الصفحة الرئيسية", brandTagline: "بلاغات الأجهزة الطبية",
      roleGroup: "اختيار نوع المستخدم", roleClinician: "ممارس صحي", roleEngineering: "هندسة طبية",
      langToggle: "English", langToggleLabel: "Switch to English",
      footerTagline: "جسر — حين يتوقف الجهاز، يبدأ التواصل.", footerStorage: "بيانات محفوظة على هذا الجهاز فقط",
      priority: { critical: "حرج", medium: "متوسط", low: "منخفض" },
      reasonCritical: "الرعاية أو السلامة متأثرة، ولا يتوفر جهاز بديل؛ لذلك صُنّف البلاغ حرجاً.",
      reasonMedium: "الرعاية أو السلامة متأثرة، لكن يتوفر جهاز بديل؛ لذلك صُنّف البلاغ متوسطاً.",
      reasonLow: "لا يوجد توقف أو خطر على الرعاية، لذا صُنّف البلاغ منخفضاً.",
      reasonPending: "أجب عن السؤالين لاحتساب أولوية البلاغ تلقائياً.",
      readFailed: "تعذر قراءة البلاغات المحلية",
      saveFailed: "تعذر حفظ البيانات على هذا الجهاز. تحقق من مساحة التخزين.",
      minutesAgo: (n) => `منذ ${n} د`, hoursAgo: (n) => `منذ ${n} س`, daysAgo: (n) => `منذ ${n} يوم`,
      reportHeading: "أبلغ عن تعطل جهاز", reportSub: "تفاصيل واضحة تصل مباشرة إلى فريق الهندسة الطبية.", reportNote: "نموذج قصير · أقل من دقيقة",
      formTitle: "بيانات البلاغ", formSub: "املأ الحقول المطلوبة لبدء المتابعة.",
      department: "القسم / العيادة", departmentPlaceholder: "اختر القسم أو العيادة",
      equipment: "اسم الجهاز", equipmentPlaceholder: "مثال: جهاز تنفس صناعي",
      equipmentNumber: "رقم الجهاز", optional: "اختياري", equipmentNumberPlaceholder: "مثال: ICU-04",
      reporter: "اسم المبلّغ", reporterPlaceholder: "الاسم",
      extension: "التحويلة", extensionPlaceholder: "رقم التحويلة",
      description: "وصف العطل", descriptionPlaceholder: "ما الذي حدث؟ اذكر الرسالة أو السلوك الظاهر على الجهاز.",
      riskQuestion: "هل توقفت الرعاية أو أصبحت السلامة في خطر؟", replacementQuestion: "هل يتوفر جهاز بديل؟",
      yes: "نعم", no: "لا", questionMark: "؟",
      priorityWaiting: "الأولوية: بانتظار الإجابات", priorityWaitingHint: "أجب عن السؤالين لتظهر الأولوية وتفسيرها قبل الإرسال.",
      priorityAuto: (label) => `الأولوية التلقائية: ${label}`,
      requiredCaption: "حقول مطلوبة · أدخل بيانات الجهاز والتواصل المطلوبة فقط.", submit: "إرسال البلاغ",
      myReports: "بلاغاتي", myReportsSub: "عرض تجريبي مشترك على هذا الجهاز",
      noReportsTitle: "لا توجد بلاغات بعد", noReportsCopy: "أرسل أول بلاغ ليظهر هنا.",
      lastReplyFrom: (date) => `آخر رد من الهندسة · ${date}`, awaitingUpdate: "بانتظار تحديث فريق الهندسة الطبية",
      incomplete: "أكمل الحقول المطلوبة والإجابات قبل إرسال البلاغ.", emptyRequired: "أدخل قيمة في جميع الحقول المطلوبة.",
      submitted: (id) => `تم إرسال البلاغ بنجاح · رقم البلاغ ${id}`,
      engHeading: "لوحة الهندسة الطبية", engSub: "رتّب الأولويات، سجّل التحديثات، وتابع حالة كل جهاز.", engNote: "الأولوية أولاً · ثم الأقدم",
      metricsLabel: "مؤشرات البلاغات", openReports: "بلاغات مفتوحة", unitReport: "بلاغ",
      avgReceive: "متوسط زمن الاستلام", unitMinute: "دقيقة", avgRepair: "متوسط زمن الإصلاح", unitHour: "ساعة",
      queueTitle: "قائمة البلاغات", queueSummary: (visible, total) => `${visible} من ${total} بلاغ · مرتبة حسب الأولوية ثم وقت الإرسال`,
      filterStatus: "تصفية حسب الحالة", allStatuses: "كل الحالات", filterDepartment: "تصفية حسب القسم", allDepartments: "كل الأقسام",
      noMatchTitle: "لا توجد بلاغات مطابقة", noMatchCopy: "غيّر محددات التصفية لعرض بلاغات أخرى.",
      reporterMeta: (v) => `المبلّغ: ${v}`, extensionMeta: (v) => `التحويلة: ${v}`, deviceNumberMeta: (v) => `رقم الجهاز: ${v}`, unspecified: "غير محدد",
      originalAuto: "التصنيف التلقائي الأصلي", lastUpdate: (date) => `آخر تحديث مسجل · ${date}`,
      statusHistory: "سجل الحالة:", historySeparator: " ← ",
      overrideLabel: "تعديل الأولوية يدوياً", overrideAria: (id) => `تعديل أولوية ${id}`, autoOption: (label) => `تلقائي · ${label}`,
      statusLabel: "تحديث الحالة", statusAria: (id) => `تحديث حالة البلاغ ${id}`,
      replyLabel: "إضافة رد أو ملاحظة", replyPlaceholder: "رد أو ملاحظة للفريق...", add: "إضافة",
      statusUpdated: (status) => `تم تحديث الحالة إلى «${status}».`,
      overrideSaved: "تم حفظ الأولوية المعدّلة، والتصنيف التلقائي الأصلي محفوظ.", overrideCleared: "عادت الأولوية إلى التصنيف التلقائي.",
      replyAdded: "أضيفت الملاحظة إلى سجل البلاغ."
    },
    en: {
      locale: "en-GB",
      pageTitle: "Jisr | Medical Equipment Reports",
      metaDescription: "Jisr connects healthcare practitioners with biomedical engineering quickly when medical devices fail.",
      brandName: "Jisr", brandLabel: "Jisr, home", brandTagline: "Medical equipment reports",
      roleGroup: "Choose user type", roleClinician: "Practitioner", roleEngineering: "Biomedical Eng.",
      langToggle: "عربي", langToggleLabel: "التبديل إلى العربية",
      footerTagline: "Jisr — when a device stops, communication starts.", footerStorage: "Data is stored on this device only",
      priority: { critical: "Critical", medium: "Medium", low: "Low" },
      reasonCritical: "Care or safety is affected and no replacement device is available, so the report is classified as critical.",
      reasonMedium: "Care or safety is affected, but a replacement device is available, so the report is classified as medium.",
      reasonLow: "Care is not interrupted and safety is not at risk, so the report is classified as low.",
      reasonPending: "Answer both questions to calculate the report priority automatically.",
      readFailed: "Could not read local reports",
      saveFailed: "Could not save data on this device. Check available storage.",
      minutesAgo: (n) => `${n} min ago`, hoursAgo: (n) => `${n} h ago`, daysAgo: (n) => `${n} ${n === 1 ? "day" : "days"} ago`,
      reportHeading: "Report a device failure", reportSub: "Clear details that go straight to the biomedical engineering team.", reportNote: "Short form · under a minute",
      formTitle: "Report details", formSub: "Fill in the required fields to start follow-up.",
      department: "Department / clinic", departmentPlaceholder: "Choose a department or clinic",
      equipment: "Device name", equipmentPlaceholder: "e.g. Mechanical ventilator",
      equipmentNumber: "Device number", optional: "Optional", equipmentNumberPlaceholder: "e.g. ICU-04",
      reporter: "Reporter name", reporterPlaceholder: "Name",
      extension: "Extension", extensionPlaceholder: "Phone extension",
      description: "Fault description", descriptionPlaceholder: "What happened? Mention the message or behavior shown on the device.",
      riskQuestion: "Has care stopped or is safety at risk?", replacementQuestion: "Is a replacement device available?",
      yes: "Yes", no: "No", questionMark: "?",
      priorityWaiting: "Priority: awaiting answers", priorityWaitingHint: "Answer both questions to see the priority and its explanation before sending.",
      priorityAuto: (label) => `Automatic priority: ${label}`,
      requiredCaption: "Required fields · enter only the device and contact details requested.", submit: "Send report",
      myReports: "My reports", myReportsSub: "Shared demo view on this device",
      noReportsTitle: "No reports yet", noReportsCopy: "Send your first report and it will appear here.",
      lastReplyFrom: (date) => `Latest reply from engineering · ${date}`, awaitingUpdate: "Awaiting an update from biomedical engineering",
      incomplete: "Complete the required fields and answers before sending the report.", emptyRequired: "Enter a value in every required field.",
      submitted: (id) => `Report sent successfully · Report number ${id}`,
      engHeading: "Biomedical engineering dashboard", engSub: "Set priorities, log updates, and track every device.", engNote: "Priority first · then oldest",
      metricsLabel: "Report indicators", openReports: "Open reports", unitReport: "reports",
      avgReceive: "Average time to receive", unitMinute: "min", avgRepair: "Average time to repair", unitHour: "h",
      queueTitle: "Report queue", queueSummary: (visible, total) => `${visible} of ${total} reports · sorted by priority, then time sent`,
      filterStatus: "Filter by status", allStatuses: "All statuses", filterDepartment: "Filter by department", allDepartments: "All departments",
      noMatchTitle: "No matching reports", noMatchCopy: "Change the filters to see other reports.",
      reporterMeta: (v) => `Reporter: ${v}`, extensionMeta: (v) => `Extension: ${v}`, deviceNumberMeta: (v) => `Device number: ${v}`, unspecified: "Not specified",
      originalAuto: "Original automatic classification", lastUpdate: (date) => `Latest logged update · ${date}`,
      statusHistory: "Status history:", historySeparator: " → ",
      overrideLabel: "Override priority manually", overrideAria: (id) => `Override priority of ${id}`, autoOption: (label) => `Automatic · ${label}`,
      statusLabel: "Update status", statusAria: (id) => `Update status of report ${id}`,
      replyLabel: "Add a reply or note", replyPlaceholder: "Reply or note for the team...", add: "Add",
      statusUpdated: (status) => `Status updated to "${status}".`,
      overrideSaved: "Priority override saved; the original automatic classification is kept.", overrideCleared: "Priority returned to the automatic classification.",
      replyAdded: "Note added to the report log."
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
    demoText
  };
  Jisr.t = t;
})();
