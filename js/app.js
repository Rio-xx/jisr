(() => {
  "use strict";

  const Jisr = window.Jisr;
  const { getLang, setLang, t } = Jisr.i18n;
  const store = Jisr.store;
  const ui = Jisr.ui;

  const rootEl = document.getElementById("app-root");
  const modalRoot = document.getElementById("modal-root");
  const toastRegion = document.getElementById("toast-region");

  function freshWizard(activeRole, workflows, roles) {
    const activeWf = workflows.find((w) => w.active) || workflows[0];
    const role = Jisr.workflows.getRoleConfig(roles, activeRole);
    return {
      step: 1,
      workflowId: activeWf.id,
      department: "",
      assetSearch: "",
      assetSelection: "",
      assetId: null,
      equipment: "",
      equipmentNumber: "",
      category: "",
      reporter: getLang() === "en" ? role.userNameEn : role.userNameAr,
      extension: "",
      description: "",
      careStopped: "",
      replacement: "",
      harm: "",
      wrongOutput: "",
      hazard: "",
      customAnswers: {},
      attachments: [],
      additionalNotes: "",
      evidenceAck: false,
      presentPersons: "",
      devicePreserved: "",
      submittedReportId: null
    };
  }

  const initialWorkflows = store.getWorkflows();
  const initialRoles = store.getRoles();

  const state = {
    theme: store.getTheme(),
    sidebarCollapsed: store.getSidebarCollapsed(),
    mobileNavOpen: false,
    activeRole: "engineering", // default enterprise view, switchable to all 4 roles
    route: { page: "overview", id: null },
    openPopover: null,
    globalSearch: "",
    searchFocused: false,
    liaisonTab: "pending",
    adminTab: "roles",
    selectedWorkflowId: (initialWorkflows.find((w) => w.active) || initialWorkflows[0]).id,
    selectedStageKey: "trigger",
    tableFilters: {
      query: "",
      status: "",
      department: "",
      safety: "",
      operational: "",
      regulatory: "",
      onlyOpen: false,
      sortBy: "priority",
      page: 1,
      activeSavedViewId: "sv-all"
    },
    selectedReportIds: [],
    analyticsFilters: { range: "all", department: "" },
    reports: store.getReports(),
    assets: store.getAssets(),
    alerts: store.getAlerts(),
    workflows: initialWorkflows,
    departments: store.getDepartments(),
    roles: initialRoles,
    savedViews: store.getSavedViews(),
    readNotifs: store.getReadNotifs(),
    wizard: null
  };
  state.activeRole = "clinician";
  state.wizard = freshWizard(state.activeRole, state.workflows, state.roles);

  function toast(message, type = "") {
    if (!toastRegion) return;
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    toastRegion.append(node);
    window.setTimeout(() => node.remove(), 3600);
  }

  function applyDocumentChrome() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = state.theme;
    document.title = t("pageTitle");
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("metaDescription"));
    rootEl.classList.toggle("is-collapsed", state.sidebarCollapsed);
    rootEl.classList.toggle("is-mobile-open", state.mobileNavOpen);
  }

  function scanPatientData(text) {
    const raw = String(text ?? "");
    const found = [];
    if (/\b\d{10}\b/.test(raw) || /(?:^|[^\u0660-\u0669])[\u0660-\u0669]{10}(?:$|[^\u0660-\u0669])/.test(raw)) {
      found.push(t("patientGuardTenDigits"));
    }
    const keywords = [
      { label: "رقم الملف", pattern: /رقم\s*الملف/ },
      { label: "رقم المريض", pattern: /رقم\s*المريض/ },
      { label: "اسم المريض", pattern: /اسم\s*المريض/ },
      { label: "سجل طبي", pattern: /سجل\s*طبي/ },
      { label: "MRN", pattern: /\bmrn\b/i },
      { label: "patient name", pattern: /\bpatient\s+name\b/i }
    ];
    keywords.forEach((kw) => { if (kw.pattern.test(raw)) found.push(kw.label); });
    return found;
  }

  function closeModal() {
    if (modalRoot) modalRoot.innerHTML = "";
    document.removeEventListener("keydown", modalKeyHandler);
  }

  function modalKeyHandler(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
    }
  }

  function openModal(html, onBind) {
    if (!modalRoot) return;
    modalRoot.innerHTML = `<div class="modal-backdrop" role="presentation">${html}</div>`;
    document.addEventListener("keydown", modalKeyHandler);
    const backdrop = modalRoot.querySelector(".modal-backdrop");
    backdrop?.addEventListener("click", (ev) => { if (ev.target === backdrop) closeModal(); });
    if (typeof onBind === "function") onBind(modalRoot);
  }

  function showPatientDataDialog(matches, focusTarget, onContinue) {
    openModal(`
      <div class="modal-dialog is-danger" role="dialog" aria-modal="true" aria-labelledby="pd-title">
        <h2 id="pd-title">${t("patientGuardTitle")}</h2>
        <p class="muted" style="font-size:13px">${t("patientGuardBody")}</p>
        <div class="notice-banner is-danger" style="margin:12px 0">${ui.escapeHTML(t("patientGuardMatches", matches.join("، ")))}</div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" data-modal-edit>${t("patientGuardEditBtn")}</button>
          <button type="button" class="btn btn-secondary" data-modal-continue>${t("patientGuardContinueBtn")}</button>
        </div>
      </div>
    `, (root) => {
      const editBtn = root.querySelector("[data-modal-edit]");
      const contBtn = root.querySelector("[data-modal-continue]");
      editBtn?.addEventListener("click", () => { closeModal(); focusTarget?.focus(); });
      contBtn?.addEventListener("click", () => { closeModal(); onContinue(); });
      editBtn?.focus();
    });
  }

  function showConfirmDialog(title, message, onConfirm) {
    openModal(`
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="cfm-title">
        <h2 id="cfm-title">${ui.escapeHTML(title)}</h2>
        <p class="muted" style="font-size:13px;line-height:1.65">${ui.escapeHTML(message)}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-modal-cancel>${t("cancel")}</button>
          <button type="button" class="btn btn-danger" data-modal-ok>${t("confirm")}</button>
        </div>
      </div>
    `, (root) => {
      root.querySelector("[data-modal-cancel]")?.addEventListener("click", closeModal);
      root.querySelector("[data-modal-ok]")?.addEventListener("click", () => { closeModal(); onConfirm(); });
      root.querySelector("[data-modal-cancel]")?.focus();
    });
  }

  function showDraftModal(reportId) {
    const report = state.reports.find((r) => r.id === reportId);
    if (!report) return;
    const text = ui.buildPreparedReportText(report, state);
    openModal(`
      <div class="modal-dialog modal-lg" role="dialog" aria-modal="true" aria-labelledby="draft-title">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
          <div>
            <h2 id="draft-title" style="margin:0">${t("liaisonDraftTitle")}</h2>
            <span class="mono muted" style="font-size:11.5px">${ui.escapeHTML(report.id)}</span>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-modal-close>${t("close")}</button>
        </div>
        <textarea id="prepared-draft-text" class="draft-box" readonly aria-label="${t("liaisonDraftTitle")}">${ui.escapeHTML(text)}</textarea>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-modal-close>${t("close")}</button>
          <button type="button" class="btn btn-teal" data-modal-copy>${ui.icon("copy")}<span>${t("liaisonCopyBtn")}</span></button>
        </div>
      </div>
    `, (root) => {
      root.querySelectorAll("[data-modal-close]").forEach((b) => b.addEventListener("click", closeModal));
      root.querySelector("[data-modal-copy]")?.addEventListener("click", () => {
        const area = root.querySelector("#prepared-draft-text");
        if (!area) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(area.value).then(() => toast(t("liaisonCopied")), () => fallbackCopy(area));
        } else {
          fallbackCopy(area);
        }
      });
      root.querySelector("#prepared-draft-text")?.focus();
    });
  }

  function showSaveViewModal() {
    openModal(`
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="sv-title">
        <h2 id="sv-title">${t("saveViewPromptTitle")}</h2>
        <form data-modal-sv-form class="stack" style="margin-top:12px">
          <div class="field">
            <label for="sv-name-input">${t("saveViewNameLabel")} <span class="required">*</span></label>
            <input id="sv-name-input" class="input" name="name" placeholder="${t("saveViewNamePlaceholder")}" required />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" data-modal-cancel>${t("cancel")}</button>
            <button type="submit" class="btn btn-primary">${t("save")}</button>
          </div>
        </form>
      </div>
    `, (root) => {
      root.querySelector("[data-modal-cancel]")?.addEventListener("click", closeModal);
      const input = root.querySelector("#sv-name-input");
      input?.focus();
      root.querySelector("[data-modal-sv-form]")?.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const name = input.value.trim();
        if (!name) return;
        const sv = {
          id: `sv-${Date.now().toString(36)}`,
          builtin: false,
          nameAr: name,
          nameEn: name,
          filters: {
            status: state.tableFilters.status,
            department: state.tableFilters.department,
            safety: state.tableFilters.safety,
            operational: state.tableFilters.operational,
            regulatory: state.tableFilters.regulatory,
            onlyOpen: state.tableFilters.onlyOpen
          }
        };
        state.savedViews.push(sv);
        store.saveSavedViews(state.savedViews);
        state.tableFilters.activeSavedViewId = sv.id;
        closeModal();
        render();
        toast(t("saveViewSaved"));
      });
    });
  }

  function fallbackCopy(textarea) {
    try {
      textarea.select();
      const ok = document.execCommand("copy");
      toast(ok ? t("liaisonCopied") : t("liaisonCopyFailed"), ok ? "" : "error");
    } catch {
      toast(t("liaisonCopyFailed"), "error");
    }
  }

  function isPagePermitted(page) {
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const p = role.permissions;
    const map = {
      overview: p.overview,
      "new-report": p.submitReport,
      "my-reports": p.myReports || p.allReports,
      "all-reports": p.allReports,
      assigned: p.assignedToMe,
      "liaison-queue": p.liaisonQueue,
      "safety-alerts": p.safetyAlerts,
      workflows: p.workflows,
      departments: p.departments,
      analytics: p.analytics,
      notifications: p.notifications,
      admin: p.admin,
      settings: p.settings,
      "report-detail": true
    };
    return Boolean(map[page]);
  }

  function navigate(page, id = null) {
    const target = isPagePermitted(page) ? page : "overview";
    state.route = { page: target, id };
    state.openPopover = null;
    state.searchFocused = false;
    state.mobileNavOpen = false;
    state.selectedReportIds = [];
    render();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function renderMainView() {
    const page = isPagePermitted(state.route.page) ? state.route.page : "overview";
    state.route.page = page;
    switch (page) {
      case "overview": return Jisr.views.renderDashboard(state);
      case "new-report": return Jisr.views.renderNewReport(state);
      case "my-reports": return Jisr.views.renderReportsTable(state, "my-reports");
      case "all-reports": return Jisr.views.renderReportsTable(state, "all-reports");
      case "assigned": return Jisr.views.renderReportsTable(state, "assigned");
      case "report-detail": return Jisr.views.renderReportDetail(state, state.route.id);
      case "liaison-queue": return Jisr.views.renderLiaisonQueue(state);
      case "safety-alerts": return Jisr.views.renderSafetyAlerts(state);
      case "workflows": return Jisr.views.renderWorkflows(state);
      case "departments": return Jisr.views.renderDepartments(state);
      case "analytics": return Jisr.views.renderAnalytics(state);
      case "notifications": return Jisr.views.renderNotifications(state);
      case "admin": return Jisr.views.renderAdmin(state);
      case "settings": return Jisr.views.renderSettings(state);
      default: return Jisr.views.renderDashboard(state);
    }
  }

  function render() {
    applyDocumentChrome();
    const mainHTML = renderMainView();
    rootEl.innerHTML = Jisr.views.renderShell(state, mainHTML);
  }

  function validateWizardStep(step) {
    const d = state.wizard;
    if (step === 1) {
      const isManual = d.assetSelection === "__manual__";
      const hasDevice = isManual ? Boolean(d.equipment && d.equipment.trim()) : Boolean(d.assetId);
      if (!d.department || !hasDevice || !d.category || !d.reporter.trim() || !d.extension.trim()) {
        toast(t("wizardStepInvalid"), "error");
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (!d.description.trim() || !d.careStopped || !d.replacement || !d.harm || !d.wrongOutput || !d.hazard) {
        toast(t("wizardStepInvalid"), "error");
        return false;
      }
      return true;
    }
    if (step === 3) {
      if (Jisr.views.needsEvidenceGuidance(d, state) && !d.evidenceAck) {
        toast(t("evidenceAckRequired"), "error");
        document.getElementById("wiz-evidence-ack")?.focus();
        return false;
      }
      return true;
    }
    return true;
  }

  function submitWizardReport() {
    const d = state.wizard;
    const finalize = () => {
      const asset = d.assetId ? Jisr.registry.getAssetById(state.assets, d.assetId) : null;
      const wf = state.workflows.find((w) => w.id === d.workflowId) || state.workflows[0];
      const hasOpen = Boolean(asset && Jisr.registry.hasOpenAlertForAsset(asset.assetId, state.alerts, state.assets));
      const requireEvidence = Jisr.views.needsEvidenceGuidance(d, state);
      const createdAt = new Date().toISOString();
      const input = {
        category: d.category,
        careStopped: d.careStopped,
        replacement: d.replacement,
        harm: d.harm,
        wrongOutput: d.wrongOutput,
        hazard: d.hazard,
        hasOpenAlert: hasOpen,
        failedRequiredTest: false
      };
      const report = {
        id: store.makeReportId(state.reports),
        workflowId: wf.id,
        department: d.department,
        assetId: asset ? asset.assetId : null,
        equipment: asset ? asset.nameAr : d.equipment.trim(),
        equipmentNumber: asset ? asset.assetId : (d.equipmentNumber || "").trim(),
        category: d.category,
        description: d.description.trim() + (d.additionalNotes?.trim() ? `\n${d.additionalNotes.trim()}` : ""),
        reporter: d.reporter.trim(),
        extension: d.extension.trim(),
        assignedTeam: wf.assignmentRule?.defaultTeamAr || "فريق الهندسة الطبية",
        assignedTo: "",
        attachments: [...d.attachments],
        customAnswers: { ...d.customAnswers },
        careStopped: d.careStopped,
        replacement: d.replacement,
        harm: d.harm,
        wrongOutput: d.wrongOutput,
        hazard: d.hazard,
        failedRequiredTest: false,
        classification: Jisr.priority.classify(input),
        overrides: { operational: null, safety: null, regulatoryReview: null },
        evidence: {
          ack: requireEvidence ? Boolean(d.evidenceAck) : false,
          presentPersons: requireEvidence ? (d.presentPersons || "").trim() : "",
          devicePreserved: requireEvidence ? (d.devicePreserved || "") : ""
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
        status: "جديد",
        createdAt,
        updatedAt: createdAt,
        statusEvents: [{ status: "جديد", at: createdAt }],
        replies: []
      };
      state.reports.unshift(report);
      if (!store.saveReports(state.reports, () => toast(t("saveFailed"), "error"))) {
        state.reports.shift();
        return;
      }
      state.wizard.submittedReportId = report.id;
      render();
      toast(t("submitted", report.id));
    };

    const matches = scanPatientData(d.description);
    if (matches.length) {
      showPatientDataDialog(matches, document.getElementById("wiz-description"), finalize);
      return;
    }
    finalize();
  }

  // =========================================================================
  // Unified Event Delegation on #app-root (Zero Stale Listeners)
  // =========================================================================
  rootEl.addEventListener("click", (event) => {
    const navEl = event.target.closest("[data-nav-page]");
    if (navEl) {
      event.preventDefault();
      if (navEl.dataset.action === "open-notif" && navEl.dataset.notifId) {
        if (!state.readNotifs.includes(navEl.dataset.notifId)) {
          state.readNotifs.push(navEl.dataset.notifId);
          store.saveReadNotifs(state.readNotifs);
        }
      }
      navigate(navEl.dataset.navPage, navEl.dataset.navId || null);
      return;
    }

    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) {
      if (state.openPopover && !event.target.closest(".popover-wrap")) {
        state.openPopover = null;
        render();
      }
      if (state.searchFocused && !event.target.closest(".global-search-wrap")) {
        state.searchFocused = false;
        render();
      }
      return;
    }

    const action = actionEl.dataset.action;

    if (action === "toggle-sidebar") {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      store.setSidebarCollapsed(state.sidebarCollapsed);
      render();
      return;
    }
    if (action === "toggle-nav-responsive") {
      if (window.innerWidth <= 860) {
        state.mobileNavOpen = !state.mobileNavOpen;
      } else {
        state.sidebarCollapsed = !state.sidebarCollapsed;
        store.setSidebarCollapsed(state.sidebarCollapsed);
      }
      render();
      return;
    }
    if (action === "close-mobile-nav") {
      state.mobileNavOpen = false;
      render();
      return;
    }
    if (action === "toggle-popover") {
      const target = actionEl.dataset.popover;
      state.openPopover = state.openPopover === target ? null : target;
      render();
      return;
    }
    if (action === "switch-role") {
      state.activeRole = actionEl.dataset.role;
      state.openPopover = null;
      state.selectedReportIds = [];
      state.wizard = freshWizard(state.activeRole, state.workflows, state.roles);
      state.route = { page: "overview", id: null };
      render();
      return;
    }
    if (action === "toggle-theme") {
      state.theme = store.setTheme(state.theme === "dark" ? "light" : "dark");
      render();
      return;
    }
    if (action === "set-theme") {
      state.theme = store.setTheme(actionEl.dataset.theme);
      render();
      return;
    }
    if (action === "toggle-lang") {
      setLang(getLang() === "ar" ? "en" : "ar");
      render();
      return;
    }
    if (action === "set-lang") {
      setLang(actionEl.dataset.lang);
      render();
      return;
    }
    if (action === "mark-all-read") {
      state.readNotifs = ui.buildNotifications(state).map((n) => n.id);
      store.saveReadNotifs(state.readNotifs);
      render();
      return;
    }
    if (action === "confirm-reset-demo") {
      showConfirmDialog(t("resetDemoConfirmTitle"), t("resetDemoConfirm"), () => {
        if (!store.resetDemoData()) { toast(t("resetDemoFailed"), "error"); return; }
        state.reports = store.getReports();
        state.assets = store.getAssets();
        state.alerts = store.getAlerts();
        state.workflows = store.getWorkflows();
        state.departments = store.getDepartments();
        state.roles = store.getRoles();
        state.savedViews = store.getSavedViews();
        state.readNotifs = store.getReadNotifs();
        state.wizard = freshWizard(state.activeRole, state.workflows, state.roles);
        state.route = { page: "overview", id: null };
        render();
        toast(t("resetDemoDone"));
      });
      return;
    }

    // Wizard actions
    if (action === "wizard-next") {
      if (!validateWizardStep(state.wizard.step)) return;
      state.wizard.step = Math.min(4, state.wizard.step + 1);
      render();
      return;
    }
    if (action === "wizard-prev") {
      state.wizard.step = Math.max(1, state.wizard.step - 1);
      render();
      return;
    }
    if (action === "wizard-goto") {
      const targetStep = Number(actionEl.dataset.step);
      if (targetStep < state.wizard.step) {
        state.wizard.step = targetStep;
        render();
      } else if (targetStep === state.wizard.step + 1 && validateWizardStep(state.wizard.step)) {
        state.wizard.step = targetStep;
        render();
      }
      return;
    }
    if (action === "wizard-add-attachment") {
      const inp = document.getElementById("wiz-attach-input");
      const val = inp?.value.trim();
      if (val) {
        state.wizard.attachments.push(val);
        render();
      }
      return;
    }
    if (action === "wizard-remove-attachment") {
      state.wizard.attachments.splice(Number(actionEl.dataset.idx), 1);
      render();
      return;
    }
    if (action === "wizard-submit") {
      if (!validateWizardStep(1) || !validateWizardStep(2) || !validateWizardStep(3)) return;
      submitWizardReport();
      return;
    }
    if (action === "wizard-reset") {
      state.wizard = freshWizard(state.activeRole, state.workflows, state.roles);
      render();
      return;
    }

    // Table & Saved views
    if (action === "apply-saved-view") {
      const sv = state.savedViews.find((v) => v.id === actionEl.dataset.viewId);
      if (!sv) return;
      state.tableFilters = {
        ...state.tableFilters,
        status: sv.filters.status || "",
        department: sv.filters.department || "",
        safety: sv.filters.safety || "",
        operational: sv.filters.operational || "",
        regulatory: sv.filters.regulatory || "",
        onlyOpen: Boolean(sv.filters.onlyOpen),
        page: 1,
        activeSavedViewId: sv.id
      };
      render();
      return;
    }
    if (action === "delete-saved-view") {
      state.savedViews = state.savedViews.filter((v) => v.id !== actionEl.dataset.viewId);
      store.saveSavedViews(state.savedViews);
      render();
      toast(t("saveViewDeleted"));
      return;
    }
    if (action === "open-save-view-modal") {
      showSaveViewModal();
      return;
    }
    if (action === "table-sort") {
      state.tableFilters.sortBy = actionEl.dataset.sort;
      state.tableFilters.page = 1;
      render();
      return;
    }
    if (action === "table-page") {
      state.tableFilters.page = Math.max(1, Number(actionEl.dataset.page));
      render();
      return;
    }
    if (action === "bulk-clear") {
      state.selectedReportIds = [];
      render();
      return;
    }
    if (action === "bulk-apply") {
      const newStatus = document.getElementById("bulk-status-select")?.value;
      const newTeam = document.getElementById("bulk-team-select")?.value;
      if (!newStatus && !newTeam) return;
      const nowIso = new Date().toISOString();
      let count = 0;
      state.reports.forEach((r) => {
        if (!state.selectedReportIds.includes(r.id)) return;
        if (newStatus && r.status !== newStatus) {
          r.status = newStatus;
          r.statusEvents ||= [];
          r.statusEvents.push({ status: newStatus, at: nowIso });
        }
        if (newTeam) r.assignedTeam = newTeam;
        r.updatedAt = nowIso;
        count += 1;
      });
      store.saveReports(state.reports);
      state.selectedReportIds = [];
      render();
      toast(t("bulkUpdated", count));
      return;
    }

    // Case & Liaison actions
    if (action === "open-draft-modal") {
      showDraftModal(actionEl.dataset.reportId);
      return;
    }
    if (action === "case-override-reset") {
      const card = actionEl.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report) return;
      report.overrides = { operational: null, safety: null, regulatoryReview: null };
      report.updatedAt = new Date().toISOString();
      store.saveReports(state.reports);
      render();
      toast(t("overrideCleared"));
      return;
    }
    if (action === "set-liaison-tab") {
      state.liaisonTab = actionEl.dataset.tab;
      render();
      return;
    }
    if (action === "reopen-alert") {
      const card = actionEl.closest("[data-alert-id]");
      const alert = card && state.alerts.find((a) => a.id === card.dataset.alertId);
      if (!alert) return;
      alert.status = "open";
      store.saveAlerts(state.alerts);
      render();
      toast(t("alertReopened"));
      return;
    }

    // Workflow builder, Departments, Admin, Settings
    if (action === "wf-select") {
      state.selectedWorkflowId = actionEl.dataset.wfId;
      state.selectedStageKey = "trigger";
      render();
      return;
    }
    if (action === "wf-select-stage") {
      state.selectedStageKey = actionEl.dataset.stage;
      render();
      return;
    }
    if (action === "wf-activate") {
      const targetId = actionEl.dataset.wfId;
      state.workflows.forEach((w) => { w.active = w.id === targetId; });
      store.saveWorkflows(state.workflows);
      state.wizard.workflowId = targetId;
      render();
      toast(t("wfSaved"));
      return;
    }
    if (action === "wf-create") {
      const tpl = Jisr.workflows.clone(Jisr.workflows.DEFAULT_WORKFLOWS[1]);
      tpl.id = `wf-custom-${Date.now().toString(36)}`;
      tpl.industry = "custom";
      tpl.active = false;
      tpl.nameAr = `مسار عمل مخصص ${state.workflows.length + 1}`;
      tpl.nameEn = `Custom Workflow ${state.workflows.length + 1}`;
      state.workflows.push(tpl);
      store.saveWorkflows(state.workflows);
      state.selectedWorkflowId = tpl.id;
      state.selectedStageKey = "trigger";
      render();
      toast(t("wfCreated"));
      return;
    }
    if (action === "wf-remove-question") {
      const wf = state.workflows.find((w) => w.id === actionEl.dataset.wfId);
      if (!wf) return;
      wf.questions = wf.questions.filter((q) => q.id !== actionEl.dataset.qId);
      store.saveWorkflows(state.workflows);
      render();
      toast(t("wfSaved"));
      return;
    }
    if (action === "filter-dept-reports") {
      state.tableFilters.department = actionEl.dataset.dept;
      state.tableFilters.page = 1;
      state.tableFilters.activeSavedViewId = "";
      navigate("all-reports");
      return;
    }
    if (action === "set-admin-tab") {
      state.adminTab = actionEl.dataset.tab;
      render();
      return;
    }
    if (action === "export-json") {
      const payload = {
        exportedAt: new Date().toISOString(),
        version: "2.0.0",
        reports: state.reports,
        assets: state.assets,
        alerts: state.alerts,
        workflows: state.workflows
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "jisr-demo-snapshot.json";
      a.click();
      URL.revokeObjectURL(url);
    }
  });

  // Input / Change handling
  rootEl.addEventListener("input", (event) => {
    const el = event.target;
    if (el.id === "global-search-input") {
      state.globalSearch = el.value;
      state.searchFocused = true;
      const wrap = el.closest(".global-search-wrap");
      const existing = wrap?.querySelector(".search-results-popover");
      if (existing) existing.remove();
      if (state.globalSearch.trim() && wrap) {
        // lightweight refresh of search popover without losing input focus
        const tmp = document.createElement("div");
        const norm = Jisr.registry.normalizeText(state.globalSearch);
        const matchReports = state.reports.filter((r) => Jisr.registry.normalizeText(`${r.id} ${ui.reportDeviceTitle(r, state.assets)} ${r.department} ${r.description}`).includes(norm)).slice(0, 5);
        tmp.innerHTML = matchReports.length
          ? `<div class="search-results-popover" role="listbox"><div class="popover-group-title">${t("searchGroupReports")}</div>${matchReports.map((r) => `<button type="button" class="popover-item" data-nav-page="report-detail" data-nav-id="${ui.escapeHTML(r.id)}"><span><strong>${ui.escapeHTML(ui.reportDeviceTitle(r, state.assets))}</strong><small>${ui.escapeHTML(r.id)} · ${ui.escapeHTML(Jisr.i18n.departmentLabel(r.department))}</small></span>${ui.statusBadge(r.status)}</button>`).join("")}</div>`
          : `<div class="search-results-popover" role="listbox"><div class="popover-empty">${t("globalSearchEmpty")}</div></div>`;
        wrap.append(tmp.firstElementChild);
      }
      return;
    }

    if (el.dataset.wizInput) {
      const key = el.dataset.wizInput;
      state.wizard[key] = el.value;
      if (key === "assetSearch") {
        // Update select options in-place so typing never loses focus
        const sel = document.getElementById("wiz-asset-select");
        if (sel) {
          const lang = getLang();
          const filtered = Jisr.registry.filterAssets(state.assets, state.wizard.department, el.value);
          sel.innerHTML = `<option value="" ${!state.wizard.assetSelection ? "selected" : ""} disabled>${t("assetSelectPlaceholder")}</option>` +
            filtered.map((a) => `<option value="${ui.escapeHTML(a.assetId)}" ${state.wizard.assetSelection === a.assetId ? "selected" : ""}>${ui.escapeHTML(a.assetId)} — ${ui.escapeHTML(Jisr.registry.assetDisplayName(a, lang))} (${ui.escapeHTML(a.model)} · ${ui.escapeHTML(a.serial)})</option>`).join("") +
            `<option value="__manual__" ${state.wizard.assetSelection === "__manual__" ? "selected" : ""}>${t("assetNotInRegistry")}</option>`;
        }
      }
      return;
    }

    if (el.dataset.tableFilter === "query") {
      state.tableFilters.query = el.value;
      state.tableFilters.page = 1;
      // Preserve caret when re-rendering table search
      const pos = el.selectionStart;
      render();
      const refreshed = rootEl.querySelector('[data-table-filter="query"]');
      if (refreshed) { refreshed.focus(); refreshed.setSelectionRange(pos, pos); }
    }
  });

  rootEl.addEventListener("focusin", (event) => {
    if (event.target.id === "global-search-input") {
      state.searchFocused = true;
    }
  });

  rootEl.addEventListener("change", (event) => {
    const el = event.target;

    if (el.dataset.wizField) {
      const field = el.dataset.wizField;
      state.wizard[field] = el.value;
      if (field === "department") {
        // Reset asset if it doesn't belong to newly chosen department
        if (state.wizard.assetId) {
          const a = Jisr.registry.getAssetById(state.assets, state.wizard.assetId);
          if (a && a.department !== el.value) {
            state.wizard.assetId = null;
            state.wizard.assetSelection = "";
          }
        }
      }
      if (field === "assetSelection") {
        if (el.value && el.value !== "__manual__") {
          const a = Jisr.registry.getAssetById(state.assets, el.value);
          if (a) {
            state.wizard.assetId = a.assetId;
            state.wizard.category = a.category;
            if (!state.wizard.department) state.wizard.department = a.department;
            state.wizard.equipment = a.nameAr;
            state.wizard.equipmentNumber = a.assetId;
          }
        } else {
          state.wizard.assetId = null;
        }
      }
      render();
      return;
    }

    if (el.dataset.wizQuestion) {
      if (el.dataset.wizCore === "1") state.wizard[el.dataset.wizQuestion] = el.value;
      else state.wizard.customAnswers[el.dataset.wizQuestion] = el.value;
      return;
    }

    if (el.dataset.wizCheck) {
      state.wizard[el.dataset.wizCheck] = Boolean(el.checked);
      return;
    }

    if (el.dataset.tableFilter && el.dataset.tableFilter !== "query") {
      state.tableFilters[el.dataset.tableFilter] = el.value;
      state.tableFilters.onlyOpen = false;
      state.tableFilters.activeSavedViewId = "";
      state.tableFilters.page = 1;
      render();
      return;
    }

    if (el.dataset.analyticsFilter) {
      state.analyticsFilters[el.dataset.analyticsFilter] = el.value;
      render();
      return;
    }

    if (el.dataset.action === "toggle-select-row") {
      const id = el.dataset.reportId;
      if (el.checked) {
        if (!state.selectedReportIds.includes(id)) state.selectedReportIds.push(id);
      } else {
        state.selectedReportIds = state.selectedReportIds.filter((x) => x !== id);
      }
      render();
      return;
    }

    if (el.dataset.action === "toggle-select-all") {
      const visibleIds = [...rootEl.querySelectorAll('[data-action="toggle-select-row"]')].map((c) => c.dataset.reportId);
      state.selectedReportIds = el.checked ? visibleIds : [];
      render();
      return;
    }

    if (el.dataset.action === "case-status") {
      const card = el.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report || report.status === el.value) return;
      const at = new Date().toISOString();
      report.status = el.value;
      report.updatedAt = at;
      report.statusEvents ||= [];
      report.statusEvents.push({ status: report.status, at });
      store.saveReports(state.reports);
      render();
      toast(t("statusUpdated", Jisr.i18n.statusLabel(report.status)));
      return;
    }

    if (el.dataset.action === "case-failed-test") {
      const card = el.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report) return;
      report.failedRequiredTest = Boolean(el.checked);
      report.updatedAt = new Date().toISOString();
      store.saveReports(state.reports);
      render();
      toast(t("failedTestSaved"));
      return;
    }

    if (el.dataset.action === "toggle-role-perm") {
      const role = state.roles.find((r) => r.id === el.dataset.roleId);
      if (!role || role.id === "admin") return;
      role.permissions[el.dataset.perm] = Boolean(el.checked);
      store.saveRoles(state.roles);
      render();
      toast(t("wfSaved"));
    }
  });

  // Form Submissions
  rootEl.addEventListener("submit", (event) => {
    const form = event.target;
    const action = form.dataset.action;
    if (!action) return;
    event.preventDefault();

    if (action === "case-assign") {
      const card = form.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report) return;
      report.assignedTeam = form.elements.assignedTeam.value;
      report.assignedTo = form.elements.assignedTo.value.trim();
      report.updatedAt = new Date().toISOString();
      store.saveReports(state.reports);
      render();
      toast(t("caseAssignSaved"));
      return;
    }

    if (action === "case-override") {
      const card = form.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report) return;
      const safetyVal = form.elements.safety.value;
      const opVal = form.elements.operational.value;
      const regVal = form.elements.regulatoryReview.value;
      const by = form.elements.by.value.trim();
      const reason = form.elements.reason.value.trim();
      const anyCustom = safetyVal !== "auto" || opVal !== "auto" || regVal !== "auto";
      if (!anyCustom) {
        report.overrides = { operational: null, safety: null, regulatoryReview: null };
        report.updatedAt = new Date().toISOString();
        store.saveReports(state.reports);
        render();
        toast(t("overrideCleared"));
        return;
      }
      if (!by || !reason) {
        toast(t("overrideNeedReason"), "error");
        (!by ? form.elements.by : form.elements.reason).focus();
        return;
      }
      const at = new Date().toISOString();
      report.overrides = {
        safety: safetyVal === "auto" ? null : { value: safetyVal, by, at, reason },
        operational: opVal === "auto" ? null : { value: opVal, by, at, reason },
        regulatoryReview: regVal === "auto" ? null : { value: regVal === "true", by, at, reason }
      };
      report.updatedAt = at;
      store.saveReports(state.reports);
      render();
      toast(t("overrideSaved"));
      return;
    }

    if (action === "case-reply") {
      const card = form.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      const input = form.elements.reply;
      const text = input?.value.trim();
      if (!report || !text) return;
      const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
      const finalizeReply = () => {
        const at = new Date().toISOString();
        report.replies ||= [];
        report.replies.push({ text, at, author: role.userNameAr });
        report.updatedAt = at;
        store.saveReports(state.reports);
        render();
        toast(t("replyAdded"));
      };
      const matches = scanPatientData(text);
      if (matches.length) {
        showPatientDataDialog(matches, input, finalizeReply);
        return;
      }
      finalizeReply();
      return;
    }

    if (action === "liaison-decision") {
      const card = form.closest("[data-report-id]");
      const report = card && state.reports.find((r) => r.id === card.dataset.reportId);
      if (!report) return;
      const decision = form.elements.decision.value;
      const reason = form.elements.reason.value.trim();
      if ((decision === "report" || decision === "no_report") && !reason) {
        toast(t("liaisonReasonRequired"), "error");
        form.elements.reason.focus();
        return;
      }
      const awarenessInput = form.elements.awarenessAt.value;
      const nowIso = new Date().toISOString();
      report.liaison = {
        decision,
        reason,
        awarenessAt: awarenessInput ? new Date(`${awarenessInput}T00:00:00`).toISOString() : (report.liaison?.awarenessAt || report.createdAt),
        reportedAt: form.elements.reportedAt.value || "",
        ncmdrRef: form.elements.ncmdrRef.value.trim(),
        decidedBy: form.elements.decidedBy.value.trim(),
        decidedAt: decision === "pending" ? "" : nowIso
      };
      report.updatedAt = nowIso;
      store.saveReports(state.reports);
      render();
      toast(t("liaisonSaved"));
      return;
    }

    if (action === "add-alert") {
      const ref = form.elements.ref.value.trim();
      const issuedAt = form.elements.issuedAt.value.trim();
      const manufacturer = form.elements.manufacturer.value.trim();
      const model = form.elements.model.value.trim();
      const actionRequired = form.elements.actionRequired.value.trim();
      if (!ref || !issuedAt || !manufacturer || !model || !actionRequired) {
        toast(t("alertIncomplete"), "error");
        return;
      }
      const splitList = (v) => v.split(",").map((s) => s.trim()).filter(Boolean);
      state.alerts.unshift({
        id: `ALT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        ref,
        issuedAt,
        manufacturer,
        model,
        serials: splitList(form.elements.serials.value || ""),
        lots: splitList(form.elements.lots.value || ""),
        actionRequired,
        status: "open",
        response: null
      });
      store.saveAlerts(state.alerts);
      render();
      toast(t("alertCreated"));
      return;
    }

    if (action === "close-alert") {
      const card = form.closest("[data-alert-id]");
      const alert = card && state.alerts.find((a) => a.id === card.dataset.alertId);
      if (!alert) return;
      const result = form.elements.result.value;
      const checkedBy = form.elements.checkedBy.value.trim();
      const note = form.elements.note.value.trim();
      const zeroMatches = form.dataset.zeroMatches === "1";
      const manualVerified = Boolean(form.elements.manualVerified?.checked);
      if (!checkedBy || !note) {
        toast(t("alertCloseNeedFields"), "error");
        return;
      }
      if (zeroMatches && result === "not_affected" && !manualVerified) {
        toast(t("alertCloseNeedManualVerify"), "error");
        form.elements.manualVerified?.focus();
        return;
      }
      const matches = Jisr.registry.matchAlertToAssets(alert, state.assets);
      alert.status = "closed";
      alert.response = {
        result,
        affectedAssetIds: result === "affected" ? matches.map((m) => m.asset.assetId) : [],
        checkedBy,
        checkedAt: new Date().toISOString(),
        manualVerified: zeroMatches ? manualVerified : false,
        note
      };
      store.saveAlerts(state.alerts);
      render();
      toast(t("alertClosed"));
      return;
    }

    if (action === "wf-save-stage") {
      const wf = state.workflows.find((w) => w.id === form.elements.wfId.value);
      const stKey = form.elements.stageKey.value;
      if (!wf || !wf.stages[stKey]) return;
      wf.stages[stKey] = {
        titleAr: form.elements.titleAr.value.trim(),
        titleEn: form.elements.titleEn.value.trim(),
        detailAr: form.elements.detailAr.value.trim(),
        detailEn: form.elements.detailEn.value.trim()
      };
      wf.assignmentRule = {
        ...wf.assignmentRule,
        defaultTeamAr: form.elements.defaultTeamAr.value.trim(),
        escalationTeamAr: form.elements.escalationTeamAr.value.trim()
      };
      if (getLang() === "en") wf.notificationsEn = form.elements.notifications.value.trim();
      else wf.notificationsAr = form.elements.notifications.value.trim();
      wf.slaHours = {
        highSafety: Math.max(1, Number(form.elements.slaHigh.value) || 2),
        critical: Math.max(1, Number(form.elements.slaCritical.value) || 4),
        medium: Math.max(1, Number(form.elements.slaMedium.value) || 24),
        low: Math.max(1, Number(form.elements.slaLow.value) || 72)
      };
      store.saveWorkflows(state.workflows);
      render();
      toast(t("wfSaved"));
      return;
    }

    if (action === "wf-add-question") {
      const wf = state.workflows.find((w) => w.id === form.elements.wfId.value);
      const label = form.elements.label.value.trim();
      const opts = form.elements.options.value.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
      if (!wf || !label || !opts.length) return;
      wf.questions.push({
        id: `q-${Date.now().toString(36)}`,
        labelAr: label,
        labelEn: label,
        options: opts,
        required: false,
        core: false
      });
      store.saveWorkflows(state.workflows);
      render();
      toast(t("wfSaved"));
      return;
    }

    if (action === "dept-add") {
      const name = form.elements.name.value.trim();
      if (!name || state.departments.includes(name)) return;
      state.departments.push(name);
      store.saveDepartments(state.departments);
      render();
      toast(t("deptAdded"));
      return;
    }

    if (action === "add-asset") {
      const asset = {
        assetId: form.elements.assetId.value.trim(),
        department: form.elements.department.value,
        nameAr: form.elements.nameAr.value.trim(),
        nameEn: form.elements.nameEn.value.trim(),
        category: form.elements.category.value,
        manufacturer: form.elements.manufacturer.value.trim(),
        model: form.elements.model.value.trim(),
        serial: form.elements.serial.value.trim()
      };
      if (!asset.assetId || !asset.nameAr || !asset.manufacturer) return;
      state.assets.unshift(asset);
      store.saveAssets(state.assets);
      render();
      toast(t("assetAdded"));
    }
  });

  // Global keyboard shortcuts ("/" or Ctrl/Cmd+K focuses global search, Escape closes popovers)
  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((event.key === "/" && !isTyping) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
      const search = document.getElementById("global-search-input");
      if (search) {
        event.preventDefault();
        search.focus();
      }
    } else if (event.key === "Escape") {
      if (state.openPopover || state.searchFocused || state.mobileNavOpen) {
        state.openPopover = null;
        state.searchFocused = false;
        state.mobileNavOpen = false;
        render();
      }
    }
  });

  render();
})();
