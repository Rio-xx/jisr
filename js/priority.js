(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});

  const CATEGORIES = ["life_support", "therapeutic", "monitoring_diagnostic", "lab", "other"];
  const SAFETY_ORDER = { high: 0, medium: 1, low: 2 };
  const OPERATIONAL_ORDER = { critical: 0, medium: 1, low: 2 };

  /**
   * Pure three-axis classification function (no DOM, no storage).
   * @param {Object} input
   * @returns {{ operational: 'critical'|'medium'|'low', safety: 'high'|'medium'|'low', regulatoryReview: boolean, reasons: { operational: string[], safety: string[], regulatory: string[] } }}
   */
  function classify(input) {
    const data = input || {};
    const category = data.category || "other";
    const careStopped = data.careStopped === "yes" ? "yes" : "no";
    const replacement = data.replacement === "yes" ? "yes" : "no";
    const harm = data.harm === "yes" || data.harm === "unsure" ? data.harm : "no";
    const wrongOutput = data.wrongOutput === "yes" ? "yes" : "no";
    const hazard = data.hazard === "yes" ? "yes" : "no";
    const hasOpenAlert = Boolean(data.hasOpenAlert);
    const failedRequiredTest = Boolean(data.failedRequiredTest);

    // 1. Safety severity (high | medium | low)
    const highSafetyReasons = [];
    if (harm === "yes") highSafetyReasons.push("reasonSafetyHarmYes");
    if (wrongOutput === "yes") highSafetyReasons.push("reasonSafetyWrongOutput");
    if (hazard === "yes") highSafetyReasons.push("reasonSafetyHazard");
    if (category === "life_support" && careStopped === "yes") {
      highSafetyReasons.push("reasonSafetyLifeSupportStopped");
    }

    let safety = "low";
    let safetyReasons = [];
    if (highSafetyReasons.length > 0) {
      safety = "high";
      safetyReasons = highSafetyReasons;
    } else {
      const mediumSafetyReasons = [];
      if (harm === "unsure") mediumSafetyReasons.push("reasonSafetyHarmUnsure");
      if (category === "life_support") mediumSafetyReasons.push("reasonSafetyLifeSupport");
      if (mediumSafetyReasons.length > 0) {
        safety = "medium";
        safetyReasons = mediumSafetyReasons;
      } else {
        safety = "low";
        safetyReasons = ["reasonSafetyLow"];
      }
    }

    // 2. Operational priority (critical | medium | low)
    const criticalOpReasons = [];
    if (careStopped === "yes" && replacement === "no") {
      criticalOpReasons.push("reasonOpStoppedNoBackup");
    }
    if (category === "life_support" && replacement === "no") {
      criticalOpReasons.push("reasonOpLifeSupportNoBackup");
    }

    let operational = "low";
    let operationalReasons = [];
    if (criticalOpReasons.length > 0) {
      operational = "critical";
      operationalReasons = criticalOpReasons;
    } else if (careStopped === "yes" && replacement === "yes") {
      operational = "medium";
      operationalReasons = ["reasonOpStoppedWithBackup"];
    } else {
      operational = "low";
      operationalReasons = ["reasonOpLow"];
    }

    if (safety === "high" && operational === "low") {
      operational = "medium";
      operationalReasons = ["reasonOpUnsafeRemoveFromService"];
    }

    // 3. Regulatory review flag (boolean)
    const regulatoryReasons = [];
    if (safety === "high") regulatoryReasons.push("reasonRegHighSafety");
    if (harm === "unsure") regulatoryReasons.push("reasonRegHarmUnsure");
    if (hasOpenAlert) regulatoryReasons.push("reasonRegOpenAlert");
    if (failedRequiredTest) regulatoryReasons.push("reasonRegFailedTest");

    const regulatoryReview = regulatoryReasons.length > 0;

    return {
      operational,
      safety,
      regulatoryReview,
      reasons: {
        operational: operationalReasons,
        safety: safetyReasons,
        regulatory: regulatoryReasons
      }
    };
  }

  function effectiveClassification(report, hasOpenAlert) {
    const auto = classify({
      category: report.category,
      careStopped: report.careStopped,
      replacement: report.replacement,
      harm: report.harm,
      wrongOutput: report.wrongOutput,
      hazard: report.hazard,
      hasOpenAlert: Boolean(hasOpenAlert),
      failedRequiredTest: Boolean(report.failedRequiredTest)
    });
    const overrides = report.overrides || {};
    const operational = overrides.operational && overrides.operational.value ? overrides.operational.value : auto.operational;
    const safety = overrides.safety && overrides.safety.value ? overrides.safety.value : auto.safety;
    const regulatoryReview = overrides.regulatoryReview && typeof overrides.regulatoryReview.value === "boolean"
      ? overrides.regulatoryReview.value
      : auto.regulatoryReview;
    return { auto, operational, safety, regulatoryReview };
  }

  function compareEngineeringQueue(a, b, openAlertCheck) {
    const effA = effectiveClassification(a, openAlertCheck ? openAlertCheck(a) : false);
    const effB = effectiveClassification(b, openAlertCheck ? openAlertCheck(b) : false);
    return (
      (SAFETY_ORDER[effA.safety] - SAFETY_ORDER[effB.safety]) ||
      (OPERATIONAL_ORDER[effA.operational] - OPERATIONAL_ORDER[effB.operational]) ||
      (new Date(a.createdAt) - new Date(b.createdAt))
    );
  }

  Jisr.priority = {
    CATEGORIES,
    SAFETY_ORDER,
    OPERATIONAL_ORDER,
    classify,
    effectiveClassification,
    compareEngineeringQueue
  };
})();
