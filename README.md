# Bibliothèque de Julien Dubuc

Mon site de lecture : tous les livres que j'ai lus, chacun résumé en quelques lignes, avec ce que j'en ai retenu.
Les livres se parcourent par couvertures ou sur une étagère, par catégorie, ou avec une recherche pensée pour les besoins (« calmer mon esprit », « comprendre l'argent »…).

**Site :** https://julien-dubuc.github.io/bibliotheque/

## Ce que fait le site

- **47 livres** classés en 10 catégories, chacun avec un résumé court et les idées gardées.
- **Deux vues** : couvertures (par défaut) et étagère de tranches, avec un néon par catégorie.
- **Recherche** `Ctrl K` (ou `Cmd K`, ou `/`) : titre, auteur, idée ou besoin, tolérante aux fautes de frappe.
- **Idée du jour** : une de mes idées, différente chaque jour, en une ligne en bas de l'en-tête.
- **Fiche livre** : grande couverture, résumé, idées retenues, besoins associés, livres proches, lien Amazon, navigation au clavier (← →).
- **Une page par livre** (`livre/<identifiant>/`) et **une page par thème** (`categorie/<thème>/`) pour le référencement et le partage de liens.
- Mur de couvertures animé en ouverture, couvertures en WebP, polices hébergées sur le site (aucun appel externe).
- Thème clair ou sombre, adapté au mobile.

Site statique en HTML, CSS et JavaScript, sans dépendance ni framework.

## Mettre à jour

1. Modifier `books.js` (et déposer la couverture dans `covers/<identifiant>.jpg`).
2. Si une couverture a changé : `npm install --no-save sharp` (une fois), puis `node images.mjs`.
3. `node build.mjs` : régénère les pages, le sitemap et les balises SEO.

## Auteur

**Julien Dubuc**, élève-ingénieur à SeaTech (Université de Toulon), mécatronique, double diplôme Master RISE.

[Portfolio](https://julien-dubuc.github.io/portfolio) · [GitHub](https://github.com/julien-dubuc) · [LinkedIn](https://www.linkedin.com/in/julien-dubuc14)

Les résumés et les idées sont les miens ; les couvertures appartiennent à leurs éditeurs.
