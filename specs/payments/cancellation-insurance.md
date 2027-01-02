# Cancellation insurance — a guest-side option priced as a % of the stay

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Split with** | `guestFlow`: rules 1-5, 5bis, 6-13, 13bis, 14, 16, 17, 17bis, 29, 30, 36-38, 28 |
| **Branch** | `feature/cancellation-insurance` _(Claude-managed)_ |
| **Created** | 2026-08-19 |
| **Author** | Adrien |
| **Related PR** | (link once opened) |

> **Reviewed 2026-11-26 (rule-by-rule money audit).** Rules 4 and 15 annotated with the Neat-derived price override (neat-cancellation-insurance-subscription rule 13); rules 14-16 and 18-19 annotated: offered only while a live insurance plugin prices it (decision P13, plugins-phase-3b-neat).

---

## 1. Context

Two features shipped on 2026-08-19 defined what a cancellation now **costs the guest**:

- [payment-schedule-and-cancellation.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/payments/payment-schedule-and-cancellation.md) — a direct booking
  owes its acompte at the booking date and its solde at J-30; when the solde is not paid the
  operator cancels the stay and **keeps the acompte as an indemnity**
  ([database.js:1142-1148](https://github.com/adn-dev-adrien/guestFlow/blob/master/server/src/database.js#L1142-L1148), CJUE *Société thermale
  d'Eugénie-les-Bains*, C-277/05).
- [cancellation-compensation.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/payments/cancellation-compensation.md) — the mirror case on the platform
  side: what a platform pays back when the guest cancels.

Both describe money the guest **loses**. Nothing today lets the guest **cover** that loss: there is
no cancellation-insurance product anywhere in the catalogue, on the devis, or in the booking funnel
of the WordPress site.

What already exists and is reused rather than rebuilt:

- **The options catalogue.** `options` rows carry a `priceType` ∈ `per_stay` / `per_person` /
  `per_night` / `per_person_per_night` / `per_participant_progressive` / `free`, a base `price`, a
  per-property applicability pivot (`property_options`), a per-property **price override**
  (`property_option_prices`, [per-property-option-prices.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/options/per-property-option-prices.md)), a
  per-property « offert » default, a free-text `category`
  ([option-categories.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/options/option-categories.md)) and a `seedKey` identity for seeded articles.
- **One pricing engine.** [`calculateReservationQuote`](https://github.com/adn-dev-adrien/guestFlow/blob/master/server/src/domains/pricing/utils/pricing.js) prices every
  option line, freezes sold lines against a locked snapshot
  ([devis-extras-parity-and-price-lock.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/devis/devis-extras-parity-and-price-lock.md)) and is the single
  source of truth for the admin fiche, the devis PDF, the public `/quote` and the booking request.
- **A public catalogue + quote API.** `GET /public/v1/properties/:id/options` returns a grouped,
  render-ready payload and `POST /public/v1/quote` returns a full projection
  ([public-api.md](https://github.com/adn-dev-adrien/guestFlow/blob/master/specs/site/public-api.md)); the WordPress widget
  ([wp-booking-widget-redesign.md](../site/wp-booking-widget-redesign.md)) renders whatever it receives —
  option labels and unit texts are **computed server-side** in
  [`publicProjections.js`](https://github.com/adn-dev-adrien/guestflow-plugin-website-booking/blob/main/server/publicProjections.js).
- **Boot-time seeds.** [`breakfastSeed.js`](https://github.com/adn-dev-adrien/guestFlow/blob/master/server/src/domains/catalogue/models/breakfastSeed.js) is the reference
  pattern for an idempotent, non-destructive catalogue seed with a title-alias promotion path.

What is missing is (a) a **price type expressed as a percentage of the stay** — the market standard
for a cancellation guarantee — and (b) a **presentation that forces an explicit choice** in the
booking funnel: an insurance nobody noticed is an insurance nobody bought.

**Arbitrages taken with Adrien on 2026-08-19** (questionnaire):

| Subject | Decision |
|---|---|
| Pricing model | **Both** — a new generic `percent_of_stay` price type is added *alongside* the existing types. Adrien picks fixed €, per person or % later, in the Options screen, without a release. |
| Percentage base | **Accommodation only** — the nights actually charged (+ the extra-guest surcharge, which is part of the same nights bill). Options, resources and taxe de séjour are excluded. |
| Website presentation | **Dedicated block with an explicit Oui / Non choice** before validating — nothing pre-ticked, and the visitor cannot submit without answering. |

**Amendment 2026-08-20 (Adrien, questionnaire)** — after using the feature:

| Subject | Decision |
|---|---|
| Default tariff | **Per night.** The insurance is sold as a euro amount **per night of the stay**, set in Réglages → Options like any other option. `percent_of_stay` stays available (for the insurance as for any option) but is no longer the seeded default. |
| Quantity | **Always the whole stay.** Whatever the price type, the insurance is a yes/no product: no « Qté » field on the fiche, and a quantity sent by a client is clamped to 1 × the type multiplier. |
| Display order | The insurance is read **just after « Départ tardif »**, not under « A » in the alphabet — on the reservation fiche as in Réglages → Options. |

## 2. Goal

Sell a « Assurance annulation » to the guest: Adrien sets its tariff once (a euro amount **per
night**, or a fixed amount, or a percentage of the stay, per property if he wants), and every direct booking — on the WordPress site
as on the admin fiche — offers it, prices it automatically and bills it like any other extra. On the
site the visitor must say **oui** or **non** before paying: the choice can no longer be missed.

## 3. Functional rules

### 3.2 The cancellation-insurance option
15. **Unconfigured = invisible to the guest.** While the effective price/percentage for a property is
    `≤ 0`, the insurance is **not** returned by the public API and its block is **not** rendered on
    the site, so no choice is required. It stays visible in the admin catalogue so Adrien can price
    it.
    *(Amended — [neat-cancellation-insurance-subscription.md](https://github.com/adn-dev-adrien/guestflow-plugin-neat/blob/main/specs/plugins/neat-cancellation-insurance-subscription.md)
    rule 13: when the Neat-derived price is live (`dynamicPrice`), a static tariff of 0 no longer hides the
    block, the price being Neat's premium plus margin; the label then reads « Tarif calculé pour vos dates
    de séjour ». `toPublicCancellationInsurance`.)*
### 3.3 Public API

18. `GET /public/v1/properties/:id/options` **removes the insurance from `ungrouped` / `groups`** and
    returns it under a new top-level key, so no consumer can render it twice:

    ```jsonc
    {
      "ungrouped": [ … ], "groups": [ … ],
      "cancellationInsurance": {            // null when unconfigured / not applicable
        "optionId": 42,
        "title": "Assurance annulation",
        "titleEn": "Cancellation insurance",
        "description": "Garantie annulation : …",
        "priceType": "percent_of_stay",
        "percent": 4,                        // null for a fixed-price insurance
        "price": 4,
        "priceLabel": "4 % du montant du séjour",  // server-computed, rendered as-is
        "documentsUrl": null                  // the insurer's information notice, when the pricing plugin's offer carries one
      }
    }
    ```
19. `POST /public/v1/quote` gains a `cancellationInsurance` block, **always priced** — whether or not
    the visitor selected it — so the site can display the real amount beside the Oui / Non choice:

    ```jsonc
    "cancellationInsurance": {
      "optionId": 42, "title": "Assurance annulation", "description": "…",
      "priceLabel": "4 % du montant du séjour",
      "amount": 38.4,        // what it costs for THIS stay
      "selected": false      // is it in the quoted options?
    }
    ```
    `null` when unconfigured. With a processor's `offer()` (`specs/plugins/meetch-cancellation-insurance.md` rule 12), the blocks of rules 18 and 19 state `priceType: "percent_of_stay"`, the offer's total `percent`, the percentage `priceLabel` (« 6,5 % du montant du séjour ») instead of « Tarif calculé pour vos dates de séjour », and `documentsUrl`; the site links it as « Notice d'information ». The amount comes from the same engine helper as the billed line — the
    preview and the invoice can never diverge.
20. `POST /public/v1/booking-requests` is **unchanged**: the insurance travels as a normal
    `options: [{ optionId, quantity: 1 }]` entry and is priced by the engine server-side. No new
    field, no client-side amount ever trusted.

### 3.4 WordPress booking funnel

21. **A dedicated block** « Assurance annulation », rendered between « Options & suppléments » and the
    price summary — never inside the supplements list.
22. It shows the title, the description, the **amount for this stay** (from `/quote`), and two
    mutually exclusive buttons **« Oui, j'assure mon séjour » / « Non merci »**. **Nothing is
    preselected.**
23. **The choice is mandatory.** Submitting without an answer is **refused on click**, with the
    inline notice « Merci d'indiquer si vous souhaitez l'assurance annulation. » and a scroll back to
    the block — exactly how the widget already handles its required contact fields. Deliberately
    **not** a disabled button: a greyed-out button never gets to say why it is inert, and the
    disabled state stays reserved for what the visitor cannot fix by answering (unavailable dates,
    min-nights breach).
24. « Oui » adds `{ optionId, quantity: 1 }` to the `/quote` and `/booking-requests` payloads; the
    summary then shows the insurance line like any other extra. « Non » removes it. Switching back
    and forth re-quotes (existing 400 ms debounce).
25. **Before the dates are picked** there is no amount to show: the block displays the `priceLabel`
    (« 4 % du montant du séjour ») instead of a €amount, and the choice is already answerable.
26. **No block, no obligation**: when the API returns `cancellationInsurance: null` the section is not
    rendered and the submit button is gated by the existing rules only.
27. All new strings are added to the plugin's i18n table (`class-gf-blocks.php`), FR by default and
    translatable like every other widget string.

31. **No insurance line from the arrival day** *(2026-12-26, loop dec3 insurance-3)*: a policy is bought before the arrival, so a public quote or booking request
    whose arrival is today or earlier drops the line sent by a stale page (`dropInsuranceFromArrivalDay`), whatever the catalogue's question said.

---

## 4. Architecture

### 4.3 WordPress plugin (`integrations/wordpress/guestflow-booking/`)

| File | T/C | Responsibility |
|---|---|---|
| `integrations/wordpress/guestflow-booking/blocks/booking/view.js` | T | Reads `cancellationInsurance` from the options payload and from each `/quote`; renders the dedicated block with the Oui / Non choice; gates the submit button; injects the option in the payloads. |
| `integrations/wordpress/guestflow-booking/includes/class-gf-blocks.php` | T | New i18n strings (title, yes/no labels, mandatory-choice notice, price-label fallback). |
| `integrations/wordpress/guestflow-booking/assets/style.css` | T | `.gf-insurance` block + choice buttons (≥44 px targets, full-width stacked on mobile). |
| `integrations/wordpress/guestflow-booking/guestflow-booking.php` | T | Version bump `1.4.0` → `1.5.0` (header + `GF_BOOKING_VERSION`, which busts the asset cache). |
| `integrations/wordpress/guestflow-booking/includes/class-gf-rest-proxy.php` | — | Untouched: the proxy relays the whole response body. |

## 5. Data model

See the other half.

## 6. UI / UX

See the other half.

## 7. Test plan

See the other half.

## 8. Out of scope

See the other half.

## 9. Open questions

See the other half.
