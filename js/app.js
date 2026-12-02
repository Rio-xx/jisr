(() => {
  "use strict";

  const Jisr = window.Jisr;
  const { STATUSES, DEPARTMENTS } = Jisr;
  const { getLang, setLang, t, statusLabel, departmentLabel, demoText } = Jisr.i18n;
  const { PRIORITY_ORDER, classifyLegacy, priorityOf } = Jisr.priority;
  const { getReports, saveReports, makeReportId } = Jisr.store;

  const $ = (selector, root = document) => root.querySelector(selector);
  const app = $("#app-main");
  let activeRole = "clinician";
  let currentFilters = { status: "", department: "" };
  let reports = getReports();

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function statusClass(status) {
    if (status === "تم الإصلاح") return "done";
    if (status === "بانتظار قطع غيار") return "waiting";
    return "";
  }

  function badge(priority) {
    return `<span class="severity-badge ${priority}">${t("priority")[priority]}</span>`;
  }

  function formatDate(iso, includeTime = true) {
    if (!iso) return "—";
    const date = new Date(iso);
    return new Intl.DateTimeFormat(t("locale"), includeTime ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "long", year: "numeric" }).format(date);
  }

  function relativeTime(iso) {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 60) return t("minutesAgo", minutes);
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t("hoursAgo", hours);
    return t("daysAgo", Math.floor(hours / 24));
  }

  function toast(message, type = "") {
    const region = $("#toast-region");
    if (!region) return;
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    region.append(node);
    window.setTimeout(() => node.remove(), 3600);
  }

  function persistReports() {
    return saveReports(reports, () => toast(t("saveFailed"), "error"));
  }

  function commit() {
    persistReports();
    render();
  }

  function icon(name) {
    const paths = {
      plus: '<path d="M12 5v14M5 12h14"/>',
      shield: '<path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
      wrench: '<path d="M14.5 6.5a5 5 0 0 0-6.2 6.2l-5.1 5.1a2 2 0 0 0 2.8 2.8l5.1-5.1a5 5 0 0 0 6.2-6.2l-3 3-3-3 3.2-2.8Z"/>',
      inbox: '<path d="M4 4h16v16H4z"/><path d="M4 13h4l2 3h4l2-3h4"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.inbox}</svg>`;
  }

  function render() {
    app.classList.remove("page-enter");
    app.innerHTML = activeRole === "clinician" ? renderClinician() : renderEngineering();
    void app.offsetWidth;
    app.classList.add("page-enter");
    if (activeRole === "clinician") bindForm();
    else bindEngineering();
  }

  function renderClinician() {
    const latest = [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return `<section class="page-head">
      <div><h1>${t("reportHeading")}</h1><p class="subhead">${t("reportSub")}</p></div>
      <div class="head-note">${icon("shield")}<span>${t("reportNote")}</span></div>
    </section>
    <section class="clinician-layout">
      <form class="panel report-form" id="report-form" novalidate>
        <div class="section-title"><div><h2>${t("formTitle")}</h2><p>${t("formSub")}</p></div></div>
        <div class="form-grid">
          <div class="field"><label for="department">${t("department")} <span class="required">*</span></label><select id="department" name="department" required><option value="" selected disabled>${t("departmentPlaceholder")}</option>${DEPARTMENTS.map((department) => `<option value="${escapeHTML(department)}">${escapeHTML(departmentLabel(department))}</option>`).join("")}</select></div>
          <div class="field"><label for="equipment">${t("equipment")} <span class="required">*</span></label><input id="equipment" name="equipment" required placeholder="${t("equipmentPlaceholder")}" /></div>
          <div class="field"><label for="equipment-number">${t("equipmentNumber")} <span class="optional-hint">${t("optional")}</span></label><input id="equipment-number" name="equipmentNumber" placeholder="${t("equipmentNumberPlaceholder")}" /></div>
          <div class="field"><label for="reporter">${t("reporter")} <span class="required">*</span></label><input id="reporter" name="reporter" required autocomplete="name" placeholder="${t("reporterPlaceholder")}" /></div>
          <div class="field"><label for="extension">${t("extension")} <span class="required">*</span></label><input id="extension" name="extension" required inputmode="tel" placeholder="${t("extensionPlaceholder")}" /></div>
          <div class="field field-wide"><label for="description">${t("description")} <span class="required">*</span></label><textarea id="description" name="description" required maxlength="500" placeholder="${t("descriptionPlaceholder")}"></textarea></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("riskQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="risk" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="risk" value="no" required /><span>${t("no")}</span></label></div></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("replacementQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="replacement" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="replacement" value="no" required /><span>${t("no")}</span></label></div></div>
        </div>
        <div class="severity-preview" id="severity-preview" aria-live="polite">${icon("shield")}<div class="severity-copy"><strong>${t("priorityWaiting")}</strong><p>${t("priorityWaitingHint")}</p></div></div>
        <div class="form-actions"><p class="form-caption"><span class="required">*</span> ${t("requiredCaption")}</p><button class="button-primary" type="submit">${t("submit")} ${icon("plus")}</button></div>
      </form>
      <section class="panel list-panel" aria-labelledby="my-reports-title">
        <div class="list-heading"><div><h2 id="my-reports-title">${t("myReports")}</h2><p>${t("myReportsSub")}</p></div><span class="count-pill">${latest.length}</span></div>
        <div class="reports-list">${latest.length ? latest.map(renderClinicianCard).join("") : emptyState(t("noReportsTitle"), t("noReportsCopy"))}
        </div>
      </section>
    </section>`;
  }

  function renderClinicianCard(report) {
    const latestReply = report.replies?.at(-1);
    return `<article class="report-card">
      <div class="report-topline"><span class="report-id">${escapeHTML(report.id)}</span>${badge(priorityOf(report))}</div>
      <h3 class="report-title">${escapeHTML(demoText(report.equipment))}</h3>
      <div class="report-meta"><span>${escapeHTML(departmentLabel(report.department))}</span><i class="meta-dot"></i><span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span><i class="meta-dot"></i><span>${relativeTime(report.createdAt)}</span></div>
      ${latestReply ? `<div class="reply-preview"><strong>${t("lastReplyFrom", formatDate(latestReply.at))}</strong><p>${escapeHTML(demoText(latestReply.text))}</p></div>` : `<div class="report-meta"><span>${t("awaitingUpdate")}</span></div>`}
    </article>`;
  }

  function emptyState(title, copy) {
    return `<div class="empty-state"><span class="empty-symbol">${icon("inbox")}</span><strong>${title}</strong><p>${copy}</p></div>`;
  }

  function updateSeverityPreview() {
    const risk = $('input[name="risk"]:checked', app)?.value;
    const replacement = $('input[name="replacement"]:checked', app)?.value;
    const preview = $("#severity-preview", app);
    if (!preview) return;
    const result = classifyLegacy(risk, replacement);
    const waiting = !risk || !replacement;
    preview.className = `severity-preview ${waiting ? "" : `severity-${result.key}`}`;
    preview.innerHTML = `${icon(result.key === "critical" ? "wrench" : "shield")}<div class="severity-copy"><strong>${waiting ? t("priorityWaiting") : t("priorityAuto", t("priority")[result.key])}</strong><p>${t(result.reasonKey)}</p></div>`;
  }

  function bindForm() {
    const form = $("#report-form", app);
    if (!form) return;
    form.addEventListener("change", updateSeverityPreview);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) {
        const firstInvalid = form.querySelector(":invalid");
        firstInvalid?.focus();
        toast(t("incomplete"), "error");
        return;
      }
      const emptyRequired = [...form.querySelectorAll('input[required]:not([type="radio"]), textarea[required]')]
        .find((field) => !field.value.trim());
      if (emptyRequired) {
        emptyRequired.focus();
        toast(t("emptyRequired"), "error");
        return;
      }
      const data = new FormData(form);
      const createdAt = new Date().toISOString();
      const report = {
        id: makeReportId(reports), department: data.get("department").trim(), equipment: data.get("equipment").trim(),
        equipmentNumber: data.get("equipmentNumber").trim(), description: data.get("description").trim(),
        reporter: data.get("reporter").trim(), extension: data.get("extension").trim(),
        risk: data.get("risk"), replacement: data.get("replacement"), status: "جديد",
        createdAt, statusEvents: [{ status: "جديد", at: createdAt }], replies: [], priorityOverride: null
      };
      reports.unshift(report);
      if (!persistReports()) { reports.shift(); return; }
      render();
      toast(t("submitted", report.id));
      app.focus();
    });
  }

  function renderEngineering() {
    const sorted = [...reports].sort((a, b) => PRIORITY_ORDER[priorityOf(a)] - PRIORITY_ORDER[priorityOf(b)] || new Date(a.createdAt) - new Date(b.createdAt));
    const openCount = reports.filter((report) => report.status !== "تم الإصلاح").length;
    const receiveTimes = reports.map((report) => {
      const firstChange = report.statusEvents?.find((event) => event.status !== "جديد");
      return firstChange ? (new Date(firstChange.at) - new Date(report.createdAt)) / 60000 : null;
    }).filter((n) => n !== null && n >= 0);
    const repairTimes = reports.filter((report) => report.status === "تم الإصلاح").map((report) => {
      const event = [...(report.statusEvents || [])].reverse().find((item) => item.status === "تم الإصلاح");
      return event ? (new Date(event.at) - new Date(report.createdAt)) / 3600000 : null;
    }).filter((n) => n !== null && n >= 0);
    const avgReceive = receiveTimes.length ? `${(receiveTimes.reduce((a, b) => a + b, 0) / receiveTimes.length).toFixed(0)}` : "—";
    const avgRepair = repairTimes.length ? `${(repairTimes.reduce((a, b) => a + b, 0) / repairTimes.length).toFixed(1)}` : "—";
    const departments = [...new Set(reports.map((report) => report.department))].sort((a, b) => departmentLabel(a).localeCompare(departmentLabel(b), getLang()));
    const visible = sorted.filter((report) => (!currentFilters.status || report.status === currentFilters.status) && (!currentFilters.department || report.department === currentFilters.department));
    return `<section class="page-head engineering-head"><div><h1>${t("engHeading")}</h1><p class="subhead">${t("engSub")}</p></div><div class="head-note">${icon("wrench")}<span>${t("engNote")}</span></div></section>
      <section class="engineering-layout" id="engineering-view">
        <div class="metric-grid" aria-label="${t("metricsLabel")}">
          <article class="metric-card critical-metric"><span class="metric-label">${t("openReports")}</span><strong class="metric-value">${openCount}<small>${t("unitReport")}</small></strong></article>
          <article class="metric-card"><span class="metric-label">${t("avgReceive")}</span><strong class="metric-value">${avgReceive}<small>${t("unitMinute")}</small></strong></article>
          <article class="metric-card"><span class="metric-label">${t("avgRepair")}</span><strong class="metric-value">${avgRepair}<small>${t("unitHour")}</small></strong></article>
        </div>
        <section class="panel workspace-panel" aria-labelledby="queue-title">
          <div class="workspace-toolbar"><div><h2 id="queue-title">${t("queueTitle")}</h2><p>${t("queueSummary", visible.length, reports.length)}</p></div>
            <div class="filters"><label class="sr-only" for="status-filter">${t("filterStatus")}</label><select id="status-filter" class="filter-select"><option value="">${t("allStatuses")}</option>${STATUSES.map((status) => `<option value="${escapeHTML(status)}" ${currentFilters.status === status ? "selected" : ""}>${escapeHTML(statusLabel(status))}</option>`).join("")}</select>
              <label class="sr-only" for="department-filter">${t("filterDepartment")}</label><select id="department-filter" class="filter-select"><option value="">${t("allDepartments")}</option>${departments.map((department) => `<option value="${escapeHTML(department)}" ${currentFilters.department === department ? "selected" : ""}>${escapeHTML(departmentLabel(department))}</option>`).join("")}</select>
            </div>
          </div>
          <div class="engineering-list">${visible.length ? visible.map(renderEngineeringCard).join("") : emptyState(t("noMatchTitle"), t("noMatchCopy"))}</div>
        </section>
      </section>`;
  }

  function renderEngineeringCard(report) {
    const automatic = classifyLegacy(report.risk, report.replacement);
    const statusHistory = (report.statusEvents || []).map((event) => `${escapeHTML(statusLabel(event.status))} · ${formatDate(event.at)}`).join(t("historySeparator"));
    const replies = report.replies || [];
    return `<article class="engineering-card" data-report-id="${escapeHTML(report.id)}">
      <div class="engineering-card-main">
        <div class="report-topline"><span class="report-id">${escapeHTML(report.id)}</span>${badge(priorityOf(report))}<span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span></div>
        <div class="engineering-card-title-row"><h3>${escapeHTML(demoText(report.equipment))}</h3><span class="meta-dot"></span><span class="report-meta">${escapeHTML(departmentLabel(report.department))}</span></div>
        <p class="engineering-description">${escapeHTML(demoText(report.description))}</p>
        <div class="engineering-meta"><span>${t("reporterMeta", escapeHTML(demoText(report.reporter)))}</span><span>${t("extensionMeta", escapeHTML(report.extension))}</span><span>${t("deviceNumberMeta", escapeHTML(report.equipmentNumber || t("unspecified")))}</span><span>${formatDate(report.createdAt)} · ${relativeTime(report.createdAt)}</span></div>
        <div class="auto-severity" style="margin-top:10px">${t("originalAuto")} ${badge(automatic.key)} <span>— ${escapeHTML(t(automatic.reasonKey))}</span></div>
        ${replies.length ? `<div class="reply-preview"><strong>${t("lastUpdate", formatDate(replies.at(-1).at))}</strong><p>${escapeHTML(demoText(replies.at(-1).text))}</p></div>` : ""}
        <div class="history-note"><strong>${t("statusHistory")}</strong> ${statusHistory}</div>
      </div>
      <div class="engineering-side">
        <div><label class="control-label" for="severity-${escapeHTML(report.id)}">${t("overrideLabel")}</label><div class="severity-control"><select class="severity-select" id="severity-${escapeHTML(report.id)}" data-action="severity" aria-label="${t("overrideAria", escapeHTML(report.id))}"><option value="auto" ${!report.priorityOverride ? "selected" : ""}>${t("autoOption", t("priority")[automatic.key])}</option><option value="critical" ${report.priorityOverride === "critical" ? "selected" : ""}>${t("priority").critical}</option><option value="medium" ${report.priorityOverride === "medium" ? "selected" : ""}>${t("priority").medium}</option><option value="low" ${report.priorityOverride === "low" ? "selected" : ""}>${t("priority").low}</option></select></div></div>
        <div><label class="control-label" for="status-${escapeHTML(report.id)}">${t("statusLabel")}</label><select class="severity-select status-select" id="status-${escapeHTML(report.id)}" data-action="status" aria-label="${t("statusAria", escapeHTML(report.id))}">${STATUSES.map((status) => `<option value="${escapeHTML(status)}" ${report.status === status ? "selected" : ""}>${escapeHTML(statusLabel(status))}</option>`).join("")}</select></div>
        <form class="reply-row" data-action="reply"><label class="sr-only" for="reply-${escapeHTML(report.id)}">${t("replyLabel")}</label><input id="reply-${escapeHTML(report.id)}" class="reply-input" name="reply" maxlength="300" placeholder="${t("replyPlaceholder")}" required /><button type="submit" class="button-secondary">${t("add")}</button></form>
      </div>
    </article>`;
  }

  // Bind listeners to the rendered view container rather than #app-main so handlers
  // are automatically discarded on re-render and never leak across role switches.
  function bindEngineering() {
    const view = $("#engineering-view", app);
    if (!view) return;
    $("#status-filter", view).addEventListener("change", (event) => { currentFilters.status = event.target.value; render(); });
    $("#department-filter", view).addEventListener("change", (event) => { currentFilters.department = event.target.value; render(); });
    view.addEventListener("change", handleEngineeringChange);
    view.addEventListener("submit", handleEngineeringSubmit);
  }

  function findReportFrom(node) {
    const card = node.closest("[data-report-id]");
    return card ? reports.find((report) => report.id === card.dataset.reportId) : null;
  }

  function handleEngineeringChange(event) {
    const control = event.target;
    const report = findReportFrom(control);
    if (!report) return;
    if (control.dataset.action === "status") {
      if (control.value === report.status) return;
      report.status = control.value;
      report.statusEvents ||= [];
      report.statusEvents.push({ status: report.status, at: new Date().toISOString() });
      commit();
      toast(t("statusUpdated", statusLabel(report.status)));
      return;
    }
    if (control.dataset.action !== "severity") return;
    report.priorityOverride = control.value === "auto" ? null : control.value;
    commit();
    toast(report.priorityOverride ? t("overrideSaved") : t("overrideCleared"));
  }

  function handleEngineeringSubmit(event) {
    const form = event.target.closest('form[data-action="reply"]');
    if (!form) return;
    event.preventDefault();
    const report = findReportFrom(form);
    const input = form.elements.reply;
    const text = input.value.trim();
    if (!text || !report) { input.focus(); return; }
    report.replies ||= [];
    report.replies.push({ text, at: new Date().toISOString() });
    commit();
    toast(t("replyAdded"));
  }

  document.querySelectorAll(".role-button").forEach((button) => button.addEventListener("click", () => {
    activeRole = button.dataset.role;
    document.querySelectorAll(".role-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
    app.focus();
  }));

  function applyLanguage() {
    const lang = getLang();
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");
    $('meta[name="description"]')?.setAttribute("content", t("metaDescription"));
    document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nLabel)); });
    const toggle = $("#lang-toggle");
    toggle.lang = lang === "ar" ? "en" : "ar";
    $("#today-label").textContent = new Intl.DateTimeFormat(t("locale"), { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  }

  $("#lang-toggle").addEventListener("click", () => {
    setLang(getLang() === "ar" ? "en" : "ar");
    applyLanguage();
    render();
  });

  applyLanguage();
  render();
})();
