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
//   data-form-step-skip="filled"         étape passée si ses champs sont déjà
//                                        remplis à l'arrivée (ex. espace
//                                        transmis par l'adresse ?espace=clichy) :
//                                        le formulaire démarre à l'étape d'après,
//                                        « Retour » permet d'y revenir
//   data-form-step-recap                 la réponse de l'étape est rappelée en
//                                        haut de l'étape suivante, avec un lien
//                                        « Modifier » (ex. « Espace Clichy »).
//                                        Libellé = label du champ
//
// Le JS ajoute en haut une barre de progression (« Étape 1 sur 3 » lu par les
// lecteurs d'écran seulement), « Continuer » sous chaque étape sauf la
// dernière (mêmes classes Webflow que le bouton d'envoi, centré comme lui) et
// « ‹ Retour » à sa gauche à partir de la 2e étape (à gauche du bouton d'envoi
// à la dernière).
// Continuer vérifie les champs de l'étape (message du navigateur sinon).
// Entrée dans un champ : étape suivante.
//
// Événement « formsteps:change » sur le form à chaque étape affichée
// (detail : name, index, blocks), ex. adresse mise à jour (contact-form.js).
//
// Classes créées : form-steps_head, form-steps_back,
// form-steps_progress, form-steps_bar, form-steps_nav, form-steps_recap.
// Styles : _form-steps.scss. Textes : t("steps.*").

import { getLenis } from "../core/core.js";
import { prefersReducedMotion } from "../utils/motion.js";
import { t } from "../utils/i18n.js";
import { labelText } from "../utils/form-labels.js";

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

  // Étapes déjà remplies à l'arrivée, au début : on démarre après elles
  const flow = steps;
  const filledAtLoad = (step) => {
    const skippable = step.blocks.some((b) => b.hasAttribute("data-form-step-skip"));
    const list = fields(step);
    return skippable && list.length > 0 && list.every(isFilled);
  };
  let start = 0;
  while (start < flow.length - 1 && filledAtLoad(flow[start])) start++;

  // En-tête : barre de progression (un segment par étape) et « Étape 1 sur 3 »
  // invisible à l'écran, annoncé aux lecteurs d'écran
  const head = document.createElement("div");
  head.className = "form-steps_head";
  const progress = document.createElement("p");
  progress.className = "form-steps_progress";
  progress.setAttribute("aria-live", "polite");
  const bar = document.createElement("div");
  bar.className = "form-steps_bar";
  bar.setAttribute("aria-hidden", "true");
  const segments = flow.map(() => bar.appendChild(document.createElement("span")));
  head.append(bar, progress);
  form.prepend(head);

  const submit = form.querySelector('[type="submit"]');
  const submitClass = submit?.className || "";

  // « ‹ Retour » : étape précédente
  const createBack = (i) => {
    const back = document.createElement("button");
    back.type = "button";
    back.className = "form-steps_back";
    back.innerHTML = `<span class="form-steps_back-icon" aria-hidden="true"></span>`;
    back.append(t("steps.back"));
    back.addEventListener("click", () => show(i - 1));
    return back;
  };
  let current = 0;

  flow.forEach((step, i) => {
    const last = step.blocks[step.blocks.length - 1];
    // Rappel de la réponse en haut de l'étape suivante (data-form-step-recap)
    if (i > 0 && flow[i - 1].blocks.some((b) => b.hasAttribute("data-form-step-recap"))) {
      step.recap = createRecap(flow[i - 1], i - 1);
      step.blocks[0].before(step.recap.el);
      step.extras.push(step.recap.el);
    }
    // Continuer sous l'étape (sauf la dernière, qui a le bouton d'envoi),
    // Retour à sa gauche dès la 2e étape
    if (i < flow.length - 1) {
      const nav = document.createElement("div");
      nav.className = "form-steps_nav";
      const next = document.createElement("button");
      next.type = "button";
      next.className = submitClass;
      next.textContent = t("steps.next");
      next.addEventListener("click", goNext);
      if (i > 0) nav.appendChild(createBack(i));
      nav.appendChild(next);
      last.after(nav);
      step.extras.push(nav);
    } else if (i > 0 && submit) {
      // Dernière étape : Retour juste avant le bouton d'envoi, dans son bloc
      submit.before(createBack(i));
    }
  });

  // « Espace  Clichy  Modifier » : libellé du champ, réponse, retour à l'étape
  function createRecap(step, index) {
    const field = fields(step)[0];
    const el = document.createElement("div");
    el.className = "form-steps_recap";
    const label = document.createElement("span");
    label.className = "form-steps_recap-label";
    // Sans l'astérisque des champs obligatoires
    label.textContent = labelText(field?.labels?.[0] || step.blocks[0].querySelector("label"));
    const value = document.createElement("span");
    value.className = "form-steps_recap-value";
    value.id = `form-steps-recap-${Math.random().toString(36).slice(2, 8)}`;
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "form-steps_recap-edit";
    edit.textContent = t("steps.edit");
    edit.setAttribute("aria-describedby", value.id);
    edit.addEventListener("click", () => show(index));
    // Vignette de l'option choisie (data-image, cf. cms-select-options.js)
    const thumb = document.createElement("img");
    thumb.className = "form-steps_recap-thumb";
    thumb.alt = "";
    el.append(thumb, label, value, edit);
    // Texte de la réponse : options choisies d'une liste, sinon valeur saisie
    const update = () => {
      const list = fields(step);
      const text = list
        .map((f) => (f.tagName === "SELECT" ? [...f.selectedOptions].map((o) => o.text.trim()).join(", ") : f.value.trim()))
        .filter(Boolean)
        .join(", ");
      value.textContent = text;
      el.hidden = !text;
      const option = list.find((f) => f.tagName === "SELECT")?.selectedOptions[0];
      const image = option?.value ? option.dataset.image : "";
      if (image && thumb.getAttribute("src") !== image) thumb.src = image;
      thumb.hidden = !image;
    };
    return { el, update };
  }

  // Étape i affichée, les autres masquées
  function show(i, moveFocus = true) {
    current = i;
    flow.forEach((step, j) => [...step.blocks, ...step.extras].forEach((el) => (el.hidden = j !== i)));
    flow[i].recap?.update(); // réponse à jour (masqué si vide)
    progress.textContent = t("steps.progress", { current: i + 1, total: flow.length });
    head.hidden = flow.length < 2;
    segments.forEach((seg, j) => seg.classList.toggle("is-done", j <= i));
    form.dataset.formStepCurrent = flow[i].name; // pour le style ou le suivi
    form.dispatchEvent(
      new CustomEvent("formsteps:change", { detail: { name: flow[i].name, index: i, blocks: flow[i].blocks } }),
    );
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

  show(start, false);
}
