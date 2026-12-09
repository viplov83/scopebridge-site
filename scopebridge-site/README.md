# ScopeBridge Solutions — website

Static marketing website for ScopeBridge Solutions, extracted from the Cloudflare Worker `app`.

## Structure

```
public/
  index.html                  Home
  about.html                  About Us
  services.html               Services
  expertise.html              Expertise index
  approach.html               Our Approach
  contact.html                Contact
  config.js                   Site config (business email, Web3Forms key)
  css/styles.css              All styles
  js/main.js                  Nav, sliders, contact form, deliverable dialogs
  logo.svg                    Full logo (dark background)
  logo-mark.svg               Logo mark / favicon
  _redirects                  /case-studies -> /expertise redirects
  404.html                    Not found page
  expertise/
    energy-portfolio-management.html
    fashion-plm.html
    manufacturing-erp.html
    healthcare-information-systems.html
wrangler.toml                 Worker + static assets config
package.json
```

## Local development

```bash
npm install
npm run dev
```

Then open the URL Wrangler prints (usually http://localhost:8787).

## Deploy to Cloudflare

```bash
npm run deploy
```

This deploys the Worker named `app` with `public/` served as static assets.

## Notes

- The contact form posts to Web3Forms using the key in `public/config.js`.
  That key is public by design (it is sent from the browser), but if you fork
  this repo for a different site, replace it with your own key.
- Images are hot-linked from Google (`lh3.googleusercontent.com`). To make the
  site fully self-contained, download them into `public/img/` and update the
  `src` / `background-image` references.
