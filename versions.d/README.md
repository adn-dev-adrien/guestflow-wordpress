# Version fragments

One file per change, `wordpress--<added|changed|fixed|removed>--<slug>.md`, holding French bullets (`- …`) and nothing else:
they become the changelog WordPress shows. `publish-plugin.mjs prepare wordpress` deduces the version, writes it in the
plugin header, `GF_BOOKING_VERSION` and `readme.txt`, and deletes the fragments. Never set a version by hand.
