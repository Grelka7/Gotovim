// Exercise the application's real navigation stack with deterministic pointer timings.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {openOffline,storage}=require('./check.cjs');
storage.clear();
const ctx=openOffline();
const run=source=>vm.runInContext(source,ctx);
const {document,window}=ctx;
function element() {
  return {
    childNodes:[],style:{setProperty(k,v){this[k]=v;},removeProperty(k){delete this[k];}},
    classList:{add(){},remove(){},toggle(){}},
    append(...children){this.childNodes.push(...children);},
    replaceChildren(...children){this.childNodes=children;},
    contains(){return true;},closest(){return null;},
    setAttribute(){},removeAttribute(){},cloneNode:element,remove(){},
    querySelectorAll(){return [];},querySelector(){return null;},
    addEventListener(type,fn){this[type]=fn;},removeEventListener(type){delete this[type];}
  };
}
const app=Object.assign(document.querySelector('#app'),element());
Object.assign(document.querySelector('#tabs'),element());
document.body=element();
document.createElement=element;
window.innerWidth=390;
window.scrollTo=(_,y)=>{ctx.scrollY=y;};
ctx.setTimeout=()=>1;
ctx.clearTimeout=()=>{};
function send(type,x,t,y=180,target=app) {
  document.listeners[type]({type,isPrimary:true,button:0,pointerId:1,clientX:x,clientY:y,timeStamp:t,target});
}
function finish(x,t,type='pointerup') {
  send(type,x,t);
  app.transitionend?.({target:app,propertyName:'transform'});
  assert.equal(app.style.transform,undefined);
  assert.equal(app.style.opacity,undefined);
}
function blocked(x=5,target=app,y=180) {
  send('pointerdown',x,0,180,target);
  send('pointermove',x+55,40,y);
  assert.equal(app.style.transform,undefined);
  finish(x+190,80);
}
run("switchTab('catalog'); query='курица'; filters.max=30; pageSize=36");
blocked();
const field={value:'курица с картошкой'};
app.replaceChildren(field);
ctx.scrollY=520;
run("openRecipe('air-bbq-wings')");
const recipe=element();
app.replaceChildren(recipe);
ctx.scrollY=300;
blocked(60);
blocked(5,{closest:s=>s.includes('[role=slider]')});
blocked(5,{closest:s=>s.includes('.strip')});
blocked(5,app,300);
send('pointerdown',4,0);
send('pointermove',44,120);
assert.equal(app.style.transform,'translate3d(40px,0,0)');
assert(+app.style.opacity<1 && +app.style.opacity>.96);
const layer=document.body.childNodes.at(-1);
const viewport=layer.childNodes[0];
assert.equal(viewport.scrollTop,520);
assert.equal(viewport.childNodes[0].childNodes[0],field);
const first=layer.style.transform;
send('lostpointercapture',44,125,180,recipe);
send('pointermove',60,210);
assert.notEqual(first,layer.style.transform);
finish(60,300);
for (const cancel of ['reverse','pointercancel']) {
  send('pointerdown',5,0);
  send('pointermove',260,230);
  if (cancel==='reverse') send('pointermove',201,290);
  finish(cancel==='reverse'?201:260,310,cancel==='reverse'?'pointerup':'pointercancel');
  assert.equal(run('screen'),'recipe');
  assert.equal(ctx.scrollY,300);
  assert.equal(run('historyStack.length'),1);
}
run("go('cook')");
app.replaceChildren(element());
send('pointerdown',5,0);
send('pointermove',50,35);
finish(60,45);
assert.equal(run('screen'),'recipe');
assert.equal(app.childNodes[0],recipe);
assert.equal(ctx.scrollY,300);
send('pointerdown',5,0);
send('pointermove',205,400);
finish(205,580);
assert.equal(run('screen'),'catalog');
assert.equal(run('historyStack.length'),0);
assert.equal(ctx.scrollY,520);
assert.equal(app.childNodes[0],field);
assert.equal(run('filters.max'),30);
assert.equal(run('pageSize'),36);
assert.equal(run('query'),'курица');
// A changed data source triggers a fresh render on return.
const search={id:'search',value:'черновик'};
const replacement={value:''};
app.querySelectorAll=s=>s==='#raw,#search'?[search]:[];
app.querySelector=s=>s==='#search'?replacement:null;
run("go('cart');state.limit=15;back()");
assert.equal(replacement.value,search.value);
run("go('settings')");
blocked();
run("go('cart');back()");
assert.equal(run('screen'),'settings');
console.log('Edge navigation passed: tracking, parallax, cancel, reversal, fast flick, nested state, controls and roots.');
