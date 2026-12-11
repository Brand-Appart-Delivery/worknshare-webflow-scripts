// src/utils/analytics.js — événements Plausible (statistiques sans cookie).
//
// Le script Plausible est chargé par le head code Webflow, en prod seulement
// (webflow/head-code.html). Ici : les actions utiles envoyées comme
// événements, à déclarer en « Goals » dans Plausible pour les suivre.
// Sur le staging et en local, rien n'est envoyé : affichage dans la console.
//
// Jamais de donnée personnelle : pas de nom, e-mail, téléphone ni texte libre.
//
// AUTOMATIQUE (rien à poser dans Webflow) :
//   « Demande de visite »   formulaire de visite envoyé (props : espace)
//   « Demande de devis »    formulaire de devis envoyé (props : format, lieu, espace)
//   « Contact »             formulaire de la page Contact (props : motif, espace)
//   « Formulaire envoyé »   tout autre formulaire Webflow
//                           (toujours la prop formulaire = nom du form Webflow)
//   « Appel »               clic sur un lien tel: (props : espace sur une page espace)
//   « E-mail »              clic sur un lien mailto:
//   « Bouton Nous contacter » clic dans le bouton flottant [data-contact-float]
//   « Comparateur utilisé » premier réglage dans le comparateur [data-comparateur]
//   « Recherche d'espace »  suggestion choisie (envoyé par space-search.js)
//
// OPTIONS (attributs posés dans Webflow) :
//   [data-track="Nom"]        clic sur l'élément -> événement « Nom »
//     data-track-xxx="valeur" props jointes (ex. data-track-espace="Clichy")
//   form[data-track="Nom"]    remplace le nom de l'événement du formulaire
//   [data-404]                sur la page 404 : événement « 404 » (prop path)

import { labelText } from "./form-labels.js";

// Champs de formulaire envoyés en props (choix dans des listes, jamais saisis)
const FORM_PROPS = ["motif", "besoin", "espace", "lieu", "format"];

const isStaging = () => /(^localhost$|^127\.0\.0\.1$|\.webflow\.io$)/.test(location.hostname);

// Envoie un événement. props : valeurs texte courtes, vides ignorées.
export function track(name, props = {}) {
  const clean = {};
  Object.entries(props).forEach(([key, value]) => {
    const text = String(value ?? "").trim();
    if (text) clean[key] = text.slice(0, 200);
  });
  if (isStaging()) {
    console.log("[Plausible] (staging, non envoyé)", name, clean);
    return;
  }
  if (typeof window.plausible !== "function") return;
  window.plausible(name, Object.keys(clean).length ? { props: clean } : undefined);
}

export function initAnalytics(root = document) {
  if (document.documentElement.dataset.analyticsInit) return;
  document.documentElement.dataset.analyticsInit = "1";

  root.querySelectorAll("form").forEach(watchForm);
  document.addEventListener("submit", onSubmit, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("change", onComparateur, true);

  if (root.querySelector("[data-404]")) track("404", { path: location.pathname });
}

// ---------- Formulaires ----------

// Réponses lues à l'envoi (Webflow vide le formulaire après le succès)
const pending = new WeakMap();

function onSubmit(e) {
  const form = e.target;
  if (!(form instanceof HTMLFormElement) || form.closest("[data-search]")) return;
  const props = { formulaire: form.dataset.name || form.name || "" };
  FORM_PROPS.forEach((name) => {
    const value = readChoice(form, name);
    if (value) props[name] = value;
  });
  pending.set(form, { name: formEvent(form), props });
}

// Événement envoyé seulement quand Webflow affiche son message de succès
function watchForm(form) {
  const done = form.parentElement?.querySelector(".w-form-done");
  if (!done) return;
  new MutationObserver(() => {
    const data = pending.get(form);
    if (!data || getComputedStyle(done).display === "none") return;
    pending.delete(form);
    track(data.name, data.props);
  }).observe(done, { attributes: true, attributeFilter: ["style", "class"] });
}

function formEvent(form) {
  if (form.dataset.track) return form.dataset.track;
  if (form.matches("[data-contact-form]")) return "Contact";
  const kind = form.getAttribute("data-form-success");
  if (kind === "visite" || form.closest("[data-visit-form]")) return "Demande de visite";
  if (kind === "devis" || form.matches('[data-form="devis"]')) return "Demande de devis";
  return "Formulaire envoyé";
}

// Valeur affichée d'un choix (option, pastille, champ caché), plusieurs
// valeurs séparées par des virgules
function readChoice(form, name) {
  const fields = [...form.querySelectorAll(`[name="${name}"]`)].filter((f) => !f.disabled);
  const values = fields.flatMap((f) => {
    if (f.tagName === "SELECT") return [...f.selectedOptions].filter((o) => o.value).map((o) => o.text.trim());
    if (f.type === "radio" || f.type === "checkbox") {
      return f.checked ? [labelText(f.closest("label")) || f.value] : [];
    }
    return f.type === "hidden" || f.type === "text" ? [f.value.trim()] : [];
  });
  return values.filter(Boolean).join(", ");
}

// ---------- Clics ----------

function onClick(e) {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;

  const tagged = target.closest("[data-track]:not(form)");
  if (tagged) return track(tagged.dataset.track, propsOf(tagged));

  const link = target.closest("a[href]");
  const href = link?.getAttribute("href") || "";
  if (href.startsWith("tel:")) {
    const space = link.closest("[data-visit-form]")?.getAttribute("data-visit-name");
    return track("Appel", { espace: space });
  }
  if (href.startsWith("mailto:")) return track("E-mail");

  if (target.closest("[data-contact-float] a, [data-contact-float] button")) {
    track("Bouton Nous contacter");
  }
}

// data-track-espace="Clichy" -> { espace: "Clichy" }
function propsOf(el) {
  const props = {};
  [...el.attributes].forEach(({ name, value }) => {
    if (name.startsWith("data-track-")) props[name.slice(11)] = value;
  });
  return props;
}

// ---------- Comparateur ----------

let comparateurUsed = false;
function onComparateur(e) {
  if (comparateurUsed || !(e.target instanceof Element) || !e.target.closest("[data-comparateur]")) return;
  comparateurUsed = true;
  track("Comparateur utilisé");
}
