import test from 'node:test';
import assert from 'node:assert/strict';
import {SCENES,sceneFor,sceneArt,createCinematics} from './dist/cinematics.mjs';
import {readFileSync} from 'node:fs';

test('extension cinematics use only public event keys, respect main milestones and reuse scenes',()=>{
  const examples=[
    [['extension-walls'], 'walls'],
    [['extension-twin-start'],'twin'],
    [['extension-mouse-power'],'mouse'],
    [['extension-hare-power'],'hare'],
    [['extension-hare-wall'],'hare'],
    [['extension-twin-win'],'win'],
    [['extension-twin-found'],'found'],
    [['extension-twin-moved'],'escape'],
    [['extension-walls','win'],'win'],
    [['extension-hare-power','extension-twin-win'],'win'],
    [['extension-twin-moved','lost'],'lost'],
    [['extension-walls','ghost-awake'],'awake'],
    [['extension-mouse-power','ghost-found'],'found'],
    [['extension-walls','extension-twin-found'],'found'],
    [['extension-hare-power','extension-twin-start'],'twin'],
    [['extension-mouse-power','night-stars'],'stars'],
    [['extension-twin-hint','animal-bat'],'null'],
    [['extension-swap-first','extension-swap-second'],'null'],
    [['extension-twin-guard'],'null']
  ];
  for (const [keys,expected] of examples) assert.equal(sceneFor(keys),expected==='null'?null:expected,keys.join(','));
});

test('extension scenes have different static symbolic art and all referenced animation classes defined',()=>{
  const css=readFileSync(new URL('./dist/cinematics.css',import.meta.url),'utf8');
  const arts=new Set();
  for(const id of ['walls','twin','mouse','hare']){
    const art=sceneArt(id); arts.add(art);
    assert.match(art, /^<svg.+aria-hidden="true"/);
    assert.doesNotMatch(art,/<image|<script|https?:|href=|data-map|data-room/);
    assert.ok(SCENES[id].ms<=3000);
    for(const [,classes] of art.matchAll(/class="([^"]+)"/g)) for (const cls of classes.split(' ').filter(Boolean)) assert.ok(css.includes('.'+cls),cls);
  }
  assert.equal(arts.size,4);
  assert.match(css, /data-motion=reduced.+animation:none!important/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test('new overlays auto-dismiss, respect reduced and off, and cannot retain physical swap overlay',async()=>{
 const savedDocument=globalThis.document,savedMedia=globalThis.matchMedia;
 const node=()=>({dataset:{},children:[],hidden:true,addEventListener(k,f){this[k]=f},replaceChildren(){this.children=[]},append(...a){this.children.push(...a)},setAttribute(){}});
 globalThis.document={createElement:node};globalThis.matchMedia=()=>({matches:false});
 const root=node();const player=createCinematics(root,{durationFactor:.01});
 try{
  assert.ok(player.show('walls'));assert.equal(root.dataset.scene,'walls');
  assert.ok(player.show('twin','reduced'));assert.equal(root.dataset.motion,'reduced');
  await new Promise(r=>setTimeout(r,60));assert.equal(root.hidden,true);
  for(const id of ['walls','mouse','hare','twin']){assert.ok(player.show(id));root.click();assert.equal(root.hidden,true);assert.equal(player.show(id,'off'),false)}
 }finally{player.clear();globalThis.document=savedDocument;globalThis.matchMedia=savedMedia}
});
