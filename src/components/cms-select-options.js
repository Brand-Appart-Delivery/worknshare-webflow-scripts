// src/components/cms-select-options.js — listes déroulantes des formulaires
// remplies depuis le CMS : un nouvel espace / lieu ajouté dans le CMS apparaît
// tout seul dans la liste (plus d'options saisies à la main dans Webflow).
//
// STRUCTURE (Webflow) :
//   select[data-select-options="lieux"]      liste du formulaire. Ses options
//                                            sont remplacées, sauf l'option vide
//                                            « Choisir… » (texte d'attente)
//   [data-select-options-source="lieux"]     Collection List CMS, dans le formulaire
//                                            ou ailleurs dans la page. Lui poser la
//                                            classe Webflow « hidden » (display none)
//                                            pour la cacher aussi dans le Designer,
//                                            jamais le réglage Visibility (il retire
//                                            la liste du HTML publié). _forms.scss
//                                            la cache aussi, par sécurité.
//     [data-select-option="clichy"]          élément de la liste : valeur envoyée
//                                            (slug CMS) ; texte = libellé affiché
//                                            (nom CMS)
// OPTIONS (sur le select) :
//   data-select-preset="page"                choisit l'option dont la valeur est
//                                            le dernier segment de l'adresse
//                                            (/evenementiel/clichy -> clichy)
//   data-select-extra="indifferent"          option ajoutée à la fin : valeur, libellé
//                                            t("select.indifferent") (FR / EN).
//                                            Libellé fixe possible : "valeur:libellé"
//
// Texte d'attente par défaut de Webflow (« Select one... ») : remplacé par
// t("select.choose").
//
// À lancer AVANT les pré-remplissages (contact, devis, visite) et custom-select.js.

import { t } from "../utils/i18n.js";

export function initCmsSelectOptions(root = document) {
  root.querySelectorAll("select[data-select-options]").forEach(fillSelect);
}

function fillSelect(select) {
  if (select.dataset.cmsOptions) return;
  const key = select.getAttribute("data-select-options");
  const source =
    select.form?.querySelector(`[data-select-options-source="${key}"]`) ||
    document.querySelector(`[data-select-options-source="${key}"]`);
  if (!source) return;

  // Éléments CMS (une fois chacun, dans l'ordre de la Collection List)
  const seen = new Set();
  const items = [...source.querySelectorAll("[data-select-option]")]
    .map((el) => ({
      value: el.getAttribute("data-select-option").trim(),
      text: (el.getAttribute("data-select-label") || el.textContent).trim(),
    }))
    .filter(({ value, text }) => value && text && !seen.has(value) && seen.add(value));
  if (!items.length) return;
  select.dataset.cmsOptions = "1";

  // Option vide « Choisir… » gardée, les autres remplacées
  const empty = [...select.options].find((o) => !o.value);
  if (empty && /^select one/i.test(empty.text.trim())) empty.text = t("select.choose");
  select.innerHTML = "";
  if (empty) select.add(empty);
  items.forEach(({ value, text }) => select.add(new Option(text, value)));

  const extra = select.getAttribute("data-select-extra");
  if (extra) {
    const [value, ...label] = extra.split(":");
    const key = `select.${value.trim()}`;
    const text = label.join(":").trim() || (t(key) !== key ? t(key) : value.trim());
    select.add(new Option(text, value.trim()));
  }

  // Pré-réglage sur la page courante (/evenementiel/clichy)
  if (select.getAttribute("data-select-preset") === "page") {
    const slug = location.pathname.replace(/\/$/, "").split("/").pop();
    if (items.some((i) => i.value === slug)) select.value = slug;
  }
}
