'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { Script } = require('node:vm');
const cinemate = require('../lib');
const cli = require('../bin/cinemate');
const cinema = require('../public/cinema');
const models = require('../public/scene-models');
const studios = require('../public/studios');

const layouts = ['split', 'poster', 'editorial', 'arch', 'tiles', 'orbit'];
const interactions = ['turn', 'light', 'macro', 'wipe', 'scroll'];

test('the published catalogue has every combination once, under stable IDs', () => {
  const fields = cinemate.fields();
  assert.equal(fields.length, 16);
  assert.equal(cinemate.templates.length, 4800);
  const byId = new Map(cinemate.templates.map(entry => [entry.id, entry]));
  assert.equal(byId.size, 4800);
  for (const field of fields) {
    for (let variant = 0; variant < 10; variant++) {
      for (const layout of layouts) {
        for (const motion of interactions) {
          const id = [field, String(variant + 1).padStart(2, '0'), layout, motion].join('-');
          assert.deepEqual(byId.get(id), {id, field, variant, layout, motion}, id);
          assert.equal(cinema.lookup(id), byId.get(id), id);
        }
      }
    }
  }
});

test('all IDs produce complete independent sites with the requested layout, controls and model', () => {
  for (const {id, field, variant, layout, motion} of cinemate.templates) {
    // Exercise the CLI parser on all IDs without launching 4,800 subprocesses.
    const options = cli.parseArgs(['--template', id]).opts;
    const cfg = cli.buildConfig(options);
    assert.equal(cfg.template, id);
    const html = cinemate.generate(cfg);
    assert.ok(html.startsWith('<!DOCTYPE html>') && html.trimEnd().endsWith('</html>'), id);
    assert.ok(html.includes('<body class="' + layout + ' ' + motion + '"'), id);
    assert.ok(html.includes('<canvas id="product"') && html.includes('id="dial"'), id);
    assert.ok(html.includes('id="collection"'), id);
    assert.ok(html.includes('"field":"' + field + '"'), id);
    assert.ok(html.includes('"variant":' + variant + ','), id);
    assert.ok(html.includes('"mode":"' + motion + '"'), id);
    assert.equal(html.includes('id="reverse"'), motion === 'wipe', id);
    assert.equal(html.includes('<canvas class="detail"'), layout === 'tiles', id);
    assert.ok(!html.includes('<script src='), id);
  }
});

test('all 160 subjects have bilingual copy and distinct, finite mesh geometry', () => {
  for (const field of cinemate.fields()) {
    const names = {fa: new Set(), en: new Set()};
    const shapes = new Set();
    for (let variant = 0; variant < 10; variant++) {
      const id = cinema.idFor(field, variant, 'split', 'turn');
      for (const lang of ['fa', 'en']) {
        const c = cinemate.withDefaults({template: id, lang});
        assert.ok(c.heroTitle.trim() && c.description.trim(), id);
        assert.match(c.heroTitle, lang === 'en' ? /[a-z]/i : /[\u0600-\u06ff]/, id);
        names[lang].add(c.heroTitle);
      }
      const source = studios.catalog[field] ? studios : models;
      const meshes = source.modelFor(field, variant);
      assert.ok(meshes.length > 0, id);
      shapes.add(JSON.stringify(meshes.map(({rows, cols, points}) => {
        assert.equal(points.length, (rows + 1) * (cols + 1), id);
        assert.ok(points.every(p => p.length === 3 && p.every(Number.isFinite)), id);
        // A few samples suffice to catch repeated geometry without rendering pixels.
        return [rows, cols, points[0], points[Math.floor(points.length / 3)], points.at(-1)];
      })));
    }
    assert.equal(names.fa.size, 10, field);
    assert.equal(names.en.size, 10, field);
    assert.equal(shapes.size, 10, field);
  }
});

test('customized studio and general templates survive editor and JSON round trips', () => {
  for (const template of ['lighting-04-tiles-macro', 'tea-10-orbit-scroll']) {
    const cfg = {
      template, field: 'coffee', brand: 'Atelier', heroTitle: 'Custom collection',
      overlays: [['A different story']], lang: 'en', theme: 'aurora', accent: '#458a96',
      palette: 8, finish: '#771234', items: [{name: 'First', desc: 'Details'}],
      footerLinks: [{label: 'Order', href: 'https://example.org/order'}]
    };
    const first = cinemate.withDefaults(cfg);
    assert.equal(first.field, cinema.lookup(template).field);
    assert.equal(first.theme.name, 'aurora');
    assert.equal(first.theme.accent, cfg.accent);
    assert.equal(first.palette, 8);
    assert.equal(first.finish, cfg.finish);
    const again = cinemate.withDefaults(JSON.parse(JSON.stringify(first)));
    assert.deepEqual(again, first);
    const html = cinemate.generate(again);
    assert.equal(html, cinemate.generate(cfg));
    for (const token of ['dir="ltr"', 'Atelier', 'Custom collection', 'A different story',
      '#771234', '--accent:#458a96', 'https://example.org/order', '<strong>First</strong>']) {
      assert.ok(html.includes(token), token);
    }
    assert.ok(!html.includes('data-step='), 'a single item needs no step buttons');
    const empty = cinemate.generate({template, items: []});
    assert.ok(!empty.includes('href="#collection"'));
    assert.ok(empty.includes('class="cta" href="#contact"'));
  }
});

test('a generated document treats template text, CSS colours, links and JS data as separate contexts', () => {
  const bad = '"><' + '/script><script>UNSAFE()</script>';
  const cfg = {
    template: 'clinic-03-poster-wipe', heroTitle: bad, brand: bad, overlays: [[bad]],
    accent: 'red}body{display:none}', bg: 'url(unsafe)', fg: 'blue!important',
    finish: '#123456;display:none', palette: -1,
    footerLinks: [{label: bad, href: 'javascript:UNSAFE()'}],
    items: [{name: bad, desc: bad, image: 'javascript:UNSAFE()'}]
  };
  const c = cinemate.withDefaults(cfg);
  assert.match(c.finish, /^#[0-9a-f]{6}$/i);
  assert.ok(cinema.palettes[c.palette]);
  const html = cinemate.generate(cfg);
  for (const unsafe of [bad, cfg.accent, cfg.bg, cfg.fg, cfg.finish, 'javascript:UNSAFE()']) {
    assert.equal(html.includes(unsafe), false, unsafe);
  }
  assert.ok(html.includes('&lt;script&gt;UNSAFE()'));
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new Script(scripts[0][1]));
  for (const id of ['constructor', '__proto__', 'clinic-00-split-turn', bad]) {
    assert.equal(cinema.lookup(id), undefined);
  }
});

test('the CLI emits the same runnable single-file designs as the library', () => {
  const bin = path.resolve(__dirname, '../bin/cinemate.js');
  for (const template of ['scarf-10-split-turn', 'tech-02-editorial-light']) {
    const args = ['--template', template, '--lang', 'en', '--brand', 'Example', '--stdout'];
    const html = execFileSync(process.execPath, [bin, ...args], {encoding: 'utf8'});
    const expected = cinemate.generate({template, lang: 'en', brand: 'Example'});
    assert.equal(html.trim(), expected.trim());
    const script = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(script);
    assert.doesNotThrow(() => new Script(script[1]));
  }
});

test('invalid template IDs fail clearly in the library and CLI, while omission keeps classic sites', () => {
  for (const template of ['constructor', '__proto__', 'coffee-11-arch-macro', 'tea-01-split-missing']) {
    assert.throws(() => cinemate.withDefaults({template}), /unknown cinematic template/i);
    assert.throws(() => cinemate.generate({template}), /unknown cinematic template/i);
  }
  const bin = path.resolve(__dirname, '../bin/cinemate.js');
  assert.throws(
    () => execFileSync(process.execPath, [bin, '--template', 'invalid', '--stdout'], {stdio: 'pipe'}),
    error => error.status === 1 && error.stdout.length === 0 && /unknown cinematic template/i.test(error.stderr)
  );
  const classic = {field: 'coffee', brand: 'Roast'};
  assert.equal(cinemate.generate({...classic, template: undefined}), cinemate.generate(classic));
});

test('missing optional query parameters preserve template defaults and CLI output', () => {
  const template = 'jewelry-08-poster-turn';
  const query = {template, field: undefined, finish: undefined, brand: undefined, lang: undefined,
    accent: undefined, theme: undefined, surface: undefined};
  const expected = cinemate.generate({template});
  assert.equal(cinemate.generate(query), expected);
  const bin = path.resolve(__dirname, '../bin/cinemate.js');
  const html = execFileSync(process.execPath, [bin, '--template=' + template, '--stdout'], {encoding: 'utf8'});
  assert.equal(html.trim(), expected.trim());
});

test('a palette override updates all four design colours and keeps explicit colours intact', () => {
  const template = 'lighting-04-tiles-macro';
  for (const [palette, [bg, fg, accent, stage]] of cinema.palettes.entries()) {
    const cfg = cinemate.withDefaults({template, palette});
    assert.equal(cfg.palette, palette);
    assert.deepEqual([cfg.theme.bg, cfg.theme.fg, cfg.theme.accent], [bg, fg, accent]);
    const html = cinemate.generate(cfg);
    for (const [key, colour] of Object.entries({bg, fg, accent, stage})) {
      assert.ok(html.includes('--' + key + ':' + colour), key + ' in palette ' + palette);
    }
    const custom = cinemate.withDefaults({template, palette, accent: '#aa7711'});
    assert.equal(custom.theme.accent, '#aa7711');
    assert.equal(custom.theme.bg, bg);
  }
  const defaults = cinemate.withDefaults({template});
  for (const palette of [-1, 1.5, cinema.palettes.length, 'constructor']) {
    assert.deepEqual(cinemate.withDefaults({template, palette}), defaults);
  }
});

test('each motion exports a labelled play toggle, reset and slider in both languages', () => {
  for (const motion of interactions) {
    const template = cinema.idFor('ceramics', 4, 'split', motion);
    for (const lang of ['en', 'fa']) {
      const html = cinemate.generate({template, lang});
      const button = html.match(/<button id="play"[^>]*>/)[0];
      assert.match(button, /aria-pressed="false"/);
      assert.match(button, lang === 'fa' ? /aria-label="[^"]*پخش/ : /aria-label="[^"]*Play/i);
      assert.match(html, /<input id="dial" type="range"/);
      assert.match(html, /<button id="reset"/);
      assert.match(html, /playButton\.onclick\s*=\s*animate/);
      assert.match(html, /playButton\.setAttribute\('aria-pressed','true'\)/);
      assert.match(html, /playButton\.setAttribute\('aria-pressed','false'\)/);
    }
  }
});

test('each field has 300 distinct three-object sequences and localized collection headings', () => {
  for (const field of cinemate.fields()) {
    const sequences = new Set();
    const headings = [new Set(), new Set()];
    for (const entry of cinemate.templates.filter(e => e.field === field)) {
      const fa = cinema.defaults(entry.id);
      const en = cinema.defaults(entry.id, 'en');
      assert.match(fa.collectionTitle, /[\u0600-\u06ff]/);
      assert.match(en.collectionTitle, /[a-z]/i);
      headings[0].add(fa.collectionTitle);
      headings[1].add(en.collectionTitle);
      const names = fa.items.map(i => i.name);
      assert.equal(new Set(names).size, 3);
      assert.equal(names[0], fa.heroTitle);
      sequences.add(JSON.stringify(names));
    }
    assert.equal(sequences.size, 300, field);
    assert.deepEqual(headings.map(h => h.size), [6, 6]);
  }
});
