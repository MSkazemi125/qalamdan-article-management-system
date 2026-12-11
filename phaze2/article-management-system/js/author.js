/**
 * Qalamdan (قلمدان) - Author Dashboard Logic (FR-04, FR-05, FR-06, FR-07, BR-05, BR-06, BR-12)
 */

QalamdanApp.bootPage(function () {
  // Phase 1 Access Matrix: Author (and Reviewer acting as Author) can manage their own articles
  const currentUser = QalamdanAuth.requireRole(["AUTHOR", "REVIEWER"], "../");
  if (!currentUser) return;

  const PAGE_SIZE = 10;
  let currentPage = 1;

  const kpiRow = document.getElementById("author-kpi-row");
  const tbody = document.getElementById("author-articles-tbody");
  const statusFilter = document.getElementById("author-status-filter");
  const paginationEl = document.getElementById("author-pagination");

  const articleModal = new bootstrap.Modal(document.getElementById("articleFormModal"));
  const detailModal = new bootstrap.Modal(document.getElementById("authorDetailModal"));
  const revisionModal = new bootstrap.Modal(document.getElementById("revisionModal"));

  const formAlert = document.getElementById("article-form-alert");
  const revAlert = document.getElementById("revision-alert");

  function populateCategoryOptions(selectedId = "") {
    const select = document.getElementById("art-category");
    const activeCats = QalamdanData.getCategories(true);
    select.innerHTML = `<option value="">انتخاب دسته‌بندی...</option>`;
    activeCats.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.title;
      if (Number(selectedId) === Number(cat.id)) opt.selected = true;
      select.appendChild(opt);
    });
  }

  function renderKpis(myArticles) {
    const counts = {
      total: myArticles.length,
      draft: myArticles.filter((a) => a.status === "DRAFT").length,
      inProgress: myArticles.filter((a) => ["PENDING_ASSIGNMENT", "UNDER_REVIEW"].includes(a.status)).length,
      revision: myArticles.filter((a) => a.status === "REVISION_REQUIRED").length,
      accepted: myArticles.filter((a) => a.status === "ACCEPTED").length
    };

    kpiRow.innerHTML = `
      <div class="col-6 col-lg">
        <div class="q-kpi-card kpi-navy">
          <div class="q-kpi-label">کل مقالات من</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(counts.total)}</div>
        </div>
      </div>
      <div class="col-6 col-lg">
        <div class="q-kpi-card">
          <div class="q-kpi-label">پیش‌نویس</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(counts.draft)}</div>
        </div>
      </div>
      <div class="col-6 col-lg">
        <div class="q-kpi-card kpi-gold">
          <div class="q-kpi-label">در فرآیند داوری</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(counts.inProgress)}</div>
        </div>
      </div>
      <div class="col-6 col-lg">
        <div class="q-kpi-card kpi-danger">
          <div class="q-kpi-label">نیازمند اصلاح</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(counts.revision)}</div>
        </div>
      </div>
      <div class="col-12 col-lg">
        <div class="q-kpi-card kpi-success">
          <div class="q-kpi-label">پذیرفته‌شده</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(counts.accepted)}</div>
        </div>
      </div>
    `;
  }

  function renderTable() {
    const allMine = QalamdanData.getArticlesByAuthor(currentUser.id);
    renderKpis(allMine);

    const filterVal = statusFilter.value;
    let filtered = filterVal ? allMine.filter((a) => a.status === filterVal) : allMine;

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = 1;
    const start = (currentPage - 1) * PAGE_SIZE;
    const items = filtered.slice(start, start + PAGE_SIZE);

    if (items.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-muted">
            مقاله‌ای در این وضعیت ثبت نشده است. برای شروع دکمه «ثبت مقاله جدید» را بزنید.
          </td>
        </tr>
      `;
      paginationEl.innerHTML = "";
      return;
    }

    tbody.innerHTML = items
      .map((art) => {
        const cat = QalamdanData.getCategoryById(art.category_id);
        const isDraft = art.status === "DRAFT";
        const needsRevision = art.status === "REVISION_REQUIRED";

        return `
          <tr>
            <td class="fw-bold text-muted">#${QalamdanApp.toPersianDigits(art.id)}</td>
            <td style="min-width: 220px;">
              <div class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</div>
              <small class="text-muted">${QalamdanApp.escapeHtml(art.keywords)}</small>
            </td>
            <td>${QalamdanApp.escapeHtml(cat ? cat.title : "—")}</td>
            <td>${QalamdanApp.renderStatusBadge(art.status)}</td>
            <td class="small text-muted">${QalamdanApp.formatDate(art.submitted_at || art.created_at)}</td>
            <td>
              <div class="d-flex flex-wrap gap-1 q-action-group">
                <button type="button" class="btn btn-sm btn-outline-primary" data-detail-id="${art.id}">جزئیات و بازخورد</button>
                ${isDraft ? `
                  <button type="button" class="btn btn-sm btn-outline-secondary" data-edit-id="${art.id}">ویرایش</button>
                  <button type="button" class="btn btn-sm btn-q-teal" data-submit-id="${art.id}">ارسال نهایی</button>
                ` : ""}
                ${needsRevision ? `
                  <button type="button" class="btn btn-sm btn-warning text-dark fw-bold" data-revise-id="${art.id}">ارسال اصلاحیه</button>
                ` : ""}
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    // Wire buttons
    tbody.querySelectorAll("[data-detail-id]").forEach((btn) =>
      btn.addEventListener("click", () => openDetails(btn.dataset.detailId))
    );
    tbody.querySelectorAll("[data-edit-id]").forEach((btn) =>
      btn.addEventListener("click", () => openEditModal(btn.dataset.editId))
    );
    tbody.querySelectorAll("[data-submit-id]").forEach((btn) =>
      btn.addEventListener("click", () => handleSubmitDraft(btn.dataset.submitId))
    );
    tbody.querySelectorAll("[data-revise-id]").forEach((btn) =>
      btn.addEventListener("click", () => openRevisionModal(btn.dataset.reviseId))
    );

    QalamdanApp.renderPagination(paginationEl, currentPage, totalPages, (next) => {
      currentPage = next;
      renderTable();
    });
  }

  function openNewModal() {
    document.getElementById("article-modal-title").textContent = "ثبت مقاله جدید";
    document.getElementById("art-id").value = "";
    document.getElementById("article-form").reset();
    formAlert.className = "alert d-none";
    populateCategoryOptions();
    document.getElementById("btn-save-draft").textContent = "ذخیره به‌عنوان پیش‌نویس";
    document.getElementById("btn-submit-final").classList.remove("d-none");
    articleModal.show();
  }

  function openEditModal(articleId) {
    const art = QalamdanData.getArticleById(articleId);
    if (!art || Number(art.author_id) !== Number(currentUser.id) || art.status !== "DRAFT") {
      QalamdanApp.showToast("فقط پیش‌نویس‌های خودتان قابل ویرایش هستند.", "danger");
      return;
    }
    document.getElementById("article-modal-title").textContent = `ویرایش پیش‌نویس #${QalamdanApp.toPersianDigits(art.id)}`;
    document.getElementById("art-id").value = art.id;
    document.getElementById("art-title").value = art.title;
    document.getElementById("art-keywords").value = art.keywords;
    document.getElementById("art-link").value = art.external_link;
    document.getElementById("art-abstract").value = art.abstract;
    formAlert.className = "alert d-none";
    populateCategoryOptions(art.category_id);
    document.getElementById("btn-save-draft").textContent = "ذخیره تغییرات پیش‌نویس";
    document.getElementById("btn-submit-final").classList.add("d-none");
    articleModal.show();
  }

  function executeSaveArticle(id, payload, submitNow) {
    const res = id
      ? QalamdanData.updateArticle(id, currentUser.id, payload)
      : QalamdanData.createArticle(currentUser.id, payload);

    if (!res.ok) {
      formAlert.className = "alert alert-danger";
      formAlert.textContent = res.message;
      return;
    }

    articleModal.hide();
    QalamdanApp.showToast(
      id
        ? "پیش‌نویس مقاله با موفقیت ویرایش شد."
        : submitNow
          ? "مقاله با موفقیت ثبت و برای تخصیص داور ارسال شد."
          : "مقاله به‌صورت پیش‌نویس ذخیره شد.",
      "success"
    );
    renderTable();
  }

  function handleSaveArticle(submitNow) {
    const id = document.getElementById("art-id").value;
    const payload = {
      title: document.getElementById("art-title").value,
      category_id: document.getElementById("art-category").value,
      keywords: document.getElementById("art-keywords").value,
      external_link: document.getElementById("art-link").value,
      abstract: document.getElementById("art-abstract").value,
      submit_now: submitNow
    };

    if (!payload.title.trim() || !payload.abstract.trim() || !payload.keywords.trim() || !payload.category_id || !payload.external_link.trim()) {
      formAlert.className = "alert alert-danger";
      formAlert.textContent = "لطفاً تمام فیلدهای مقاله (عنوان، چکیده، کلیدواژه‌ها، دسته‌بندی و لینک منبع) را تکمیل کنید.";
      return;
    }

    if (submitNow) {
      QalamdanApp.confirmAction({
        title: "تأیید ارسال نهایی مقاله",
        message: `آیا از ارسال نهایی مقاله «${payload.title.trim()}» برای بررسی و تخصیص داور اطمینان دارید؟ پس از ارسال نهایی، امکان ویرایش مقاله وجود نخواهد داشت.`,
        confirmText: "بله، ارسال نهایی شود",
        confirmClass: "btn-q-teal",
        onConfirm: () => executeSaveArticle(id, payload, true)
      });
      return;
    }

    executeSaveArticle(id, payload, false);
  }

  function handleSubmitDraft(articleId) {
    const art = QalamdanData.getArticleById(articleId);
    if (!art) return;
    QalamdanApp.confirmAction({
      title: "تأیید ارسال نهایی مقاله",
      message: `آیا از ارسال نهایی مقاله «${art.title}» برای داوری اطمینان دارید؟ پس از ارسال نهایی، امکان ویرایش آن وجود نخواهد داشت.`,
      confirmText: "بله، ارسال نهایی شود",
      confirmClass: "btn-q-teal",
      onConfirm: () => {
        const res = QalamdanData.submitDraftArticle(articleId, currentUser.id);
        if (!res.ok) {
          QalamdanApp.showToast(res.message, "danger");
          return;
        }
        QalamdanApp.showToast("مقاله با موفقیت ارسال نهایی شد و در صف تخصیص داور قرار گرفت.", "success");
        renderTable();
      }
    });
  }


  function openDetails(articleId) {
    const art = QalamdanData.getArticleById(articleId);
    if (!art || Number(art.author_id) !== Number(currentUser.id)) return;
    const cat = QalamdanData.getCategoryById(art.category_id);

    // BR-12: Anonymous reviews (reviewer identity strictly stripped)
    const anonReviews = QalamdanData.getAnonymousReviewsForAuthor(art.id);

    const historyHtml = (art.status_history || [])
      .map(
        (h) => `
        <li>
          <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
            ${QalamdanApp.renderStatusBadge(h.status)}
            <small class="text-muted">${QalamdanApp.formatDateTime(h.timestamp)}</small>
          </div>
          <div class="small text-secondary">${QalamdanApp.escapeHtml(h.note)}</div>
        </li>
      `
      )
      .join("");

    const reviewsHtml =
      anonReviews.length === 0
        ? `<div class="alert alert-light border small mb-0">هنوز بازخورد داوری برای این مقاله ثبت نشده است.</div>`
        : anonReviews
            .map(
              (rev) => `
              <div class="p-3 rounded border mb-3" style="background-color: var(--q-cream);">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <strong style="color: var(--q-navy);">${QalamdanApp.escapeHtml(rev.anonymous_label)} (ناشناس)</strong>
                  <div class="d-flex gap-2 align-items-center">
                    <span class="badge text-bg-primary">امتیاز: ${QalamdanApp.toPersianDigits(rev.score)} از ۱۰</span>
                    <span class="badge text-bg-secondary">${QalamdanApp.escapeHtml(QalamdanApp.getRecommendationLabel(rev.recommendation))}</span>
                  </div>
                </div>
                <div class="small mb-1"><strong>نقاط قوت:</strong> ${QalamdanApp.escapeHtml(rev.strengths)}</div>
                <div class="small mb-1"><strong>نقاط ضعف:</strong> ${QalamdanApp.escapeHtml(rev.weaknesses)}</div>
                <div class="small mb-0"><strong>نظر برای نویسنده:</strong> ${QalamdanApp.escapeHtml(rev.comments_to_author)}</div>
              </div>
            `
            )
            .join("");

    document.getElementById("author-detail-body").innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h6 class="fw-bold mb-0" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</h6>
        ${QalamdanApp.renderStatusBadge(art.status)}
      </div>
      <div class="small text-muted mb-2">
        دسته‌بندی: <strong>${QalamdanApp.escapeHtml(cat ? cat.title : "—")}</strong> |
        کلیدواژه‌ها: ${QalamdanApp.escapeHtml(art.keywords)}
      </div>
      <p class="small text-secondary mb-2">${QalamdanApp.escapeHtml(art.abstract)}</p>
      <div class="small mb-3">
        لینک منبع: <a href="${QalamdanApp.escapeHtml(art.external_link)}" target="_blank" rel="noopener noreferrer" class="ltr-text">${QalamdanApp.escapeHtml(art.external_link)}</a>
      </div>
      ${art.response_letter ? `
        <div class="alert alert-info small">
          <strong>نامه پاسخ ارسال‌شده شما به داوران:</strong><br>
          ${QalamdanApp.escapeHtml(art.response_letter)}
        </div>
      ` : ""}
      <hr>
      <h6 class="fw-bold mb-3" style="color: var(--q-navy);">بازخورد ناشناس داوران</h6>
      ${reviewsHtml}
      <hr>
      <h6 class="fw-bold mb-3" style="color: var(--q-navy);">تاریخچه وضعیت مقاله</h6>
      <ul class="q-timeline">${historyHtml}</ul>
    `;
    detailModal.show();
  }

  function openRevisionModal(articleId) {
    const art = QalamdanData.getArticleById(articleId);
    if (!art || art.status !== "REVISION_REQUIRED") return;
    revAlert.className = "alert d-none";
    document.getElementById("rev-article-id").value = art.id;
    document.getElementById("rev-title-readonly").value = art.title;
    document.getElementById("rev-link").value = art.external_link || "";
    document.getElementById("rev-abstract").value = art.abstract || "";
    document.getElementById("rev-response").value = art.response_letter || "";
    revisionModal.show();
  }

  document.getElementById("btn-open-new-article").addEventListener("click", openNewModal);
  document.getElementById("btn-save-draft").addEventListener("click", () => handleSaveArticle(false));
  document.getElementById("btn-submit-final").addEventListener("click", () => handleSaveArticle(true));
  document.getElementById("btn-confirm-revision").addEventListener("click", () => {
    const id = document.getElementById("rev-article-id").value;
    const payload = {
      external_link: document.getElementById("rev-link").value,
      abstract: document.getElementById("rev-abstract").value,
      response_letter: document.getElementById("rev-response").value
    };
    if (!payload.external_link.trim() || !payload.abstract.trim() || !payload.response_letter.trim()) {
      revAlert.className = "alert alert-danger";
      revAlert.textContent = "لطفاً چکیده اصلاح‌شده، لینک نسخه جدید و نامه پاسخ به داوران را تکمیل کنید.";
      return;
    }

    QalamdanApp.confirmAction({
      title: "تأیید ارسال نسخه اصلاح‌شده",
      message: "آیا از ارسال نسخه اصلاح‌شده و نامه پاسخ به داوران اطمینان دارید؟",
      confirmText: "بله، ارسال شود",
      confirmClass: "btn-q-primary",
      onConfirm: () => {
        const res = QalamdanData.reviseArticle(id, currentUser.id, payload);
        if (!res.ok) {
          revAlert.className = "alert alert-danger";
          revAlert.textContent = res.message;
          return;
        }
        revisionModal.hide();
        QalamdanApp.showToast("نسخه اصلاح‌شده و نامه پاسخ ثبت شد و مقاله به وضعیت «در حال داوری» بازگشت.", "success");
        renderTable();
      }
    });
  });

  statusFilter.addEventListener("change", () => {
    currentPage = 1;
    renderTable();
  });

  renderTable();
});
