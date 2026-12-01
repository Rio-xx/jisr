(() => {
  "use strict";

  const STORAGE_KEY = "jisr.reports.v1";
  const STATUSES = ["جديد", "تم الاستلام", "قيد الإصلاح", "بانتظار قطع غيار", "تم الإصلاح"];
  const DEPARTMENTS = ["الطوارئ", "العناية المركزة", "العمليات", "الأشعة", "المختبر", "غسيل الكلى", "عيادة الباطنية", "عيادة الأطفال", "عيادة الأسنان", "عيادة العيون"];
  const PRIORITY_ORDER = { critical: 0, medium: 1, low: 2 };
  const LANG_KEY = "jisr.lang";
  const STATUS_EN = { "جديد": "New", "تم الاستلام": "Received", "قيد الإصلاح": "In repair", "بانتظار قطع غيار": "Awaiting parts", "تم الإصلاح": "Repaired" };
  const DEPARTMENT_EN = { "الطوارئ": "Emergency", "العناية المركزة": "Intensive Care", "العمليات": "Operating Rooms", "الأشعة": "Radiology", "المختبر": "Laboratory", "غسيل الكلى": "Dialysis", "عيادة الباطنية": "Internal Medicine Clinic", "عيادة الأطفال": "Pediatrics Clinic", "عيادة الأسنان": "Dental Clinic", "عيادة العيون": "Ophthalmology Clinic" };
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
  let lang = loadLanguage();
  function loadLanguage() {
    try { return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar"; } catch { return "ar"; }
  }
  function t(key, ...args) {
    const value = I18N[lang][key];
    return typeof value === "function" ? value(...args) : value;
  }
  // Stored values stay in Arabic so existing data keeps working; these only translate what is shown.
  const statusLabel = (status) => (lang === "en" && STATUS_EN[status]) || status;
  const departmentLabel = (department) => (lang === "en" && DEPARTMENT_EN[department]) || department;
  const demoText = (value) => (lang === "en" && DEMO_EN[value]) || value;
  const $ = (selector, root = document) => root.querySelector(selector);
  const app = $("#app-main");
  let activeRole = "clinician";
  let currentFilters = { status: "", department: "" };

  const now = Date.now();
  const hoursAgo = (hours) => new Date(now - hours * 3600000).toISOString();
  function seedReports() {
    const examples = [
      { id: "JSR-260401", department: "العناية المركزة", equipment: "جهاز تنفس صناعي", equipmentNumber: "ICU-VENT-04", description: "إنذار متكرر لانخفاض ضغط الدائرة رغم تبديل الأنبوب وإعادة تشغيل الجهاز.", reporter: "سارة العتيبي", extension: "2418", risk: "yes", replacement: "no", status: "جديد", age: 1.2, reply: "", priorityOverride: null },
      { id: "JSR-260402", department: "الأشعة", equipment: "جهاز أشعة متنقل", equipmentNumber: "RAD-MOB-12", description: "تعذر تحريك ذراع الجهاز، ويظهر رمز خطأ عند بدء الفحص.", reporter: "خالد الحربي", extension: "3361", risk: "yes", replacement: "yes", status: "تم الاستلام", age: 4.5, reply: "تم استلام البلاغ، والفني في طريقه إلى القسم.", priorityOverride: null },
      { id: "JSR-260403", department: "المختبر", equipment: "محلل كيمياء حيوية", equipmentNumber: "", description: "تظهر قراءة غير مستقرة لمسبار الحرارة بعد المعايرة.", reporter: "نورة السالم", extension: "1852", risk: "no", replacement: "yes", status: "قيد الإصلاح", age: 8, reply: "جارٍ فحص وحدة التحكم الحراري.", priorityOverride: null },
      { id: "JSR-260404", department: "الطوارئ", equipment: "مضخة حقن", equipmentNumber: "ER-INF-08", description: "تعطل زر بدء الضخ أثناء الفحص الدوري.", reporter: "ريم القحطاني", extension: "1104", risk: "yes", replacement: "no", status: "بانتظار قطع غيار", age: 13, reply: "تم تحديد الخلل في لوحة التحكم. ننتظر وصول القطعة البديلة.", priorityOverride: null },
      { id: "JSR-260405", department: "العمليات", equipment: "جهاز تخدير", equipmentNumber: "OR-AN-03", description: "تمت صيانة حساس التدفق واختباره بنجاح.", reporter: "مازن الدوسري", extension: "2720", risk: "no", replacement: "yes", status: "تم الإصلاح", age: 27, reply: "اكتمل الإصلاح واجتاز الجهاز اختبار السلامة.", priorityOverride: null },
      { id: "JSR-260406", department: "عيادة الباطنية", equipment: "جهاز تخطيط قلب", equipmentNumber: "CV-ECG-06", description: "الطباعة تتوقف في منتصف التقرير بعد تبديل الورق.", reporter: "لمياء الزهراني", extension: "3095", risk: "no", replacement: "no", status: "جديد", age: 2.7, reply: "", priorityOverride: "medium" }
    ];
    return examples.map((item) => {
      const createdAt = hoursAgo(item.age);
      const statusHistory = STATUSES.slice(0, STATUSES.indexOf(item.status) + 1);
      const statusEvents = statusHistory.map((status, index) => ({
        status,
        at: index === 0
          ? createdAt
          : new Date(Date.parse(createdAt) + item.age * 3600000 * .72 * (index / (statusHistory.length - 1))).toISOString()
      }));
      return { ...item, createdAt, statusEvents, replies: item.reply ? [{ text: item.reply, at: hoursAgo(Math.max(.1, item.age - .6)) }] : [] };
    });
  }

  function getReports() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const migrated = parsed.map((report) =>
            report.id === "JSR-260406" &&
            report.reporter === "لمياء الزهراني" &&
            report.department === "قلب وأوعية دموية"
              ? { ...report, department: "عيادة الباطنية" }
              : report
          );
          if (migrated.some((report, index) => report !== parsed[index])) saveReports(migrated);
          return migrated;
        }
      }
      const seeded = seedReports();
      saveReports(seeded);
      return seeded;
    } catch (error) {
      console.error(t("readFailed"), error);
      return seedReports();
    }
  }
  function saveReports(reports) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      return true;
    } catch (error) {
      toast(t("saveFailed"), "error");
      console.error(error);
      return false;
    }
  }
  let reports = getReports();

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function classify(risk, replacement) {
    if (risk === "yes" && replacement === "no") return { key: "critical", reason: t("reasonCritical") };
    if (risk === "yes" && replacement === "yes") return { key: "medium", reason: t("reasonMedium") };
    if (risk === "no") return { key: "low", reason: t("reasonLow") };
    return { key: "low", reason: t("reasonPending") };
  }
  function priorityOf(report) { return report.priorityOverride || classify(report.risk, report.replacement).key; }
  function statusClass(status) {
    if (status === "تم الإصلاح") return "done";
    if (status === "بانتظار قطع غيار") return "waiting";
    return "";
  }
  function badge(priority) { return `<span class="severity-badge ${priority}">${t("priority")[priority]}</span>`; }
  function formatDate(iso, includeTime = true) {
    if (!iso) return "—";
    const date = new Date(iso);
    return new Intl.DateTimeFormat(t("locale"), includeTime ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "long", year: "numeric" }).format(date);
  }
  function relativeTime(iso) {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 60) return t("minutesAgo", minutes);
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t("hoursAgo", hours);
    return t("daysAgo", Math.floor(hours / 24));
  }
  function toast(message, type = "") {
    const region = $("#toast-region");
    if (!region) return;
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    region.append(node);
    window.setTimeout(() => node.remove(), 3600);
  }
  function commit() { saveReports(reports); render(); }
  function icon(name) {
    const paths = {
      plus: '<path d="M12 5v14M5 12h14"/>',
      shield: '<path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
      wrench: '<path d="M14.5 6.5a5 5 0 0 0-6.2 6.2l-5.1 5.1a2 2 0 0 0 2.8 2.8l5.1-5.1a5 5 0 0 0 6.2-6.2l-3 3-3-3 3.2-2.8Z"/>',
      inbox: '<path d="M4 4h16v16H4z"/><path d="M4 13h4l2 3h4l2-3h4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.inbox}</svg>`;
  }
  function render() {
    app.classList.remove("page-enter");
    app.innerHTML = activeRole === "clinician" ? renderClinician() : renderEngineering();
    void app.offsetWidth;
    app.classList.add("page-enter");
    if (activeRole === "clinician") bindForm();
    else bindEngineering();
  }
  function renderClinician() {
    const latest = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `<section class="page-head">
      <div><h1>${t("reportHeading")}</h1><p class="subhead">${t("reportSub")}</p></div>
      <div class="head-note">${icon("shield")}<span>${t("reportNote")}</span></div>
    </section>
    <section class="clinician-layout">
      <form class="panel report-form" id="report-form" novalidate>
        <div class="section-title"><div><h2>${t("formTitle")}</h2><p>${t("formSub")}</p></div></div>
        <div class="form-grid">
          <div class="field"><label for="department">${t("department")} <span class="required">*</span></label><select id="department" name="department" required><option value="" selected disabled>${t("departmentPlaceholder")}</option>${DEPARTMENTS.map((department) => `<option value="${escapeHTML(department)}">${escapeHTML(departmentLabel(department))}</option>`).join("")}</select></div>
          <div class="field"><label for="equipment">${t("equipment")} <span class="required">*</span></label><input id="equipment" name="equipment" required placeholder="${t("equipmentPlaceholder")}" /></div>
          <div class="field"><label for="equipment-number">${t("equipmentNumber")} <span class="optional-hint">${t("optional")}</span></label><input id="equipment-number" name="equipmentNumber" placeholder="${t("equipmentNumberPlaceholder")}" /></div>
          <div class="field"><label for="reporter">${t("reporter")} <span class="required">*</span></label><input id="reporter" name="reporter" required autocomplete="name" placeholder="${t("reporterPlaceholder")}" /></div>
          <div class="field"><label for="extension">${t("extension")} <span class="required">*</span></label><input id="extension" name="extension" required inputmode="tel" placeholder="${t("extensionPlaceholder")}" /></div>
          <div class="field field-wide"><label for="description">${t("description")} <span class="required">*</span></label><textarea id="description" name="description" required maxlength="500" placeholder="${t("descriptionPlaceholder")}"></textarea></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("riskQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="risk" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="risk" value="no" required /><span>${t("no")}</span></label></div></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("replacementQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="replacement" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="replacement" value="no" required /><span>${t("no")}</span></label></div></div>
        </div>
        <div class="severity-preview" id="severity-preview" aria-live="polite">${icon("shield")}<div class="severity-copy"><strong>${t("priorityWaiting")}</strong><p>${t("priorityWaitingHint")}</p></div></div>
        <div class="form-actions"><p class="form-caption"><span class="required">*</span> ${t("requiredCaption")}</p><button class="button-primary" type="submit">${t("submit")} ${icon("plus")}</button></div>
      </form>
      <section class="panel list-panel" aria-labelledby="my-reports-title">
        <div class="list-heading"><div><h2 id="my-reports-title">${t("myReports")}</h2><p>${t("myReportsSub")}</p></div><span class="count-pill">${latest.length}</span></div>
        <div class="reports-list">${latest.length ? latest.map(renderClinicianCard).join("") : emptyState(t("noReportsTitle"), t("noReportsCopy"))}
        </div>
      </section>
    </section>`;
  }
  function renderClinicianCard(report) {
    const latestReply = report.replies?.at(-1);
    return `<article class="report-card">
      <div class="report-topline"><span class="report-id">${escapeHTML(report.id)}</span>${badge(priorityOf(report))}</div>
      <h3 class="report-title">${escapeHTML(demoText(report.equipment))}</h3>
      <div class="report-meta"><span>${escapeHTML(departmentLabel(report.department))}</span><i class="meta-dot"></i><span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span><i class="meta-dot"></i><span>${relativeTime(report.createdAt)}</span></div>
      ${latestReply ? `<div class="reply-preview"><strong>${t("lastReplyFrom", formatDate(latestReply.at))}</strong><p>${escapeHTML(demoText(latestReply.text))}</p></div>` : `<div class="report-meta"><span>${t("awaitingUpdate")}</span></div>`}
    </article>`;
  }
  function emptyState(title, copy) {
    return `<div class="empty-state"><span class="empty-symbol">${icon("inbox")}</span><strong>${title}</strong><p>${copy}</p></div>`;
  }
  function updateSeverityPreview() {
    const risk = $('input[name="risk"]:checked', app)?.value;
    const replacement = $('input[name="replacement"]:checked', app)?.value;
    const preview = $("#severity-preview", app);
    if (!preview) return;
    const result = classify(risk, replacement);
    const waiting = !risk || !replacement;
    preview.className = `severity-preview ${waiting ? "" : `severity-${result.key}`}`;
    preview.innerHTML = `${icon(result.key === "critical" ? "wrench" : "shield")}<div class="severity-copy"><strong>${waiting ? t("priorityWaiting") : t("priorityAuto", t("priority")[result.key])}</strong><p>${result.reason}</p></div>`;
  }
  function bindForm() {
    const form = $("#report-form", app);
    form.addEventListener("change", updateSeverityPreview);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) {
        const firstInvalid = form.querySelector(":invalid");
        firstInvalid?.focus();
        toast(t("incomplete"), "error");
        return;
      }
      const emptyRequired = [...form.querySelectorAll('input[required]:not([type="radio"]), textarea[required]')]
        .find((field) => !field.value.trim());
      if (emptyRequired) {
        emptyRequired.focus();
        toast(t("emptyRequired"), "error");
        return;
      }
      const data = new FormData(form);
      const createdAt = new Date().toISOString();
      const report = {
        id: makeReportId(), department: data.get("department").trim(), equipment: data.get("equipment").trim(),
        equipmentNumber: data.get("equipmentNumber").trim(), description: data.get("description").trim(),
        reporter: data.get("reporter").trim(), extension: data.get("extension").trim(),
        risk: data.get("risk"), replacement: data.get("replacement"), status: "جديد",
        createdAt, statusEvents: [{ status: "جديد", at: createdAt }], replies: [], priorityOverride: null
      };
      reports.unshift(report);
      if (!saveReports(reports)) { reports.shift(); return; }
      render();
      toast(t("submitted", report.id));
      app.focus();
    });
  }
  function makeReportId() {
    const date = new Date();
    const stamp = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
    let id;
    do { id = `JSR-${stamp}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`; } while (reports.some((report) => report.id === id));
    return id;
  }
  function renderEngineering() {
    const sorted = [...reports].sort((a, b) => PRIORITY_ORDER[priorityOf(a)] - PRIORITY_ORDER[priorityOf(b)] || new Date(a.createdAt) - new Date(b.createdAt));
    const openCount = reports.filter((report) => report.status !== "تم الإصلاح").length;
    const receiveTimes = reports.map((report) => {
      const firstChange = report.statusEvents?.find((event) => event.status !== "جديد");
      return firstChange ? (new Date(firstChange.at) - new Date(report.createdAt)) / 60000 : null;
    }).filter((n) => n !== null && n >= 0);
    const repairTimes = reports.filter((report) => report.status === "تم الإصلاح").map((report) => {
      const event = [...(report.statusEvents || [])].reverse().find((item) => item.status === "تم الإصلاح");
      return event ? (new Date(event.at) - new Date(report.createdAt)) / 3600000 : null;
    }).filter((n) => n !== null && n >= 0);
    const avgReceive = receiveTimes.length ? `${(receiveTimes.reduce((a, b) => a + b, 0) / receiveTimes.length).toFixed(0)}` : "—";
    const avgRepair = repairTimes.length ? `${(repairTimes.reduce((a, b) => a + b, 0) / repairTimes.length).toFixed(1)}` : "—";
    const departments = [...new Set(reports.map((report) => report.department))].sort((a, b) => departmentLabel(a).localeCompare(departmentLabel(b), lang));
    const visible = sorted.filter((report) => (!currentFilters.status || report.status === currentFilters.status) && (!currentFilters.department || report.department === currentFilters.department));
    return `<section class="page-head engineering-head"><div><h1>${t("engHeading")}</h1><p class="subhead">${t("engSub")}</p></div><div class="head-note">${icon("wrench")}<span>${t("engNote")}</span></div></section>
      <section class="engineering-layout">
        <div class="metric-grid" aria-label="${t("metricsLabel")}">
          <article class="metric-card critical-metric"><span class="metric-label">${t("openReports")}</span><strong class="metric-value">${openCount}<small>${t("unitReport")}</small></strong></article>
          <article class="metric-card"><span class="metric-label">${t("avgReceive")}</span><strong class="metric-value">${avgReceive}<small>${t("unitMinute")}</small></strong></article>
          <article class="metric-card"><span class="metric-label">${t("avgRepair")}</span><strong class="metric-value">${avgRepair}<small>${t("unitHour")}</small></strong></article>
        </div>
        <section class="panel workspace-panel" aria-labelledby="queue-title">
          <div class="workspace-toolbar"><div><h2 id="queue-title">${t("queueTitle")}</h2><p>${t("queueSummary", visible.length, reports.length)}</p></div>
            <div class="filters"><label class="sr-only" for="status-filter">${t("filterStatus")}</label><select id="status-filter" class="filter-select"><option value="">${t("allStatuses")}</option>${STATUSES.map((status) => `<option value="${escapeHTML(status)}" ${currentFilters.status === status ? "selected" : ""}>${escapeHTML(statusLabel(status))}</option>`).join("")}</select>
              <label class="sr-only" for="department-filter">${t("filterDepartment")}</label><select id="department-filter" class="filter-select"><option value="">${t("allDepartments")}</option>${departments.map((department) => `<option value="${escapeHTML(department)}" ${currentFilters.department === department ? "selected" : ""}>${escapeHTML(departmentLabel(department))}</option>`).join("")}</select>
            </div>
          </div>
          <div class="engineering-list">${visible.length ? visible.map(renderEngineeringCard).join("") : emptyState(t("noMatchTitle"), t("noMatchCopy"))}</div>
        </section>
      </section>`;
  }
  function renderEngineeringCard(report) {
    const automatic = classify(report.risk, report.replacement);
    const statusHistory = (report.statusEvents || []).map((event) => `${escapeHTML(statusLabel(event.status))} · ${formatDate(event.at)}`).join(t("historySeparator"));
    const replies = report.replies || [];
    return `<article class="engineering-card" data-report-id="${escapeHTML(report.id)}">
      <div class="engineering-card-main">
        <div class="report-topline"><span class="report-id">${escapeHTML(report.id)}</span>${badge(priorityOf(report))}<span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span></div>
        <div class="engineering-card-title-row"><h3>${escapeHTML(demoText(report.equipment))}</h3><span class="meta-dot"></span><span class="report-meta">${escapeHTML(departmentLabel(report.department))}</span></div>
        <p class="engineering-description">${escapeHTML(demoText(report.description))}</p>
        <div class="engineering-meta"><span>${t("reporterMeta", escapeHTML(demoText(report.reporter)))}</span><span>${t("extensionMeta", escapeHTML(report.extension))}</span><span>${t("deviceNumberMeta", escapeHTML(report.equipmentNumber || t("unspecified")))}</span><span>${formatDate(report.createdAt)} · ${relativeTime(report.createdAt)}</span></div>
        <div class="auto-severity" style="margin-top:10px">${t("originalAuto")} ${badge(automatic.key)} <span>— ${escapeHTML(automatic.reason)}</span></div>
        ${replies.length ? `<div class="reply-preview"><strong>${t("lastUpdate", formatDate(replies.at(-1).at))}</strong><p>${escapeHTML(demoText(replies.at(-1).text))}</p></div>` : ""}
        <div class="history-note"><strong>${t("statusHistory")}</strong> ${statusHistory}</div>
      </div>
      <div class="engineering-side">
        <div><label class="control-label" for="severity-${escapeHTML(report.id)}">${t("overrideLabel")}</label><div class="severity-control"><select class="severity-select" id="severity-${escapeHTML(report.id)}" data-action="severity" aria-label="${t("overrideAria", escapeHTML(report.id))}"><option value="auto" ${!report.priorityOverride ? "selected" : ""}>${t("autoOption", t("priority")[automatic.key])}</option><option value="critical" ${report.priorityOverride === "critical" ? "selected" : ""}>${t("priority").critical}</option><option value="medium" ${report.priorityOverride === "medium" ? "selected" : ""}>${t("priority").medium}</option><option value="low" ${report.priorityOverride === "low" ? "selected" : ""}>${t("priority").low}</option></select></div></div>
        <div><label class="control-label" for="status-${escapeHTML(report.id)}">${t("statusLabel")}</label><select class="severity-select status-select" id="status-${escapeHTML(report.id)}" data-action="status" aria-label="${t("statusAria", escapeHTML(report.id))}">${STATUSES.map((status) => `<option value="${escapeHTML(status)}" ${report.status === status ? "selected" : ""}>${escapeHTML(statusLabel(status))}</option>`).join("")}</select></div>
        <form class="reply-row" data-action="reply"><label class="sr-only" for="reply-${escapeHTML(report.id)}">${t("replyLabel")}</label><input id="reply-${escapeHTML(report.id)}" class="reply-input" name="reply" maxlength="300" placeholder="${t("replyPlaceholder")}" required /><button type="submit" class="button-secondary">${t("add")}</button></form>
      </div>
    </article>`;
  }
  function bindEngineering() {
    $("#status-filter", app).addEventListener("change", (event) => { currentFilters.status = event.target.value; render(); });
    $("#department-filter", app).addEventListener("change", (event) => { currentFilters.department = event.target.value; render(); });
    app.onchange = handleEngineeringChange;
    app.onsubmit = handleEngineeringSubmit;
  }
  function findReportFrom(node) {
    const card = node.closest("[data-report-id]");
    return card ? reports.find((report) => report.id === card.dataset.reportId) : null;
  }
  function handleEngineeringChange(event) {
    const control = event.target;
    const report = findReportFrom(control);
    if (!report) return;
    if (control.dataset.action === "status") {
      if (control.value === report.status) return;
      report.status = control.value;
      report.statusEvents ||= [];
      report.statusEvents.push({ status: report.status, at: new Date().toISOString() });
      commit();
      toast(t("statusUpdated", statusLabel(report.status)));
      return;
    }
    if (control.dataset.action !== "severity") return;
    report.priorityOverride = control.value === "auto" ? null : control.value;
    commit();
    toast(report.priorityOverride ? t("overrideSaved") : t("overrideCleared"));
  }
  function handleEngineeringSubmit(event) {
    const form = event.target.closest('form[data-action="reply"]');
    if (!form) return;
    event.preventDefault();
    const report = findReportFrom(form);
    const input = form.elements.reply;
    const text = input.value.trim();
    if (!text || !report) { input.focus(); return; }
    report.replies ||= [];
    report.replies.push({ text, at: new Date().toISOString() });
    commit();
    toast(t("replyAdded"));
  }
  document.querySelectorAll(".role-button").forEach((button) => button.addEventListener("click", () => {
    activeRole = button.dataset.role;
    document.querySelectorAll(".role-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
    app.focus();
  }));
  function applyLanguage() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");
    $('meta[name="description"]')?.setAttribute("content", t("metaDescription"));
    document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nLabel)); });
    const toggle = $("#lang-toggle");
    toggle.lang = lang === "ar" ? "en" : "ar";
    $("#today-label").textContent = new Intl.DateTimeFormat(t("locale"), { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  }
  $("#lang-toggle").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem(LANG_KEY, lang); } catch { /* the choice just won't persist */ }
    applyLanguage();
    render();
  });
  applyLanguage();
  render();
})();