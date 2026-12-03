import test from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'

const nav = fs.readFileSync('web/src/components/Nav.jsx', 'utf8')
const docs = fs.readFileSync('docs/_layouts/default.html', 'utf8')

test('the suite launcher rides to the right of the menu trigger', () => {
  assert.ok(nav.indexOf('<AppsMenu />') > nav.indexOf('className="nav-burger"'))
  assert.ok(docs.indexOf('{% include apps-menu.html %}') > docs.indexOf('class="header-btn hamburger"'))
})

test('the paint-scheme chooser rides the menu drawer, not the header', () => {
  assert.ok(nav.indexOf('<SchemeSwitch />') > nav.indexOf('nav-sidebar-title">Appearance'))
  const sidebar = docs.indexOf('<aside class="sidebar"')
  const scheme = docs.indexOf('id="schemeSwitch"')
  assert.ok(scheme > sidebar && scheme < docs.indexOf('</aside>'))
})

const html = fs.readFileSync('web/index.html', 'utf8')

test('the wordmark is one flex item and the robots meta opts into large previews', () => {
  assert.match(nav, /<span className="brand-word">/)
  assert.match(html, /max-image-preview:large/)
})

test('prestruct owns robots.txt and the AEO policy comes from site.config.js', () => {
  assert.match(fs.readFileSync('site.config.js', 'utf8'), /robots:\s*\{\s*aeo:\s*\{\s*aiBots:\s*'allow'\s*\}\s*\}/)
  assert.match(fs.readFileSync('web/ssr.config.js', 'utf8'), /robots:\s*site\.robots/)
  assert.equal(fs.existsSync('web/public/robots.txt'), false, 'the shell must not ship a generated robots.txt')
})
