# Inventaire des URL — migration WordPress → Webflow (07/12/2026)

Domaine : `https://www.workandshare.com`. Fichier d'import : `webflow/redirections-301.csv` (colonnes `source,target`). ⚠️ L'import écrase toutes les redirections existantes de Webflow : le CSV reprend donc aussi celles déjà en place.

Sources croisées : sitemap Yoast, API REST WordPress (pages, articles, catégories, tags, médias PDF), crawl complet de l'ancien site, historique Wayback Machine, sitemap du staging Webflow, table validée du vault `work-and-share-vault` (`00-project/redirections-301.csv`, avec URL Search Console et GA4), redirections déjà configurées dans Webflow.

## 1. Ancien site → nouveau site

### Pages WordPress (21)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/bureaux-flexibles-cachan` | `/espaces/cachan` |  |
| `/telecharger-notre-plaquette-evenementielle` | `/evenementiel` |  |
| `/evenement-professionnel` | `/evenementiel` |  |
| `/bureaux-flexibles-villejuif` | `/espaces/villejuif` |  |
| `/bureaux-flexibles-saint-denis` | `/espaces/saint-denis` |  |
| `/levallois-perret-bureaux-operes` | `/espaces/levallois-perret` |  |
| `/bureaux-flexibles-val-de-fontenay` | `/espaces/val-de-fontenay` |  |
| `/work-share-la-defense-bureaux-operes` | `/espaces/la-defense` |  |
| `/work-share-business-center-eos` | `/evenementiel/issy-les-moulineaux` |  |
| `/bureaux-flexibles-suresnes` | `/espaces/suresnes` |  |
| `/evenementiel-evenements-d-entreprise` | `/evenementiel` |  |
| `/disponibilites-dans-nos-espaces` | `/espaces` |  |
| `/bureaux-flexibles-la-defense` | `/espaces/la-defense` |  |
| `/bureaux-flexibles-saint-cloud` | `/espaces/saint-cloud` |  |
| `/bureaux-flexibles-coworking` | `/bureaux-flexibles` |  |
| `/espace-coworking-nanterre` | `/espaces/nanterre` |  |
| `/espace-coworking-colombes` | `/espaces/colombes` |  |
| `/bureaux-flexibles-saint-ouen` | `/espaces/saint-ouen` |  |
| `/bureaux-flexibles-rueil-malmaison` | `/espaces/rueil-malmaison` |  |
| `/bureaux-flexibles-clichy` | `/espaces/clichy` |  |
| `/work-share-coworking` | `/` |  |

### Pages (même URL) (10)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/espaces` | `/espaces` | URL identique, pas de redirection |
| `/bureaux-flexibles` | `/bureaux-flexibles` | URL identique, pas de redirection |
| `/` | `/` | URL identique, pas de redirection |
| `/nous-contacter` | `/nous-contacter` | URL identique, pas de redirection |
| `/politique-de-cookies` | `/politique-de-cookies` | URL identique, pas de redirection |
| `/blog` | `/blog` | URL identique, pas de redirection |
| `/politique-de-confidentialite` | `/politique-de-confidentialite` | URL identique, pas de redirection |
| `/bureaux-flexibles-vs-bail-classique` | `/bureaux-flexibles-vs-bail-classique` | URL identique, pas de redirection |
| `/recrutement` | `/recrutement` | URL identique, pas de redirection |
| `/real-estate` | `/real-estate` | URL identique, pas de redirection |

### Redirections Webflow existantes (2)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/espaces/issy-les-moulineaux` | `/evenementiel/issy-les-moulineaux` | déjà en place avant l'import |
| `/en/espaces/issy-les-moulineaux` | `/en/evenementiel/issy-les-moulineaux` | déjà en place avant l'import (langue EN désactivée) |

### Articles du blog (24)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/flashoffice-work-and-share-collaboration` | `/blog/flashoffice-work-and-share-collaboration` |  |
| `/partenariat-work-and-share-ubiq` | `/blog/partenariat-work-and-share-ubiq` |  |
| `/nouvel-espace-cachan` | `/blog/nouvel-espace-cachan` |  |
| `/seminaire-dentreprise-pourquoi-lespace-change-tout` | `/blog/seminaire-dentreprise-pourquoi-lespace-change-tout` |  |
| `/croissance-sans-contrainte-flex-office` | `/blog/croissance-sans-contrainte-flex-office` |  |
| `/bureau-flexible-et-rh-lespace-de-travail-comme-outil-strategique` | `/blog/bureau-flexible-et-rh-lespace-de-travail-comme-outil-strategique` |  |
| `/bureaux-en-ile-de-france-laccessibilite-prime-sur-ladresse` | `/blog/bureaux-en-ile-de-france-laccessibilite-prime-sur-ladresse` |  |
| `/nouvel-espace-work-and-share-villejuif` | `/blog/nouvel-espace-work-and-share-villejuif` |  |
| `/work-share-ouvre-son-nouvel-espace-de-bureaux-operes-a-levallois-perret` | `/blog/work-share-ouvre-son-nouvel-espace-de-bureaux-operes-a-levallois-perret` |  |
| `/organiser-une-summer-party-dentreprise-inoubliable-chez-work-share` | `/blog/organiser-une-summer-party-dentreprise-inoubliable-chez-work-share` |  |
| `/un-environnement-de-travail-pense-pour-la-productivite-lexperience-work-share` | `/blog/un-environnement-de-travail-pense-pour-la-productivite-lexperience-work-share` |  |
| `/les-coworking-managers-lame-de-work-share` | `/blog/les-coworking-managers-lame-de-work-share` |  |
| `/boostez-votre-productivite-avec-un-environnement-de-travail-adapte-chez-work-share` | `/blog/boostez-votre-productivite-avec-un-environnement-de-travail-adapte-chez-work-share` |  |
| `/ouverture-espace-coworking-val-de-fontenay` | `/blog/ouverture-espace-coworking-val-de-fontenay` |  |
| `/le-secret-de-la-convivialite-chez-work-share-nos-espaces-partages` | `/blog/le-secret-de-la-convivialite-chez-work-share-nos-espaces-partages` |  |
| `/notre-vision-du-coworking-bien-plus-quun-espace-partage` | `/blog/notre-vision-du-coworking-bien-plus-quun-espace-partage` |  |
| `/analyse-du-marche-de-limmobilier-de-bureaux-en-ile-de-france-quelles-opportunites-pour-le-monde-du-coworking` | `/blog/analyse-du-marche-de-limmobilier-de-bureaux-en-ile-de-france-quelles-opportunites-pour-le-monde-du-coworking` |  |
| `/les-avantages-du-coworking-pour-les-pme` | `/blog/les-avantages-du-coworking-pour-les-pme` |  |
| `/comment-sont-concus-les-espaces-work-share` | `/blog/comment-sont-concus-les-espaces-work-share` |  |
| `/nouvel-espace-de-bureaux-flexibles-coworking-et-evenementiel-dans-le-92-decouvrez-work-share-a-suresnes` | `/blog/nouvel-espace-de-bureaux-flexibles-coworking-et-evenementiel-dans-le-92-decouvrez-work-share-a-suresnes` |  |
| `/organisez-vos-evenements-professionnels-avec-work-share` | `/blog/organisez-vos-evenements-professionnels-avec-work-share` |  |
| `/presentation-de-nos-offres-de-bureaux-flexibles-et-de-coworking` | `/blog/presentation-de-nos-offres-de-bureaux-flexibles-et-de-coworking` |  |
| `/lhistoire-de-work-share` | `/blog/lhistoire-de-work-share` |  |
| `/decouvrir-work-share` | `/blog/decouvrir-work-share` |  |

### Anciennes URL (historique) (39)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/espace-clichy` | `/espaces/clichy` |  |
| `/clichy-bateliers` | `/espaces/clichy` |  |
| `/work-share-clichy-2` | `/espaces/clichy` |  |
| `/espace-coworking-val-de-fontenay` | `/espaces/val-de-fontenay` |  |
| `/notre-offre-evenementielle` | `/evenementiel` |  |
| `/evenementiel-2` | `/evenementiel` |  |
| `/nous-contacter-evenement` | `/nous-contacter` |  |
| `/nous-contacter-bureaux` | `/nous-contacter` |  |
| `/nous-contacter-travaux` | `/real-estate` |  |
| `/work-share-la-defense` | `/espaces/la-defense` |  |
| `/work-share-la-defense-2` | `/espaces/la-defense` |  |
| `/espace-coworking-la-defense` | `/espaces/la-defense` |  |
| `/espace-coworking-rueil-malmaison-colmar` | `/espaces/rueil-malmaison` |  |
| `/rueil-malmaison-colmar` | `/espaces/rueil-malmaison` |  |
| `/rueil-malmaison-bis` | `/espaces/rueil-malmaison` |  |
| `/espace-coworking-saint-cloud` | `/espaces/saint-cloud` |  |
| `/work-share-saint-cloud` | `/espaces/saint-cloud` |  |
| `/espace-coworking-saint-ouen-arago` | `/espaces/saint-ouen` |  |
| `/saint-ouen-arago` | `/espaces/saint-ouen` |  |
| `/espace-coworking-suresnes` | `/espaces/suresnes` |  |
| `/work-share-suresnes` | `/espaces/suresnes` |  |
| `/saint-denis-pleyel` | `/espaces/saint-denis` |  |
| `/colombes` | `/espaces/colombes` |  |
| `/nanterre` | `/espaces/nanterre` |  |
| `/flex-office-coworking` | `/bureaux-flexibles` |  |
| `/nos-espaces-work-share-new-map` | `/espaces` |  |
| `/o65-paris` | `/espaces` | espace Paris 18 fermé |
| `/o65-paris-bureaux-flexibles` | `/espaces` |  |
| `/coworking-flexible-paris-18-o65paris` | `/espaces` |  |
| `/decouvrez-o65paris-des-bureaux-flexibles-et-responsables-au-coeur-de-paris-18` | `/espaces` |  |
| `/daumesnil` | `/espaces` | espace Paris 12 fermé |
| `/daumesnil-bureau-opere` | `/espaces` |  |
| `/ternes-paris-8` | `/espaces` | espace Paris 8 fermé |
| `/work-share-ordener` | `/espaces` | espace Paris 18 fermé |
| `/bureaux-la-defense` | `/espaces/la-defense` |  |
| `/evenementiel-entreprise` | `/evenementiel` |  |
| `/evenements-professionnels` | `/evenementiel` |  |
| `/politique-de-` | `/politique-de-confidentialite` |  |
| `/index.html` | `/` |  |

### Fichiers PDF (12)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/wp-content/uploads/2026/06/Le-Guide-Multisites-2026-Work-Share.pdf` | `/espaces` |  |
| `/wp-content/uploads/2026/05/Le-Guide-Multisite-2026-Work-Share-2.pdf` | `/espaces` |  |
| `/wp-content/uploads/2026/07/Work-Share-Saint-Denis-Offre-evenementielle-1.pdf` | `/evenementiel/saint-denis` |  |
| `/wp-content/uploads/2025/04/Nouvelle-Brochure-traiteur.pdf` | `/evenementiel` |  |
| `/wp-content/uploads/2026/10/Parrainage.pdf` | `/nous-contacter` |  |
| `/wp-content/uploads/2026/02/WS-NANTERRE-Delta-surfaces.pdf` | `/espaces/nanterre` |  |
| `/wp-content/uploads/2026/02/1.-Plan-Saint-Cloud-MAJ-2-1-1.pdf` | `/espaces/saint-cloud` |  |
| `/wp-content/uploads/2026/02/PLEYEL-PLAN-residents.pdf` | `/espaces/saint-denis` |  |
| `/wp-content/uploads/2026/02/WS-Rueil-Spaceplanning-RDCR1R2.pdf` | `/espaces/rueil-malmaison` |  |
| `/wp-content/uploads/2026/02/2023-03-20_WS-LA-DEFENSE-plan-signaletique.pdf` | `/espaces/la-defense` |  |
| `/wp-content/uploads/2025/04/2025-03-24_FRANKLIN-R7_VDEF.pdf` | `/espaces/la-defense` |  |
| `/wp-content/uploads/2024/08/Les-regles-generales-dutilisation-et-de-vie-de-nos-espaces-Work-Share-La-Defense-Franklin.pdf` | `/espaces/la-defense` |  |

### Règles génériques WordPress (21)

| Ancienne URL | Nouvelle URL | Note |
|---|---|---|
| `/category` | `/blog` |  |
| `/category/(.*)` | `/blog` |  |
| `/tag` | `/blog` |  |
| `/tag/(.*)` | `/blog` |  |
| `/author` | `/blog` |  |
| `/author/(.*)` | `/blog` |  |
| `/blog/page/(.*)` | `/blog` |  |
| `/page/(.*)` | `/` |  |
| `/2024/(.*)` | `/blog` |  |
| `/2025/(.*)` | `/blog` |  |
| `/2026/(.*)` | `/blog` |  |
| `/feed` | `/blog` |  |
| `/feed/(.*)` | `/blog` |  |
| `/comments/feed` | `/blog` |  |
| `/sitemap_index.xml` | `/sitemap.xml` |  |
| `/post-sitemap.xml` | `/sitemap.xml` |  |
| `/page-sitemap.xml` | `/sitemap.xml` |  |
| `/wp-login.php` | `/` |  |
| `/wp-admin` | `/` |  |
| `/wp-admin/(.*)` | `/` |  |
| `/wp-content/uploads/(.*)` | `/espaces` | catch-all (à mettre APRÈS les PDF) |

### Non redirigées (volontairement)

- `/comparateur` : existait déjà sur l'ancien site (hors sitemap WordPress), même URL sur le nouveau.
- `/bureaux-flexibles-vs-bail-classique` : URL conservée (ADR-008) — **la page doit être publiée dans Webflow** (en brouillon au 07/12). Ses boutons mènent à `/comparateur` et `/nous-contacter/?motif=visite`.
- `/?p=1234`, `/blog/?as_category=…` : les paramètres sont ignorés, on tombe sur `/` ou `/blog`.
- Pages de démo Divi déjà en 404 (`/a-standard-post`, `/an-audio-post`, `/bonjour-tout-le-monde`, `/introducing-stack-for-enterprise`, `/divi-login-designer`, `/article-exemple-pour-la-team-ws`, `/60`…) : sans valeur.
- ~200 PDF de la médiathèque (dispos hebdo `SU-45.pdf`, `09-ALL.pdf`…) : couverts par la règle `/wp-content/uploads/(.*)` → `/espaces`.
- `/wp-json/…`, `/xmlrpc.php`, fichiers des thèmes et plugins : techniques.

### Écart avec le vault

- EOS : l'ADR-011 visait `/espaces/issy-les-moulineaux`, mais Webflow redirige cette page vers `/evenementiel/issy-les-moulineaux` : la 301 d'EOS va directement à la cible finale (un seul saut).
- Plaquette : redirigée dès la mise en prod vers `/evenementiel` (la page de campagne n'existe pas dans Webflow), choix d'Axel le 07/12.

## 2. Nouveau site (69 URL publiques, FR)

La langue EN est désactivée dans Webflow (ADR-007 : anglais en phase 2) : aucune URL `/en/…` publiée.

- `/`
- `/espaces`
- `/bureaux-flexibles`
- `/evenementiel`
- `/nous-contacter`
- `/blog`
- `/mentions-legales`
- `/politique-de-confidentialite`
- `/politique-de-cookies`
- `/recrutement`
- `/comparateur`
- `/real-estate`
- `/evenementiel/cachan`
- `/evenementiel/clichy`
- `/evenementiel/colombes`
- `/evenementiel/issy-les-moulineaux`
- `/evenementiel/la-defense`
- `/evenementiel/levallois-perret`
- `/evenementiel/nanterre`
- `/evenementiel/rueil-malmaison`
- `/evenementiel/saint-cloud`
- `/evenementiel/saint-denis`
- `/evenementiel/saint-ouen`
- `/evenementiel/suresnes`
- `/evenementiel/val-de-fontenay`
- `/evenementiel/villejuif`
- `/espaces/antony`
- `/espaces/boulogne-billancourt`
- `/espaces/cachan`
- `/espaces/clichy`
- `/espaces/colombes`
- `/espaces/gentilly`
- `/espaces/la-defense`
- `/espaces/levallois-perret`
- `/espaces/montreuil`
- `/espaces/nanterre`
- `/espaces/rueil-malmaison`
- `/espaces/saint-cloud`
- `/espaces/saint-denis`
- `/espaces/saint-ouen`
- `/espaces/suresnes`
- `/espaces/val-de-fontenay`
- `/espaces/villejuif`
- `/blog/analyse-du-marche-de-limmobilier-de-bureaux-en-ile-de-france-quelles-opportunites-pour-le-monde-du-coworking`
- `/blog/boostez-votre-productivite-avec-un-environnement-de-travail-adapte-chez-work-share`
- `/blog/bureau-flexible-et-rh-lespace-de-travail-comme-outil-strategique`
- `/blog/bureaux-en-ile-de-france-laccessibilite-prime-sur-ladresse`
- `/blog/comment-sont-concus-les-espaces-work-share`
- `/blog/croissance-sans-contrainte-flex-office`
- `/blog/decouvrir-work-share`
- `/blog/flashoffice-work-and-share-collaboration`
- `/blog/le-secret-de-la-convivialite-chez-work-share-nos-espaces-partages`
- `/blog/les-avantages-du-coworking-pour-les-pme`
- `/blog/les-coworking-managers-lame-de-work-share`
- `/blog/lhistoire-de-work-share`
- `/blog/notre-vision-du-coworking-bien-plus-quun-espace-partage`
- `/blog/nouvel-espace-cachan`
- `/blog/nouvel-espace-de-bureaux-flexibles-coworking-et-evenementiel-dans-le-92-decouvrez-work-share-a-suresnes`
- `/blog/nouvel-espace-work-and-share-villejuif`
- `/blog/nouvelle-da`
- `/blog/organiser-une-summer-party-dentreprise-inoubliable-chez-work-share`
- `/blog/organisez-vos-evenements-professionnels-avec-work-share`
- `/blog/ouverture-espace-coworking-val-de-fontenay`
- `/blog/partenariat-work-and-share-ubiq`
- `/blog/presentation-de-nos-offres-de-bureaux-flexibles-et-de-coworking`
- `/blog/seminaire-dentreprise-pourquoi-lespace-change-tout`
- `/blog/un-environnement-de-travail-pense-pour-la-productivite-lexperience-work-share`
- `/blog/work-share-ouvre-son-nouvel-espace-de-bureaux-operes-a-levallois-perret`
- `/bureaux-flexibles-vs-bail-classique` (à publier ce soir)

Hors sitemap : `/404`, `/401`. En brouillon : `/ui-kit`, `/static-template-slug-…`. Redirigée : `/espaces/issy-les-moulineaux` (encore présente dans le sitemap Webflow, à exclure).
