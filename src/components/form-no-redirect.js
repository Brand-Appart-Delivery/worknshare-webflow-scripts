// src/components/form-no-redirect.js — garde le message de succès Webflow au
// lieu de rediriger après l'envoi.
//
// Pourquoi : le formulaire « Plaquette » est publié avec data-redirect="/"
// alors que « Redirect URL » est vide dans le Designer (réglage fantôme côté
// Webflow) : à l'envoi, on partait sur l'accueil au lieu de voir le PDF.
//
// STRUCTURE (Webflow) :
//   form[data-form-no-redirect]   formulaire Webflow : jamais de redirection,
//                                 le bloc .w-form-done s'affiche
//
// webflow.js lit la redirection dans jQuery.data(form, ".w-form").redirect au
// moment de l'envoi : on la vide juste avant (écoute en capture sur le form,
// avant celle de Webflow sur le document).

export function initFormNoRedirect(root = document) {
  root.querySelectorAll("form[data-form-no-redirect]").forEach((form) => {
    if (form.dataset.noRedirectInit) return;
    form.dataset.noRedirectInit = "1";
    form.removeAttribute("data-redirect");
    form.addEventListener(
      "submit",
      () => {
        const data = window.jQuery?.data(form, ".w-form");
        if (data) data.redirect = undefined;
      },
      true,
    );
  });
}
