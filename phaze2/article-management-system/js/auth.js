/**
 * Qalamdan (قلمدان) - Authentication & Role Access Control (Frontend Simulation)
 * Uses localStorage + window.name mirror so session persists seamlessly across
 * subdirectories even when opened directly via file:// in Firefox, Safari, Chrome, and Edge.
 */

const QalamdanAuth = (function () {
  const SESSION_KEY = "qalamdan_session_v5";

  const ROLE_LABELS = {
    GUEST: "مهمان",
    AUTHOR: "نویسنده",
    REVIEWER: "داور",
    ADMIN: "مدیر سامانه"
  };

  function getSession() {
    let lsSession = null;
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) lsSession = JSON.parse(raw);
    } catch (err) {}

    const tabSession =
      typeof QalamdanData !== "undefined" && QalamdanData.readTabState
        ? QalamdanData.readTabState().session
        : null;

    if (tabSession && tabSession.userId) {
      if (!lsSession || (tabSession.updatedAt || 0) >= (lsSession.updatedAt || 0)) {
        try {
          localStorage.setItem(SESSION_KEY, JSON.stringify(tabSession));
        } catch (err) {}
        return tabSession;
      }
    }
    return lsSession;
  }

  function saveSession(sessionObj) {
    try {
      if (sessionObj) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch (err) {}

    if (typeof QalamdanData !== "undefined" && QalamdanData.writeTabState) {
      QalamdanData.writeTabState({ session: sessionObj || null });
    }
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session || !session.userId) return null;
    const user = QalamdanData.getUserById(session.userId);
    if (!user || !user.is_active || QalamdanData.isEmailBanned(user.email)) {
      logout(false);
      return null;
    }
    return user;
  }

  function login(email, password) {
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanPass = (password || "").trim();

    if (!cleanEmail || !cleanPass) {
      return { ok: false, message: "لطفاً ایمیل و رمز عبور را وارد کنید." };
    }

    if (QalamdanData.isEmailBanned(cleanEmail)) {
      return { ok: false, message: "این ایمیل توسط مدیر سامانه حذف و مسدود (بن) شده است و امکان ورود به سامانه را ندارد." };
    }

    const user = QalamdanData.getUserByEmail(cleanEmail);
    if (!user || user.password !== cleanPass) {
      return { ok: false, message: "ایمیل یا رمز عبور نادرست است." };
    }

    if (!user.is_active) {
      return { ok: false, message: "حساب کاربری شما غیرفعال شده است و امکان ورود وجود ندارد." };
    }

    const mockToken = btoa(unescape(encodeURIComponent(JSON.stringify({
      sub: user.id,
      role: user.role,
      iat: Date.now()
    }))));

    saveSession({
      userId: user.id,
      role: user.role,
      accessToken: "mock.jwt." + mockToken,
      loggedInAt: new Date().toISOString(),
      updatedAt: Date.now()
    });

    return { ok: true, user };
  }

  function register(payload) {
    const result = QalamdanData.registerUser(payload);
    if (!result.ok) return result;

    const loginRes = login(result.user.email, result.user.password);
    return loginRes.ok ? { ok: true, user: result.user } : result;
  }

  function logout(redirectToHome = true, rootPrefix = "") {
    saveSession(null);
    if (redirectToHome) {
      window.location.href = rootPrefix + "index.html";
    }
  }

  function getHomeRouteForRole(role, rootPrefix = "") {
    switch (role) {
      case "ADMIN":
        return rootPrefix + "admin/review-management.html";
      case "REVIEWER":
        return rootPrefix + "reviewer/dashboard.html";
      case "AUTHOR":
        return rootPrefix + "author/dashboard.html";
      default:
        return rootPrefix + "index.html";
    }
  }

  function requireRole(allowedRoles, rootPrefix = "") {
    const user = getCurrentUser();
    if (!user) {
      try {
        sessionStorage.setItem("qalamdan_auth_notice", "برای دسترسی به این صفحه ابتدا وارد حساب کاربری خود شوید.");
      } catch (e) {}
      window.location.href = rootPrefix + "login.html";
      return null;
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      try {
        sessionStorage.setItem(
          "qalamdan_auth_notice",
          "دسترسی شما به صفحه درخواستی مجاز نیست. به بخش متناسب با نقش خود هدایت شدید."
        );
      } catch (e) {}
      window.location.href = getHomeRouteForRole(user.role, rootPrefix);
      return null;
    }

    return user;
  }

  function getRoleLabel(role) {
    return ROLE_LABELS[role] || "مهمان";
  }

  return {
    getSession,
    getCurrentUser,
    login,
    register,
    logout,
    getHomeRouteForRole,
    requireRole,
    getRoleLabel
  };
})();
