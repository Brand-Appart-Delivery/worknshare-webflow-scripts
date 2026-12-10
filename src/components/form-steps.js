// src/components/form-steps.js — formulaire en plusieurs étapes : une étape
// visible à la fois, « Continuer » et « Retour ». L'envoi reste celui de
// Webflow, une seule fois à la fin (mêmes champs, même traitement n8n).
// Ex. page Réserver une journée : Espace → Journée → Coordonnées.
//
// STRUCTURE (Webflow) :
//   form[data-form-steps]
//     [data-form-step="espace"]          bloc d'une étape (champ, ligne…).
//                                        Plusieurs blocs avec le même nom =
//                                        une seule étape (ex. les deux lignes
//                                        de coordonnées, le bouton d'envoi et
//                                        les mentions : étape « coordonnees »)
//   Le bouton d'envoi va dans un bloc de la dernière étape.
// OPTIONS (sur un bloc d'étape) :
//   data-form-step-skip="filled"         étape sautée si ses champs sont déjà
//                                        remplis à l'arrivée (ex. espace
//                                        transmis par l'adresse ?espace=clichy)
//
// Le JS ajoute en haut « Étape 1 sur 3 », « Continuer » sous chaque étape sauf
// la dernière (mêmes classes Webflow que le bouton d'envoi) et « Retour » en
// haut de chaque étape sauf la première. Continuer vérifie les champs de
// l'étape (message du navigateur sinon). Entrée dans un champ : étape suivante.
//
// Classes créées : form-steps_progress, form-steps_nav, form-steps_back.
// Styles : _form-steps.scss. Textes : t("steps.*").

import { getLenis } from "../core/core.js";
import { prefersReducedMotion } from "../utils/motion.js";
import { t } from "../utils/i18n.js";

const HEADER_OFFSET = 120; // px : marge sous la barre de navigation au scroll

// Premier élément à focaliser dans une étape (ordre de la page) : bouton des
// listes (custom-select.js), jour actif du calendrier (date-picker.js), champ
const FOCUSABLE = [
  ".custom-select_button",
  '.date-picker_day[tabindex="0"]',
  ".date-picker_button",
  'input:not([type="hidden"]):not([type="radio"]):not([type="submit"]):not(.custom-select_native):not(.date-picker_native)',
  "select:not(.custom-select_native)",
  "textarea",
].join(", ");

export function initFormSteps(root = document) {
  root.querySelectorAll("form[data-form-steps]").forEach(initForm);
}

function initForm(form) {
  if (form.dataset.formStepsInit) return;
  const blocks = [...form.querySelectorAll("[data-form-step]")];
  if (!blocks.length) return;
  form.dataset.formStepsInit = "1";

  // Étapes dans l'ordre de la page, blocs regroupés par nom
  const steps = [];
  blocks.forEach((block) => {
    const name = block.getAttribute("data-form-step") || `etape-${steps.length + 1}`;
    let step = steps.find((s) => s.name === name);
    if (!step) steps.push((step = { name, blocks: [], extras: [] }));
    step.blocks.push(block);
  });

  // Champs envoyés d'une étape (pas les champs cachés créés par le JS)
  const fields = (step) =>
    step.blocks
      .flatMap((b) => [...b.querySelectorAll("input, select, textarea")])
      .filter((f) => !f.disabled && f.type !== "hidden" && f.type !== "submit");
  const isFilled = (f) =>
    f.type === "radio" || f.type === "checkbox"
      ? !!form.querySelector(`[name="${CSS.escape(f.name)}"]:checked`)
      : f.value.trim() !== "";

  // Étapes sautées (déjà remplies à l'arrivée) : masquées pour de bon
  const flow = steps.filter((step) => {
    const skippable = step.blocks.some((b) => b.getAttribute("data-form-step-skip") === "filled");
    const list = fields(step);
    const skip = skippable && list.length > 0 && list.every(isFilled);
    if (skip) step.blocks.forEach((b) => (b.hidden = true));
    return !skip;
  });
  if (!flow.length) return;

  // « Étape 1 sur 3 » (annoncé aux lecteurs d'écran à chaque changement)
  const progress = document.createElement("p");
  progress.className = "form-steps_progress";
  progress.setAttribute("aria-live", "polite");
  form.prepend(progress);

  const submitClass = form.querySelector('[type="submit"]')?.className || "";
  let current = 0;

  flow.forEach((step, i) => {
    const first = step.blocks[0];
    const last = step.blocks[step.blocks.length - 1];
    // Retour : en haut de l'étape, sauf la première
    if (i > 0) {
      const back = document.createElement("button");
      back.type = "button";
      back.className = "form-steps_back";
      back.innerHTML = `<span class="form-steps_back-icon" aria-hidden="true"></span>`;
      back.append(t("steps.back"));
      back.addEventListener("click", () => show(i - 1));
      first.before(back);
      step.extras.push(back);
    }
    // Continuer : sous l'étape, sauf la dernière (qui a le bouton d'envoi)
    if (i < flow.length - 1) {
      const nav = document.createElement("div");
      nav.className = "form-steps_nav";
      const next = document.createElement("button");
      next.type = "button";
      next.className = submitClass;
      next.textContent = t("steps.next");
      next.addEventListener("click", goNext);
      nav.appendChild(next);
      last.after(nav);
      step.extras.push(nav);
    }
  });

  // Étape i affichée, les autres masquées
  function show(i, moveFocus = true) {
    current = i;
    flow.forEach((step, j) => [...step.blocks, ...step.extras].forEach((el) => (el.hidden = j !== i)));
    progress.textContent = t("steps.progress", { current: i + 1, total: flow.length });
    progress.hidden = flow.length < 2;
    form.dataset.formStep = flow[i].name; // pour le style ou le suivi
    if (!moveFocus) return;
    scrollToForm();
    const target = flow[i].blocks.map((b) => b.querySelector(FOCUSABLE)).find(Boolean);
    target?.focus({ preventScroll: true });
  }

  // Étape suivante si les champs de l'étape sont valides
  function goNext() {
    const invalid = fields(flow[current]).find((f) => !f.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    if (current < flow.length - 1) show(current + 1);
  }

  // Haut du formulaire caché sous la barre ou hors de l'écran : on y remonte
  function scrollToForm() {
    const top = form.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    if (window.scrollY <= top) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(top, { immediate: prefersReducedMotion(), force: true });
    else window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  // Entrée dans un champ avant la dernière étape : étape suivante, pas d'envoi
  form.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || current === flow.length - 1) return;
    const el = e.target;
    if (el.tagName === "INPUT" && !["button", "submit", "radio", "checkbox"].includes(el.type)) {
      e.preventDefault();
      goNext();
    }
  });
  // Envoi déclenché avant la dernière étape (sécurité) : bloqué, étape suivante
  form.addEventListener(
    "submit",
    (e) => {
      if (current === flow.length - 1) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      goNext();
    },
    true,
  );

  show(0, false);
}
