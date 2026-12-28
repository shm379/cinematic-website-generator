/*
 * Cinematic Website Generator — Express server
 * --------------------------------------------
 * Serves:
 *   /            → the BUILDER PANEL (public/index.html). Enter a brand + field
 *                  of work and it generates a cinematic scroll-driven site live,
 *                  fully client-side (so it also works on a static host).
 *   /demo        → a real, polished example built from the same design system
 *                  (public/demo/index.html — the "خشخاش" brand). This one uses
 *                  the original ~227 video frames in public/frames/.
 *   /generator.js → the generation engine (shared by the panel and the API).
 *
 * Optional API (handy for programmatic / server-side generation):
 *   POST /api/generate   body: a config object (see public/generator.js)
 *                        → { html }  the full single-file site
 *   GET  /api/site?...   same, but returns the rendered HTML directly so you
 *                        can preview a generated site at a real URL, e.g.
 *                        /api/site?field=coffee&brand=My%20Cafe
 *
 * The demo's hero frames were pre-extracted once from a source video. If
 * public/frames/ is ever emptied, regenerate them with ffmpeg:
 *   ffmpeg -i resourcess-assets/video-01.mp4 -vf "fps=7.5,scale=1600:-2" -q:v 3 \
 *          public/frames/frame_%04d.jpg
 *   ffmpeg -ss 24.9 -i resourcess-assets/video-01.mp4 -frames:v 1 -q:v 3 public/newsletter-bg.jpg
 */

const express = require('express');
const fs = require('fs');
const path = require('path');
const CWG = require('./public/generator.js');

const app = express();
app.use(express.json({ limit: '256kb' }));

// --- Asset sanity check for the /demo example (runs once at startup) -------
function checkAssets() {
  const framesDir = path.join(__dirname, 'public', 'frames');
  let count = 0;
  try {
    count = fs.readdirSync(framesDir).filter((f) => f.endsWith('.jpg')).length;
  } catch (_) {
    /* frames folder missing */
  }
  if (count < 200) {
    console.warn(`\n⚠  public/frames/ has ${count} frames — the /demo example expects ~227.`);
    console.warn('   See the ffmpeg commands at the top of server.js to regenerate them.\n');
  } else {
    console.log(`✓ ${count} demo hero frames ready.`);
  }
}

// --- API: generate a site from a config ----------------------------------
app.post('/api/generate', (req, res) => {
  try {
    const html = CWG.generate(req.body || {});
    res.json({ html });
  } catch (err) {
    res.status(400).json({ error: String(err && err.message ? err.message : err) });
  }
});

// --- API: render a generated site directly (query → site) ----------------
app.get('/api/site', (req, res) => {
  try {
    const q = req.query || {};
    const cfg = {
      template: q.template, finish: q.finish, field: q.field, brand: q.brand,
      palette: typeof q.palette === 'string' && /^\d+$/.test(q.palette) ? Number(q.palette) : undefined,
      lang: q.lang, accent: q.accent, theme: q.theme, surface: q.surface
    };
    res.type('html').send(CWG.generate(cfg));
  } catch (err) {
    res.status(400).type('text').send('Could not generate: ' + (err && err.message));
  }
});

// --- API: mega-prompt → site ---------------------------------------------
// Turns a free-text description into a full config + HTML. Resolution order:
//   1. NabuGate — the org's OpenAI-compatible AI gateway (when NABU_BASE_URL is
//      set), so this project never talks to a model provider directly.
//   2. Claude via the Anthropic SDK (when ANTHROPIC_API_KEY is set).
//   3. the keyless heuristic parser in generator.js.
// It always returns a result.

// buildConfigSystemPrompt is the shared instruction that makes the model emit a
// strict JSON config the generator understands. Kept in one place so every AI
// path (NabuGate, Anthropic) produces the same shape.
function buildConfigSystemPrompt() {
  const fields = Object.keys(CWG.presets).join(', ');
  const themes = Object.keys(CWG.themes).filter((t) => t[0] !== '_').join(', ');
  return (
    'You convert a business description into a JSON config for a cinematic website generator. ' +
    'Return ONLY a JSON object — no prose, no markdown fences. Keys: ' +
    'brand (string), field (one of: ' + fields + '), lang ("fa" or "en", inferred from the description language), ' +
    'theme (one of: ' + themes + ' — pick the visual register that suits the brand; it sets the palette, ' +
    'the ambient motif and the card surface. Omit `accent` unless the description names a specific colour, ' +
    'so the theme stays coherent), ' +
    'heroTitle (1-2 words for the big hero word, in the chosen language), ' +
    'eyebrow, collectionTitle, overlays (array of 2-4 entries, each an array of 1-2 short poetic lines), ' +
    'items (array of EXACTLY 3 objects: {name, blend, desc, price, meta, badge?}), ' +
    'newsletterTitle, newsletterSub, footerNote. Write ALL copy in the chosen language. Keep it elegant and on-brand. ' +
    'For interactive 3D studios use scarf (headscarf try-on), ceramics (vase), lighting (pendant), ' +
    'objects (sculpture), tables (side table) or flacon (perfume bottle). For these fields omit theme ' +
    'and supply one short instruction in overlays about rotating and selecting finishes.'
  );
}

// extractJSON pulls the first {...} object out of a model's text response.
function extractJSON(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a === -1 || b === -1) throw new Error('no JSON in model response');
  return JSON.parse(text.slice(a, b + 1));
}

// configFromPromptNabu routes the mega-prompt through NabuGate's OpenAI-wire
// /v1/chat/completions. Returns null (skip) when NABU_BASE_URL is not set.
async function configFromPromptNabu(prompt) {
  const base = process.env.NABU_BASE_URL;
  if (!base) return null;
  if (typeof fetch !== 'function') return null; // Node 18+ (global fetch) required
  const r = await fetch(base.replace(/\/+$/, '') + '/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (process.env.NABU_API_KEY || '')
    },
    body: JSON.stringify({
      model: process.env.NABU_MODEL || 'nabu-smart',
      temperature: 0.7,
      max_tokens: 2000,
      messages: [
        { role: 'system', content: buildConfigSystemPrompt() },
        { role: 'user', content: String(prompt || '') }
      ]
    })
  });
  const data = await r.json();
  if (!r.ok) throw new Error((data.error && data.error.message) || ('NabuGate error ' + r.status));
  const text = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  return extractJSON(text);
}

async function configFromPromptLLM(prompt) {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  let Mod;
  try { Mod = require('@anthropic-ai/sdk'); } catch (_) { return null; } // optional dep
  const Anthropic = Mod && Mod.default ? Mod.default : Mod;
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const model = process.env.CLAUDE_MODEL || 'claude-opus-4-8';
  const msg = await client.messages.create({
    model: model,
    max_tokens: 2000,
    system: buildConfigSystemPrompt(),
    messages: [{ role: 'user', content: String(prompt || '') }]
  });
  const text = (msg.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  return extractJSON(text);
}

// withTimeout settles with p, or rejects once ms have elapsed, so one slow
// upstream cannot hold a page-generation request open indefinitely.
function withTimeout(p, ms, label) {
  let t;
  return Promise.race([
    Promise.resolve(p).finally(() => clearTimeout(t)),
    new Promise((_, reject) => {
      t = setTimeout(() => reject(new Error((label || 'operation') + ' timed out after ' + ms + 'ms')), ms);
    })
  ]);
}

// autofillPhotos gives a prompt-built site real photography.
//
// The mega-prompt flow hands back a FINISHED page, so without this every card
// ships the generated initial-glyph placeholder and the result reads as a
// wireframe rather than a site. It fills only cards the model did not already
// supply an image for, and is best-effort by design: any failure leaves the
// placeholders in place, which still render correctly.
//
// Returns the source label it used, or null when it changed nothing.
async function autofillPhotos(full, prompt) {
  if (CWG.isStudio(full.field)) return null;
  const hasNabuImg = hasNabuImageSource();
  if (!hasNabuImg && !hasStockSource()) return null;
  const items = Array.isArray(full.items) ? full.items : [];
  const missing = items.filter((it) => it && !it.image).length;
  if (!missing) return null;

  const opts = {
    field: full.field,
    brand: full.brand,
    accent: full.theme && full.theme.accent,
    prompt: prompt,
    count: missing
  };
  const out = hasNabuImg ? await nabuPhotos(opts) : await pexelsPhotos(opts);
  const urls = ((out && out.photos) || []).map((p) => p && p.url).filter(Boolean);
  let used = 0;
  for (const it of items) {
    if (it && !it.image && urls[used]) { it.image = urls[used]; used++; }
  }
  return used ? ((out && out.source) || 'stock') : null;
}

app.post('/api/generate-from-prompt', async (req, res) => {
  const prompt = (req.body && req.body.prompt) || '';
  if (!String(prompt).trim()) return res.status(400).json({ error: 'prompt is required' });
  let config = null, via = 'heuristic';
  // 1) NabuGate (central gateway) — preferred when configured.
  try {
    config = await configFromPromptNabu(prompt);
    if (config) via = 'nabugate';
  } catch (err) {
    console.warn('NabuGate prompt parse failed, trying next:', err && err.message);
    config = null;
  }
  // 2) Anthropic SDK directly.
  if (!config) {
    try {
      config = await configFromPromptLLM(prompt);
      if (config) via = 'llm';
    } catch (err) {
      console.warn('LLM prompt parse failed, falling back to heuristic:', err && err.message);
      config = null;
    }
  }
  // 3) keyless heuristic — always works.
  if (!config) config = CWG.parsePrompt(prompt);
  try {
    const full = CWG.withDefaults(config);
    // Real photography, best effort. Callers that want the placeholders (a
    // fast preview, or a caller supplying its own art) can pass photos:false.
    let photos = null;
    if (req.body && req.body.photos !== false) {
      try {
        photos = await withTimeout(autofillPhotos(full, prompt), 12000, 'photo autofill');
      } catch (err) {
        // the page is already complete without them — never fail on this
        console.warn('photo autofill skipped:', err && err.message);
      }
    }
    // generate AFTER the fill so the photos are in the returned HTML
    res.json({ via: via, photos: photos, config: full, html: CWG.generate(full) });
  } catch (err) {
    res.status(400).json({ error: String(err && err.message ? err.message : err) });
  }
});

// --- Images: AI generation (preferred) → stock photos → OpenAI fallback --------
//
// POST /api/image  body: { field, style, brand, accent, prompt, size, query? }
//   → { url, source, ... }
//
// Preference order:
//   1. NABU_BASE_URL + NABU_IMAGE_MODEL set → NabuGate AI image generation
//      (routes through the gateway, e.g. to imagen.nabuxai.com / mrc_imaggen).
//   2. NABU_BASE_URL set → NabuGate photo proxy (Pexels behind the gateway).
//   3. PEXELS_API_KEY set → talk to Pexels directly (legacy/local mode).
//   4. OPENAI_API_KEY set → generate an image with gpt-image.
//   5. else → a friendly "configure a key" error.

// hasNabuImageSource reports whether the gateway can generate images for us.
function hasNabuImageSource() {
  return !!(process.env.NABU_BASE_URL && process.env.NABU_IMAGE_MODEL);
}

// hasStockSource reports whether any stock-photo path is configured.
function hasStockSource() {
  return !!(process.env.NABU_BASE_URL || process.env.PEXELS_API_KEY);
}

// nabuPhotoSearch calls NabuGate's normalized Pexels proxy. Same response
// shape as Pexels itself (photos[].src sizes, photographer, total_results),
// so both stock paths below can share the shaping code.
async function nabuPhotoSearch(params) {
  const base = process.env.NABU_BASE_URL.replace(/\/+$/, '');
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v) !== '') qs.set(k, String(v));
  }
  const r = await fetch(base + '/v1/photos/search?' + qs.toString(), {
    headers: { Authorization: 'Bearer ' + (process.env.NABU_API_KEY || '') }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.error && data.error.message) || ('NabuGate photos error ' + r.status));
  return data;
}

// pexelsRequest hits the Pexels API directly (legacy mode, PEXELS_API_KEY).
async function pexelsRequest(endpoint, params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v) !== '') qs.set(k, String(v));
  }
  const r = await fetch('https://api.pexels.com/v1/' + endpoint + '?' + qs.toString(), {
    headers: { Authorization: process.env.PEXELS_API_KEY }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data && (data.error || data.code)) || ('Pexels API error ' + r.status));
  return data;
}

// stockSearch is the single entry point for stock photos: NabuGate proxy when
// configured, direct Pexels otherwise. `query: ""` means the curated feed.
async function stockSearch(params) {
  if (process.env.NABU_BASE_URL) return nabuPhotoSearch(params);
  const { query } = params;
  if (query) return pexelsRequest('search', params);
  return pexelsRequest('curated', { page: params.page, per_page: params.per_page });
}

// English query terms per field — Pexels indexes English best, and the card
// copy is often Persian, so we drive the search from the field of work.
const PEXELS_FIELD_QUERY = {
  scarf: 'silk hijab scarf',
  ceramics: 'ceramic pottery vase',
  lighting: 'pendant lights',
  objects: 'abstract sculpture',
  tables: 'wooden side table',
  flacon: 'perfume bottle',
  tea: 'herbal tea cup',
  coffee: 'coffee cup cafe',
  perfume: 'perfume bottle',
  jewelry: 'gold jewelry luxury',
  realestate: 'modern architecture building interior',
  restaurant: 'gourmet food plate restaurant',
  fitness: 'gym fitness workout',
  clinic: 'medical health clinic',
  tech: 'technology abstract',
  fashion: 'fashion model style',
  _default: 'elegant business'
};
const PEXELS_STYLE_HINT = { cinematic: 'dark moody', product: 'studio', artistic: 'abstract' };

function buildPexelsQuery(o) {
  o = o || {};
  if (o.query && String(o.query).trim()) return String(o.query).trim();
  const base = PEXELS_FIELD_QUERY[o.field] || PEXELS_FIELD_QUERY._default;
  // borrow any latin words from the (possibly localized) prompt to sharpen it
  const latin = String(o.prompt || '').match(/[A-Za-z][A-Za-z-]{2,}/g) || [];
  const extra = latin.slice(0, 2).join(' ');
  const hint = PEXELS_STYLE_HINT[o.style] || '';
  return [base, extra, hint].filter(Boolean).join(' ');
}

async function pexelsImage(o) {
  const query = buildPexelsQuery(o);
  const data = await stockSearch({ query: query, orientation: 'landscape', size: 'large', per_page: 15 });
  const photos = (data && data.photos) || [];
  if (!photos.length) throw new Error('No stock photos for "' + query + '"');
  // pick a random result so repeated clicks give variety
  const pick = photos[Math.floor(Math.random() * photos.length)];
  const src = pick.src || {};
  return {
    url: src.landscape || src.large2x || src.large || src.original,
    source: process.env.NABU_BASE_URL ? 'nabugate-pexels' : 'pexels',
    query: query,
    photographer: pick.photographer,
    photographer_url: pick.photographer_url,
    pexels_url: pick.url || pick.pexels_url
  };
}

// pexelsPhotos returns up to `count` DISTINCT stock photos for a field in a
// single search — used to hydrate all collection cards at once so a generated
// site shows real photography by default, instead of one manual call per card.
async function pexelsPhotos(o) {
  const count = clampInt(o.count, 3, 1, 12);
  const query = buildPexelsQuery(o);
  // over-fetch so we can drop duplicates and still return `count` distinct shots
  const perPage = Math.min(80, Math.max(15, count * 4));
  const data = await stockSearch({ query: query, orientation: 'landscape', size: 'large', per_page: perPage });
  const photos = (data && data.photos) || [];
  if (!photos.length) throw new Error('No stock photos for "' + query + '"');
  // shuffle for variety, then take distinct-by-id
  const pool = photos.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  const seen = new Set();
  const out = [];
  for (const p of pool) {
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    const src = p.src || {};
    const url = src.landscape || src.large2x || src.large || src.original;
    if (!url) continue;
    out.push({
      url: url,
      photographer: p.photographer,
      photographer_url: p.photographer_url,
      pexels_url: p.url || p.pexels_url
    });
    if (out.length >= count) break;
  }
  return {
    photos: out,
    source: process.env.NABU_BASE_URL ? 'nabugate-pexels' : 'pexels',
    query: query
  };
}

const IMAGE_STYLES = {
  cinematic: 'cinematic, dramatic moody lighting, shallow depth of field, atmospheric, premium film still',
  product: 'clean product photography, soft studio lighting, minimal uncluttered background, centred, crisp detail, e-commerce hero',
  artistic: 'artistic, painterly, abstract textures, rich gradients, evocative, editorial'
};
function buildImagePrompt(o) {
  const style = IMAGE_STYLES[o.style] || IMAGE_STYLES.cinematic;
  const preset = CWG.presetFor(o.field);
  const subject = (o.prompt && String(o.prompt).trim()) ||
    ('a hero image representing ' + (preset.label || 'a premium brand'));
  const parts = [
    subject,
    'Style: ' + style + '.',
    o.brand ? ('Brand mood: ' + o.brand + '.') : '',
    o.accent ? ('Accent colour ' + o.accent + '.') : '',
    'Dark, premium, high quality. No text, no logo, no watermark.'
  ];
  return parts.filter(Boolean).join(' ');
}

async function openaiImage(o) {
  const key = process.env.OPENAI_API_KEY;
  const prompt = buildImagePrompt(o);
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-1',
      prompt: prompt,
      n: 1,
      size: o.size || '1536x1024'
    })
  });
  const data = await r.json();
  if (!r.ok) throw new Error((data.error && data.error.message) || 'image API error');
  const b64 = data.data && data.data[0] && data.data[0].b64_json;
  if (!b64) throw new Error('no image returned');
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const dir = path.join(__dirname, 'public', 'generated');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, id + '.png'), Buffer.from(b64, 'base64'));
  return { url: '/generated/' + id + '.png', source: 'openai', prompt: prompt };
}

// saveGeneratedImage writes a base64 image to public/generated and returns a
// same-origin URL. Used by both the NabuGate and OpenAI image paths.
function saveGeneratedImage(b64, ext) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const dir = path.join(__dirname, 'public', 'generated');
  fs.mkdirSync(dir, { recursive: true });
  const fileName = id + (ext || '.png');
  fs.writeFileSync(path.join(dir, fileName), Buffer.from(b64, 'base64'));
  return '/generated/' + fileName;
}

// normalizeImageItem handles both b64_json and url responses from an
// OpenAI-compatible image generation endpoint.
function normalizeImageItem(item) {
  if (!item) return null;
  if (item.b64_json) return { url: saveGeneratedImage(item.b64_json, '.png') };
  if (item.url) return { url: item.url };
  return null;
}

// nabuImage calls the NabuGate OpenAI-compatible image generation endpoint.
// Set NABU_IMAGE_MODEL (e.g. "mrc_imaggen") to enable this path.
async function nabuImage(o) {
  const base = process.env.NABU_BASE_URL;
  const model = process.env.NABU_IMAGE_MODEL;
  if (!base || !model) return null;
  const prompt = buildImagePrompt(o);
  const r = await fetch(base.replace(/\/+$/, '') + '/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (process.env.NABU_API_KEY || '')
    },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      n: 1,
      size: o.size || '1536x1024'
    })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.error && data.error.message) || ('NabuGate image error ' + r.status));
  const item = normalizeImageItem(data.data && data.data[0]);
  if (!item) throw new Error('no image returned');
  return { url: item.url, source: 'nabugate', prompt: prompt };
}

// nabuPhotos batches several distinct AI-generated images for the collection
// cards in one request. Falls back to separate calls if the gateway does not
// honour n > 1.
async function nabuPhotos(o) {
  const base = process.env.NABU_BASE_URL;
  const model = process.env.NABU_IMAGE_MODEL;
  if (!base || !model) return null;
  const count = clampInt(o.count, 3, 1, 12);
  const prompt = buildImagePrompt(o);
  const r = await fetch(base.replace(/\/+$/, '') + '/v1/images/generations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + (process.env.NABU_API_KEY || '')
    },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      n: count,
      size: o.size || '1536x1024'
    })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((data.error && data.error.message) || ('NabuGate photos error ' + r.status));
  const items = (data.data || []).slice(0, count);
  if (!items.length) {
    // Some gateways ignore n > 1; fall back to serial single generations.
    const photos = [];
    for (let i = 0; i < count; i++) {
      const one = await nabuImage(Object.assign({}, o, { prompt: prompt + ' — variation ' + (i + 1) }));
      photos.push({ url: one.url });
    }
    return { photos: photos, source: 'nabugate', prompt: prompt };
  }
  const photos = items.map(normalizeImageItem).filter(Boolean);
  if (!photos.length) throw new Error('no images returned');
  return { photos: photos, source: 'nabugate', prompt: prompt };
}

app.post('/api/image', async (req, res) => {
  if (typeof fetch !== 'function') return res.status(500).json({ error: 'Node 18+ (global fetch) is required for images.' });
  const body = req.body || {};
  const hasNabuImg = hasNabuImageSource();
  const hasStock = hasStockSource();
  const hasOpenAI = !!process.env.OPENAI_API_KEY;

  if (!hasNabuImg && !hasStock && !hasOpenAI) {
    return res.status(400).json({ error: 'No image source configured. Set NABU_BASE_URL + NABU_IMAGE_MODEL for AI generation, or NABU_BASE_URL (+NABU_API_KEY) for the gateway photo proxy, or PEXELS_API_KEY (direct stock photos) or OPENAI_API_KEY (AI) on the server.' });
  }

  // 1) NabuGate AI image generation — preferred when configured.
  if (hasNabuImg) {
    try {
      return res.json(await nabuImage(body));
    } catch (err) {
      console.warn('NabuGate image failed, trying next:', err && err.message);
      if (!hasStock && !hasOpenAI) return res.status(502).json({ error: String(err && err.message ? err.message : err) });
    }
  }

  // 2) Stock photos.
  if (hasStock) {
    try {
      return res.json(await pexelsImage(body));
    } catch (err) {
      if (!hasOpenAI) return res.status(502).json({ error: String(err && err.message ? err.message : err) });
      console.warn('Stock image failed, falling back to OpenAI:', err && err.message);
    }
  }

  // 3) OpenAI fallback.
  try {
    return res.json(await openaiImage(body));
  } catch (err) {
    res.status(502).json({ error: String(err && err.message ? err.message : err) });
  }
});

// --- API: batch card photos ----------------------------------------------
// POST /api/photos  body: { field, style, query?, count? }
//   → { photos: [{ url, photographer, ... }], source, query }
//
// Batch sibling of /api/image: fills every collection card in a single
// request so a generated site shows photography by default. Uses NabuGate AI
// generation when configured, otherwise stock photos.
app.post('/api/photos', async (req, res) => {
  if (typeof fetch !== 'function') return res.status(500).json({ error: 'Node 18+ (global fetch) is required for images.' });
  const hasNabuImg = hasNabuImageSource();
  const hasStock = hasStockSource();
  if (!hasNabuImg && !hasStock) {
    return res.status(400).json({ error: 'No image source configured. Set NABU_BASE_URL + NABU_IMAGE_MODEL for AI generation, or NABU_BASE_URL (+NABU_API_KEY) / PEXELS_API_KEY for stock photos.' });
  }
  try {
    if (hasNabuImg) return res.json(await nabuPhotos(req.body || {}));
    return res.json(await pexelsPhotos(req.body || {}));
  } catch (err) {
    res.status(502).json({ error: String(err && err.message ? err.message : err) });
  }
});

// --- API: image gallery search (Pexels) ----------------------------------
// GET /api/gallery?query=coffee&page=1&per_page=24&orientation=landscape
//   → { query, page, per_page, total_results, next_page, photos: [...] }
// With no query it returns Pexels' "curated" feed, so the gallery has something
// to show on first load. Requires PEXELS_API_KEY; without it, a friendly error.

// normalizePexelsPhoto keeps only the fields the gallery UI needs (and the
// attribution Pexels asks us to display).
function normalizePexelsPhoto(p) {
  const src = p.src || {};
  return {
    id: p.id,
    width: p.width,
    height: p.height,
    alt: p.alt || '',
    avg_color: p.avg_color || '#15151f',
    src: {
      tiny: src.tiny,
      medium: src.medium,
      large: src.large,
      large2x: src.large2x,
      original: src.original
    },
    photographer: p.photographer,
    photographer_url: p.photographer_url,
    pexels_url: p.url
  };
}

// clampInt parses n and bounds it to [min, max], falling back to def.
function clampInt(n, def, min, max) {
  const v = parseInt(n, 10);
  if (!Number.isFinite(v)) return def;
  return Math.min(max, Math.max(min, v));
}

async function pexelsSearch(opts) {
  const query = String(opts.query || '').trim();
  const page = clampInt(opts.page, 1, 1, 1000);
  const perPage = clampInt(opts.per_page, 24, 1, 80); // Pexels caps per_page at 80
  const orientation = String(opts.orientation || '').trim();
  const data = await stockSearch({
    query: query,
    page: page,
    per_page: perPage,
    orientation: ['landscape', 'portrait', 'square'].includes(orientation) ? orientation : ''
  });
  const photos = ((data && data.photos) || []).map(normalizePexelsPhoto);
  const total = (data && data.total_results) || photos.length;
  return {
    query: query,
    page: page,
    per_page: perPage,
    total_results: total,
    next_page: !!(data && data.next_page) || page * perPage < total,
    photos: photos
  };
}

app.get('/api/gallery', async (req, res) => {
  if (typeof fetch !== 'function') return res.status(500).json({ error: 'Node 18+ (global fetch) is required for the gallery.' });
  if (!hasStockSource()) {
    return res.status(400).json({ error: 'No stock-photo source configured. Set NABU_BASE_URL (+NABU_API_KEY) to use the gateway photo proxy, or PEXELS_API_KEY for direct access (free key at https://www.pexels.com/api/).' });
  }
  try {
    const out = await pexelsSearch(req.query || {});
    res.json(out);
  } catch (err) {
    res.status(502).json({ error: String(err && err.message ? err.message : err) });
  }
});

// --- Health check (for Docker / Coolify) ---------------------------------
app.get('/healthz', (req, res) => res.json({ ok: true, service: 'cinemate' }));

// --- Static files (landing, app.js, generator.js, builder, demo, assets) --
// Resolve before express.static redirects /shops to the asset directory.
// Canonical file URLs keep relative scripts, fonts and exports at the root.
for (const name of ['shops', 'library', 'stories']) {
  app.get('/' + name, (req, res) => {
    const query = req.originalUrl.indexOf('?');
    res.redirect(302, '/' + name + '.html' + (query < 0 ? '' : req.originalUrl.slice(query)));
  });
}
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/builder', (req, res) => res.sendFile(path.join(__dirname, 'public', 'builder.html')));
app.get('/gallery', (req, res) => res.sendFile(path.join(__dirname, 'public', 'gallery.html')));

/* Bind to the platform-provided PORT/HOST so reverse proxies (Coolify,
   Docker, Heroku, Railway, …) can reach the container.
   - HOST defaults to 0.0.0.0 so the container is reachable from outside,
     never just 127.0.0.1.
   - When PORT is set by the platform we bind EXACTLY to it (no fallback) —
     incrementing to a free port would make the proxy route to a port the
     app no longer listens on, so traffic silently never arrives.
   - Only in local dev (no PORT) do we fall back to the next free port. */
var HOST = process.env.HOST || '0.0.0.0';
var ENV_PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : null;

function banner(port) {
  console.log('Cinemate running on ' + HOST + ':' + port);
  console.log('  Home:    http://localhost:' + port + '/');
  console.log('  Builder: http://localhost:' + port + '/builder');
  console.log('  Gallery: http://localhost:' + port + '/gallery');
  console.log('  Demo:    http://localhost:' + port + '/demo');
  console.log('  Health:  http://localhost:' + port + '/healthz');
}

function tryListen(port, triesLeft) {
  var server = app.listen(port, HOST);
  var failed = false;
  server.on('error', function (err) {
    failed = true;
    if (err.code === 'EADDRINUSE' && triesLeft > 0) {
      console.warn('Port ' + port + ' is in use — trying ' + (port + 1) + '…');
      tryListen(port + 1, triesLeft - 1);
    } else {
      console.error('Could not start server: ' + err.message);
      process.exit(1);
    }
  });
  server.on('listening', function () {
    setImmediate(function () { if (!failed && server.listening) banner(port); });
  });
}

checkAssets();
if (ENV_PORT) {
  /* Platform-provided port: bind exactly, fail loudly if it is taken. */
  tryListen(ENV_PORT, 0);
} else {
  /* Local dev: prefer 3000, fall back to the next free port. */
  tryListen(3000, 8);
}
