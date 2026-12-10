// src/index.js — point d'entrée du bundle (compilé en /main.js).
//
// Chaque module exporte initXxx(root = document) et ne fait rien si sa
// section est absente de la page. L'ordre compte :
//   - transformations du contenu CMS (rich text, embeds) avant tout ce qui
//     lit l'article ;
//   - animations et sections épinglées en dernier, mesurées sur la mise en
//     page finale.
// Ajouter une fonctionnalité : créer son fichier, l'importer ici, l'appeler.

import { onReady } from "./utils/on-ready.js";
import { initCore } from "./core/core.js";
import { initCollapses } from "./components/collapse.js";
import { initNav } from "./components/nav.js";
import { initFooter } from "./components/footer.js";
import { initLangSelects } from "./components/lang-select.js";
import { initContactFloat } from "./components/contact-float.js";
import { initFormulas } from "./components/formula.js";
import { initCompare } from "./components/compare.js";
import { initSliders } from "./components/slider.js";
import { initPhotoSliders } from "./components/photo-slider.js";
import { initRoomsFilters } from "./components/rooms-filter.js";
import { initRoomDetails } from "./components/room-details.js";
import { initCounters } from "./animations/counter.js";
import { initReveal } from "./animations/reveal.js";
import { initParallax } from "./animations/parallax.js";
import { initCardsStack } from "./animations/cards-stack.js";
import { initStackReveal } from "./animations/stack-reveal.js";
import { initBentoReveal } from "./animations/bento-reveal.js";
import { initStars } from "./animations/stars.js";
import { initRatings } from "./components/rating.js";
import { initDates } from "./content/dates.js";
import { initElision } from "./content/elision.js";
import { initCookies } from "./components/cookies.js";
import { initWiden } from "./animations/widen.js";
import { initExpand } from "./animations/expand.js";
import { initHeroVideo } from "./components/hero-video.js";
import { initBackgroundVideos } from "./components/background-video.js";
import { initHeroIntro } from "./animations/hero-intro.js";
import { initSpacesMap } from "./components/spaces-map.js";
import { initSpaceMaps } from "./components/space-map.js";
import { initSpaceGalleries } from "./components/space-gallery.js";
import { initVisitForms } from "./components/visit-form.js";
import { initSpaceSearch } from "./components/space-search.js";
import { initTocs } from "./components/toc.js";
import { initCardLinks } from "./components/card-link.js";
import { initZoomScale } from "./animations/zoom-scale.js";
import { initComparateur } from "./components/comparateur.js";
import { initComparatorBanners } from "./components/comparator-banner.js";
import { initBlogFilters } from "./components/blog-filter.js";
import { initPaginations } from "./components/pagination.js";
import { initContactForms } from "./components/contact-form.js";
import { initFormSteps } from "./components/form-steps.js";
import { initEspaceLinks } from "./components/espace-link.js";
import { initDevisForms } from "./components/devis-form.js";
import { initHubspotForms } from "./components/hubspot-forms.js";
import { initFormSuccess } from "./components/form-success.js";
import { initFormNoRedirect } from "./components/form-no-redirect.js";
import { initFormGclid } from "./components/form-gclid.js";
import { initFormPage } from "./components/form-page.js";
import { initEmailGuard } from "./components/email-guard.js";
import { initFormLabels } from "./utils/form-labels.js";
import { initCmsSelectOptions } from "./components/cms-select-options.js";
import { initPhoneFields } from "./components/phone-field.js";
import { initTextareaAutosize } from "./components/textarea-autosize.js";
import { initHouseShapes } from "./components/house-shape.js";
import { initCustomSelects } from "./components/custom-select.js";
import { initDatePickers } from "./components/date-picker.js";
import { initMiniMaps } from "./components/mini-map.js";
import { initLinePills } from "./components/line-pills.js";
import { initPageSchema } from "./schema/page-schema.js";
import { initCmsLinks } from "./utils/cms-links.js";
import { initCmsUnwrap } from "./utils/cms-unwrap.js";
import { initCmsIcons } from "./utils/cms-icon.js";
import { initLogoStrips } from "./components/logo-strip.js";
import { isReturnVisit } from "./utils/visit.js";
import { initAnalytics } from "./utils/analytics.js";

// Note la visite tout de suite (première page de l'onglet ou non), même sans
// hero : sert à l'accueil et à la nav des pages suivantes (utils/visit.js).
isReturnVisit();

// Bandeau cookies le plus tôt possible : mode consentement Google « refusé »
// avant tout traceur, puis tarteaucitron (components/cookies.js)
initCookies();

onReady(() => {
  initCore();
  initNav();
  initHeroIntro();
  initHeroVideo(); // tôt : le hero est la première chose visible
  initBackgroundVideos(); // autres vidéos de fond : pause si mouvement réduit ou hors écran
  initFooter();
  initLangSelects(); // footer : sélecteur de langue (liste Webflow -> menu)
  initContactFloat(); // footer : bouton flottant de contact, visible après le hero
  initDates(); // dates CMS en français (« 23 septembre 2024 »)
  initElision(); // « Près d’Antony » (élision devant un nom de ville)
  initCollapses();
  initTocs(); // sommaires (article, pages légales) : avant les animations
  initCmsIcons(); // icône des pastilles CMS [data-ico] (ex. Pictogramme des Services)
  initCmsUnwrap(); // listes CMS [data-cms-unwrap] fondues dans leur grille (avant sliders et bento)
  initLogoStrips(); // bandeau logos clients : copie de la liste CMS pour la boucle
  initCmsLinks(); // liens des cartes CMS imbriquées (avant les cartes cliquables)
  initCardLinks();
  initEspaceLinks(); // liens [data-link-espace] : ?espace=<slug de la fiche>
  initZoomScale(); // zoom des photos au survol : même agrandissement en px partout
  initLinePills(); // pastilles de lignes (couleur selon la ligne)
  initPageSchema(); // JSON-LD : fil d'Ariane et FAQ de la page
  initComparateur(); // page /comparateur : charge son propre JS et CSS
  initComparatorBanners(); // bandeau qui pré-remplit le comparateur
  initBlogFilters(); // page Blog : filtre par rubrique
  initPaginations(); // listes CMS paginées (blog)
  initEmailGuard(); // e-mails jetables / bidon refusés, fautes de frappe corrigées (avant tout écouteur d'envoi)
  initFormLabels(); // libellés reliés à leurs champs (tous les formulaires)
  initCmsSelectOptions(); // listes d'espaces remplies depuis le CMS (avant les pré-remplissages)
  initContactForms(); // page Nous contacter
  initFormSteps(); // formulaires en étapes [data-form-steps] (après les pré-remplissages)
  initDevisForms(); // formulaire de devis (Événementiel + pages lieux)
  initHubspotForms(); // formulaires [data-hubspot-form] : copie envoyée à HubSpot
  initFormSuccess(); // formulaires [data-form-success] : succès + récap comme la page Contact
  initFormNoRedirect(); // formulaires [data-form-no-redirect] : succès Webflow, pas de redirection
  initFormGclid(); // gclid Google Ads joint aux formulaires (gardé 90 jours si consentement Google)
  initFormPage(); // adresse de la page jointe aux formulaires (n8n : production ou staging)
  initAnalytics(); // statistiques Plausible : formulaires envoyés, appels, clics [data-track]
  initHouseShapes(); // formes maison aux angles arrondis
  initFormulas();
  initCompare();
  initSliders();
  initPhotoSliders();
  initRoomsFilters(); // pages lieux : filtre « Combien serez-vous ? »
  initRoomDetails(); // pages lieux : détail « Voir la salle »
  initCounters();
  initReveal();
  initParallax(); // image du haut des articles
  initCardsStack();
  initStackReveal(); // cartes empilées qui se dévoilent au scroll
  initBentoReveal();
  initRatings(); // étoiles remplies selon la note (avant l'animation des étoiles)
  initStars(); // après le bento : lit le délai de chaque carte
  initWiden();
  initExpand();
  // Carte avant la recherche : la recherche envoie ses événements au module carte
  initSpacesMap();
  initSpaceMaps();
  initSpaceGalleries();
  initVisitForms();
  initSpaceSearch();
  initMiniMaps(); // carte du mega menu « Nos espaces »
  initDatePickers(); // champs date des formulaires : calendrier du site
  initPhoneFields(); // champs téléphone : indicatif + mise en forme (avant les listes)
  initTextareaAutosize(); // zones de texte : hauteur qui suit le texte
  initCustomSelects(); // en dernier : lit les valeurs pré-remplies des formulaires
});

console.log(`%c[Work'n'Share] main.js — build ${__BUILD_DATE__}`, "color:#7dd3fc");
