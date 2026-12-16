// 12/16: the store does not make polarized lenses (rule of 11/25; the product page already leaves them out), so no page offers them:
// the lens guide and the style quiz read their options from HOE_LENS_OPTIONS. A new file because the CDN keeps js/data/lenses.js for
// 30 days; when ASSET_V goes up, take the option out of lenses.js (and of js/data/search.js) and delete this file.
if (window.HOE_LENS_OPTIONS) window.HOE_LENS_OPTIONS.coatings = window.HOE_LENS_OPTIONS.coatings.filter(o => o.id !== 'polarized');
