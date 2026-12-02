(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  const LEGACY_REPORTS_KEY = "jisr.reports.v1";
  const REPORTS_KEY = "jisr.reports.v2";
  const ASSETS_KEY = "jisr.assets.v1";
  const ALERTS_KEY = "jisr.alerts.v1";
  const V1_DEMO_IDS = ["JSR-260401", "JSR-260402", "JSR-260403", "JSR-260404", "JSR-260405", "JSR-260406"];

  function getAssets() {
    try {
      const saved = localStorage.getItem(ASSETS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
      const seeded = Jisr.registry.DEMO_ASSETS.map((item) => ({ ...item }));
      localStorage.setItem(ASSETS_KEY, JSON.stringify(seeded));
      return seeded;
    } catch (error) {
      console.error(Jisr.t("readFailed"), error);
      return Jisr.registry.DEMO_ASSETS.map((item) => ({ ...item }));
    }
  }

  function saveAlerts(alerts, onError) {
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
      return true;
    } catch (error) {
      if (typeof onError === "function") onError(error);
      console.error(error);
      return false;
    }
  }

  function getAlerts() {
    try {
      const saved = localStorage.getItem(ALERTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      const seeded = Jisr.registry.DEMO_ALERTS.map((item) => ({
        ...item,
        serials: [...(item.serials || [])],
        lots: [...(item.lots || [])]
      }));
      localStorage.setItem(ALERTS_KEY, JSON.stringify(seeded));
      return seeded;
    } catch (error) {
      console.error(Jisr.t("readFailed"), error);
      return Jisr.registry.DEMO_ALERTS.map((item) => ({ ...item }));
    }
  }

  function hoursAgo(hours) {
    return new Date(Date.now() - hours * 3600000).toISOString();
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
        department: "العناية المركزة",
        assetId: "AST-ICU-01",
        equipment: "جهاز تنفس صناعي",
        equipmentNumber: "AST-ICU-01",
        category: "life_support",
        description: "توقف جهاز التنفس فجأة أثناء الاستخدام؛ تم تحويل المريض مباشرة إلى جهاز التنفس البديل.",
        reporter: "سارة العتيبي",
        extension: "2418",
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
        department: "الطوارئ",
        assetId: "AST-ER-01",
        equipment: "مضخة حقن وريدي",
        equipmentNumber: "AST-ER-01",
        category: "therapeutic",
        description: "الجهاز يعمل لكنه يضخ معدل تدفق أعلى من الجرعة المبرمجة، تم إيقافه وتوفير بديل.",
        reporter: "ريم القحطاني",
        extension: "1104",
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
        department: "المختبر",
        assetId: "AST-LAB-01",
        equipment: "محلل كيمياء حيوية",
        equipmentNumber: "AST-LAB-01",
        category: "lab",
        description: "يعمل الجهاز لكنه يُخرج نتائج بوتاسيوم غير صحيحة رغم اجتياز فحص الجودة اليومي.",
        reporter: "نورة السالم",
        extension: "1852",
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
        department: "عيادة الأسنان",
        assetId: "AST-DEN-01",
        equipment: "جهاز تنظيف أسنان بالموجات",
        equipmentNumber: "AST-DEN-01",
        category: "other",
        description: "توقف الجهاز بالكامل عن التشغيل ولا يتوفر بديل في العيادة.",
        reporter: "عبدالله الشمري",
        extension: "4120",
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
        department: "الأشعة",
        assetId: "AST-RAD-01",
        equipment: "جهاز أشعة متنقل",
        equipmentNumber: "AST-RAD-01",
        category: "monitoring_diagnostic",
        description: "تصدر رائحة احتراق كهربائي خفيفة من كابل الطاقة بينما لا يزال الجهاز يعمل.",
        reporter: "خالد الحربي",
        extension: "3361",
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
        department: "عيادة الباطنية",
        assetId: "AST-MED-01",
        equipment: "جهاز مراقبة العلامات الحيوية",
        equipmentNumber: "AST-MED-01",
        category: "monitoring_diagnostic",
        description: "ومض متقطع في الشاشة بينما القراءات طبيعية ويتوفر جهاز بديل.",
        reporter: "لمياء الزهراني",
        extension: "3095",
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
        department: "غسيل الكلى",
        assetId: "AST-DIA-01",
        equipment: "جهاز غسيل كلى",
        equipmentNumber: "AST-DIA-01",
        category: "therapeutic",
        description: "توقف مؤقت مع تنبيه موصلية؛ الفريق السريري غير متأكد إن كان المريض قد تأثر بهبوط عابر في الضغط.",
        reporter: "فهد العجمي",
        extension: "2940",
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
        department: "العمليات",
        assetId: "AST-OR-01",
        equipment: "جهاز تخدير",
        equipmentNumber: "AST-OR-01",
        category: "life_support",
        description: "تأخر بسيط في استجابة شاشة الإعدادات المساعدة دون توقف الرعاية، ولا يوجد جهاز بديل في الغرفة.",
        reporter: "مازن الدوسري",
        extension: "2720",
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
        department: item.department,
        assetId: item.assetId,
        equipment: item.equipment,
        equipmentNumber: item.equipmentNumber,
        category: item.category,
        description: item.description,
        reporter: item.reporter,
        extension: item.extension,
        careStopped: item.careStopped,
        replacement: item.replacement,
        harm: item.harm,
        wrongOutput: item.wrongOutput,
        hazard: item.hazard,
        failedRequiredTest: false,
        classification,
        overrides: {
          operational: null,
          safety: null,
          regulatoryReview: null
        },
        evidence: {
          ack: false,
          presentPersons: "",
          devicePreserved: ""
        },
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
        statusEvents,
        replies: item.reply ? [{ text: item.reply, at: hoursAgo(Math.max(0.2, item.age - 0.6)) }] : []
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

    return {
      id: oldReport.id,
      department: fixedDepartment,
      assetId: null,
      equipment: oldReport.equipment || "",
      equipmentNumber: oldReport.equipmentNumber || "",
      category: "other",
      description: oldReport.description || "",
      reporter: oldReport.reporter || "",
      extension: oldReport.extension || "",
      careStopped,
      replacement,
      harm: "no",
      wrongOutput: "no",
      hazard: "no",
      failedRequiredTest: false,
      classification,
      overrides: {
        operational: opOverride,
        safety: null,
        regulatoryReview: null
      },
      evidence: {
        ack: false,
        presentPersons: "",
        devicePreserved: ""
      },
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
      statusEvents: Array.isArray(oldReport.statusEvents) && oldReport.statusEvents.length
        ? oldReport.statusEvents
        : [{ status: oldReport.status || "جديد", at: createdAt }],
      replies: Array.isArray(oldReport.replies) ? oldReport.replies : []
    };
  }

  function normalizeV2Report(report) {
    const createdAt = report.createdAt || new Date().toISOString();
    const normalized = {
      ...report,
      assetId: report.assetId ?? null,
      category: report.category || "other",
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
      statusEvents: Array.isArray(report.statusEvents) ? report.statusEvents : [{ status: report.status || "جديد", at: createdAt }],
      replies: Array.isArray(report.replies) ? report.replies : []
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
    try {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
      return true;
    } catch (error) {
      if (typeof onError === "function") onError(error);
      console.error(error);
      return false;
    }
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
          // v1 demo reports are replaced by the v2 demo set so the new demo cases are visible;
          // reports users wrote themselves are migrated and kept.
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

  // Restores the demo reports, assets and alerts; jisr.reports.v1 is left untouched.
  function resetDemoData() {
    try {
      localStorage.removeItem(ASSETS_KEY);
      localStorage.removeItem(ALERTS_KEY);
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
    getAssets,
    getAlerts,
    saveAlerts,
    seedReports,
    migrateV1Report,
    getReports,
    saveReports,
    resetDemoData,
    makeReportId
  };
})();
