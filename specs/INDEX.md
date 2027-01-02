# Specs — index

The specs of what this repository does: the spec answers *why*, the code answers *what*. Paths and method are those of
GuestFlow ([specs/README.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/README.md)); a spec cited but absent here is one of GuestFlow.
Paths `integrations/wordpress/…` are where GuestFlow lays this repository.

## payments

- `cancellation-insurance` — guest-side cancellation insurance option priced per night (or % of stay), offered only while a live plugin prices it (see `plugins/` Neat, Meetch), its public block stating the processor's percentage and notice link. Code: `server/src/domains/reservations/utils/insuranceOffer.js`, `server/src/domains/catalogue/models/cancellationInsuranceSeed.js`.

## site

- `wordpress-plugin` — GuestFlow Booking plugin: server-side proxy, cache, blocks (calendar, booking, properties, vouchers, session), settings page, proof-of-work, no price logic in PHP/JS. Code: `integrations/wordpress/guestflow-booking/guestflow-booking.php`, `integrations/wordpress/guestflow-booking/includes/class-gf-rest-proxy.php`, `integrations/wordpress/guestflow-booking/blocks/booking/view.js` and `integrations/wordpress/guestflow-booking/assets/booking-start-parts.js`.
- `wordpress-plugin-self-update` — the plugin updates itself natively from GuestFlow's releases through the WordPress updater. Code: `integrations/wordpress/guestflow-booking/includes/class-gf-updater.php`, `server/src/plugins/website-booking/controllers/pluginUpdateController.js`.
- `wordpress-connector-lean-pass` — connector lean pass in five lots: newest quote wins, config built only when printed, catalogue browser cache, one shared proof of work and helpers, dead routes removed, proxy route table. Code: `integrations/wordpress/guestflow-booking/assets/runtime.js`, `integrations/wordpress/guestflow-booking/includes/class-gf-blocks.php`.
- `wp-booking-widget-redesign` — unified booking widget: calendar-driven dates, steppers, resources, sticky bar, field-by-field refusals. Code: `integrations/wordpress/guestflow-booking/blocks/booking/view.js`.
- `booking-drawer-friction` — amends the drawer: no friction on the récapitulatif, « Suivant » in the bar, second action, inert hidden screen. Code: `integrations/wordpress/guestflow-booking/blocks/booking/view.js`.
- `site-english-version` — English site: language resolved per request, `lang` carried on every API call, bilingual errors and confirmations, `.po/.mo` strings. Code: `integrations/wordpress/guestflow-booking/includes/class-gf-language.php`, `server/src/plugins/website-booking/publicInputValidation.js`.
- `site-extra-guest-line` — the quote shows the extra-guest supplement as its own line and keeps the guest cap closed server-side. Code: `server/src/plugins/website-booking/publicProjections.js`, `server/src/plugins/website-booking/controllers/publicQuoteController.js`.
- `site-welcome-badges-groups-contact` — home page medallions (motorbike & bike, children & babies, groups), seasonal capacities 26 / 21, home FAQ, and the contact form relayed by GuestFlow (`POST /public/v1/contact-messages`, proof of work, operator e-mail with Reply-To, nothing stored). Code: `server/src/plugins/website-booking/controllers/publicContactMessageController.js`, connector `[guestflow_contact]`, `integrations/wordpress/solio-site/mu-plugins/gf-seo-facts.php`.
- `site-traffic-analytics` — Umami traffic stats plus booking attribution (referrer, utm, channel) stored on devis and reservations, shown by channel in finance. Code: `server/src/shared/attributionChannel.js`, `integrations/wordpress/guestflow-booking/assets/attribution.js`.
- `site-analytics-finer-measurement` — finer Umami events: gift voucher funnel, booking drop-outs (step + last field), contact clicks, 404s, reading time, robots dropped at collection, and the versioned audience report script. Code: `integrations/wordpress/guestflow-booking/assets/funnel-parts.js`.
- `payment-failure-fallback` — a site form kept in the tab across a failed payment (voucher, stay, session), « Envoyer ma demande » on a failed voucher or session payment (owner notified, buyer told), « Demandes de règlement » on the vouchers page with « Envoyer un lien de paiement ». Code: `integrations/wordpress/guestflow-booking/assets/runtime.js`, `server/src/plugins/gift-vouchers/offerService.js`, `server/src/plugins/hourly-resources/publicSessionService.js`.
