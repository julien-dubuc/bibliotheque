#!/usr/bin/env node
/*
  build.mjs — prépare le site pour Google (SEO) avant la mise en ligne sur GitHub Pages.

    node images.mjs   (si tu as ajouté ou changé une couverture ; voir le fichier)
    node build.mjs

  À relancer après chaque modification de books.js.
  Le script est idempotent : tu peux le lancer autant de fois que tu veux.

  Il génère :
    - les balises <head> et le contenu de secours de index.html (entre les marqueurs <!--SEO:…-->)
    - une vraie page par livre : livre/<id>/index.html (titre, résumé, idées, données structurées)
    - une page par thème : categorie/<id>/index.html
    - sitemap.xml (la date ne change que si la page a changé), robots.txt, 404.html,
      site.webmanifest, .nojekyll
  Aucune dépendance : Node 18+ suffit.
*/
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const exists = (f) => fs.existsSync(path.join(ROOT, f));
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

/* ---------- Données ---------- */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(read("books.js"), ctx);
const { SITE, CATEGORIES: CATS, INTENTS, TAGS, BOOKS } = ctx.window;

const BASE = (SITE.url || "").replace(/\/?$/, "/");
if (!/^https?:\/\//.test(BASE)) { console.error("SITE.url manquant ou invalide dans books.js"); process.exit(1); }

const strip = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const de = (name) => (/^[aeiou]/.test(strip(name)) ? "d'" : "de ") + name; // « d'Isaac », « de Cal »
const slugify = (s) => strip(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const slug = (b) => slugify(b.title);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:]+\S*$/, "") + "…");
const jsonLd = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
const catBy = Object.fromEntries(CATS.map((c) => [c.id, c]));
const tagLabel = (t) => TAGS[t] || t;
const plural = (n, a, b) => n + " " + (n > 1 ? b : a);

const seen = new Set();
BOOKS.forEach((b) => {
  b.id = slug(b);
  b.short = b.title.split(/\s:\s/)[0];
  if (seen.has(b.id)) { console.error("Deux livres ont le même identifiant : " + b.id); process.exit(1); }
  seen.add(b.id);
  b.hasCover = exists("covers/" + b.id + ".jpg");
  b.hasWebp = exists("covers/" + b.id + ".webp");
});
// Thèmes : identifiant lisible dans l'adresse (ex. categorie/developpement-personnel/)
CATS.forEach((c) => { c.slug = slugify(c.label); c.books = BOOKS.filter((b) => b.cat === c.id); });
const usedCats = CATS.filter((c) => c.books.length);

const amazonUrl = (b) => {
  let u = "https://www." + SITE.amazonDomain + "/s?k=" + encodeURIComponent((b.short + " " + (b.author || "")).trim()) + "&i=stripbooks";
  if (SITE.affiliateTag) u += "&tag=" + encodeURIComponent(SITE.affiliateTag);
  return u;
};
const related = (b) => BOOKS.filter((o) => o !== b)
  .map((o) => ({ o, n: (o.tags || []).filter((t) => (b.tags || []).includes(t)).length }))
  .filter((x) => x.n > 0)
  .sort((x, y) => y.n - x.n || (x.o.cat === b.cat ? -1 : 1))
  .slice(0, 4).map((x) => x.o);
const intentsOf = (b) => INTENTS.filter((it) => it.tags.some((t) => (b.tags || []).includes(t))).slice(0, 3);
const monogram = (b) => (b.short.replace(/^(le|la|les|l'|the|a|à)\s+/i, "")[0] || "").toUpperCase();

const person = {
  "@type": "Person", "@id": BASE + "#julien", name: SITE.name, url: SITE.links.portfolio,
  sameAs: [SITE.links.github, SITE.links.linkedin, SITE.links.portfolio].filter(Boolean),
  affiliation: { "@type": "CollegeOrUniversity", name: "SeaTech, Université de Toulon" }
};
const website = { "@type": "WebSite", "@id": BASE + "#site", url: BASE, name: SITE.name + " – Bibliothèque", inLanguage: "fr-FR", publisher: { "@id": BASE + "#julien" } };
const ogDefault = BASE + (exists("og-image.jpg") ? "og-image.jpg" : "og-image.png");
const n = BOOKS.length;

/* ---------- Morceaux communs ---------- */
// rel = chemin vers la racine du site depuis la page ("" pour l'accueil, "../../" pour livre/x/)
const coverSrc = (b, rel) => rel + "covers/" + b.id + (b.hasWebp ? ".webp" : ".jpg");
function coverHtml(b, rel, opts = {}) {
  const cat = catBy[b.cat] || { label: "", hue: 30 };
  if (!b.hasCover) return `<div class="cover"><div class="fb" style="--h:${cat.hue}" data-l="${esc(monogram(b))}"><span class="fa">${esc(cat.label)}</span></div></div>`;
  const lazy = opts.eager ? `fetchpriority="high"` : `loading="lazy"`;
  return `<div class="cover"><img src="${coverSrc(b, rel)}" alt="${esc(opts.alt != null ? opts.alt : "Couverture de " + b.title)}" width="400" height="600" decoding="async" ${lazy}></div>`;
}

function headCommon(rel) {
  return `<meta name="theme-color" content="#0f0e0d">
  <link rel="icon" href="${rel}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${rel}apple-touch-icon.png">
  <link rel="manifest" href="${rel}site.webmanifest">
  <link rel="preload" href="${rel}fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${rel}fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${rel}style.css">
  <script>document.documentElement.classList.add("js");try{var t=localStorage.getItem("jd-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>`;
}

function socialMeta({ title, desc, url, img, type, imgAlt, big }) {
  return `<title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="author" content="${esc(SITE.name)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="${esc(SITE.name)} – Bibliothèque">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${img}">${img === ogDefault ? `
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">` : ""}
  <meta property="og:image:alt" content="${esc(imgAlt)}">
  <meta name="twitter:card" content="${big ? "summary_large_image" : "summary"}">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${img}">`;
}

function nav(rel) {
  return `<nav class="nav"><div class="nav-in">
    <a class="brand" href="${rel}" aria-label="${esc(SITE.name)}, retour à la bibliothèque">
      <span class="brand-mark" aria-hidden="true">JD</span>
      <span class="brand-text">${esc(SITE.name)}<small>Bibliothèque</small></span>
    </a>
    <div class="nav-right"><a class="btn" href="${rel}#etagere">← Tous les livres</a></div>
  </div></nav>`;
}

function catNav(rel, current) {
  return `<ul class="cat-nav" aria-label="Thèmes">${usedCats.map((c) =>
    `<li><a href="${rel}categorie/${c.slug}/" style="--h:${c.hue}"${c === current ? ' aria-current="page"' : ""}><i></i>${esc(c.label)}</a></li>`).join("")}</ul>`;
}

function footer(rel) {
  const socials = [["GitHub", SITE.links.github], ["LinkedIn", SITE.links.linkedin], ["Portfolio", SITE.links.portfolio]]
    .filter((x) => x[1]).map((x) => `<a href="${esc(x[1])}" rel="noopener">${x[0]}</a>`).join("");
  return `<footer class="footer"><div class="wrap foot-in">
    <div><strong>${esc(SITE.name)}</strong><p>Élève-ingénieur à SeaTech (Université de Toulon). Mise à jour au fil des lectures.</p>${SITE.affiliateTag ? `<p class="legal">Les liens vers Amazon sont des liens affiliés : en tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises, sans surcoût pour toi.</p>` : ""}<p class="legal"><a href="${rel}mentions-legales/">Mentions légales et confidentialité</a></p></div>
    <div class="foot-links">${socials}</div>
  </div>
  <div class="wrap">${catNav(rel)}</div></footer>`;
}

const SHARE_JS = `<script>document.querySelectorAll("[data-share]").forEach(function(b){b.addEventListener("click",function(){var u=location.href.split("#")[0],t=document.title;if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return}try{navigator.clipboard.writeText(u).then(function(){b.textContent="Lien copié ✓";setTimeout(function(){b.textContent="Partager"},1800)})}catch(e){}})});</script>`;

/* ---------- Suivi des pages (pour des dates fiables dans le sitemap) ---------- */
const today = new Date().toISOString().slice(0, 10);
const oldLastmod = {};
if (exists("sitemap.xml")) {
  for (const m of read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)) oldLastmod[m[1]] = m[2];
}
const pages = []; // { loc, file, changed }
function writePage(file, html, loc) {
  const changed = !exists(file) || read(file) !== html;
  if (changed) write(file, html);
  pages.push({ loc, changed, lastmod: changed || !oldLastmod[loc] ? today : oldLastmod[loc] });
}

/* ---------- Page d'accueil ---------- */
const homeTitle = `Bibliothèque de ${SITE.name} : ${n} livres résumés, idées à retenir`;
const homeDesc = `Les ${n} livres lus par ${SITE.name}, résumés en quatre lignes avec les idées à retenir : mental, argent, philosophie, sport, militaire, romans.`;

const homeMeta = `${socialMeta({ title: homeTitle, desc: homeDesc, url: BASE, img: ogDefault, type: "website", imgAlt: `Bibliothèque de ${SITE.name} : ${n} livres lus`, big: true })}
  ${jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": BASE + "#page", url: BASE, name: homeTitle, description: homeDesc, inLanguage: "fr-FR",
        isPartOf: { "@id": BASE + "#site" }, author: { "@id": BASE + "#julien" },
        primaryImageOfPage: { "@type": "ImageObject", url: ogDefault, width: 1200, height: 630 },
        hasPart: usedCats.map((c) => ({ "@type": "CollectionPage", url: BASE + "categorie/" + c.slug + "/", name: c.label })),
        mainEntity: {
          "@type": "ItemList", numberOfItems: n,
          itemListElement: BOOKS.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + "livre/" + b.id + "/", name: b.title }))
        }
      },
      website,
      person
    ]
  })}`;

const homeList = usedCats.map((c) =>
  `<section class="seo-cat"><h3><a href="categorie/${c.slug}/">${esc(c.label)}</a></h3><ul>` +
  c.books.map((b) => `<li><a href="livre/${b.id}/"><strong>${esc(b.short)}</strong></a>${b.author ? " " + esc(de(b.author)) : ""} — ${esc(b.summary)}</li>`).join("") +
  `</ul></section>`).join("");

function fillBlock(html, name, content) {
  const re = new RegExp(`(<!--SEO:${name}-->)[\\s\\S]*?(<!--/SEO:${name}-->)`);
  if (!re.test(html)) { console.error(`Marqueur <!--SEO:${name}--> introuvable dans index.html`); process.exit(1); }
  return html.replace(re, (_, a, b) => a + "\n  " + content + "\n  " + b);
}
let index = read("index.html");
index = fillBlock(index, "META", homeMeta);
index = fillBlock(index, "LIST", homeList);
index = fillBlock(index, "CATS", catNav(""));
writePage("index.html", index, BASE);

/* ---------- Une page par livre ---------- */
function bookPage(b) {
  const cat = catBy[b.cat] || { label: "", hue: 30, slug: "" };
  const rel = "../../";
  const url = BASE + "livre/" + b.id + "/";
  const catUrl = BASE + "categorie/" + cat.slug + "/";
  const by = b.author && !b.short.includes(b.author) ? " " + de(b.author) : "";
  const title = `${b.short}${by} : résumé et idées à retenir`;
  const firstRetain = (b.retain || [])[0] || "";
  const desc = clip(`${b.summary} À retenir : ${firstRetain}`, 158);
  const img = b.hasCover ? BASE + "covers/" + b.id + ".jpg" : ogDefault;
  const its = intentsOf(b);
  const rel4 = related(b);
  const i = BOOKS.indexOf(b);
  const prev = BOOKS[(i - 1 + n) % n], next = BOOKS[(i + 1) % n];

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": url, url, name: title, description: desc, inLanguage: "fr-FR",
        isPartOf: { "@id": BASE + "#site" }, author: { "@id": BASE + "#julien" },
        about: { "@id": url + "#book" }, breadcrumb: { "@id": url + "#crumbs" },
        ...(b.hasCover ? { primaryImageOfPage: { "@type": "ImageObject", url: img } } : {})
      },
      {
        "@type": "Book", "@id": url + "#book", name: b.title, inLanguage: "fr",
        ...(b.author ? { author: b.author.split(/\s&\s/).map((a) => ({ "@type": "Person", name: a })) } : {}),
        genre: cat.label, description: b.summary, keywords: (b.tags || []).map(tagLabel).join(", "),
        ...(b.isbn ? { isbn: b.isbn } : {}),
        ...(b.hasCover ? { image: img } : {}),
        ...(b.site ? { sameAs: b.site } : {})
      },
      {
        "@type": "BreadcrumbList", "@id": url + "#crumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Bibliothèque", item: BASE },
          { "@type": "ListItem", position: 2, name: cat.label, item: catUrl },
          { "@type": "ListItem", position: 3, name: b.short, item: url }
        ]
      },
      website, person
    ]
  };

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${socialMeta({ title, desc, url, img, type: "book", imgAlt: "Couverture de " + b.title, big: !b.hasCover })}
  ${b.author ? b.author.split(/\s&\s/).map((a) => `<meta property="book:author" content="${esc(a)}">`).join("\n  ") : ""}
  ${b.hasCover ? `<link rel="preload" as="image" href="${coverSrc(b, rel)}" fetchpriority="high">` : ""}
  ${headCommon(rel)}
  <link rel="prev" href="../${prev.id}/">
  <link rel="next" href="../${next.id}/">
  ${jsonLd(ld)}
</head>
<body class="bp-page">
  ${b.hasCover ? `<div class="bp-glow" aria-hidden="true"><img src="${coverSrc(b, rel)}" alt=""></div>` : ""}
  ${nav(rel)}

  <main class="wrap bp" style="--hue:${cat.hue}">
    <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${rel}">Bibliothèque</a> <span aria-hidden="true">/</span> <a href="${rel}categorie/${cat.slug}/">${esc(cat.label)}</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(b.short)}</span></nav>
    <article class="bp-grid">
      <div class="bp-cover">${coverHtml(b, rel, { eager: true })}</div>
      <div class="bp-info">
        <a class="tag" href="${rel}categorie/${cat.slug}/">${esc(cat.label)}</a>
        <h1>${esc(b.title)}</h1>
        ${b.author ? `<p class="b-author">${esc(de(b.author))}</p>` : ""}
        <p class="b-summary">${esc(b.summary)}</p>
        <h2>Ce que j'en retiens</h2>
        <ul class="b-retain bp-retain">${(b.retain || []).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${its.length ? `<h2>À lire si tu veux…</h2><ul class="bp-for">${its.map((x) => `<li>${esc(x.label)}</li>`).join("")}</ul>` : ""}
        <div class="b-cta">
          <span class="buy"><a class="btn primary big" href="${esc(amazonUrl(b))}" target="_blank" rel="noopener sponsored nofollow">Voir sur Amazon <span aria-hidden="true">→</span></a>${SITE.affiliateTag ? `<small class="aff">Lien affilié</small>` : ""}</span>
          ${b.site ? `<a class="btn" href="${esc(b.site)}" target="_blank" rel="noopener">Site de l'auteur</a>` : ""}
          <button class="btn bp-share" type="button" data-share>Partager</button>
        </div>
      </div>
    </article>
    ${rel4.length ? `<section class="bp-rel"><h2>Dans la même veine</h2><ul class="rel-covers">${rel4.map((o) => `<li><a href="../${o.id}/">${coverHtml(o, rel, { alt: "" })}<strong>${esc(o.short)}</strong>${o.author ? `<span>${esc(o.author)}</span>` : ""}</a></li>`).join("")}</ul></section>` : ""}
    <nav class="bp-pn" aria-label="Livre précédent et suivant">
      <a class="prev" href="../${prev.id}/" rel="prev"><small>← Précédent</small><strong>${esc(prev.short)}</strong></a>
      <a class="next" href="../${next.id}/" rel="next"><small>Suivant →</small><strong>${esc(next.short)}</strong></a>
    </nav>
  </main>

  ${footer(rel)}
  ${SHARE_JS}
</body>
</html>
`;
}

const keepBooks = new Set();
BOOKS.forEach((b) => { writePage(`livre/${b.id}/index.html`, bookPage(b), BASE + "livre/" + b.id + "/"); keepBooks.add(b.id); });

/* ---------- Une page par thème ---------- */
function catPage(c) {
  const rel = "../../";
  const url = BASE + "categorie/" + c.slug + "/";
  const list = c.books;
  const names = list.map((b) => b.short);
  const title = `${c.label} : ${plural(list.length, "livre résumé", "livres résumés")} et idées à retenir`;
  const desc = clip(`Mes résumés de livres « ${c.label} » : ${names.join(", ")}. L'essentiel de chaque livre et ce que j'en retiens.`, 158);
  const img = list.find((b) => b.hasCover) ? BASE + "covers/" + list.find((b) => b.hasCover).id + ".jpg" : ogDefault;
  const authors = [...new Set(list.map((b) => b.author).filter(Boolean))];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": url, url, name: title, description: desc, inLanguage: "fr-FR",
        isPartOf: { "@id": BASE + "#site" }, author: { "@id": BASE + "#julien" },
        breadcrumb: { "@id": url + "#crumbs" },
        mainEntity: {
          "@type": "ItemList", numberOfItems: list.length,
          itemListElement: list.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + "livre/" + b.id + "/", name: b.title }))
        }
      },
      {
        "@type": "BreadcrumbList", "@id": url + "#crumbs",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Bibliothèque", item: BASE },
          { "@type": "ListItem", position: 2, name: c.label, item: url }
        ]
      },
      website, person
    ]
  };
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${socialMeta({ title, desc, url, img, type: "website", imgAlt: c.label, big: img === ogDefault })}
  ${headCommon(rel)}
  ${jsonLd(ld)}
</head>
<body class="bp-page cat-page">
  ${nav(rel)}
  <main class="wrap bp" style="--hue:${c.hue}">
    <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${rel}">Bibliothèque</a> <span aria-hidden="true">/</span> <span aria-current="page">${esc(c.label)}</span></nav>
    <header class="cat-hero">
      <p class="kicker" style="color:var(--ct)">Thème · ${plural(list.length, "livre", "livres")}</p>
      <h1>${esc(c.label)} <span>: ${list.length > 1 ? "les livres que j'ai lus" : "le livre que j'ai lu"}</span></h1>
      <p class="intro">${list.length > 1 ? `${list.length} livres` : "Un livre"} de ma bibliothèque sur ce thème${authors.length ? `, ${esc(de(authors.slice(0, 3).join(", ")))}${authors.length > 3 ? " et d'autres" : ""}` : ""} : ${list.length > 1 ? "chacun résumé" : "résumé"} en quelques lignes, avec les idées que j'en garde.</p>
      ${catNav(rel, c)}
    </header>
    <ol class="cat-list">
      ${list.map((b) => `<li class="cat-item">
        <a href="../../livre/${b.id}/" tabindex="-1" aria-hidden="true">${coverHtml(b, rel, { alt: "" })}</a>
        <div>
          <h2><a href="../../livre/${b.id}/">${esc(b.title)}</a></h2>
          ${b.author ? `<p class="by">${esc(de(b.author))}</p>` : ""}
          <p class="s">${esc(b.summary)}</p>
          <ul>${(b.retain || []).slice(0, 2).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
          <a class="more" href="../../livre/${b.id}/">Tout ce que j'en retiens →</a>
        </div>
      </li>`).join("\n      ")}
    </ol>
  </main>
  ${footer(rel)}
</body>
</html>
`;
}
const keepCats = new Set();
usedCats.forEach((c) => { writePage(`categorie/${c.slug}/index.html`, catPage(c), BASE + "categorie/" + c.slug + "/"); keepCats.add(c.slug); });

// Supprime les pages qui n'existent plus dans books.js
for (const [dir, keep] of [["livre", keepBooks], ["categorie", keepCats]]) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  for (const d of fs.readdirSync(path.join(ROOT, dir))) if (!keep.has(d)) fs.rmSync(path.join(ROOT, dir, d), { recursive: true, force: true });
}

/* ---------- Mentions légales (obligatoires : loi pour la confiance dans l'économie numérique, art. 6) ---------- */
function legalPage() {
  const rel = "../";
  const mail = SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : "via les liens en bas de page";
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mentions légales et confidentialité – ${esc(SITE.name)}</title>
  <meta name="description" content="Mentions légales, liens affiliés et politique de confidentialité de la bibliothèque de ${esc(SITE.name)}.">
  <meta name="robots" content="noindex,follow">
  <link rel="canonical" href="${BASE}mentions-legales/">
  ${headCommon(rel)}
</head>
<body class="bp-page">
  ${nav(rel)}
  <main class="wrap bp legal-page" style="--hue:80">
    <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${rel}">Bibliothèque</a> <span aria-hidden="true">/</span> <span aria-current="page">Mentions légales</span></nav>
    <h1>Mentions légales et confidentialité</h1>

    <h2>Éditeur du site</h2>
    <p>Ce site est édité à titre personnel par <strong>${esc(SITE.name)}</strong>, particulier.<br>Contact : ${mail}</p>
    <p>Directeur de la publication : ${esc(SITE.name)}.</p>

    <h2>Hébergeur</h2>
    <p>GitHub, Inc. (service GitHub Pages)<br>88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis<br><a href="https://github.com" rel="noopener">github.com</a></p>

    ${SITE.affiliateTag ? `<h2>Liens affiliés</h2>
    <p>Les boutons « Voir sur Amazon » sont des liens affiliés, signalés par la mention « Lien affilié ». En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises. Cela ne change rien au prix payé ; le choix des livres comme leurs résumés restent personnels.</p>` : ""}

    <h2>Propriété intellectuelle</h2>
    <p>Les résumés, les idées retenues et le code du site sont de ${esc(SITE.name)}. Les couvertures, titres et marques des livres appartiennent à leurs éditeurs et auteurs respectifs ; elles ne sont affichées que pour identifier les ouvrages. Si vous êtes ayant droit et souhaitez qu'une image soit retirée, écrivez-moi : elle le sera rapidement.</p>

    <h2>Données personnelles et cookies</h2>
    <p>Ce site ne collecte aucune donnée personnelle : pas de compte, pas de formulaire, pas d'outil de mesure d'audience, pas de publicité, pas de cookie. Les polices sont hébergées sur le site lui-même, sans appel à un service tiers.</p>
    <p>Seul votre choix de thème (clair ou sombre) est enregistré dans votre navigateur, s'il est modifié. Il ne quitte pas votre appareil et n'exige pas de consentement.</p>
    <p>Comme tout hébergeur, GitHub peut enregistrer des données techniques de connexion (dont l'adresse IP) pour la sécurité du service : voir la <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">déclaration de confidentialité de GitHub</a>. En cliquant sur un lien Amazon, vous quittez ce site : Amazon applique alors sa propre politique de cookies.</p>
    <p>Pour toute question, ou pour exercer vos droits (RGPD), écrivez-moi à l'adresse ci-dessus. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>

    <h2>Responsabilité</h2>
    <p>Les résumés reflètent ma lecture personnelle et ne remplacent pas les livres. Les liens externes sont fournis pour information ; je ne suis pas responsable de leur contenu.</p>
  </main>
  ${footer(rel)}
</body>
</html>
`;
}
write("mentions-legales/index.html", legalPage());

/* ---------- sitemap, robots, 404, manifest, favicon ---------- */
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => {
  const id = (/livre\/([^/]+)\/$/.exec(p.loc) || [])[1];
  const b = id && BOOKS.find((x) => x.id === id);
  const image = b && b.hasCover ? `<image:image><image:loc>${BASE}covers/${b.id}.jpg</image:loc></image:image>` : "";
  return `  <url><loc>${esc(p.loc)}</loc><lastmod>${p.lastmod}</lastmod>${image}</url>`;
}).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
write(".nojekyll", "");
write("site.webmanifest", JSON.stringify({
  name: SITE.name + " – Bibliothèque", short_name: "Bibliothèque", lang: "fr", start_url: "./", scope: "./", display: "standalone",
  background_color: "#0f0e0d", theme_color: "#0f0e0d", description: homeDesc,
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "favicon.svg", sizes: "any", type: "image/svg+xml" }
  ]
}, null, 2) + "\n");
write("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#d6ff4f"/><rect x="14" y="14" width="9" height="36" rx="2" fill="#0f0e0d"/><rect x="26" y="10" width="9" height="40" rx="2" fill="#0f0e0d"/><rect x="38" y="18" width="12" height="32" rx="2" fill="#0f0e0d" transform="rotate(8 44 34)"/></svg>\n`);
write("404.html", `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page introuvable – ${esc(SITE.name)}</title>
  <meta name="robots" content="noindex">
  ${headCommon(BASE)}
</head>
<body>
  <main class="wrap" style="padding:16vh 0 10vh;text-align:center">
    <p class="kicker">404</p>
    <h1 style="font-family:var(--display);font-size:clamp(2rem,6vw,3.4rem);margin:0 auto 12px">Ce livre n'est pas sur l'étagère.</h1>
    <p style="color:var(--muted);margin:0 0 24px">La page a changé de place, ou n'a jamais existé. Un thème, peut-être ?</p>
    <a class="btn primary" href="${BASE}">Retour à la bibliothèque</a>
    <div style="display:flex;justify-content:center">${catNav(BASE)}</div>
  </main>
</body>
</html>
`);

console.log(`OK : ${n} livres, ${usedCats.length} thèmes → index.html, livre/*/ (${n}), categorie/*/ (${usedCats.length}), sitemap.xml, robots.txt, 404.html, site.webmanifest`);
console.log(`Pages modifiées : ${pages.filter((p) => p.changed).length}/${pages.length}`);
console.log(`Couvertures : ${BOOKS.filter((b) => b.hasCover).length}/${n} (WebP : ${BOOKS.filter((b) => b.hasWebp).length})`);
console.log(`Adresse du site utilisée : ${BASE}`);
