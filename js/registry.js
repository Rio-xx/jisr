(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});

  function normalizeText(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/-/g, "");
  }

  // 15 clearly fictional demo assets spanning all 10 departments and all 5 categories.
  const DEMO_ASSETS = [
    {
      assetId: "AST-ICU-01",
      nameAr: "جهاز تنفس صناعي",
      nameEn: "Mechanical Ventilator",
      category: "life_support",
      manufacturer: "Demo Medical Co.",
      model: "VentDemo 500",
      serial: "DMV-2025-0014",
      department: "العناية المركزة"
    },
    {
      assetId: "AST-ICU-02",
      nameAr: "مضخة تغذية معوية",
      nameEn: "Enteral Feeding Pump",
      category: "therapeutic",
      manufacturer: "Sample BioTech Corp.",
      model: "FeedSim 200",
      serial: "SBT-2024-0312",
      department: "العناية المركزة"
    },
    {
      assetId: "AST-ER-01",
      nameAr: "مضخة حقن وريدي",
      nameEn: "Infusion Pump",
      category: "therapeutic",
      manufacturer: "Example Devices Ltd.",
      model: "FlowEx 300",
      serial: "EXF-2025-0108",
      department: "الطوارئ"
    },
    {
      assetId: "AST-ER-02",
      nameAr: "جهاز صدمات قلبية",
      nameEn: "Defibrillator / Monitor",
      category: "life_support",
      manufacturer: "Demo Medical Co.",
      model: "PulseDemo X2",
      serial: "DMP-2025-0042",
      department: "الطوارئ"
    },
    {
      assetId: "AST-OR-01",
      nameAr: "جهاز تخدير",
      nameEn: "Anesthesia Workstation",
      category: "life_support",
      manufacturer: "Placeholder Med Systems",
      model: "AnesMock 700",
      serial: "PMS-2024-0087",
      department: "العمليات"
    },
    {
      assetId: "AST-OR-02",
      nameAr: "جهاز كي جراحي كهربائي",
      nameEn: "Electrosurgical Unit",
      category: "therapeutic",
      manufacturer: "Sample BioTech Corp.",
      model: "CauterySim 400",
      serial: "SBT-2025-0219",
      department: "العمليات"
    },
    {
      assetId: "AST-RAD-01",
      nameAr: "جهاز أشعة متنقل",
      nameEn: "Mobile X-Ray Unit",
      category: "monitoring_diagnostic",
      manufacturer: "Prototype Diagnostics Inc.",
      model: "RayProto M1",
      serial: "PDI-2024-0551",
      department: "الأشعة"
    },
    {
      assetId: "AST-RAD-02",
      nameAr: "جهاز موجات فوق صوتية",
      nameEn: "Ultrasound Imaging System",
      category: "monitoring_diagnostic",
      manufacturer: "Prototype Diagnostics Inc.",
      model: "SonoProto U5",
      serial: "PDI-2025-0623",
      department: "الأشعة"
    },
    {
      assetId: "AST-LAB-01",
      nameAr: "محلل كيمياء حيوية",
      nameEn: "Biochemistry Analyzer",
      category: "lab",
      manufacturer: "Prototype Diagnostics Inc.",
      model: "ChemProto 900",
      serial: "PDI-2025-0901",
      department: "المختبر"
    },
    {
      assetId: "AST-LAB-02",
      nameAr: "جهاز طرد مركزي مخبري",
      nameEn: "Laboratory Centrifuge",
      category: "lab",
      manufacturer: "Sample BioTech Corp.",
      model: "SpinSim 60",
      serial: "SBT-2024-0744",
      department: "المختبر"
    },
    {
      assetId: "AST-DIA-01",
      nameAr: "جهاز غسيل كلى",
      nameEn: "Hemodialysis Machine",
      category: "therapeutic",
      manufacturer: "Example Devices Ltd.",
      model: "DialEx 450",
      serial: "EXD-2025-0415",
      department: "غسيل الكلى"
    },
    {
      assetId: "AST-MED-01",
      nameAr: "جهاز مراقبة العلامات الحيوية",
      nameEn: "Vital Signs Monitor",
      category: "monitoring_diagnostic",
      manufacturer: "Demo Medical Co.",
      model: "VitalDemo V4",
      serial: "DMV-2024-1102",
      department: "عيادة الباطنية"
    },
    {
      assetId: "AST-PED-01",
      nameAr: "حاضنة أطفال حديثي الولادة",
      nameEn: "Neonatal Incubator",
      category: "life_support",
      manufacturer: "Placeholder Med Systems",
      model: "CareMock N3",
      serial: "PMS-2025-0309",
      department: "عيادة الأطفال"
    },
    {
      assetId: "AST-DEN-01",
      nameAr: "جهاز تنظيف أسنان بالموجات",
      nameEn: "Ultrasonic Dental Scaler",
      category: "other",
      manufacturer: "Sample BioTech Corp.",
      model: "DentSim 100",
      serial: "SBT-2023-0881",
      department: "عيادة الأسنان"
    },
    {
      assetId: "AST-OPH-01",
      nameAr: "مصباح شقي لفحص العيون",
      nameEn: "Ophthalmic Slit Lamp",
      category: "monitoring_diagnostic",
      manufacturer: "Placeholder Med Systems",
      model: "OpticMock S2",
      serial: "PMS-2024-0918",
      department: "عيادة العيون"
    }
  ];

  function getAssetById(assets, assetId) {
    if (!assetId || !Array.isArray(assets)) return null;
    return assets.find((asset) => asset.assetId === assetId) || null;
  }

  function assetDisplayName(asset, lang) {
    if (!asset) return "";
    return lang === "en" ? (asset.nameEn || asset.nameAr) : (asset.nameAr || asset.nameEn);
  }

  function filterAssets(assets, department, query) {
    const list = Array.isArray(assets) ? assets : [];
    const byDept = department ? list.filter((asset) => asset.department === department) : list;
    const normQuery = normalizeText(query);
    if (!normQuery) return byDept;
    return byDept.filter((asset) => {
      const haystack = normalizeText(
        `${asset.assetId} ${asset.nameAr} ${asset.nameEn} ${asset.manufacturer} ${asset.model} ${asset.serial}`
      );
      return haystack.includes(normQuery);
    });
  }

  // Two clearly fictional demo alerts: one matching a demo asset, one matching nothing.
  const DEMO_ALERTS = [
    {
      id: "ALT-DEMO-01",
      ref: "DEMO-SA-2026-001",
      issuedAt: "2026-11-28",
      manufacturer: "Example Devices Ltd.",
      model: "FlowEx 300",
      serials: ["EXF-2025-0108"],
      lots: ["LOT-DEMO-901"],
      actionRequired: "إيقاف الأجهزة المتأثرة وفحص معايرة حساس التدفق قبل إعادة التشغيل.",
      status: "open",
      response: null
    },
    {
      id: "ALT-DEMO-02",
      ref: "DEMO-SA-2026-002",
      issuedAt: "2026-11-30",
      manufacturer: "Fictional MedWorks Corp.",
      model: "HypoScan Z9",
      serials: [],
      lots: ["LOT-DEMO-404"],
      actionRequired: "التحقق من وجود الطراز في جميع الأقسام وإرسال رد المنشأة ولو كانت غير متأثرة.",
      status: "open",
      response: null
    }
  ];

  /**
   * Matches an alert against the asset registry.
   * - If the alert specifies serial numbers, matches assets whose normalized serial is listed (level: "serial").
   * - Otherwise, matches assets whose normalized manufacturer + model match (level: "model").
   */
  function matchAlertToAssets(alert, assets) {
    if (!alert || !Array.isArray(assets)) return [];
    const normSerials = (alert.serials || []).map(normalizeText).filter(Boolean);
    const normMfg = normalizeText(alert.manufacturer);
    const normModel = normalizeText(alert.model);
    const matches = [];

    assets.forEach((asset) => {
      if (normSerials.length > 0) {
        const assetSerial = normalizeText(asset.serial);
        if (assetSerial && normSerials.includes(assetSerial)) {
          matches.push({ asset, level: "serial" });
        }
        return;
      }
      if (normMfg && normModel && normalizeText(asset.manufacturer) === normMfg && normalizeText(asset.model) === normModel) {
        matches.push({ asset, level: "model" });
      }
    });

    return matches;
  }

  function getOpenAlertsForAsset(assetId, alerts, assets) {
    const asset = getAssetById(assets, assetId);
    if (!asset || !Array.isArray(alerts)) return [];
    return alerts.filter((alert) => alert.status === "open" && matchAlertToAssets(alert, [asset]).length > 0);
  }

  function hasOpenAlertForAsset(assetId, alerts, assets) {
    return getOpenAlertsForAsset(assetId, alerts, assets).length > 0;
  }

  Jisr.registry = {
    DEMO_ASSETS,
    DEMO_ALERTS,
    normalizeText,
    getAssetById,
    assetDisplayName,
    filterAssets,
    matchAlertToAssets,
    getOpenAlertsForAsset,
    hasOpenAlertForAsset
  };
})();
