(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
  }

  function icon(name) {
    const paths = {
      bridge: '<path d="M3 15c3-6 15-6 18 0"/><path d="M3 17h18"/><circle cx="12" cy="7" r="2"/>',
      overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
      shield: '<path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
      alert: '<path d="M10.3 3.9 1.8 18.2a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
      workflow: '<rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="4" width="6" height="6" rx="1.5"/><rect x="9" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h6M12 10v4"/>',
      building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M2 21h20M8 7h2M8 11h2M8 15h2M12 7h.01M12 11h.01M12 15h.01M16 11h4v10"/>',
      chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
      bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
      sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      chevronDown: '<path d="m6 9 6 6 6-6"/>'
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
  }

  function formatDate(iso, includeTime = true) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat(
      Jisr.t("locale"),
      includeTime
        ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
        : { day: "numeric", month: "short", year: "numeric" }
    ).format(d);
  }

  function relativeTime(iso) {
    if (!iso) return "—";
    const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return Jisr.t("minutesAgo", mins);
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return Jisr.t("hoursAgo", hrs);
    return Jisr.t("daysAgo", Math.floor(hrs / 24));
  }

  function toDateInputValue(iso) {
    if (!iso) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
  }

  function daysElapsedSince(dateStr) {
    if (!dateStr) return 0;
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - parsed.getTime()) / 86400000));
  }

  function safetyBadge(level, compact = false) {
    const cls = level === "high" ? "badge-danger" : level === "medium" ? "badge-warn" : "badge-success";
    const label = compact ? Jisr.t("safety")[level] : `${Jisr.t("axisSafety")}: ${Jisr.t("safety")[level]}`;
    return `<span class="badge ${cls}">${escapeHTML(label)}</span>`;
  }

  function opBadge(level, compact = false) {
    const cls = level === "critical" ? "badge-danger" : level === "medium" ? "badge-warn" : "badge-neutral";
    const label = compact ? Jisr.t("priority")[level] : `${Jisr.t("axisOperational")}: ${Jisr.t("priority")[level]}`;
    return `<span class="badge ${cls}">${escapeHTML(label)}</span>`;
  }

  function regBadge(flag) {
    if (!flag) return "";
    return `<span class="badge badge-reg">${escapeHTML(Jisr.t("regReviewNeeded"))}</span>`;
  }

  function statusBadge(status) {
    const cls = status === "تم الإصلاح" ? "badge-success" : status === "بانتظار قطع غيار" ? "badge-warn" : status === "قيد الإصلاح" ? "badge-info" : "badge-neutral";
    return `<span class="badge ${cls}">${escapeHTML(Jisr.i18n.statusLabel(status))}</span>`;
  }

  function reportDeviceTitle(report, assets) {
    const asset = Jisr.registry.getAssetById(assets, report.assetId);
    if (asset) return Jisr.registry.assetDisplayName(asset, Jisr.i18n.getLang());
    return Jisr.i18n.demoText(report.equipment);
  }

  function formatReasons(keys) {
    return (keys || []).map((k) => escapeHTML(Jisr.t(k))).join(" · ");
  }

  function yesNoBilingual(val) {
    if (val === "yes") return "نعم / Yes";
    if (val === "no") return "لا / No";
    if (val === "unsure") return "غير متأكد / Unsure";
    if (val === "not_applicable") return "لا ينطبق / Not applicable";
    return "غير محدد / Unspecified";
  }

  function buildPreparedReportText(report, state) {
    const asset = Jisr.registry.getAssetById(state.assets, report.assetId);
    const hasOpenAlert = Boolean(report.assetId && Jisr.registry.hasOpenAlertForAsset(report.assetId, state.alerts, state.assets));
    const eff = Jisr.priority.effectiveClassification(report, hasOpenAlert);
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
      report.replies.forEach((reply) => lines.push(`  - [${reply.at}] ${reply.text}`));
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

  function buildNotifications(state) {
    const list = [];
    const lang = Jisr.i18n.getLang();
    state.reports.forEach((r) => {
      const hasOpen = Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));
      const eff = Jisr.priority.effectiveClassification(r, hasOpen);
      if (r.status !== "تم الإصلاح" && eff.safety === "high") {
        list.push({
          id: `notif-high-${r.id}`,
          kind: "danger",
          title: lang === "en" ? `High safety case: ${reportDeviceTitle(r, state.assets)}` : `بلاغ سلامة عالية: ${reportDeviceTitle(r, state.assets)}`,
          meta: `${r.id} · ${Jisr.i18n.departmentLabel(r.department)} · ${relativeTime(r.createdAt)}`,
          route: { page: "report-detail", id: r.id },
          at: r.createdAt
        });
      }
      if (eff.regulatoryReview && (!r.liaison || r.liaison.decision === "pending")) {
        list.push({
          id: `notif-reg-${r.id}`,
          kind: "reg",
          title: lang === "en" ? `Liaison review pending: ${r.id}` : `بانتظار قرار ضابط الاتصال: ${r.id}`,
          meta: `${reportDeviceTitle(r, state.assets)} · ${Jisr.i18n.departmentLabel(r.department)}`,
          route: { page: "report-detail", id: r.id },
          at: r.updatedAt || r.createdAt
        });
      }
    });
    state.alerts.filter((a) => a.status === "open").forEach((a) => {
      list.push({
        id: `notif-alert-${a.id}`,
        kind: "warn",
        title: lang === "en" ? `Open safety alert: ${a.ref}` : `إنذار سلامة مفتوح: ${a.ref}`,
        meta: `${a.manufacturer} — ${a.model}`,
        route: { page: "safety-alerts" },
        at: `${a.issuedAt}T08:00:00.000Z`
      });
    });
    return list.sort((a, b) => new Date(b.at) - new Date(a.at));
  }

  function getNavGroups(state, counts) {
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const p = role.permissions;
    const t = Jisr.t;
    const groups = [];

    const workspace = [];
    if (p.overview) workspace.push({ page: "overview", icon: "overview", label: t("navOverview") });
    if (p.submitReport) workspace.push({ page: "new-report", icon: "plus", label: t("navNewReport") });
    if (p.myReports) workspace.push({ page: "my-reports", icon: "file", label: t("navMyReports"), badge: counts.myReports });
    if (p.allReports) workspace.push({ page: "all-reports", icon: "list", label: t("navAllReports"), badge: counts.openReports });
    if (p.assignedToMe) workspace.push({ page: "assigned", icon: "userCheck", label: t("navAssigned"), badge: counts.assigned });
    if (workspace.length) groups.push({ title: t("navSectionWorkspace"), items: workspace });

    const ops = [];
    if (p.liaisonQueue) ops.push({ page: "liaison-queue", icon: "shield", label: t("navLiaisonQueue"), badge: counts.pendingLiaison, isAlert: counts.pendingLiaison > 0 });
    if (p.safetyAlerts) ops.push({ page: "safety-alerts", icon: "alert", label: t("navSafetyAlerts"), badge: counts.openAlerts, isAlert: counts.openAlerts > 0 });
    if (p.workflows) ops.push({ page: "workflows", icon: "workflow", label: t("navWorkflows") });
    if (p.departments) ops.push({ page: "departments", icon: "building", label: t("navDepartments") });
    if (p.analytics) ops.push({ page: "analytics", icon: "chart", label: t("navAnalytics") });
    if (ops.length) groups.push({ title: t("navSectionOperations"), items: ops });

    const platform = [];
    if (p.notifications) platform.push({ page: "notifications", icon: "bell", label: t("navNotifications"), badge: counts.unreadNotifs, isAlert: counts.unreadNotifs > 0 });
    if (p.admin) platform.push({ page: "admin", icon: "sliders", label: t("navAdmin") });
    if (p.settings) platform.push({ page: "settings", icon: "settings", label: t("navSettings") });
    if (platform.length) groups.push({ title: t("navSectionPlatform"), items: platform });

    return groups;
  }

  function computeBreadcrumbs(state) {
    const t = Jisr.t;
    const map = {
      overview: t("navOverview"),
      "new-report": t("navNewReport"),
      "my-reports": t("navMyReports"),
      "all-reports": t("navAllReports"),
      assigned: t("navAssigned"),
      "liaison-queue": t("navLiaisonQueue"),
      "safety-alerts": t("navSafetyAlerts"),
      workflows: t("navWorkflows"),
      departments: t("navDepartments"),
      analytics: t("navAnalytics"),
      notifications: t("navNotifications"),
      admin: t("navAdmin"),
      settings: t("navSettings")
    };
    const crumbs = [{ label: t("brandName"), page: "overview" }];
    if (state.route.page === "report-detail") {
      const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
      const listPage = role.permissions.allReports ? "all-reports" : "my-reports";
      crumbs.push({ label: map[listPage], page: listPage });
      crumbs.push({ label: state.route.id || "", current: true });
    } else if (state.route.page !== "overview") {
      crumbs.push({ label: map[state.route.page] || state.route.page, current: true });
    } else {
      crumbs[0].current = true;
    }
    return crumbs;
  }

  function renderSearchPopover(state) {
    const q = (state.globalSearch || "").trim();
    if (!q) return "";
    const norm = Jisr.registry.normalizeText(q);
    const lang = Jisr.i18n.getLang();
    const matchReports = state.reports.filter((r) => Jisr.registry.normalizeText(`${r.id} ${reportDeviceTitle(r, state.assets)} ${r.equipment} ${r.department} ${r.reporter} ${r.description}`).includes(norm)).slice(0, 5);
    const matchAssets = state.assets.filter((a) => Jisr.registry.normalizeText(`${a.assetId} ${a.nameAr} ${a.nameEn} ${a.manufacturer} ${a.model} ${a.serial}`).includes(norm)).slice(0, 4);
    const matchAlerts = state.alerts.filter((a) => Jisr.registry.normalizeText(`${a.ref} ${a.manufacturer} ${a.model} ${a.actionRequired}`).includes(norm)).slice(0, 3);
    const matchWf = state.workflows.filter((w) => Jisr.registry.normalizeText(`${w.nameAr} ${w.nameEn} ${w.industry}`).includes(norm)).slice(0, 3);

    const any = matchReports.length || matchAssets.length || matchAlerts.length || matchWf.length;
    if (!any) return `<div class="search-results-popover" role="listbox"><div class="popover-empty">${Jisr.t("globalSearchEmpty")}</div></div>`;

    let html = `<div class="search-results-popover" role="listbox">`;
    if (matchReports.length) {
      html += `<div class="popover-group-title">${Jisr.t("searchGroupReports")}</div>`;
      html += matchReports.map((r) => `<button type="button" class="popover-item" data-nav-page="report-detail" data-nav-id="${escapeHTML(r.id)}"><span><strong>${escapeHTML(reportDeviceTitle(r, state.assets))}</strong><small>${escapeHTML(r.id)} · ${escapeHTML(Jisr.i18n.departmentLabel(r.department))}</small></span>${statusBadge(r.status)}</button>`).join("");
    }
    if (matchAssets.length) {
      html += `<div class="popover-group-title">${Jisr.t("searchGroupAssets")}</div>`;
      html += matchAssets.map((a) => `<button type="button" class="popover-item" data-nav-page="${state.activeRole === "admin" ? "admin" : "new-report"}"><span><strong>${escapeHTML(Jisr.registry.assetDisplayName(a, lang))}</strong><small>${escapeHTML(a.assetId)} · ${escapeHTML(a.manufacturer)} ${escapeHTML(a.model)}</small></span><span class="badge badge-neutral">${escapeHTML(Jisr.i18n.departmentLabel(a.department))}</span></button>`).join("");
    }
    if (matchAlerts.length) {
      html += `<div class="popover-group-title">${Jisr.t("searchGroupAlerts")}</div>`;
      html += matchAlerts.map((a) => `<button type="button" class="popover-item" data-nav-page="safety-alerts"><span><strong>${escapeHTML(a.ref)}</strong><small>${escapeHTML(a.manufacturer)} — ${escapeHTML(a.model)}</small></span><span class="badge ${a.status === "open" ? "badge-danger" : "badge-success"}">${escapeHTML(Jisr.t("alertStatus")[a.status])}</span></button>`).join("");
    }
    if (matchWf.length) {
      html += `<div class="popover-group-title">${Jisr.t("searchGroupWorkflows")}</div>`;
      html += matchWf.map((w) => `<button type="button" class="popover-item" data-nav-page="workflows"><span><strong>${escapeHTML(lang === "en" ? w.nameEn : w.nameAr)}</strong><small>${escapeHTML(w.industry)}</small></span></button>`).join("");
    }
    html += `</div>`;
    return html;
  }

  function renderShell(state, mainHTML) {
    const t = Jisr.t;
    const lang = Jisr.i18n.getLang();
    const role = Jisr.workflows.getRoleConfig(state.roles, state.activeRole);
    const activeWf = state.workflows.find((w) => w.active) || state.workflows[0];
    const notifs = buildNotifications(state);
    const unreadNotifs = notifs.filter((n) => !state.readNotifs.includes(n.id));
    const pendingLiaison = state.reports.filter((r) => {
      const hasOpen = Boolean(r.assetId && Jisr.registry.hasOpenAlertForAsset(r.assetId, state.alerts, state.assets));
      return Jisr.priority.effectiveClassification(r, hasOpen).regulatoryReview && (!r.liaison || r.liaison.decision === "pending");
    }).length;
    const openReports = state.reports.filter((r) => r.status !== "تم الإصلاح").length;
    const assigned = state.reports.filter((r) => r.status !== "تم الإصلاح" && (r.assignedTo === role.userNameAr || r.assignedTeam === role.teamAr)).length;
    const openAlerts = state.alerts.filter((a) => a.status === "open").length;

    const navGroups = getNavGroups(state, {
      myReports: state.reports.length,
      openReports,
      assigned,
      pendingLiaison,
      openAlerts,
      unreadNotifs: unreadNotifs.length
    });

    const crumbs = computeBreadcrumbs(state);
    const roleName = lang === "en" ? role.nameEn : role.nameAr;
    const userName = lang === "en" ? role.userNameEn : role.userNameAr;
    const initials = userName.trim().slice(0, 1);

    return `
      <div class="mobile-drawer-backdrop" data-action="close-mobile-nav"></div>
      <aside class="sidebar" aria-label="${t("navSectionWorkspace")}">
        <div class="sidebar-header">
          <a href="#overview" class="brand-link" data-nav-page="overview">
            <span class="brand-icon">${icon("bridge")}</span>
            <span class="brand-text">
              <strong>${t("brandName")}</strong>
              <small>${t("brandTagline")}</small>
            </span>
          </a>
          <button type="button" class="icon-btn sidebar-collapse-btn" data-action="toggle-sidebar" aria-label="${t("toggleSidebar")}" title="${t("toggleSidebar")}">
            ${icon("menu")}
          </button>
        </div>
        <div class="sidebar-workspace">
          <div class="workspace-pill">
            <span class="workspace-dot" aria-hidden="true"></span>
            <div class="sidebar-workspace-meta">
              <strong>${escapeHTML(lang === "en" ? activeWf.nameEn : activeWf.nameAr)}</strong>
              <span>${t("workspaceActiveLabel")}</span>
            </div>
          </div>
        </div>
        <nav class="sidebar-nav">
          ${navGroups.map((group) => `
            <div class="nav-section-title">${escapeHTML(group.title)}</div>
            ${group.items.map((item) => `
              <button type="button" class="nav-item ${state.route.page === item.page ? "is-active" : ""}" data-nav-page="${item.page}" aria-current="${state.route.page === item.page ? "page" : "false"}">
                ${icon(item.icon)}
                <span class="nav-label">${escapeHTML(item.label)}</span>
                ${item.badge ? `<span class="nav-badge ${item.isAlert ? "is-alert" : ""}">${item.badge}</span>` : ""}
              </button>
            `).join("")}
          `).join("")}
        </nav>
        <div class="sidebar-footer">
          <span class="demo-pill">${t("demoModeBadge")}</span>
          <span class="sidebar-footer-text mono">v2.0.0</span>
        </div>
      </aside>
      <div class="main-column">
        <header class="topbar">
          <div class="topbar-start">
            <button type="button" class="icon-btn" data-action="toggle-nav-responsive" aria-label="${t("toggleSidebar")}">
              ${icon("menu")}
            </button>
            <nav class="breadcrumbs" aria-label="Breadcrumb">
              ${crumbs.map((c, idx) => `${idx > 0 ? `<span aria-hidden="true">/</span>` : ""}${c.current ? `<span class="crumb-current">${escapeHTML(c.label)}</span>` : `<button type="button" data-nav-page="${c.page}">${escapeHTML(c.label)}</button>`}`).join("")}
            </nav>
          </div>
          <div class="topbar-end">
            <div class="global-search-wrap">
              <span class="search-icon">${icon("search")}</span>
              <input type="search" id="global-search-input" class="global-search-input" value="${escapeHTML(state.globalSearch || "")}" placeholder="${t("globalSearchPlaceholder")}" aria-label="${t("globalSearchPlaceholder")}" autocomplete="off" />
              <span class="search-kbd" aria-hidden="true">/</span>
              ${state.searchFocused ? renderSearchPopover(state) : ""}
            </div>
            ${role.permissions.submitReport ? `<button type="button" class="btn btn-teal btn-sm" data-nav-page="new-report">${icon("plus")}<span>${t("navNewReport")}</span></button>` : ""}
            <div class="popover-wrap">
              <button type="button" class="icon-btn" data-action="toggle-popover" data-popover="notifs" aria-label="${t("notificationsTitle")}" aria-expanded="${state.openPopover === "notifs"}">
                ${icon("bell")}
                ${unreadNotifs.length ? `<span class="notif-dot">${unreadNotifs.length}</span>` : ""}
              </button>
              ${state.openPopover === "notifs" ? `<div class="dropdown-popover" role="region" aria-label="${t("notificationsTitle")}">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px 8px;border-bottom:1px solid var(--border-subtle)">
                  <strong style="font-size:12.5px">${t("notificationsTitle")}</strong>
                  ${unreadNotifs.length ? `<button type="button" class="link-btn" data-action="mark-all-read">${t("markAllRead")}</button>` : ""}
                </div>
                ${notifs.length ? notifs.slice(0, 6).map((n) => `<button type="button" class="popover-item" data-action="open-notif" data-notif-id="${escapeHTML(n.id)}" data-nav-page="${n.route.page}" ${n.route.id ? `data-nav-id="${escapeHTML(n.route.id)}"` : ""}><span><strong>${escapeHTML(n.title)}</strong><small>${escapeHTML(n.meta)}</small></span>${!state.readNotifs.includes(n.id) ? `<span class="badge badge-${n.kind === "danger" ? "danger" : n.kind === "reg" ? "reg" : "warn"} badge-nodot">•</span>` : ""}</button>`).join("") : `<div class="popover-empty">${t("noNotifications")}</div>`}
                <div style="padding:6px 8px 2px;border-top:1px solid var(--border-subtle);text-align:center">
                  <button type="button" class="link-btn" data-nav-page="notifications">${t("viewAll")}</button>
                </div>
              </div>` : ""}
            </div>
            <button type="button" class="icon-btn" data-action="toggle-theme" aria-label="${state.theme === "dark" ? t("themeToLight") : t("themeToDark")}" title="${state.theme === "dark" ? t("themeToLight") : t("themeToDark")}">
              ${icon(state.theme === "dark" ? "sun" : "moon")}
            </button>
            <button type="button" class="icon-btn" data-action="toggle-lang" aria-label="${t("langToggleFull")}" title="${t("langToggleFull")}" style="width:auto;padding:0 10px;font-size:12px;font-weight:700">
              ${t("langToggle")}
            </button>
            <div class="popover-wrap">
              <button type="button" class="profile-trigger" data-action="toggle-popover" data-popover="role" aria-expanded="${state.openPopover === "role"}">
                <span class="avatar-dot" aria-hidden="true">${escapeHTML(initials)}</span>
                <span>${escapeHTML(roleName)}</span>
                <span style="width:14px;height:14px;display:inline-flex">${icon("chevronDown")}</span>
              </button>
              ${state.openPopover === "role" ? `<div class="dropdown-popover" role="menu" aria-label="${t("roleSwitcherTitle")}">
                <div style="padding:6px 10px 8px;border-bottom:1px solid var(--border-subtle)">
                  <strong style="display:block;font-size:12.5px">${t("roleSwitcherTitle")}</strong>
                  <small class="muted" style="font-size:11px">${t("roleSwitcherHint")}</small>
                </div>
                <div style="padding:4px 0">
                  ${state.roles.map((r) => `<button type="button" class="role-option-item ${r.id === state.activeRole ? "is-active" : ""}" data-action="switch-role" data-role="${escapeHTML(r.id)}" role="menuitemradio" aria-checked="${r.id === state.activeRole}">
                    <span><strong>${escapeHTML(lang === "en" ? r.nameEn : r.nameAr)}</strong><small>${escapeHTML(lang === "en" ? r.scopeEn : r.scopeAr)}</small></span>
                  </button>`).join("")}
                </div>
              </div>` : ""}
            </div>
          </div>
        </header>
        <main id="app-main" class="workspace-content view-enter" tabindex="-1">
          ${mainHTML}
        </main>
        <footer class="app-footer">
          <span>${t("footerTagline")}</span>
          <div class="app-footer-actions">
            <span>${t("footerStorage")}</span>
            <span>·</span>
            <span class="mono">v2.0.0</span>
            <span>·</span>
            <button type="button" class="link-btn" data-action="confirm-reset-demo">${t("resetDemo")}</button>
          </div>
        </footer>
      </div>
    `;
  }

  Jisr.ui = {
    escapeHTML,
    icon,
    formatDate,
    relativeTime,
    toDateInputValue,
    daysElapsedSince,
    safetyBadge,
    opBadge,
    regBadge,
    statusBadge,
    reportDeviceTitle,
    formatReasons,
    buildPreparedReportText,
    buildNotifications
  };
  Jisr.views.renderShell = renderShell;
})();
