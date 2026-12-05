// src/components/form-gclid.js — identifiant de clic Google Ads (gclid) joint
// aux formulaires, pour relier une demande à la publicité qui l'a amenée.
//
// Google Ads ajoute ?gclid=… à l'adresse de la page d'arrivée. À l'envoi d'un
// formulaire Webflow, le gclid part dans un champ caché « gclid » ; n8n l'écrit
// dans le Google Sheet « Forminator > Gclid » (import des conversions Google
// Ads, rapports Rex).
//
// Consentement (bandeau cookies, service « Google » ws_google, cookies.js) :
//   - accepté : le gclid est gardé 90 jours (localStorage), pour une demande
//     faite lors d'une visite suivante ;
//   - refusé ou pas encore choisi : rien n'est stocké, le gclid ne sert que
//     tant que le visiteur reste sur la page d'arrivée.
//   Consentement retiré : le gclid gardé est effacé.
//
// AUTOMATIQUE (rien à poser dans Webflow) : tous les formulaires Webflow, sauf
// la recherche du site. Le champ caché porte data-form-internal : il n'apparaît
// ni dans les récaps après envoi ni dans le message HubSpot (utils/form-values.js).

import { hasConsent } from "./cookies.js";

const FIELD = "gclid";
const STORAGE_KEY = "wns-gclid";
const MAX_AGE = 90 * 24 * 60 * 60 * 1000; // 90 jours, comme le cookie Google Ads
const SERVICE = "ws_google";
const VALID = /^[A-Za-z0-9_-]{10,200}$/;

// gclid lu dans l'adresse de la page (sert même sans consentement)
let fromUrl = "";

export function initFormGclid() {
  if (document.documentElement.dataset.gclidInit) return;
  document.documentElement.dataset.gclidInit = "1";

  const param = (new URLSearchParams(location.search).get(FIELD) || "").trim();
  if (VALID.test(param)) fromUrl = param;

  if (hasConsent(SERVICE)) {
    if (fromUrl) save(fromUrl);
  } else {
    clear(); // consentement refusé ou retiré : rien ne reste stocké
  }

  // Choix fait (ou changé) dans le bandeau pendant la visite
  document.addEventListener("tac.consent_updated", () => {
    if (!hasConsent(SERVICE)) clear();
    else if (fromUrl) save(fromUrl);
  });

  // En capture sur le document : avant l'envoi de Webflow et les autres
  // écouteurs (HubSpot, récap), le champ caché est donc déjà à jour
  document.addEventListener("submit", onSubmit, true);
}

function onSubmit(e) {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  // Formulaires Webflow seulement, pas la recherche du site
  if (!form.hasAttribute("data-wf-element-id") || form.matches('[role="search"], [data-search-form]')) return;

  const value = currentGclid();
  let input = form.querySelector(`input[name="${FIELD}"][data-form-internal]`);
  if (!value) {
    input?.remove();
    return;
  }
  if (!input) {
    input = document.createElement("input");
    input.type = "hidden";
    input.name = FIELD;
    input.setAttribute("data-form-internal", "");
    form.appendChild(input);
  }
  input.value = value;
}

// gclid de la page, sinon celui gardé (si consentement et moins de 90 jours)
function currentGclid() {
  if (fromUrl) return fromUrl;
  if (!hasConsent(SERVICE)) return "";
  try {
    const { value, time } = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    if (VALID.test(value || "") && Date.now() - time < MAX_AGE) return value;
    clear(); // trop ancien ou illisible : effacé
  } catch (err) {
    // stockage indisponible ou illisible : pas de gclid
  }
  return "";
}

function save(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ value, time: Date.now() }));
  } catch (err) {
    // navigation privée stricte : le gclid de la page suffit
  }
}

function clear() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // rien à effacer
  }
}
