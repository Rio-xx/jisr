(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function renderAnalytics(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const af = state.analyticsFilters || { range: "all", department: "" };
    const now = Date.now();
    const cutoffs = { "24h": 86400000, "7d": 7 * 86400000, "30d": 30 * 86400000 };

    const scoped = state.reports.filter((r) => {
      if (af.department && r.department !== af.department) return false;
      if (af.range !== "all" && cutoffs[af.range]) {
        if (now - new Date(r.createdAt).getTime() > cutoffs[af.range]) return false;
      }
      return true;
    });

    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));
    const subState = { ...state, reports: scoped };
    const metrics = Jisr.views.computeMetrics(subState);
    const total = Math.max(1, scoped.length);

    // Safety & operational counts
    const safetyCounts = { high: 0, medium: 0, low: 0 };
    const opCounts = { critical: 0, medium: 0, low: 0 };
    const teamCounts = {};
    const deptCounts = {};
    scoped.forEach((r) => {
      const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
      safetyCounts[eff.safety] = (safetyCounts[eff.safety] || 0) + 1;
      opCounts[eff.operational] = (opCounts[eff.operational] || 0) + 1;
      const team = r.assignedTeam || "فريق الهندسة الطبية";
      teamCounts[team] = (teamCounts[team] || 0) + 1;
      deptCounts[r.department] = (deptCounts[r.department] || 0) + 1;
    });

    // Age buckets for pure SVG trend chart
    const buckets = [
      { label: "< 4h", count: 0 },
      { label: "4–12h", count: 0 },
      { label: "12–24h", count: 0 },
      { label: "1–3d", count: 0 },
      { label: "> 3d", count: 0 }
    ];
    scoped.forEach((r) => {
      const hrs = Math.max(0, (now - new Date(r.createdAt).getTime()) / 3600000);
      if (hrs < 4) buckets[0].count += 1;
      else if (hrs < 12) buckets[1].count += 1;
      else if (hrs < 24) buckets[2].count += 1;
      else if (hrs < 72) buckets[3].count += 1;
      else buckets[4].count += 1;
    });
    const maxBucket = Math.max(1, ...buckets.map((b) => b.count));

    const deptEntries = Object.entries(deptCounts).sort((a, b) => b[1] - a[1]);
    const maxDept = Math.max(1, deptEntries[0]?.[1] || 1);
    const teamEntries = Object.entries(teamCounts).sort((a, b) => b[1] - a[1]);
    const maxTeam = Math.max(1, teamEntries[0]?.[1] || 1);

    return `
      <div class="page-header">
        <div>
          <h1>${t("analyticsHeading")}</h1>
          <p>${t("analyticsSub")}</p>
        </div>
        <div class="page-actions">
          <select class="select select-sm" data-analytics-filter="range" aria-label="Date range">
            <option value="all" ${af.range === "all" ? "selected" : ""}>${t("rangeAll")}</option>
            <option value="30d" ${af.range === "30d" ? "selected" : ""}>${t("range30d")}</option>
            <option value="7d" ${af.range === "7d" ? "selected" : ""}>${t("range7d")}</option>
            <option value="24h" ${af.range === "24h" ? "selected" : ""}>${t("range24h")}</option>
          </select>
          <select class="select select-sm" data-analytics-filter="department" aria-label="${t("filterDepartment")}">
            <option value="">${t("allDepartments")}</option>
            ${state.departments.map((d) => `<option value="${ui.escapeHTML(d)}" ${af.department === d ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.departmentLabel(d))}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card is-teal"><span class="kpi-label">${t("openReports")}</span><div class="kpi-value">${metrics.openCount}<small>/ ${metrics.total}</small></div></div>
        <div class="kpi-card is-danger"><span class="kpi-label">${t("metricOpenHighSafety")}</span><div class="kpi-value">${metrics.openHighSafety}<small>${t("unitReport")}</small></div></div>
        <div class="kpi-card"><span class="kpi-label">${t("avgReceive")}</span><div class="kpi-value">${metrics.avgReceive}<small>${t("unitMinute")}</small></div></div>
        <div class="kpi-card"><span class="kpi-label">${t("avgRepair")}</span><div class="kpi-value">${metrics.avgRepair}<small>${t("unitHour")}</small></div></div>
        <div class="kpi-card is-teal"><span class="kpi-label">${t("metricSlaRate")}</span><div class="kpi-value">${metrics.slaRate}<small>%</small></div></div>
        <div class="kpi-card is-warn"><span class="kpi-label">${t("metricUnansweredAlerts")}</span><div class="kpi-value">${metrics.unansweredAlerts}<small>${t("unitAlert")}</small></div></div>
      </div>

      <div class="analytics-grid">
        <section class="surface">
          <div class="surface-head"><h2>${t("chartByStatus")}</h2></div>
          <div class="surface-pad bar-list">
            ${Jisr.STATUSES.map((st) => {
              const c = scoped.filter((r) => r.status === st).length;
              const pct = Math.round((c / total) * 100);
              const cls = st === "تم الإصلاح" ? "is-success" : st === "بانتظار قطع غيار" ? "is-warn" : "";
              return `<div class="bar-row"><div class="bar-row-head"><span>${ui.escapeHTML(Jisr.i18n.statusLabel(st))}</span><span class="mono">${c} (${pct}%)</span></div><div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div></div>`;
            }).join("")}
          </div>
        </section>

        <section class="surface">
          <div class="surface-head"><h2>${t("chartBySafety")}</h2></div>
          <div class="surface-pad bar-list">
            ${[
              { label: `${t("axisSafety")}: ${t("safety").high}`, val: safetyCounts.high, cls: "is-danger" },
              { label: `${t("axisSafety")}: ${t("safety").medium}`, val: safetyCounts.medium, cls: "is-warn" },
              { label: `${t("axisSafety")}: ${t("safety").low}`, val: safetyCounts.low, cls: "is-success" },
              { label: `${t("axisOperational")}: ${t("priority").critical}`, val: opCounts.critical, cls: "is-danger" },
              { label: `${t("axisOperational")}: ${t("priority").medium}`, val: opCounts.medium, cls: "is-warn" },
              { label: `${t("axisOperational")}: ${t("priority").low}`, val: opCounts.low, cls: "" }
            ].map((row) => {
              const pct = Math.round((row.val / total) * 100);
              return `<div class="bar-row"><div class="bar-row-head"><span>${ui.escapeHTML(row.label)}</span><span class="mono">${row.val} (${pct}%)</span></div><div class="bar-track"><div class="bar-fill ${row.cls}" style="width:${pct}%"></div></div></div>`;
            }).join("")}
          </div>
        </section>

        <section class="surface">
          <div class="surface-head"><h2>${t("chartByDept")}</h2></div>
          <div class="surface-pad bar-list">
            ${deptEntries.length ? deptEntries.map(([d, c]) => `<div class="bar-row"><div class="bar-row-head"><span>${ui.escapeHTML(Jisr.i18n.departmentLabel(d))}</span><span class="mono">${c}</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round((c / maxDept) * 100)}%"></div></div></div>`).join("") : `<p class="muted">${t("noReportsTitle")}</p>`}
          </div>
        </section>

        <section class="surface">
          <div class="surface-head"><h2>${t("chartTrend")}</h2></div>
          <div class="surface-pad">
            <svg class="svg-chart" viewBox="0 0 460 190" role="img" aria-label="${t("chartTrend")}">
              ${buckets.map((b, i) => {
                const x = 24 + i * 86;
                const barH = Math.round((b.count / maxBucket) * 124);
                const y = 148 - barH;
                return `<g>
                  <rect x="${x}" y="${y}" width="54" height="${Math.max(4, barH)}" rx="6" fill="var(--accent-teal)" opacity="0.88"></rect>
                  <text x="${x + 27}" y="${y - 6}" text-anchor="middle" fill="var(--ink-primary)" font-size="12" font-weight="600" font-family="var(--font-mono)">${b.count}</text>
                  <text x="${x + 27}" y="172" text-anchor="middle" fill="var(--ink-muted)" font-size="11" font-family="var(--font-mono)">${b.label}</text>
                </g>`;
              }).join("")}
            </svg>
          </div>
        </section>

        <section class="surface" style="grid-column:1 / -1">
          <div class="surface-head"><h2>${t("chartWorkload")}</h2></div>
          <div class="surface-pad bar-list">
            ${teamEntries.map(([team, c]) => `<div class="bar-row"><div class="bar-row-head"><span>${ui.escapeHTML(Jisr.i18n.demoText(team))}</span><span class="mono">${c}</span></div><div class="bar-track"><div class="bar-fill is-reg" style="width:${Math.round((c / maxTeam) * 100)}%"></div></div></div>`).join("")}
          </div>
        </section>
      </div>
    `;
  }

  Jisr.views.renderAnalytics = renderAnalytics;
})();
