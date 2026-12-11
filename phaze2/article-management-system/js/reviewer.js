/**
 * Qalamdan (قلمدان) - Reviewer Dashboard Logic (FR-11, FR-12, BR-10)
 */

QalamdanApp.bootPage(function () {
  const currentUser = QalamdanAuth.requireRole(["REVIEWER"], "../");
  if (!currentUser) return;

  let activeFilter = "all";

  const kpiRow = document.getElementById("reviewer-kpi-row");
  const tbody = document.getElementById("reviewer-tbody");
  const reviewModal = new bootstrap.Modal(document.getElementById("reviewFormModal"));
  const formAlert = document.getElementById("review-form-alert");
  const reviewForm = document.getElementById("review-form");
  const readonlyBox = document.getElementById("review-readonly-box");
  const submitBtn = document.getElementById("btn-submit-review");

  function renderDashboard() {
    const assigns = QalamdanData.getAssignmentsByReviewer(currentUser.id);
    const enriched = assigns
      .map((a) => ({
        assignment: a,
        article: QalamdanData.getArticleById(a.article_id),
        review: QalamdanData.getReviewByAssignment(a.id)
      }))
      .filter((row) => row.article !== null);

    const pendingCount = enriched.filter((r) => !r.assignment.is_completed).length;
    const completedRows = enriched.filter((r) => r.assignment.is_completed && r.review);
    const avgScore = completedRows.length
      ? (completedRows.reduce((s, r) => s + Number(r.review.score), 0) / completedRows.length).toFixed(1)
      : "—";

    kpiRow.innerHTML = `
      <div class="col-6 col-lg-3">
        <div class="q-kpi-card kpi-navy">
          <div class="q-kpi-label">کل مقالات تخصیص‌یافته</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(enriched.length)}</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="q-kpi-card kpi-gold">
          <div class="q-kpi-label">در انتظار داوری</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(pendingCount)}</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="q-kpi-card kpi-success">
          <div class="q-kpi-label">داوری‌های تکمیل‌شده</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(completedRows.length)}</div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="q-kpi-card">
          <div class="q-kpi-label">میانگین امتیازات من</div>
          <div class="q-kpi-value">${QalamdanApp.toPersianDigits(avgScore)}</div>
        </div>
      </div>
    `;

    let filtered = enriched;
    if (activeFilter === "pending") filtered = enriched.filter((r) => !r.assignment.is_completed);
    if (activeFilter === "completed") filtered = enriched.filter((r) => r.assignment.is_completed);

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-4 text-muted">
            مقاله‌ای در این بخش برای شما وجود ندارد.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map((row) => {
        const cat = QalamdanData.getCategoryById(row.article.category_id);
        const done = row.assignment.is_completed;
        return `
          <tr>
            <td class="fw-bold text-muted">#${QalamdanApp.toPersianDigits(row.article.id)}</td>
            <td style="min-width: 240px;">
              <div class="fw-bold" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(row.article.title)}</div>
              <small class="text-muted">نویسنده: محرمانه (ناشناس)</small>
            </td>
            <td>${QalamdanApp.escapeHtml(cat ? cat.title : "—")}</td>
            <td class="small text-muted">${QalamdanApp.formatDate(row.assignment.assigned_at)}</td>
            <td>
              ${done
                ? `<span class="q-badge badge-ACCEPTED">ثبت‌شده (امتیاز ${QalamdanApp.toPersianDigits(row.review ? row.review.score : "—")})</span>`
                : `<span class="q-badge badge-PENDING_ASSIGNMENT">در انتظار داوری</span>`
              }
            </td>
            <td>
              ${done
                ? `<button type="button" class="btn btn-sm btn-outline-secondary" data-open-assign="${row.assignment.id}">مشاهده داوری ثبت‌شده</button>`
                : `<button type="button" class="btn btn-sm btn-q-teal" data-open-assign="${row.assignment.id}">ثبت فرم داوری</button>`
              }
            </td>
          </tr>
        `;
      })
      .join("");

    tbody.querySelectorAll("[data-open-assign]").forEach((btn) =>
      btn.addEventListener("click", () => openReviewModal(btn.dataset.openAssign))
    );
  }

  function openReviewModal(assignmentId) {
    const assigns = QalamdanData.getAssignmentsByReviewer(currentUser.id);
    const assign = assigns.find((a) => Number(a.id) === Number(assignmentId));
    if (!assign) return;

    const art = QalamdanData.getArticleById(assign.article_id);
    const cat = QalamdanData.getCategoryById(art.category_id);
    const existingReview = QalamdanData.getReviewByAssignment(assign.id);

    // Explicitly hide author identity inside review modal
    document.getElementById("review-article-summary").innerHTML = `
      <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
        <h6 class="fw-bold mb-0" style="color: var(--q-navy);">${QalamdanApp.escapeHtml(art.title)}</h6>
        <span class="badge" style="background-color: var(--q-teal-soft); color: var(--q-teal-dark);">
          ${QalamdanApp.escapeHtml(cat ? cat.title : "—")}
        </span>
      </div>
      <div class="small text-muted mb-2">
        <strong>نویسنده:</strong> اطلاعات هویتی نویسنده در فرم داوری مخفی است |
        <strong>کلیدواژه‌ها:</strong> ${QalamdanApp.escapeHtml(art.keywords)}
      </div>
      <p class="small text-secondary mb-2" style="text-align: justify;">${QalamdanApp.escapeHtml(art.abstract)}</p>
      <div class="small">
        <strong>لینک متن مقاله:</strong>
        <a href="${QalamdanApp.escapeHtml(art.external_link)}" target="_blank" rel="noopener noreferrer" class="ltr-text">${QalamdanApp.escapeHtml(art.external_link)}</a>
      </div>
      ${art.response_letter ? `
        <div class="alert alert-info small mt-3 mb-0">
          <strong>نامه پاسخ نویسنده به اصلاحات قبلی:</strong><br>
          ${QalamdanApp.escapeHtml(art.response_letter)}
        </div>
      ` : ""}
    `;

    formAlert.className = "alert d-none";

    if (assign.is_completed && existingReview) {
      document.getElementById("review-modal-title").textContent = "مشاهده داوری ثبت‌شده (قفل‌شده)";
      reviewForm.classList.add("d-none");
      submitBtn.classList.add("d-none");
      readonlyBox.classList.remove("d-none");
      readonlyBox.innerHTML = `
        <div class="alert alert-success small">
          این داوری در تاریخ <strong>${QalamdanApp.formatDateTime(existingReview.submitted_at)}</strong> ثبت شده و قابل ویرایش یا ثبت مجدد نیست.
        </div>
        <div class="row g-3 mb-3">
          <div class="col-sm-6">
            <div class="p-3 rounded border bg-light">
              <div class="small text-muted">امتیاز ثبت‌شده</div>
              <div class="fs-4 fw-bold text-primary">${QalamdanApp.toPersianDigits(existingReview.score)} از ۱۰</div>
            </div>
          </div>
          <div class="col-sm-6">
            <div class="p-3 rounded border bg-light">
              <div class="small text-muted">پیشنهاد نهایی</div>
              <div class="fs-6 fw-bold mt-1">${QalamdanApp.escapeHtml(QalamdanApp.getRecommendationLabel(existingReview.recommendation))}</div>
            </div>
          </div>
        </div>
        <div class="mb-2"><strong>نقاط قوت:</strong><p class="small text-secondary mb-2">${QalamdanApp.escapeHtml(existingReview.strengths)}</p></div>
        <div class="mb-2"><strong>نقاط ضعف:</strong><p class="small text-secondary mb-2">${QalamdanApp.escapeHtml(existingReview.weaknesses)}</p></div>
        <div class="mb-0"><strong>توضیحات برای نویسنده:</strong><p class="small text-secondary mb-0">${QalamdanApp.escapeHtml(existingReview.comments_to_author)}</p></div>
      `;
    } else {
      document.getElementById("review-modal-title").textContent = "ثبت فرم داوری تخصصی";
      reviewForm.reset();
      document.getElementById("rev-assignment-id").value = assign.id;
      reviewForm.classList.remove("d-none");
      submitBtn.classList.remove("d-none");
      readonlyBox.classList.add("d-none");
    }

    reviewModal.show();
  }

  submitBtn.addEventListener("click", () => {
    const assignId = document.getElementById("rev-assignment-id").value;
    const payload = {
      score: document.getElementById("rev-score").value,
      recommendation: document.getElementById("rev-recommendation").value,
      strengths: document.getElementById("rev-strengths").value,
      weaknesses: document.getElementById("rev-weaknesses").value,
      comments_to_author: document.getElementById("rev-comments").value
    };

    const numericScore = Number(payload.score);
    if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 10) {
      formAlert.className = "alert alert-danger";
      formAlert.textContent = "امتیاز داوری باید یک عدد صحیح بین ۱ تا ۱۰ باشد.";
      return;
    }
    if (!payload.strengths.trim() || !payload.weaknesses.trim() || !payload.comments_to_author.trim() || !payload.recommendation) {
      formAlert.className = "alert alert-danger";
      formAlert.textContent = "لطفاً نقاط قوت، نقاط ضعف، نظر برای نویسنده و پیشنهاد نهایی را تکمیل کنید.";
      return;
    }

    const recLabel = QalamdanApp.getRecommendationLabel(payload.recommendation);
    QalamdanApp.confirmAction({
      title: "تأیید ثبت نهایی داوری",
      message: `آیا از ثبت نهایی نظر داوری خود با امتیاز «${QalamdanApp.toPersianDigits(numericScore)} از ۱۰» و پیشنهاد «${recLabel}» اطمینان دارید؟ پس از ثبت، امکان ویرایش وجود نخواهد داشت.`,
      confirmText: "بله، داوری ثبت و قفل شود",
      confirmClass: "btn-q-primary",
      onConfirm: () => {
        const res = QalamdanData.submitReview(assignId, currentUser.id, payload);
        if (!res.ok) {
          formAlert.className = "alert alert-danger";
          formAlert.textContent = res.message;
          return;
        }
        reviewModal.hide();
        QalamdanApp.showToast("داوری شما با موفقیت ثبت و قفل شد.", "success");
        renderDashboard();
      }
    });
  });

  document.querySelectorAll("#reviewer-filter-group button").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#reviewer-filter-group button").forEach((b) => {
        b.classList.remove("btn-q-primary", "active");
        b.classList.add("btn-outline-secondary");
      });
      btn.classList.remove("btn-outline-secondary");
      btn.classList.add("btn-q-primary", "active");
      activeFilter = btn.dataset.filter;
      renderDashboard();
    });
  });

  renderDashboard();
});
