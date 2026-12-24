(function () {
  "use strict";

  const SITE = window.SITE, CATS = window.CATEGORIES, BOOKS = window.BOOKS, INTENTS = window.INTENTS, TAGS = window.TAGS;
  const $ = (id) => document.getElementById(id);
  const catById = {};
  CATS.forEach((c) => (catById[c.id] = c));

  /* ---------- Utilitaires ---------- */
  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k === "html") n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach((c) => n.appendChild(c));
    return n;
  }
  const strip = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const de = (name) => (/^[aeiou]/.test(strip(name)) ? "d'" : "de ") + name; // « d'Isaac », « de Cal »
  const slugify = (s) => strip(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const slug = (b) => strip(b.title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const plural = (n, a, b) => n + " " + (n > 1 ? b : a);
  const tagLabel = (t) => TAGS[t] || t;

  /* ---------- Icônes ---------- */
  const ICONS = {
    github: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    portfolio: '<svg class="stroke" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>'
  };

  /* ---------- Préparation des livres ---------- */
  BOOKS.forEach((b) => {
    b.id = slug(b);
    b.short = b.title.split(/\s:\s/)[0];
    const h = hash(b.title);
    const cat = catById[b.cat] || { hue: 30 };
    b.dim = {
      w: 32 + (h % 22),
      h: Math.max(236 + ((h >> 3) % 70), Math.round(66 + b.short.length * 8.8)),
      h2: (cat.hue + ((h >> 9) % 21) - 10 + 360) % 360,
      s2: 42 + ((h >> 5) % 22) + "%",
      l2: 30 + ((h >> 7) % 14) + "%"
    };
    b.idx = {
      title: strip(b.title + " " + (b.q || "")),
      author: strip(b.author),
      tags: strip((b.tags || []).map(tagLabel).join(" ")),
      cat: strip((cat.label || "")),
      retain: (b.retain || []).map(strip),
      summary: strip(b.summary)
    };
  });
  const byId = {};
  BOOKS.forEach((b) => (byId[b.id] = b));

  /* ---------- Liens ---------- */
  // Chaque livre a une vraie page (livre/<id>/) générée par build.mjs : utile pour Google et pour partager.
  const bookHref = (b) => "livre/" + b.id + "/";
  const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0);

  function amazonUrl(b) {
    const k = encodeURIComponent((b.short + " " + (b.author || "")).trim());
    let url = "https://www." + SITE.amazonDomain + "/s?k=" + k + "&i=stripbooks";
    if (SITE.affiliateTag) url += "&tag=" + encodeURIComponent(SITE.affiliateTag);
    return url;
  }

  /* ---------- Couvertures : uniquement tes images, dans covers/<id>.jpg ---------- */
  // Version WebP légère (générée par images.mjs), avec repli sur le JPG.
  const coverUrl = (b) => b.cover || "covers/" + b.id + ".webp";

  function fallbackCover(b) {
    const cat = catById[b.cat] || { hue: 30 };
    // Pas de titre ni d'auteur ici : ils sont déjà écrits juste à côté, on évite le doublon.
    const f = el("div", { class: "fb", "data-l": (b.short.replace(/^(le|la|les|l'|the|a|à)\s+/i, "")[0] || "").toUpperCase() }, [
      el("span", { class: "fa", text: cat.label })
    ]);
    f.style.setProperty("--h", cat.hue);
    return f;
  }
  function buildCover(b) {
    const box = el("div", { class: "cover" });
    box.appendChild(fallbackCover(b));
    box._book = b;
    return box;
  }
  function loadCover(box) {
    if (box._loaded) return;
    box._loaded = true;
    const b = box._book, img = new Image();
    img.decoding = "async";
    img.alt = "Couverture de " + b.title;
    img.onload = () => { if (img.naturalWidth > 40) { box.innerHTML = ""; box.appendChild(img); box.classList.add("ok"); } };
    img.onerror = () => { if (!b.cover && /\.webp$/.test(img.src)) img.src = "covers/" + b.id + ".jpg"; };
    img.src = coverUrl(b); // si le fichier n'existe pas, la couverture de remplacement reste affichée
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          loadCover(e.target); io.unobserve(e.target);
          // Sur téléphone, les étagères défilent sur le côté : on prépare les deux couvertures suivantes.
          let card = e.target.parentNode;
          for (let i = 0; i < 2 && (card = card.nextElementSibling); i++) { const c = card.querySelector(".cover"); if (c) loadCover(c); }
        });
      }, { rootMargin: "400px" })
    : null;

  const revealIO = "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); revealIO.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px" })
    : null;
  const revealed = new Set();

  /* ---------- État & filtre ---------- */
  const state = { view: "covers", filter: null };

  function matchesFilter(b) {
    const f = state.filter;
    if (!f) return true;
    if (f.type === "cat") return b.cat === f.id;
    if (f.type === "tag") return (b.tags || []).indexOf(f.id) !== -1;
    if (f.type === "ids") return f.ids.indexOf(b.id) !== -1;
    return true;
  }

  function applyFilter() {
    const f = state.filter;
    document.querySelectorAll("[data-book]").forEach((n) => {
      const b = byId[n.dataset.book];
      n.hidden = !matchesFilter(b);
    });
    // Les étagères vides disparaissent ; un filtre par idée ou besoin réunit les couvertures en une seule grille.
    document.querySelectorAll(".shelf").forEach((sec) => {
      const total = sec.querySelectorAll("[data-book]").length, shown = sec.querySelectorAll("[data-book]:not([hidden])").length;
      sec.hidden = !shown;
      sec.querySelector(".c").textContent = shown < total ? shown + " sur " + total : plural(total, "livre", "livres");
    });
    $("library").classList.toggle("flat", !!f && f.type !== "cat" && state.view === "covers");
    $("library").classList.toggle("one", !!f && f.type === "cat"); // un seul thème : grille complète, même sur téléphone
    fitNotes();
    const bar = $("filterBar");
    bar.hidden = !f;
    if (f) {
      const n = BOOKS.filter(matchesFilter).length;
      $("filterLabel").textContent = f.label + " · " + plural(n, "livre", "livres");
    }
    document.querySelectorAll("#legend button").forEach((b) => b.setAttribute("aria-pressed", String(!!f && f.type === "cat" && f.id === b.dataset.cat)));
    document.querySelectorAll(".idea").forEach((b) => b.setAttribute("aria-pressed", String(!!f && f.type === "tag" && f.id === b.dataset.tag)));
  }

  function setFilter(f, scroll) {
    const same = state.filter && f && state.filter.type === f.type && state.filter.id === f.id;
    state.filter = same ? null : f;
    applyFilter();
    if (state.filter && scroll) $("etagere").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Idée mise en avant : occupe la place libre au bout d'une étagère ---------- */
  function buildNote(c, list) {
    const pool = [];
    list.forEach((b) => (b.retain || []).forEach((r) => { if (r.length >= 30 && r.length <= 125) pool.push({ b, r }); }));
    if (!pool.length) return null;
    const pick = pool[hash(c.id + new Date().toDateString()) % pool.length]; // change chaque jour
    const note = el("a", { class: "note", href: bookHref(pick.b) }, [
      el("span", { class: "note-t", text: pick.r }),
      el("span", { class: "note-b", text: "Ce que je retiens de " + pick.b.short })
    ]);
    note.addEventListener("click", (e) => plain(e) && (e.preventDefault(), openBook(pick.b, note)));
    return note;
  }
  function fitNotes() {
    document.querySelectorAll(".note").forEach((note) => {
      const row = note.parentNode, n = row.querySelectorAll("[data-book]:not([hidden])").length;
      if (row.classList.contains("spines")) { note.hidden = innerWidth < 900 || n > 9; return; }
      note.hidden = true;
      if (!n || $("library").classList.contains("flat")) return;
      const cs = getComputedStyle(row);
      if (cs.display === "flex") { note.hidden = n > 1; note.classList.remove("wide", "xl"); return; } // rangée qui défile : l'idée comble une étagère d'un seul livre
      const cols = cs.gridTemplateColumns.split(" ").length;
      const free = (cols - (n % cols)) % cols;
      note.hidden = free < 2;
      note.style.gridColumn = "span " + Math.max(free, 1);
      note.classList.toggle("wide", free > 2);
      note.classList.toggle("xl", free > 3);
    });
  }

  /* ---------- Rendu de l'étagère ---------- */
  function renderLibrary() {
    const lib = $("library");
    lib.innerHTML = "";
    CATS.forEach((c, i) => {
      const list = BOOKS.filter((b) => b.cat === c.id);
      if (!list.length) return;
      const sec = el("section", { class: "shelf" }, [
        el("div", { class: "shelf-head" }, [
          el("span", { class: "n", text: String(i + 1).padStart(2, "0") }),
          el("h3", {}, [el("a", { href: "categorie/" + slugify(c.label) + "/", text: c.label, class: "shelf-link" })]),
          el("span", { class: "c", text: plural(list.length, "livre", "livres") })
        ])
      ]);
      if (state.view === "shelf") {
        const row = el("div", { class: "spines" });
        list.forEach((b) => {
          const s = el("a", { class: "spine", href: bookHref(b), "data-book": b.id, "aria-label": b.title + (b.author ? ", " + b.author : "") }, [
            el("span", { class: "t", text: b.short }),
            el("span", { class: "tip" }, b.short.length > 16
              ? [el("b", { text: b.short }), el("small", { text: b.author || "" })]
              : [el("b", { text: b.author || "Auteur non renseigné" })])
          ]);
          s.style.setProperty("--w", b.dim.w);
          s.style.setProperty("--h", b.dim.h);
          s.style.setProperty("--h2", b.dim.h2);
          s.style.setProperty("--s2", b.dim.s2);
          s.style.setProperty("--l2", b.dim.l2);
          s.addEventListener("click", (e) => plain(e) && (e.preventDefault(), openBook(b, s)));
          row.appendChild(s);
        });
        const note = buildNote(c, list);
        if (note) row.appendChild(note);
        sec.appendChild(row);
        sec.appendChild(el("div", { class: "ledge" }));
      } else {
        const grid = el("div", { class: "covers" });
        list.forEach((b) => {
          const cover = buildCover(b);
          const card = el("a", { class: "cv", href: bookHref(b), "data-book": b.id }, [
            cover, el("h4", { text: b.short }), el("p", { text: b.author || "" })
          ]);
          card.addEventListener("click", (e) => plain(e) && (e.preventDefault(), openBook(b, cover)));
          grid.appendChild(card);
          if (io) io.observe(cover); else loadCover(cover);
        });
        const note = buildNote(c, list);
        if (note) grid.appendChild(note);
        sec.appendChild(grid);
      }
      sec.style.setProperty("--hue", c.hue);
      sec.style.setProperty("--d", (i * 1.3) + "s");
      if (!revealIO || revealed.has(c.id)) sec.classList.add("seen");
      else { revealIO.observe(sec); sec.addEventListener("transitionend", () => revealed.add(c.id), { once: true }); }
      lib.appendChild(sec);
    });
    applyFilter();
    if (state.view === "shelf") fitSpines();
  }

  /* Chaque tranche prend la hauteur nécessaire pour que le titre s'affiche en entier. */
  function fitSpines() {
    const k = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--k")) || 1;
    document.querySelectorAll(".spine").forEach((s) => {
      const b = byId[s.dataset.book], t = s.querySelector(".t");
      const len = t.getBoundingClientRect().height;
      s.style.setProperty("--h", Math.ceil(Math.max(b.dim.h, (len + 64 * k) / k)));
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (state.view === "shelf") fitSpines(); });
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (state.view === "shelf") fitSpines(); fitNotes(); }, 150); });

  function setView(v) {
    state.view = v;
    $("vShelf").setAttribute("aria-selected", String(v === "shelf"));
    $("vCovers").setAttribute("aria-selected", String(v === "covers"));
    renderLibrary();
  }

  /* ---------- Hero : stats, répartition, idées ---------- */
  function renderHero() {
    const tg = SITE.tagline, i = tg.indexOf(". ");
    const h1 = $("siteTitle");
    if (i > 0) { h1.textContent = tg.slice(0, i + 1) + " "; h1.appendChild(el("span", { text: tg.slice(i + 2) })); }
    else h1.textContent = tg;
    $("siteIntro").textContent = SITE.intro;

    const nRetain = BOOKS.reduce((n, b) => n + (b.retain || []).length, 0);
    const nCats = new Set(BOOKS.map((b) => b.cat)).size;
    const stats = $("stats");
    [[BOOKS.length, "livres lus"], [nCats, "thèmes"], [nRetain, "idées gardées"]].forEach((s) => {
      stats.appendChild(el("div", { class: "stat" }, [el("b", { text: String(s[0]) }), el("span", { text: s[1] })]));
    });

    const split = $("split"), legend = $("legend");
    CATS.forEach((c) => {
      const n = BOOKS.filter((b) => b.cat === c.id).length;
      if (!n) return;
      const seg = el("button", { type: "button", title: c.label + " : " + n, "aria-label": c.label + ", " + plural(n, "livre", "livres") });
      seg.style.setProperty("--n", n); seg.style.setProperty("--h", c.hue);
      seg.addEventListener("click", () => setFilter({ type: "cat", id: c.id, label: c.label }, true));
      split.appendChild(seg);
      const lb = el("button", { type: "button", "data-cat": c.id, "aria-pressed": "false" }, [el("i"), document.createTextNode(c.label + " "), el("b", { text: String(n) })]);
      lb.querySelector("i").style.setProperty("--h", c.hue);
      lb.addEventListener("click", () => setFilter({ type: "cat", id: c.id, label: c.label }, true));
      legend.appendChild(el("li", {}, [lb]));
    });
  }

  /* Idée du jour : une ligne discrète en bas de l'en-tête, la même toute la journée. */
  function renderDaily() {
    const pool = [];
    BOOKS.forEach((b) => (b.retain || []).forEach((r) => {
      // Assez courte pour tenir sur une ligne, et compréhensible sans connaître le livre (« Il se donne… » ne l'est pas).
      if (r.length >= 28 && r.length <= 88 && !/^(Ils?|Elles?) (?!faut|n'y a|y a)|^Ce n'est|, il |Nemo/.test(r)) pool.push({ b, r });
    }));
    if (!pool.length) return;
    const pick = pool[hash("jour " + new Date().toDateString()) % pool.length], a = $("daily");
    a.href = bookHref(pick.b);
    a.appendChild(el("span", { class: "daily-k", text: "Idée du jour" }));
    a.appendChild(el("span", { class: "daily-t", text: pick.r }));
    a.appendChild(el("span", { class: "daily-b", text: pick.b.short }));
    a.addEventListener("click", (e) => plain(e) && (e.preventDefault(), openBook(pick.b, null)));
    a.hidden = false;
  }

  /* Mur de couvertures qui défile doucement derrière le titre (décoratif). */
  function renderWall() {
    const wall = $("heroWall");
    if (!wall) return;
    const list = BOOKS.filter((b) => !b.cover).slice();
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    list.length = Math.min(list.length, 18); // de quoi remplir le mur sans tout charger
    const cols = [[], [], []];
    list.forEach((b, i) => cols[i % 3].push(b));
    let pending = 0;
    cols.forEach((books) => {
      const col = el("div", { class: "col" });
      books.concat(books).forEach((b) => { // doublé pour une boucle sans à-coup
        const img = new Image();
        img.alt = ""; img.decoding = "async"; img.loading = "lazy";
        img.width = 400; img.height = 600;
        pending++; img.onload = img.onerror = () => { if (--pending === 0) wall.classList.add("on"); };
        img.src = coverUrl(b);
        col.appendChild(img);
      });
      wall.appendChild(col);
    });
    setTimeout(() => wall.classList.add("on"), 1500);
  }

  function renderIdeas() {
    const count = {};
    BOOKS.forEach((b) => (b.tags || []).forEach((t) => (count[t] = (count[t] || 0) + 1)));
    const wrap = $("ideas");
    Object.keys(count).filter((t) => count[t] >= 2).sort((a, b) => count[b] - count[a] || tagLabel(a).localeCompare(tagLabel(b))).forEach((t) => {
      const btn = el("button", { class: "idea", type: "button", "data-tag": t, "aria-pressed": "false" }, [
        document.createTextNode(tagLabel(t)), el("sup", { text: String(count[t]) })
      ]);
      btn.style.setProperty("--w", Math.min(count[t], 10));
      btn.addEventListener("click", () => setFilter({ type: "tag", id: t, label: "Idée : " + tagLabel(t) }, true));
      wrap.appendChild(btn);
    });
  }

  function renderSocial() {
    const items = [["github", "GitHub", SITE.links.github], ["linkedin", "LinkedIn", SITE.links.linkedin], ["portfolio", "Portfolio", SITE.links.portfolio]];
    document.querySelectorAll("[data-social]").forEach((box) => {
      const big = box.classList.contains("big");
      items.forEach((it) => {
        if (!it[2]) return;
        const a = el("a", { href: it[2], target: "_blank", rel: "noopener", "aria-label": it[1], title: it[1], html: ICONS[it[0]] });
        if (big) a.appendChild(document.createTextNode(it[1]));
        box.appendChild(a);
      });
    });
  }

  /* ---------- Fiche livre (fenêtre centrale) ---------- */
  const bookDlg = $("book");
  let current = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function relatedTo(b) {
    return BOOKS.filter((o) => o !== b)
      .map((o) => ({ o, n: (o.tags || []).filter((t) => (b.tags || []).indexOf(t) !== -1).length }))
      .filter((x) => x.n > 0)
      .sort((x, y) => y.n - x.n || (x.o.cat === b.cat ? -1 : 1))
      .slice(0, 4).map((x) => x.o);
  }

  const LINK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>';

  function fillBook(b) {
    const cat = catById[b.cat] || { label: "", hue: 30 };
    bookDlg.style.setProperty("--hue", cat.hue);
    const holder = $("bCover"); holder.innerHTML = "";
    const cover = buildCover(b); holder.appendChild(cover); loadCover(cover);
    $("bBg").style.backgroundImage = 'url("' + coverUrl(b) + '")'; // la couverture floutée sert de fond

    $("bTag").textContent = cat.label;
    $("bTitle").textContent = b.title;
    $("bAuthor").textContent = b.author ? de(b.author) : "";
    $("bSummary").textContent = b.summary;
    const ul = $("bRetain"); ul.innerHTML = "";
    (b.retain || []).forEach((r) => ul.appendChild(el("li", { text: r })));

    const forBox = $("bFor"); forBox.innerHTML = "";
    const its = INTENTS.filter((it) => it.tags.some((t) => (b.tags || []).indexOf(t) !== -1)).slice(0, 3);
    its.forEach((it) => {
      const chip = el("button", { type: "button", text: it.label });
      chip.addEventListener("click", () => chooseIntent(it));
      forBox.appendChild(chip);
    });
    $("bForWrap").hidden = !its.length;

    const cta = $("bCta"); cta.innerHTML = "";
    const buy = el("span", { class: "buy" }, [el("a", { class: "btn primary big", href: amazonUrl(b), target: "_blank", rel: "noopener sponsored nofollow", html: "Voir sur Amazon <span aria-hidden=\"true\">→</span>" })]);
    if (SITE.affiliateTag) buy.appendChild(el("small", { class: "aff", text: "Lien affilié" }));
    cta.appendChild(buy);
    if (b.site) cta.appendChild(el("a", { class: "btn", href: b.site, target: "_blank", rel: "noopener", text: "Site de l'auteur" }));
    const share = el("button", { class: "btn icon", type: "button", title: "Copier le lien", "aria-label": "Copier le lien", html: LINK_ICON });
    share.addEventListener("click", () => {
      const url = new URL(bookHref(b), (SITE.url || location.href.split("#")[0].replace(/[^/]*$/, ""))).href;
      const done = () => { share.textContent = "✓"; setTimeout(() => (share.innerHTML = LINK_ICON), 1600); };
      try { navigator.clipboard.writeText(url).then(done, () => {}); } catch (e) {}
    });
    cta.appendChild(share);

    const rel = $("bRel"); rel.innerHTML = "";
    const list = relatedTo(b);
    list.forEach((o) => {
      const mc = buildCover(o);
      const btn = el("a", { class: "mini", href: bookHref(o), "aria-label": o.title }, [mc, el("span", { text: o.short })]);
      btn.addEventListener("click", (e) => { if (plain(e)) { e.preventDefault(); openBook(o, null); } });
      rel.appendChild(btn); loadCover(mc);
    });
    $("bRelWrap").hidden = !list.length;
    $("bCount").textContent = (BOOKS.indexOf(b) + 1) + " / " + BOOKS.length;
    bookDlg.querySelector(".b-info").scrollTop = 0;
    bookDlg.querySelector(".b-grid").scrollTop = 0;
  }

  /* Ouverture : la fenêtre part de la couverture cliquée et grandit jusqu'au centre.
     Entre deux livres : la couverture glisse. */
  function animateIn(srcEl, dir) {
    if (reduced) return;
    if (srcEl && srcEl.isConnected) {
      const s = srcEl.getBoundingClientRect(), d = bookDlg.getBoundingClientRect();
      if (s.width > 0 && d.width > 0) {
        const dx = s.left + s.width / 2 - (d.left + d.width / 2);
        const dy = s.top + s.height / 2 - (d.top + d.height / 2);
        const k = Math.max(.1, s.width / d.width);
        bookDlg.animate([
          { transform: "translate(" + dx + "px," + dy + "px) scale(" + k + ")", opacity: .15 },
          { transform: "none", opacity: 1 }
        ], { duration: 460, easing: "cubic-bezier(.2,.9,.25,1)" });
        return;
      }
    }
    if (dir) {
      $("bCover").animate([{ transform: "translateX(" + (dir > 0 ? 50 : -50) + "px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: "ease-out" });
      bookDlg.querySelector(".b-info").animate([{ opacity: 0, transform: "translateX(" + (dir > 0 ? 24 : -24) + "px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
    } else {
      bookDlg.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" });
    }
  }

  /* Historique : ouvrir une fiche ajoute une étape, pour que le bouton « retour » ferme la fiche
     au lieu de quitter la bibliothèque. Passer d'un livre à l'autre n'en ajoute pas.
     mode : "keep" (lien direct vers une fiche), "none" (l'adresse est déjà la bonne). */
  let leaving = false, afterClose = null;
  const cleanUrl = () => location.pathname + location.search;
  function track(b, wasOpen, mode) {
    if (mode === "none") return;
    const own = !!(history.state && history.state.own), url = "#livre-" + b.id;
    try {
      if (wasOpen || mode === "keep") history.replaceState({ own: own }, "", url);
      else history.pushState({ own: true }, "", url);
    } catch (e) {}
  }
  const bookInUrl = () => { const m = /^#livre-(.+)$/.exec(location.hash); return m && byId[m[1]]; };
  function closeBook(then) { afterClose = then || null; bookDlg.close(); leaveBook(); }
  // Remet l'adresse de la bibliothèque. Sans effet si c'est déjà fait : l'événement « close » peut arriver en retard.
  function leaveBook() {
    if (leaving || !bookInUrl()) return;
    if (history.state && history.state.own) { leaving = true; history.back(); return; } // la suite se fait dans « popstate »
    try { history.replaceState(null, "", cleanUrl()); } catch (e) {}
    runAfterClose();
  }
  function runAfterClose() {
    const f = afterClose; afterClose = null;
    if (f) requestAnimationFrame(() => requestAnimationFrame(f)); // laisse le navigateur remettre la page en place
  }

  function openBook(b, srcEl, mode) {
    const wasOpen = bookDlg.open;
    const dir = wasOpen && current ? (BOOKS.indexOf(b) >= BOOKS.indexOf(current) ? 1 : -1) : 0;
    current = b;
    fillBook(b);
    track(b, wasOpen, mode);
    if (!wasOpen) bookDlg.showModal();
    animateIn(wasOpen ? null : srcEl, dir);
  }
  function stepBook(d) {
    if (!current) return;
    openBook(BOOKS[(BOOKS.indexOf(current) + d + BOOKS.length) % BOOKS.length], null);
  }
  $("bClose").addEventListener("click", () => closeBook());
  $("bPrev").addEventListener("click", () => stepBook(-1));
  $("bNext").addEventListener("click", () => stepBook(1));
  bookDlg.addEventListener("click", (e) => { if (e.target === bookDlg) closeBook(); });
  bookDlg.addEventListener("close", () => { if (!bookDlg.open) leaveBook(); }); // touche Échap
  addEventListener("popstate", () => {
    leaving = false;
    const b = bookInUrl();
    if (b) openBook(b, null, "none");
    else if (bookDlg.open) bookDlg.close();
    runAfterClose();
  });
  document.addEventListener("keydown", (e) => {
    if (!bookDlg.open) return;
    if (e.key === "ArrowRight") stepBook(1);
    else if (e.key === "ArrowLeft") stepBook(-1);
  });

  function randomBook() {
    let b; do { b = BOOKS[Math.floor(Math.random() * BOOKS.length)]; } while (BOOKS.length > 1 && b === current);
    openBook(b, null);
  }

  /* ---------- Recherche (palette) ---------- */
  const palette = $("palette"), pInput = $("pInput"), pBody = $("pBody");
  let items = [], sel = 0;

  function lev1(a, b) { // vrai si distance d'édition <= 1
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function hasToken(text, tok) {
    if (!text) return 0;
    const words = text.split(/[^a-z0-9]+/);
    if (words.some((w) => w.indexOf(tok) === 0)) return 2;
    if (tok.length >= 3 && text.indexOf(tok) !== -1) return 1;
    if (tok.length >= 5 && words.some((w) => lev1(w, tok) || (w.length > 5 && lev1(w.slice(0, tok.length), tok)))) return 1;
    return 0;
  }
  function searchBooks(q) {
    const toks = strip(q).split(/[^a-z0-9]+/).filter(Boolean);
    if (!toks.length) return [];
    const out = [];
    BOOKS.forEach((b) => {
      let score = 0, snippet = null, ok = true;
      for (const t of toks) {
        const s = Math.max(
          hasToken(b.idx.title, t) * 6, hasToken(b.idx.author, t) * 5, hasToken(b.idx.tags, t) * 4,
          hasToken(b.idx.cat, t) * 3, hasToken(b.idx.summary, t) * 1
        );
        let rs = 0;
        b.idx.retain.forEach((r, i) => { const m = hasToken(r, t); if (m * 2 > rs) { rs = m * 2; if (!snippet && m) snippet = b.retain[i]; } });
        const best = Math.max(s, rs);
        if (!best) { ok = false; break; }
        score += best;
      }
      if (ok) out.push({ b, score, snippet });
    });
    return out.sort((x, y) => y.score - x.score).slice(0, 8);
  }
  function highlight(text, toks) {
    if (!toks.length) return esc(text);
    let n = "";
    for (const ch of text) { const x = strip(ch); n += x.length === 1 ? x : ch.toLowerCase()[0]; }
    const mark = new Array(text.length).fill(false);
    toks.forEach((t) => { let i = -1; while ((i = n.indexOf(t, i + 1)) !== -1) { for (let k = 0; k < t.length; k++) mark[i + k] = true; } });
    let out = "", open = false;
    for (let i = 0; i < text.length; i++) {
      if (mark[i] && !open) { out += "<mark>"; open = true; }
      if (!mark[i] && open) { out += "</mark>"; open = false; }
      out += esc(text[i]);
    }
    return out + (open ? "</mark>" : "");
  }
  function intentBooks(it) { return BOOKS.filter((b) => (b.tags || []).some((t) => it.tags.indexOf(t) !== -1)); }
  function searchIntents(q) {
    const toks = strip(q).split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    if (!toks.length) return [];
    return INTENTS.filter((it) => {
      const txt = strip(it.label + " " + it.tags.map(tagLabel).join(" "));
      return toks.some((t) => hasToken(txt, t) >= 1);
    });
  }

  function chooseIntent(it) {
    palette.close();
    const go = () => {
      state.filter = null;
      setFilter({ type: "ids", id: "intent-" + it.id, ids: intentBooks(it).map((b) => b.id), label: it.label }, true);
    };
    if (bookDlg.open) closeBook(go); else go();
  }

  function renderPalette() {
    const q = pInput.value.trim();
    pBody.innerHTML = "";
    items = [];
    const add = (node, run) => { node.addEventListener("click", run); node.addEventListener("mousemove", () => select(items.findIndex((x) => x.node === node))); items.push({ node, run }); };

    if (!q) {
      pBody.appendChild(el("div", { class: "p-sec", text: "Je cherche de quoi…" }));
      const grid = el("div", { class: "p-intents" });
      INTENTS.forEach((it) => {
        const n = intentBooks(it).length;
        const btn = el("button", { class: "p-intent", type: "button" }, [document.createTextNode(it.label), el("em", { text: String(n) })]);
        add(btn, () => chooseIntent(it));
        grid.appendChild(btn);
      });
      pBody.appendChild(grid);
      pBody.appendChild(el("div", { class: "p-sec", text: "Ou laisse faire le hasard" }));
      const r = el("button", { class: "p-intent", type: "button" }, [document.createTextNode("Pioche-moi un livre"), el("em", { text: "↻" })]);
      add(r, () => { palette.close(); randomBook(); });
      pBody.appendChild(el("div", { class: "p-intents" }, [r]));
    } else {
      const toks = strip(q).split(/[^a-z0-9]+/).filter(Boolean);
      const ints = searchIntents(q);
      if (ints.length) {
        pBody.appendChild(el("div", { class: "p-sec", text: "Besoins" }));
        ints.forEach((it) => {
          const btn = el("button", { class: "p-item", type: "button" }, [
            el("span", { class: "sw" }),
            el("span", { class: "tx", html: "<b>" + esc(it.label) + "</b><small>" + plural(intentBooks(it).length, "livre", "livres") + " sur l'étagère</small>" })
          ]);
          btn.querySelector(".sw").style.setProperty("--h", 80);
          add(btn, () => chooseIntent(it));
          pBody.appendChild(btn);
        });
      }
      const res = searchBooks(q);
      if (res.length) {
        pBody.appendChild(el("div", { class: "p-sec", text: "Livres" }));
        res.forEach((r) => {
          const cat = catById[r.b.cat] || { hue: 30 };
          const html = "<b>" + highlight(r.b.title, toks) + "</b><small>" + highlight(r.b.author || "", toks) + (r.b.author ? " · " : "") + esc(cat.label) + "</small>" +
            (r.snippet ? "<q>" + highlight(r.snippet, toks) + "</q>" : "");
          const btn = el("button", { class: "p-item", type: "button" }, [el("span", { class: "sw" }), el("span", { class: "tx", html })]);
          btn.querySelector(".sw").style.setProperty("--h", cat.hue);
          add(btn, () => { palette.close(); openBook(r.b, null); });
          pBody.appendChild(btn);
        });
      }
      if (!res.length && !ints.length) {
        const e = el("div", { class: "p-empty" }, [document.createTextNode("Rien pour « " + q + " ». "), el("button", { type: "button", text: "Pioche un livre au hasard" })]);
        e.querySelector("button").addEventListener("click", () => { palette.close(); randomBook(); });
        pBody.appendChild(e);
      }
    }
    sel = 0; select(0);
  }
  function select(i) {
    if (i < 0 || !items.length) return;
    sel = i;
    items.forEach((x, k) => x.node.classList.toggle("sel", k === i));
    items[i].node.scrollIntoView({ block: "nearest" });
  }
  function openPalette() {
    if (!palette.open) palette.showModal();
    pInput.value = ""; renderPalette(); pInput.focus();
  }
  pInput.addEventListener("input", renderPalette);
  pInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); select(Math.min(sel + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); select(Math.max(sel - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); if (items[sel]) items[sel].run(); }
  });
  palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName);
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openPalette(); }
    else if (e.key === "/" && !typing && !palette.open) { e.preventDefault(); openPalette(); }
  });
  [$("openSearch"), $("heroSearch")].forEach((b) => b.addEventListener("click", openPalette));
  $("randomBtn").addEventListener("click", randomBook);

  /* ---------- Divers ---------- */
  // Le logo ramène tout en haut de la page (la barre de navigation est collante : un simple #top ne suffit pas).
  document.querySelector(".brand").addEventListener("click", (e) => {
    if (!plain(e)) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    try { history.replaceState(null, "", location.pathname + location.search); } catch (err) {}
  });
  $("vShelf").addEventListener("click", () => setView("shelf"));
  $("vCovers").addEventListener("click", () => setView("covers"));
  $("clearFilter").addEventListener("click", () => { state.filter = null; applyFilter(); });

  $("themeBtn").addEventListener("click", () => {
    const root = document.documentElement;
    const light = root.dataset.theme ? root.dataset.theme === "light" : matchMedia("(prefers-color-scheme: light)").matches;
    const next = light ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("jd-theme", next); } catch (e) {}
  });

  function init() {
        const legal = [];
    if (SITE.affiliateTag) legal.unshift("Les liens vers Amazon sont des liens affiliés : en tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises, sans surcoût pour toi.");
    $("legal").textContent = legal.join(" ");
    renderHero(); renderDaily(); renderWall(); renderIdeas(); renderSocial(); renderLibrary();
    const b = bookInUrl();
    if (b) openBook(b, null, "keep");
  }

  init();
})();
