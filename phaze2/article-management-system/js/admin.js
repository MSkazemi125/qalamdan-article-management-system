/**
 * Qalamdan (قلمدان) - Admin Panel Logic
 * Covers:
 * 1. Review Assignment, Full Article Reading, 15-Day Reviewer Replacement, Article Deletion & Final Decision
 * 2. Users (Role, Active, Delete+Ban Email with confirmations) & Categories Management
 * 3. Management Reports (RPT-01..RPT-04)
 */

QalamdanApp.bootPage(function () {
  const currentUser = QalamdanAuth.requireRole(["ADMIN"], "../");
  if (!currentUser) return;

  const page = document.body.dataset.page;

  if (page === "admin-reviews") {
    initReviewManagement();
  } else if (page === "admin-users") {
    initUsersAndCategoriesManagement(currentUser);
  } else if (page === "admin-reports") {
    initReports();
  }

  // ==================== 1. REVIEW MANAGEMENT ====================
  function initReviewManagement() {
    const PAGE_SIZE = 10;
    let currentPage = 1;

    const kpiRow = document.getElementById("admin-review-kpis");
    const tbody = document.getElementById("admin-reviews-tbody");
    const statusFilter = document.getElementById("admin-review-status-filter");
    const paginationEl = document.getElementById("admin-reviews-pagination");

    const readArticleModal = new bootstrap.Modal(document.getElementById("adminReadArticleModal"));
    const assignModal = new bootstrap.Modal(document.getElementById("assignModal"));
    const replaceModal = new bootstrap.Modal(document.getElementById("replaceReviewerModal"));
    const decisionModal = new bootstrap.Modal(document.getElementById("decisionModal"));
    const assignAlert = document.getElementById("assign-alert");
    const replaceAlert = document.getElementById("replace-alert");
    const decisionAlert = document.getElementById("decision-alert");

    function renderReviewsTable() {
      const submittedArticles = QalamdanData.getArticles().filter((a) => a.status !== "DRAFT");
      const allAssigns = QalamdanData.getAssignments();

      const pendingAssign = submittedArticles.filter((a) => a.status === "PENDING_ASSIGNMENT").length;
      const underReview = submittedArticles.filter((a) => a.status === "UNDER_REVIEW").length;
      const readyForDecision = submittedArticles.filter((a) => {
        if (a.status !== "UNDER_REVIEW") return false;
        const done = allAssigns.filter((as) => Number(as.article_id) === Number(a.id) && as.is_completed).length;
        return done >= 2;
      }).length;
      const finalized = submittedArticles.filter((a) => ["ACCEPTED", "REJECTED"].includes(a.status)).length;

      kpiRow.innerHTML = `
        <div class="col-6 col-lg-3">
          <div class="q-kpi-card kpi-gold">
            <div class="q-kpi-label">در انتظار تخصیص داور</div>
            <div class="q-kpi-value">${QalamdanApp.toPersianDigits(pendingAssign)}</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="q-kpi-card kpi-navy">
            <div class="q-kpi-label">در حال داوری</div>
            <div class="q-kpi-value">${QalamdanApp.toPersianDigits(underReview)}</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="q-kpi-card">
            <div class="q-kpi-label">آماده تصمیم نهایی (≥۲ داوری)</div>
            <div class="q-kpi-value">${QalamdanApp.toPersianDigits(readyForDecision)}</div>
          </div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="q-kpi-card kpi-success">
            <div class="q-kpi-label">تعیین تکلیف‌شده (پذیرش/رد)</div>
            <div class="q-kpi-value">${QalamdanApp.toPersianDigits(finalized)}</div>
          </div>
        </div>
      `;

      const filterVal = statusFilter.value;
      const filtered = filterVal
        ? submittedArticles.filter((a) => a.status === filterVal)
        : submittedArticles;

      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = 1;
      const start = (currentPage - 1) * PAGE_SIZE;
      const items = filtered.slice(start, start + PAGE_SIZE);

      if (items.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">مقاله‌ای در این وضعیت یافت نشد.</td></tr>`;
        paginationEl.innerHTML = "";
        return;
      }

      tbody.innerHTML = items
        .map((art) => {
          const author = QalamdanData.getUserById(art.author_id);
          const authorName = author ? author.full_name : (art.author_name_snapshot || "—");
          const cat = QalamdanData.getCategoryById(art.category_id);
          const assigns = allAssigns.filter((a) => Number(a.article_id) === Number(art.id));
          const completed = assigns.filter((a) => a.is_completed).length;
          const pending = assigns.length - completed;
          const canAssign = ["PENDING_ASSIGNMENT", "UNDER_REVIEW", "REVISION_REQUIRED"].includes(art.status);
          const canShowReplace = art.status === "UNDER_REVIEW" && pending > 0;

          return `
            <tr>
              <td class="fw-bold text-muted">#${QalamdanApp.toPersianDigits(art.id)}</td>
              <td style="min-width: 230px;">
                <div class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</div>
                <small class="text-muted">نویسنده: ${QalamdanApp.escapeHtml(authorName)}</small>
              </td>
              <td>${QalamdanApp.escapeHtml(cat ? cat.title : "—")}</td>
              <td>${QalamdanApp.renderStatusBadge(art.status)}</td>
              <td>
                <span class="badge ${completed >= 2 ? "text-bg-success" : "text-bg-secondary"}">
                  ${QalamdanApp.toPersianDigits(completed)} از ${QalamdanApp.toPersianDigits(assigns.length)} تکمیل‌شده
                </span>
              </td>
              <td>
                <div class="d-flex flex-wrap gap-1 q-action-group">
                  <button type="button" class="btn btn-sm btn-outline-secondary" data-read-id="${art.id}">مشاهده مقاله</button>
                  ${canAssign ? `<button type="button" class="btn btn-sm btn-q-teal" data-assign-id="${art.id}">تخصیص داور</button>` : ""}
                  ${canShowReplace ? `<button type="button" class="btn btn-sm btn-outline-warning text-dark" data-replace-id="${art.id}">تغییر داور</button>` : ""}
                  <button type="button" class="btn btn-sm btn-q-primary" data-decision-id="${art.id}">داوری‌ها و تصمیم نهایی</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      tbody.querySelectorAll("[data-read-id]").forEach((btn) =>
        btn.addEventListener("click", () => openReadArticleModal(btn.dataset.readId))
      );
      tbody.querySelectorAll("[data-assign-id]").forEach((btn) =>
        btn.addEventListener("click", () => openAssignModal(btn.dataset.assignId))
      );
      tbody.querySelectorAll("[data-replace-id]").forEach((btn) =>
        btn.addEventListener("click", () => openReplaceModal(btn.dataset.replaceId))
      );
      tbody.querySelectorAll("[data-decision-id]").forEach((btn) =>
        btn.addEventListener("click", () => openDecisionModal(btn.dataset.decisionId))
      );

      QalamdanApp.renderPagination(paginationEl, currentPage, totalPages, (next) => {
        currentPage = next;
        renderReviewsTable();
      });
    }


    function openReadArticleModal(articleId) {
      const art = QalamdanData.getArticleById(articleId);
      if (!art) return;
      const author = QalamdanData.getUserById(art.author_id);
      const authorName = author ? author.full_name : (art.author_name_snapshot || "—");
      const cat = QalamdanData.getCategoryById(art.category_id);
      const keywords = (art.keywords || "")
        .split(/[،,]/)
        .map((k) => k.trim())
        .filter(Boolean);
      const canAssign = ["PENDING_ASSIGNMENT", "UNDER_REVIEW", "REVISION_REQUIRED"].includes(art.status);

      document.getElementById("admin-read-article-body").innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <span class="badge rounded-pill" style="background-color: var(--q-teal-soft); color: var(--q-teal-dark);">
            ${QalamdanApp.escapeHtml(cat ? cat.title : "عمومی")}
          </span>
          ${QalamdanApp.renderStatusBadge(art.status)}
        </div>
        <h4 class="h5 fw-bold mb-3" style="color: var(--q-navy); line-height: 1.7;">
          ${QalamdanApp.escapeHtml(art.title)}
        </h4>
        <div class="p-3 rounded mb-3 small" style="background-color: var(--q-cream); border: 1px solid var(--q-border);">
          <div><strong>نویسنده:</strong> ${QalamdanApp.escapeHtml(authorName)}</div>
          <div><strong>وابستگی سازمانی:</strong> ${QalamdanApp.escapeHtml(author ? author.affiliation || "—" : "—")}</div>
          <div><strong>تخصص نویسنده:</strong> ${QalamdanApp.escapeHtml(author ? author.expertise || "—" : "—")}</div>
          <div><strong>تاریخ ارسال:</strong> ${QalamdanApp.formatDateTime(art.submitted_at || art.created_at)}</div>
        </div>
        <div class="mb-3">
          <h6 class="fw-bold mb-2" style="color: var(--q-navy);">چکیده کامل مقاله</h6>
          <p class="text-secondary mb-0" style="line-height: 1.9; text-align: justify;">
            ${QalamdanApp.escapeHtml(art.abstract)}
          </p>
        </div>
        <div class="mb-3">
          <h6 class="fw-bold mb-2" style="color: var(--q-navy);">کلیدواژه‌ها</h6>
          <div class="d-flex flex-wrap gap-2">
            ${keywords.length
              ? keywords.map((k) => `<span class="badge text-bg-light border">${QalamdanApp.escapeHtml(k)}</span>`).join("")
              : `<span class="small text-muted">—</span>`
            }
          </div>
        </div>
        ${art.response_letter ? `
          <div class="alert alert-info small mb-3">
            <strong>نامه پاسخ نویسنده به اصلاحیه:</strong>
            <div class="mt-1">${QalamdanApp.escapeHtml(art.response_letter)}</div>
          </div>
        ` : ""}
        <div class="pt-3 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span class="small text-muted">فایل / پیوند متن کامل مقاله برای بررسی دقیق‌تر:</span>
          <a href="${QalamdanApp.escapeHtml(art.external_link)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-q-outline">
            باز کردن پیوند متن کامل مقاله
          </a>
        </div>
      `;

      const actionsSlot = document.getElementById("admin-read-article-actions");
      if (canAssign) {
        actionsSlot.innerHTML = `<button type="button" class="btn btn-q-teal" id="btn-read-to-assign">تخصیص داور به این مقاله</button>`;
        document.getElementById("btn-read-to-assign").addEventListener("click", () => {
          readArticleModal.hide();
          setTimeout(() => openAssignModal(art.id), 200);
        });
      } else {
        actionsSlot.innerHTML = "";
      }

      readArticleModal.show();
    }

    function openAssignModal(articleId) {
      const art = QalamdanData.getArticleById(articleId);
      if (!art) return;
      const author = QalamdanData.getUserById(art.author_id);
      const authorName = author ? author.full_name : (art.author_name_snapshot || "—");
      const cat = QalamdanData.getCategoryById(art.category_id);
      const existingAssigns = QalamdanData.getAssignmentsByArticle(art.id);
      const activeReviewers = QalamdanData.getUsers().filter((u) => u.role === "REVIEWER" && u.is_active);

      assignAlert.className = "alert d-none";
      document.getElementById("assign-article-id").value = art.id;
      document.getElementById("assign-article-info").innerHTML = `
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-1">
          <div class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</div>
          <span class="badge rounded-pill" style="background-color: var(--q-teal-soft); color: var(--q-teal-dark);">
            ${QalamdanApp.escapeHtml(cat ? cat.title : "عمومی")}
          </span>
        </div>
        <div class="small text-muted mb-2">
          نویسنده: <strong>${QalamdanApp.escapeHtml(authorName)}</strong> |
          داوران فعلی: ${QalamdanApp.toPersianDigits(existingAssigns.length)} نفر |
          کلیدواژه‌ها: <strong>${QalamdanApp.escapeHtml(art.keywords || "—")}</strong>
        </div>
        <details class="small">
          <summary class="fw-semibold" style="color: var(--q-teal-dark); cursor: pointer;">مشاهده چکیده و لینک مقاله برای انتخاب داور متناسب</summary>
          <p class="text-secondary mt-2 mb-2" style="line-height: 1.85;">${QalamdanApp.escapeHtml(art.abstract)}</p>
          <a href="${QalamdanApp.escapeHtml(art.external_link)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-secondary">
            باز کردن متن کامل مقاله
          </a>
        </details>
      `;

      const listEl = document.getElementById("assign-reviewers-list");
      listEl.innerHTML = activeReviewers
        .map((rev) => {
          const isAuthor = Number(rev.id) === Number(art.author_id);
          const alreadyAssigned = existingAssigns.some((a) => Number(a.reviewer_id) === Number(rev.id));
          const disabled = isAuthor || alreadyAssigned;
          let tag = "";
          if (isAuthor) tag = `<span class="badge text-bg-danger">نویسنده این مقاله — تضاد منافع</span>`;
          else if (alreadyAssigned) tag = `<span class="badge text-bg-secondary">قبلاً تخصیص داده شده</span>`;

          return `
            <label class="d-flex align-items-center justify-content-between p-3 rounded border ${disabled ? "bg-light opacity-75" : "bg-white"}" style="cursor: ${disabled ? "not-allowed" : "pointer"};">
              <div class="d-flex align-items-center gap-2">
                <input class="form-check-input mt-0" type="checkbox" name="reviewer_ids" value="${rev.id}" ${disabled ? "disabled" : ""}>
                <div>
                  <div class="fw-bold small">${QalamdanApp.escapeHtml(rev.full_name)}</div>
                  <div class="small text-muted">${QalamdanApp.escapeHtml(rev.expertise)} — ${QalamdanApp.escapeHtml(rev.affiliation)}</div>
                </div>
              </div>
              <div>${tag}</div>
            </label>
          `;
        })
        .join("");

      assignModal.show();
    }

    document.getElementById("btn-confirm-assign").addEventListener("click", () => {
      const articleId = document.getElementById("assign-article-id").value;
      const selected = Array.from(document.querySelectorAll('input[name="reviewer_ids"]:checked')).map((el) =>
        Number(el.value)
      );

      const res = QalamdanData.assignReviewers(articleId, selected);
      if (!res.ok) {
        assignAlert.className = "alert alert-danger";
        assignAlert.textContent = res.message;
        return;
      }

      assignModal.hide();
      QalamdanApp.showToast(`تخصیص ${QalamdanApp.toPersianDigits(res.count)} داور با موفقیت ثبت شد.`, "success");
      renderReviewsTable();
    });

    function openReplaceModal(articleId) {
      const status = QalamdanData.getAssignmentReplacementStatus(articleId, 15);
      if (!status.ok) return;
      const art = status.article;
      const assignedIds = status.rows.map((r) => Number(r.assignment.reviewer_id));
      const candidateReviewers = QalamdanData.getUsers().filter(
        (u) =>
          u.role === "REVIEWER" &&
          u.is_active &&
          Number(u.id) !== Number(art.author_id) &&
          !assignedIds.includes(Number(u.id))
      );

      replaceAlert.className = "alert d-none";
      document.getElementById("replace-article-header").innerHTML = `
        <div class="fw-bold mb-1" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</div>
        <div class="small text-muted">تعداد داوران فعلی: ${QalamdanApp.toPersianDigits(status.rows.length)} نفر | قابل جایگزینی: ${QalamdanApp.toPersianDigits(status.replaceableCount)} نفر</div>
      `;

      const listEl = document.getElementById("replace-assignments-list");
      listEl.innerHTML = status.rows
        .map((row) => {
          const revName = row.reviewer ? row.reviewer.full_name : "داور حذف‌شده";
          if (row.assignment.is_completed) {
            return `
              <div class="p-3 rounded border bg-light">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <div class="fw-bold small">${QalamdanApp.escapeHtml(revName)}</div>
                    <div class="small text-muted">ارجاع در ${QalamdanApp.formatDate(row.assignment.assigned_at)}</div>
                  </div>
                  <span class="badge text-bg-success">رأی ثبت‌شده (محفوظ — غیرقابل تغییر)</span>
                </div>
              </div>
            `;
          }

          if (!row.canReplace) {
            return `
              <div class="p-3 rounded border bg-white">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                  <div>
                    <div class="fw-bold small">${QalamdanApp.escapeHtml(revName)}</div>
                    <div class="small text-muted">
                      ارجاع در ${QalamdanApp.formatDate(row.assignment.assigned_at)} (گذشت ${QalamdanApp.toPersianDigits(row.daysElapsed)} روز)
                    </div>
                  </div>
                  <span class="badge text-bg-secondary">
                    در انتظار داوری — ${QalamdanApp.toPersianDigits(row.remainingDays)} روز تا مجاز شدن جایگزینی
                  </span>
                </div>
              </div>
            `;
          }

          const optionsHtml = candidateReviewers.length
            ? candidateReviewers
                .map(
                  (c) => `<option value="${c.id}">${QalamdanApp.escapeHtml(c.full_name)} (${QalamdanApp.escapeHtml(c.expertise)})</option>`
                )
                .join("")
            : `<option value="">داور جایگزین واجد شرایطی موجود نیست</option>`;

          return `
            <div class="p-3 rounded border border-warning bg-warning-subtle bg-opacity-25">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                <div>
                  <div class="fw-bold small">${QalamdanApp.escapeHtml(revName)}</div>
                  <div class="small text-muted">
                    ارجاع در ${QalamdanApp.formatDate(row.assignment.assigned_at)} — گذشت <strong>${QalamdanApp.toPersianDigits(row.daysElapsed)} روز</strong> بدون ثبت رأی
                  </div>
                </div>
                <span class="badge text-bg-warning text-dark">مجاز برای جایگزینی (≥۱۵ روز)</span>
              </div>
              <div class="row g-2 align-items-center">
                <div class="col-md-8">
                  <select class="form-select form-select-sm" id="replace-select-${row.assignment.id}" ${candidateReviewers.length ? "" : "disabled"}>
                    ${optionsHtml}
                  </select>
                </div>
                <div class="col-md-4 d-grid">
                  <button type="button" class="btn btn-sm btn-q-primary" data-exec-replace="${row.assignment.id}" data-old-rev="${QalamdanApp.escapeHtml(revName)}" ${candidateReviewers.length ? "" : "disabled"}>
                    جایگزینی داور
                  </button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-exec-replace]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const assignId = btn.dataset.execReplace;
          const oldName = btn.dataset.oldRev;
          const sel = document.getElementById(`replace-select-${assignId}`);
          const newRevId = sel ? sel.value : "";
          const newRevText = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : "";
          if (!newRevId) return;

          QalamdanApp.confirmAction({
            title: "تأیید جایگزینی داور",
            message: `آیا از جایگزینی داور «${oldName}» با «${newRevText}» اطمینان دارید؟ رأی سایر داوران که قبلاً ثبت شده محفوظ خواهد ماند.`,
            confirmText: "بله، داور جایگزین شود",
            confirmClass: "btn-q-primary",
            onConfirm: () => {
              const res = QalamdanData.replacePendingReviewer(assignId, newRevId, 15);
              if (!res.ok) {
                replaceAlert.className = "alert alert-danger";
                replaceAlert.textContent = res.message;
                return;
              }
              QalamdanApp.showToast(`داور جدید «${res.newReviewer.full_name}» با موفقیت جایگزین شد.`, "success");
              renderReviewsTable();
              openReplaceModal(articleId);
            }
          });
        });
      });

      replaceModal.show();
    }

    function openDecisionModal(articleId) {
      const art = QalamdanData.getArticleById(articleId);
      if (!art) return;
      const author = QalamdanData.getUserById(art.author_id);
      const authorName = author ? author.full_name : (art.author_name_snapshot || "—");
      const rows = QalamdanData.getReviewsForArticle(art.id);
      const completedCount = rows.filter((r) => r.review !== null).length;

      document.getElementById("decision-article-id").value = art.id;
      document.getElementById("final-decision-select").value = "";
      document.getElementById("final-decision-note").value = "";
      decisionAlert.className = "alert d-none";

      document.getElementById("decision-article-header").innerHTML = `
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h6 class="fw-bold mb-0" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</h6>
          ${QalamdanApp.renderStatusBadge(art.status)}
        </div>
        <div class="small text-muted">نویسنده: ${QalamdanApp.escapeHtml(authorName)}</div>
        ${art.response_letter ? `
          <div class="alert alert-info small mt-2 mb-0">
            <strong>نامه پاسخ نویسنده به اصلاحیه:</strong> ${QalamdanApp.escapeHtml(art.response_letter)}
          </div>
        ` : ""}
      `;

      const listEl = document.getElementById("decision-reviews-list");
      if (rows.length === 0) {
        listEl.innerHTML = `<div class="alert alert-light border small">هنوز داوری به این مقاله تخصیص داده نشده است.</div>`;
      } else {
        listEl.innerHTML = rows
          .map((row) => {
            const revName = row.reviewer ? row.reviewer.full_name : "داور";
            if (!row.review) {
              return `
                <div class="p-3 rounded border mb-2 bg-light d-flex justify-content-between align-items-center">
                  <div>
                    <strong>${QalamdanApp.escapeHtml(revName)}</strong>
                    <div class="small text-muted">تخصیص در ${QalamdanApp.formatDate(row.assignment.assigned_at)}</div>
                  </div>
                  <span class="q-badge badge-PENDING_ASSIGNMENT">در انتظار ثبت داوری</span>
                </div>
              `;
            }
            return `
              <div class="p-3 rounded border mb-2" style="background-color: var(--q-cream);">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                  <strong>${QalamdanApp.escapeHtml(revName)}</strong>
                  <div class="d-flex gap-2">
                    <span class="badge text-bg-primary">امتیاز: ${QalamdanApp.toPersianDigits(row.review.score)} از ۱۰</span>
                    <span class="badge text-bg-secondary">${QalamdanApp.escapeHtml(QalamdanApp.getRecommendationLabel(row.review.recommendation))}</span>
                  </div>
                </div>
                <div class="small mb-1"><strong>نقاط قوت:</strong> ${QalamdanApp.escapeHtml(row.review.strengths)}</div>
                <div class="small mb-1"><strong>نقاط ضعف:</strong> ${QalamdanApp.escapeHtml(row.review.weaknesses)}</div>
                <div class="small mb-0"><strong>نظر داور:</strong> ${QalamdanApp.escapeHtml(row.review.comments_to_author)}</div>
              </div>
            `;
          })
          .join("");
      }

      const formWrapper = document.getElementById("decision-form-wrapper");
      if (art.status === "ACCEPTED" || art.status === "REJECTED") {
        formWrapper.classList.add("d-none");
        decisionAlert.className = "alert alert-secondary small";
        decisionAlert.textContent = "تصمیم نهایی این مقاله قبلاً ثبت شده و در وضعیت پایانی قرار دارد.";
      } else if (completedCount < 2) {
        formWrapper.classList.add("d-none");
        decisionAlert.className = "alert alert-warning small";
        decisionAlert.textContent = `ثبت تصمیم نهایی مسدود است: تاکنون ${QalamdanApp.toPersianDigits(completedCount)} داوری تکمیل شده است و حداقل ۲ داوری تکمیل‌شده الزامی است.`;
      } else {
        formWrapper.classList.remove("d-none");
      }

      decisionModal.show();
    }

    document.getElementById("btn-confirm-decision").addEventListener("click", () => {
      const articleId = document.getElementById("decision-article-id").value;
      const decision = document.getElementById("final-decision-select").value;
      const note = document.getElementById("final-decision-note").value;

      if (!decision) {
        decisionAlert.className = "alert alert-danger";
        decisionAlert.textContent = "لطفاً رأی نهایی را انتخاب کنید.";
        return;
      }

      const decisionLabel = QalamdanApp.getStatusMeta(decision).label;
      QalamdanApp.confirmAction({
        title: "تأیید ثبت تصمیم نهایی",
        message: `آیا از ثبت رأی نهایی «${decisionLabel}» برای این مقاله اطمینان دارید؟`,
        confirmText: "بله، ثبت شود",
        confirmClass: decision === "REJECTED" ? "btn-danger" : "btn-q-primary",
        onConfirm: () => {
          const res = QalamdanData.registerFinalDecision(articleId, decision, note);
          if (!res.ok) {
            decisionAlert.className = "alert alert-danger";
            decisionAlert.textContent = res.message;
            return;
          }

          decisionModal.hide();
          QalamdanApp.showToast("تصمیم نهایی مدیر با موفقیت ثبت شد.", "success");
          renderReviewsTable();
        }
      });
    });

    statusFilter.addEventListener("change", () => {
      currentPage = 1;
      renderReviewsTable();
    });

    renderReviewsTable();
  }

  // ==================== 2. USERS & CATEGORIES MANAGEMENT ====================
  function initUsersAndCategoriesManagement(actingAdmin) {
    const PAGE_SIZE = 10;
    let userPage = 1;

    const userSearch = document.getElementById("admin-user-search");
    const roleFilter = document.getElementById("admin-user-role-filter");
    const usersTbody = document.getElementById("admin-users-tbody");
    const usersPagEl = document.getElementById("admin-users-pagination");

    const catsTbody = document.getElementById("admin-categories-tbody");
    const catModal = new bootstrap.Modal(document.getElementById("categoryModal"));
    const catAlert = document.getElementById("cat-alert");

    function renderUsers() {
      const q = userSearch.value.trim().toLowerCase();
      const roleVal = roleFilter.value;
      let users = QalamdanData.getUsers();

      if (q) {
        users = users.filter(
          (u) => u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
        );
      }
      if (roleVal) {
        users = users.filter((u) => u.role === roleVal);
      }

      const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
      if (userPage > totalPages) userPage = 1;
      const start = (userPage - 1) * PAGE_SIZE;
      const items = users.slice(start, start + PAGE_SIZE);

      if (items.length === 0) {
        usersTbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">کاربری یافت نشد.</td></tr>`;
        usersPagEl.innerHTML = "";
        return;
      }

      usersTbody.innerHTML = items
        .map((u) => {
          const isSelf = Number(u.id) === Number(actingAdmin.id);
          const isAdmin = u.role === "ADMIN";
          return `
            <tr>
              <td class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(u.full_name)} ${isSelf ? '<span class="badge bg-info text-dark">شما</span>' : ""}</td>
              <td class="ltr-text text-start small">${QalamdanApp.escapeHtml(u.email)}</td>
              <td class="small">
                <div>${QalamdanApp.escapeHtml(u.affiliation || "—")}</div>
                <div class="text-muted">${QalamdanApp.escapeHtml(u.expertise || "—")}</div>
              </td>
              <td><span class="q-badge badge-role-${u.role}">${QalamdanApp.escapeHtml(QalamdanAuth.getRoleLabel(u.role))}</span></td>
              <td>
                ${u.is_active
                  ? `<span class="badge text-bg-success">فعال</span>`
                  : `<span class="badge text-bg-warning text-dark">غیرفعال</span>`
                }
              </td>
              <td>
                <div class="d-flex flex-wrap gap-1 q-action-group">
                  ${!isAdmin ? `
                    <button type="button" class="btn btn-sm btn-outline-primary" data-toggle-role="${u.id}">
                      ${u.role === "REVIEWER" ? "لغو نقش داور" : "اعطای نقش داور"}
                    </button>
                  ` : ""}
                  <button type="button" class="btn btn-sm ${u.is_active ? "btn-outline-warning text-dark" : "btn-outline-success"}" data-toggle-active="${u.id}" ${isSelf ? "disabled" : ""}>
                    ${u.is_active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                  </button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      usersTbody.querySelectorAll("[data-toggle-role]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const target = QalamdanData.getUserById(btn.dataset.toggleRole);
          if (!target) return;
          const nextRoleLabel = target.role === "REVIEWER" ? "نویسنده" : "داور";
          QalamdanApp.confirmAction({
            title: "تأیید تغییر نقش کاربر",
            message: `آیا از تغییر نقش کاربر «${target.full_name}» به «${nextRoleLabel}» اطمینان دارید؟`,
            confirmText: "بله، نقش تغییر کند",
            confirmClass: "btn-q-primary",
            onConfirm: () => {
              const res = QalamdanData.toggleReviewerRole(target.id);
              if (!res.ok) return QalamdanApp.showToast(res.message, "danger");
              QalamdanApp.showToast(`نقش کاربر «${res.user.full_name}» به «${QalamdanAuth.getRoleLabel(res.user.role)}» تغییر یافت.`, "success");
              renderUsers();
            }
          });
        })
      );

      usersTbody.querySelectorAll("[data-toggle-active]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const target = QalamdanData.getUserById(btn.dataset.toggleActive);
          if (!target) return;
          const actionText = target.is_active ? "غیرفعال‌سازی" : "فعال‌سازی";
          QalamdanApp.confirmAction({
            title: `تأیید ${actionText} حساب کاربر`,
            message: `آیا از ${actionText} حساب کاربری «${target.full_name}» اطمینان دارید؟`,
            confirmText: `بله، ${actionText} انجام شود`,
            confirmClass: target.is_active ? "btn-warning" : "btn-success",
            onConfirm: () => {
              const res = QalamdanData.toggleUserActive(target.id, actingAdmin.id);
              if (!res.ok) return QalamdanApp.showToast(res.message, "danger");
              QalamdanApp.showToast(`وضعیت حساب «${res.user.full_name}» به ${res.user.is_active ? "فعال" : "غیرفعال"} تغییر کرد.`, "info");
              renderUsers();
            }
          });
        })
      );

      QalamdanApp.renderPagination(usersPagEl, userPage, totalPages, (next) => {
        userPage = next;
        renderUsers();
      });
    }

    function renderCategories() {
      const cats = QalamdanData.getCategories(false);
      const articles = QalamdanData.getArticles();

      catsTbody.innerHTML = cats
        .map((cat) => {
          const count = articles.filter((a) => Number(a.category_id) === Number(cat.id)).length;
          return `
            <tr>
              <td class="fw-bold text-muted">#${QalamdanApp.toPersianDigits(cat.id)}</td>
              <td class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(cat.title)}</td>
              <td class="small text-secondary">${QalamdanApp.escapeHtml(cat.description || "—")}</td>
              <td><span class="badge text-bg-secondary">${QalamdanApp.toPersianDigits(count)} مقاله</span></td>
              <td>
                ${cat.is_active
                  ? `<span class="badge text-bg-success">فعال</span>`
                  : `<span class="badge text-bg-secondary">غیرفعال</span>`
                }
              </td>
              <td>
                <div class="d-flex flex-wrap gap-1 q-action-group">
                  <button type="button" class="btn btn-sm btn-outline-primary" data-edit-cat="${cat.id}">ویرایش</button>
                  <button type="button" class="btn btn-sm btn-outline-warning text-dark" data-toggle-cat="${cat.id}">
                    ${cat.is_active ? "غیرفعال" : "فعال"}
                  </button>
                  <button type="button" class="btn btn-sm btn-outline-danger" data-del-cat="${cat.id}">حذف</button>
                </div>
              </td>
            </tr>
          `;
        })
        .join("");

      catsTbody.querySelectorAll("[data-edit-cat]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const cat = QalamdanData.getCategoryById(btn.dataset.editCat);
          if (!cat) return;
          catAlert.className = "alert d-none";
          document.getElementById("cat-modal-title").textContent = "ویرایش دسته‌بندی";
          document.getElementById("cat-id").value = cat.id;
          document.getElementById("cat-title").value = cat.title;
          document.getElementById("cat-desc").value = cat.description || "";
          catModal.show();
        })
      );

      catsTbody.querySelectorAll("[data-toggle-cat]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const cat = QalamdanData.getCategoryById(btn.dataset.toggleCat);
          if (!cat) return;
          const actionText = cat.is_active ? "غیرفعال‌سازی" : "فعال‌سازی";
          QalamdanApp.confirmAction({
            title: `تأیید ${actionText} دسته‌بندی`,
            message: `آیا از ${actionText} دسته‌بندی «${cat.title}» اطمینان دارید؟`,
            confirmText: `بله، ${actionText} شود`,
            confirmClass: "btn-q-primary",
            onConfirm: () => {
              const res = QalamdanData.toggleCategoryActive(cat.id);
              if (!res.ok) return QalamdanApp.showToast(res.message, "danger");
              QalamdanApp.showToast(`وضعیت دسته‌بندی «${res.category.title}» تغییر کرد.`, "info");
              renderCategories();
            }
          });
        })
      );

      catsTbody.querySelectorAll("[data-del-cat]").forEach((btn) =>
        btn.addEventListener("click", () => {
          const cat = QalamdanData.getCategoryById(btn.dataset.delCat);
          if (!cat) return;
          QalamdanApp.confirmAction({
            title: "تأیید حذف دسته‌بندی",
            message: `آیا از حذف دسته‌بندی «${cat.title}» اطمینان دارید؟`,
            confirmText: "بله، حذف شود",
            confirmClass: "btn-danger",
            onConfirm: () => {
              const res = QalamdanData.deleteCategory(cat.id);
              if (!res.ok) return QalamdanApp.showToast(res.message, "danger");
              QalamdanApp.showToast("دسته‌بندی بدون مقاله با موفقیت حذف شد.", "success");
              renderCategories();
            }
          });
        })
      );
    }

    document.getElementById("btn-open-new-cat").addEventListener("click", () => {
      catAlert.className = "alert d-none";
      document.getElementById("cat-modal-title").textContent = "افزودن دسته‌بندی جدید";
      document.getElementById("cat-id").value = "";
      document.getElementById("category-form").reset();
      catModal.show();
    });

    document.getElementById("btn-save-cat").addEventListener("click", () => {
      const id = document.getElementById("cat-id").value;
      const payload = {
        title: document.getElementById("cat-title").value,
        description: document.getElementById("cat-desc").value
      };
      const res = id ? QalamdanData.updateCategory(id, payload) : QalamdanData.createCategory(payload);
      if (!res.ok) {
        catAlert.className = "alert alert-danger";
        catAlert.textContent = res.message;
        return;
      }
      catModal.hide();
      QalamdanApp.showToast(id ? "دسته‌بندی ویرایش شد." : "دسته‌بندی جدید افزوده شد.", "success");
      renderCategories();
    });

    userSearch.addEventListener("input", () => {
      userPage = 1;
      renderUsers();
    });
    roleFilter.addEventListener("change", () => {
      userPage = 1;
      renderUsers();
    });

    renderUsers();
    renderCategories();
  }

  // ==================== 3. MANAGEMENT REPORTS & SVG CHARTS ====================
  function ensureChartTooltip() {
    let tip = document.getElementById("q-chart-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "q-chart-tooltip";
      tip.className = "q-chart-tooltip";
      document.body.appendChild(tip);
    }
    return tip;
  }

  function wireChartTooltips(container) {
    const tip = ensureChartTooltip();
    container.querySelectorAll("[data-tip]").forEach((el) => {
      el.addEventListener("mouseenter", (e) => {
        tip.innerHTML = el.getAttribute("data-tip");
        tip.classList.add("visible");
        positionTooltip(tip, e);
      });
      el.addEventListener("mousemove", (e) => positionTooltip(tip, e));
      el.addEventListener("mouseleave", () => tip.classList.remove("visible"));
    });
  }

  function positionTooltip(tip, e) {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - 10) x = e.clientX - rect.width - pad;
    if (y + rect.height > window.innerHeight - 10) y = e.clientY - rect.height - pad;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }

  function renderStatusDonutChart(container, legendEl, breakdown, totalArticles) {
    if (!container) return;
    const COLORS = {
      DRAFT: "#64748b",
      PENDING_ASSIGNMENT: "#d97706",
      UNDER_REVIEW: "#2563eb",
      REVISION_REQUIRED: "#ea580c",
      ACCEPTED: "#10b981",
      REJECTED: "#dc2626"
    };

    const total = Math.max(0, Number(totalArticles) || 0);
    const nonZero = breakdown.filter((r) => r.count > 0);
    const size = 240;
    const cx = size / 2;
    const cy = size / 2;
    const r = 82;
    const strokeW = 30;
    const circumference = 2 * Math.PI * r;

    let offset = 0;
    const segmentsHtml =
      total === 0
        ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--q-chart-grid)" stroke-width="${strokeW}" />`
        : nonZero
            .map((row) => {
              const frac = row.count / total;
              const dash = frac * circumference;
              const gap = Math.max(0, circumference - dash);
              const meta = QalamdanApp.getStatusMeta(row.status);
              const pct = ((row.count / total) * 100).toFixed(1);
              const color = COLORS[row.status] || "#0f8b8d";
              const tip = `<strong>${QalamdanApp.escapeHtml(meta.label)}</strong><br>تعداد: ${QalamdanApp.toPersianDigits(row.count)} مقاله (${QalamdanApp.toPersianDigits(pct)}٪)`;
              const seg = `
                <circle
                  class="q-chart-donut-slice"
                  cx="${cx}" cy="${cy}" r="${r}"
                  fill="none"
                  stroke="${color}"
                  stroke-width="${strokeW}"
                  stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}"
                  stroke-dashoffset="${(-offset).toFixed(2)}"
                  transform="rotate(-90 ${cx} ${cy})"
                  data-tip="${QalamdanApp.escapeHtml(tip)}"
                />
              `;
              offset += dash;
              return seg;
            })
            .join("");

    container.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" class="q-chart-svg mx-auto" style="max-width: 240px;" role="img" aria-label="نمودار دایره‌ای توزیع وضعیت مقالات">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--q-chart-grid)" stroke-width="${strokeW}" opacity="0.35" />
        ${segmentsHtml}
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--q-chart-text)" font-size="28" font-weight="800">${QalamdanApp.toPersianDigits(total)}</text>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="var(--q-chart-muted)" font-size="12" font-weight="600">کل مقالات</text>
      </svg>
    `;

    if (legendEl) {
      legendEl.innerHTML = breakdown
        .map((row) => {
          const meta = QalamdanApp.getStatusMeta(row.status);
          const color = COLORS[row.status] || "#0f8b8d";
          return `
            <span class="q-chart-legend-item">
              <span class="q-chart-swatch" style="background-color: ${color};"></span>
              <span>${QalamdanApp.escapeHtml(meta.label)}: <strong>${QalamdanApp.toPersianDigits(row.count)}</strong></span>
            </span>
          `;
        })
        .join("");
    }

    wireChartTooltips(container);
  }

  function renderGroupedBarChart(container, legendEl, { labels, series, badgeTexts = [], ariaLabel }) {
    if (!container) return;
    if (!labels || labels.length === 0) {
      container.innerHTML = `<div class="text-center text-muted py-4 small">داده‌ای برای نمایش نمودار وجود ندارد.</div>`;
      return;
    }

    const padTop = 34;
    const padBottom = 58;
    const padLeft = 24;
    const padRight = 44;
    const plotHeight = 205;
    const groupWidth = Math.max(96, Math.min(150, Math.floor(680 / labels.length)));
    const width = Math.max(560, padLeft + padRight + labels.length * groupWidth);
    const height = padTop + plotHeight + padBottom;

    const allVals = series.flatMap((s) => s.values);
    const maxVal = Math.max(4, ...allVals);
    const ySteps = 4;
    const yCeiling = Math.ceil(maxVal / ySteps) * ySteps;

    // Horizontal gridlines & Y ticks
    let gridHtml = "";
    for (let i = 0; i <= ySteps; i++) {
      const val = (yCeiling / ySteps) * i;
      const y = padTop + plotHeight - (val / yCeiling) * plotHeight;
      gridHtml += `
        <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}"
              stroke="var(--q-chart-grid)" stroke-dasharray="${i === 0 ? "0" : "4 4"}" stroke-width="${i === 0 ? "1.4" : "1"}" />
        <text x="${width - padRight + 10}" y="${(y + 4).toFixed(1)}" text-anchor="start" fill="var(--q-chart-muted)" font-size="11">
          ${QalamdanApp.toPersianDigits(Math.round(val))}
        </text>
      `;
    }

    const barGap = 5;
    const barW = Math.min(26, Math.floor((groupWidth - 28 - (series.length - 1) * barGap) / series.length));
    const totalBarsW = series.length * barW + (series.length - 1) * barGap;

    let groupsHtml = "";
    labels.forEach((lbl, gIdx) => {
      const gx = padLeft + gIdx * groupWidth;
      const centerX = gx + groupWidth / 2;
      const startX = centerX - totalBarsW / 2;

      let barsHtml = "";
      let highestY = padTop + plotHeight;

      series.forEach((s, sIdx) => {
        const val = Number(s.values[gIdx]) || 0;
        const barH = Math.max(val > 0 ? 4 : 0, (val / yCeiling) * plotHeight);
        const x = startX + sIdx * (barW + barGap);
        const y = padTop + plotHeight - barH;
        if (y < highestY) highestY = y;

        const tip = `<strong>${QalamdanApp.escapeHtml(lbl)}</strong><br>${QalamdanApp.escapeHtml(s.name)}: ${QalamdanApp.toPersianDigits(val)}`;
        barsHtml += `
          <rect class="q-chart-bar-rect" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}"
                rx="4" ry="4" fill="${s.color}" data-tip="${QalamdanApp.escapeHtml(tip)}" />
          ${val > 0 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" fill="var(--q-chart-text)" font-size="10.5" font-weight="700">${QalamdanApp.toPersianDigits(val)}</text>` : ""}
        `;
      });

      const shortLbl = lbl.length > 18 ? lbl.slice(0, 17) + "…" : lbl;
      const badge = badgeTexts[gIdx]
        ? `<text x="${centerX.toFixed(1)}" y="${(padTop + plotHeight + 40).toFixed(1)}" text-anchor="middle" fill="var(--q-teal)" font-size="10.5" font-weight="700">${QalamdanApp.escapeHtml(badgeTexts[gIdx])}</text>`
        : "";

      groupsHtml += `
        <g>
          ${barsHtml}
          <text x="${centerX.toFixed(1)}" y="${(padTop + plotHeight + 21).toFixed(1)}" text-anchor="middle" fill="var(--q-chart-text)" font-size="11.5" font-weight="600">${QalamdanApp.escapeHtml(shortLbl)}</text>
          ${badge}
        </g>
      `;
    });

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" class="q-chart-svg" style="min-width: ${Math.min(width, 520)}px;" role="img" aria-label="${QalamdanApp.escapeHtml(ariaLabel)}">
        ${gridHtml}
        ${groupsHtml}
      </svg>
    `;

    if (legendEl) {
      legendEl.innerHTML = series
        .map(
          (s) => `
          <span class="q-chart-legend-item">
            <span class="q-chart-swatch" style="background-color: ${s.color};"></span>
            <span>${QalamdanApp.escapeHtml(s.name)}</span>
          </span>
        `
        )
        .join("");
    }

    wireChartTooltips(container);
  }

  function initReports() {
    const data = QalamdanData.getReportData();

    // KPI Cards
    document.getElementById("rpt04-cards").innerHTML = `
      <div class="col-md-6 col-lg-3">
        <div class="q-kpi-card kpi-navy">
          <div class="q-kpi-label">میانگین زمان داوری</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(data.rpt04.avg_review_days)} <span class="fs-6 fw-normal text-muted">روز</span></div>
        </div>
      </div>
      <div class="col-md-6 col-lg-3">
        <div class="q-kpi-card">
          <div class="q-kpi-label">میانگین کل امتیاز داوری‌ها</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(data.rpt04.avg_overall_score)} <span class="fs-6 fw-normal text-muted">از ۱۰</span></div>
        </div>
      </div>
      <div class="col-md-6 col-lg-3">
        <div class="q-kpi-card kpi-gold">
          <div class="q-kpi-label">مقالات دارای تصمیم نهایی</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(data.rpt04.decided_articles_count)}</div>
        </div>
      </div>
      <div class="col-md-6 col-lg-3">
        <div class="q-kpi-card kpi-success">
          <div class="q-kpi-label">کل داوری‌های ثبت‌شده</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(data.rpt04.total_reviews_count)}</div>
        </div>
      </div>
    `;

    // Status Breakdown: Donut Chart + Table
    document.getElementById("rpt01-total-badge").textContent =
      `کل مقالات سامانه: ${QalamdanApp.toPersianDigits(data.rpt01.total_articles)}`;
    renderStatusDonutChart(
      document.getElementById("rpt-chart-status"),
      document.getElementById("rpt-legend-status"),
      data.rpt01.breakdown,
      data.rpt01.total_articles
    );

    const totalArt = Math.max(1, data.rpt01.total_articles);
    document.getElementById("rpt01-tbody").innerHTML = data.rpt01.breakdown
      .map((row) => {
        const pct = ((row.count / totalArt) * 100).toFixed(1);
        return `
          <tr>
            <td>${QalamdanApp.renderStatusBadge(row.status)}</td>
            <td class="fw-bold">${QalamdanApp.toPersianDigits(row.count)}</td>
            <td class="small text-muted">${QalamdanApp.toPersianDigits(pct)}٪</td>
            <td>
              <div class="q-bar-track">
                <div class="q-bar-fill" style="width: ${pct}%;"></div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    // Reviewer Performance: Grouped Bar Chart + Table
    renderGroupedBarChart(
      document.getElementById("rpt-chart-reviewers"),
      document.getElementById("rpt-legend-reviewers"),
      {
        labels: data.rpt02.map((r) => r.full_name),
        series: [
          { name: "تخصیص‌ها", color: "#2563eb", values: data.rpt02.map((r) => r.total_assignments) },
          { name: "داوری تکمیل‌شده", color: "#0f8b8d", values: data.rpt02.map((r) => r.completed_reviews) }
        ],
        badgeTexts: data.rpt02.map((r) =>
          r.avg_score !== null ? `امتیاز: ${QalamdanApp.toPersianDigits(r.avg_score)}` : "بدون امتیاز"
        ),
        ariaLabel: "نمودار ستونی عملکرد داوران"
      }
    );

    document.getElementById("rpt02-tbody").innerHTML = data.rpt02
      .map(
        (row) => `
        <tr>
          <td class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(row.full_name)}</td>
          <td class="small text-secondary">${QalamdanApp.escapeHtml(row.expertise)}</td>
          <td>${QalamdanApp.toPersianDigits(row.total_assignments)}</td>
          <td>${QalamdanApp.toPersianDigits(row.completed_reviews)}</td>
          <td class="fw-bold">${row.avg_score !== null ? QalamdanApp.toPersianDigits(row.avg_score) : "—"}</td>
        </tr>
      `
      )
      .join("");

    // Categories Distribution: Grouped Bar Chart + Table
    renderGroupedBarChart(
      document.getElementById("rpt-chart-categories"),
      document.getElementById("rpt-legend-categories"),
      {
        labels: data.rpt03.map((r) => r.title),
        series: [
          { name: "کل مقالات", color: "#3b82f6", values: data.rpt03.map((r) => r.total) },
          { name: "پذیرفته‌شده", color: "#10b981", values: data.rpt03.map((r) => r.accepted) },
          { name: "ردشده", color: "#ef4444", values: data.rpt03.map((r) => r.rejected) }
        ],
        badgeTexts: data.rpt03.map((r) => `پذیرش: ${QalamdanApp.toPersianDigits(r.acceptance_rate)}٪`),
        ariaLabel: "نمودار ستونی توزیع مقالات در دسته‌بندی‌ها"
      }
    );

    document.getElementById("rpt03-tbody").innerHTML = data.rpt03
      .map(
        (row) => `
        <tr>
          <td class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(row.title)}</td>
          <td>${QalamdanApp.toPersianDigits(row.total)}</td>
          <td><span class="badge text-bg-success">${QalamdanApp.toPersianDigits(row.accepted)}</span></td>
          <td><span class="badge text-bg-danger">${QalamdanApp.toPersianDigits(row.rejected)}</span></td>
          <td style="min-width: 140px;">
            <div class="d-flex align-items-center gap-2">
              <span class="small fw-bold" style="min-width: 44px;">${QalamdanApp.toPersianDigits(row.acceptance_rate)}٪</span>
              <div class="q-bar-track flex-grow-1">
                <div class="q-bar-fill" style="width: ${row.acceptance_rate}%;"></div>
              </div>
            </div>
          </td>
        </tr>
      `
      )
      .join("");
  }
});
