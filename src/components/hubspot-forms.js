// src/components/hubspot-forms.js — envoie aussi les formulaires Webflow à HubSpot.
//
// Webflow garde son envoi habituel (copie dans Webflow, message de succès) ;
// en parallèle, les réponses partent vers un formulaire HubSpot via l'API
// publique de soumission (aucune clé secrète : seulement l'ID du formulaire).
//
// STRUCTURE (Webflow) :
//   form[data-hubspot-form="contact"]   clé du formulaire HubSpot (voir FORMS)
//
// Champs envoyés tels quels (nom du champ Webflow = propriété HubSpot) :
//   firstname, lastname, email, phone, company
// Tous les autres champs remplis sont regroupés dans le message, une ligne par
// champ (« Espaces : Clichy, Nanterre »), suivis du message du visiteur.
// Les champs désactivés (masqués selon la demande) ne sont pas envoyés.
// (Lecture des champs : utils/form-values.js.)
//
// Le cookie hubspotutk (posé par le suivi HubSpot, seulement si le visiteur l'a
// accepté dans le bandeau cookies) relie la demande à sa visite et à son origine.
// Hors production, le message commence par « [TEST staging] ».

import { readForm } from "../utils/form-values.js";

const PORTAL_ID = "148815361";
const ENDPOINT = `https://api.hsforms.com/submissions/v3/integration/submit/${PORTAL_ID}/`;
const FORMS = {
  contact: "a9d72217-fb86-4cf3-bb7d-3c999beee8b8", // « Site v2 - Contact »
};
const DIRECT = ["firstname", "lastname", "email", "phone", "company"];
const MESSAGE = "message";
const PROD_HOSTS = ["www.workandshare.com", "workandshare.com"];

export function initHubspotForms(root = document) {
  root.querySelectorAll("form[data-hubspot-form]").forEach((form) => {
    if (form.dataset.hubspotInit) return;
    const guid = FORMS[form.getAttribute("data-hubspot-form")];
    if (!guid) return;
    form.dataset.hubspotInit = "1";
    // Le navigateur a déjà validé les champs obligatoires avant « submit »
    form.addEventListener("submit", () => send(form, guid));
  });
}

function send(form, guid) {
  const fields = [];
  const details = [];
  let message = "";

  readForm(form).forEach(({ name, label, value }) => {
    if (DIRECT.includes(name)) fields.push({ objectTypeId: "0-1", name, value });
    else if (name === MESSAGE) message = value;
    else details.push(`${label} : ${value}`);
  });

  const isProd = PROD_HOSTS.includes(location.hostname);
  const text = [isProd ? "" : "[TEST staging]", details.join("\n"), message].filter(Boolean).join("\n\n");
  if (text) fields.push({ objectTypeId: "0-1", name: MESSAGE, value: text });

  const context = { pageUri: location.href, pageName: document.title };
  const hutk = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/)?.[1];
  if (hutk) context.hutk = hutk;

  fetch(ENDPOINT + guid, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields, context }),
    keepalive: true, // l'envoi continue même si la page change
  })
    .then((res) => {
      if (!res.ok) res.text().then((body) => console.warn("[HubSpot] envoi refusé", res.status, body));
    })
    .catch((err) => console.warn("[HubSpot] envoi impossible", err));
}
