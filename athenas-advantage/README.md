# Athena’s Advantage draft

Static front-end draft for the Athena’s Advantage amount-to-product workflow.

## Included

- Customer amount entry and exact-match product preview
- Owner workspace for amount rules, customer requests, payment state, invoice state, and invoice/receipt links
- Editable landing-page copy, payment setup notes, and an approval/verification checklist

## Safety and current limits

This is a UI prototype only. It does not connect to Stripe, create invoices, process charges, verify payment webhooks, or deliver digital products. Records and settings are saved only in the visitor’s browser using local storage and are not shared between customer browsers and the owner’s browser. Checkout must remain disabled until a server-side payment integration is built and approved. Never put payment secrets in these static files.

The branch is a review draft. It has not been merged to `main` or published.

## Preview locally

Open `index.html` in a static web server. The page references `styles.css` and `app.js` in the same folder.
