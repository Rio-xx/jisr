(() => {
  "use strict";

  const Jisr = (window.Jisr = window.Jisr || {});
  Jisr.views = Jisr.views || {};

  function renderNotifications(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const list = ui.buildNotifications(state);
    const unreadCount = list.filter((n) => !state.readNotifs.includes(n.id)).length;

    return `
      <div class="page-header">
        <div>
          <h1>${t("notificationsTitle")}</h1>
          <p>${t("recentActivitySub")}</p>
        </div>
        <div class="page-actions">
          ${unreadCount ? `<button type="button" class="btn btn-secondary btn-sm" data-action="mark-all-read">${t("markAllRead")}</button>` : ""}
        </div>
      </div>
      <section class="surface">
        ${list.length ? list.map((n) => {
          const unread = !state.readNotifs.includes(n.id);
          return `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:13px 18px;border-bottom:1px solid var(--border-subtle);background:${unread ? "var(--accent-teal-soft)" : "transparent"}">
            <div>
              <button type="button" class="row-link" data-action="open-notif" data-notif-id="${ui.escapeHTML(n.id)}" data-nav-page="${n.route.page}" ${n.route.id ? `data-nav-id="${ui.escapeHTML(n.route.id)}"` : ""}>${ui.escapeHTML(n.title)}</button>
              <span class="cell-sub">${ui.escapeHTML(n.meta)}</span>
            </div>
            <span class="badge badge-${n.kind === "danger" ? "danger" : n.kind === "reg" ? "reg" : "warn"}">${unread ? "New" : "✓"}</span>
          </div>`;
        }).join("") : `<div class="empty-state"><strong>${t("noNotifications")}</strong></div>`}
      </section>
    `;
  }

  function renderSettings(state) {
    const t = Jisr.t;
    const ui = Jisr.ui;
    const lang = Jisr.i18n.getLang();

    return `
      <div class="page-header">
        <div>
          <h1>${t("settingsHeading")}</h1>
          <p>${t("settingsSub")}</p>
        </div>
      </div>
      <div class="dash-grid">
        <section class="surface surface-pad stack">
          <h2 style="font-size:15.5px;margin:0">${t("settingsAppearance")}</h2>
          <div class="field">
            <label>${t("settingsThemeLabel")}</label>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn ${state.theme === "light" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="set-theme" data-theme="light">${ui.icon("sun")}<span>${t("themeToLight")}</span></button>
              <button type="button" class="btn ${state.theme === "dark" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="set-theme" data-theme="dark">${ui.icon("moon")}<span>${t("themeToDark")}</span></button>
            </div>
          </div>
          <div class="field">
            <label>${t("settingsLangLabel")}</label>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn ${lang === "ar" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="set-lang" data-lang="ar">العربية (RTL)</button>
              <button type="button" class="btn ${lang === "en" ? "btn-primary" : "btn-secondary"} btn-sm" data-action="set-lang" data-lang="en">English (LTR)</button>
            </div>
          </div>
        </section>

        <section class="surface surface-pad stack">
          <h2 style="font-size:15.5px;margin:0">${t("settingsDataTitle")}</h2>
          <div class="notice-banner is-info">${ui.icon("shield")}<span>${t("settingsDataNote")}</span></div>
          <dl class="review-dl">
            <div><dt class="mono">jisr.reports.v2</dt><dd class="mono">${state.reports.length}</dd></div>
            <div><dt class="mono">jisr.assets.v1</dt><dd class="mono">${state.assets.length}</dd></div>
            <div><dt class="mono">jisr.alerts.v1</dt><dd class="mono">${state.alerts.length}</dd></div>
            <div><dt class="mono">jisr.workflows.v1</dt><dd class="mono">${state.workflows.length}</dd></div>
          </dl>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn btn-secondary btn-sm" data-action="export-json">${t("exportJsonBtn")}</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="confirm-reset-demo">${t("resetDemo")}</button>
          </div>
        </section>
      </div>
    `;
  }

  Jisr.views.renderNotifications = renderNotifications;
  Jisr.views.renderSettings = renderSettings;
})();
