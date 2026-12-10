#!/usr/bin/env node
/*
  build.mjs — prépare le site pour Google (SEO) avant la mise en ligne sur GitHub Pages.

    node build.mjs

  À relancer après chaque modification de books.js.
  Le script est idempotent : tu peux le lancer autant de fois que tu veux.

  Il génère :
    - les balises <head> et le contenu de secours de index.html (entre les marqueurs <!--SEO:…-->)
    - une vraie page par livre : livre/<id>/index.html (titre, résumé, idées, données structurées)
    - sitemap.xml, robots.txt, 404.html, .nojekyll
  Aucune dépendance : Node 18+ suffit.
*/
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), s); };

/* ---------- Données ---------- */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(read("books.js"), ctx);
const { SITE, CATEGORIES: CATS, INTENTS, TAGS, BOOKS } = ctx.window;

const BASE = (SITE.url || "").replace(/\/?$/, "/");
if (!/^https?:\/\//.test(BASE)) { console.error("SITE.url manquant ou invalide dans books.js"); process.exit(1); }

const strip = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = (b) => strip(b.title).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const jsonLd = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
const catBy = Object.fromEntries(CATS.map((c) => [c.id, c]));
const tagLabel = (t) => TAGS[t] || t;

const seen = new Set();
BOOKS.forEach((b) => {
  b.id = slug(b);
  b.short = b.title.split(/\s:\s/)[0];
  if (seen.has(b.id)) { console.error("Deux livres ont le même identifiant : " + b.id); process.exit(1); }
  seen.add(b.id);
  b.hasCover = fs.existsSync(path.join(ROOT, "covers", b.id + ".jpg"));
});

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

const person = {
  "@type": "Person", "@id": BASE + "#julien", name: SITE.name, url: SITE.links.portfolio,
  sameAs: [SITE.links.github, SITE.links.linkedin, SITE.links.portfolio].filter(Boolean),
  affiliation: { "@type": "CollegeOrUniversity", name: "SeaTech, Université de Toulon" }
};
const today = new Date().toISOString().slice(0, 10);
const ogDefault = BASE + "og-image.png";

/* ---------- Page d'accueil ---------- */
const n = BOOKS.length;
const nCats = new Set(BOOKS.map((b) => b.cat)).size;
const homeTitle = `Bibliothèque de ${SITE.name} : ${n} livres résumés, idées à retenir`;
const homeDesc = `Les ${n} livres lus par ${SITE.name}, élève-ingénieur : un résumé en quatre lignes et les idées à retenir de chacun. Mental, argent, philosophie, sport, militaire, romans.`;

const homeMeta = `<title>${esc(homeTitle)}</title>
  <meta name="description" content="${esc(homeDesc)}">
  <meta name="author" content="${esc(SITE.name)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${BASE}">
  <meta property="og:site_name" content="${esc(SITE.name)} – Bibliothèque">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${BASE}">
  <meta property="og:title" content="${esc(homeTitle)}">
  <meta property="og:description" content="${esc(homeDesc)}">
  <meta property="og:image" content="${ogDefault}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Bibliothèque de ${esc(SITE.name)} : ${n} livres lus">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(homeTitle)}">
  <meta name="twitter:description" content="${esc(homeDesc)}">
  <meta name="twitter:image" content="${ogDefault}">
  ${jsonLd({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage", "@id": BASE + "#page", url: BASE, name: homeTitle, description: homeDesc, inLanguage: "fr-FR",
        isPartOf: { "@type": "WebSite", "@id": BASE + "#site", url: BASE, name: SITE.name + " – Bibliothèque", inLanguage: "fr-FR" },
        author: { "@id": BASE + "#julien" },
        mainEntity: {
          "@type": "ItemList", numberOfItems: n,
          itemListElement: BOOKS.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + "livre/" + b.id + "/", name: b.title }))
        }
      },
      person
    ]
  })}`;

const homeList = CATS.map((c) => {
  const list = BOOKS.filter((b) => b.cat === c.id);
  if (!list.length) return "";
  return `<section class="seo-cat"><h3>${esc(c.label)}</h3><ul>` +
    list.map((b) => `<li><a href="livre/${b.id}/"><strong>${esc(b.short)}</strong></a>${b.author ? " de " + esc(b.author) : ""} — ${esc(b.summary)}</li>`).join("") +
    `</ul></section>`;
}).join("");

function fillBlock(html, name, content) {
  const re = new RegExp(`(<!--SEO:${name}-->)[\\s\\S]*?(<!--/SEO:${name}-->)`);
  if (!re.test(html)) { console.error(`Marqueur <!--SEO:${name}--> introuvable dans index.html`); process.exit(1); }
  return html.replace(re, (_, a, b) => a + "\n  " + content + "\n  " + b);
}
let index = read("index.html");
index = fillBlock(index, "META", homeMeta);
index = fillBlock(index, "LIST", homeList);
write("index.html", index);

/* ---------- Une page par livre ---------- */
const keep = new Set();
const monogram = (b) => (b.short.replace(/^(le|la|les|l'|the|a|à)\s+/i, "")[0] || "").toUpperCase();

function bookPage(b) {
  const cat = catBy[b.cat] || { label: "", hue: 30 };
  const url = BASE + "livre/" + b.id + "/";
  const by = b.author ? ` de ${b.author}` : "";
  const title = `${b.short}${by} : résumé et idées à retenir`;
  const firstRetain = (b.retain || [])[0] || "";
  const desc = clip(`${b.summary} À retenir : ${firstRetain}`, 158);
  const img = b.hasCover ? BASE + "covers/" + b.id + ".jpg" : ogDefault;
  const its = intentsOf(b);
  const rel = related(b);

  const ld = [
    {
      "@context": "https://schema.org", "@type": "Book", "@id": url + "#book", url, name: b.title, inLanguage: "fr",
      ...(b.author ? { author: b.author.split(/\s&\s/).map((a) => ({ "@type": "Person", name: a })) } : {}),
      genre: cat.label, description: b.summary, keywords: (b.tags || []).map(tagLabel).join(", "),
      ...(b.isbn ? { isbn: b.isbn } : {}),
      ...(b.hasCover ? { image: img } : {}),
      mainEntityOfPage: url
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Bibliothèque", item: BASE },
        { "@type": "ListItem", position: 2, name: cat.label, item: BASE + "#etagere" },
        { "@type": "ListItem", position: 3, name: b.short, item: url }
      ]
    }
  ];

  const cover = b.hasCover
    ? `<div class="cover"><img src="../../covers/${b.id}.jpg" alt="Couverture de ${esc(b.title)}" width="400" height="600" fetchpriority="high"></div>`
    : `<div class="cover"><div class="fb" style="--h:${cat.hue}" data-l="${esc(monogram(b))}"><span class="fa">${esc(cat.label)}</span></div></div>`;

  const socials = [["GitHub", SITE.links.github], ["LinkedIn", SITE.links.linkedin], ["Portfolio", SITE.links.portfolio]]
    .filter((x) => x[1]).map((x) => `<a href="${esc(x[1])}" rel="noopener">${x[0]}</a>`).join("");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <meta name="author" content="${esc(SITE.name)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:site_name" content="${esc(SITE.name)} – Bibliothèque">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:type" content="book">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${img}">
  <meta name="twitter:card" content="${b.hasCover ? "summary" : "summary_large_image"}">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${img}">
  <meta name="theme-color" content="#0f0e0d">
  <link rel="icon" href="../../favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../../style.css">
  <script>try{var t=localStorage.getItem("jd-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
  ${ld.map(jsonLd).join("\n  ")}
</head>
<body class="bp-page">
  <nav class="nav"><div class="nav-in">
    <a class="brand" href="../../" aria-label="${esc(SITE.name)}, retour à la bibliothèque">
      <span class="brand-mark" aria-hidden="true">JD</span>
      <span class="brand-text">${esc(SITE.name)}<small>Bibliothèque</small></span>
    </a>
    <div class="nav-right"><a class="btn" href="../../#etagere">← Tous les livres</a></div>
  </div></nav>

  <main class="wrap bp" style="--hue:${cat.hue}">
    <nav class="crumbs" aria-label="Fil d'Ariane"><a href="../../">Bibliothèque</a> <span aria-hidden="true">/</span> <a href="../../#etagere">${esc(cat.label)}</a> <span aria-hidden="true">/</span> <span>${esc(b.short)}</span></nav>
    <article class="bp-grid">
      <div class="bp-cover">${cover}</div>
      <div class="bp-info">
        <p class="tag">${esc(cat.label)}</p>
        <h1>${esc(b.title)}</h1>
        ${b.author ? `<p class="b-author">de ${esc(b.author)}</p>` : ""}
        <p class="b-summary">${esc(b.summary)}</p>
        <h2>Ce que j'en retiens</h2>
        <ul class="b-retain">${(b.retain || []).map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${its.length ? `<h2>À lire si tu veux…</h2><ul class="bp-for">${its.map((i) => `<li>${esc(i.label)}</li>`).join("")}</ul>` : ""}
        <div class="b-cta">
          <a class="btn primary big" href="${esc(amazonUrl(b))}" target="_blank" rel="noopener sponsored nofollow">Voir sur Amazon <span aria-hidden="true">→</span></a>
          ${b.site ? `<a class="btn" href="${esc(b.site)}" target="_blank" rel="noopener">Site de l'auteur</a>` : ""}
          <a class="btn" href="../../#livre-${b.id}">Ouvrir dans la bibliothèque</a>
        </div>
      </div>
    </article>
    ${rel.length ? `<section class="bp-rel"><h2>Dans la même veine</h2><ul>${rel.map((o) => `<li><a href="../${o.id}/"><strong>${esc(o.short)}</strong>${o.author ? `<span>${esc(o.author)}</span>` : ""}</a></li>`).join("")}</ul></section>` : ""}
  </main>

  <footer class="footer"><div class="wrap foot-in">
    <div><strong>${esc(SITE.name)}</strong><p>Élève-ingénieur à SeaTech (Université de Toulon). Mise à jour au fil des lectures.</p>${SITE.affiliateTag ? `<p class="legal">Les liens vers Amazon sont des liens affiliés : en tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises, sans surcoût pour toi.</p>` : ""}</div>
    <div class="foot-links">${socials}</div>
  </div></footer>
</body>
</html>
`;
}

fs.mkdirSync(path.join(ROOT, "livre"), { recursive: true });
BOOKS.forEach((b) => { write(`livre/${b.id}/index.html`, bookPage(b)); keep.add(b.id); });
// Supprime les pages de livres qui n'existent plus dans books.js
for (const d of fs.readdirSync(path.join(ROOT, "livre"))) {
  if (!keep.has(d)) fs.rmSync(path.join(ROOT, "livre", d), { recursive: true, force: true });
}

/* ---------- sitemap, robots, 404, favicon ---------- */
const urls = [{ loc: BASE, pr: "1.0" }].concat(BOOKS.map((b) => ({ loc: BASE + "livre/" + b.id + "/", pr: "0.7" })));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${today}</lastmod><priority>${u.pr}</priority></url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
write(".nojekyll", "");
write("favicon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#d6ff4f"/><rect x="14" y="14" width="9" height="36" rx="2" fill="#0f0e0d"/><rect x="26" y="10" width="9" height="40" rx="2" fill="#0f0e0d"/><rect x="38" y="18" width="12" height="32" rx="2" fill="#0f0e0d" transform="rotate(8 44 34)"/></svg>\n`);
write("404.html", `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page introuvable – ${esc(SITE.name)}</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${BASE}style.css">
</head>
<body>
  <main class="wrap" style="padding:18vh 0;text-align:center">
    <p class="kicker">404</p>
    <h1 style="font-family:var(--display);font-size:clamp(2rem,6vw,3.4rem);margin:0 0 12px">Ce livre n'est pas sur l'étagère.</h1>
    <p style="color:var(--muted);margin:0 0 24px">La page a changé de place, ou n'a jamais existé.</p>
    <a class="btn primary" href="${BASE}">Retour à la bibliothèque</a>
  </main>
</body>
</html>
`);

console.log(`OK : ${n} livres, ${nCats} catégories → index.html, livre/*/index.html (${BOOKS.length}), sitemap.xml, robots.txt, 404.html`);
console.log(`Livres avec couverture locale : ${BOOKS.filter((b) => b.hasCover).length}/${n}`);
console.log(`Adresse du site utilisée : ${BASE}`);
