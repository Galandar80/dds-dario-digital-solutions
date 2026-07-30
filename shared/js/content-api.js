(function () {
  const config = () => window.DDS_CONTENT_BACKEND || {};
  const sessionKey = "dds_admin_session";
  const headers = (token, extra = {}) => ({
    apikey: config().publishableKey || "",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  });
  const endpoint = path => `${String(config().url || "").replace(/\/$/, "")}${path}`;
  const request = async (path, options = {}) => {
    const response = await fetch(endpoint(path), options);
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.message || body?.error_description || body?.error || `Errore ${response.status}`);
    return body;
  };
  const getSession = () => {
    try { return JSON.parse(localStorage.getItem(sessionKey) || "null"); } catch { return null; }
  };
  const saveSession = session => {
    if (session) localStorage.setItem(sessionKey, JSON.stringify(session));
    else localStorage.removeItem(sessionKey);
  };
  const decodeJwtPayload = token => {
    try {
      const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(encoded))));
    } catch {
      return {};
    }
  };
  const refreshSession = async () => {
    const current = getSession();
    if (!current?.refresh_token) return null;
    try {
      const next = await request("/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: headers("", { "Content-Type": "application/json" }),
        body: JSON.stringify({ refresh_token: current.refresh_token })
      });
      saveSession(next);
      return next;
    } catch {
      saveSession(null);
      return null;
    }
  };
  const activeSession = async () => {
    const current = getSession();
    if (current?.access_token && (!current.expires_at || current.expires_at * 1000 > Date.now() + 60000)) return current;
    return refreshSession();
  };
  const slug = () => config().slug || window.DDS_BUSINESS?.contentSlug || "";

  window.DDSContent = {
    isConfigured: () => Boolean(config().url && config().publishableKey && slug()),
    consumeAuthCallback() {
      const params = new URLSearchParams(location.hash.replace(/^#/, ""));
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      if (!accessToken || !refreshToken) return null;
      const claims = decodeJwtPayload(accessToken);
      const session = {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: Number(params.get("expires_in") || 3600),
        expires_at: Math.floor(Date.now() / 1000) + Number(params.get("expires_in") || 3600),
        token_type: params.get("token_type") || "bearer",
        user: {
          id: claims.sub,
          email: claims.email,
          app_metadata: claims.app_metadata || {},
          user_metadata: claims.user_metadata || {}
        }
      };
      saveSession(session);
      history.replaceState(null, document.title, `${location.pathname}${location.search}`);
      return { session, type: params.get("type") || "" };
    },
    async loadPublic() {
      if (!this.isConfigured()) return null;
      const rows = await request(`/rest/v1/business_content?slug=eq.${encodeURIComponent(slug())}&select=*`, {
        headers: headers("", { Accept: "application/json" })
      });
      return rows?.[0] || null;
    },
    async signIn(email, password) {
      const session = await request("/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: headers("", { "Content-Type": "application/json" }),
        body: JSON.stringify({ email, password })
      });
      saveSession(session);
      return session;
    },
    async updatePassword(password) {
      const session = await activeSession();
      if (!session?.access_token) throw new Error("Sessione di invito scaduta");
      const user = await request("/auth/v1/user", {
        method: "PUT",
        headers: headers(session.access_token, { "Content-Type": "application/json" }),
        body: JSON.stringify({ password })
      });
      const next = { ...session, user };
      saveSession(next);
      return next;
    },
    signOut() { saveSession(null); },
    getSession,
    refreshSession,
    isAdmin: session => session?.user?.app_metadata?.role === "dds_admin",
    async loadAdmin() {
      const session = await activeSession();
      if (!session?.access_token) return null;
      const rows = await request(`/rest/v1/business_content?slug=eq.${encodeURIComponent(slug())}&select=*`, {
        headers: headers(session.access_token, { Accept: "application/json" })
      });
      return rows?.[0] || null;
    },
    async saveContent(payload) {
      const session = await activeSession();
      if (!session?.access_token) throw new Error("Sessione scaduta");
      const existing = await this.loadAdmin();
      const path = existing
        ? `/rest/v1/business_content?slug=eq.${encodeURIComponent(slug())}`
        : "/rest/v1/business_content";
      const body = { ...payload, slug: slug(), updated_at: new Date().toISOString(), updated_by: session.user?.id || null };
      return request(path, {
        method: existing ? "PATCH" : "POST",
        headers: headers(session.access_token, { "Content-Type": "application/json", Prefer: "return=representation" }),
        body: JSON.stringify(body)
      });
    },
    async uploadDailyMenu(file) {
      const session = await activeSession();
      if (!session?.access_token) throw new Error("Sessione scaduta");
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Formato consentito: JPEG, PNG o WebP");
      if (file.size > 5 * 1024 * 1024) throw new Error("L’immagine non può superare 5 MB");
      const extension = file.type.split("/")[1].replace("jpeg", "jpg");
      const objectPath = `${slug()}/menu-del-giorno-${Date.now()}.${extension}`;
      await request(`/storage/v1/object/dds-public-assets/${objectPath}`, {
        method: "POST",
        headers: headers(session.access_token, { "Content-Type": file.type, "x-upsert": "false" }),
        body: file
      });
      return endpoint(`/storage/v1/object/public/dds-public-assets/${objectPath}`);
    }
  };
})();
