(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  const STAGE_ORDER = ["trigger", "conditions", "assignment", "action", "approval", "completion"];

  function renderWorkflows(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const selectedWf = state.workflows.find((w) => w.id === state.selectedWorkflowId) || state.workflows.find((w) => w.active) || state.workflows[0];
    const selectedStageKey = state.selectedStageKey || "trigger";
    const stage = selectedWf.stages[selectedStageKey] || selectedWf.stages.trigger;
    const arrow = lang === "en" ? "→" : "←";

    return `
      <div class="page-header">
        <div>
          <h1>${t("workflowsHeading")}</h1>
          <p>${t("workflowsSub")}</p>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-teal" data-action="wf-create">${ui.icon("plus")}<span>${t("wfNewBtn")}</span></button>
        </div>
      </div>

      <div class="saved-views-bar" style="margin-bottom:16px">
        ${state.workflows.map((w) => `
          <button type="button" class="view-chip ${w.id === selectedWf.id ? "is-active" : ""}" data-action="wf-select" data-wf-id="${ui.escapeHTML(w.id)}">
            <span>${ui.escapeHTML(lang === "en" ? w.nameEn : w.nameAr)}</span>
            ${w.active ? `<span class="badge badge-success badge-nodot" style="padding:1px 6px;font-size:10px">${t("wfActiveTag")}</span>` : ""}
          </button>
        `).join("")}
      </div>

      <section class="surface surface-pad stack" data-wf-id="${ui.escapeHTML(selectedWf.id)}">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px">
          <div>
            <h2 style="font-size:17px;margin:0 0 4px">${ui.escapeHTML(lang === "en" ? selectedWf.nameEn : selectedWf.nameAr)}</h2>
            <p class="muted" style="margin:0;font-size:12.5px">${ui.escapeHTML(lang === "en" ? selectedWf.descriptionEn : selectedWf.descriptionAr)}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            ${selectedWf.active
              ? `<span class="badge badge-success">${t("wfActiveTag")}</span>`
              : `<button type="button" class="btn btn-primary btn-sm" data-action="wf-activate" data-wf-id="${ui.escapeHTML(selectedWf.id)}">${t("wfActivateBtn")}</button>`}
          </div>
        </div>

        <div class="workflow-pipeline" role="tablist" aria-label="Workflow stages">
          ${STAGE_ORDER.map((key, idx) => {
            const st = selectedWf.stages[key];
            return `${idx > 0 ? `<span class="wf-arrow" aria-hidden="true">${arrow}</span>` : ""}
            <button type="button" class="wf-stage-node ${key === selectedStageKey ? "is-selected" : ""}" data-action="wf-select-stage" data-stage="${key}" role="tab" aria-selected="${key === selectedStageKey}">
              <span class="wf-stage-step">${ui.escapeHTML(t("wfStageNames")[key])}</span>
              <strong>${ui.escapeHTML(lang === "en" ? st.titleEn : st.titleAr)}</strong>
              <small>${ui.escapeHTML(lang === "en" ? st.detailEn : st.detailAr)}</small>
            </button>`;
          }).join("")}
        </div>

        <div class="dash-grid">
          <form data-action="wf-save-stage" class="choice-card stack" style="background:var(--bg-surface)">
            <h3 style="font-size:14.5px;margin:0">${t("wfInspectorTitle")} — ${ui.escapeHTML(t("wfStageNames")[selectedStageKey])}</h3>
            <input type="hidden" name="wfId" value="${ui.escapeHTML(selectedWf.id)}" />
            <input type="hidden" name="stageKey" value="${ui.escapeHTML(selectedStageKey)}" />
            <div class="form-grid">
              <div class="field"><label>Title (AR)</label><input class="input input-sm" name="titleAr" value="${ui.escapeHTML(stage.titleAr)}" required /></div>
              <div class="field"><label>Title (EN)</label><input class="input input-sm" name="titleEn" value="${ui.escapeHTML(stage.titleEn)}" required /></div>
              <div class="field field-full"><label>Details (AR)</label><textarea class="textarea" style="min-height:60px" name="detailAr">${ui.escapeHTML(stage.detailAr)}</textarea></div>
              <div class="field field-full"><label>Details (EN)</label><textarea class="textarea" style="min-height:60px" name="detailEn">${ui.escapeHTML(stage.detailEn)}</textarea></div>
              <div class="field"><label>${lang === "en" ? "Default Assignment Team (AR)" : "فريق الإسناد الافتراضي"}</label><input class="input input-sm" name="defaultTeamAr" value="${ui.escapeHTML(selectedWf.assignmentRule?.defaultTeamAr || "")}" /></div>
              <div class="field"><label>${lang === "en" ? "Escalation Team (AR)" : "فريق التصعيد"}</label><input class="input input-sm" name="escalationTeamAr" value="${ui.escapeHTML(selectedWf.assignmentRule?.escalationTeamAr || "")}" /></div>
              <div class="field field-full"><label>${lang === "en" ? "Notifications & Escalation Policy" : "سياسة الإشعارات والتصعيد"}</label><input class="input input-sm" name="notifications" value="${ui.escapeHTML(lang === "en" ? selectedWf.notificationsEn : selectedWf.notificationsAr)}" /></div>
            </div>
            <div>
              <strong style="display:block;font-size:12.5px;margin-bottom:6px">${t("wfSlaTitle")}</strong>
              <div class="form-grid" style="grid-template-columns:repeat(4,1fr)">
                <div class="field"><label>${t("safety").high}</label><input type="number" min="1" class="input input-sm mono" name="slaHigh" value="${selectedWf.slaHours?.highSafety || 2}" /></div>
                <div class="field"><label>${t("priority").critical}</label><input type="number" min="1" class="input input-sm mono" name="slaCritical" value="${selectedWf.slaHours?.critical || 4}" /></div>
                <div class="field"><label>${t("priority").medium}</label><input type="number" min="1" class="input input-sm mono" name="slaMedium" value="${selectedWf.slaHours?.medium || 24}" /></div>
                <div class="field"><label>${t("priority").low}</label><input type="number" min="1" class="input input-sm mono" name="slaLow" value="${selectedWf.slaHours?.low || 72}" /></div>
              </div>
            </div>
            <div><button type="submit" class="btn btn-primary btn-sm">${t("save")}</button></div>
          </form>

          <div class="choice-card stack" style="background:var(--bg-surface)">
            <h3 style="font-size:14.5px;margin:0">${t("wfQuestionsTitle")}</h3>
            <div class="stack" style="gap:8px">
              ${(selectedWf.questions || []).map((q) => `
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:9px 11px;border:1px solid var(--border-subtle);border-radius:8px;background:var(--bg-subtle)">
                  <div>
                    <strong style="font-size:12.5px">${ui.escapeHTML(lang === "en" ? q.labelEn : q.labelAr)}</strong>
                    <div class="badge-row" style="margin-top:4px">${(q.options || []).map((o) => `<span class="badge badge-neutral badge-nodot">${ui.escapeHTML(o)}</span>`).join("")}${q.core ? `<span class="badge badge-info badge-nodot">Core</span>` : ""}</div>
                  </div>
                  ${!q.core ? `<button type="button" class="btn btn-ghost btn-sm" data-action="wf-remove-question" data-wf-id="${ui.escapeHTML(selectedWf.id)}" data-q-id="${ui.escapeHTML(q.id)}" aria-label="${t("close")}">×</button>` : ""}
                </div>
              `).join("")}
            </div>
            <form data-action="wf-add-question" class="stack" style="gap:8px;padding-top:8px;border-top:1px solid var(--border-subtle)">
              <input type="hidden" name="wfId" value="${ui.escapeHTML(selectedWf.id)}" />
              <input class="input input-sm" name="label" placeholder="${t("wfQuestionTextPlaceholder")}" required />
              <input class="input input-sm" name="options" placeholder="${t("wfQuestionOptionsPlaceholder")}" required />
              <button type="submit" class="btn btn-secondary btn-sm">${ui.icon("plus")}<span>${t("wfAddQuestionBtn")}</span></button>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function renderDepartments(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const hasOpenAlert = (r) => Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));

    return `
      <div class="page-header">
        <div>
          <h1>${t("departmentsHeading")}</h1>
          <p>${t("departmentsSub")}</p>
        </div>
      </div>
      ${role.permissions.admin ? `
        <form data-action="dept-add" class="surface surface-pad" style="display:flex;gap:10px;margin-bottom:16px">
          <input class="input" name="name" placeholder="${t("deptAddPlaceholder")}" required style="flex:1" />
          <button type="submit" class="btn btn-teal">${ui.icon("plus")}<span>${t("deptAddBtn")}</span></button>
        </form>
      ` : ""}
      <div class="kpi-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
        ${state.departments.map((dept) => {
          const deptReports = state.reports.filter((r) => r.department === dept);
          const openCount = deptReports.filter((r) => r.status !== "تم الإصلاح").length;
          const highCount = deptReports.filter((r) => r.status !== "تم الإصلاح" && Jisr.priority.effectiveClassification(r, hasOpenAlert(r)).safety === "high").length;
          const assetCount = state.assets.filter((a) => a.department === dept).length;
          return `<article class="surface surface-pad stack" style="gap:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <strong style="font-size:14.5px">${ui.escapeHTML(Jisr.i18n.departmentLabel(dept))}</strong>
              ${highCount ? `<span class="badge badge-danger">${highCount} ${t("safety").high}</span>` : ""}
            </div>
            <div class="badge-row">
              <span class="badge badge-neutral badge-nodot">${t("deptOpenCount", openCount)}</span>
              <span class="badge badge-info badge-nodot">${t("deptAssetsCount", assetCount)}</span>
            </div>
            <div>
              <button type="button" class="link-btn" data-action="filter-dept-reports" data-dept="${ui.escapeHTML(dept)}">${t("viewAll")} →</button>
            </div>
          </article>`;
        }).join("")}
      </div>
    `;
  }

  function renderAdmin(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();
    const tab = state.adminTab || "roles";
    const permKeys = [
      "submitReport", "allReports", "liaisonQueue", "safetyAlerts", "workflows", "departments", "analytics", "canOverride", "canUpdateStatus", "canLiaisonDecide"
    ];

    return `
      <div class="page-header">
        <div>
          <h1>${t("adminHeading")}</h1>
          <p>${t("adminSub")}</p>
        </div>
      </div>
      <div style="margin-bottom:14px">
        <div class="tab-strip" role="tablist">
          <button type="button" class="tab-btn ${tab === "roles" ? "is-active" : ""}" data-action="set-admin-tab" data-tab="roles">${t("adminTabRoles")}</button>
          <button type="button" class="tab-btn ${tab === "registry" ? "is-active" : ""}" data-action="set-admin-tab" data-tab="registry">${t("adminTabRegistry")} (${state.assets.length})</button>
        </div>
      </div>
      ${tab === "roles" ? `
        <section class="surface">
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Role</th>
                  ${permKeys.map((pk) => `<th class="mono" style="font-size:10.5px">${pk}</th>`).join("")}
                </tr>
              </thead>
              <tbody>
                ${state.roles.map((r) => `<tr>
                  <td><strong>${ui.escapeHTML(lang === "en" ? r.nameEn : r.nameAr)}</strong><span class="cell-sub">${ui.escapeHTML(lang === "en" ? r.scopeEn : r.scopeAr)}</span></td>
                  ${permKeys.map((pk) => `<td><input type="checkbox" data-action="toggle-role-perm" data-role-id="${ui.escapeHTML(r.id)}" data-perm="${pk}" ${r.permissions[pk] ? "checked" : ""} ${r.id === "admin" ? "disabled" : ""} aria-label="${r.id} ${pk}" /></td>`).join("")}
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </section>
      ` : `
        <div class="stack">
          <section class="surface surface-pad">
            <details>
              <summary style="cursor:pointer;font-weight:700;font-size:13.5px;color:var(--accent-teal)">${t("assetAddTitle")}</summary>
              <form data-action="add-asset" class="form-grid" style="margin-top:12px">
                <div class="field"><label>Asset ID *</label><input class="input input-sm" name="assetId" required placeholder="AST-NEW-01" /></div>
                <div class="field"><label>${t("department")} *</label><select class="select select-sm" name="department" required>${state.departments.map((d) => `<option value="${ui.escapeHTML(d)}">${ui.escapeHTML(Jisr.i18n.departmentLabel(d))}</option>`).join("")}</select></div>
                <div class="field"><label>Name (AR) *</label><input class="input input-sm" name="nameAr" required /></div>
                <div class="field"><label>Name (EN) *</label><input class="input input-sm" name="nameEn" required /></div>
                <div class="field"><label>${t("categoryLabel")} *</label><select class="select select-sm" name="category" required>${Jisr.priority.CATEGORIES.map((c) => `<option value="${c}">${ui.escapeHTML(Jisr.i18n.categoryLabel(c))}</option>`).join("")}</select></div>
                <div class="field"><label>${t("alertMfgLabel")} *</label><input class="input input-sm" name="manufacturer" required placeholder="Demo Medical Co." /></div>
                <div class="field"><label>${t("alertModelLabel")} *</label><input class="input input-sm" name="model" required placeholder="DemoModel 100" /></div>
                <div class="field"><label>Serial *</label><input class="input input-sm" name="serial" required placeholder="DM-2026-999" /></div>
                <div class="field-full"><button type="submit" class="btn btn-primary btn-sm">${t("save")}</button></div>
              </form>
            </details>
          </section>
          <section class="surface">
            <div class="table-scroll">
              <table class="data-table">
                <thead><tr><th>ID</th><th>${t("colTitle")}</th><th>${t("colDepartment")}</th><th>${t("colCategory")}</th><th>${t("alertMfgLabel")}</th><th>${t("alertModelLabel")}</th><th>Serial</th></tr></thead>
                <tbody>
                  ${state.assets.map((a) => `<tr>
                    <td class="mono">${ui.escapeHTML(a.assetId)}</td>
                    <td><strong>${ui.escapeHTML(Jisr.registry.assetDisplayName(a, lang))}</strong></td>
                    <td>${ui.escapeHTML(Jisr.i18n.departmentLabel(a.department))}</td>
                    <td>${ui.escapeHTML(Jisr.i18n.categoryLabel(a.category))}</td>
                    <td>${ui.escapeHTML(a.manufacturer)}</td>
                    <td>${ui.escapeHTML(a.model)}</td>
                    <td class="mono">${ui.escapeHTML(a.serial)}</td>
                  </tr>`).join("")}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      `}
    `;
  }

  Jisr.views.renderWorkflows = renderWorkflows;
  Jisr.views.renderDepartments = renderDepartments;
  Jisr.views.renderAdmin = renderAdmin;
})();
