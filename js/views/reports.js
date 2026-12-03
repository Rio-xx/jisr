(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function needsEvidenceGuidance(draft, state) {
    if (!draft) return false;
    if (draft.harm === "yes" || draft.harm === "unsure") return true;
    const hasOpen = Boolean(draft.assetId && Jisr.registry.hasOpenAlertForAsset(draft.assetId, state.alerts, state.assets));
    const res = Jisr.priority.classify({
      category: draft.category || "other",
      careStopped: draft.careStopped || "no",
      replacement: draft.replacement || "yes",
      harm: draft.harm || "no",
      wrongOutput: draft.wrongOutput || "no",
      hazard: draft.hazard || "no",
      hasOpenAlert: hasOpen
    });
    return res.safety === "high";
  }

  function renderNewReport(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const draft = state.wizard;

    if (draft.submittedReportId) {
      return `
        <div class="wizard-wrap">
          <section class="surface surface-pad" style="text-align:center;padding:42px 24px">
            <div style="width:52px;height:52px;margin:0 auto 14px;border-radius:14px;background:var(--sem-success-soft);color:var(--sem-success);display:grid;place-items:center">${ui.icon("shield")}</div>
            <h1 style="font-size:22px;margin-bottom:8px">${t("submittedCardTitle")}</h1>
            <p class="muted" style="max-width:460px;margin:0 auto 20px">${ui.escapeHTML(t("submittedCardCopy", draft.submittedReportId))}</p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn btn-primary" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(draft.submittedReportId)}">${t("openCase")}</button>
              <button type="button" class="btn btn-secondary" data-action="wizard-reset">${t("submitAnotherBtn")}</button>
            </div>
          </section>
        </div>
      `;
    }

    const wf = state.workflows.find((w) => w.id === draft.workflowId) || state.workflows.find((w) => w.active) || state.workflows[0];
    const step = draft.step || 1;
    const stepsMeta = [
      { n: 1, title: t("step1Title"), sub: t("step1Sub") },
      { n: 2, title: t("step2Title"), sub: t("step2Sub") },
      { n: 3, title: t("step3Title"), sub: t("step3Sub") },
      { n: 4, title: t("step4Title"), sub: t("step4Sub") }
    ];

    const filteredAssets = Jisr.registry.filterAssets(state.assets, draft.department, draft.assetSearch);
    const selectedAsset = draft.assetId ? Jisr.registry.getAssetById(state.assets, draft.assetId) : null;
    const hasOpenAlert = Boolean(selectedAsset && Jisr.registry.hasOpenAlertForAsset(selectedAsset.assetId, state.alerts, state.assets));
    const assessment = Jisr.priority.classify({
      category: draft.category || "other",
      careStopped: draft.careStopped || "no",
      replacement: draft.replacement || "yes",
      harm: draft.harm || "no",
      wrongOutput: draft.wrongOutput || "no",
      hazard: draft.hazard || "no",
      hasOpenAlert
    });
    const showEvidence = needsEvidenceGuidance(draft, state);

    let stepBody = "";
    if (step === 1) {
      const isManual = draft.assetSelection === "__manual__";
      stepBody = `
        <div class="form-grid">
          <div class="field">
            <label for="wiz-workflow">${t("workflowTemplateLabel")}</label>
            <select id="wiz-workflow" class="select" data-wiz-field="workflowId">
              ${state.workflows.map((w) => `<option value="${ui.escapeHTML(w.id)}" ${w.id === wf.id ? "selected" : ""}>${ui.escapeHTML(lang === "en" ? w.nameEn : w.nameAr)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="wiz-department">${t("department")} <span class="required">*</span></label>
            <select id="wiz-department" class="select" data-wiz-field="department" required>
              <option value="" ${!draft.department ? "selected" : ""} disabled>${t("departmentPlaceholder")}</option>
              ${state.departments.map((d) => `<option value="${ui.escapeHTML(d)}" ${draft.department === d ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.departmentLabel(d))}</option>`).join("")}
            </select>
          </div>
          <div class="field field-full choice-card">
            <label for="wiz-asset-search">${t("assetPickerLabel")} <span class="required">*</span></label>
            <input id="wiz-asset-search" class="input" type="search" value="${ui.escapeHTML(draft.assetSearch || "")}" data-wiz-input="assetSearch" placeholder="${t("assetSearchPlaceholder")}" autocomplete="off" />
            <select id="wiz-asset-select" class="select" data-wiz-field="assetSelection" required>
              <option value="" ${!draft.assetSelection ? "selected" : ""} disabled>${t("assetSelectPlaceholder")}</option>
              ${filteredAssets.map((a) => `<option value="${ui.escapeHTML(a.assetId)}" ${draft.assetSelection === a.assetId ? "selected" : ""}>${ui.escapeHTML(a.assetId)} — ${ui.escapeHTML(Jisr.registry.assetDisplayName(a, lang))} (${ui.escapeHTML(a.model)} · ${ui.escapeHTML(a.serial)})</option>`).join("")}
              <option value="__manual__" ${isManual ? "selected" : ""}>${t("assetNotInRegistry")}</option>
            </select>
            <p class="field-hint">
              ${selectedAsset
                ? `${ui.escapeHTML(t("assetSummary", selectedAsset))}${hasOpenAlert ? ` <span class="badge badge-reg">${ui.escapeHTML(t("openAlertAssetBadge"))}</span>` : ""}`
                : filteredAssets.length ? t("assetDeptFirst") : t("assetNoMatches")}
            </p>
          </div>
          ${isManual ? `
            <div class="field">
              <label for="wiz-equipment">${t("equipment")} <span class="required">*</span></label>
              <input id="wiz-equipment" class="input" data-wiz-input="equipment" value="${ui.escapeHTML(draft.equipment || "")}" placeholder="${t("equipmentPlaceholder")}" required />
            </div>
            <div class="field">
              <label for="wiz-equipment-num">${t("equipmentNumber")} <span class="muted">(${t("optional")})</span></label>
              <input id="wiz-equipment-num" class="input" data-wiz-input="equipmentNumber" value="${ui.escapeHTML(draft.equipmentNumber || "")}" placeholder="${t("equipmentNumberPlaceholder")}" />
            </div>
          ` : ""}
          <div class="field">
            <label for="wiz-category">${t("categoryLabel")} <span class="required">*</span></label>
            <select id="wiz-category" class="select" data-wiz-field="category" required>
              <option value="" ${!draft.category ? "selected" : ""} disabled>${t("categoryPlaceholder")}</option>
              ${(wf.reportTypes || []).map((rt) => `<option value="${ui.escapeHTML(rt.code)}" ${draft.category === rt.code ? "selected" : ""}>${ui.escapeHTML(lang === "en" ? rt.labelEn : rt.labelAr)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="wiz-reporter">${t("reporter")} <span class="required">*</span></label>
            <input id="wiz-reporter" class="input" data-wiz-input="reporter" value="${ui.escapeHTML(draft.reporter || "")}" placeholder="${t("reporterPlaceholder")}" required />
          </div>
          <div class="field">
            <label for="wiz-extension">${t("extension")} <span class="required">*</span></label>
            <input id="wiz-extension" class="input" inputmode="tel" data-wiz-input="extension" value="${ui.escapeHTML(draft.extension || "")}" placeholder="${t("extensionPlaceholder")}" required />
          </div>
        </div>
      `;
    } else if (step === 2) {
      const optLabel = (o) => o === "yes" ? t("yes") : o === "no" ? t("no") : o === "unsure" ? t("unsure") : o;
      stepBody = `
        <div class="stack">
          <div class="field">
            <label for="wiz-description">${t("description")} <span class="required">*</span></label>
            <div class="notice-banner is-warn" id="wiz-privacy-hint" style="padding:8px 11px">${ui.icon("alert")}<span>${t("patientDataHint")}</span></div>
            <textarea id="wiz-description" class="textarea" data-wiz-input="description" maxlength="600" aria-describedby="wiz-privacy-hint" placeholder="${t("descriptionPlaceholder")}" required>${ui.escapeHTML(draft.description || "")}</textarea>
          </div>
          <div class="form-grid">
            ${(wf.questions || []).map((q) => {
              const val = q.core ? draft[q.id] : (draft.customAnswers?.[q.id] || "");
              const qLabel = lang === "en" ? q.labelEn : q.labelAr;
              return `<div class="choice-card ${q.options.length > 2 ? "field-full" : ""}">
                <span class="field-label">${ui.escapeHTML(qLabel)} ${q.required ? `<span class="required">*</span>` : ""}</span>
                <div class="choice-group">
                  ${q.options.map((opt) => `<label class="choice-pill"><input type="radio" name="wiz-q-${ui.escapeHTML(q.id)}" value="${ui.escapeHTML(opt)}" data-wiz-question="${ui.escapeHTML(q.id)}" data-wiz-core="${q.core ? "1" : "0"}" ${val === opt ? "checked" : ""} /><span>${ui.escapeHTML(optLabel(opt))}</span></label>`).join("")}
                </div>
              </div>`;
            }).join("")}
          </div>
          <div class="field">
            <label for="wiz-attach-input">${t("attachmentsLabel")}</label>
            <div style="display:flex;gap:8px">
              <input id="wiz-attach-input" class="input" placeholder="${t("attachmentsPlaceholder")}" />
              <button type="button" class="btn btn-secondary" data-action="wizard-add-attachment">${t("addAttachmentBtn")}</button>
            </div>
            ${draft.attachments.length ? `<div class="badge-row" style="margin-top:6px">${draft.attachments.map((att, i) => `<span class="badge badge-info badge-nodot">${ui.escapeHTML(att)} <button type="button" style="border:0;background:transparent;color:inherit;padding:0 3px;font-weight:700" data-action="wizard-remove-attachment" data-idx="${i}" aria-label="${t("close")}">×</button></span>`).join("")}</div>` : ""}
          </div>
          <div class="field">
            <label for="wiz-notes">${t("additionalNotesLabel")} <span class="muted">(${t("optional")})</span></label>
            <input id="wiz-notes" class="input" data-wiz-input="additionalNotes" value="${ui.escapeHTML(draft.additionalNotes || "")}" placeholder="${t("additionalNotesPlaceholder")}" />
          </div>
        </div>
      `;
    } else if (step === 3) {
      stepBody = `
        <div class="stack">
          <div>
            <h2 style="font-size:16px;margin-bottom:4px">${t("previewTitle")}</h2>
            <p class="muted" style="font-size:12.5px;margin:0">${t("previewHint")}</p>
            <div class="axis-grid">
              <div class="axis-card">
                <span class="muted" style="font-size:11px">${t("axisSafetyFull")}</span>
                <div>${ui.safetyBadge(assessment.safety)}</div>
                <p>${ui.formatReasons(assessment.reasons.safety)}</p>
              </div>
              <div class="axis-card">
                <span class="muted" style="font-size:11px">${t("axisOperationalFull")}</span>
                <div>${ui.opBadge(assessment.operational)}</div>
                <p>${ui.formatReasons(assessment.reasons.operational)}</p>
              </div>
              <div class="axis-card">
                <span class="muted" style="font-size:11px">${t("axisRegulatory")}</span>
                <div>${assessment.regulatoryReview ? ui.regBadge(true) : `<span class="badge badge-neutral">${ui.escapeHTML(t("regReviewNotNeeded"))}</span>`}</div>
                <p>${assessment.regulatoryReview ? ui.formatReasons(assessment.reasons.regulatory) : ui.escapeHTML(t("regReviewNotNeeded"))}</p>
              </div>
            </div>
          </div>
          ${showEvidence ? `
            <section class="evidence-panel" id="evidence-guidance" aria-labelledby="evidence-title">
              <h3 id="evidence-title">${t("evidenceTitle")}</h3>
              <ol>
                <li>${t("evidenceStep1")}</li>
                <li>${t("evidenceStep2")}</li>
                <li>${t("evidenceStep3")}</li>
                <li>${t("evidenceStep4")}</li>
                <li>${t("evidenceStep5")}</li>
              </ol>
              <label class="check-box-row" style="background:var(--bg-surface)">
                <input type="checkbox" id="wiz-evidence-ack" data-wiz-check="evidenceAck" ${draft.evidenceAck ? "checked" : ""} />
                <span>${t("evidenceAckLabel")} <span class="required">*</span></span>
              </label>
              <div class="form-grid" style="margin-top:12px">
                <div class="field">
                  <label for="wiz-present">${t("evidencePresentLabel")} <span class="muted">(${t("optional")})</span></label>
                  <input id="wiz-present" class="input" data-wiz-input="presentPersons" value="${ui.escapeHTML(draft.presentPersons || "")}" placeholder="${t("evidencePresentPlaceholder")}" />
                </div>
                <div class="field">
                  <label for="wiz-preserved">${t("evidencePreservedLabel")} <span class="muted">(${t("optional")})</span></label>
                  <select id="wiz-preserved" class="select" data-wiz-field="devicePreserved">
                    <option value="">${t("evidencePreservedPlaceholder")}</option>
                    <option value="yes" ${draft.devicePreserved === "yes" ? "selected" : ""}>${t("yes")}</option>
                    <option value="no" ${draft.devicePreserved === "no" ? "selected" : ""}>${t("no")}</option>
                    <option value="not_applicable" ${draft.devicePreserved === "not_applicable" ? "selected" : ""}>${t("notApplicable")}</option>
                  </select>
                </div>
              </div>
            </section>
          ` : `<div class="notice-banner is-info">${ui.icon("shield")}<span>${t("disclaimerLine")}</span></div>`}
        </div>
      `;
    } else {
      const devName = selectedAsset ? Jisr.registry.assetDisplayName(selectedAsset, lang) : draft.equipment;
      stepBody = `
        <div class="stack">
          <div class="badge-row">
            ${ui.safetyBadge(assessment.safety)}
            ${ui.opBadge(assessment.operational)}
            ${assessment.regulatoryReview ? ui.regBadge(true) : `<span class="badge badge-neutral">${ui.escapeHTML(t("regReviewNotNeeded"))}</span>`}
          </div>
          <dl class="review-dl">
            <div><dt>${t("workflowTemplateLabel")}</dt><dd>${ui.escapeHTML(lang === "en" ? wf.nameEn : wf.nameAr)}</dd></div>
            <div><dt>${t("department")}</dt><dd>${ui.escapeHTML(Jisr.i18n.departmentLabel(draft.department))}</dd></div>
            <div><dt>${t("colTitle")}</dt><dd>${ui.escapeHTML(devName)}${selectedAsset ? ` (${ui.escapeHTML(selectedAsset.assetId)})` : ""}</dd></div>
            <div><dt>${t("categoryLabel")}</dt><dd>${ui.escapeHTML(Jisr.i18n.categoryLabel(draft.category))}</dd></div>
            <div><dt>${t("reporter")}</dt><dd>${ui.escapeHTML(draft.reporter)} (${ui.escapeHTML(draft.extension)})</dd></div>
            <div><dt>${t("evidenceSectionEng")}</dt><dd>${showEvidence ? (draft.evidenceAck ? t("evidenceAckedTag") : t("no")) : t("notApplicable")}</dd></div>
            <div style="grid-column:1 / -1"><dt>${t("description")}</dt><dd style="font-weight:500">${ui.escapeHTML(draft.description)}</dd></div>
          </dl>
        </div>
      `;
    }

    return `
      <div class="wizard-wrap">
        <div class="page-header">
          <div><h1>${t("wizardTitle")}</h1><p>${t("wizardSub")}</p></div>
        </div>
        <div class="stepper" role="list">
          ${stepsMeta.map((s) => `<button type="button" class="step-item ${s.n === step ? "is-active" : s.n < step ? "is-done" : ""}" data-action="wizard-goto" data-step="${s.n}">
            <span class="step-num">${s.n < step ? "✓" : s.n}</span>
            <span class="step-meta"><strong>${s.title}</strong><small>${s.sub}</small></span>
          </button>`).join("")}
        </div>
        <section class="surface surface-pad">
          ${stepBody}
          <div class="wizard-footer">
            <div>
              ${step > 1 ? `<button type="button" class="btn btn-secondary" data-action="wizard-prev">${t("back")}</button>` : `<span class="muted" style="font-size:12px">${t("patientDataHint")}</span>`}
            </div>
            <div>
              ${step < 4
                ? `<button type="button" class="btn btn-primary" data-action="wizard-next">${t("next")}</button>`
                : `<button type="button" class="btn btn-teal" data-action="wizard-submit">${ui.icon("plus")}<span>${t("submitReportBtn")}</span></button>`}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderReportsTable(state, mode) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));
    const tf = state.tableFilters;

    let base = [...state.reports];
    if (mode === "assigned") {
      base = base.filter((r) => r.assignedTo === role.userNameAr || r.assignedTeam === role.teamAr);
    }

    const filtered = base.filter((r) => {
      const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
      if (tf.onlyOpen && r.status === "تم الإصلاح") return false;
      if (tf.status && r.status !== tf.status) return false;
      if (tf.department && r.department !== tf.department) return false;
      if (tf.safety && eff.safety !== tf.safety) return false;
      if (tf.operational && eff.operational !== tf.operational) return false;
      if (tf.regulatory === "flagged" && !eff.regulatoryReview) return false;
      if (tf.regulatory === "pending" && !(eff.regulatoryReview && (!r.liaison || r.liaison.decision === "pending"))) return false;
      if (tf.query) {
        const hay = Jisr.registry.normalizeText(`${r.id} ${ui.reportDeviceTitle(r, state.assets)} ${r.equipment} ${r.department} ${r.reporter} ${r.description} ${r.assignedTeam}`);
        if (!hay.includes(Jisr.registry.normalizeText(tf.query))) return false;
      }
      return true;
    });

    const sortKey = tf.sortBy || (mode === "my-reports" ? "createdDesc" : "priority");
    filtered.sort((a, b) => {
      if (sortKey === "priority") return Jisr.priority.compareEngineeringQueue(a, b, hasOpenAlert);
      if (sortKey === "createdDesc") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortKey === "createdAsc") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortKey === "updatedDesc") return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      if (sortKey === "status") return Jisr.STATUSES.indexOf(a.status) - Jisr.STATUSES.indexOf(b.status);
      return 0;
    });

    const pageSize = 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const page = Math.min(Math.max(1, tf.page || 1), totalPages);
    const startIdx = (page - 1) * pageSize;
    const rows = filtered.slice(startIdx, startIdx + pageSize);
    const selectedIds = state.selectedReportIds || [];

    const pageTitle = mode === "my-reports" ? t("navMyReports") : mode === "assigned" ? t("navAssigned") : t("navAllReports");

    return `
      <div class="page-header">
        <div>
          <h1>${pageTitle}</h1>
          <p>${t("criticalQueueSub")}</p>
        </div>
        <div class="page-actions">
          ${role.permissions.submitReport ? `<button type="button" class="btn btn-teal" data-nav-page="new-report">${ui.icon("plus")}<span>${t("navNewReport")}</span></button>` : ""}
          <button type="button" class="btn btn-secondary" data-action="open-save-view-modal">${t("saveViewBtn")}</button>
        </div>
      </div>
      <div class="saved-views-bar" role="region" aria-label="Saved views">
        ${state.savedViews.map((sv) => `<span style="display:inline-flex;align-items:center;gap:2px">
          <button type="button" class="view-chip ${tf.activeSavedViewId === sv.id ? "is-active" : ""}" data-action="apply-saved-view" data-view-id="${ui.escapeHTML(sv.id)}">${ui.escapeHTML(lang === "en" ? sv.nameEn : sv.nameAr)}</button>
          ${!sv.builtin ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:0 5px;height:24px" data-action="delete-saved-view" data-view-id="${ui.escapeHTML(sv.id)}" aria-label="${t("close")}">×</button>` : ""}
        </span>`).join("")}
      </div>
      <section class="surface">
        <div class="table-toolbar">
          <input type="search" class="input input-sm search-field" data-table-filter="query" value="${ui.escapeHTML(tf.query || "")}" placeholder="${t("tableSearchPlaceholder")}" aria-label="${t("tableSearchPlaceholder")}" />
          <select class="select select-sm" data-table-filter="status" aria-label="${t("filterStatus")}">
            <option value="">${t("allStatuses")}</option>
            ${Jisr.STATUSES.map((s) => `<option value="${ui.escapeHTML(s)}" ${tf.status === s ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.statusLabel(s))}</option>`).join("")}
          </select>
          <select class="select select-sm" data-table-filter="department" aria-label="${t("filterDepartment")}">
            <option value="">${t("allDepartments")}</option>
            ${state.departments.map((d) => `<option value="${ui.escapeHTML(d)}" ${tf.department === d ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.departmentLabel(d))}</option>`).join("")}
          </select>
          <select class="select select-sm" data-table-filter="safety" aria-label="${t("filterSafety")}">
            <option value="">${t("allSafety")}</option>
            <option value="high" ${tf.safety === "high" ? "selected" : ""}>${t("safety").high}</option>
            <option value="medium" ${tf.safety === "medium" ? "selected" : ""}>${t("safety").medium}</option>
            <option value="low" ${tf.safety === "low" ? "selected" : ""}>${t("safety").low}</option>
          </select>
          <select class="select select-sm" data-table-filter="operational" aria-label="${t("filterOperational")}">
            <option value="">${t("allOperational")}</option>
            <option value="critical" ${tf.operational === "critical" ? "selected" : ""}>${t("priority").critical}</option>
            <option value="medium" ${tf.operational === "medium" ? "selected" : ""}>${t("priority").medium}</option>
            <option value="low" ${tf.operational === "low" ? "selected" : ""}>${t("priority").low}</option>
          </select>
          <select class="select select-sm" data-table-filter="regulatory" aria-label="${t("filterRegulatory")}">
            <option value="">${t("allRegulatory")}</option>
            <option value="flagged" ${tf.regulatory === "flagged" ? "selected" : ""}>${t("regOnlyFlagged")}</option>
            <option value="pending" ${tf.regulatory === "pending" ? "selected" : ""}>${t("regOnlyPending")}</option>
          </select>
        </div>
        ${role.permissions.canBulkAction && selectedIds.length ? `
          <div class="bulk-bar">
            <span>${t("bulkSelected", selectedIds.length)}</span>
            <div class="bulk-actions">
              <select id="bulk-status-select" class="select select-sm" aria-label="${t("bulkStatusPlaceholder")}">
                <option value="">${t("bulkStatusPlaceholder")}</option>
                ${Jisr.STATUSES.map((s) => `<option value="${ui.escapeHTML(s)}">${ui.escapeHTML(Jisr.i18n.statusLabel(s))}</option>`).join("")}
              </select>
              <select id="bulk-team-select" class="select select-sm" aria-label="${t("bulkAssignPlaceholder")}">
                <option value="">${t("bulkAssignPlaceholder")}</option>
                <option value="فريق الهندسة الطبية">${ui.escapeHTML(Jisr.i18n.demoText("فريق الهندسة الطبية"))}</option>
                <option value="مكتب اليقظة والتنظيم">${ui.escapeHTML(Jisr.i18n.demoText("مكتب اليقظة والتنظيم"))}</option>
              </select>
              <button type="button" class="btn btn-primary btn-sm" data-action="bulk-apply">${t("bulkApplyBtn")}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="bulk-clear">${t("bulkClearBtn")}</button>
            </div>
          </div>
        ` : ""}
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                ${role.permissions.canBulkAction ? `<th style="width:36px"><input type="checkbox" data-action="toggle-select-all" aria-label="Select all" ${rows.length && rows.every((r) => selectedIds.includes(r.id)) ? "checked" : ""} /></th>` : ""}
                <th>${t("colId")}</th>
                <th>${t("colTitle")}</th>
                <th>${t("colCategory")}</th>
                <th>${t("colDepartment")}</th>
                <th>${t("colSubmitter")}</th>
                <th>${t("colAssigned")}</th>
                <th><button type="button" class="sort-btn" data-action="table-sort" data-sort="priority">${t("colPriority")} ${sortKey === "priority" ? "↓" : ""}</button></th>
                <th><button type="button" class="sort-btn" data-action="table-sort" data-sort="status">${t("colStatus")} ${sortKey === "status" ? "↓" : ""}</button></th>
                <th><button type="button" class="sort-btn" data-action="table-sort" data-sort="createdDesc">${t("colCreated")} ${sortKey === "createdDesc" ? "↓" : ""}</button></th>
                <th><button type="button" class="sort-btn" data-action="table-sort" data-sort="updatedDesc">${t("colUpdated")} ${sortKey === "updatedDesc" ? "↓" : ""}</button></th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((r) => {
                const eff = Jisr.priority.effectiveClassification(r, hasOpenAlert(r));
                const checked = selectedIds.includes(r.id);
                return `<tr class="${checked ? "is-selected" : ""}">
                  ${role.permissions.canBulkAction ? `<td><input type="checkbox" data-action="toggle-select-row" data-report-id="${ui.escapeHTML(r.id)}" ${checked ? "checked" : ""} aria-label="${ui.escapeHTML(r.id)}" /></td>` : ""}
                  <td class="mono">${ui.escapeHTML(r.id)}</td>
                  <td>
                    <button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(r.id)}">${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</button>
                    <span class="cell-sub">${ui.escapeHTML(Jisr.i18n.demoText(r.description).slice(0, 68))}${r.description.length > 68 ? "…" : ""}</span>
                  </td>
                  <td>${ui.escapeHTML(Jisr.i18n.categoryLabel(r.category))}</td>
                  <td>${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))}</td>
                  <td>${ui.escapeHTML(Jisr.i18n.demoText(r.reporter))}</td>
                  <td><span>${ui.escapeHTML(Jisr.i18n.demoText(r.assignedTeam || ""))}</span>${r.assignedTo ? `<span class="cell-sub">${ui.escapeHTML(Jisr.i18n.demoText(r.assignedTo))}</span>` : ""}</td>
                  <td><div class="badge-row">${ui.safetyBadge(eff.safety, true)}${ui.opBadge(eff.operational, true)}${ui.regBadge(eff.regulatoryReview)}</div></td>
                  <td>${ui.statusBadge(r.status)}</td>
                  <td class="muted">${ui.formatDate(r.createdAt, false)}</td>
                  <td class="muted">${ui.relativeTime(r.updatedAt || r.createdAt)}</td>
                </tr>`;
              }).join("") : `<tr><td colspan="${role.permissions.canBulkAction ? 11 : 10}"><div class="empty-state"><strong>${t("noReportsTitle")}</strong><p>${t("noReportsCopy")}</p></div></td></tr>`}
            </tbody>
          </table>
        </div>
        ${filtered.length ? `
          <div class="pagination-bar">
            <span>${t("paginationInfo", startIdx + 1, Math.min(startIdx + pageSize, filtered.length), filtered.length)}</span>
            <div class="pagination-controls">
              <button type="button" class="btn btn-secondary btn-sm" data-action="table-page" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>${t("prevPage")}</button>
              <span class="mono">${page} / ${totalPages}</span>
              <button type="button" class="btn btn-secondary btn-sm" data-action="table-page" data-page="${page + 1}" ${page >= totalPages ? "disabled" : ""}>${t("nextPage")}</button>
            </div>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderReportDetail(state, reportId) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) {
      return `<div class="surface"><div class="empty-state"><strong>${t("noReportsTitle")}</strong><p>${t("noReportsCopy")}</p><button type="button" class="btn btn-primary" data-nav-page="overview">${t("navOverview")}</button></div></div>`;
    }

    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const asset = Jisr.registry.getAssetById(state.assets, report.assetId);
    const hasOpen = Boolean(report.assetId && Jisr.registry.hasOpenAlertForAsset(report.assetId, state.alerts, state.assets));
    const eff = Jisr.priority.effectiveClassification(report, hasOpen);
    const auto = eff.auto;
    const ov = report.overrides || {};
    const liaison = report.liaison || { decision: "pending", reason: "", awarenessAt: report.createdAt, reportedAt: "", ncmdrRef: "", decidedBy: "", decidedAt: "" };
    const elapsed = ui.daysElapsedSince(liaison.awarenessAt || report.createdAt);
    const related = state.reports.filter((r) => r.id !== report.id && ((report.assetId && r.assetId === report.assetId) || r.department === report.department)).slice(0, 4);
    const ev = report.evidence || {};
    const yesNo = (v) => v === "yes" ? t("yes") : v === "no" ? t("no") : v === "unsure" ? t("unsure") : v === "not_applicable" ? t("notApplicable") : t("unspecified");

    // Unified chronological timeline
    const timeline = [];
    (report.statusEvents || []).forEach((s) => timeline.push({ at: s.at, text: `${t("statusLabel")}: ${Jisr.i18n.statusLabel(s.status)}` }));
    ["safety", "operational", "regulatoryReview"].forEach((axis) => {
      if (ov[axis]) timeline.push({ at: ov[axis].at, text: t("overrideAudit", Jisr.i18n.demoText(ov[axis].by), ui.formatDate(ov[axis].at), Jisr.i18n.demoText(ov[axis].reason)) });
    });
    if (liaison.decidedAt) {
      timeline.push({ at: liaison.decidedAt, text: `${t("liaisonDecision")[liaison.decision]} — ${t("decidedMeta", liaison.decidedBy, ui.formatDate(liaison.decidedAt))}${liaison.reason ? ` (${liaison.reason})` : ""}` });
    }
    (report.replies || []).forEach((rep) => timeline.push({ at: rep.at, text: `${rep.author ? `${Jisr.i18n.demoText(rep.author)}: ` : ""}${Jisr.i18n.demoText(rep.text)}` }));
    timeline.sort((a, b) => new Date(b.at) - new Date(a.at));

    const idAttr = ui.escapeHTML(report.id);

    return `
      <div class="page-header">
        <div>
          <div class="badge-row" style="margin-bottom:6px">
            <span class="mono muted" style="font-size:12px">${idAttr}</span>
            ${ui.safetyBadge(eff.safety)}
            ${ui.opBadge(eff.operational)}
            ${ui.regBadge(eff.regulatoryReview)}
            ${ui.statusBadge(report.status)}
          </div>
          <h1>${ui.escapeHTML(ui.reportDeviceTitle(report, state.assets))}</h1>
          <p>${ui.escapeHTML(Jisr.i18n.departmentLabel(report.department))} · ${ui.escapeHTML(Jisr.i18n.categoryLabel(report.category))} · ${ui.formatDate(report.createdAt)}</p>
        </div>
        <div class="page-actions">
          ${role.permissions.canLiaisonDecide ? `<button type="button" class="btn btn-primary" data-action="open-draft-modal" data-report-id="${idAttr}">${ui.icon("copy")}<span>${t("liaisonPrepareBtn")}</span></button>` : ""}
          <button type="button" class="btn btn-secondary" data-nav-page="${role.permissions.allReports ? "all-reports" : "my-reports"}">${t("back")}</button>
        </div>
      </div>

      <div class="case-grid" data-report-id="${idAttr}">
        <div class="stack">
          <section class="surface surface-pad stack">
            <h2 style="font-size:15px;margin:0">${t("caseOverviewTitle")}</h2>
            <p style="margin:0;line-height:1.75;color:var(--ink-primary)">${ui.escapeHTML(Jisr.i18n.demoText(report.description))}</p>
            <dl class="review-dl">
              <div><dt>${t("assetPickerLabel")}</dt><dd>${asset ? ui.escapeHTML(t("assetMeta", asset)) : ui.escapeHTML(report.equipmentNumber || t("unspecified"))}</dd></div>
              <div><dt>${t("reporter")}</dt><dd>${ui.escapeHTML(Jisr.i18n.demoText(report.reporter))} · ${ui.escapeHTML(report.extension)}</dd></div>
              <div><dt>${t("caseAssignedTeamLabel")}</dt><dd>${ui.escapeHTML(Jisr.i18n.demoText(report.assignedTeam || t("unspecified")))}${report.assignedTo ? ` — ${ui.escapeHTML(Jisr.i18n.demoText(report.assignedTo))}` : ""}</dd></div>
              <div><dt>${t("colUpdated")}</dt><dd>${ui.formatDate(report.updatedAt || report.createdAt)}</dd></div>
            </dl>
            ${report.attachments && report.attachments.length ? `<div><strong style="font-size:12px">${t("attachmentsLabel")}</strong><div class="badge-row" style="margin-top:6px">${report.attachments.map((att) => `<span class="badge badge-info badge-nodot">${ui.escapeHTML(att)}</span>`).join("")}</div></div>` : ""}
          </section>

          <section class="surface surface-pad stack">
            <h2 style="font-size:15px;margin:0">${t("caseAnswersTitle")}</h2>
            <dl class="review-dl">
              <div><dt>${lang === "en" ? "Care stopped / safety at risk" : "توقف الرعاية أو خطر السلامة"}</dt><dd>${yesNo(report.careStopped)}</dd></div>
              <div><dt>${lang === "en" ? "Replacement available" : "توفر جهاز بديل"}</dt><dd>${yesNo(report.replacement)}</dd></div>
              <div><dt>${lang === "en" ? "Patient or staff harm" : "أذى مريض أو موظف"}</dt><dd>${yesNo(report.harm)}</dd></div>
              <div><dt>${lang === "en" ? "Wrong output / doses" : "نتائج أو جرعات غير صحيحة"}</dt><dd>${yesNo(report.wrongOutput)}</dd></div>
              <div><dt>${lang === "en" ? "Electrical / fire / contamination" : "خطر كهربائي أو حريق أو تلوث"}</dt><dd>${yesNo(report.hazard)}</dd></div>
              <div><dt>${t("failedTestLabel")}</dt><dd>${report.failedRequiredTest ? t("yes") : t("no")}</dd></div>
            </dl>
            ${(ev.ack || ev.presentPersons || ev.devicePreserved) ? `
              <div class="notice-banner is-danger">
                ${ui.icon("shield")}
                <div>
                  <strong>${t("evidenceSectionEng")}</strong><br/>
                  <span>${ev.ack ? t("evidenceAckedTag") : ""} ${ev.devicePreserved ? `· ${t("evidencePreservedLabel")}: ${yesNo(ev.devicePreserved)}` : ""} ${ev.presentPersons ? `· ${t("evidencePresentLabel")}: ${ui.escapeHTML(ev.presentPersons)}` : ""}</span>
                </div>
              </div>
            ` : ""}
          </section>

          <section class="surface surface-pad stack">
            <h2 style="font-size:15px;margin:0">${t("caseConversationTitle")}</h2>
            ${(report.replies && report.replies.length) ? report.replies.map((rep) => `
              <div class="comment-item">
                <div class="comment-head"><strong>${ui.escapeHTML(Jisr.i18n.demoText(rep.author || t("navAllReports")))}</strong><span>${ui.formatDate(rep.at)}</span></div>
                <p>${ui.escapeHTML(Jisr.i18n.demoText(rep.text))}</p>
              </div>
            `).join("") : `<p class="muted" style="margin:0;font-size:12.5px">${t("noRepliesYet")}</p>`}
            <form data-action="case-reply" class="stack" style="margin-top:6px">
              <div class="field">
                <label for="case-reply-input">${t("replyLabel")}</label>
                <p class="field-hint">${t("patientDataHint")}</p>
                <textarea id="case-reply-input" class="textarea" name="reply" rows="2" maxlength="400" placeholder="${t("replyPlaceholder")}" required></textarea>
              </div>
              <div><button type="submit" class="btn btn-primary btn-sm">${t("addReplyBtn")}</button></div>
            </form>
          </section>

          <section class="surface surface-pad stack">
            <h2 style="font-size:15px;margin:0">${t("caseTimelineTitle")}</h2>
            <ul class="timeline-list">
              ${timeline.map((item) => `<li class="timeline-item"><span>${ui.escapeHTML(item.text)}</span><span class="timeline-time">${ui.formatDate(item.at)}</span></li>`).join("")}
            </ul>
          </section>

          <section class="surface surface-pad stack">
            <h2 style="font-size:15px;margin:0">${t("caseRelatedTitle")}</h2>
            ${related.length ? related.map((rel) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-subtle)">
              <button type="button" class="row-link" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(rel.id)}">${ui.escapeHTML(rel.id)} — ${ui.escapeHTML(ui.reportDeviceTitle(rel, state.assets))}</button>
              ${ui.statusBadge(rel.status)}
            </div>`).join("") : `<p class="muted" style="margin:0;font-size:12.5px">${t("noRelatedReports")}</p>`}
          </section>
        </div>

        <aside class="stack">
          ${role.permissions.canUpdateStatus ? `
            <section class="surface surface-pad stack">
              <h2 style="font-size:14.5px;margin:0">${t("caseMetaTitle")}</h2>
              <div class="field">
                <label for="case-status-select">${t("statusLabel")}</label>
                <select id="case-status-select" class="select" data-action="case-status">
                  ${Jisr.STATUSES.map((s) => `<option value="${ui.escapeHTML(s)}" ${report.status === s ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.statusLabel(s))}</option>`).join("")}
                </select>
              </div>
              <form data-action="case-assign" class="stack">
                <div class="field">
                  <label for="case-team">${t("caseAssignedTeamLabel")}</label>
                  <select id="case-team" class="select" name="assignedTeam">
                    <option value="فريق الهندسة الطبية" ${report.assignedTeam === "فريق الهندسة الطبية" ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.demoText("فريق الهندسة الطبية"))}</option>
                    <option value="مكتب اليقظة والتنظيم" ${report.assignedTeam === "مكتب اليقظة والتنظيم" ? "selected" : ""}>${ui.escapeHTML(Jisr.i18n.demoText("مكتب اليقظة والتنظيم"))}</option>
                  </select>
                </div>
                <div class="field">
                  <label for="case-owner">${t("caseAssignedToLabel")}</label>
                  <input id="case-owner" class="input" name="assignedTo" value="${ui.escapeHTML(report.assignedTo || "")}" placeholder="${t("caseAssignedToPlaceholder")}" />
                </div>
                <button type="submit" class="btn btn-secondary btn-sm">${t("save")}</button>
              </form>
              <label class="check-box-row">
                <input type="checkbox" data-action="case-failed-test" ${report.failedRequiredTest ? "checked" : ""} />
                <span>${t("failedTestLabel")}</span>
              </label>
            </section>
          ` : ""}

          <section class="surface surface-pad stack">
            <h2 style="font-size:14.5px;margin:0">${t("originalAuto")}</h2>
            <div class="badge-row">
              ${ui.safetyBadge(auto.safety)}
              ${ui.opBadge(auto.operational)}
              ${auto.regulatoryReview ? ui.regBadge(true) : `<span class="badge badge-neutral">${ui.escapeHTML(t("regReviewNotNeeded"))}</span>`}
            </div>
            <p class="field-hint">${ui.formatReasons(auto.reasons.safety)} · ${ui.formatReasons(auto.reasons.operational)}${auto.reasons.regulatory.length ? ` · ${ui.formatReasons(auto.reasons.regulatory)}` : ""}</p>
            ${ov.safety ? `<div class="notice-banner is-warn" style="padding:8px 10px">${ui.escapeHTML(t("axisSafetyFull"))}: ${ui.escapeHTML(t("overrideAudit", Jisr.i18n.demoText(ov.safety.by), ui.formatDate(ov.safety.at), Jisr.i18n.demoText(ov.safety.reason)))}</div>` : ""}
            ${ov.operational ? `<div class="notice-banner is-warn" style="padding:8px 10px">${ui.escapeHTML(t("axisOperationalFull"))}: ${ui.escapeHTML(t("overrideAudit", Jisr.i18n.demoText(ov.operational.by), ui.formatDate(ov.operational.at), Jisr.i18n.demoText(ov.operational.reason)))}</div>` : ""}
            ${ov.regulatoryReview ? `<div class="notice-banner is-warn" style="padding:8px 10px">${ui.escapeHTML(t("axisRegulatory"))}: ${ui.escapeHTML(t("overrideAudit", Jisr.i18n.demoText(ov.regulatoryReview.by), ui.formatDate(ov.regulatoryReview.at), Jisr.i18n.demoText(ov.regulatoryReview.reason)))}</div>` : ""}
            ${role.permissions.canOverride ? `
              <form data-action="case-override" class="stack" style="padding-top:10px;border-top:1px solid var(--border-subtle)">
                <strong style="font-size:12.5px">${t("overrideSectionTitle")}</strong>
                <div class="field">
                  <label>${t("overrideSafety")}</label>
                  <select class="select select-sm" name="safety">
                    <option value="auto" ${!ov.safety ? "selected" : ""}>${t("autoOption", t("safety")[auto.safety])}</option>
                    <option value="high" ${ov.safety?.value === "high" ? "selected" : ""}>${t("safety").high}</option>
                    <option value="medium" ${ov.safety?.value === "medium" ? "selected" : ""}>${t("safety").medium}</option>
                    <option value="low" ${ov.safety?.value === "low" ? "selected" : ""}>${t("safety").low}</option>
                  </select>
                </div>
                <div class="field">
                  <label>${t("overrideOperational")}</label>
                  <select class="select select-sm" name="operational">
                    <option value="auto" ${!ov.operational ? "selected" : ""}>${t("autoOption", t("priority")[auto.operational])}</option>
                    <option value="critical" ${ov.operational?.value === "critical" ? "selected" : ""}>${t("priority").critical}</option>
                    <option value="medium" ${ov.operational?.value === "medium" ? "selected" : ""}>${t("priority").medium}</option>
                    <option value="low" ${ov.operational?.value === "low" ? "selected" : ""}>${t("priority").low}</option>
                  </select>
                </div>
                <div class="field">
                  <label>${t("overrideRegulatory")}</label>
                  <select class="select select-sm" name="regulatoryReview">
                    <option value="auto" ${!ov.regulatoryReview ? "selected" : ""}>${t("autoOption", auto.regulatoryReview ? t("regOptionTrue") : t("regOptionFalse"))}</option>
                    <option value="true" ${ov.regulatoryReview?.value === true ? "selected" : ""}>${t("regOptionTrue")}</option>
                    <option value="false" ${ov.regulatoryReview?.value === false ? "selected" : ""}>${t("regOptionFalse")}</option>
                  </select>
                </div>
                <input class="input input-sm" name="by" placeholder="${t("overrideByPlaceholder")}" aria-label="${t("overrideByLabel")}" value="${ui.escapeHTML(lang === "en" ? role.userNameEn : role.userNameAr)}" />
                <input class="input input-sm" name="reason" placeholder="${t("overrideReasonPlaceholder")}" aria-label="${t("overrideReasonLabel")}" />
                <div style="display:flex;gap:8px">
                  <button type="submit" class="btn btn-primary btn-sm" style="flex:1">${t("overrideSaveBtn")}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="case-override-reset">${t("overrideResetBtn")}</button>
                </div>
              </form>
            ` : ""}
          </section>

          <section class="surface surface-pad stack">
            <h2 style="font-size:14.5px;margin:0">${t("caseDecisionTitle")}</h2>
            <div class="notice-banner is-warn" style="padding:9px 11px">
              ${ui.icon("clock")}
              <div><strong>${t("daysSinceAwareness", elapsed)}</strong><br/><span>${t("mdsReq11Note")}</span></div>
            </div>
            ${role.permissions.canLiaisonDecide ? `
              <form data-action="liaison-decision" class="stack">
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
                  <textarea class="textarea" style="min-height:66px" name="reason" placeholder="${t("liaisonReasonPlaceholder")}">${ui.escapeHTML(liaison.reason || "")}</textarea>
                </div>
                <div class="form-grid">
                  <div class="field"><label>${t("liaisonAwarenessLabel")}</label><input type="date" class="input input-sm" name="awarenessAt" value="${ui.escapeHTML(ui.toDateInputValue(liaison.awarenessAt || report.createdAt))}" /></div>
                  <div class="field"><label>${t("liaisonReportedAtLabel")}</label><input type="date" class="input input-sm" name="reportedAt" value="${ui.escapeHTML(ui.toDateInputValue(liaison.reportedAt))}" /></div>
                  <div class="field"><label>${t("liaisonRefLabel")}</label><input type="text" class="input input-sm" name="ncmdrRef" value="${ui.escapeHTML(liaison.ncmdrRef || "")}" placeholder="${t("liaisonRefPlaceholder")}" /></div>
                  <div class="field"><label>${t("liaisonDecidedByLabel")}</label><input type="text" class="input input-sm" name="decidedBy" value="${ui.escapeHTML(liaison.decidedBy || (lang === "en" ? role.userNameEn : role.userNameAr))}" placeholder="${t("liaisonDecidedByPlaceholder")}" /></div>
                </div>
                <button type="submit" class="btn btn-teal btn-sm">${t("liaisonSaveBtn")}</button>
              </form>
            ` : `
              <p style="margin:0;font-size:13px"><strong>${ui.escapeHTML(t("liaisonDecision")[liaison.decision || "pending"])}</strong></p>
              ${liaison.decidedAt ? `<p class="field-hint">${ui.escapeHTML(t("decidedMeta", liaison.decidedBy, ui.formatDate(liaison.decidedAt)))} — ${ui.escapeHTML(liaison.reason)}</p>` : ""}
            `}
          </section>
        </aside>
      </div>
    `;
  }

  Jisr.views.needsEvidenceGuidance = needsEvidenceGuidance;
  Jisr.views.renderNewReport = renderNewReport;
  Jisr.views.renderReportsTable = renderReportsTable;
  Jisr.views.renderReportDetail = renderReportDetail;
})();
