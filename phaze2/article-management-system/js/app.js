/**
 * Qalamdan (قلمدان) - Shared UI Shell, Right-Side Navigation, Dark Mode & Helpers
 */

const QalamdanApp = (function () {
  const THEME_KEY = "qalamdan_theme_v5";

  const STATUS_META = {
    DRAFT: { label: "پیش‌نویس", badgeClass: "badge-DRAFT" },
    PENDING_ASSIGNMENT: { label: "در انتظار تخصیص داور", badgeClass: "badge-PENDING_ASSIGNMENT" },
    UNDER_REVIEW: { label: "در حال داوری", badgeClass: "badge-UNDER_REVIEW" },
    REVISION_REQUIRED: { label: "نیازمند اصلاح", badgeClass: "badge-REVISION_REQUIRED" },
    ACCEPTED: { label: "پذیرفته‌شده", badgeClass: "badge-ACCEPTED" },
    REJECTED: { label: "ردشده", badgeClass: "badge-REJECTED" }
  };

  const RECOMMENDATION_LABELS = {
    ACCEPT: "پذیرش مقاله",
    REVISION_REQUIRED: "نیازمند اصلاح",
    REJECT: "رد مقاله"
  };

  const MOON_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  const SUN_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  const MENU_ICON = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
  const CLOSE_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getRootPrefix() {
    return document.body.dataset.root || "";
  }

  function getActivePage() {
    return document.body.dataset.page || "";
  }

  function getTheme() {
    let saved = null;
    try {
      const tabTheme =
        typeof QalamdanData !== "undefined" && QalamdanData.readTabState
          ? QalamdanData.readTabState().theme
          : null;
      if (tabTheme === "dark" || tabTheme === "light") saved = tabTheme;
    } catch (e) {}

    if (!saved) {
      try {
        const ls = localStorage.getItem(THEME_KEY);
        if (ls === "dark" || ls === "light") saved = ls;
      } catch (e) {}
    }

    return saved || "light";
  }

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", normalized);
    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch (e) {}
    try {
      if (typeof QalamdanData !== "undefined" && QalamdanData.writeTabState) {
        QalamdanData.writeTabState({ theme: normalized });
      }
    } catch (e) {}
    updateThemeButtons(normalized);
  }

  function updateThemeButtons(theme) {
    const isDark = theme === "dark";
    const sidebarBtn = document.getElementById("q-theme-toggle-btn");
    if (sidebarBtn) {
      sidebarBtn.innerHTML = `${isDark ? SUN_ICON : MOON_ICON}<span>${isDark ? "حالت روز" : "حالت شب"}</span>`;
      sidebarBtn.setAttribute("aria-pressed", String(isDark));
    }
    const mobileBtn = document.getElementById("q-mobile-theme-btn");
    if (mobileBtn) {
      mobileBtn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
      mobileBtn.setAttribute("title", isDark ? "تغییر به حالت روز" : "تغییر به حالت شب");
      mobileBtn.setAttribute("aria-label", isDark ? "تغییر به حالت روز" : "تغییر به حالت شب");
    }
  }

  function toggleTheme() {
    const next = getTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
  }

  // Apply saved theme immediately to avoid flash on navigation
  try {
    document.documentElement.setAttribute("data-theme", getTheme());
  } catch (e) {}

  function getStatusMeta(status) {
    return STATUS_META[status] || { label: status, badgeClass: "badge-DRAFT" };
  }

  function renderStatusBadge(status) {
    const meta = getStatusMeta(status);
    return `<span class="q-badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>`;
  }

  function getRecommendationLabel(rec) {
    return RECOMMENDATION_LABELS[rec] || rec;
  }

  function formatDate(isoString) {
    if (!isoString) return "—";
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(date);
    } catch (e) {
      return isoString.slice(0, 10);
    }
  }

  function formatDateTime(isoString) {
    if (!isoString) return "—";
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }).format(date);
    } catch (e) {
      return isoString.slice(0, 16);
    }
  }

  function toPersianDigits(num) {
    if (num === null || num === undefined) return "";
    const digits = "۰۱۲۳۴۵۶۷۸۹";
    return String(num).replace(/\d/g, (d) => digits[Number(d)]);
  }

  function showToast(message, type = "success") {
    let container = document.getElementById("q-toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "q-toast-container";
      container.className = "q-toast-container";
      document.body.appendChild(container);
    }

    const bgMap = {
      success: "text-bg-success",
      danger: "text-bg-danger",
      warning: "text-bg-warning",
      info: "text-bg-primary"
    };

    const toastEl = document.createElement("div");
    toastEl.className = `toast align-items-center ${bgMap[type] || bgMap.success} border-0 mb-2 show`;
    toastEl.setAttribute("role", "alert");
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body fw-medium">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="بستن"></button>
      </div>
    `;

    toastEl.querySelector(".btn-close").addEventListener("click", () => toastEl.remove());
    container.appendChild(toastEl);

    setTimeout(() => {
      if (toastEl.parentNode) toastEl.remove();
    }, 4500);
  }

  /**
   * Reusable Bootstrap Confirmation Modal for sensitive changes
   */
  let confirmCallback = null;
  let confirmModalInstance = null;

  function ensureConfirmModal() {
    let modalEl = document.getElementById("q-global-confirm-modal");
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "q-global-confirm-modal";
      modalEl.className = "modal fade";
      modalEl.tabIndex = -1;
      modalEl.setAttribute("aria-hidden", "true");
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header" style="background-color: var(--q-chrome-navy); color: #fff;">
              <h5 class="modal-title fw-bold" id="q-confirm-title">تأیید عملیات</h5>
              <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="بستن"></button>
            </div>
            <div class="modal-body">
              <p class="mb-0" id="q-confirm-message"></p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">انصراف</button>
              <button type="button" class="btn btn-q-primary" id="q-confirm-ok-btn">بله، تأیید می‌کنم</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);

      document.getElementById("q-confirm-ok-btn").addEventListener("click", () => {
        const fn = confirmCallback;
        confirmCallback = null;
        if (confirmModalInstance) confirmModalInstance.hide();
        if (typeof fn === "function") fn();
      });
    }
    if (!confirmModalInstance) {
      confirmModalInstance = new bootstrap.Modal(modalEl);
    }
    return confirmModalInstance;
  }

  function confirmAction({ title = "تأیید تغییر", message, confirmText = "بله، اعمال شود", confirmClass = "btn-q-primary", onConfirm }) {
    const modal = ensureConfirmModal();
    document.getElementById("q-confirm-title").textContent = title;
    document.getElementById("q-confirm-message").textContent = message;
    const okBtn = document.getElementById("q-confirm-ok-btn");
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${confirmClass}`;
    confirmCallback = onConfirm;
    modal.show();
  }

  function renderNavbar() {
    const headerSlot = document.getElementById("q-header");
    if (!headerSlot) return;

    document.body.classList.add("q-has-sidebar");

    const root = getRootPrefix();
    const active = getActivePage();
    const user = QalamdanAuth.getCurrentUser();
    const currentTheme = getTheme();
    const isDark = currentTheme === "dark";

    let navLinks = [];

    if (!user) {
      navLinks = [
        { id: "home", label: "صفحه اصلی", href: `${root}index.html` },
        { id: "articles", label: "آرشیو مقالات", href: `${root}articles.html` },
        { id: "about", label: "درباره سامانه", href: `${root}index.html#about` }
      ];
    } else if (user.role === "AUTHOR") {
      navLinks = [
        { id: "home", label: "صفحه اصلی", href: `${root}index.html` },
        { id: "articles", label: "آرشیو مقالات", href: `${root}articles.html` },
        { id: "author-dashboard", label: "داشبورد نویسنده", href: `${root}author/dashboard.html` },
        { id: "profile", label: "پروفایل", href: `${root}profile.html` }
      ];
    } else if (user.role === "REVIEWER") {
      navLinks = [
        { id: "home", label: "صفحه اصلی", href: `${root}index.html` },
        { id: "articles", label: "آرشیو مقالات", href: `${root}articles.html` },
        { id: "reviewer-dashboard", label: "کارتابل داوری", href: `${root}reviewer/dashboard.html` },
        { id: "author-dashboard", label: "مقالات من", href: `${root}author/dashboard.html` },
        { id: "profile", label: "پروفایل", href: `${root}profile.html` }
      ];
    } else if (user.role === "ADMIN") {
      navLinks = [
        { id: "home", label: "صفحه اصلی", href: `${root}index.html` },
        { id: "articles", label: "آرشیو مقالات", href: `${root}articles.html` },
        { id: "admin-reviews", label: "مدیریت داوری", href: `${root}admin/review-management.html` },
        { id: "admin-users", label: "کاربران و دسته‌بندی‌ها", href: `${root}admin/users-management.html` },
        { id: "admin-reports", label: "گزارش‌ها", href: `${root}admin/reports.html` },
        { id: "profile", label: "پروفایل", href: `${root}profile.html` }
      ];
    }

    const linksHtml = navLinks
      .map(
        (item) => `
        <li class="nav-item">
          <a class="nav-link ${active === item.id ? "active" : ""}" href="${item.href}">
            <span class="q-nav-dot"></span>
            <span>${escapeHtml(item.label)}</span>
          </a>
        </li>
      `
      )
      .join("");

    const userControlsHtml = user
      ? `
        <div class="q-sidebar-user-card">
          <div class="q-sidebar-user-name">${escapeHtml(user.full_name)}</div>
          <div class="d-flex align-items-center justify-content-between gap-2">
            <span class="q-role-pill">${escapeHtml(QalamdanAuth.getRoleLabel(user.role))}</span>
            <button type="button" class="btn btn-sm btn-outline-light py-0 px-2" id="q-logout-btn">خروج</button>
          </div>
        </div>
      `
      : `
        <a href="${root}login.html" class="btn btn-q-gold q-sidebar-auth-btn">ورود / ثبت‌نام</a>
      `;

    headerSlot.innerHTML = `
      <div class="q-mobile-topbar">
        <a class="q-sidebar-brand-link" href="${root}index.html">
          <img src="${root}assets/images/logo.svg" alt="لوگوی قلمدان" class="q-brand-logo" style="width:32px;height:32px;">
          <span class="fs-6">قلمدان</span>
        </a>
        <div class="q-mobile-topbar-actions">
          <button type="button" class="q-mobile-icon-btn" id="q-mobile-theme-btn" title="${isDark ? "تغییر به حالت روز" : "تغییر به حالت شب"}" aria-label="${isDark ? "تغییر به حالت روز" : "تغییر به حالت شب"}">
            ${isDark ? SUN_ICON : MOON_ICON}
          </button>
          <button type="button" class="q-mobile-icon-btn" id="q-sidebar-open-btn" aria-label="باز کردن منو">
            ${MENU_ICON}
          </button>
        </div>
      </div>

      <div class="q-sidebar-backdrop" id="q-sidebar-backdrop"></div>

      <aside class="q-sidebar" id="q-sidebar" aria-label="منوی اصلی سامانه">
        <div class="q-sidebar-brand">
          <a class="q-sidebar-brand-link" href="${root}index.html">
            <img src="${root}assets/images/logo.svg" alt="لوگوی قلمدان" class="q-brand-logo">
            <span>
              قلمدان
              <span class="q-brand-subtitle">سامانه مدیریت و داوری مقالات علمی</span>
            </span>
          </a>
          <button type="button" class="q-sidebar-close-btn" id="q-sidebar-close-btn" aria-label="بستن منو">
            ${CLOSE_ICON}
          </button>
        </div>

        <nav class="q-sidebar-nav-wrap">
          <ul class="q-sidebar-nav">
            ${linksHtml}
          </ul>
        </nav>

        <div class="q-sidebar-footer">
          <button type="button" class="q-theme-toggle" id="q-theme-toggle-btn" aria-pressed="${isDark}">
            ${isDark ? SUN_ICON : MOON_ICON}
            <span>${isDark ? "حالت روز" : "حالت شب"}</span>
          </button>
          ${userControlsHtml}
        </div>
      </aside>
    `;

    const sidebarEl = document.getElementById("q-sidebar");
    const backdropEl = document.getElementById("q-sidebar-backdrop");
    const openBtn = document.getElementById("q-sidebar-open-btn");
    const closeBtn = document.getElementById("q-sidebar-close-btn");

    const closeDrawer = () => {
      if (sidebarEl) sidebarEl.classList.remove("is-open");
      if (backdropEl) backdropEl.classList.remove("is-open");
    };

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        if (sidebarEl) sidebarEl.classList.add("is-open");
        if (backdropEl) backdropEl.classList.add("is-open");
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (backdropEl) backdropEl.addEventListener("click", closeDrawer);

    const themeBtn = document.getElementById("q-theme-toggle-btn");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

    const mobileThemeBtn = document.getElementById("q-mobile-theme-btn");
    if (mobileThemeBtn) mobileThemeBtn.addEventListener("click", toggleTheme);

    const logoutBtn = document.getElementById("q-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        QalamdanAuth.logout(true, root);
      });
    }
  }

  function renderFooter() {
    const footerSlot = document.getElementById("q-footer");
    if (!footerSlot) return;

    const root = getRootPrefix();

    footerSlot.innerHTML = `
      <footer class="q-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-5">
              <div class="d-flex align-items-center gap-2 mb-2">
                <img src="${root}assets/images/logo.svg" alt="قلمدان" width="34" height="34">
                <h6 class="mb-0 fs-5">سامانه علمی قلمدان</h6>
              </div>
              <p class="small mb-2">
                سامانه یکپارچه مدیریت، داوری همتا و انتشار مقالات علمی دانشگاهی با هدف شفاف‌سازی گردش کار پژوهش، حفظ محرمانگی داوری و دسترس‌پذیری دانش.
              </p>
              <span class="badge bg-secondary bg-opacity-25 text-light fw-normal">شعار سامانه: از اندیشه تا ماندگاری دانش</span>
            </div>
            <div class="col-6 col-lg-3">
              <h6>دسترسی سریع</h6>
              <ul class="list-unstyled d-flex flex-column gap-2 mb-0">
                <li><a href="${root}index.html">صفحه اصلی</a></li>
                <li><a href="${root}articles.html">آرشیو عمومی مقالات</a></li>
                <li><a href="${root}index.html#about">درباره قلمدان</a></li>
                <li><a href="${root}login.html">ورود و ثبت‌نام</a></li>
              </ul>
            </div>
            <div class="col-6 col-lg-4">
              <h6>اطلاعات پروژه دانشگاهی</h6>
              <ul class="list-unstyled small d-flex flex-column gap-1 mb-0">
                <li>پروژه پایانی درس برنامه‌نویسی و طراحی وب (فاز دوم)</li>
                <li>دانشجو: محمد صادق کاظمی (۴۰۲۱۰۳۲۴۱)</li>
                <li>استاد درس: دکتر عطیه فیروزه</li>
                <li class="text-warning-emphasis mt-1">نسخه رابط کاربری با داده‌های نمونه (Mock JSON)</li>
              </ul>
            </div>
          </div>
          <div class="q-footer-bottom d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
            <span>© ۱۴۰۵ سامانه مدیریت و داوری مقالات علمی قلمدان — تمامی حقوق محفوظ است.</span>
            <button type="button" class="btn btn-sm btn-outline-light opacity-75" id="q-reset-demo-btn">بازنشانی داده‌های نمونه</button>
          </div>
        </div>
      </footer>
    `;

    const resetBtn = document.getElementById("q-reset-demo-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        confirmAction({
          title: "بازنشانی داده‌های نمونه",
          message: "آیا مطمئن هستید که می‌خواهید تمام تغییرات آزمایشی به حالت اولیه داده‌های JSON بازنشانی شوند؟",
          confirmText: "بله، بازنشانی شود",
          confirmClass: "btn-danger",
          onConfirm: async () => {
            await QalamdanData.resetDataStore(root);
            QalamdanAuth.logout(false);
            showToast("داده‌های نمونه با موفقیت بازنشانی شدند.", "info");
            setTimeout(() => {
              window.location.href = root + "index.html";
            }, 650);
          }
        });
      });
    }
  }

  function renderPagination(container, currentPage, totalPages, onPageChange) {
    if (!container) return;
    if (totalPages <= 1) {
      container.innerHTML = "";
      return;
    }

    let html = `<nav aria-label="صفحه‌بندی"><ul class="pagination justify-content-center mb-0">`;
    html += `
      <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
        <button class="page-link" data-page="${currentPage - 1}">قبلی</button>
      </li>
    `;
    for (let i = 1; i <= totalPages; i++) {
      html += `
        <li class="page-item ${i === currentPage ? "active" : ""}">
          <button class="page-link" data-page="${i}">${toPersianDigits(i)}</button>
        </li>
      `;
    }
    html += `
      <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
        <button class="page-link" data-page="${currentPage + 1}">بعدی</button>
      </li>
    `;
    html += `</ul></nav>`;
    container.innerHTML = html;

    container.querySelectorAll("button[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.page);
        if (target >= 1 && target <= totalPages && target !== currentPage) {
          onPageChange(target);
        }
      });
    });
  }

  async function bootPage(onReady) {
    const root = getRootPrefix();
    await QalamdanData.initDataStore(root);
    applyTheme(getTheme());
    renderNavbar();
    renderFooter();

    try {
      const notice = sessionStorage.getItem("qalamdan_auth_notice");
      if (notice) {
        sessionStorage.removeItem("qalamdan_auth_notice");
        showToast(notice, "warning");
      }
    } catch (e) {}

    if (typeof onReady === "function") {
      onReady();
    }
  }

  return {
    escapeHtml,
    getRootPrefix,
    getTheme,
    applyTheme,
    toggleTheme,
    getStatusMeta,
    renderStatusBadge,
    getRecommendationLabel,
    formatDate,
    formatDateTime,
    toPersianDigits,
    showToast,
    confirmAction,
    renderNavbar,
    renderFooter,
    renderPagination,
    bootPage
  };
})();
