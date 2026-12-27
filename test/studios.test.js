'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const generator = require('../public/generator');
const {catalog, modelFor, paint} = require('../public/studios');

test('studio prompts select a matching interactive field without overriding classic fields',()=>{
  for(const [prompt, field] of [
    ['شال ابریشم','scarf'],['فروشگاه روسری','scarf'],['حجاب','scarf'],['vase','ceramics'],
    ['pendant light','lighting'],['coffee table','tables'],['sculpture','objects'],
    ['شیشه عطر','flacon'],['coffee shop','coffee'],['عطر','perfume'],['شالیزار','_default']
  ]) assert.equal(generator.parsePrompt(prompt).field,field,prompt);
});

test('scarf studios preserve custom colours and escape all labels on round trip',()=>{
  const name='x"><script>bad()</script>';
  const cfg=generator.withDefaults({field:'scarf',finishes:[{name,color:'#112233'},{color:'red;}'},{color:'#fff'}]});
  const html=generator.generate(JSON.parse(JSON.stringify(cfg)));
  assert.equal((html.match(/ data-color="/g)||[]).length,12);
  assert.equal((html.match(/ data-style="/g)||[]).length,6);
  assert.ok(html.includes('--color:#112233'));
  assert.ok(html.includes('&lt;script&gt;bad()'));
  assert.ok(!html.includes(name));
  assert.ok(!html.includes('red;}'));
  assert.deepEqual(cfg.finishes.slice(1).map(f=>f.color),catalog.scarf.colors.slice(1));
  assert.equal(generator.withDefaults({field:'scarf'}).finishes[0].color,catalog.scarf.colors[0]);
});

test('HTML is portable, bilingual, and includes no external script or empty gallery',()=>{
  for(const field of Object.keys(catalog)) {
    const html=generator.generate({field,lang:'en',items:[]});
    assert.match(html,/dir="ltr"/);
    assert.match(html,/Drag to rotate/);
    assert.doesNotMatch(html,/<script src|id="collection"|href="#collection"/);
    assert.match(generator.generate({field}),/برای چرخش بکشید/);
  }
});

test('all studio meshes are finite and render visible pixels from either side',()=>{
  const canvas={getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:img=>{ canvas.bitmap=img.data; }
  })};
  for(const [field,d] of Object.entries(catalog)) {
    const renders=new Set();
    for(let i=0;i<d.styles.length;i++) {
      const mesh=modelFor(field,i);
      for(const part of mesh) assert.ok(part.points.every(xyz=>xyz.every(Number.isFinite)),field);
      for(const angle of [-.38,2.8]) {
        paint(canvas,mesh,angle,d.colors[0],field,60);
        assert.ok(canvas.bitmap.filter((v,i)=>i%4===3 && v).length>240,field);
        renders.add(Buffer.from(canvas.bitmap).toString('base64'));
      }
    }
    assert.equal(renders.size,d.styles.length*2,field);
  }
});

test('only the scarf studio offers file input and pattern controls', () => {
  for (const field of Object.keys(catalog)) {
    const html = generator.generate({field});
    const buttons = html.match(/<button data-print=/g) || [];
    assert.equal(buttons.length, field === 'scarf' ? 5 : 0);
    assert.equal(html.includes('type="file"'), field === 'scarf');
    assert.equal(html.includes('createImageBitmap'), field === 'scarf');
  }
});

test('print sampling follows fabric geometry and leaves the porcelain face untouched', () => {
  const mesh = modelFor('scarf', 0);
  const canvas = {getContext: () => ({
    createImageData: (w,h) => ({data: new Uint8ClampedArray(w*h*4)}),
    putImageData: image => { canvas.bitmap = image.data; }
  })};
  function render(print) {
    paint(canvas, mesh, 0, '#813947', 'scarf', 160, 0, print);
    return canvas.bitmap;
  }
  const plain = render(null);
  const transparent = {tile:{width:1, height:1, data:[0,255,0,0]}, repeats:8};
  assert.deepEqual(render(transparent), plain);
  const tile = {width:2, height:1, data:[0,255,0,255, 0,0,255,255]};
  const printed = render({tile,repeats:8});
  assert.notDeepEqual(printed, plain);
  assert.notDeepEqual(printed, render({tile,repeats:3}));
  const face = 4*(54*160+80);
  assert.equal(plain[face+3], 255);
  assert.deepEqual(printed.slice(face,face+4), plain.slice(face,face+4));
});
