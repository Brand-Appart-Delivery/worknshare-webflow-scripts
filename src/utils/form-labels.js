// src/utils/form-labels.js — relie chaque libellé de formulaire à son champ
// et marque d'un astérisque ceux des champs obligatoires.
//
// Les libellés Webflow sortent avec un for="" vide : cliquer dessus ne fait
// rien et les lecteurs d'écran ne les associent pas au champ. Un libellé qui
// entoure son champ n'a pas besoin de for (on le retire) ; sinon on le relie
// au champ du même bloc (qui doit avoir un id).
//
// ASTÉRISQUE : aucun attribut à poser, il suit la case « Required » de Webflow
// (ou data-date-required, voir date-picker.js). Il est ajouté à la fin du
// texte du libellé, masqué aux lecteurs d'écran (le champ annonce déjà
// « obligatoire »). Pas d'astérisque sur les pastilles radio (une par choix),
// ni si le libellé en a déjà un dans Webflow.
// Classe créée : form-required (garde la couleur du libellé).

const MARK = "data-required-mark";

export function linkLabels(form) {
  form.querySelectorAll("label").forEach((label) => {
    const inside = label.querySelector("input, select, textarea");
    if (inside) {
      if (label.getAttribute("for") === "") label.removeAttribute("for");
      markRequired(label, inside);
      return;
    }
    if (!label.getAttribute("for")) {
      const field = label.parentElement?.querySelector("input, select, textarea");
      if (field?.id) label.htmlFor = field.id;
      else label.removeAttribute("for");
    }
    markRequired(label, label.control || label.parentElement?.querySelector("input, select, textarea"));
  });
}

// Ajoute « * » au libellé si son champ est obligatoire
function markRequired(label, field) {
  if (!field || field.type === "radio" || label.querySelector(`[${MARK}]`)) return;
  if (!field.required && !field.hasAttribute("data-date-required")) return;
  if (label.textContent.trim().endsWith("*")) return;

  // Dernier morceau de texte du libellé (avant une éventuelle icône)
  const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  let last = null;
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) last = walker.currentNode;
  if (!last) return;

  last.textContent = last.textContent.replace(/\s+$/, "");
  const star = document.createElement("span");
  star.className = "form-required";
  star.setAttribute(MARK, "");
  star.setAttribute("aria-hidden", "true");
  star.textContent = " *"; // espace insécable : l'astérisque ne passe pas seul à la ligne
  last.after(star);
}

// Texte d'un libellé sans l'astérisque (récaps, HubSpot, statistiques)
export function labelText(label) {
  return (label?.textContent || "").replace(/\s*\*\s*$/, "").trim();
}

// Tous les formulaires de la page
export function initFormLabels(root = document) {
  root.querySelectorAll("form").forEach(linkLabels);
}
