// src/content/elision.js — élision devant un nom de ville du CMS :
// « Près de » + « Antony » devient « Près d’Antony » (voyelle ou h muet),
// « Près de Clichy » reste tel quel.
//
// STRUCTURE (attribut à poser dans Webflow) :
//   [data-elision]   élément dont le texte finit par « de » (ex. « Près de »),
//                    suivi d'un élément frère contenant le nom (champ CMS).
//
// Rien ne change si le texte ne finit pas par « de » (version anglaise
// « Near ») ou si le nom commence par une consonne.

const VOWEL = /^[aeiouyhàâäéèêëîïôöûü]/i;

export function initElision(root = document) {
  root.querySelectorAll("[data-elision]").forEach((el) => {
    const next = el.nextElementSibling;
    const name = next?.textContent.trim();
    const text = el.textContent.replace(/\s+$/, "");
    if (!name || !VOWEL.test(name) || !/(^|\s)de$/i.test(text)) return;
    // « Près de » -> « Près d’ » collé au nom (l'espace de fin est retiré)
    el.textContent = text.replace(/de$/i, (m) => (m[0] === "D" ? "D’" : "d’"));
  });
}
