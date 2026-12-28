'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Script, runInNewContext } = require('node:vm');
const path = require('node:path');
const routes = require('../public/journeys/routes');
const {generate} = require('../public/generator');
const {catalog} = require('../public/studios');
const {fields,idFor} = require('../public/cinema');

const read=file=>fs.readFileSync(path.join(__dirname,'../public',file));
test('the showcase has 11 distinct journeys with three decisions and local photographs each',()=>{
  const all=Object.values(routes);
  assert.equal(all.length,11);
  assert.equal(new Set(all.map(s=>s.motif)).size,all.length);
  const credits=read('journeys/credits.txt').toString();
  for(const route of all){
    assert.equal(route.steps.length,3);
    assert.equal(new Set(route.images).size,3);
    for(const [name,a,b,q,options] of route.steps){
      assert.ok([name,a,b,q].every(Boolean));
      assert.ok(options.length>=2);
      assert.equal(new Set(options.map(o=>o[0])).size,options.length);
      for(const option of options)assert.ok(option[1]);
    }
    for(const id of route.images){
      const file=id+'.webp';
      assert.equal(read('journeys/'+file).toString('ascii',8,12),'WEBP');
      assert.ok(credits.includes(file));
    }
  }
});
test('the Canvas fallback can project every route without WebGL or external files',()=>{
  const world=read('journeys/world.js').toString();
  const project=runInNewContext(world+';journeyWorld',{devicePixelRatio:1});
  for(const route of Object.values(routes)){
    let count=0;
    const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},
      arc(x,y,r){assert.ok([x,y,r].every(Number.isFinite));count++;}};
    const paint=project({clientWidth:420,getContext:t=>t==='2d'?ctx:null},route.motif,route.color);
    for(const p of [0,.5,1])paint(p,route.steps.map(step=>step[4].length-1));
    assert.equal(count,3);
  }
});
test('every field and studio carries a localized self-contained model journey, thumbnails skip it',()=>{
  for(const lang of ['en','fa']){
    const label=lang==='en'?'Scroll or select a stop':'با اسکرول یا انتخاب ایستگاه جلو بروید';
    const configs=[...Object.keys(fields).map(key=>({template:idFor(key,0,'split','turn')})),
      ...Object.keys(catalog).map(field=>({field}))];
    for(const config of configs){
      const html=generate({...config,lang});
      assert.ok(html.includes(label));
      assert.equal((html.match(/data-caption="/g)||[]).length,3);
      const [,script]=html.match(/<script>([\s\S]*?)<\/script>/);
      assert.doesNotThrow(()=>new Script(script));
      if(config.template) assert.ok(!generate(config,{thumbnail:true}).includes('id="trail"'));
    }
  }
});
