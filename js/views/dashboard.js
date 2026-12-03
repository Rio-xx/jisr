(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function computeMetrics(state) {
    const reports = state.reports;
    const openReports = reports.filter((r) => r.status !== "تم الإصلاح");
    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));

    const openHighSafety = openReports.filter((r) => Jisr.priority.effectiveClassification(r, hasOpenAlert(r)).safety === "high").length;
    const awaitingLiaison = reports.filter((r) => Jisr.priority.effectiveClassification(r, hasOpenAlert(r)).regulatoryReview && (!r.liaison || r.liaison.decision === "pending")).length;
    const decidedLiaison = reports.filter((r) => r.liaison && (r.liaison.decision === "report" || r.liaison.decision === "no_report")).length;
    const unansweredAlerts = state.alerts.filter((a) => a.status === "open").length;

    const receiveTimes = reports.map((r) => {
      const firstChange = r.statusEvents?.find((ev) => ev.status !== "جديد");
      return firstChange ? (new Date(firstChange.at) - new Date(r.createdAt)) / 60000 : null;
    }).filter((n) => n !== null && n >= 0);

    const repairTimes = reports.filter((r) => r.status === "تم الإصلاح").map((r) => {
      const ev = [...(r.statusEvents || [])].reverse().find((i) => i.status === "تم الإصلاح");
      return ev ? (new Date(ev.at) - new Date(r.createdAt)) / 3600000 : null;
    }).filter((n) => n !== null && n >= 0);

    const avgReceive = receiveTimes.length ? (receiveTimes.reduce((a, b) => a + b, 0) / receiveTimes.length).toFixed(0) : "—";
    const avgRepair = repairTimes.length ? (repairTimes.reduce((a, b) => a + b, 0) / repairTimes.length).toFixed(1) : "—";

    const activeWf = state.workflows.find((w) => w.active) || state.workflows[0];
    const sla = activeWf?.slaHours || { critical: 4, highSafety: 2, medium: 24, low: 72 };
    let withinSla = 0;
    reports.forEach((r) => {
      const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
      const limitH = eff.safety === "high" ? sla.highSafety : eff.operational === "critical" ? sla.critical : eff.operational === "medium" ? sla.medium : sla.low;
      const endMs = r.status === "تم الإصلاح" ? new Date(r.updatedAt || r.createdAt).getTime() : Date.now();
      const elapsedH = (endMs - new Date(r.createdAt).getTime()) / 3600000;
      if (elapsedH <= limitH) withinSla += 1;
    });
    const slaRate = reports.length ? Math.round((withinSla / reports.length) * 100) : 100;

    return {
      total: reports.length,
      openCount: openReports.length,
      openHighSafety,
      awaitingLiaison,
      decidedLiaison,
      unansweredAlerts,
      avgReceive,
      avgRepair,
      slaRate
    };
  }

  function renderStatusBars(reports) {
    const total = Math.max(1, reports.length);
    return `<div class="bar-list">
      ${Jisr.STATUSES.map((st) => {
        const count = reports.filter((r) => r.status === st).length;
        const pct = Math.round((count / total) * 100);
        const cls = st === "تم الإصلاح" ? "is-success" : st === "بانتظار قطع غيار" ? "is-warn" : "";
        return `<div class="bar-row">
          <div class="bar-row-head"><span>${Jisr.ui.escapeHTML(Jisr.i18n.statusLabel(st))}</span><span class="mono">${count} (${pct}%)</span></div>
          <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
        </div>`;
      }).join("")}
    </div>`;
  }

  function renderDeptBars(reports) {
    const counts = {};
    reports.forEach((r) => { counts[r.department] = (counts[r.department] || 0) + 1; });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxVal = Math.max(1, entries[0]?.[1] || 1);
    return `<div class="bar-list">
      ${entries.map(([dept, count]) => `<div class="bar-row">
        <div class="bar-row-head"><span>${Jisr.ui.escapeHTML(Jisr.i18n.departmentLabel(dept))}</span><span class="mono">${count}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((count / maxVal) * 100)}%"></div></div>
      </div>`).join("")}
    </div>`;
  }

  function renderTimeline(state) {
    const { escapeHTML, formatDate, reportDeviceTitle } = Jisr.ui;
    const events = [];
    state.reports.forEach((r) => {
      (r.statusEvents || []).forEach((ev) => {
        events.push({
          at: ev.at,
          reportId: r.id,
          text: `${reportDeviceTitle(r, state.assets)} — ${Jisr.i18n.statusLabel(ev.status)}`
        });
      });
      (r.replies || []).forEach((rep) => {
        events.push({
          at: rep.at,
          reportId: r.id,
          text: `${reportDeviceTitle(r, state.assets)}: ${Jisr.i18n.demoText(rep.text)}`
        });
      });
    });
    const recent = events.sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 6);
    return `<ul class="timeline-list">
      ${recent.map((e) => `<li class="timeline-item">
        <button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${escapeHTML(e.reportId)}">${escapeHTML(e.text)}</button>
        <span class="timeline-time"><span class="mono">${escapeHTML(e.reportId)}</span> · ${formatDate(e.at)}</span>
      </li>`).join("")}
    </ul>`;
  }

  function renderDashboard(state) {
    const t = Jisr.t;
    const lang = Jisr.i18n.getLang();
    const ui = Jisr.ui;
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const metrics = computeMetrics(state);
    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));
    const userName = lang === "en" ? role.userNameEn : role.userNameAr;

    if (state.activeRole === "clinician") {
      const latest = [...state.reports].sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
      const awaiting = latest.filter((r) => r.status === "جديد").length;
      return `
        <div class="page-header">
          <div>
            <h1>${ui.escapeHTML(t("dashWelcome", userName))}</h1>
            <p>${t("dashClinicianSub")}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-teal" data-nav-page="new-report">${ui.icon("plus")}<span>${t("navNewReport")}</span></button>
            <button type="button" class="btn btn-secondary" data-nav-page="my-reports">${t("navMyReports")}</button>
          </div>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card is-teal"><span class="kpi-label">${t("openReports")}</span><div class="kpi-value">${metrics.openCount}<small>${t("unitReport")}</small></div></div>
          <div class="kpi-card is-warn"><span class="kpi-label">${t("pendingReports")}</span><div class="kpi-value">${awaiting}<small>${t("unitReport")}</small></div></div>
          <div class="kpi-card is-danger"><span class="kpi-label">${t("metricOpenHighSafety")}</span><div class="kpi-value">${metrics.openHighSafety}<small>${t("unitReport")}</small></div></div>
          <div class="kpi-card"><span class="kpi-label">${t("avgReceive")}</span><div class="kpi-value">${metrics.avgReceive}<small>${t("unitMinute")}</small></div></div>
        </div>
        <div class="dash-grid">
          <section class="surface">
            <div class="surface-head">
              <div><h2>${t("navMyReports")}</h2><p>${t("recentActivitySub")}</p></div>
              <button type="button" class="btn btn-ghost btn-sm" data-nav-page="my-reports">${t("viewAll")}</button>
            </div>
            <div class="table-scroll">
              <table class="data-table">
                <thead><tr><th>${t("colId")}</th><th>${t("colTitle")}</th><th>${t("colPriority")}</th><th>${t("colStatus")}</th><th>${t("colUpdated")}</th></tr></thead>
                <tbody>
                  ${latest.slice(0, 6).map((r) => {
                    const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
                    return `<tr>
                      <td class="mono">${ui.escapeHTML(r.id)}</td>
                      <td><button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(r.id)}">${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</button><span class="cell-sub">${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))}</span></td>
                      <td><div class="badge-row">${ui.safetyBadge(eff.safety, true)}${ui.opBadge(eff.operational, true)}</div></td>
                      <td>${ui.statusBadge(r.status)}</td>
                      <td class="muted">${ui.relativeTime(r.updatedAt || r.createdAt)}</td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </section>
          <div class="stack">
            <div class="notice-banner is-info">${ui.icon("shield")}<span>${t("disclaimerLine")}</span></div>
            <section class="surface">
              <div class="surface-head"><h3>${t("recentActivityTitle")}</h3></div>
              <div class="surface-pad">${renderTimeline(state)}</div>
            </section>
          </div>
        </div>
      `;
    }

    if (state.activeRole === "liaison") {
      const flaggedPending = state.reports
        .filter((r) => Jisr.priority.effectiveClassification(r, hasOpenAlert(r)).regulatoryReview && (!r.liaison || r.liaison.decision === "pending"))
        .sort((a, b) => Jisr.priority.compareEngineeringQueue(a, b, hasOpenAlert));
      const openAlerts = state.alerts.filter((a) => a.status === "open");

      return `
        <div class="page-header">
          <div>
            <h1>${ui.escapeHTML(t("dashWelcome", userName))}</h1>
            <p>${t("dashLiaisonSub")}</p>
          </div>
          <div class="page-actions">
            <button type="button" class="btn btn-primary" data-nav-page="liaison-queue">${ui.icon("shield")}<span>${t("navLiaisonQueue")}</span></button>
            <button type="button" class="btn btn-secondary" data-nav-page="safety-alerts">${ui.icon("alert")}<span>${t("navSafetyAlerts")}</span></button>
          </div>
        </div>
        <div class="notice-banner is-warn" style="margin-bottom:16px">${ui.icon("clock")}<span>${t("mdsReq11Note")}</span></div>
        <div class="kpi-grid">
          <div class="kpi-card is-reg"><span class="kpi-label">${t("metricAwaitingLiaison")}</span><div class="kpi-value">${metrics.awaitingLiaison}<small>${t("unitReport")}</small></div></div>
          <div class="kpi-card is-teal"><span class="kpi-label">${t("liaisonTabDecided", metrics.decidedLiaison)}</span><div class="kpi-value">${metrics.decidedLiaison}<small>${t("unitReport")}</small></div></div>
          <div class="kpi-card is-warn"><span class="kpi-label">${t("metricUnansweredAlerts")}</span><div class="kpi-value">${metrics.unansweredAlerts}<small>${t("unitAlert")}</small></div></div>
          <div class="kpi-card is-danger"><span class="kpi-label">${t("metricOpenHighSafety")}</span><div class="kpi-value">${metrics.openHighSafety}<small>${t("unitReport")}</small></div></div>
        </div>
        <div class="dash-grid">
          <section class="surface">
            <div class="surface-head">
              <div><h2>${t("navLiaisonQueue")}</h2><p>${t("liaisonSub")}</p></div>
              <button type="button" class="btn btn-ghost btn-sm" data-nav-page="liaison-queue">${t("viewAll")}</button>
            </div>
            <div class="table-scroll">
              <table class="data-table">
                <thead><tr><th>${t("colId")}</th><th>${t("colTitle")}</th><th>${t("colPriority")}</th><th>${t("liaisonAwarenessLabel")}</th><th></th></tr></thead>
                <tbody>
                  ${flaggedPending.length ? flaggedPending.slice(0, 6).map((r) => {
                    const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
                    const elapsed = ui.daysElapsedSince(r.liaison?.awarenessAt || r.createdAt);
                    return `<tr>
                      <td class="mono">${ui.escapeHTML(r.id)}</td>
                      <td><button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(r.id)}">${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</button><span class="cell-sub">${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))}</span></td>
                      <td><div class="badge-row">${ui.safetyBadge(eff.safety, true)}${ui.opBadge(eff.operational, true)}</div></td>
                      <td><span class="badge badge-warn badge-nodot">${t("daysSinceAwareness", elapsed)}</span></td>
                      <td><button type="button" class="btn btn-secondary btn-sm" data-action="open-draft-modal" data-report-id="${ui.escapeHTML(r.id)}">${t("liaisonPrepareBtn")}</button></td>
                    </tr>`;
                  }).join("") : `<tr><td colspan="5"><div class="empty-state"><strong>${t("noReportsTitle")}</strong></div></td></tr>`}
                </tbody>
              </table>
            </div>
          </section>
          <div class="stack">
            <section class="surface">
              <div class="surface-head"><h3>${t("navSafetyAlerts")}</h3><button type="button" class="btn btn-ghost btn-sm" data-nav-page="safety-alerts">${t("viewAll")}</button></div>
              <div class="surface-pad stack">
                ${openAlerts.length ? openAlerts.map((a) => {
                  const matches = Jisr.registry.matchAlertToAssets(a, state.assets);
                  return `<div class="comment-item">
                    <div class="comment-head"><strong class="mono">${ui.escapeHTML(a.ref)}</strong><span class="badge ${matches.length ? "badge-danger" : "badge-warn"}">${t("alertMatchedHeading", matches.length)}</span></div>
                    <p><strong>${ui.escapeHTML(a.manufacturer)} — ${ui.escapeHTML(a.model)}</strong></p>
                    <p class="muted" style="font-size:12px;margin-top:4px">${ui.escapeHTML(Jisr.i18n.demoText(a.actionRequired))}</p>
                  </div>`;
                }).join("") : `<div class="empty-state"><strong>${t("noNotifications")}</strong></div>`}
              </div>
            </section>
            <div class="notice-banner is-info">${ui.icon("shield")}<span>${t("disclaimerLine")}</span></div>
          </div>
        </div>
      `;
    }

    // Engineering & Admin Dashboards (all 6 core metrics + workload + critical queue)
    const prioritized = [...state.reports]
      .filter((r) => r.status !== "تم الإصلاح")
      .sort((a, b) => Jisr.priority.compareEngineeringQueue(a, b, hasOpenAlert));

    return `
      <div class="page-header">
        <div>
          <h1>${ui.escapeHTML(t("dashWelcome", userName))}</h1>
          <p>${state.activeRole === "admin" ? t("dashAdminSub") : t("dashEngSub")}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" data-nav-page="new-report">${ui.icon("plus")}<span>${t("navNewReport")}</span></button>
          ${state.activeRole === "admin" ? `<button type="button" class="btn btn-primary" data-nav-page="workflows">${ui.icon("workflow")}<span>${t("navWorkflows")}</span></button>` : `<button type="button" class="btn btn-secondary" data-nav-page="all-reports">${t("navAllReports")}</button>`}
        </div>
      </div>
      <div class="kpi-grid ${state.activeRole === "admin" ? "kpi-grid-4" : "kpi-grid-3"}">
        <div class="kpi-card is-danger"><span class="kpi-label">${t("openReports")}</span><div class="kpi-value">${metrics.openCount}<small>${t("unitReport")}</small></div></div>
        <div class="kpi-card is-danger"><span class="kpi-label">${t("metricOpenHighSafety")}</span><div class="kpi-value">${metrics.openHighSafety}<small>${t("unitReport")}</small></div></div>
        <div class="kpi-card is-reg"><span class="kpi-label">${t("metricAwaitingLiaison")}</span><div class="kpi-value">${metrics.awaitingLiaison}<small>${t("unitReport")}</small></div></div>
        <div class="kpi-card is-warn"><span class="kpi-label">${t("metricUnansweredAlerts")}</span><div class="kpi-value">${metrics.unansweredAlerts}<small>${t("unitAlert")}</small></div></div>
        <div class="kpi-card is-teal"><span class="kpi-label">${t("avgReceive")}</span><div class="kpi-value">${metrics.avgReceive}<small>${t("unitMinute")}</small></div></div>
        <div class="kpi-card"><span class="kpi-label">${t("avgRepair")}</span><div class="kpi-value">${metrics.avgRepair}<small>${t("unitHour")}</small></div></div>
        ${state.activeRole === "admin" ? `<div class="kpi-card is-teal"><span class="kpi-label">${t("metricActiveWorkflows")}</span><div class="kpi-value">${state.workflows.length}<small>${t("unitWorkflow")}</small></div></div>
        <div class="kpi-card"><span class="kpi-label">${t("metricSlaRate")}</span><div class="kpi-value">${metrics.slaRate}<small>%</small></div></div>` : ""}
      </div>
      <div class="dash-grid">
        <section class="surface">
          <div class="surface-head">
            <div><h2>${t("criticalQueueTitle")}</h2><p>${t("criticalQueueSub")}</p></div>
            <button type="button" class="btn btn-ghost btn-sm" data-nav-page="all-reports">${t("viewAll")}</button>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead><tr><th>${t("colId")}</th><th>${t("colTitle")}</th><th>${t("colPriority")}</th><th>${t("colStatus")}</th><th>${t("colCreated")}</th></tr></thead>
              <tbody>
                ${prioritized.slice(0, 7).map((r) => {
                  const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
                  return `<tr>
                    <td class="mono">${ui.escapeHTML(r.id)}</td>
                    <td><button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(r.id)}">${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</button><span class="cell-sub">${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))} · ${ui.escapeHTML(Jisr.i18n.categoryLabel(r.category))}</span></td>
                    <td><div class="badge-row">${ui.safetyBadge(eff.safety, true)}${ui.opBadge(eff.operational, true)}${ui.regBadge(eff.regulatoryReview)}</div></td>
                    <td>${ui.statusBadge(r.status)}</td>
                    <td class="muted">${ui.relativeTime(r.createdAt)}</td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        </section>
        <div class="stack">
          <section class="surface">
            <div class="surface-head"><h3>${t("statusDistTitle")}</h3></div>
            <div class="surface-pad">${renderStatusBars(state.reports)}</div>
          </section>
          <section class="surface">
            <div class="surface-head"><h3>${t("workloadTitle")}</h3></div>
            <div class="surface-pad">${renderDeptBars(state.reports)}</div>
          </section>
          <section class="surface">
            <div class="surface-head"><h3>${t("recentActivityTitle")}</h3></div>
            <div class="surface-pad">${renderTimeline(state)}</div>
          </section>
        </div>
      </div>
    `;
  }

  Jisr.views.computeMetrics = computeMetrics;
  Jisr.views.renderDashboard = renderDashboard;
})();
