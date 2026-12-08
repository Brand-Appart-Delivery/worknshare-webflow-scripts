// src/components/form-page.js — adresse de la page jointe aux formulaires.
//
// Le webhook Webflow « Form submission » ne transmet pas la page d'envoi. n8n
// en a besoin pour savoir si l'envoi vient de la production (workandshare.com)
// ou du staging (work-share.webflow.io), et pour l'afficher dans les e-mails
// internes. À l'envoi, l'adresse part donc dans un champ caché « page »
// (domaine + chemin, sans paramètres : ni gclid ni utm).
//
// AUTOMATIQUE (rien à poser dans Webflow) : tous les formulaires Webflow, sauf
// la recherche du site. Le champ caché porte data-form-internal : il n'apparaît
// ni dans les récaps après envoi ni dans le message HubSpot (utils/form-values.js).

const FIELD = "page";

export function initFormPage() {
  if (document.documentElement.dataset.formPageInit) return;
  document.documentElement.dataset.formPageInit = "1";

  // En capture sur le document : le champ est en place avant l'envoi de Webflow
  document.addEventListener("submit", onSubmit, true);
}

function onSubmit(e) {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  // Formulaires Webflow seulement, pas la recherche du site
  if (!form.hasAttribute("data-wf-element-id") || form.matches('[role="search"], [data-search-form]')) return;

  let input = form.querySelector(`input[name="${FIELD}"][data-form-internal]`);
  if (!input) {
    input = document.createElement("input");
    input.type = "hidden";
    input.name = FIELD;
    input.setAttribute("data-form-internal", "");
    form.appendChild(input);
  }
  input.value = location.origin + location.pathname;
}
