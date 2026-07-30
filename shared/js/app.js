const rendererScriptUrl = document.currentScript?.src || "";

const layouts = {
  food: {
    nav: ["specialita", "menu", "recensioni", "contatti"],
    sections: ["dailyMenu", "services", "products", "editorial", "catalog", "gallery", "offers", "delivery", "reviews", "hours", "map"],
    eyebrow: "Sapori locali · Messina",
    servicesTitle: "Le nostre specialità",
    productsTitle: "Dal banco alla tavola",
    cta: "Ordina adesso"
  },
  beauty: {
    nav: ["servizi", "portfolio", "team", "contatti"],
    sections: ["services", "catalog", "products", "gallery", "team", "reviews", "hours", "map"],
    eyebrow: "Bellezza · Cura · Benessere",
    servicesTitle: "Rituali pensati per te",
    productsTitle: "Trattamenti e listino",
    cta: "Prenota il tuo momento"
  },
  salon: {
    nav: ["servizi", "listino", "staff", "contatti"],
    sections: ["services", "catalog", "products", "gallery", "team", "reviews", "hours", "map"],
    eyebrow: "Taglio · Stile · Identità",
    servicesTitle: "Servizi su misura",
    productsTitle: "Listino essenziale",
    cta: "Prenota la tua seduta"
  },
  professional: {
    nav: ["competenze", "profilo", "faq", "contatti"],
    sections: ["services", "catalog", "profile", "cases", "faq", "map"],
    eyebrow: "Competenza · Chiarezza · Fiducia",
    servicesTitle: "Aree di competenza",
    productsTitle: "Aree di intervento",
    cta: "Richiedi una consulenza"
  },
  "local-service": {
    nav: ["servizi", "zone", "faq", "contatti"],
    sections: ["services", "catalog", "areas", "products", "reviews", "faq", "map"],
    eyebrow: "Interventi locali · Messina",
    servicesTitle: "Soluzioni rapide e concrete",
    productsTitle: "Interventi disponibili",
    cta: "Richiedi un preventivo"
  }
};

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
}[char]));
const safeUrl = (value, fallback = "#contatti") => {
  if (!value) return fallback;
  try {
    const url = new URL(value, window.location.href);
    return ["http:", "https:", "tel:", "mailto:"].includes(url.protocol) ? escapeHtml(value) : fallback;
  } catch { return fallback; }
};
const phoneHref = phone => `tel:${String(phone || "").replace(/[^\d+]/g, "")}`;
const whatsappHref = number => `https://wa.me/${String(number || "").replace(/\D/g, "")}`;
const list = value => Array.isArray(value) ? value : [];
const visible = (cfg, name) => cfg.sections?.[name] !== false;

function image(path, alt, className = "") {
  if (!path) return `<div class="media-fallback ${className}" role="img" aria-label="${escapeHtml(alt)}"></div>`;
  return `<div class="media-frame ${className}"><img src="${escapeHtml(path)}" alt="${escapeHtml(alt)}" loading="lazy" onerror="this.hidden=true;this.parentElement.classList.add('is-missing')"></div>`;
}

function renderCards(items, kind = "services") {
  return `<div class="card-grid">${items.map((item, index) => `
    <article class="content-card">
      ${item.image ? image(item.image, item.alt || item.name || item.title, "card-media") : ""}
      <span class="card-index">${String(index + 1).padStart(2, "0")}</span>
      <h3>${escapeHtml(item.name || item.title)}</h3>
      ${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}
      ${item.price ? `<strong class="price">${escapeHtml(item.price)}</strong>` : ""}
      ${item.note ? `<small>${escapeHtml(item.note)}</small>` : ""}
    </article>`).join("")}</div>`;
}

function renderGallery(cfg) {
  if (!cfg.showGallery || !visible(cfg, "gallery")) return "";
  const gallery = list(cfg.gallery);
  if (!gallery.length) return "";
  return `<section class="section gallery-section" id="portfolio"><div class="container">
    <div class="section-heading"><p class="eyebrow">Galleria</p><h2>${escapeHtml(cfg.galleryTitle || "Uno sguardo da vicino")}</h2></div>
    <div class="gallery-grid">${gallery.map((item, index) => image(typeof item === "string" ? item : item.src, (typeof item === "object" && item.alt) || `${cfg.businessName}, immagine ${index + 1}`, index === 0 ? "gallery-wide" : "")).join("")}</div>
  </div></section>`;
}

function renderReviews(cfg) {
  const reviews = list(cfg.reviews).filter(review => Number(review.rating) === 4 || Number(review.rating) === 5);
  if (!cfg.showReviews || !visible(cfg, "reviews") || !reviews.length) return "";
  const ratingSummary = cfg.googleRating ? `<div class="google-rating"><strong>${escapeHtml(cfg.googleRating)}/5</strong><span>Google${cfg.googleReviewCount ? ` · ${escapeHtml(cfg.googleReviewCount)} recensioni pubbliche` : ""}</span></div>` : "";
  return `<section class="section reviews-section" id="recensioni"><div class="container">
    <div class="section-heading"><p class="eyebrow">${cfg.reviewsSource === "Google" ? "Recensioni Google" : "Pareri"}</p><h2>${escapeHtml(cfg.reviewsTitle || "Cosa apprezzano i clienti")}</h2>${ratingSummary}<p class="demo-note">${escapeHtml(cfg.reviewsNote || (cfg.reviewsSource === "Google" ? "Selezione di recensioni pubbliche con valutazione di 4 o 5 stelle." : "Contenuti dimostrativi da sostituire con testimonianze verificate."))}</p></div>
    <div class="review-grid">${reviews.map(review => `<figure>
      <div class="review-stars" aria-label="${escapeHtml(review.rating)} stelle su 5">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</div>
      <blockquote>${review.summary ? escapeHtml(review.summary) : `“${escapeHtml(review.text)}”`}</blockquote>
      <figcaption><strong>${escapeHtml(review.author || "Utente Google")}</strong>${review.date ? `<span>${escapeHtml(review.date)}</span>` : ""}${review.sourceUrl ? `<a href="${safeUrl(review.sourceUrl)}" target="_blank" rel="noopener">Google ↗</a>` : ""}</figcaption>
    </figure>`).join("")}</div>
  </div></section>`;
}

function renderCatalog(cfg) {
  const catalog = cfg.catalog;
  if (!catalog || !visible(cfg, "catalog") || !list(catalog.categories).length) return "";
  const isMenu = (catalog.type || (cfg.preset === "food" ? "menu" : "services")) === "menu";
  return `<section class="section catalog-section" id="menu-catalog"><div class="container">
    <div class="section-heading"><p class="eyebrow">${isMenu ? "Menu" : "Catalogo servizi"}</p><h2>${escapeHtml(catalog.title || (isMenu ? "Menu e prezzi" : "Servizi e tariffe"))}</h2>
      ${catalog.priceRange ? `<p class="catalog-range">${escapeHtml(catalog.priceRange)}</p>` : ""}
      ${catalog.note ? `<p class="demo-note">${escapeHtml(catalog.note)}</p>` : ""}
    </div>
    <div class="catalog-grid">${catalog.categories.map(category => `<article class="catalog-category"><h3>${escapeHtml(category.name)}</h3><ul>${list(category.items).map(item => `<li><div><strong>${escapeHtml(item.name)}</strong>${item.description ? `<small>${escapeHtml(item.description)}</small>` : ""}</div>${item.price ? `<span>${escapeHtml(item.price)}</span>` : ""}</li>`).join("")}</ul></article>`).join("")}</div>
    ${catalog.sourceUrl ? `<a class="text-link catalog-source" href="${safeUrl(catalog.sourceUrl)}" target="_blank" rel="noopener">Consulta la fonte pubblica ↗</a>` : ""}
  </div></section>`;
}

function renderDelivery(cfg) {
  const links = list(cfg.deliveryLinks).filter(link => link?.url);
  if (!visible(cfg, "delivery") || !links.length) return "";
  return `<section class="section delivery-section" id="ordina"><div class="container split"><div><p class="eyebrow">Delivery</p><h2>${escapeHtml(cfg.deliveryTitle || "Ordina dove preferisci")}</h2><p>${escapeHtml(cfg.deliveryNote || "Scegli il servizio disponibile per questa attività.")}</p></div>
    <div class="delivery-links">${links.map(link => `<a class="delivery-link" href="${safeUrl(link.url)}" target="_blank" rel="noopener"><span>${escapeHtml(link.platform || link.name || "Delivery")}</span><strong>Ordina ora →</strong></a>`).join("")}</div>
  </div></section>`;
}

function renderDailyMenu(cfg) {
  const daily = cfg.dailyMenu;
  if (!daily?.enabled || !visible(cfg, "dailyMenu")) return "";
  const expires = daily.validUntil ? new Date(`${daily.validUntil}T23:59:59`) : null;
  if (expires && !Number.isNaN(expires.valueOf()) && expires < new Date()) return "";
  return `<section class="section daily-menu-section" id="menu-del-giorno"><div class="container daily-menu-grid">
    <div class="daily-menu-copy">
      <p class="eyebrow">${escapeHtml(daily.eyebrow || "Oggi in gastronomia")}</p>
      <h2>${escapeHtml(daily.title || "Menu del giorno")}</h2>
      ${daily.dateLabel ? `<p class="daily-menu-date">${escapeHtml(daily.dateLabel)}</p>` : ""}
      ${daily.note ? `<p>${escapeHtml(daily.note)}</p>` : ""}
      ${daily.sourceUrl ? `<a class="text-link" href="${safeUrl(daily.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(daily.sourceLabel || "Fonte Facebook")} ↗</a>` : ""}
    </div>
    ${image(daily.image, daily.alt || `${cfg.businessName}, menu del giorno`, "daily-menu-media")}
  </div></section>`;
}

function renderHours(cfg) {
  if (!visible(cfg, "hours") || !list(cfg.openingHours).length) return "";
  return `<section class="section hours-section" id="orari"><div class="container split"><div><p class="eyebrow">Orari</p><h2>Quando trovarci</h2><p class="demo-note">${escapeHtml(cfg.hoursNote || "Orari dimostrativi da confermare.")}</p></div>
    <dl class="hours-list">${list(cfg.openingHours).map(row => `<div><dt>${escapeHtml(row.days || row.day)}</dt><dd>${escapeHtml(row.hours)}</dd></div>`).join("")}</dl></div></section>`;
}

function renderMap(cfg) {
  if (!cfg.showMap || !visible(cfg, "map")) return "";
  const mapVisual = cfg.mapEmbedUrl
    ? `<div class="map-card map-embed"><iframe src="${safeUrl(cfg.mapEmbedUrl)}" title="Mappa di ${escapeHtml(cfg.businessName)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
    : `<a class="map-card" href="${safeUrl(cfg.mapUrl)}" target="_blank" rel="noopener" aria-label="Apri la posizione di ${escapeHtml(cfg.businessName)}"><span>Messina</span><strong>${escapeHtml(cfg.address || "Posizione da definire")}</strong></a>`;
  return `<section class="section map-section" id="contatti"><div class="container map-grid">
    <div><p class="eyebrow">Contatti</p><h2>${escapeHtml(cfg.contactTitle || "Parliamone")}</h2><p>${escapeHtml(cfg.address)}${cfg.city ? ` · ${escapeHtml(cfg.city)}` : ""}</p>
      <div class="button-row">${cfg.phone ? `<a class="button" href="${phoneHref(cfg.phone)}">${escapeHtml(cfg.phone)}</a>` : ""}${cfg.mapUrl ? `<a class="text-link" href="${safeUrl(cfg.mapUrl)}" target="_blank" rel="noopener">Apri la mappa →</a>` : ""}</div>
      ${cfg.email ? `<a class="contact-email" href="mailto:${escapeHtml(cfg.email)}">${escapeHtml(cfg.email)}</a>` : ""}
    </div>
    ${mapVisual}
  </div></section>`;
}

function renderSpecial(cfg, section) {
  if (!visible(cfg, section)) return "";
  if (section === "services" && list(cfg.services).length) return `<section class="section services-section" id="servizi"><div class="container"><div class="section-heading"><p class="eyebrow">${escapeHtml(cfg.servicesEyebrow || "Servizi")}</p><h2>${escapeHtml(layouts[cfg.preset].servicesTitle)}</h2></div>${renderCards(cfg.services)}</div></section>`;
  if (section === "products" && list(cfg.products).length) return `<section class="section products-section" id="listino"><div class="container"><div class="section-heading"><p class="eyebrow">${escapeHtml(cfg.productsEyebrow || (cfg.preset === "food" ? "Menu" : "Proposte"))}</p><h2>${escapeHtml(layouts[cfg.preset].productsTitle)}</h2></div>${renderCards(cfg.products, "products")}${cfg.menuUrl ? `<a class="button section-button" href="${safeUrl(cfg.menuUrl)}" target="_blank" rel="noopener">Apri il menu completo</a>` : ""}</div></section>`;
  if (section === "editorial" && cfg.editorial) return `<section class="section editorial-section" id="${escapeHtml(cfg.editorial.id || "editorial")}"><div class="container split">
    ${image(cfg.editorial.image, cfg.editorial.alt || cfg.editorial.title, "editorial-media")}
    <div><p class="eyebrow">${escapeHtml(cfg.editorial.eyebrow || "In cucina")}</p><h2>${escapeHtml(cfg.editorial.title)}</h2><p>${escapeHtml(cfg.editorial.text)}</p>
      ${list(cfg.editorial.items).length ? `<ul class="editorial-list">${cfg.editorial.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
      ${cfg.editorial.ctaLabel && cfg.editorial.ctaUrl ? `<a class="button" href="${safeUrl(cfg.editorial.ctaUrl)}">${escapeHtml(cfg.editorial.ctaLabel)}</a>` : ""}
    </div></div></section>`;
  if (section === "offers" && list(cfg.offers).length) return `<section class="section accent-section" id="motivi"><div class="container"><div class="section-heading"><p class="eyebrow">In evidenza</p><h2>${escapeHtml(cfg.offersTitle || "Proposte del momento")}</h2>${cfg.offersNote ? `<p class="demo-note">${escapeHtml(cfg.offersNote)}</p>` : ""}</div>${renderCards(cfg.offers)}</div></section>`;
  if (section === "team" && list(cfg.team).length) return `<section class="section team-section" id="team"><div class="container"><div class="section-heading"><p class="eyebrow">Team</p><h2>Le persone dietro il servizio</h2></div>${renderCards(cfg.team)}</div></section>`;
  if (section === "profile" && cfg.profile) return `<section class="section profile-section" id="profilo"><div class="container split">${image(cfg.profile.image, cfg.profile.alt || "Profilo professionale", "profile-media")}<div><p class="eyebrow">Profilo</p><h2>${escapeHtml(cfg.profile.title)}</h2><p>${escapeHtml(cfg.profile.text)}</p></div></div></section>`;
  if (section === "cases" && list(cfg.cases).length) return `<section class="section cases-section"><div class="container"><div class="section-heading"><p class="eyebrow">Interventi</p><h2>Aree e casi trattati</h2></div>${renderCards(cfg.cases)}</div></section>`;
  if (section === "areas" && list(cfg.serviceAreas).length) return `<section class="section areas-section" id="zone"><div class="container split"><div><p class="eyebrow">Copertura</p><h2>Zone servite</h2></div><ul class="area-list">${cfg.serviceAreas.map(area => `<li>${escapeHtml(area)}</li>`).join("")}</ul></div></section>`;
  if (section === "faq" && list(cfg.faq).length) return `<section class="section faq-section" id="faq"><div class="container split"><div><p class="eyebrow">FAQ</p><h2>Domande frequenti</h2></div><div class="faq-list">${cfg.faq.map(item => `<details><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("")}</div></div></section>`;
  return "";
}

function renderApp(cfg) {
  const layout = layouts[cfg.preset];
  if (!layout) throw new Error(`Preset non supportato: ${cfg.preset}`);
  const root = document.documentElement;
  if (!document.querySelector('link[data-dds-features]')) {
    const featureStyles = document.createElement("link");
    featureStyles.rel = "stylesheet";
    featureStyles.dataset.ddsFeatures = "";
    featureStyles.href = new URL("../css/features.css", rendererScriptUrl || window.location.href).href;
    document.head.append(featureStyles);
  }
  root.dataset.preset = cfg.preset;
  root.dataset.theme = cfg.theme || "default";
  if (cfg.variant) root.dataset.variant = cfg.variant;
  if (cfg.heroImage && /^[\w./-]+$/.test(cfg.heroImage)) {
    root.style.setProperty("--hero-image", `url("${new URL(cfg.heroImage, window.location.href).href}")`);
  }
  root.dataset.showPrices = cfg.showPrices !== false ? "true" : "false";
  if (cfg.showPrices === false) document.head.insertAdjacentHTML("beforeend", "<style>.content-card .price{display:none}</style>");
  [["primary", cfg.primaryColor], ["secondary", cfg.secondaryColor], ["accent", cfg.accentColor], ["background", cfg.backgroundColor]].forEach(([name, value]) => {
    if (value) root.style.setProperty(`--custom-${name}`, value);
  });
  document.title = cfg.pageTitle || `${cfg.businessName} — ${cfg.demoDisclaimer ? "Demo DDS" : cfg.city || ""}`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", cfg.description || cfg.tagline || cfg.businessName);

  const anchorMap = { specialita:"servizi", menu:"menu-catalog", listino:"menu-catalog", competenze:"servizi", staff:"team" };
  const navVisible = item => {
    if (item === "recensioni") return cfg.showReviews && list(cfg.reviews).length;
    if (item === "portfolio") return cfg.showGallery && list(cfg.gallery).length;
    if (item === "staff") return list(cfg.team).length;
    if (item === "faq") return list(cfg.faq).length;
    return true;
  };
  const nav = list(cfg.navigation).length
    ? cfg.navigation.map(item => `<a href="${safeUrl(item.href)}">${escapeHtml(item.label)}</a>`).join("")
    : layout.nav.filter(navVisible).map(item => `<a href="#${anchorMap[item] || item}">${escapeHtml(item[0].toUpperCase() + item.slice(1))}</a>`).join("");
  const sections = layout.sections.map(section => {
    if (section === "dailyMenu") return renderDailyMenu(cfg);
    if (section === "catalog") return renderCatalog(cfg);
    if (section === "delivery") return renderDelivery(cfg);
    if (section === "gallery") return renderGallery(cfg);
    if (section === "reviews") return renderReviews(cfg);
    if (section === "hours") return renderHours(cfg);
    if (section === "map") return renderMap(cfg);
    return renderSpecial(cfg, section);
  }).join("");
  const primaryHref = cfg.preset === "food" && cfg.menuUrl ? safeUrl(cfg.menuUrl) : cfg.whatsapp ? whatsappHref(cfg.whatsapp) : cfg.phone ? phoneHref(cfg.phone) : "#contatti";
  const heroPrimaryHref = cfg.heroPrimaryUrl ? safeUrl(cfg.heroPrimaryUrl) : primaryHref;
  const delivery = list(cfg.deliveryLinks).map(link => `<a class="button button-ghost" href="${safeUrl(link.url)}" target="_blank" rel="noopener">${escapeHtml(link.name || "Delivery")}</a>`).join("");
  const socialItems = [["Facebook","FB",cfg.facebookUrl],["Instagram","IG",cfg.instagramUrl],["TikTok","TT",cfg.tiktokUrl]].filter(([, ,url]) => url);
  const social = socialItems.map(([name,,url]) => `<a href="${safeUrl(url)}" target="_blank" rel="noopener">${name}</a>`).join(" · ");
  const headerSocial = socialItems.map(([name,short,url]) => `<a href="${safeUrl(url)}" target="_blank" rel="noopener" aria-label="${name}">${short}</a>`).join("");
  const finalActions = list(cfg.finalActions).length
    ? cfg.finalActions.map(action => `<a class="button${action.style === "ghost" ? " button-ghost" : ""}" href="${safeUrl(action.url)}" ${String(action.url).startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${escapeHtml(action.label)}</a>`).join("")
    : `${cfg.whatsapp ? `<a class="button" href="${whatsappHref(cfg.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>` : ""}${cfg.phone ? `<a class="button button-ghost" href="${phoneHref(cfg.phone)}">Telefono</a>` : ""}${delivery}`;
  const textLogo = list(cfg.logoLines).length
    ? `<span class="wordmark"><strong>${escapeHtml(cfg.logoLines[0])}</strong>${cfg.logoLines[1] ? `<small>${escapeHtml(cfg.logoLines[1])}</small>` : ""}${cfg.logoLines[2] ? `<em>${escapeHtml(cfg.logoLines[2])}</em>` : ""}</span>`
    : `<span>${escapeHtml(cfg.shortName || cfg.businessName)}</span>`;
  const brandMark = cfg.logoType === "image" && cfg.logoPath
    ? `<span class="brand-mark"><img src="${escapeHtml(cfg.logoPath)}" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><b hidden>${escapeHtml(cfg.logoMonogram || (cfg.shortName || cfg.businessName).slice(0, 1))}</b></span>`
    : cfg.logoMonogram ? `<span class="brand-mark" aria-hidden="true"><b>${escapeHtml(cfg.logoMonogram)}</b></span>` : "";

  document.body.innerHTML = `
    ${cfg.demoDisclaimer ? `<aside class="demo-banner">Proposta dimostrativa non ufficiale realizzata da DDS</aside>` : ""}
    <header class="site-header">
      ${cfg.headerAddress || headerSocial ? `<div class="header-meta"><div class="container header-meta-inner">${cfg.headerAddress ? `<a class="header-address" href="${safeUrl(cfg.mapUrl)}" target="_blank" rel="noopener">${escapeHtml(cfg.headerAddress)}</a>` : "<span></span>"}${headerSocial ? `<div class="header-socials">${headerSocial}</div>` : ""}</div></div>` : ""}
      <div class="container nav">
      <a class="brand brand-with-mark" href="#top">${brandMark}${textLogo}</a>
      <nav aria-label="Navigazione principale">${nav}</nav>
      ${cfg.mobileNavigation ? `<details class="mobile-nav"><summary>Menu</summary><div>${nav}</div></details>` : ""}
      ${cfg.phone ? `<a class="button button-small" href="${phoneHref(cfg.phone)}">Chiama</a>` : ""}
    </div></header>
    <main id="top">
      <section class="hero-section"><div class="container hero-grid"><div class="hero-copy">
        <p class="eyebrow">${escapeHtml(layout.eyebrow)}</p><h1>${escapeHtml(cfg.tagline || cfg.businessName)}</h1><p class="hero-lead">${escapeHtml(cfg.description)}</p>
        <div class="button-row"><a class="button" href="${heroPrimaryHref}" ${heroPrimaryHref.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${escapeHtml(cfg.heroPrimaryLabel || layout.cta)}</a>${cfg.phone ? `<a class="${cfg.heroPhoneButton ? "button button-ghost" : "text-link"}" href="${phoneHref(cfg.phone)}">${escapeHtml(cfg.heroPhoneLabel || cfg.phone)}</a>` : ""}${cfg.showHeroFacebook && cfg.facebookUrl ? `<a class="text-link" href="${safeUrl(cfg.facebookUrl)}" target="_blank" rel="noopener">Facebook ↗</a>` : ""}</div>
        <ul class="hero-points">${list(cfg.highlights).map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </div>${image(cfg.heroImage, `${cfg.businessName}: immagine di copertina`, "hero-media")}</div></section>
      ${sections}
      <section class="cta-section"><div class="container cta-inner"><p class="eyebrow">${escapeHtml(cfg.shortName || cfg.businessName)}</p><h2>${escapeHtml(cfg.ctaTitle || layout.cta)}</h2><div class="button-row">${finalActions}</div></div></section>
    </main>
    <footer><div class="container footer-grid"><div><strong>${escapeHtml(cfg.businessName)}</strong><p>${escapeHtml(cfg.address)}${cfg.city ? ` · ${escapeHtml(cfg.city)}` : ""}</p>${social ? `<p>${social}</p>` : ""}</div><div><p>${cfg.footerNotice ? escapeHtml(cfg.footerNotice) : cfg.demoDisclaimer ? "Dati, prezzi, orari e recensioni dimostrativi ove non confermati." : `© ${new Date().getFullYear()} ${escapeHtml(cfg.businessName)}`}</p><a href="../../index.html">Realizzata da DDS — Dario Digital Solutions</a></div></div></footer>
    ${cfg.whatsapp ? `<a class="whatsapp-fab" href="${whatsappHref(cfg.whatsapp)}" target="_blank" rel="noopener" aria-label="Contatta ${escapeHtml(cfg.businessName)} su WhatsApp">WA</a>` : ""}`;
}

async function bootstrap() {
  try {
    if (!window.DDS_BUSINESS) throw new Error("Config DDS_BUSINESS mancante");
    let cfg = window.DDS_BUSINESS;
    if (window.DDSContent?.isConfigured()) {
      try {
        const remote = await window.DDSContent.loadPublic();
        if (remote) {
          cfg = {
            ...cfg,
            catalog: remote.catalog || cfg.catalog,
            dailyMenu: {
              ...(cfg.dailyMenu || {}),
              enabled: remote.daily_menu_enabled,
              title: remote.daily_menu_title,
              dateLabel: remote.daily_menu_date_label,
              validUntil: remote.daily_menu_valid_until,
              image: remote.daily_menu_image_url,
              alt: remote.daily_menu_alt,
              note: remote.daily_menu_note
            }
          };
        }
      } catch (error) {
        console.warn("Contenuti remoti non disponibili; uso la configurazione locale.", error);
      }
    }
    renderApp(cfg);
  } catch (error) {
    console.error(error);
    document.body.innerHTML = `<main class="config-error"><h1>Configurazione non disponibile</h1><p>Controlla il file <code>config.js</code>.</p></main>`;
  }
}

bootstrap();
