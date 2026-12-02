(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  const STORAGE_KEY = "jisr.reports.v1";

  function hoursAgo(hours) {
    return new Date(Date.now() - hours * 3600000).toISOString();
  }

  function seedReports() {
    const STATUSES = Jisr.STATUSES;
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
          : new Date(Date.parse(createdAt) + item.age * 3600000 * 0.72 * (index / (statusHistory.length - 1))).toISOString()
      }));
      return { ...item, createdAt, statusEvents, replies: item.reply ? [{ text: item.reply, at: hoursAgo(Math.max(0.1, item.age - 0.6)) }] : [] };
    });
  }

  function saveReports(reports, onError) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      return true;
    } catch (error) {
      if (typeof onError === "function") onError(error);
      console.error(error);
      return false;
    }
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
      console.error(Jisr.t("readFailed"), error);
      return seedReports();
    }
  }

  function makeReportId(reports) {
    const date = new Date();
    const stamp = `${String(date.getFullYear()).slice(-2)}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
    let id;
    do { id = `JSR-${stamp}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`; } while (reports.some((report) => report.id === id));
    return id;
  }

  Jisr.store = {
    STORAGE_KEY,
    seedReports,
    getReports,
    saveReports,
    makeReportId
  };
})();
