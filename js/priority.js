(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});

  const PRIORITY_ORDER = { critical: 0, medium: 1, low: 2 };

  function classifyLegacy(risk, replacement) {
    if (risk === "yes" && replacement === "no") return { key: "critical", reasonKey: "reasonCritical" };
    if (risk === "yes" && replacement === "yes") return { key: "medium", reasonKey: "reasonMedium" };
    if (risk === "no") return { key: "low", reasonKey: "reasonLow" };
    return { key: "low", reasonKey: "reasonPending" };
  }

  function priorityOf(report) {
    return report.priorityOverride || classifyLegacy(report.risk, report.replacement).key;
  }

  Jisr.priority = {
    PRIORITY_ORDER,
    classifyLegacy,
    priorityOf
  };
})();
