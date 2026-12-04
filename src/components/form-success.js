// src/components/form-success.js — message de succès « comme la page Contact »
// (pastille ✓, titre, texte, récapitulatif des réponses) pour les autres
// formulaires : devis événementiel, devis des lieux, visite d'un espace.
//
// STRUCTURE (Webflow) :
//   form[data-form-success="devis"]   formulaire Webflow. Valeur = texte affiché :
//                                     devis | visite (sinon texte général)
//   .w-form-done                      message de succès Webflow, à côté du form :
//                                     son contenu est construit par le JS
// OPTIONS (facultatif, dans .w-form-done) :
//   [data-form-success-title]         titre posé dans Webflow, gardé tel quel
//   [data-form-success-text]          texte posé dans Webflow, gardé tel quel
//
// Le récap liste les champs remplis (utils/form-values.js) : chaque réponse avec
// son libellé, puis les coordonnées regroupées (nom, e-mail, téléphone), la
// société et le message. Pour la visite, le texte nomme l'hôte de l'espace
// (data-visit-host / data-visit-name du bloc [data-visit-form]).
//
// Mêmes classes que le succès de la page Contact (contact-success_*,
// contact-recap_*), stylées dans Webflow. Fond, badge animé : _form-success.scss.
// Textes : t("success.*") et t("recap.*").

import { getLenis } from "../core/core.js";
import { prefersReducedMotion } from "../utils/motion.js";
import { readForm } from "../utils/form-values.js";
import { t } from "../utils/i18n.js";

const CHECK =
  '<svg class="contact-success_check" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
  '<path d="M7 16.5l6 6L25 10" pathLength="1" stroke="currentColor" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Icône de chaque ligne du récap (classes ico-* du site)
const ICONS = {
  motif: "ico-building",
  besoin: "ico-building",
  espace: "ico-location",
  lieu: "ico-location",
  format: "ico-presentation",
  date: "ico-calendar",
  participants: "ico-users",
  restauration: "ico-coffee",
  postes: "ico-desk",
  echeance: "ico-clock",
  preference: "ico-chat",
  contact: "ico-contact",
  company: "ico-house",
  message: "ico-mail",
};
const PERSON = ["firstname", "lastname", "email", "phone"];
const LAST = ["company", "message"]; // après les coordonnées

export function initFormSuccess(root = document) {
  root.querySelectorAll("form[data-form-success]").forEach(initForm);
}

function initForm(form) {
  if (form.dataset.formSuccessInit) return;
  const done = form.parentElement?.querySelector(".w-form-done");
  if (!done) return;
  form.dataset.formSuccessInit = "1";

  const kind = form.getAttribute("data-form-success");
  const title = done.querySelector("[data-form-success-title]")?.textContent.trim() || t("success.title");
  const text = done.querySelector("[data-form-success-text]")?.textContent.trim() || successText(form, kind);

  // Bloc construit tout de suite (caché par Webflow jusqu'à l'envoi)
  done.classList.add("contact-success", "form-success");
  done.innerHTML = "";
  const inner = el("div", "contact-success_inner");
  inner.setAttribute("role", "status");
  inner.setAttribute("aria-live", "polite");
  const badge = el("div", "contact-success_badge");
  badge.setAttribute("aria-hidden", "true");
  badge.innerHTML = CHECK;
  const recap = el("div", "contact-recap");
  recap.hidden = true;
  inner.append(badge, el("h2", "contact-success_title", title), el("p", "contact-success_text", text), recap);
  done.appendChild(inner);

  // À l'envoi (champs déjà validés) : récap rempli avec les réponses
  form.addEventListener("submit", () => fillRecap(form, recap));
  watchShown(done);
}

function successText(form, kind) {
  if (kind === "devis") return t("success.devis");
  if (kind === "visite") {
    const block = form.closest("[data-visit-form]");
    const host = block?.getAttribute("data-visit-host")?.trim();
    const name = block?.getAttribute("data-visit-name")?.trim();
    return host && name ? t("success.visitHost", { host, name }) : t("success.visit");
  }
  return t("success.text");
}

function fillRecap(form, recap) {
  const fields = readForm(form);
  const get = (name) => fields.find((f) => f.name === name)?.value || "";
  const list = el("div", "contact-recap_list");

  // Réponses, dans l'ordre du formulaire
  fields
    .filter((f) => !PERSON.includes(f.name) && !LAST.includes(f.name))
    .forEach((f) => list.appendChild(row(f.name, labelFor(f.name, f.label), [f.value])));

  // Coordonnées : nom complet, e-mail, téléphone l'un sous l'autre
  const person = [[get("firstname"), get("lastname")].filter(Boolean).join(" "), get("email"), get("phone")];
  if (person.some(Boolean)) list.appendChild(row("contact", t("recap.contact"), person));

  LAST.forEach((name) => {
    const value = get(name);
    if (value) list.appendChild(row(name, labelFor(name, name), [value]));
  });

  recap.innerHTML = "";
  recap.appendChild(list);
  recap.hidden = !list.children.length;
}

// Libellé : texte du site (t) pour les champs connus, sinon celui du formulaire
function labelFor(name, fallback) {
  const key = `recap.${name}`;
  const text = t(key);
  return text === key ? fallback : text;
}

function row(name, label, values) {
  const line = el("div", "contact-recap_row");
  const head = el("div", "contact-recap_label");
  const icon = el("span", "contact-recap_icon");
  icon.setAttribute("aria-hidden", "true");
  icon.appendChild(el("span", ICONS[name] || "ico-check-circle"));
  head.append(icon, el("span", "", label));
  const value = el("div", "contact-recap_value");
  // Majuscule initiale (« oui » -> « Oui »), sauf coordonnées et texte libre
  const keep = ["contact", "company", "message"].includes(name);
  values.filter(Boolean).forEach((v) => value.appendChild(el("span", "", keep ? v : capitalize(v))));
  line.append(head, value);
  return line;
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// Message affiché par Webflow : badge animé (is-shown), puis on remonte
// jusqu'au message s'il est passé au-dessus de l'écran (le formulaire disparaît)
function watchShown(done) {
  const observer = new MutationObserver(() => {
    if (getComputedStyle(done).display === "none") return;
    observer.disconnect();
    done.classList.add("is-shown");
    const top = done.getBoundingClientRect().top + window.scrollY - 120;
    if (window.scrollY <= top) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: prefersReducedMotion(), force: true });
    else window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  });
  observer.observe(done, { attributes: true, attributeFilter: ["style", "class"] });
}
