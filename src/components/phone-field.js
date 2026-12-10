// src/components/phone-field.js — champs téléphone des formulaires : liste
// d'indicatifs (🇫🇷 +33 par défaut) + numéro mis en forme pendant la saisie
// (06 89 99 77 88).
//
// Aucun attribut à poser : tout input[type="tel"] d'un formulaire est pris en
// charge. Pour garder le champ simple : data-native-phone sur l'input.
//
// Le JS enveloppe le champ dans .phone-field et pose devant lui un <select>
// d'indicatifs (affiché par custom-select.js, à lancer APRÈS ce module).
// Après le champ, un champ caché du même nom part à l'envoi Webflow (placé
// après, il prend le dessus) au format international : « +33 6 89 99 77 88 ».
// Le champ visible garde la validation (required) ; numéro trop court = erreur.
// Le texte indicatif (placeholder) posé dans Webflow est retiré : trop long à
// côté de l'indicatif.
// Taper ou coller un numéro en +33… / 0033… choisit l'indicatif tout seul.
//
// Noms des pays : dans la langue de la page (Intl.DisplayNames).
// Classes créées : phone-field, phone-field_code. Styles : _phone-field.scss.

import { t, getLocale } from "../utils/i18n.js";

// [code pays ISO, indicatif] — le premier est celui par défaut
const COUNTRIES = [
  ["FR", "33"],
  ["BE", "32"],
  ["CH", "41"],
  ["LU", "352"],
  ["MC", "377"],
  ["GB", "44"],
  ["DE", "49"],
  ["ES", "34"],
  ["IT", "39"],
  ["NL", "31"],
  ["PT", "351"],
  ["IE", "353"],
  ["US", "1"],
  ["MA", "212"],
  ["DZ", "213"],
  ["TN", "216"],
];
const PAIRS = ["FR", "MC", "BE", "LU"]; // numéros groupés par 2 (sinon par 3)
const KEEP_ZERO = ["IT"]; // pays où le 0 initial reste en international
const MIN_DIGITS = 6;
const MAX_DIGITS = 15;

// 🇫🇷 à partir de « FR »
const flag = (iso) => String.fromCodePoint(...[...iso].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

export function initPhoneFields(root = document) {
  root.querySelectorAll('form input[type="tel"]:not([data-native-phone])').forEach(initPhoneField);
}

function initPhoneField(input) {
  if (input.dataset.phoneInit) return;
  input.dataset.phoneInit = "1";
  // Pas de texte indicatif : à côté de l'indicatif, « 06 00 00 00 00 » ne
  // tient pas dans les demi-lignes de formulaire (le libellé suffit)
  input.removeAttribute("placeholder");
  const name = input.getAttribute("data-name") || input.name || "phone";

  let regionName = (iso) => iso;
  try {
    const names = new Intl.DisplayNames([getLocale().tag], { type: "region" });
    regionName = (iso) => names.of(iso) || iso;
  } catch (e) {
    // navigateur ancien : code pays seul
  }

  // ---------- Structure : [indicatif][numéro][champ caché] ----------
  const wrap = document.createElement("div");
  wrap.className = "phone-field";
  input.before(wrap);

  const code = document.createElement("select");
  // Même aspect que le champ (classes Webflow), reprises par custom-select.js
  code.className = `${[...input.classList].filter((c) => c !== "w-input").join(" ")} phone-field_code`;
  code.setAttribute("aria-label", t("phone.code"));
  code.setAttribute("data-name", name); // sinon Webflow l'enverrait en « Field N »
  code.dataset.selectPanelWidth = "260";
  COUNTRIES.forEach(([iso, dial]) => {
    const option = new Option(`${flag(iso)}  ${regionName(iso)} (+${dial})`, iso);
    option.dataset.short = `${flag(iso)} +${dial}`;
    code.add(option);
  });

  const hidden = document.createElement("input");
  hidden.type = "hidden";
  hidden.name = name;
  hidden.setAttribute("data-name", name);

  // Le champ visible ne porte plus le nom : seul le champ caché est lu
  input.removeAttribute("name");
  input.setAttribute("data-name", name);
  input.setAttribute("inputmode", "tel");
  wrap.append(code, input, hidden);

  const dialOf = (iso) => COUNTRIES.find(([i]) => i === iso)?.[1] || "";

  // Numéro tapé en international : choisit le pays, garde le reste
  const detectCountry = (raw) => {
    const intl = raw.trim().match(/^(?:\+|00)(\d+)/);
    if (!intl) return null;
    const digits = intl[1];
    const match = [...COUNTRIES]
      .sort((a, b) => b[1].length - a[1].length)
      .find(([, dial]) => digits.startsWith(dial));
    if (!match) return null;
    return { iso: match[0], rest: digits.slice(match[1].length) };
  };

  const format = (digits, iso) => {
    digits = digits.slice(0, MAX_DIGITS);
    if (PAIRS.includes(iso)) {
      // 06 89 99 77 88 ; sans le 0 : 6 89 99 77 88
      const head = digits.startsWith("0") ? "" : digits.slice(0, 1);
      const pairs = digits.slice(head.length).match(/.{1,2}/g) || [];
      return [head, ...pairs].filter(Boolean).join(" ");
    }
    return (digits.match(/.{1,3}/g) || []).join(" ");
  };

  const update = () => {
    const iso = code.value;
    const digits = input.value.replace(/\D/g, "");
    let national = digits;
    if (national.startsWith("0") && !KEEP_ZERO.includes(iso)) national = national.slice(1);
    hidden.value = digits ? `+${dialOf(iso)} ${format(national, iso)}` : "";
    hidden.disabled = input.disabled;
    input.setCustomValidity(digits && digits.length < MIN_DIGITS ? t("phone.invalid") : "");
  };

  const onInput = () => {
    const found = detectCountry(input.value);
    if (found) {
      code.value = found.iso;
      code.dispatchEvent(new Event("change", { bubbles: true })); // met à jour le bouton
      input.value = found.rest;
    } else if (/^\s*(\+|00)/.test(input.value)) {
      // Indicatif en cours de saisie (« +3 ») : on attend qu'il soit reconnu
      update();
      return;
    }
    // Remise en forme, le curseur reste après le même chiffre
    const caret = input.selectionStart ?? input.value.length;
    const digitsBefore = input.value.slice(0, caret).replace(/\D/g, "").length;
    const formatted = format(input.value.replace(/\D/g, ""), code.value);
    if (formatted !== input.value) {
      input.value = formatted;
      let pos = 0;
      for (let seen = 0; pos < formatted.length && seen < digitsBefore; pos++) {
        if (/\d/.test(formatted[pos])) seen++;
      }
      if (document.activeElement === input) input.setSelectionRange(pos, pos);
    }
    update();
  };

  input.addEventListener("input", onInput);
  input.addEventListener("change", onInput); // remplissage automatique
  code.addEventListener("change", () => {
    input.value = format(input.value.replace(/\D/g, ""), code.value);
    update();
  });
  // Activé / désactivé par un autre script (champs conditionnels)
  new MutationObserver(() => {
    code.disabled = input.disabled;
    update();
  }).observe(input, { attributes: true, attributeFilter: ["disabled"] });
  input.form?.addEventListener("reset", () => setTimeout(update));

  code.disabled = input.disabled;
  if (input.value) onInput();
  else update();
}
