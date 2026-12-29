// specs/site/wordpress-connector-repository.md rules 2, 4 — the connector installs an archive of its own repository or of
// `guestFlow`, and of no other. The pattern is read from the PHP source and run here with the same semantics.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', 'integrations', 'wordpress', 'guestflow-booking', 'includes', 'class-gf-updater.php'), 'utf8');
const pattern = new RegExp(src.match(/PACKAGE_PATH = '#(.+?)#';/)[1]);
const asset = (repo, tag = 'v1.45.0') => `/${repo}/releases/download/${tag}/guestflow-booking-1.45.0.zip`;

test('rule 4: a release asset of guestFlow and one of guestflow-wordpress are accepted', () => {
  assert.ok(pattern.test(asset('adn-dev-adrien/guestFlow', 'v4.42.0')));
  assert.ok(pattern.test(asset('adn-dev-adrien/guestflow-wordpress')));
});

test('rule 4: any other repository is refused, look-alike addresses included', () => {
  for (const repo of ['adn-dev-adrien/guestflow', 'adn-dev-adrien/guestflow-wordpress-x', 'adn-dev-adrien/guestflow-wordpres',
    'adn-dev-adrien/guestFlow-wordpress', 'adn-dev-adrien-x/guestflow-wordpress', 'x/adn-dev-adrien/guestflow-wordpress', 'evil/guestflow-wordpress']) {
    assert.equal(pattern.test(asset(repo)), false, repo);
  }
  assert.equal(pattern.test(asset('adn-dev-adrien/guestflow-wordpress', 'v1.45.0/x')), false);
  assert.equal(pattern.test(`${asset('adn-dev-adrien/guestflow-wordpress')}.exe`), false);
  // Only github.com, over HTTPS, without a port or a user.
  assert.match(src, /strtolower\(\$parts\['host'\] \?\? ''\) !== 'github\.com' \|\| isset\(\$parts\['port'\]\) \|\| isset\(\$parts\['user'\]\)/);
  assert.match(src, /\(\$parts\['scheme'\] \?\? ''\) !== 'https'/);
});
