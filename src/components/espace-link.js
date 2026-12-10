// src/components/espace-link.js — liens qui transmettent l'espace de la page
// au formulaire visé, par l'adresse : /reserver-une-journee?espace=clichy
// (le formulaire pré-remplit la liste Espace, cf. contact-form.js).
//
// STRUCTURE (Webflow) :
//   a[data-link-espace]          lien ou bouton (prop « Attribut JS » du
//                                composant Bouton). Sur une fiche espace :
//                                slug = dernier segment de l'adresse
//                                (/espaces/clichy -> clichy)
// OPTION :
//   data-link-espace="clichy"    slug imposé (sinon celui de l'adresse)

export function initEspaceLinks(root = document) {
  const links = root.querySelectorAll("a[data-link-espace]");
  if (!links.length) return;
  const fromPage = window.location.pathname.replace(/\/$/, "").split("/").pop();
  links.forEach((link) => {
    const slug = link.getAttribute("data-link-espace").trim() || fromPage;
    const href = link.getAttribute("href");
    if (!slug || !href || href.startsWith("#")) return;
    const url = new URL(href, window.location.href);
    url.searchParams.set("espace", slug);
    link.setAttribute("href", url.pathname + url.search + url.hash);
  });
}
