'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

const cwd = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(cwd, 'public', file), 'utf8');

test('the three stores have two-sided tours, high-resolution lookbooks and navigation', () => {
  const home = read('index.html');
  assert.match(home, /shops\.html\?shop=silk/);
  const library = read('library.html');
  const entry = read('shops.html');
  for (const name of ['story', 'tour', 'store']) {
    assert.ok(entry.includes('src="shops/' + name + '.js"'));
    assert.ok(read('shops/' + name + '.js').length);
  }
  for (const shop of ['silk', 'atelier', 'gelato']) {
    assert.ok(library.includes('href="shops.html?shop=' + shop + '"'));
    for (const suffix of ['', '-0', '-1', '-2', '-a', ...(shop === 'gelato' ? [] : ['-b'])]) {
      const img = fs.readFileSync(path.join(cwd,'public/shops',shop + suffix + '.webp'));
      assert.equal(img.toString('ascii', 0, 4), 'RIFF');
      assert.equal(img.toString('ascii', 8, 12), 'WEBP');
      assert.ok(img.length > 30000);
    }
  }
});

test('container probe ignores proxies and rejects error pages and unrelated services', async t => {
  let status = 200;
  let body = JSON.stringify({ok:true, service:'cinemate'});
  const server = http.createServer((req, res) => {
    assert.equal(req.url, '/healthz');
    res.writeHead(status).end(body);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const check = async () => {
    const child = spawn(process.execPath, ['healthcheck.js'], {
      cwd, env: {...process.env, PORT:String(server.address().port),
        http_proxy:'http://127.0.0.1:1', HTTP_PROXY:'http://127.0.0.1:1'}
    });
    return (await once(child,'close'))[0];
  };
  assert.equal(await check(), 0);
  status = 503;
  assert.equal(await check(), 1);
  status = 200;
  body = 'OK';
  assert.equal(await check(), 1);
  body = JSON.stringify({ok:true, service:'another'});
  assert.equal(await check(), 1);
});

test('short story, store and library links retain query parameters and resolve assets from the root', async t => {
  const portFinder = http.createServer();
  portFinder.listen(0, '127.0.0.1');
  await once(portFinder, 'listening');
  const port = portFinder.address().port;
  await new Promise(resolve => portFinder.close(resolve));
  const child = spawn(process.execPath, ['server.js'], {
    cwd, env: {...process.env, PORT:String(port), HOST:'127.0.0.1'}
  });
  t.after(() => child.kill());
  await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', () => reject(new Error('Server stopped during startup')));
    child.stdout.on('data', chunk => {
      if (chunk.toString().includes('Cinemate running')) resolve();
    });
  });
  const base = 'http://127.0.0.1:' + port;
  for (const name of ['stories', 'shops', 'library']) {
    for (const end of ['', '/']) {
      const res = await fetch(base + '/' + name + end + '?shop=silk&x=a%20b');
      assert.equal(res.url, base + '/' + name + '.html?shop=silk&x=a%20b');
      const source = (await res.text()).match(/<script src="([^"]+)"/);
      assert.ok(source);
      const js = await fetch(new URL(source[1], res.url));
      assert.equal(js.status, 200);
      assert.match(js.headers.get('content-type'), /javascript/);
    }
  }
});
