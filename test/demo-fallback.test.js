'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '../public/demo/index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
test('demo inline script parses', () => { assert.doesNotThrow(() => new vm.Script(script)); });
test('missing animation CDN reveals static hero and destroys partial smooth scrolling', () => {
  const title = {style: {}}, brand = {style: {}}, word = {style: {}};
  let destroyed = false;
  const context = {window: {}, lenis: {destroy() { destroyed = true; }},
    document: {querySelector() { return title; }, getElementById() { return brand; }, querySelectorAll() { return [word]; }}};
  const start = script.indexOf('  function staticReveal()');
  const end = script.indexOf('    gsap.registerPlugin(ScrollTrigger);', start);
  assert.ok(start >= 0 && end > start);
  vm.runInNewContext(script.slice(start, end) + '\n}\nbuildScroll();', context);
  assert.equal(title.style.opacity, '1');
  assert.equal(brand.style.visibility, 'visible');
  assert.equal(word.style.opacity, '1');
  assert.equal(context.lenis, null);
  assert.equal(destroyed, true);
  assert.match(script, /try \{ buildScroll\(\); \} catch \(e\) \{ staticReveal\(\); \}/);
  assert.match(script, /if \(window\.ScrollTrigger\) ScrollTrigger\.refresh\(\)/);
});
