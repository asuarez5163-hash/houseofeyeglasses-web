// 12/19 (paso 14, puntos 199 y 325 de la lista de Google): the cart says, before checkout, that sales tax is worked out at checkout
// from the shipping address, and only if it applies (prescription lenses can be exempt; sunglasses are taxed). Only the notice: what
// is charged and how tax is computed do not change (the Worker and Stripe decide that). A new file because the CDN keeps a published
// dictionary for 30 days with the same ?v=.
window.HOE_I18N = window.HOE_I18N || { en: {}, es: {} };
Object.assign(window.HOE_I18N.en, {
  "cart.taxNote": "Sales tax, if it applies, is calculated at checkout based on your shipping address.",
});
Object.assign(window.HOE_I18N.es, {
  "cart.taxNote": "Los impuestos, si aplican, se calculan al pagar según la dirección de envío.",
});
