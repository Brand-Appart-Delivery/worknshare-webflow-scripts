// src/utils/form-values.js — lit les réponses d'un formulaire sous forme
// lisible, pour les envois vers les outils externes (n8n, HubSpot).
//
// readForm(form) -> [{ name, label, value }], dans l'ordre du formulaire :
//   - champs désactivés (masqués selon la demande) et champs vides ignorés ;
//   - champs techniques [data-form-internal] ignorés (ex. gclid, form-gclid.js) ;
//   - jetons anti-spam de Webflow ignorés (cf-turnstile-response…) ;
//   - pastille / option : son texte affiché (« Bureau privatif ») ;
//   - case à cocher : « Oui » ; date : en toutes lettres (« 3 décembre 2026 »).

import { getLocale } from "./i18n.js";
import { labelText } from "./form-labels.js";

// Jetons anti-spam ajoutés par Webflow (Turnstile de Cloudflare, reCAPTCHA, hCaptcha) :
// jamais affichés dans les récaps ni envoyés à HubSpot
const CAPTCHA = /^(cf-turnstile|g-recaptcha|h-captcha)-response$/;

export function readForm(form) {
  return fieldNames(form)
    .map((name) => ({ name, label: labelOf(form, name), value: readable(form, name) }))
    .filter((field) => field.value);
}

// Noms des champs actifs, dans l'ordre du formulaire (une fois chacun)
function fieldNames(form) {
  const names = [];
  [...form.elements].forEach((el) => {
    if (!el.name || el.disabled || ["submit", "button"].includes(el.type)) return;
    if (el.hasAttribute("data-form-internal") || CAPTCHA.test(el.name)) return;
    if (!names.includes(el.name)) names.push(el.name);
  });
  return names;
}

// Valeur lisible : texte de la pastille ou de l'option, date en toutes lettres
function readable(form, name) {
  const els = [...form.elements].filter((el) => el.name === name && !el.disabled);
  const el = els.find((f) => f.type !== "radio") || els.find((f) => f.checked);
  if (!el) return "";
  if (el.type === "radio") return el.closest("label")?.textContent.trim() || el.value;
  if (el.type === "checkbox") return el.checked ? "Oui" : "";
  if (el.tagName === "SELECT") {
    return [...el.selectedOptions]
      .filter((o) => o.value)
      .map((o) => o.text.trim())
      .join(", ");
  }
  if (el.type === "date" && el.valueAsDate) {
    return new Intl.DateTimeFormat(getLocale().tag, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(el.valueAsDate);
  }
  return el.value.trim();
}

// Libellé du champ : groupe de pastilles (aria-labelledby), sinon le premier
// libellé trouvé en remontant les blocs parents
function labelOf(form, name) {
  const el = [...form.elements].find((f) => f.name === name);
  const group = el?.closest("[aria-labelledby]");
  if (group && form.contains(group)) {
    const title = document.getElementById(group.getAttribute("aria-labelledby"));
    if (title) return title.textContent.trim();
  }
  for (let node = el?.parentElement; node && node !== form; node = node.parentElement) {
    const label = [...node.querySelectorAll("label")].find((l) => !l.contains(el) && !l.querySelector("input"));
    if (label) return labelText(label); // sans l'astérisque des champs obligatoires
  }
  return name;
}
