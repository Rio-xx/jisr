(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});

  const DEFAULT_ROLES = [
    {
      id: "clinician",
      nameAr: "ممارس صحي",
      nameEn: "Healthcare Practitioner",
      teamAr: "الأقسام السريرية",
      teamEn: "Clinical Departments",
      scopeAr: "رفع البلاغات ومتابعة حالتها والردود",
      scopeEn: "Submit reports and track resolution status",
      userNameAr: "سارة العتيبي",
      userNameEn: "Sarah Alotaibi",
      permissions: {
        overview: true,
        submitReport: true,
        myReports: true,
        allReports: false,
        assignedToMe: false,
        liaisonQueue: false,
        safetyAlerts: false,
        workflows: false,
        departments: false,
        analytics: false,
        notifications: true,
        admin: false,
        settings: true,
        canOverride: false,
        canUpdateStatus: false,
        canLiaisonDecide: false,
        canBulkAction: false
      }
    },
    {
      id: "engineering",
      nameAr: "الهندسة الطبية",
      nameEn: "Biomedical Engineering",
      teamAr: "فريق الهندسة الطبية",
      teamEn: "Biomedical Engineering Team",
      scopeAr: "الفرز والتشخيص وتحديث الحالة والتعديل الموثّق للأولوية",
      scopeEn: "Triage, diagnose, assign, update status, and audit overrides",
      userNameAr: "م. طارق الحربي",
      userNameEn: "Eng. Tariq Alharbi",
      permissions: {
        overview: true,
        submitReport: true,
        myReports: false,
        allReports: true,
        assignedToMe: true,
        liaisonQueue: false,
        safetyAlerts: false,
        workflows: false,
        departments: true,
        analytics: true,
        notifications: true,
        admin: false,
        settings: true,
        canOverride: true,
        canUpdateStatus: true,
        canLiaisonDecide: false,
        canBulkAction: true
      }
    },
    {
      id: "liaison",
      nameAr: "ضابط اتصال NCMDR",
      nameEn: "NCMDR Liaison Officer",
      teamAr: "مكتب اليقظة والتنظيم",
      teamEn: "Vigilance & Regulatory Office",
      scopeAr: "مراجعة البلاغات التنظيمية وإنذارات السلامة وتجهيز نص البلاغ",
      scopeEn: "Regulatory review, safety alerts, and report text preparation",
      userNameAr: "أ. أحمد السبيعي",
      userNameEn: "Ahmed Alsubaie",
      permissions: {
        overview: true,
        submitReport: false,
        myReports: false,
        allReports: true,
        assignedToMe: false,
        liaisonQueue: true,
        safetyAlerts: true,
        workflows: false,
        departments: false,
        analytics: true,
        notifications: true,
        admin: false,
        settings: true,
        canOverride: false,
        canUpdateStatus: false,
        canLiaisonDecide: true,
        canBulkAction: false
      }
    },
    {
      id: "admin",
      nameAr: "مدير المنصة",
      nameEn: "Platform Administrator",
      teamAr: "إدارة العمليات وسير العمل",
      teamEn: "Operations & Workflow Admin",
      scopeAr: "تهيئة مسارات العمل والأقسام والأدوار والقوالب القطاعية",
      scopeEn: "Configure workflows, departments, roles, and industry templates",
      userNameAr: "عبدالمجيد المسعر",
      userNameEn: "Abdulmajeed Almisar",
      permissions: {
        overview: true,
        submitReport: true,
        myReports: true,
        allReports: true,
        assignedToMe: true,
        liaisonQueue: true,
        safetyAlerts: true,
        workflows: true,
        departments: true,
        analytics: true,
        notifications: true,
        admin: true,
        settings: true,
        canOverride: true,
        canUpdateStatus: true,
        canLiaisonDecide: true,
        canBulkAction: true
      }
    }
  ];

  const DEFAULT_WORKFLOWS = [
    {
      id: "wf-healthcare-sfda",
      industry: "healthcare",
      active: true,
      lockedCoreSafety: true,
      nameAr: "بلاغات الأجهزة الطبية واليقظة (SFDA)",
      nameEn: "Medical Device Incidents & Vigilance (SFDA)",
      descriptionAr: "القالب الأساسي للرعاية الصحية: تصنيف ثلاثي المحاور، حفظ الأدلة، وربط الهندسة الطبية بضابط اتصال NCMDR وفق MDS-REQ 11 وMDS-REQ 3.",
      descriptionEn: "Initial healthcare template: three-axis triage, evidence preservation, and NCMDR liaison review aligned with MDS-REQ 11 & MDS-REQ 3.",
      reportTypes: [
        { code: "life_support", labelAr: "دعم حياة", labelEn: "Life support" },
        { code: "therapeutic", labelAr: "علاج", labelEn: "Therapeutic" },
        { code: "monitoring_diagnostic", labelAr: "مراقبة وتشخيص", labelEn: "Monitoring & diagnostic" },
        { code: "lab", labelAr: "مختبر", labelEn: "Laboratory" },
        { code: "other", labelAr: "أخرى", labelEn: "Other" }
      ],
      questions: [
        { id: "careStopped", labelAr: "هل توقفت الرعاية أو تعرضت السلامة للخطر؟", labelEn: "Has care stopped or is safety at risk?", options: ["yes", "no"], required: true, core: true },
        { id: "replacement", labelAr: "هل يتوفر جهاز بديل؟", labelEn: "Is a replacement device available?", options: ["yes", "no"], required: true, core: true },
        { id: "harm", labelAr: "هل تأذى مريض أو موظف؟", labelEn: "Was a patient or staff member harmed?", options: ["yes", "no", "unsure"], required: true, core: true },
        { id: "wrongOutput", labelAr: "هل يعمل الجهاز لكن يعطي نتائج أو جرعات غير صحيحة؟", labelEn: "Is the device running but giving wrong results or doses?", options: ["yes", "no"], required: true, core: true },
        { id: "hazard", labelAr: "هل يوجد خطر كهربائي أو حريق أو تلوث؟", labelEn: "Is there an electrical, fire, or contamination hazard?", options: ["yes", "no"], required: true, core: true }
      ],
      stages: {
        trigger: {
          titleAr: "بلاغ تعطل جهاز طبي",
          titleEn: "Medical device incident report",
          detailAr: "ينطلق عند إرسال الممارس بلاغاً مرتبطاً بسجل الأصول أو إدخال يدوي مع حارس بيانات المرضى.",
          detailEn: "Triggered when a practitioner submits a linked asset or manual report protected by the patient-data guard."
        },
        conditions: {
          titleAr: "تقييم ثلاثي المحاور + إنذارات",
          titleEn: "Three-axis triage + open alerts",
          detailAr: "احتساب خطورة السلامة والأولوية التشغيلية ومؤشر المراجعة التنظيمية والتحقق من إنذارات السلامة المفتوحة.",
          detailEn: "Evaluates Safety severity, Operational priority, Regulatory review flag, and open safety alerts."
        },
        assignment: {
          titleAr: "توجيه للهندسة الطبية",
          titleEn: "Route to Biomedical Engineering",
          detailAr: "توجيه تلقائي لفريق الهندسة الطبية مع فرز حسب خطورة السلامة ثم الأولوية التشغيلية ثم الأقدم.",
          detailEn: "Routes to Biomedical Engineering sorted by safety severity, operational priority, then oldest."
        },
        action: {
          titleAr: "الفحص والإصلاح وحفظ الأدلة",
          titleEn: "Inspect, repair & preserve evidence",
          detailAr: "تتبع الحالات، تسجيل فشل الاختبار المطلوب، التعديلات الموثّقة للأولوية، وسجل الردود.",
          detailEn: "Tracks status transitions, required-test failures, audited manual overrides, and team replies."
        },
        approval: {
          titleAr: "قرار ضابط اتصال NCMDR",
          titleEn: "NCMDR Liaison review gate",
          detailAr: "للبلاغات المؤشّرة فقط: توثيق قرار الإبلاغ أو عدمه مع سبب إلزامي وتجهيز النص ثنائي اللغة.",
          detailEn: "For flagged cases: mandatory-rationale decision and bilingual report text preparation."
        },
        completion: {
          titleAr: "إغلاق موثّق وسجل تدقيق",
          titleEn: "Audited closure & record retention",
          detailAr: "وصول الحالة إلى «تم الإصلاح» مع حفظ كامل للسجل الزمني والقرارات.",
          detailEn: "Resolved status reached with complete chronological audit trail preserved."
        }
      },
      assignmentRule: {
        defaultTeamAr: "فريق الهندسة الطبية",
        defaultTeamEn: "Biomedical Engineering Team",
        escalationTeamAr: "مكتب ضابط اتصال NCMDR",
        escalationTeamEn: "NCMDR Liaison Office"
      },
      priorityRuleSummaryAr: "قواعد السلامة الثلاثية (عالية/متوسطة/منخفضة) + رفع التشغيل إلى متوسط عند ارتفاع السلامة",
      priorityRuleSummaryEn: "Three-axis safety rules (high/medium/low) + operational lift to medium on high safety",
      statusTransitions: ["جديد", "تم الاستلام", "قيد الإصلاح", "بانتظار قطع غيار", "تم الإصلاح"],
      approvalStages: ["مراجعة الهندسة الطبية", "قرار ضابط اتصال NCMDR"],
      notificationsAr: "تنبيه فوري للهندسة عند الخطورة العالية وإشعار لضابط الاتصال عند تفعيل مؤشر المراجعة",
      notificationsEn: "Immediate alert to Engineering on high safety and Liaison notification on regulatory flag",
      slaHours: { critical: 4, highSafety: 2, medium: 24, low: 72 }
    },
    {
      id: "wf-itsm",
      industry: "it_service",
      active: false,
      lockedCoreSafety: false,
      nameAr: "إدارة خدمات تقنية المعلومات (ITSM)",
      nameEn: "IT Service Management (ITSM)",
      descriptionAr: "قالب جاهز لبلاغات الأعطال التقنية والشبكات والأنظمة المؤسسية مع تصعيد تلقائي لحوادث الأمن السيبراني.",
      descriptionEn: "Configurable template for enterprise IT outages, network incidents, and security escalations.",
      reportTypes: [
        { code: "life_support", labelAr: "نظام حيوي حرج", labelEn: "Mission-critical system" },
        { code: "therapeutic", labelAr: "تطبيق أعمال أساسي", labelEn: "Core business application" },
        { code: "monitoring_diagnostic", labelAr: "شبكة وبنية تحتية", labelEn: "Network & infrastructure" },
        { code: "lab", labelAr: "منصة بيانات وتقارير", labelEn: "Data & analytics platform" },
        { code: "other", labelAr: "أجهزة مكتبية وطرفيات", labelEn: "Workstations & peripherals" }
      ],
      questions: [
        { id: "careStopped", labelAr: "هل توقفت الخدمة أو تعطل العمل؟", labelEn: "Is the service down or work blocked?", options: ["yes", "no"], required: true, core: true },
        { id: "replacement", labelAr: "هل يوجد بديل مؤقت (Workaround)؟", labelEn: "Is a workaround available?", options: ["yes", "no"], required: true, core: true },
        { id: "harm", labelAr: "هل يوجد أثر على بيانات حساسة أو مستفيدين؟", labelEn: "Are sensitive data or users impacted?", options: ["yes", "no", "unsure"], required: true, core: true },
        { id: "wrongOutput", labelAr: "هل يعمل النظام لكن يعطي مخرجات غير صحيحة؟", labelEn: "Is the system running with corrupted outputs?", options: ["yes", "no"], required: true, core: true },
        { id: "hazard", labelAr: "هل يوجد اشتباه اختراق أو خطر أمني؟", labelEn: "Is there a suspected security breach or hazard?", options: ["yes", "no"], required: true, core: true }
      ],
      stages: {
        trigger: { titleAr: "تذكرة حادث تقني", titleEn: "IT incident submitted", detailAr: "بلاغ من الموظف أو نظام المراقبة.", detailEn: "Submitted by staff or operations team." },
        conditions: { titleAr: "تقييم الأثر والأمن", titleEn: "Impact & security triage", detailAr: "تحديد الأولوية وضرورة تصعيد الأمن السيبراني.", detailEn: "Determines severity and cybersecurity escalation." },
        assignment: { titleAr: "توزيع على فرق الدعم", titleEn: "Assign to Tier-1 / Tier-2", detailAr: "توجيه حسب نوع النظام والقسم.", detailEn: "Routes by system type and department." },
        action: { titleAr: "المعالجة والاختبار", titleEn: "Remediate & verify", detailAr: "تنفيذ الإصلاح وتوثيق السبب الجذري.", detailEn: "Applies fix and documents root cause." },
        approval: { titleAr: "اعتماد مدير التغيير/الأمن", titleEn: "Change / SecOps sign-off", detailAr: "مراجعة التغييرات الحرجة قبل الإغلاق.", detailEn: "Reviews critical fixes before closure." },
        completion: { titleAr: "إغلاق وقياس SLA", titleEn: "Closed with SLA audit", detailAr: "حساب زمن الاستجابة والحل.", detailEn: "Logs response and resolution metrics." }
      },
      assignmentRule: {
        defaultTeamAr: "فريق عمليات تقنية المعلومات",
        defaultTeamEn: "IT Operations Desk",
        escalationTeamAr: "فريق الأمن السيبراني",
        escalationTeamEn: "Cybersecurity Escalation Team"
      },
      priorityRuleSummaryAr: "تصعيد تلقائي للأنظمة الحرجة وحوادث الأمن السيبراني",
      priorityRuleSummaryEn: "Auto-escalation for mission-critical outages and security hazards",
      statusTransitions: ["جديد", "تم الاستلام", "قيد الإصلاح", "بانتظار قطع غيار", "تم الإصلاح"],
      approvalStages: ["تحقق فريق الدعم", "اعتماد الأمن السيبراني"],
      notificationsAr: "تنبيه فريق المناوبة عند تجاوز SLA الحرج",
      notificationsEn: "On-call notification on critical SLA threshold",
      slaHours: { critical: 2, highSafety: 1, medium: 12, low: 48 }
    },
    {
      id: "wf-facilities",
      industry: "facilities",
      active: false,
      lockedCoreSafety: false,
      nameAr: "إدارة المرافق والصيانة التشغيلية",
      nameEn: "Facility & Maintenance Operations",
      descriptionAr: "قالب لطلبات صيانة المباني، التكييف، الكهرباء، والسلامة المهنية في المنشآت والمؤسسات.",
      descriptionEn: "Template for building maintenance, HVAC, electrical systems, and occupational safety.",
      reportTypes: [
        { code: "life_support", labelAr: "أنظمة طوارئ وسلامة", labelEn: "Life-safety & fire systems" },
        { code: "therapeutic", labelAr: "تكييف وتبريد ومياه", labelEn: "HVAC & utilities" },
        { code: "monitoring_diagnostic", labelAr: "أنظمة تحكم ومراقبة", labelEn: "BMS & monitoring" },
        { code: "lab", labelAr: "معدات متخصصة", labelEn: "Specialized equipment" },
        { code: "other", labelAr: "مرافق عامة", labelEn: "General facilities" }
      ],
      questions: [
        { id: "careStopped", labelAr: "هل توقف التشغيل في الموقع؟", labelEn: "Are site operations interrupted?", options: ["yes", "no"], required: true, core: true },
        { id: "replacement", labelAr: "هل يتوفر موقع أو مصدر بديل؟", labelEn: "Is a backup source or space available?", options: ["yes", "no"], required: true, core: true },
        { id: "harm", labelAr: "هل تعرض أحد لإصابة؟", labelEn: "Was anyone injured?", options: ["yes", "no", "unsure"], required: true, core: true },
        { id: "wrongOutput", labelAr: "هل النظام يعمل بقراءات غير مستقرة؟", labelEn: "Is the system operating out of spec?", options: ["yes", "no"], required: true, core: true },
        { id: "hazard", labelAr: "هل يوجد خطر كهربائي أو تسرب أو حريق؟", labelEn: "Is there an electrical, leak, or fire hazard?", options: ["yes", "no"], required: true, core: true }
      ],
      stages: {
        trigger: { titleAr: "بلاغ مرافق أو سلامة", titleEn: "Facility or safety report", detailAr: "تسجيل موقع العطل ونوع المرفق.", detailEn: "Captures location and system category." },
        conditions: { titleAr: "فرز السلامة والأولوية", titleEn: "Safety & priority triage", detailAr: "تمييز أخطار السلامة المهنية.", detailEn: "Flags occupational safety risks." },
        assignment: { titleAr: "إسناد لفريق الصيانة", titleEn: "Dispatch maintenance crew", detailAr: "تعيين الفني أو المقاول المختص.", detailEn: "Assigns technician or contractor." },
        action: { titleAr: "الصيانة الميدانية", titleEn: "Field remediation", detailAr: "تحديث الحالة وطلب قطع الغيار.", detailEn: "Updates status and spare parts." },
        approval: { titleAr: "تفتيش السلامة المهنية", titleEn: "HSE inspection sign-off", detailAr: "اعتماد السلامة للمخاطر العالية.", detailEn: "HSE sign-off for high hazards." },
        completion: { titleAr: "تسليم الموقع وإغلاق", titleEn: "Handover & closure", detailAr: "توثيق الإنجاز وتقييم الأداء.", detailEn: "Logs completion and turnaround." }
      },
      assignmentRule: {
        defaultTeamAr: "إدارة المرافق والصيانة",
        defaultTeamEn: "Facilities Engineering",
        escalationTeamAr: "إدارة السلامة المهنية (HSE)",
        escalationTeamEn: "Health & Safety (HSE)"
      },
      priorityRuleSummaryAr: "أولوية قصوى لمخاطر الكهرباء والحريق وتوقف المرافق الحرجة",
      priorityRuleSummaryEn: "Top priority for electrical/fire hazards and critical utility outages",
      statusTransitions: ["جديد", "تم الاستلام", "قيد الإصلاح", "بانتظار قطع غيار", "تم الإصلاح"],
      approvalStages: ["مشرف الصيانة", "ضابط السلامة المهنية"],
      notificationsAr: "إشعار فوري لفريق السلامة عند وجود خطر ميداني",
      notificationsEn: "Immediate HSE notification when field hazard is flagged",
      slaHours: { critical: 4, highSafety: 2, medium: 24, low: 96 }
    }
  ];

  const DEFAULT_SAVED_VIEWS = [
    { id: "sv-all", builtin: true, nameAr: "الكل", nameEn: "All", filters: {} },
    { id: "sv-high-safety", builtin: true, nameAr: "سلامة عالية مفتوحة", nameEn: "Open High Safety", filters: { safety: "high", onlyOpen: true } },
    { id: "sv-critical-op", builtin: true, nameAr: "أولوية تشغيلية حرجة", nameEn: "Critical Operational", filters: { operational: "critical" } },
    { id: "sv-reg-pending", builtin: true, nameAr: "بانتظار ضابط الاتصال", nameEn: "Awaiting Liaison", filters: { regulatory: "pending" } }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getRoleConfig(roles, roleId) {
    const list = Array.isArray(roles) && roles.length ? roles : DEFAULT_ROLES;
    return list.find((r) => r.id === roleId) || list[0];
  }

  Jisr.workflows = {
    DEFAULT_ROLES,
    DEFAULT_WORKFLOWS,
    DEFAULT_SAVED_VIEWS,
    clone,
    getRoleConfig
  };
})();
