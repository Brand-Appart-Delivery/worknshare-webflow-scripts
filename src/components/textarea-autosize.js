// src/components/textarea-autosize.js — zones de texte des formulaires dont la
// hauteur suit le texte saisi.
//
// Aucun attribut à poser : tout <textarea> d'un formulaire est pris en charge.
// Pour garder une hauteur fixe : data-native-textarea sur le <textarea>.
//
// Hauteurs mini / maxi dans _forms.scss (min-height / max-height) : au-delà du
// maxi, la zone défile (data-lenis-prevent : la molette fait défiler le texte,
// pas la page).

import { requestScrollRefresh } from "../utils/scroll-refresh.js";

export function initTextareaAutosize(root = document) {
  root.querySelectorAll("form textarea:not([data-native-textarea])").forEach(initTextarea);
}

function initTextarea(area) {
  if (area.dataset.autosize) return;
  area.dataset.autosize = "1";
  area.setAttribute("data-lenis-prevent", "");

  let last = 0;
  const fit = () => {
    const style = getComputedStyle(area);
    const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight + borders}px`;
    // La page change de hauteur : les animations au scroll se recalent
    const height = area.offsetHeight;
    if (height !== last) {
      last = height;
      requestScrollRefresh();
    }
  };

  area.addEventListener("input", fit);
  area.form?.addEventListener("reset", () => setTimeout(fit));
  window.addEventListener("resize", fit, { passive: true });
  fit();
}
