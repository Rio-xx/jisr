(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  const LEGACY_REPORTS_KEY = "jisr.reports.v1";
  const REPORTS_KEY = "jisr.reports.v2";
  const ASSETS_KEY = "jisr.assets.v1";
  const ALERTS_KEY = "jisr.alerts.v1";
  const WORKFLOWS_KEY = "jisr.workflows.v1";
  const DEPARTMENTS_KEY = "jisr.departments.v1";
  const ROLES_KEY = "jisr.roles.v1";
  const SAVED_VIEWS_KEY = "jisr.savedViews.v1";
  const READ_NOTIFS_KEY = "jisr.readNotifs.v1";
  const THEME_KEY = "jisr.theme";
  const SIDEBAR_KEY = "jisr.sidebar";
  const V1_DEMO_IDS = ["JSR-260401", "JSR-260402", "JSR-260403", "JSR-260404", "JSR-260405", "JSR-260406"];

  function hoursAgo(hours) {
    return new Date(Date.now() - hours * 3600000).toISOString();
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value, onError) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      if (typeof onError === "function") onError(error);
      console.error(error);
      return false;
    }
  }

  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch { return "light"; }
  }

  function setTheme(theme) {
    const val = theme === "dark" ? "dark" : "light";
    try { localStorage.setItem(THEME_KEY, val); } catch { /* ignore */ }
    return val;
  }

  function getSidebarCollapsed() {
    try { return localStorage.getItem(SIDEBAR_KEY) === "collapsed"; } catch { return false; }
  }

  function setSidebarCollapsed(collapsed) {
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? "collapsed" : "expanded"); } catch { /* ignore */ }
  }

  function getAssets() {
    const saved = readJSON(ASSETS_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const seeded = Jisr.registry.DEMO_ASSETS.map((item) => ({ ...item }));
    writeJSON(ASSETS_KEY, seeded);
    return seeded;
  }

  function saveAssets(assets, onError) {
    return writeJSON(ASSETS_KEY, assets, onError);
  }

  function getAlerts() {
    const saved = readJSON(ALERTS_KEY, null);
    if (Array.isArray(saved)) return saved;
    const seeded = Jisr.registry.DEMO_ALERTS.map((item) => ({
      ...item,
      serials: [...(item.serials || [])],
      lots: [...(item.lots || [])]
    }));
    writeJSON(ALERTS_KEY, seeded);
    return seeded;
  }

  function saveAlerts(alerts, onError) {
    return writeJSON(ALERTS_KEY, alerts, onError);
  }

  function getWorkflows() {
    const saved = readJSON(WORKFLOWS_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const seeded = Jisr.workflows.clone(Jisr.workflows.DEFAULT_WORKFLOWS);
    writeJSON(WORKFLOWS_KEY, seeded);
    return seeded;
  }

  function saveWorkflows(workflows, onError) {
    return writeJSON(WORKFLOWS_KEY, workflows, onError);
  }

  function getDepartments() {
    const saved = readJSON(DEPARTMENTS_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const seeded = [...Jisr.DEPARTMENTS];
    writeJSON(DEPARTMENTS_KEY, seeded);
    return seeded;
  }

  function saveDepartments(departments, onError) {
    return writeJSON(DEPARTMENTS_KEY, departments, onError);
  }

  function getRoles() {
    const saved = readJSON(ROLES_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const seeded = Jisr.workflows.clone(Jisr.workflows.DEFAULT_ROLES);
    writeJSON(ROLES_KEY, seeded);
    return seeded;
  }

  function saveRoles(roles, onError) {
    return writeJSON(ROLES_KEY, roles, onError);
  }

  function getSavedViews() {
    const saved = readJSON(SAVED_VIEWS_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    const seeded = Jisr.workflows.clone(Jisr.workflows.DEFAULT_SAVED_VIEWS);
    writeJSON(SAVED_VIEWS_KEY, seeded);
    return seeded;
  }

  function saveSavedViews(views, onError) {
    return writeJSON(SAVED_VIEWS_KEY, views, onError);
  }

  function getReadNotifs() {
    const saved = readJSON(READ_NOTIFS_KEY, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveReadNotifs(ids) {
    return writeJSON(READ_NOTIFS_KEY, ids);
  }

  function buildStatusEvents(createdAt, ageHours, targetStatus) {
    const STATUSES = Jisr.STATUSES;
    const idx = STATUSES.indexOf(targetStatus);
    const statusHistory = STATUSES.slice(0, (idx >= 0 ? idx : 0) + 1);
    return statusHistory.map((status, index) => ({
      status,
      at: index === 0
        ? createdAt
        : new Date(Date.parse(createdAt) + ageHours * 3600000 * 0.72 * (index / (statusHistory.length - 1))).toISOString()
    }));
  }

  // Eight demo reports covering acceptance test cases 1-8.
  function seedReports() {
    const examples = [
      {
        id: "JSR-261201",
        workflowId: "wf-healthcare-sfda",
        department: "العناية المركزة",
        assetId: "AST-ICU-01",
        equipment: "جهاز تنفس صناعي",
        equipmentNumber: "AST-ICU-01",
        category: "life_support",
        description: "توقف جهاز التنفس فجأة أثناء الاستخدام؛ تم تحويل المريض مباشرة إلى جهاز التنفس البديل.",
        reporter: "سارة العتيبي",
        extension: "2418",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. طارق الحربي",
        careStopped: "yes",
        replacement: "yes",
        harm: "no",
        wrongOutput: "no",
        hazard: "no",
        status: "جديد",
        age: 1.5,
        reply: ""
      },
      {
        id: "JSR-261202",
        workflowId: "wf-healthcare-sfda",
        department: "الطوارئ",
        assetId: "AST-ER-01",
        equipment: "مضخة حقن وريدي",
        equipmentNumber: "AST-ER-01",
        category: "therapeutic",
        description: "الجهاز يعمل لكنه يضخ معدل تدفق أعلى من الجرعة المبرمجة، تم إيقافه وتوفير بديل.",
        reporter: "ريم القحطاني",
        extension: "1104",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. طارق الحربي",
        careStopped: "no",
        replacement: "yes",
        harm: "no",
        wrongOutput: "yes",
        hazard: "no",
        status: "تم الاستلام",
        age: 5,
        reply: "تم سحب المضخة من الخدمة وجارٍ معايرة حساس التدفق."
      },
      {
        id: "JSR-261203",
        workflowId: "wf-healthcare-sfda",
        department: "المختبر",
        assetId: "AST-LAB-01",
        equipment: "محلل كيمياء حيوية",
        equipmentNumber: "AST-LAB-01",
        category: "lab",
        description: "يعمل الجهاز لكنه يُخرج نتائج بوتاسيوم غير صحيحة رغم اجتياز فحص الجودة اليومي.",
        reporter: "نورة السالم",
        extension: "1852",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. سلمان الغامدي",
        careStopped: "no",
        replacement: "no",
        harm: "no",
        wrongOutput: "yes",
        hazard: "no",
        status: "قيد الإصلاح",
        age: 11,
        reply: "تم تعليق تقارير الجهاز وبدأ فحص وحدة المعايرة."
      },
      {
        id: "JSR-261204",
        workflowId: "wf-healthcare-sfda",
        department: "عيادة الأسنان",
        assetId: "AST-DEN-01",
        equipment: "جهاز تنظيف أسنان بالموجات",
        equipmentNumber: "AST-DEN-01",
        category: "other",
        description: "توقف الجهاز بالكامل عن التشغيل ولا يتوفر بديل في العيادة.",
        reporter: "عبدالله الشمري",
        extension: "4120",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. طارق الحربي",
        careStopped: "yes",
        replacement: "no",
        harm: "no",
        wrongOutput: "no",
        hazard: "no",
        status: "جديد",
        age: 2.2,
        reply: ""
      },
      {
        id: "JSR-261205",
        workflowId: "wf-healthcare-sfda",
        department: "الأشعة",
        assetId: "AST-RAD-01",
        equipment: "جهاز أشعة متنقل",
        equipmentNumber: "AST-RAD-01",
        category: "monitoring_diagnostic",
        description: "تصدر رائحة احتراق كهربائي خفيفة من كابل الطاقة بينما لا يزال الجهاز يعمل.",
        reporter: "خالد الحربي",
        extension: "3361",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. سلمان الغامدي",
        careStopped: "no",
        replacement: "yes",
        harm: "no",
        wrongOutput: "no",
        hazard: "yes",
        status: "تم الاستلام",
        age: 7,
        reply: "تم فصل الجهاز عن الكهرباء بانتظار فحص وحدة التغذية."
      },
      {
        id: "JSR-261206",
        workflowId: "wf-healthcare-sfda",
        department: "عيادة الباطنية",
        assetId: "AST-MED-01",
        equipment: "جهاز مراقبة العلامات الحيوية",
        equipmentNumber: "AST-MED-01",
        category: "monitoring_diagnostic",
        description: "ومض متقطع في الشاشة بينما القراءات طبيعية ويتوفر جهاز بديل.",
        reporter: "لمياء الزهراني",
        extension: "3095",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. طارق الحربي",
        careStopped: "no",
        replacement: "yes",
        harm: "no",
        wrongOutput: "no",
        hazard: "no",
        status: "تم الإصلاح",
        age: 28,
        reply: ""
      },
      {
        id: "JSR-261207",
        workflowId: "wf-healthcare-sfda",
        department: "غسيل الكلى",
        assetId: "AST-DIA-01",
        equipment: "جهاز غسيل كلى",
        equipmentNumber: "AST-DIA-01",
        category: "therapeutic",
        description: "توقف مؤقت مع تنبيه موصلية؛ الفريق السريري غير متأكد إن كان المريض قد تأثر بهبوط عابر في الضغط.",
        reporter: "فهد العجمي",
        extension: "2940",
        assignedTeam: "مكتب اليقظة والتنظيم",
        assignedTo: "أ. أحمد السبيعي",
        careStopped: "no",
        replacement: "yes",
        harm: "unsure",
        wrongOutput: "no",
        hazard: "no",
        status: "تم الاستلام",
        age: 36,
        reply: "تم استلام البلاغ وتوثيق قراءات الجلسة بانتظار مراجعة ضابط الاتصال."
      },
      {
        id: "JSR-261208",
        workflowId: "wf-healthcare-sfda",
        department: "العمليات",
        assetId: "AST-OR-01",
        equipment: "جهاز تخدير",
        equipmentNumber: "AST-OR-01",
        category: "life_support",
        description: "تأخر بسيط في استجابة شاشة الإعدادات المساعدة دون توقف الرعاية، ولا يوجد جهاز بديل في الغرفة.",
        reporter: "مازن الدوسري",
        extension: "2720",
        assignedTeam: "فريق الهندسة الطبية",
        assignedTo: "م. طارق الحربي",
        careStopped: "no",
        replacement: "no",
        harm: "no",
        wrongOutput: "no",
        hazard: "no",
        status: "بانتظار قطع غيار",
        age: 16,
        reply: "تم تحديد القطعة المطلوبة وجارٍ انتظار وصولها."
      }
    ];

    return examples.map((item) => {
      const createdAt = hoursAgo(item.age);
      const statusEvents = buildStatusEvents(createdAt, item.age, item.status);
      const replies = item.reply ? [{ text: item.reply, at: hoursAgo(Math.max(0.2, item.age - 0.6)), author: item.assignedTo }] : [];
      const updatedAt = replies.length ? replies[replies.length - 1].at : statusEvents[statusEvents.length - 1].at;
      const classification = Jisr.priority.classify({
        category: item.category,
        careStopped: item.careStopped,
        replacement: item.replacement,
        harm: item.harm,
        wrongOutput: item.wrongOutput,
        hazard: item.hazard,
        hasOpenAlert: false,
        failedRequiredTest: false
      });
      return {
        id: item.id,
        workflowId: item.workflowId,
        department: item.department,
        assetId: item.assetId,
        equipment: item.equipment,
        equipmentNumber: item.equipmentNumber,
        category: item.category,
        description: item.description,
        reporter: item.reporter,
        extension: item.extension,
        assignedTeam: item.assignedTeam,
        assignedTo: item.assignedTo,
        attachments: [],
        customAnswers: {},
        careStopped: item.careStopped,
        replacement: item.replacement,
        harm: item.harm,
        wrongOutput: item.wrongOutput,
        hazard: item.hazard,
        failedRequiredTest: false,
        classification,
        overrides: { operational: null, safety: null, regulatoryReview: null },
        evidence: { ack: false, presentPersons: "", devicePreserved: "" },
        liaison: {
          decision: "pending",
          reason: "",
          awarenessAt: createdAt,
          reportedAt: "",
          ncmdrRef: "",
          decidedBy: "",
          decidedAt: ""
        },
        status: item.status,
        createdAt,
        updatedAt,
        statusEvents,
        replies
      };
    });
  }

  function migrateV1Report(oldReport) {
    const fixedDepartment =
      oldReport.id === "JSR-260406" &&
      oldReport.reporter === "لمياء الزهراني" &&
      oldReport.department === "قلب وأوعية دموية"
        ? "عيادة الباطنية"
        : oldReport.department;

    const careStopped = oldReport.risk === "yes" ? "yes" : "no";
    const replacement = oldReport.replacement === "yes" ? "yes" : "no";
    const createdAt = oldReport.createdAt || new Date().toISOString();
    const classification = Jisr.priority.classify({
      category: "other",
      careStopped,
      replacement,
      harm: "no",
      wrongOutput: "no",
      hazard: "no",
      hasOpenAlert: false,
      failedRequiredTest: false
    });

    const opOverride = oldReport.priorityOverride
      ? {
          value: oldReport.priorityOverride,
          by: "ترحيل تلقائي من الإصدار 1",
          at: createdAt,
          reason: "منقول من تعديل الأولوية اليدوي في الإصدار 1"
        }
      : null;

    const statusEvents = Array.isArray(oldReport.statusEvents) && oldReport.statusEvents.length
      ? oldReport.statusEvents
      : [{ status: oldReport.status || "جديد", at: createdAt }];
    const replies = Array.isArray(oldReport.replies) ? oldReport.replies : [];
    const updatedAt = replies.length ? replies[replies.length - 1].at : statusEvents[statusEvents.length - 1].at;

    return {
      id: oldReport.id,
      workflowId: "wf-healthcare-sfda",
      department: fixedDepartment,
      assetId: null,
      equipment: oldReport.equipment || "",
      equipmentNumber: oldReport.equipmentNumber || "",
      category: "other",
      description: oldReport.description || "",
      reporter: oldReport.reporter || "",
      extension: oldReport.extension || "",
      assignedTeam: "فريق الهندسة الطبية",
      assignedTo: "",
      attachments: [],
      customAnswers: {},
      careStopped,
      replacement,
      harm: "no",
      wrongOutput: "no",
      hazard: "no",
      failedRequiredTest: false,
      classification,
      overrides: { operational: opOverride, safety: null, regulatoryReview: null },
      evidence: { ack: false, presentPersons: "", devicePreserved: "" },
      liaison: {
        decision: "pending",
        reason: "",
        awarenessAt: createdAt,
        reportedAt: "",
        ncmdrRef: "",
        decidedBy: "",
        decidedAt: ""
      },
      status: oldReport.status || "جديد",
      createdAt,
      updatedAt,
      statusEvents,
      replies
    };
  }

  function normalizeV2Report(report) {
    const createdAt = report.createdAt || new Date().toISOString();
    const statusEvents = Array.isArray(report.statusEvents) && report.statusEvents.length
      ? report.statusEvents
      : [{ status: report.status || "جديد", at: createdAt }];
    const replies = Array.isArray(report.replies) ? report.replies : [];
    const latestEventAt = statusEvents[statusEvents.length - 1]?.at || createdAt;
    const latestReplyAt = replies.length ? replies[replies.length - 1]?.at : "";
    const computedUpdated = report.updatedAt || (latestReplyAt && latestReplyAt > latestEventAt ? latestReplyAt : latestEventAt);

    const normalized = {
      ...report,
      workflowId: report.workflowId || "wf-healthcare-sfda",
      assetId: report.assetId ?? null,
      category: report.category || "other",
      assignedTeam: report.assignedTeam || "فريق الهندسة الطبية",
      assignedTo: report.assignedTo || "",
      attachments: Array.isArray(report.attachments) ? report.attachments : [],
      customAnswers: report.customAnswers && typeof report.customAnswers === "object" ? report.customAnswers : {},
      careStopped: report.careStopped === "yes" ? "yes" : "no",
      replacement: report.replacement === "yes" ? "yes" : "no",
      harm: report.harm === "yes" || report.harm === "unsure" ? report.harm : "no",
      wrongOutput: report.wrongOutput === "yes" ? "yes" : "no",
      hazard: report.hazard === "yes" ? "yes" : "no",
      failedRequiredTest: Boolean(report.failedRequiredTest),
      overrides: {
        operational: report.overrides?.operational || null,
        safety: report.overrides?.safety || null,
        regulatoryReview: report.overrides?.regulatoryReview || null
      },
      evidence: {
        ack: Boolean(report.evidence?.ack),
        presentPersons: report.evidence?.presentPersons || "",
        devicePreserved: report.evidence?.devicePreserved || ""
      },
      liaison: {
        decision: report.liaison?.decision || "pending",
        reason: report.liaison?.reason || "",
        awarenessAt: report.liaison?.awarenessAt || createdAt,
        reportedAt: report.liaison?.reportedAt || "",
        ncmdrRef: report.liaison?.ncmdrRef || "",
        decidedBy: report.liaison?.decidedBy || "",
        decidedAt: report.liaison?.decidedAt || ""
      },
      updatedAt: computedUpdated,
      statusEvents,
      replies
    };
    normalized.classification = Jisr.priority.classify({
      category: normalized.category,
      careStopped: normalized.careStopped,
      replacement: normalized.replacement,
      harm: normalized.harm,
      wrongOutput: normalized.wrongOutput,
      hazard: normalized.hazard,
      hasOpenAlert: false,
      failedRequiredTest: normalized.failedRequiredTest
    });
    return normalized;
  }

  function saveReports(reports, onError) {
    return writeJSON(REPORTS_KEY, reports, onError);
  }

  function getReports() {
    try {
      const savedV2 = localStorage.getItem(REPORTS_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed)) return parsed.map(normalizeV2Report);
      }

      // Migrate v1 -> v2 on first load, leaving jisr.reports.v1 untouched as backup.
      const savedV1 = localStorage.getItem(LEGACY_REPORTS_KEY);
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1)) {
          const userReports = parsedV1.filter((report) => !V1_DEMO_IDS.includes(report.id)).map(migrateV1Report);
          const migrated = [...userReports, ...seedReports()];
          saveReports(migrated);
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

  // Restores demo data; jisr.reports.v1 is always left untouched as backup.
  function resetDemoData() {
    try {
      [ASSETS_KEY, ALERTS_KEY, WORKFLOWS_KEY, DEPARTMENTS_KEY, ROLES_KEY, SAVED_VIEWS_KEY, READ_NOTIFS_KEY].forEach((key) => {
        localStorage.removeItem(key);
      });
      return saveReports(seedReports());
    } catch (error) {
      console.error(error);
      return false;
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
    LEGACY_REPORTS_KEY,
    REPORTS_KEY,
    ASSETS_KEY,
    ALERTS_KEY,
    WORKFLOWS_KEY,
    DEPARTMENTS_KEY,
    ROLES_KEY,
    SAVED_VIEWS_KEY,
    READ_NOTIFS_KEY,
    THEME_KEY,
    getTheme,
    setTheme,
    getSidebarCollapsed,
    setSidebarCollapsed,
    getAssets,
    saveAssets,
    getAlerts,
    saveAlerts,
    getWorkflows,
    saveWorkflows,
    getDepartments,
    saveDepartments,
    getRoles,
    saveRoles,
    getSavedViews,
    saveSavedViews,
    getReadNotifs,
    saveReadNotifs,
    seedReports,
    migrateV1Report,
    getReports,
    saveReports,
    resetDemoData,
    makeReportId
  };
})();
