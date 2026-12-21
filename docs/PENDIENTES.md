# PENDIENTES — House of Eyeglasses

Lista viva. Armando anota ideas aquí (o se las dice a Claude); Claude la lee al inicio de cada sesión, la ordena y ejecuta.
Estados: `[ ]` pendiente · `[~]` en curso · `[x]` hecho (con fecha).

## 🔴 Urgente (seguridad y continuidad)
- [ ] Activar 2FA en: hosting, GitHub, Cloudflare, Stripe/PayPal, Google, TikTok/Meta
- [ ] Subir a un repo PRIVADO de GitHub los scripts de la Mac: `build.py`, catálogo, fotos, posts sociales, "Central" de inventario (SIN llaves)
- [ ] Subir el código del Worker de pagos (`scripts/cloudflare/pagos-worker.js`) para auditarlo: verificar que recalcula precios en el servidor (hoy `cart.js` manda `price` desde el navegador)
- [ ] Mover llaves/tokens a GitHub Secrets (nunca en código ni commits)
- [ ] Dar a Claude acceso al repo privado y al Worker de Cloudflare para poder reparar con la Mac cerrada

## 🟠 Seguridad del sitio
- [ ] Añadir SRI (`integrity`) a los scripts de cdnjs (GSAP) en las plantillas
- [ ] Añadir meta CSP / referrer-policy en las plantillas
- [ ] Pedir al hosting (openresty) cabeceras: HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- [ ] Decidir si `/admin/tiktok.html` queda público o se mueve (hoy responde 200; solo tiene un enlace de login, `noindex`)

## 🟡 Automatización (que funcione con la Mac cerrada)
- [ ] Medir minutos reales del build (necesita `build.py` en el repo). Referencia actual: repo 2,5 GB, ~4 min por publicación, 3 corridas al día. Límite gratis de GitHub Actions en repo privado: 2.000 min/mes
- [ ] Pasar catálogo y fotos diarios a GitHub Actions
- [ ] README de cómo correr cada script

## 🟢 Ideas / mejoras
- (anota aquí)

## ✅ Hecho
- [x] 2026-12-04 — Auditoría inicial: sin llaves en repo ni historial, `.git` no accesible, http→https OK
