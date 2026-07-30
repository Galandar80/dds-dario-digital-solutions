(function () {
  const $ = selector => document.querySelector(selector);
  const state = { imageUrl: "", catalog: { type: "menu", title: "Menu e prezzi", note: "", categories: [] } };
  const setStatus = (selector, message, kind = "") => {
    const node = $(selector);
    node.textContent = message;
    node.className = `form-status ${kind}`.trim();
  };
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
  const blankCategory = () => ({ name: "Nuova categoria", items: [{ name: "", description: "", price: "" }] });
  const renderCatalog = () => {
    $("#catalog-editor").innerHTML = state.catalog.categories.map((category, categoryIndex) => `
      <article class="category-editor" data-category="${categoryIndex}">
        <div class="category-head"><label>Nome categoria<input class="category-name" value="${escapeHtml(category.name)}"></label><button class="remove remove-category" type="button">Rimuovi</button></div>
        <div class="dish-list">${(category.items || []).map((item, itemIndex) => `
          <div class="dish-row" data-item="${itemIndex}">
            <label>Pietanza<input class="dish-name" value="${escapeHtml(item.name)}"></label>
            <label>Descrizione<input class="dish-description" value="${escapeHtml(item.description || "")}"></label>
            <label>Prezzo<input class="dish-price" value="${escapeHtml(item.price || "")}" placeholder="€ 0,00"></label>
            <button class="remove remove-dish" type="button" aria-label="Rimuovi pietanza">×</button>
          </div>`).join("")}</div>
        <div class="category-footer"><button class="add-dish" type="button">+ Pietanza</button></div>
      </article>`).join("");
  };
  const readCatalog = () => ({
    ...state.catalog,
    categories: [...document.querySelectorAll(".category-editor")].map(category => ({
      name: category.querySelector(".category-name").value.trim(),
      items: [...category.querySelectorAll(".dish-row")].map(row => ({
        name: row.querySelector(".dish-name").value.trim(),
        description: row.querySelector(".dish-description").value.trim(),
        price: row.querySelector(".dish-price").value.trim()
      })).filter(item => item.name)
    })).filter(category => category.name)
  });
  const showEditor = async () => {
    if (!window.DDSContent.isAdmin(window.DDSContent.getSession())) throw new Error("Questo account non è autorizzato come amministratore DDS.");
    const remote = await window.DDSContent.loadAdmin();
    const local = window.DDS_BUSINESS || {};
    const content = remote || {};
    state.catalog = content.catalog || local.catalog || state.catalog;
    if (!state.catalog.categories?.length) state.catalog.categories = [blankCategory()];
    state.imageUrl = content.daily_menu_image_url || local.dailyMenu?.image || "";
    $("#daily-enabled").checked = content.daily_menu_enabled ?? local.dailyMenu?.enabled ?? false;
    $("#daily-title").value = content.daily_menu_title || local.dailyMenu?.title || "Menu del giorno";
    $("#daily-date-label").value = content.daily_menu_date_label || local.dailyMenu?.dateLabel || "";
    $("#daily-valid-until").value = content.daily_menu_valid_until || local.dailyMenu?.validUntil || "";
    $("#daily-alt").value = content.daily_menu_alt || local.dailyMenu?.alt || "";
    $("#daily-note").value = content.daily_menu_note || local.dailyMenu?.note || "";
    $("#daily-preview").src = state.imageUrl || "";
    $("#catalog-heading").textContent = local.preset === "food" ? "Menu ordinario" : "Servizi e prezzi";
    renderCatalog();
    $("#login-panel").hidden = true;
    $("#editor").hidden = false;
    $("#logout").hidden = false;
  };
  const initialize = async () => {
    $("#admin-title").textContent = `Gestione · ${window.DDS_BUSINESS?.shortName || "Attività"}`;
    if (!window.DDSContent?.isConfigured()) {
      $("#setup-panel").hidden = false;
      return;
    }
    const callback = window.DDSContent.consumeAuthCallback();
    if (callback && ["invite", "recovery", "signup"].includes(callback.type)) {
      if (!window.DDSContent.isAdmin(callback.session)) {
        window.DDSContent.signOut();
        $("#login-panel").hidden = false;
        setStatus("#login-status", "Questo account non è autorizzato come amministratore DDS.", "error");
        return;
      }
      $("#password-panel").hidden = false;
      return;
    }
    const session = window.DDSContent.getSession() || await window.DDSContent.refreshSession();
    if (session && window.DDSContent.isAdmin(session)) {
      try { await showEditor(); return; } catch { window.DDSContent.signOut(); }
    }
    $("#login-panel").hidden = false;
  };
  $("#login-form").addEventListener("submit", async event => {
    event.preventDefault();
    setStatus("#login-status", "Accesso in corso…");
    try {
      const session = await window.DDSContent.signIn($("#login-email").value, $("#login-password").value);
      if (!window.DDSContent.isAdmin(session)) {
        window.DDSContent.signOut();
        throw new Error("Questo account non è autorizzato come amministratore DDS.");
      }
      await showEditor();
    } catch (error) {
      setStatus("#login-status", error.message, "error");
    }
  });
  $("#password-form").addEventListener("submit", async event => {
    event.preventDefault();
    const password = $("#new-password").value;
    setStatus("#password-status", "Impostazione password…");
    try {
      if (password.length < 10) throw new Error("Usa almeno 10 caratteri.");
      if (password !== $("#confirm-password").value) throw new Error("Le password non coincidono.");
      const session = await window.DDSContent.updatePassword(password);
      if (!window.DDSContent.isAdmin(session)) throw new Error("Questo account non è autorizzato come amministratore DDS.");
      $("#password-panel").hidden = true;
      await showEditor();
    } catch (error) {
      setStatus("#password-status", error.message, "error");
    }
  });
  $("#logout").addEventListener("click", () => {
    window.DDSContent.signOut();
    location.reload();
  });
  $("#add-category").addEventListener("click", () => {
    state.catalog = readCatalog();
    state.catalog.categories.push(blankCategory());
    renderCatalog();
  });
  $("#catalog-editor").addEventListener("click", event => {
    const category = event.target.closest(".category-editor");
    if (!category) return;
    const categoryIndex = Number(category.dataset.category);
    state.catalog = readCatalog();
    if (event.target.closest(".remove-category")) state.catalog.categories.splice(categoryIndex, 1);
    if (event.target.closest(".add-dish")) state.catalog.categories[categoryIndex].items.push({ name: "", description: "", price: "" });
    if (event.target.closest(".remove-dish")) {
      const itemIndex = Number(event.target.closest(".dish-row").dataset.item);
      state.catalog.categories[categoryIndex].items.splice(itemIndex, 1);
    }
    renderCatalog();
  });
  $("#daily-image").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (file) $("#daily-preview").src = URL.createObjectURL(file);
  });
  $("#editor").addEventListener("submit", async event => {
    event.preventDefault();
    setStatus("#save-status", "Pubblicazione in corso…");
    try {
      const file = $("#daily-image").files?.[0];
      if (file) state.imageUrl = await window.DDSContent.uploadDailyMenu(file);
      state.catalog = readCatalog();
      await window.DDSContent.saveContent({
        business_name: window.DDS_BUSINESS.businessName,
        published: true,
        daily_menu_enabled: $("#daily-enabled").checked,
        daily_menu_title: $("#daily-title").value.trim(),
        daily_menu_date_label: $("#daily-date-label").value.trim(),
        daily_menu_valid_until: $("#daily-valid-until").value || null,
        daily_menu_image_url: state.imageUrl,
        daily_menu_alt: $("#daily-alt").value.trim(),
        daily_menu_note: $("#daily-note").value.trim(),
        catalog: state.catalog
      });
      setStatus("#save-status", "Modifiche pubblicate.", "success");
    } catch (error) {
      setStatus("#save-status", error.message, "error");
    }
  });
  initialize();
})();
