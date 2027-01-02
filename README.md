# GuestFlow Booking (WordPress connector)

The WordPress plugin that shows a GuestFlow instance's availability, quotes and booking requests on a website.
GPLv2 or later (see `LICENSE`). Installation: `INSTALL.md`.

## Layout

| Here | Laid in a GuestFlow checkout |
|---|---|
| `guestflow-booking/`, `INSTALL.md` | `integrations/wordpress/` |
| `tests/server/` | `server/src/tests/wordpress-connector/` |
| `tests/client/` | `client/src/__tests__/wordpress-connector/` |

`npm test` runs them alone, in the core of the latest GuestFlow release, with no checkout; run it before a pull request is merged. For a core not
released yet, from a checkout of GuestFlow: `npm run plugin:test -- <this clone>`. In GuestFlow, `node scripts/fetch-plugins.mjs` lays the locked commit,
`node scripts/fetch-plugins.mjs --local wordpress=<this clone>` lays a working copy.

## Releasing

A change adds a fragment in `versions.d/`. From a GuestFlow checkout:

```bash
node scripts/publish-plugin.mjs prepare wordpress --repo <this clone>   # then commit and push main
node scripts/publish-plugin.mjs check wordpress --repo <this clone>
node scripts/publish-plugin.mjs publish wordpress --repo <this clone> --key <registry key> --release-key <release key> [--dry-run]
```

Specs: [specs/INDEX.md](specs/INDEX.md). A change that moves a behaviour updates its spec here, in the same pull request.
