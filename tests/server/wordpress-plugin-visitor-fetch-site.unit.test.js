// specs/site/suspicious-site-requests.md rule 6 — the connector relays the visitor's `Sec-Fetch-Site` on every call. PHP is not
// run here: the suite pins the shape that makes the rule true.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const client = fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', 'integrations', 'wordpress', 'guestflow-booking', 'includes', 'class-gf-api-client.php'), 'utf8');

test('rule 6: a known value is relayed as is, none or an unknown one as « missing »', () => {
  const body = /private static function visitor_fetch_site\(\): string\n    \{[\s\S]*?\n    }\n/.exec(client)?.[0] || '';
  assert.match(body, /\$_SERVER\['HTTP_SEC_FETCH_SITE'\]\) \? \(string\) \$_SERVER\['HTTP_SEC_FETCH_SITE'\] : ''/);
  assert.match(body, /return in_array\(\$site, \['same-origin', 'same-site', 'cross-site', 'none'\], true\) \? \$site : 'missing';/);
});

test('rule 6: the header is part of every call\'s headers', () => {
  const request = /private function request\([\s\S]*?\n    }\n/.exec(client)[0];
  assert.match(/'headers'\s+=> \[[\s\S]*?\]/.exec(request)[0], /'X-GuestFlow-Visitor-Fetch-Site' => self::visitor_fetch_site\(\),/);
});
