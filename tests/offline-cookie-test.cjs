const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.resolve(__dirname,'fixtures/offline-cookie-test.html'),'utf8');
function mock(){
  const list=[];
  class Element{
    constructor(id='',dataset={}){this.id=id;this.dataset=dataset;this.attributes={};this.listeners={};this.hidden=['description'].includes(id);this.textContent='';this.value=id==='mode'?'auto':'';this.children=[];}
    addEventListener(type,fn){this.listeners[type]=fn;}
    fire(type='click'){this.listeners[type]?.();}
    setAttribute(k,v){this.attributes[k]=v;}
    getAttribute(k){return this.attributes[k];}
    replaceChildren(...children){this.children=children;}
    focus(){}
  }
  const elements=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element(m[1])]));
  const languages=['tr','en','ar'].map(lang=>new Element('',{lang}));
  const actions=[['plate','category_plate'],['wrap','category_wrap'],['delivery','delivery_click']].map(([id,event])=>{const el=elements.get(id);el.dataset.event=event;return el;});
  const document={documentElement:{},getElementById:id=>elements.get(id),querySelectorAll:sel=>sel==='[data-lang]'?languages:actions,createElement:()=>new Element()};
  const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const context={document,fetch:()=>{throw Error('network forbidden')},localStorage:{setItem(){throw Error('storage forbidden')}},navigator:{sendBeacon(){throw Error('network forbidden')}}};
  vm.runInNewContext(code,context);
  return {el:id=>elements.get(id),count:()=>Number(elements.get('count').textContent),lang:lang=>languages.find(x=>x.dataset.lang===lang).fire(),document};
}
test('auto simulation starts with a fake event and rejection stops further fake events',()=>{const m=mock();assert.equal(m.count(),1);m.el('plate').fire();assert.equal(m.count(),2);m.el('reject').fire();m.el('delivery').fire();assert.equal(m.count(),2);assert.equal(m.el('banner').hidden,true);});
test('explicit opt-in starts with zero events and withdrawal stops new events',()=>{const m=mock();m.el('mode').value='manual';m.el('mode').fire('change');assert.equal(m.count(),0);m.el('plate').fire();assert.equal(m.count(),0);m.el('accept').fire();m.el('wrap').fire();assert.equal(m.count(),1);m.el('prefs').fire();m.el('reject').fire();m.el('delivery').fire();assert.equal(m.count(),1);});
test('three languages and optional details work',()=>{const m=mock();m.lang('en');assert.equal(m.el('accept').textContent,'Accept');m.lang('ar');assert.equal(m.document.documentElement.dir,'rtl');assert.equal(m.el('reject').textContent,'رفض');m.el('details').fire();assert.equal(m.el('description').hidden,false);m.el('details').fire();assert.equal(m.el('description').hidden,true);m.lang('tr');assert.equal(m.document.documentElement.dir,'ltr');});
test('reset discards synthetic events and reopens the test',()=>{const m=mock();m.el('plate').fire();m.el('reject').fire();m.el('reset').fire();assert.equal(m.count(),1);assert.equal(m.el('banner').hidden,false);});
test('fixture has no network or persistent storage integration and CSP blocks all connections',()=>{assert.match(html,/connect-src 'none'/);assert.match(html,/default-src 'none'/);assert.doesNotMatch(html,/<(?:script|img|link)[^>]+(?:src|href)=/i);assert.doesNotMatch(html,/\b(?:fetch\s*\(|sendBeacon\s*\(|XMLHttpRequest|localStorage|sessionStorage|phc_|https?:\/\/)/i);});
