(() => {
  "use strict";

  const Jisr = window.Jisr;
  const { STATUSES, DEPARTMENTS } = Jisr;
  const { getLang, setLang, t, statusLabel, departmentLabel, categoryLabel, demoText } = Jisr.i18n;
  const { CATEGORIES, classify, effectiveClassification, compareEngineeringQueue } = Jisr.priority;
  const { getAssetById, assetDisplayName, filterAssets, matchAlertToAssets, hasOpenAlertForAsset } = Jisr.registry;
  const { getAssets, getAlerts, saveAlerts, getReports, saveReports, makeReportId } = Jisr.store;

  const $ = (selector, root = document) => root.querySelector(selector);
  const app = $("#app-main");
  let activeRole = "clinician";
  let liaisonTab = "pending";
  let preparedReportId = null;
  let currentFilters = { status: "", department: "" };
  let assets = getAssets();
  let alerts = getAlerts();
  let reports = getReports();

  function reportHasOpenAlert(report) {
    return Boolean(report && report.assetId && hasOpenAlertForAsset(report.assetId, alerts, assets));
  }

  function persistAlerts() {
    return saveAlerts(alerts, () => toast(t("saveFailed"), "error"));
  }

  function reportDeviceTitle(report) {
    const asset = getAssetById(assets, report.assetId);
    if (asset) return assetDisplayName(asset, getLang());
    return demoText(report.equipment);
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function statusClass(status) {
    if (status === "تم الإصلاح") return "done";
    if (status === "بانتظار قطع غيار") return "waiting";
    return "";
  }

  function opBadge(level) {
    return `<span class="severity-badge ${level}">${escapeHTML(t("axisOperational"))}: ${escapeHTML(t("priority")[level])}</span>`;
  }

  function safetyBadge(level) {
    const cls = level === "high" ? "critical" : level;
    return `<span class="severity-badge safety-badge ${cls}">${escapeHTML(t("axisSafety"))}: ${escapeHTML(t("safety")[level])}</span>`;
  }

  function regBadge(flag) {
    if (!flag) return "";
    return `<span class="reg-badge">${escapeHTML(t("regReviewNeeded"))}</span>`;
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

  function formatReasons(keys) {
    return (keys || []).map((key) => escapeHTML(t(key))).join(" · ");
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
    keywords.forEach((kw) => {
      if (kw.pattern.test(raw)) found.push(kw.label);
    });
    return found;
  }

  function showPatientDataDialog(matches, focusTarget, onContinue) {
    const root = $("#modal-root");
    if (!root) {
      onContinue();
      return;
    }
    root.innerHTML = `<div class="modal-backdrop" role="presentation">
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pd-modal-title" aria-describedby="pd-modal-desc">
        <h2 id="pd-modal-title">${t("patientGuardTitle")}</h2>
        <p id="pd-modal-desc">${t("patientGuardBody")}</p>
        <p class="modal-matches">${escapeHTML(t("patientGuardMatches", matches.join("، ")))}</p>
        <div class="modal-actions">
          <button type="button" class="button-primary" data-modal-action="edit">${t("patientGuardEditBtn")}</button>
          <button type="button" class="button-secondary" data-modal-action="continue">${t("patientGuardContinueBtn")}</button>
        </div>
      </div>
    </div>`;

    const close = () => {
      root.innerHTML = "";
      document.removeEventListener("keydown", onKeyDown);
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        focusTarget?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const editBtn = root.querySelector('[data-modal-action="edit"]');
    const continueBtn = root.querySelector('[data-modal-action="continue"]');
    const backdrop = root.querySelector(".modal-backdrop");

    editBtn?.addEventListener("click", () => {
      close();
      focusTarget?.focus();
    });
    continueBtn?.addEventListener("click", () => {
      close();
      onContinue();
    });
    backdrop?.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        close();
        focusTarget?.focus();
      }
    });
    editBtn?.focus();
  }

  function render() {
    app.classList.remove("page-enter");
    if (activeRole === "clinician") app.innerHTML = renderClinician();
    else if (activeRole === "engineering") app.innerHTML = renderEngineering();
    else app.innerHTML = renderLiaison();
    void app.offsetWidth;
    app.classList.add("page-enter");
    if (activeRole === "clinician") bindForm();
    else if (activeRole === "engineering") bindEngineering();
    else bindLiaison();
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
          <div class="field"><label for="category">${t("categoryLabel")} <span class="required">*</span></label><select id="category" name="category" required><option value="" selected disabled>${t("categoryPlaceholder")}</option>${CATEGORIES.map((cat) => `<option value="${escapeHTML(cat)}">${escapeHTML(categoryLabel(cat))}</option>`).join("")}</select></div>
          <div class="field field-wide asset-picker-box">
            <label for="asset-search">${t("assetPickerLabel")} <span class="required">*</span></label>
            <div class="asset-picker-controls">
              <input id="asset-search" type="search" placeholder="${t("assetSearchPlaceholder")}" aria-label="${t("assetSearchLabel")}" autocomplete="off" />
              <select id="asset-select" name="assetSelection" required aria-label="${t("assetPickerLabel")}">
                <option value="" selected disabled>${t("assetSelectPlaceholder")}</option>
                ${assets.map((asset) => `<option value="${escapeHTML(asset.assetId)}">${escapeHTML(asset.assetId)} — ${escapeHTML(assetDisplayName(asset, getLang()))} (${escapeHTML(asset.model)})</option>`).join("")}
                <option value="__manual__">${t("assetNotInRegistry")}</option>
              </select>
            </div>
            <p class="field-hint" id="asset-summary">${t("assetDeptFirst")}</p>
          </div>
          <div class="field manual-equipment-field is-hidden" id="manual-equipment-wrap"><label for="equipment">${t("equipment")} <span class="required">*</span></label><input id="equipment" name="equipment" placeholder="${t("equipmentPlaceholder")}" /></div>
          <div class="field manual-equipment-field is-hidden" id="manual-number-wrap"><label for="equipment-number">${t("equipmentNumber")} <span class="optional-hint">${t("optional")}</span></label><input id="equipment-number" name="equipmentNumber" placeholder="${t("equipmentNumberPlaceholder")}" /></div>
          <div class="field"><label for="reporter">${t("reporter")} <span class="required">*</span></label><input id="reporter" name="reporter" required autocomplete="name" placeholder="${t("reporterPlaceholder")}" /></div>
          <div class="field"><label for="extension">${t("extension")} <span class="required">*</span></label><input id="extension" name="extension" required inputmode="tel" placeholder="${t("extensionPlaceholder")}" /></div>
          <div class="field field-wide">
            <label for="description">${t("description")} <span class="required">*</span></label>
            <p class="privacy-hint" id="description-privacy-hint">${t("patientDataHint")}</p>
            <textarea id="description" name="description" required maxlength="500" aria-describedby="description-privacy-hint" placeholder="${t("descriptionPlaceholder")}"></textarea>
          </div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("riskQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="careStopped" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="careStopped" value="no" required /><span>${t("no")}</span></label></div></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("replacementQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="replacement" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="replacement" value="no" required /><span>${t("no")}</span></label></div></div>
          <div class="question-card field-wide"><div class="question-title"><span class="field-label">${t("harmQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="harm" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="harm" value="no" required /><span>${t("no")}</span></label><label class="radio-option"><input type="radio" name="harm" value="unsure" required /><span>${t("unsure")}</span></label></div></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("wrongOutputQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="wrongOutput" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="wrongOutput" value="no" required /><span>${t("no")}</span></label></div></div>
          <div class="question-card"><div class="question-title"><span class="field-label">${t("hazardQuestion")} <span class="required">*</span></span><span class="question-mark" aria-hidden="true">${t("questionMark")}</span></div><div class="radio-options"><label class="radio-option"><input type="radio" name="hazard" value="yes" required /><span>${t("yes")}</span></label><label class="radio-option"><input type="radio" name="hazard" value="no" required /><span>${t("no")}</span></label></div></div>
        </div>
        <div class="severity-preview three-axis-preview" id="severity-preview" aria-live="polite">
          <div class="severity-copy"><strong>${t("previewTitle")}</strong><p>${t("previewWaiting")}</p></div>
        </div>
        <section class="evidence-box is-hidden" id="evidence-guidance" aria-labelledby="evidence-title">
          <h3 id="evidence-title">${t("evidenceTitle")}</h3>
          <ol class="evidence-steps">
            <li>${t("evidenceStep1")}</li>
            <li>${t("evidenceStep2")}</li>
            <li>${t("evidenceStep3")}</li>
            <li>${t("evidenceStep4")}</li>
            <li>${t("evidenceStep5")}</li>
          </ol>
          <label class="check-row evidence-ack-row">
            <input type="checkbox" id="evidence-ack" name="evidenceAck" />
            <span>${t("evidenceAckLabel")} <span class="required">*</span></span>
          </label>
          <div class="form-grid" style="margin-top:10px">
            <div class="field">
              <label for="present-persons">${t("evidencePresentLabel")} <span class="optional-hint">${t("optional")}</span></label>
              <input id="present-persons" name="presentPersons" placeholder="${t("evidencePresentPlaceholder")}" />
            </div>
            <div class="field">
              <label for="device-preserved">${t("evidencePreservedLabel")} <span class="optional-hint">${t("optional")}</span></label>
              <select id="device-preserved" name="devicePreserved">
                <option value="">${t("evidencePreservedPlaceholder")}</option>
                <option value="yes">${t("yes")}</option>
                <option value="no">${t("no")}</option>
                <option value="not_applicable">${t("notApplicable")}</option>
              </select>
            </div>
          </div>
        </section>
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
    const eff = effectiveClassification(report, reportHasOpenAlert(report));
    const latestReply = report.replies?.at(-1);
    return `<article class="report-card">
      <div class="report-topline">
        <span class="report-id">${escapeHTML(report.id)}</span>
        <div class="badge-group">${safetyBadge(eff.safety)}${opBadge(eff.operational)}${regBadge(eff.regulatoryReview)}</div>
      </div>
      <h3 class="report-title">${escapeHTML(reportDeviceTitle(report))}</h3>
      <div class="report-meta"><span>${escapeHTML(departmentLabel(report.department))}</span><i class="meta-dot"></i><span>${escapeHTML(categoryLabel(report.category))}</span><i class="meta-dot"></i><span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span><i class="meta-dot"></i><span>${relativeTime(report.createdAt)}</span></div>
      ${latestReply ? `<div class="reply-preview"><strong>${t("lastReplyFrom", formatDate(latestReply.at))}</strong><p>${escapeHTML(demoText(latestReply.text))}</p></div>` : `<div class="report-meta"><span>${t("awaitingUpdate")}</span></div>`}
    </article>`;
  }

  function emptyState(title, copy) {
    return `<div class="empty-state"><span class="empty-symbol">${icon("inbox")}</span><strong>${title}</strong><p>${copy}</p></div>`;
  }

  function readFormClassificationInput(form) {
    const assetSelection = $("#asset-select", form)?.value || "";
    const chosenAssetId = assetSelection && assetSelection !== "__manual__" ? assetSelection : null;
    return {
      category: $("#category", form)?.value || "",
      careStopped: $('input[name="careStopped"]:checked', form)?.value || "",
      replacement: $('input[name="replacement"]:checked', form)?.value || "",
      harm: $('input[name="harm"]:checked', form)?.value || "",
      wrongOutput: $('input[name="wrongOutput"]:checked', form)?.value || "",
      hazard: $('input[name="hazard"]:checked', form)?.value || "",
      hasOpenAlert: Boolean(chosenAssetId && hasOpenAlertForAsset(chosenAssetId, alerts, assets))
    };
  }

  function needsEvidenceGuidance(input) {
    if (!input) return false;
    if (input.harm === "yes" || input.harm === "unsure") return true;
    const partial = classify({
      category: input.category || "other",
      careStopped: input.careStopped || "no",
      replacement: input.replacement || "yes",
      harm: input.harm || "no",
      wrongOutput: input.wrongOutput || "no",
      hazard: input.hazard || "no",
      hasOpenAlert: Boolean(input.hasOpenAlert)
    });
    return partial.safety === "high";
  }

  function updateEvidenceVisibility(form, input) {
    const box = $("#evidence-guidance", form);
    const ack = $("#evidence-ack", form);
    if (!box || !ack) return;
    const show = needsEvidenceGuidance(input);
    box.classList.toggle("is-hidden", !show);
    ack.required = show;
    if (!show) ack.checked = false;
  }

  function updateSeverityPreview() {
    const form = $("#report-form", app);
    const preview = $("#severity-preview", app);
    if (!form || !preview) return;
    const input = readFormClassificationInput(form);
    updateEvidenceVisibility(form, input);
    const ready = Boolean(input.category && input.careStopped && input.replacement && input.harm && input.wrongOutput && input.hazard);
    if (!ready) {
      preview.className = "severity-preview three-axis-preview";
      preview.innerHTML = `<div class="severity-copy"><strong>${t("previewTitle")}</strong><p>${t("previewWaiting")}</p></div>`;
      return;
    }
    const result = classify(input);
    const tone = result.safety === "high" || result.operational === "critical" ? "severity-critical" : result.safety === "medium" || result.operational === "medium" ? "severity-medium" : "";
    preview.className = `severity-preview three-axis-preview ${tone}`;
    preview.innerHTML = `<div class="severity-copy" style="width:100%">
      <strong>${t("previewTitle")}</strong>
      <div class="axis-preview-grid">
        <div class="axis-item">${safetyBadge(result.safety)}<p>${formatReasons(result.reasons.safety)}</p></div>
        <div class="axis-item">${opBadge(result.operational)}<p>${formatReasons(result.reasons.operational)}</p></div>
        <div class="axis-item">${result.regulatoryReview ? regBadge(true) : `<span class="status-badge">${escapeHTML(t("regReviewNotNeeded"))}</span>`}<p>${result.regulatoryReview ? formatReasons(result.reasons.regulatory) : escapeHTML(t("regReviewNotNeeded"))}</p></div>
      </div>
    </div>`;
  }

  function refreshAssetOptions(form) {
    const dept = $("#department", form)?.value || "";
    const query = $("#asset-search", form)?.value || "";
    const select = $("#asset-select", form);
    const summary = $("#asset-summary", form);
    if (!select) return;
    const prevValue = select.value;
    const filtered = filterAssets(assets, dept, query);
    const options = [`<option value="" ${!prevValue ? "selected" : ""} disabled>${t("assetSelectPlaceholder")}</option>`];
    filtered.forEach((asset) => {
      const selected = prevValue === asset.assetId ? "selected" : "";
      options.push(`<option value="${escapeHTML(asset.assetId)}" ${selected}>${escapeHTML(asset.assetId)} — ${escapeHTML(assetDisplayName(asset, getLang()))} (${escapeHTML(asset.model)} · ${escapeHTML(asset.serial)})</option>`);
    });
    options.push(`<option value="__manual__" ${prevValue === "__manual__" ? "selected" : ""}>${t("assetNotInRegistry")}</option>`);
    select.innerHTML = options.join("");
    if (prevValue && prevValue !== "__manual__" && !filtered.some((a) => a.assetId === prevValue)) {
      select.value = "";
    }
    syncAssetSelection(form, filtered.length);
    if (summary && !select.value) {
      summary.textContent = filtered.length ? t("assetDeptFirst") : t("assetNoMatches");
    }
  }

  function syncAssetSelection(form) {
    const select = $("#asset-select", form);
    const manualWrap = $("#manual-equipment-wrap", form);
    const numberWrap = $("#manual-number-wrap", form);
    const equipmentInput = $("#equipment", form);
    const numberInput = $("#equipment-number", form);
    const categorySelect = $("#category", form);
    const departmentSelect = $("#department", form);
    const summary = $("#asset-summary", form);
    if (!select) return;
    const val = select.value;
    const isManual = val === "__manual__";
    manualWrap?.classList.toggle("is-hidden", !isManual);
    numberWrap?.classList.toggle("is-hidden", !isManual);
    if (equipmentInput) equipmentInput.required = isManual;

    if (!isManual && val) {
      const asset = getAssetById(assets, val);
      if (asset) {
        if (categorySelect) categorySelect.value = asset.category;
        if (departmentSelect && !departmentSelect.value) departmentSelect.value = asset.department;
        if (equipmentInput) equipmentInput.value = asset.nameAr;
        if (numberInput) numberInput.value = asset.assetId;
        if (summary) {
          const openAlert = hasOpenAlertForAsset(asset.assetId, alerts, assets);
          summary.innerHTML = `${escapeHTML(t("assetSummary", asset))}${openAlert ? ` <span class="reg-badge">${escapeHTML(t("openAlertAssetBadge"))}</span>` : ""}`;
        }
      }
    } else if (isManual) {
      if (summary) summary.textContent = t("assetNotInRegistry");
    }
    updateSeverityPreview();
  }

  function bindForm() {
    const form = $("#report-form", app);
    if (!form) return;
    $("#department", form)?.addEventListener("change", () => refreshAssetOptions(form));
    $("#asset-search", form)?.addEventListener("input", () => refreshAssetOptions(form));
    $("#asset-select", form)?.addEventListener("change", () => syncAssetSelection(form));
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
      const assetSelection = data.get("assetSelection");
      const chosenAsset = assetSelection && assetSelection !== "__manual__" ? getAssetById(assets, assetSelection) : null;
      const createdAt = new Date().toISOString();
      const input = {
        category: data.get("category"),
        careStopped: data.get("careStopped"),
        replacement: data.get("replacement"),
        harm: data.get("harm"),
        wrongOutput: data.get("wrongOutput"),
        hazard: data.get("hazard"),
        hasOpenAlert: Boolean(chosenAsset && hasOpenAlertForAsset(chosenAsset.assetId, alerts, assets)),
        failedRequiredTest: false
      };
      const requireEvidence = needsEvidenceGuidance(input);
      const evidenceAck = Boolean($("#evidence-ack", form)?.checked);
      if (requireEvidence && !evidenceAck) {
        toast(t("evidenceAckRequired"), "error");
        $("#evidence-ack", form)?.focus();
        return;
      }
      const finalizeSubmit = () => {
        const report = {
          id: makeReportId(reports),
          department: data.get("department").trim(),
          assetId: chosenAsset ? chosenAsset.assetId : null,
          equipment: chosenAsset ? chosenAsset.nameAr : data.get("equipment").trim(),
          equipmentNumber: chosenAsset ? chosenAsset.assetId : data.get("equipmentNumber").trim(),
          category: input.category,
          description: data.get("description").trim(),
          reporter: data.get("reporter").trim(),
          extension: data.get("extension").trim(),
          careStopped: input.careStopped,
          replacement: input.replacement,
          harm: input.harm,
          wrongOutput: input.wrongOutput,
          hazard: input.hazard,
          failedRequiredTest: false,
          classification: classify(input),
          overrides: { operational: null, safety: null, regulatoryReview: null },
          evidence: {
            ack: requireEvidence ? evidenceAck : false,
            presentPersons: requireEvidence ? (data.get("presentPersons") || "").trim() : "",
            devicePreserved: requireEvidence ? (data.get("devicePreserved") || "") : ""
          },
          liaison: { decision: "pending", reason: "", awarenessAt: createdAt, reportedAt: "", ncmdrRef: "", decidedBy: "", decidedAt: "" },
          status: "جديد",
          createdAt,
          statusEvents: [{ status: "جديد", at: createdAt }],
          replies: []
        };
        reports.unshift(report);
        if (!persistReports()) { reports.shift(); return; }
        render();
        toast(t("submitted", report.id));
        app.focus();
      };

      const descMatches = scanPatientData(data.get("description"));
      if (descMatches.length) {
        showPatientDataDialog(descMatches, $("#description", form), finalizeSubmit);
        return;
      }
      finalizeSubmit();
    });
  }

  function renderEngineering() {
    const sorted = [...reports].sort((a, b) => compareEngineeringQueue(a, b, reportHasOpenAlert));
    const openCount = reports.filter((report) => report.status !== "تم الإصلاح").length;
    const awaitingLiaisonCount = reports.filter((report) => effectiveClassification(report, reportHasOpenAlert(report)).regulatoryReview && (!report.liaison || report.liaison.decision === "pending")).length;
    const unansweredAlertsCount = alerts.filter((alert) => alert.status === "open").length;
    const openHighSafetyCount = reports.filter((report) => report.status !== "تم الإصلاح" && effectiveClassification(report, reportHasOpenAlert(report)).safety === "high").length;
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
          <article class="metric-card ${openHighSafetyCount ? "critical-metric" : ""}"><span class="metric-label">${t("metricOpenHighSafety")}</span><strong class="metric-value">${openHighSafetyCount}<small>${t("unitReport")}</small></strong></article>
          <article class="metric-card ${awaitingLiaisonCount ? "warn-metric" : ""}"><span class="metric-label">${t("metricAwaitingLiaison")}</span><strong class="metric-value">${awaitingLiaisonCount}<small>${t("unitReport")}</small></strong></article>
          <article class="metric-card ${unansweredAlertsCount ? "warn-metric" : ""}"><span class="metric-label">${t("metricUnansweredAlerts")}</span><strong class="metric-value">${unansweredAlertsCount}<small>${t("unitAlert")}</small></strong></article>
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

  function renderOverrideAudit(label, ov) {
    if (!ov) return "";
    return `<div class="override-audit-line"><strong>${escapeHTML(label)}:</strong> ${escapeHTML(t("overrideAudit", demoText(ov.by), formatDate(ov.at), demoText(ov.reason)))}</div>`;
  }

  function renderEvidenceSummary(evidence) {
    if (!evidence || (!evidence.ack && !evidence.presentPersons && !evidence.devicePreserved)) return "";
    const preservedLabel = evidence.devicePreserved === "yes"
      ? t("yes")
      : evidence.devicePreserved === "no"
        ? t("no")
        : evidence.devicePreserved === "not_applicable"
          ? t("notApplicable")
          : t("unspecified");
    return `<div class="evidence-summary">
      <strong>${t("evidenceSectionEng")}:</strong>
      <span>${evidence.ack ? t("evidenceAckedTag") : ""}</span>
      ${evidence.devicePreserved ? `<span> · ${t("evidencePreservedLabel")} ${escapeHTML(preservedLabel)}</span>` : ""}
      ${evidence.presentPersons ? `<span> · ${t("evidencePresentLabel")}: ${escapeHTML(evidence.presentPersons)}</span>` : ""}
    </div>`;
  }

  function renderEngineeringCard(report) {
    const eff = effectiveClassification(report, reportHasOpenAlert(report));
    const auto = eff.auto;
    const ov = report.overrides || {};
    const asset = getAssetById(assets, report.assetId);
    const statusHistory = (report.statusEvents || []).map((event) => `${escapeHTML(statusLabel(event.status))} · ${formatDate(event.at)}`).join(t("historySeparator"));
    const replies = report.replies || [];
    const idAttr = escapeHTML(report.id);

    const opSel = ov.operational?.value || "auto";
    const safSel = ov.safety?.value || "auto";
    const regSel = ov.regulatoryReview ? String(ov.regulatoryReview.value) : "auto";

    return `<article class="engineering-card" data-report-id="${idAttr}">
      <div class="engineering-card-main">
        <div class="report-topline">
          <span class="report-id">${idAttr}</span>
          <div class="badge-group">${safetyBadge(eff.safety)}${opBadge(eff.operational)}${regBadge(eff.regulatoryReview)}<span class="status-badge ${statusClass(report.status)}">${escapeHTML(statusLabel(report.status))}</span></div>
        </div>
        <div class="engineering-card-title-row"><h3>${escapeHTML(reportDeviceTitle(report))}</h3><span class="meta-dot"></span><span class="report-meta">${escapeHTML(departmentLabel(report.department))}</span><span class="meta-dot"></span><span class="report-meta">${escapeHTML(t("categoryMeta", categoryLabel(report.category)))}</span></div>
        <p class="engineering-description">${escapeHTML(demoText(report.description))}</p>
        <div class="engineering-meta"><span>${t("reporterMeta", escapeHTML(demoText(report.reporter)))}</span><span>${t("extensionMeta", escapeHTML(report.extension))}</span><span>${asset ? escapeHTML(t("assetMeta", asset)) : t("deviceNumberMeta", escapeHTML(report.equipmentNumber || t("unspecified")))}</span><span>${formatDate(report.createdAt)} · ${relativeTime(report.createdAt)}</span></div>
        <div class="auto-block">
          <div class="auto-severity"><strong>${t("originalAuto")}:</strong> ${safetyBadge(auto.safety)} ${opBadge(auto.operational)} ${auto.regulatoryReview ? regBadge(true) : ""}</div>
          <div class="auto-reasons">${formatReasons(auto.reasons.safety)} · ${formatReasons(auto.reasons.operational)}${auto.reasons.regulatory.length ? ` · ${formatReasons(auto.reasons.regulatory)}` : ""}</div>
          ${renderOverrideAudit(t("axisSafety"), ov.safety)}
          ${renderOverrideAudit(t("axisOperational"), ov.operational)}
          ${renderOverrideAudit(t("axisRegulatory"), ov.regulatoryReview)}
        </div>
        ${renderEvidenceSummary(report.evidence)}
        ${replies.length ? `<div class="reply-preview"><strong>${t("lastUpdate", formatDate(replies.at(-1).at))}</strong><p>${escapeHTML(demoText(replies.at(-1).text))}</p></div>` : ""}
        <div class="history-note"><strong>${t("statusHistory")}</strong> ${statusHistory}</div>
      </div>
      <div class="engineering-side">
        <div>
          <label class="control-label" for="status-${idAttr}">${t("statusLabel")}</label>
          <select class="severity-select status-select" id="status-${idAttr}" data-action="status" aria-label="${t("statusAria", idAttr)}">${STATUSES.map((status) => `<option value="${escapeHTML(status)}" ${report.status === status ? "selected" : ""}>${escapeHTML(statusLabel(status))}</option>`).join("")}</select>
        </div>
        <label class="check-row"><input type="checkbox" data-action="failed-test" ${report.failedRequiredTest ? "checked" : ""} /><span>${t("failedTestLabel")}</span></label>
        <form class="override-form" data-action="override">
          <span class="control-label">${t("overrideSectionTitle")}</span>
          <div class="override-grid">
            <label class="mini-field"><span>${t("overrideSafety")}</span><select class="severity-select" name="safety"><option value="auto" ${safSel === "auto" ? "selected" : ""}>${t("autoOption", t("safety")[auto.safety])}</option><option value="high" ${safSel === "high" ? "selected" : ""}>${t("safety").high}</option><option value="medium" ${safSel === "medium" ? "selected" : ""}>${t("safety").medium}</option><option value="low" ${safSel === "low" ? "selected" : ""}>${t("safety").low}</option></select></label>
            <label class="mini-field"><span>${t("overrideOperational")}</span><select class="severity-select" name="operational"><option value="auto" ${opSel === "auto" ? "selected" : ""}>${t("autoOption", t("priority")[auto.operational])}</option><option value="critical" ${opSel === "critical" ? "selected" : ""}>${t("priority").critical}</option><option value="medium" ${opSel === "medium" ? "selected" : ""}>${t("priority").medium}</option><option value="low" ${opSel === "low" ? "selected" : ""}>${t("priority").low}</option></select></label>
            <label class="mini-field"><span>${t("overrideRegulatory")}</span><select class="severity-select" name="regulatoryReview"><option value="auto" ${regSel === "auto" ? "selected" : ""}>${t("autoOption", auto.regulatoryReview ? t("regOptionTrue") : t("regOptionFalse"))}</option><option value="true" ${regSel === "true" ? "selected" : ""}>${t("regOptionTrue")}</option><option value="false" ${regSel === "false" ? "selected" : ""}>${t("regOptionFalse")}</option></select></label>
          </div>
          <input class="reply-input" name="by" placeholder="${t("overrideByPlaceholder")}" aria-label="${t("overrideByLabel")}" />
          <input class="reply-input" name="reason" placeholder="${t("overrideReasonPlaceholder")}" aria-label="${t("overrideReasonLabel")}" />
          <div class="override-actions"><button type="submit" class="button-secondary">${t("overrideSaveBtn")}</button><button type="button" class="button-quiet" data-action="reset-override">${t("overrideResetBtn")}</button></div>
        </form>
        <form class="reply-row" data-action="reply"><label class="sr-only" for="reply-${idAttr}">${t("replyLabel")}</label><input id="reply-${idAttr}" class="reply-input" name="reply" maxlength="300" placeholder="${t("replyPlaceholder")}" required /><button type="submit" class="button-secondary">${t("add")}</button></form>
      </div>
    </article>`;
  }

  function bindEngineering() {
    const view = $("#engineering-view", app);
    if (!view) return;
    $("#status-filter", view).addEventListener("change", (event) => { currentFilters.status = event.target.value; render(); });
    $("#department-filter", view).addEventListener("change", (event) => { currentFilters.department = event.target.value; render(); });
    view.addEventListener("change", handleEngineeringChange);
    view.addEventListener("submit", handleEngineeringSubmit);
    view.addEventListener("click", handleEngineeringClick);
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
    if (control.dataset.action === "failed-test") {
      report.failedRequiredTest = Boolean(control.checked);
      commit();
      toast(t("failedTestSaved"));
    }
  }

  function handleEngineeringClick(event) {
    const btn = event.target.closest('[data-action="reset-override"]');
    if (!btn) return;
    const report = findReportFrom(btn);
    if (!report) return;
    report.overrides = { operational: null, safety: null, regulatoryReview: null };
    commit();
    toast(t("overrideCleared"));
  }

  function handleEngineeringSubmit(event) {
    const overrideForm = event.target.closest('form[data-action="override"]');
    if (overrideForm) {
      event.preventDefault();
      const report = findReportFrom(overrideForm);
      if (!report) return;
      const safetyVal = overrideForm.elements.safety.value;
      const opVal = overrideForm.elements.operational.value;
      const regVal = overrideForm.elements.regulatoryReview.value;
      const by = overrideForm.elements.by.value.trim();
      const reason = overrideForm.elements.reason.value.trim();
      const anyCustom = safetyVal !== "auto" || opVal !== "auto" || regVal !== "auto";
      if (!anyCustom) {
        report.overrides = { operational: null, safety: null, regulatoryReview: null };
        commit();
        toast(t("overrideCleared"));
        return;
      }
      if (!by || !reason) {
        toast(t("overrideNeedReason"), "error");
        (!by ? overrideForm.elements.by : overrideForm.elements.reason).focus();
        return;
      }
      const at = new Date().toISOString();
      report.overrides = {
        safety: safetyVal === "auto" ? null : { value: safetyVal, by, at, reason },
        operational: opVal === "auto" ? null : { value: opVal, by, at, reason },
        regulatoryReview: regVal === "auto" ? null : { value: regVal === "true", by, at, reason }
      };
      commit();
      toast(t("overrideSaved"));
      return;
    }

    const form = event.target.closest('form[data-action="reply"]');
    if (!form) return;
    event.preventDefault();
    const report = findReportFrom(form);
    const input = form.elements.reply;
    const text = input.value.trim();
    if (!text || !report) { input.focus(); return; }
    const finalizeReply = () => {
      report.replies ||= [];
      report.replies.push({ text, at: new Date().toISOString() });
      commit();
      toast(t("replyAdded"));
    };
    const replyMatches = scanPatientData(text);
    if (replyMatches.length) {
      showPatientDataDialog(replyMatches, input, finalizeReply);
      return;
    }
    finalizeReply();
  }

  function toDateInputValue(iso) {
    if (!iso) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
  }

  function daysElapsedSince(dateStr) {
    if (!dateStr) return 0;
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 86400000));
  }

  function yesNoBilingual(val) {
    if (val === "yes") return "نعم / Yes";
    if (val === "no") return "لا / No";
    if (val === "unsure") return "غير متأكد / Unsure";
    if (val === "not_applicable") return "لا ينطبق / Not applicable";
    return "غير محدد / Unspecified";
  }

  function buildPreparedReportText(report) {
    const asset = getAssetById(assets, report.assetId);
    const eff = effectiveClassification(report, reportHasOpenAlert(report));
    const liaison = report.liaison || {};
    const awareness = liaison.awarenessAt || report.createdAt;
    const elapsed = daysElapsedSince(awareness);
    const deptEn = Jisr.i18n.DEPARTMENT_EN[report.department] || report.department;
    const catAr = Jisr.I18N.ar.category[report.category] || report.category;
    const catEn = Jisr.I18N.en.category[report.category] || report.category;
    const ev = report.evidence || {};

    const lines = [
      "=== جسر — مسودة بلاغ حوادث الأجهزة الطبية (NCMDR) / Jisr — Medical Device Incident Report Draft ===",
      `رقم البلاغ الداخلي / Internal Report ID: ${report.id}`,
      `القسم / Department: ${report.department} / ${deptEn}`,
      "",
      "--- بيانات الجهاز / Device Details ---",
      `معرّف الأصل / Asset ID: ${asset ? asset.assetId : (report.equipmentNumber || "غير محدد / Unspecified")}`,
      `اسم الجهاز / Device Name: ${asset ? `${asset.nameAr} / ${asset.nameEn}` : report.equipment}`,
      `الفئة / Category: ${catAr} / ${catEn}`,
      `الشركة المصنّعة / Manufacturer: ${asset ? asset.manufacturer : "غير محدد / Unspecified"}`,
      `الطراز / Model: ${asset ? asset.model : "غير محدد / Unspecified"}`,
      `الرقم التسلسلي / Serial Number: ${asset ? asset.serial : "غير محدد / Unspecified"}`,
      "",
      "--- التواريخ والمهل / Dates & Timelines ---",
      `تاريخ إنشاء البلاغ / Report Created: ${report.createdAt || "—"}`,
      `تاريخ العلم بالحادثة / Date of Awareness: ${toDateInputValue(awareness) || "—"} (${elapsed} يوم / days elapsed)`,
      `تاريخ الإبلاغ للهيئة / Date Reported to SFDA: ${liaison.reportedAt || "—"}`,
      `رقم مرجع NCMDR / NCMDR Reference: ${liaison.ncmdrRef || "—"}`,
      "ملاحظة مرجعية / Reference Note: مهل استرشادية وفق MDS-REQ 11 (2 / 10 / 30 يوماً حسب الخطورة) — تحقق من النص الرسمي | Indicative timelines per MDS-REQ 11 (2 / 10 / 30 days by severity) — verify against official text.",
      "",
      "--- وصف الحادثة والتقييم / Incident Description & Assessment ---",
      `وصف العطل / Description: ${report.description}`,
      `توقف الرعاية أو خطر السلامة / Care Stopped or Safety at Risk: ${yesNoBilingual(report.careStopped)}`,
      `توفر جهاز بديل / Replacement Available: ${yesNoBilingual(report.replacement)}`,
      `أذى مريض أو موظف / Patient or Staff Harm: ${yesNoBilingual(report.harm)}`,
      `نتائج أو جرعات غير صحيحة / Wrong Results or Doses: ${yesNoBilingual(report.wrongOutput)}`,
      `خطر كهربائي أو حريق أو تلوث / Electrical, Fire, or Contamination Hazard: ${yesNoBilingual(report.hazard)}`,
      `فشل الجهاز في اختبار مطلوب / Failed Required Test: ${report.failedRequiredTest ? "نعم / Yes" : "لا / No"}`,
      `التصنيف الفعلي / Effective Classification: Safety=${eff.safety} | Operational=${eff.operational} | RegulatoryReview=${eff.regulatoryReview}`,
      "",
      "--- حفظ الأدلة / Evidence Preservation ---",
      `الإقرار بقراءة الإرشاد / Guidance Acknowledged: ${ev.ack ? "نعم / Yes" : "لا / No"}`,
      `حفظ الجهاز وملحقاته / Device Preserved: ${yesNoBilingual(ev.devicePreserved)}`,
      `الحاضرون / Present Persons: ${ev.presentPersons || "غير محدد / Unspecified"}`,
      "",
      "--- الإجراءات المتخذة / Actions Taken ---",
      "سجل الحالات / Status History:"
    ];

    (report.statusEvents || []).forEach((item) => {
      const enStatus = Jisr.i18n.STATUS_EN[item.status] || item.status;
      lines.push(`  - ${item.status} / ${enStatus} @ ${item.at}`);
    });

    lines.push("ملاحظات وردود الهندسة / Engineering Notes & Replies:");
    if (report.replies && report.replies.length) {
      report.replies.forEach((reply) => {
        lines.push(`  - [${reply.at}] ${reply.text}`);
      });
    } else {
      lines.push("  - لا توجد ردود مسجلة / No replies logged");
    }

    lines.push(
      "",
      "--- قرار ضابط الاتصال / Liaison Officer Decision ---",
      `القرار / Decision: ${Jisr.I18N.ar.liaisonDecision[liaison.decision || "pending"]} / ${Jisr.I18N.en.liaisonDecision[liaison.decision || "pending"]}`,
      `سبب القرار / Rationale: ${liaison.reason || "—"}`,
      `ضابط الاتصال / Decided By: ${liaison.decidedBy || "—"}`,
      `وقت القرار / Decided At: ${liaison.decidedAt || "—"}`,
      "",
      "تنبيه / Disclaimer: يجهّز هذا النص للمراجعة فقط ولا يُرسل إلى الهيئة العامة للغذاء والدواء (SFDA). | Prepared for review only; does not submit to SFDA."
    );
    return lines.join("\n");
  }

  function renderLiaison() {
    const flaggedPending = reports
      .filter((report) => effectiveClassification(report, reportHasOpenAlert(report)).regulatoryReview && (!report.liaison || report.liaison.decision === "pending"))
      .sort((a, b) => compareEngineeringQueue(a, b, reportHasOpenAlert));
    const decided = reports
      .filter((report) => report.liaison && (report.liaison.decision === "report" || report.liaison.decision === "no_report"))
      .sort((a, b) => new Date(b.liaison.decidedAt || b.createdAt) - new Date(a.liaison.decidedAt || a.createdAt));
    const openAlertsCount = alerts.filter((alert) => alert.status === "open").length;

    const activeList = liaisonTab === "decided" ? decided : flaggedPending;
    const preparedReport = preparedReportId ? reports.find((r) => r.id === preparedReportId) : null;

    return `<section class="page-head engineering-head">
      <div><h1>${t("liaisonHeading")}</h1><p class="subhead">${t("liaisonSub")}</p></div>
      <div class="head-note">${icon("shield")}<span>${t("liaisonNote")}</span></div>
    </section>
    <section class="liaison-layout" id="liaison-view">
      <div class="mds-banner" role="note">
        ${icon("clock")}
        <span>${t("mdsReq11Note")}</span>
      </div>
      ${preparedReport ? `<section class="panel draft-panel" aria-labelledby="draft-panel-title">
        <div class="draft-head">
          <div><h2 id="draft-panel-title">${t("liaisonDraftTitle")}</h2><p class="report-id">${escapeHTML(preparedReport.id)}</p></div>
          <div class="draft-actions">
            <button type="button" class="button-primary" data-action="copy-draft">${t("liaisonCopyBtn")}</button>
            <button type="button" class="button-secondary" data-action="close-draft">${t("liaisonCloseDraftBtn")}</button>
          </div>
        </div>
        <textarea id="prepared-draft-text" class="draft-textarea" readonly rows="16" aria-label="${t("liaisonDraftTitle")}">${escapeHTML(buildPreparedReportText(preparedReport))}</textarea>
      </section>` : ""}
      <section class="panel workspace-panel">
        <div class="workspace-toolbar">
          <div class="tab-bar" role="tablist" aria-label="${t("liaisonHeading")}">
            <button type="button" class="tab-button ${liaisonTab === "pending" ? "is-active" : ""}" role="tab" aria-selected="${liaisonTab === "pending"}" data-action="liaison-tab" data-tab="pending">${t("liaisonTabPending", flaggedPending.length)}</button>
            <button type="button" class="tab-button ${liaisonTab === "decided" ? "is-active" : ""}" role="tab" aria-selected="${liaisonTab === "decided"}" data-action="liaison-tab" data-tab="decided">${t("liaisonTabDecided", decided.length)}</button>
            <button type="button" class="tab-button ${liaisonTab === "alerts" ? "is-active" : ""}" role="tab" aria-selected="${liaisonTab === "alerts"}" data-action="liaison-tab" data-tab="alerts">${t("liaisonTabAlerts", openAlertsCount)}</button>
          </div>
        </div>
        ${liaisonTab === "alerts"
          ? renderAlertsPanel()
          : `<div class="engineering-list">
              ${activeList.length
                ? activeList.map(renderLiaisonCard).join("")
                : emptyState(
                    liaisonTab === "decided" ? t("liaisonNoDecidedTitle") : t("liaisonNoPendingTitle"),
                    liaisonTab === "decided" ? t("liaisonNoDecidedCopy") : t("liaisonNoPendingCopy")
                  )}
            </div>`}
      </section>
    </section>`;
  }

  function renderAlertsPanel() {
    const orderedAlerts = [...alerts].sort((a, b) => (a.status === b.status ? 0 : a.status === "open" ? -1 : 1) || new Date(b.issuedAt) - new Date(a.issuedAt));
    return `<div class="alerts-section">
      <details class="add-alert-details">
        <summary>${t("alertsAddToggle")}</summary>
        <form class="add-alert-form" data-action="add-alert">
          <div class="form-grid">
            <div class="field"><label for="new-alert-ref">${t("alertRefLabel")} <span class="required">*</span></label><input id="new-alert-ref" name="ref" required placeholder="${t("alertRefPlaceholder")}" /></div>
            <div class="field"><label for="new-alert-issued">${t("alertIssuedLabel")} <span class="required">*</span></label><input id="new-alert-issued" name="issuedAt" type="date" required value="${new Date().toISOString().slice(0, 10)}" /></div>
            <div class="field"><label for="new-alert-mfg">${t("alertMfgLabel")} <span class="required">*</span></label><input id="new-alert-mfg" name="manufacturer" required placeholder="${t("alertMfgPlaceholder")}" /></div>
            <div class="field"><label for="new-alert-model">${t("alertModelLabel")} <span class="required">*</span></label><input id="new-alert-model" name="model" required placeholder="${t("alertModelPlaceholder")}" /></div>
            <div class="field"><label for="new-alert-serials">${t("alertSerialsLabel")}</label><input id="new-alert-serials" name="serials" placeholder="${t("alertSerialsPlaceholder")}" /></div>
            <div class="field"><label for="new-alert-lots">${t("alertLotsLabel")}</label><input id="new-alert-lots" name="lots" placeholder="${t("alertLotsPlaceholder")}" /></div>
            <div class="field field-wide"><label for="new-alert-action">${t("alertActionLabel")} <span class="required">*</span></label><textarea id="new-alert-action" name="actionRequired" required rows="2" placeholder="${t("alertActionPlaceholder")}"></textarea></div>
          </div>
          <div style="margin-top:10px"><button type="submit" class="button-primary">${t("alertCreateBtn")}</button></div>
        </form>
      </details>
      <div class="engineering-list">
        ${orderedAlerts.map(renderAlertCard).join("")}
      </div>
    </div>`;
  }

  function renderAlertCard(alert) {
    const matches = matchAlertToAssets(alert, assets);
    const idAttr = escapeHTML(alert.id);
    const defaultResult = alert.response?.result || (matches.length ? "affected" : "not_affected");
    const isZeroMatches = matches.length === 0;

    return `<article class="engineering-card alert-card" data-alert-id="${idAttr}">
      <div class="engineering-card-main">
        <div class="report-topline">
          <span class="report-id">${escapeHTML(alert.ref)} · ${idAttr}</span>
          <div class="badge-group">
            <span class="severity-badge ${alert.status === "open" ? "critical" : "low"}">${escapeHTML(t("alertStatus")[alert.status])}</span>
            ${alert.response ? `<span class="status-badge ${alert.response.result === "not_affected" ? "done" : "waiting"}">${escapeHTML(t("alertResult")[alert.response.result])}</span>` : ""}
          </div>
        </div>
        <div class="engineering-card-title-row">
          <h3>${escapeHTML(alert.manufacturer)} — ${escapeHTML(alert.model)}</h3>
          <span class="meta-dot"></span>
          <span class="report-meta">${escapeHTML(alert.issuedAt)}</span>
        </div>
        <p class="engineering-description">${escapeHTML(demoText(alert.actionRequired))}</p>
        <div class="engineering-meta">
          ${alert.serials && alert.serials.length ? `<span>SN: ${escapeHTML(alert.serials.join(", "))}</span>` : ""}
          ${alert.lots && alert.lots.length ? `<span>Lot: ${escapeHTML(alert.lots.join(", "))}</span>` : ""}
        </div>
        <div class="alert-matches-box">
          <strong>${t("alertMatchedHeading", matches.length)}</strong>
          ${matches.length
            ? `<ul class="match-list">${matches.map(({ asset, level }) => `<li><span class="report-id">${escapeHTML(asset.assetId)}</span> ${escapeHTML(assetDisplayName(asset, getLang()))} — ${escapeHTML(departmentLabel(asset.department))} (SN: ${escapeHTML(asset.serial)}) <span class="match-level-pill ${level}">${escapeHTML(t("alertMatchLevel")[level])}</span></li>`).join("")}</ul>`
            : `<p class="zero-match-warning" role="alert">${t("alertZeroMatchWarning")}</p>`}
        </div>
        ${alert.response ? `<div class="history-note"><strong>${escapeHTML(t("alertResponseSummary", t("alertResult")[alert.response.result], alert.response.checkedBy, formatDate(alert.response.checkedAt)))}</strong>${alert.response.note ? ` — ${escapeHTML(alert.response.note)}` : ""}</div>` : ""}
      </div>
      <div class="engineering-side">
        ${alert.status === "open"
          ? `<form class="liaison-form" data-action="close-alert" data-zero-matches="${isZeroMatches ? "1" : "0"}">
              <label class="mini-field">
                <span>${t("alertResponseResultLabel")}</span>
                <select class="severity-select" name="result">
                  <option value="affected" ${defaultResult === "affected" ? "selected" : ""}>${t("alertResult").affected}</option>
                  <option value="not_affected" ${defaultResult === "not_affected" ? "selected" : ""}>${t("alertResult").not_affected}</option>
                </select>
              </label>
              <label class="mini-field">
                <span>${t("alertCheckedByLabel")} <span class="required">*</span></span>
                <input type="text" class="reply-input" name="checkedBy" value="${escapeHTML(alert.response?.checkedBy || "")}" placeholder="${t("alertCheckedByPlaceholder")}" required />
              </label>
              <label class="mini-field">
                <span>${t("alertNoteLabel")} <span class="required">*</span></span>
                <textarea class="reply-input liaison-textarea" name="note" rows="2" placeholder="${t("alertNotePlaceholder")}" required>${escapeHTML(alert.response?.note || "")}</textarea>
              </label>
              ${isZeroMatches ? `<label class="check-row"><input type="checkbox" name="manualVerified" ${alert.response?.manualVerified ? "checked" : ""} /><span>${t("alertManualVerifyLabel")}</span></label>` : ""}
              <button type="submit" class="button-primary">${t("alertCloseBtn")}</button>
            </form>`
          : `<button type="button" class="button-secondary" data-action="reopen-alert">${t("alertReopenBtn")}</button>`}
      </div>
    </article>`;
  }

  function renderLiaisonCard(report) {
    const eff = effectiveClassification(report, reportHasOpenAlert(report));
    const asset = getAssetById(assets, report.assetId);
    const liaison = report.liaison || { decision: "pending", reason: "", awarenessAt: report.createdAt, reportedAt: "", ncmdrRef: "", decidedBy: "", decidedAt: "" };
    const awarenessVal = toDateInputValue(liaison.awarenessAt || report.createdAt);
    const elapsed = daysElapsedSince(liaison.awarenessAt || report.createdAt);
    const idAttr = escapeHTML(report.id);
    const decisionBadgeCls = liaison.decision === "report" ? "critical" : liaison.decision === "no_report" ? "low" : "medium";

    return `<article class="engineering-card liaison-card" data-report-id="${idAttr}">
      <div class="engineering-card-main">
        <div class="report-topline">
          <span class="report-id">${idAttr}</span>
          <div class="badge-group">
            ${safetyBadge(eff.safety)}
            ${opBadge(eff.operational)}
            <span class="severity-badge ${decisionBadgeCls}">${escapeHTML(t("liaisonDecision")[liaison.decision || "pending"])}</span>
          </div>
        </div>
        <div class="engineering-card-title-row">
          <h3>${escapeHTML(reportDeviceTitle(report))}</h3>
          <span class="meta-dot"></span>
          <span class="report-meta">${escapeHTML(departmentLabel(report.department))}</span>
          <span class="meta-dot"></span>
          <span class="report-meta">${escapeHTML(t("categoryMeta", categoryLabel(report.category)))}</span>
        </div>
        <p class="engineering-description">${escapeHTML(demoText(report.description))}</p>
        <div class="engineering-meta">
          <span>${asset ? escapeHTML(t("assetMeta", asset)) : t("deviceNumberMeta", escapeHTML(report.equipmentNumber || t("unspecified")))}</span>
          <span>${formatDate(report.createdAt)}</span>
        </div>
        <div class="elapsed-box">
          <strong>${t("daysSinceAwareness", elapsed)}</strong>
          <span>${t("mdsReq11Note")}</span>
        </div>
        ${eff.auto.reasons.regulatory.length ? `<div class="auto-reasons" style="margin-top:8px">${formatReasons(eff.auto.reasons.regulatory)}</div>` : ""}
        ${liaison.decidedAt ? `<div class="history-note"><strong>${escapeHTML(t("decidedMeta", liaison.decidedBy, formatDate(liaison.decidedAt)))}</strong>${liaison.reason ? ` — ${escapeHTML(liaison.reason)}` : ""}</div>` : ""}
        <div style="margin-top:12px">
          <button type="button" class="button-secondary" data-action="prepare-report">${t("liaisonPrepareBtn")}</button>
        </div>
      </div>
      <div class="engineering-side">
        <form class="liaison-form" data-action="liaison-decision">
          <label class="mini-field">
            <span>${t("liaisonDecisionLabel")}</span>
            <select class="severity-select" name="decision">
              <option value="pending" ${liaison.decision === "pending" ? "selected" : ""}>${t("liaisonDecision").pending}</option>
              <option value="report" ${liaison.decision === "report" ? "selected" : ""}>${t("liaisonDecision").report}</option>
              <option value="no_report" ${liaison.decision === "no_report" ? "selected" : ""}>${t("liaisonDecision").no_report}</option>
            </select>
          </label>
          <label class="mini-field">
            <span>${t("liaisonReasonLabel")}</span>
            <textarea class="reply-input liaison-textarea" name="reason" rows="2" placeholder="${t("liaisonReasonPlaceholder")}">${escapeHTML(liaison.reason || "")}</textarea>
          </label>
          <div class="liaison-two-col">
            <label class="mini-field">
              <span>${t("liaisonAwarenessLabel")}</span>
              <input type="date" class="reply-input" name="awarenessAt" value="${escapeHTML(awarenessVal)}" />
            </label>
            <label class="mini-field">
              <span>${t("liaisonReportedAtLabel")}</span>
              <input type="date" class="reply-input" name="reportedAt" value="${escapeHTML(toDateInputValue(liaison.reportedAt))}" />
            </label>
          </div>
          <div class="liaison-two-col">
            <label class="mini-field">
              <span>${t("liaisonRefLabel")}</span>
              <input type="text" class="reply-input" name="ncmdrRef" value="${escapeHTML(liaison.ncmdrRef || "")}" placeholder="${t("liaisonRefPlaceholder")}" />
            </label>
            <label class="mini-field">
              <span>${t("liaisonDecidedByLabel")}</span>
              <input type="text" class="reply-input" name="decidedBy" value="${escapeHTML(liaison.decidedBy || "")}" placeholder="${t("liaisonDecidedByPlaceholder")}" />
            </label>
          </div>
          <button type="submit" class="button-primary">${t("liaisonSaveBtn")}</button>
        </form>
      </div>
    </article>`;
  }

  function bindLiaison() {
    const view = $("#liaison-view", app);
    if (!view) return;
    view.addEventListener("click", (event) => {
      const tabBtn = event.target.closest('[data-action="liaison-tab"]');
      if (tabBtn) {
        liaisonTab = tabBtn.dataset.tab;
        render();
        return;
      }
      const prepBtn = event.target.closest('[data-action="prepare-report"]');
      if (prepBtn) {
        const report = findReportFrom(prepBtn);
        if (!report) return;
        preparedReportId = report.id;
        render();
        $("#prepared-draft-text", app)?.focus();
        return;
      }
      if (event.target.closest('[data-action="close-draft"]')) {
        preparedReportId = null;
        render();
        return;
      }
      if (event.target.closest('[data-action="reopen-alert"]')) {
        const card = event.target.closest("[data-alert-id]");
        const alert = card && alerts.find((a) => a.id === card.dataset.alertId);
        if (!alert) return;
        alert.status = "open";
        persistAlerts();
        render();
        toast(t("alertReopened"));
        return;
      }
      if (event.target.closest('[data-action="copy-draft"]')) {
        const area = $("#prepared-draft-text", app);
        if (!area) return;
        const text = area.value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            () => toast(t("liaisonCopied")),
            () => fallbackCopy(area)
          );
        } else {
          fallbackCopy(area);
        }
      }
    });

    view.addEventListener("submit", (event) => {
      const addAlertForm = event.target.closest('form[data-action="add-alert"]');
      if (addAlertForm) {
        event.preventDefault();
        const ref = addAlertForm.elements.ref.value.trim();
        const issuedAt = addAlertForm.elements.issuedAt.value.trim();
        const manufacturer = addAlertForm.elements.manufacturer.value.trim();
        const model = addAlertForm.elements.model.value.trim();
        const actionRequired = addAlertForm.elements.actionRequired.value.trim();
        if (!ref || !issuedAt || !manufacturer || !model || !actionRequired) {
          toast(t("alertIncomplete"), "error");
          return;
        }
        const splitList = (val) => val.split(",").map((s) => s.trim()).filter(Boolean);
        const newAlert = {
          id: `ALT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          ref,
          issuedAt,
          manufacturer,
          model,
          serials: splitList(addAlertForm.elements.serials.value || ""),
          lots: splitList(addAlertForm.elements.lots.value || ""),
          actionRequired,
          status: "open",
          response: null
        };
        alerts.unshift(newAlert);
        persistAlerts();
        render();
        toast(t("alertCreated"));
        return;
      }

      const closeAlertForm = event.target.closest('form[data-action="close-alert"]');
      if (closeAlertForm) {
        event.preventDefault();
        const card = closeAlertForm.closest("[data-alert-id]");
        const alert = card && alerts.find((a) => a.id === card.dataset.alertId);
        if (!alert) return;
        const result = closeAlertForm.elements.result.value;
        const checkedBy = closeAlertForm.elements.checkedBy.value.trim();
        const note = closeAlertForm.elements.note.value.trim();
        const zeroMatches = closeAlertForm.dataset.zeroMatches === "1";
        const manualVerified = Boolean(closeAlertForm.elements.manualVerified?.checked);

        if (!checkedBy || !note) {
          toast(t("alertCloseNeedFields"), "error");
          (!checkedBy ? closeAlertForm.elements.checkedBy : closeAlertForm.elements.note).focus();
          return;
        }
        if (zeroMatches && result === "not_affected" && !manualVerified) {
          toast(t("alertCloseNeedManualVerify"), "error");
          closeAlertForm.elements.manualVerified?.focus();
          return;
        }
        const matches = matchAlertToAssets(alert, assets);
        alert.status = "closed";
        alert.response = {
          result,
          affectedAssetIds: result === "affected" ? matches.map((m) => m.asset.assetId) : [],
          checkedBy,
          checkedAt: new Date().toISOString(),
          manualVerified: zeroMatches ? manualVerified : false,
          note
        };
        persistAlerts();
        render();
        toast(t("alertClosed"));
        return;
      }

      const form = event.target.closest('form[data-action="liaison-decision"]');
      if (!form) return;
      event.preventDefault();
      const report = findReportFrom(form);
      if (!report) return;
      const decision = form.elements.decision.value;
      const reason = form.elements.reason.value.trim();
      if ((decision === "report" || decision === "no_report") && !reason) {
        toast(t("liaisonReasonRequired"), "error");
        form.elements.reason.focus();
        return;
      }
      const awarenessInput = form.elements.awarenessAt.value;
      report.liaison = {
        decision,
        reason,
        awarenessAt: awarenessInput ? new Date(`${awarenessInput}T00:00:00`).toISOString() : (report.liaison?.awarenessAt || report.createdAt),
        reportedAt: form.elements.reportedAt.value || "",
        ncmdrRef: form.elements.ncmdrRef.value.trim(),
        decidedBy: form.elements.decidedBy.value.trim(),
        decidedAt: decision === "pending" ? "" : new Date().toISOString()
      };
      commit();
      toast(t("liaisonSaved"));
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

  $("#reset-demo").addEventListener("click", () => {
    if (!window.confirm(t("resetDemoConfirm"))) return;
    if (!Jisr.store.resetDemoData()) { toast(t("resetDemoFailed"), "error"); return; }
    window.location.reload();
  });

  applyLanguage();
  render();
})();
