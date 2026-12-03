(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function renderLiaisonQueue(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));

    const pending = state.reports
      .filter((r) => Jisr.priority.effectiveClassification(r, hasOpenAlert(r)).regulatoryReview && (!r.liaison || r.liaison.decision === "pending"))
      .sort((a, b) => Jisr.priority.compareEngineeringQueue(a, b, hasOpenAlert));
    const decided = state.reports
      .filter((r) => r.liaison && (r.liaison.decision === "report" || r.liaison.decision === "no_report"))
      .sort((a, b) => new Date(b.liaison.decidedAt || b.createdAt) - new Date(a.liaison.decidedAt || a.createdAt));

    const tab = state.liaisonTab || "pending";
    const list = tab === "decided" ? decided : pending;

    return `
      <div class="page-header">
        <div>
          <h1>${t("liaisonHeading")}</h1>
          <p>${t("liaisonSub")}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary" data-nav-page="safety-alerts">${ui.icon("alert")}<span>${t("navSafetyAlerts")}</span></button>
        </div>
      </div>
      <div class="notice-banner is-warn" style="margin-bottom:16px">${ui.icon("clock")}<span>${t("mdsReq11Note")}</span></div>
      <div style="margin-bottom:14px">
        <div class="tab-strip" role="tablist">
          <button type="button" class="tab-btn ${tab === "pending" ? "is-active" : ""}" role="tab" aria-selected="${tab === "pending"}" data-action="set-liaison-tab" data-tab="pending">${t("liaisonTabPending", pending.length)}</button>
          <button type="button" class="tab-btn ${tab === "decided" ? "is-active" : ""}" role="tab" aria-selected="${tab === "decided"}" data-action="set-liaison-tab" data-tab="decided">${t("liaisonTabDecided", decided.length)}</button>
        </div>
      </div>
      <div class="stack">
        ${list.length ? list.map((r) => {
          const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
          const asset = Jisr.registry.getAssetById(state.assets, r.assetId);
          const liaison = r.liaison || { decision: "pending", reason: "", awarenessAt: r.createdAt, reportedAt: "", ncmdrRef: "", decidedBy: "", decidedAt: "" };
          const elapsed = ui.daysElapsedSince(liaison.awarenessAt || r.createdAt);
          const idAttr = ui.escapeHTML(r.id);
          const decCls = liaison.decision === "report" ? "badge-danger" : liaison.decision === "no_report" ? "badge-success" : "badge-warn";
          return `<article class="surface surface-pad case-grid" data-report-id="${idAttr}">
            <div class="stack" style="gap:10px">
              <div class="badge-row">
                <span class="mono muted" style="font-size:12px">${idAttr}</span>
                ${ui.safetyBadge(eff.safety)}
                ${ui.opBadge(eff.operational)}
                <span class="badge ${decCls}">${ui.escapeHTML(t("liaisonDecision")[liaison.decision || "pending"])}</span>
              </div>
              <div>
                <h2 style="font-size:16px;margin:0 0 3px">
                  <button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${idAttr}">${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</button>
                </h2>
                <p class="field-hint">${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))} · ${ui.escapeHTML(Jisr.i18n.categoryLabel(r.category))} · ${asset ? ui.escapeHTML(t("assetMeta", asset)) : ui.escapeHTML(r.equipmentNumber || t("unspecified"))}</p>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.65">${ui.escapeHTML(Jisr.i18n.demoText(r.description))}</p>
              <div class="notice-banner is-warn" style="padding:8px 11px">
                ${ui.icon("clock")}
                <div><strong>${t("daysSinceAwareness", elapsed)}</strong> — <span>${t("mdsReq11Note")}</span></div>
              </div>
              ${eff.auto.reasons.regulatory.length ? `<p class="field-hint">${ui.formatReasons(eff.auto.reasons.regulatory)}</p>` : ""}
              ${liaison.decidedAt ? `<p class="field-hint"><strong>${ui.escapeHTML(t("decidedMeta", liaison.decidedBy, ui.formatDate(liaison.decidedAt)))}</strong>${liaison.reason ? ` — ${ui.escapeHTML(liaison.reason)}` : ""}</p>` : ""}
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-primary btn-sm" data-action="open-draft-modal" data-report-id="${idAttr}">${ui.icon("copy")}<span>${t("liaisonPrepareBtn")}</span></button>
                <button type="button" class="btn btn-secondary btn-sm" data-nav-page="report-detail" data-nav-id="${idAttr}">${t("openCase")}</button>
              </div>
            </div>
            <form data-action="liaison-decision" class="stack" style="gap:9px;padding-inline-start:16px;border-inline-start:1px solid var(--border-subtle)">
              <div class="field">
                <label>${t("liaisonDecisionLabel")}</label>
                <select class="select select-sm" name="decision">
                  <option value="pending" ${liaison.decision === "pending" ? "selected" : ""}>${t("liaisonDecision").pending}</option>
                  <option value="report" ${liaison.decision === "report" ? "selected" : ""}>${t("liaisonDecision").report}</option>
                  <option value="no_report" ${liaison.decision === "no_report" ? "selected" : ""}>${t("liaisonDecision").no_report}</option>
                </select>
              </div>
              <div class="field">
                <label>${t("liaisonReasonLabel")}</label>
                <textarea class="textarea" style="min-height:60px" name="reason" placeholder="${t("liaisonReasonPlaceholder")}">${ui.escapeHTML(liaison.reason || "")}</textarea>
              </div>
              <div class="form-grid" style="gap:8px">
                <div class="field"><label>${t("liaisonAwarenessLabel")}</label><input type="date" class="input input-sm" name="awarenessAt" value="${ui.escapeHTML(ui.toDateInputValue(liaison.awarenessAt || r.createdAt))}" /></div>
                <div class="field"><label>${t("liaisonReportedAtLabel")}</label><input type="date" class="input input-sm" name="reportedAt" value="${ui.escapeHTML(ui.toDateInputValue(liaison.reportedAt))}" /></div>
                <div class="field"><label>${t("liaisonRefLabel")}</label><input type="text" class="input input-sm" name="ncmdrRef" value="${ui.escapeHTML(liaison.ncmdrRef || "")}" placeholder="${t("liaisonRefPlaceholder")}" /></div>
                <div class="field"><label>${t("liaisonDecidedByLabel")}</label><input type="text" class="input input-sm" name="decidedBy" value="${ui.escapeHTML(liaison.decidedBy || (lang === "en" ? role.userNameEn : role.userNameAr))}" placeholder="${t("liaisonDecidedByPlaceholder")}" /></div>
              </div>
              <button type="submit" class="btn btn-teal btn-sm">${t("liaisonSaveBtn")}</button>
            </form>
          </article>`;
        }).join("") : `<div class="surface"><div class="empty-state"><strong>${t("noReportsTitle")}</strong><p>${t("noReportsCopy")}</p></div></div>`}
      </div>
    `;
  }

  function renderSafetyAlerts(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const ordered = [...state.alerts].sort((a, b) => (a.status === b.status ? 0 : a.status === "open" ? -1 : 1) || new Date(b.issuedAt) - new Date(a.issuedAt));

    return `
      <div class="page-header">
        <div>
          <h1>${t("alertsHeading")}</h1>
          <p>${t("alertsSub")}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary" data-nav-page="liaison-queue">${ui.icon("shield")}<span>${t("navLiaisonQueue")}</span></button>
        </div>
      </div>

      <section class="surface surface-pad" style="margin-bottom:16px">
        <details>
          <summary style="cursor:pointer;font-weight:700;font-size:13.5px;color:var(--accent-teal)">${t("alertsAddToggle")}</summary>
          <form data-action="add-alert" class="form-grid" style="margin-top:14px">
            <div class="field"><label>${t("alertRefLabel")} <span class="required">*</span></label><input class="input input-sm" name="ref" required placeholder="DEMO-SA-2026-003" /></div>
            <div class="field"><label>${t("alertIssuedLabel")} <span class="required">*</span></label><input class="input input-sm" type="date" name="issuedAt" required value="${new Date().toISOString().slice(0, 10)}" /></div>
            <div class="field"><label>${t("alertMfgLabel")} <span class="required">*</span></label><input class="input input-sm" name="manufacturer" required placeholder="Demo Medical Co." /></div>
            <div class="field"><label>${t("alertModelLabel")} <span class="required">*</span></label><input class="input input-sm" name="model" required placeholder="VentDemo 500" /></div>
            <div class="field"><label>${t("alertSerialsLabel")}</label><input class="input input-sm" name="serials" placeholder="DMV-2025-0014" /></div>
            <div class="field"><label>${t("alertLotsLabel")}</label><input class="input input-sm" name="lots" placeholder="LOT-DEMO-12" /></div>
            <div class="field field-full"><label>${t("alertActionLabel")} <span class="required">*</span></label><textarea class="textarea" style="min-height:60px" name="actionRequired" required></textarea></div>
            <div class="field-full"><button type="submit" class="btn btn-primary btn-sm">${t("alertCreateBtn")}</button></div>
          </form>
        </details>
      </section>

      <div class="stack">
        ${ordered.map((alert) => {
          const matches = Jisr.registry.matchAlertToAssets(alert, state.assets);
          const zeroMatches = matches.length === 0;
          const defResult = alert.response?.result || (matches.length ? "affected" : "not_affected");
          const idAttr = ui.escapeHTML(alert.id);
          return `<article class="surface surface-pad case-grid" data-alert-id="${idAttr}">
            <div class="stack" style="gap:10px">
              <div class="badge-row">
                <span class="mono muted" style="font-size:12px">${ui.escapeHTML(alert.ref)} · ${idAttr}</span>
                <span class="badge ${alert.status === "open" ? "badge-danger" : "badge-success"}">${ui.escapeHTML(t("alertStatus")[alert.status])}</span>
                ${alert.response ? `<span class="badge ${alert.response.result === "not_affected" ? "badge-success" : "badge-warn"}">${ui.escapeHTML(t("alertResult")[alert.response.result])}</span>` : ""}
              </div>
              <div>
                <h2 style="font-size:16px;margin:0 0 3px">${ui.escapeHTML(alert.manufacturer)} — ${ui.escapeHTML(alert.model)}</h2>
                <p class="field-hint">${ui.escapeHTML(alert.issuedAt)}${alert.serials?.length ? ` · SN: ${ui.escapeHTML(alert.serials.join(", "))}` : ""}${alert.lots?.length ? ` · Lot: ${ui.escapeHTML(alert.lots.join(", "))}` : ""}</p>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.6">${ui.escapeHTML(Jisr.i18n.demoText(alert.actionRequired))}</p>
              <div class="choice-card">
                <strong style="font-size:12.5px">${t("alertMatchedHeading", matches.length)}</strong>
                ${matches.length
                  ? `<ul style="margin:0;padding-inline-start:18px;font-size:12.5px;display:grid;gap:6px">${matches.map(({ asset, level }) => `<li><span class="mono">${ui.escapeHTML(asset.assetId)}</span> ${ui.escapeHTML(Jisr.registry.assetDisplayName(asset, lang))} — ${ui.escapeHTML(Jisr.i18n.departmentLabel(asset.department))} (SN: ${ui.escapeHTML(asset.serial)}) <span class="badge ${level === "serial" ? "badge-danger" : "badge-warn"} badge-nodot">${ui.escapeHTML(t("alertMatchLevel")[level])}</span></li>`).join("")}</ul>`
                  : `<div class="notice-banner is-warn" role="alert" style="padding:8px 10px">${ui.icon("alert")}<span>${t("alertZeroMatchWarning")}</span></div>`}
              </div>
              ${alert.response ? `<p class="field-hint"><strong>${ui.escapeHTML(t("alertResponseSummary", t("alertResult")[alert.response.result], alert.response.checkedBy, ui.formatDate(alert.response.checkedAt)))}</strong>${alert.response.note ? ` — ${ui.escapeHTML(alert.response.note)}` : ""}</p>` : ""}
            </div>
            <div style="padding-inline-start:16px;border-inline-start:1px solid var(--border-subtle)">
              ${alert.status === "open"
                ? `<form data-action="close-alert" data-zero-matches="${zeroMatches ? "1" : "0"}" class="stack" style="gap:9px">
                    <div class="field">
                      <label>${t("alertResponseResultLabel")}</label>
                      <select class="select select-sm" name="result">
                        <option value="affected" ${defResult === "affected" ? "selected" : ""}>${t("alertResult").affected}</option>
                        <option value="not_affected" ${defResult === "not_affected" ? "selected" : ""}>${t("alertResult").not_affected}</option>
                      </select>
                    </div>
                    <div class="field">
                      <label>${t("alertCheckedByLabel")} <span class="required">*</span></label>
                      <input class="input input-sm" name="checkedBy" value="${ui.escapeHTML(alert.response?.checkedBy || (lang === "en" ? role.userNameEn : role.userNameAr))}" required />
                    </div>
                    <div class="field">
                      <label>${t("alertNoteLabel")} <span class="required">*</span></label>
                      <textarea class="textarea" style="min-height:60px" name="note" required>${ui.escapeHTML(alert.response?.note || "")}</textarea>
                    </div>
                    ${zeroMatches ? `<label class="check-box-row"><input type="checkbox" name="manualVerified" ${alert.response?.manualVerified ? "checked" : ""} /><span>${t("alertManualVerifyLabel")}</span></label>` : ""}
                    <button type="submit" class="btn btn-teal btn-sm">${t("alertCloseBtn")}</button>
                  </form>`
                : `<button type="button" class="btn btn-secondary btn-sm" data-action="reopen-alert">${t("alertReopenBtn")}</button>`}
            </div>
          </article>`;
        }).join("")}
      </div>
    `;
  }

  Jisr.views.renderLiaisonQueue = renderLiaisonQueue;
  Jisr.views.renderSafetyAlerts = renderSafetyAlerts;
})();
