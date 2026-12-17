// Run against the same local scripts and resources loaded by WKWebView.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const web = path.resolve(__dirname, '../Web');
const read = file => fs.readFileSync(path.join(web, file), 'utf8');
const scripts = [...read('index.html').matchAll(/script defer src="([^"]+)"/g)].map(m=>m[1]);
const context = vm.createContext({});
for (const file of scripts) {
  const script = new vm.Script(read(file), {filename:file});
  if (!['app.js','voice.js','navigation.js'].includes(file)) script.runInContext(context);
}
const {recipes,foods,defaults,equipment,byId,allowed,selectRecipes,assess,planDay,parseInput,shopping,totals,categories,methods,unit} =
  vm.runInContext('({recipes,foods,defaults,equipment,byId,allowed,selectRecipes,assess,planDay,parseInput,shopping,totals,categories,methods,unit})',context);

const options = {usual:[...defaults,"oil"], gear:equipment, stock:{}, avoid:[], recent:[], portions:2, limit:0, saved:[]};
function find(query,settings=options,mode='catalog',mine=false) {
  return selectRecipes(settings,{max:'',mine},query,mode);
}
const largeCovers=vm.runInContext('largeCovers',context);
const prompts=require('./single-prompts.json');
assert.deepEqual([...largeCovers].sort(),Object.keys(prompts.subjects).sort());
const photoFiles=dir=>fs.readdirSync(path.join(web,dir)).filter(f=>f.endsWith('.webp')).sort();
assert.deepEqual(photoFiles('covers'),Array.from(recipes.filter(r=>r.image!=='-'),r=>r.id+'.webp').sort());
assert.deepEqual(photoFiles('thumbs'),Array.from(largeCovers,id=>id+'.webp').sort());
const hashes=new Set(), stages=new Set();
function checkPhoto(dir,id,min) {
  assert.match(id,/^[a-z0-9-]+$/);
  const data=fs.readFileSync(path.join(web,dir,id+'.webp'));
  assert.equal(data.toString('ascii',0,4),'RIFF',id);
  assert.equal(data.toString('ascii',8,16),'WEBPVP8 ',id);
  assert.equal(data.readUInt32LE(4)+8,data.length,id);
  const width=data.readUInt16LE(26)&16383;
  assert.equal(width,data.readUInt16LE(28)&16383,id);
  assert(width>=min,id+' '+width);
  if(dir==='covers'){
    const hash=createHash('sha256').update(data).digest('hex');
    assert(!hashes.has(hash),'Duplicate cover '+id);
    hashes.add(hash);
  }
}
function images(code,id) {
  if (id) {
    assert.equal(code,'covers/'+id);
    checkPhoto('covers',id,largeCovers.has(id)?1024:150);
    if(largeCovers.has(id)) checkPhoto('thumbs',id,400);
  } else if (code && !stages.has(code)) {
    checkPhoto('stages',code,150);
    stages.add(code);
  }
}
assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
assert.equal(new Set(recipes.map(r=>r.title.toLowerCase())).size,recipes.length);
assert.equal(new Set(recipes.map(r=>r.steps.map(s=>s.text).join())).size,recipes.length);
for (const [key,food] of Object.entries(foods)) {
  assert(food.fdc && food.macros.length===4 && food.macros.every(n=>Number.isFinite(n) && n>=0),key);
  assert(['г','мл','шт.'].includes(unit(key)));
}
for (const r of recipes) {
  const instructions=r.steps.map(s=>s.text).join(' ');
  assert(r.description.length>=60 && instructions.length>=300 && r.steps.length>=3 && r.minutes>0 && r.weight>0,r.id);
  assert.doesNotMatch(r.description+' '+instructions,/\b(?:undefined|null|NaN)\b|\[object Object\]/,r.id);
  assert(r.tags && [...r.tags].every(k=>categories[k]) && methods.includes(r.method),r.id);
  assert(r.gear.every(tool=>equipment.includes(tool)),r.id);
  assert.equal(new Set(r.items.map(i=>i.key)).size,r.items.length,r.id);
  assert(r.items.every(i=>i.amount>0 && foods[i.key]),r.id);
  const [energy,protein,fat,carbs]=totals(r.items);
  assert(energy>0 && energy/r.weight<9 && protein+fat+carbs<r.weight,r.id);
  assert(Math.abs(energy-protein*4-fat*9-carbs*4)<Math.max(energy*.25,50),r.id);
  if (r.image!=='-') {
    assert(r.image,r.id);
    images(r.image,r.id);
  }
  for (const step of r.steps) {
    assert(step.text.length>=25 && !/[~@<>]/.test(step.text),r.id+' '+step.text);
    images(step.photo);
  }
  if (r.method==='Аэрогриль') {
    assert(r.steps.some(step=>/1\d\d °C/.test(step.text)),r.id);
    assert(r.steps.some(step=>step.timer>0),r.id);
  }
}
const home={...options,stock:parseInput('Есть макароны и яйца').stock};
const matches=find('',home,'home',true);
assert.equal(matches[0].recipe.id,'pan');
assert(matches.some(h=>h.recipe.id==='omelet-pasta' && !h.missing.length));
assert.deepEqual(Array.from(matches.find(h=>h.recipe.id==='bake').missing,i=>i.key),['milk','cheese']);
assert.equal(new Set(matches.map(h=>h.group)).size,4);
assert(find('хочу лимонад').length>=5 && find('лимонад').every(h=>h.recipe.title.includes('лимонад')));
assert(find('что покушать из гречки').length>100);
assert(find('выпечка').length>=27);
assert(find('шашлыки').length>=8);
assert(find('блинчики').length>=4);
assert(find('бургеры').length>=3);
assert.equal(find('чизбургер')[0].recipe.id,'smash');
assert.equal(find('чебуреки')[0].recipe.id,'chebureki');
assert.deepEqual(Array.from(find('пирожки с картошкой'),h=>h.recipe.id),['potato-pies']);
assert(find('пирожки').length>=4);
assert.equal(find('шаверму с курицей')[0].recipe.id,'shawarma');
assert.equal(find('шаурма без мяса')[0].recipe.id,'veg-shawarma');
assert.equal(find('шаурма без муки').length,0);
assert.equal(parseInput('200 г лаваша').stock.lavash,200);
assert.equal(find('крылышки BBQ')[0].recipe.id,'air-bbq-wings');
assert.equal(find('крылышки BBQ',{...options,avoid:['chicken']}).length,0);
assert(!find('шашлык',{...options,gear:equipment.filter(g=>g!=='Мангал')}).some(h=>h.recipe.method==='Мангал'));
assert(find('что покушать из гречки').every(h=>h.items.some(i=>i.key==='buck')));
assert(find('завтрак без молока').every(h=>h.recipe.tags.includes('b') && h.items.every(i=>i.key!=='milk')));
assert(find('Быстрый ужин из курицы').length>=3);
assert(find('Что-нибудь с овощами за 20 минут').every(h=>h.recipe.minutes<=20));
assert.equal(parseInput('0,2 кг макарноы и 2 яйца').stock.pasta,200);
assert.equal(parseInput('0,5 л молока').stock.milk,500);
assert.equal(parseInput('полкило гречки').stock.buck,500);
const {groups,excluded,textConsistent,safetyTarget}=vm.runInContext('({groups,excluded,textConsistent,safetyTarget})',context);
assert(Object.keys(foods).length>=362);
assert.equal(new Set(Object.values(foods).map(f=>f.fdc)).size,Object.keys(foods).length);
for(const [key,f] of Object.entries(foods)){
  assert.equal(f.macros.length,4);
  assert(f.macros.every(n=>Number.isFinite(n) && n>=0),key);
  for (const word of [f.name,...f.aliases]) {
    const parsed=parseInput(word.replaceAll('_',' '));
    assert.deepEqual(Object.keys(parsed.stock),[key],word);
    assert(!parsed.category && !parsed.unknown.length && !parsed.unclear.length,word);
  }
  assert(textConsistent(f.name,[key],[]),f.name);
}
for(const id of Object.values(groups).flat()) assert(Object.hasOwn(foods,id),id);
const fruit=parseInput('Есть 2 авокадо хасс и 3 абрикоса');
assert.deepEqual({...fruit.stock},{avocado:402,apricot:105});
assert.deepEqual([...fruit.estimates],['avocado','apricot']);
assert.deepEqual({...parseInput('авокадо, 200 г абрикосов и 50 г кураги').stock},{avocado:null,apricot:200,driedapricot:50});
assert.deepEqual({...parseInput('у меня есть авакадо абрикос и 0,5 л кефира').stock},{avocado:null,apricot:null,kefir:500});
assert.deepEqual({...parseInput('лук-порей, салат айсберг, 2 шт. мандарина, семена чиа, кокосовое молоко').stock},
  {leek:null,iceberg:null,mandarin:176,chia:null,coconutmilk:null});
assert.deepEqual({...parseInput('куриный фарш, зелёный лук, томатная паста и соевый соус').stock},
  {mincedchicken:null,scallion:null,tomatopaste:null,soy:null});
assert.equal(totals([{key:'avocado',amount:100},{key:'apricot',amount:100}])[0],208);
assert(parseInput('смородина').unclear[0].choices.includes('blackcurrant'));
assert(excluded('almondmilk',['nuts']) && !excluded('almondmilk',['dairy']));
assert(excluded('ricotta',['dairy']) && excluded('mincedchicken',['meat']) && excluded('squid',['seafood']));
assert(excluded('driedapricot',['apricot']) && !excluded('driedapricot',['peach']));
assert.equal(safetyTarget(['mincedchicken']),74);
assert.equal(safetyTarget(['pollock']),63);
assert(textConsistent('Смешайте томатную пасту с соевым соусом и зелёным луком.',['tomatopaste','soy','scallion'],[]));
assert(textConsistent('Залейте семена чиа кокосовым молоком.',['chia','coconutmilk'],[]));
assert(!textConsistent('Влейте кокосовое молоко.',['milk'],[]));
assert(!textConsistent('Добавьте томатную пасту.',['tomato','pasta'],[]));
assert(!textConsistent('Добавьте масло авокадо.',['avocado'],[]));
assert(parseInput('масло').unclear.length);
assert(Object.hasOwn(parseInput('готовые макароны').stock,'cooked'));
assert(!Object.hasOwn(parseInput('готовые макароны').stock,'pasta'));
assert(Object.hasOwn(parseInput('рис отварной').stock,'boiled'));
const quantified={...options,stock:parseInput('2 яйца и 200 г макарон').stock};
const pan=assess(byId.pan,2,quantified);
assert.equal(pan.missing.length,0);
const larger=assess(byId.pan,3,quantified);
assert.equal(larger.items[0].amount,270);
assert.equal(larger.missing.find(i=>i.key==='pasta').amount,70);
assert.equal(larger.recipe.minutes,pan.recipe.minutes);
assert(Math.abs(larger.macros[0]-pan.macros[0]*1.5)<.001);
const combined=shopping([...pan.items,...pan.items],quantified);
assert.equal(combined.missing.find(i=>i.key==='pasta').amount,160);
assert.deepEqual(Array.from(shopping(pan.items,home).check,i=>i.key),['pasta','egg','oil']);
assert.equal(assess(byId.pan,2,{...home,usual:defaults}).missing[0].key,'oil');
assert.equal(assess(byId.pan,2,{...home,usual:[]}).missing.length,2);
const limited={...options,gear:['Плита'],avoid:['milk','egg','fish'],limit:30};
assert(find('',limited).every(h=>allowed(h.recipe,limited)));
assert.equal(find('',limited,'air').length,0);
assert(find('',options,'air').length>=9);

// Only local storage and markup targets are available. No network APIs or web server.
const storage=new Map();
function openOffline(webkit) {
  const views=new Map();
  const document={
    documentElement:{dataset:{},classList:{toggle(){}}},
    listeners:{},
    addEventListener(type,handler){
      const previous=this.listeners[type];
      this.listeners[type]=previous ? event=>{previous(event);handler(event);} : handler;
    },
    querySelector(selector) {
      if (!views.has(selector)) views.set(selector,{});
      return views.get(selector);
    },
    querySelectorAll(){return [];}
  };
  const sandbox=vm.createContext({
    document,window:{webkit,addEventListener(){},scrollTo(){}},setInterval(){},scrollY:0,
    localStorage:{getItem:key=>storage.get(key), setItem:(key,value)=>storage.set(key,value)}
  });
  for (const script of scripts) vm.runInContext(read(script),sandbox,{filename:script});
  return sandbox;
}
module.exports={openOffline,storage};
const first=openOffline();
assert.match(first.document.querySelector('#tabs').innerHTML,/data-action="settings"[^>]*>.*Настройки/);
vm.runInContext("go('settings')",first);
assert.match(first.document.querySelector('#tabs').innerHTML,/class="selected" data-action="settings"/);
const settingsHTML=first.document.querySelector('#app').innerHTML;
assert.match(settingsHTML,/Яндекс AI Studio/);
assert.match(settingsHTML,/id="aiEnabled"/);
assert.match(settingsHTML,/data-action="usage"/);
assert.match(settingsHTML,/data-field="theme"/);
assert.doesNotMatch(settingsHTML,/Доступная техника|Обычно есть дома|Исключённые продукты|Увеличенный текст|О данных|data-food-search/);
const filterFoods=vm.runInContext("foodPicker('add-avoid')",first);
assert.match(filterFoods,/value="kefir"/);
assert.match(filterFoods,/data-food-search/);
assert.equal(vm.runInContext("matchingFoods('сгущёнка',Object.keys(foods))[0]",first),'condensed');
assert.equal(vm.runInContext("matchingFoods('авок',Object.keys(foods))[0]",first),'avocado');
vm.runInContext("back()",first);
assert.equal(vm.runInContext("screen",first),'home');
const mainPage=()=>first.document.querySelector('#app').innerHTML;
assert.doesNotMatch(mainPage(),/data-action="surprise"/);
assert.match(mainPage(),/placeholder="Яйца, гречка, макароны…"/);
assert.doesNotMatch(mainPage(),/data-action="menu"|Можно использовать часть|data-action="quick:/);
first.document.querySelector('#raw').value='крылышки BBQ';
vm.runInContext("applyProducts()",first);
assert.match(mainPage(),/data-action="menu"/);
assert.match(mainPage(),/data-action="surprise"/);
assert.match(first.document.querySelector('#results').innerHTML,/open:air-bbq-wings/);
vm.runInContext("shuffle();go('menu')",first);
assert.doesNotMatch(mainPage(),/Весь каталог|Мои продукты|data-action="mode:/);
assert.match(mainPage(),/Время на блюдо/);
assert.match(mainPage(),/data-action="pin:0"/);
assert.match(mainPage(),/data-action="swap:1"/);
vm.runInContext("back()",first);
for (const tab of ['air','favorites']) {
  vm.runInContext("switchTab('"+tab+"')",first);
  assert.doesNotMatch(mainPage(),/data-action="surprise"/);
}
vm.runInContext("switchTab('home')",first);
vm.runInContext("toggle('saved','pan');addStock('pasta',200);mergeShopping([{key:'milk',amount:150}]);save()",first);
const restart=openOffline();
vm.runInContext("switchTab('favorites')",restart);
assert.match(restart.document.querySelector('#results').innerHTML,/Макароны с яйцом на сковороде/);
vm.runInContext("openRecipe('pan')",restart);
const card=restart.document.querySelector('#app').innerHTML;
assert.match(card,/Откиньте на дуршлаг/);
assert(card.includes('src="covers/pan.webp"'));
vm.runInContext("openRecipe('berry-crepes');step=0",restart);
const firstStep=vm.runInContext('cooking()',restart);
const paragraphs=[...firstStep.split('<section class="step">')[1].matchAll(/<p>(.*?)<\/p>/g)];
assert.equal(paragraphs.length,2);
assert.equal(paragraphs.map(p=>p[1]).join(' '),byId['berry-crepes'].steps[0].text);
assert.match(firstStep,/data-done="berry-crepes-0"/);
assert.match(firstStep,/data-timer="berry-crepes-0"/);
assert.equal(hashes.size,recipes.filter(r=>r.image!=='-').length);
for (const id of largeCovers) assert(byId[id],id);
for (const r of recipes) {
  const tile=restart.photo(r.image,true);
  if (r.image==='-') {
    assert.match(tile,/Фото пока нет/);
    continue;
  }
  assert(tile.includes('loading="lazy"') && tile.includes('src="'+(largeCovers.has(r.id)?'thumbs':'covers')+'/'+r.id+'.webp"'),r.id);
  assert.doesNotMatch(tile,/transform:|data-sheet|Фото пока нет/);
}
for (const id of ['shawarma','smash','berry-crepes','potato-pies','buck-salmon-broccoli','soup-rice-potato','salad-feta-cucumber-avocado','smoothie-apple-blueberry']) {
  vm.runInContext('openRecipe('+JSON.stringify(id)+')',restart);
  const markup=restart.document.querySelector('#app').innerHTML;
  assert(markup.includes('src="covers/'+id+'.webp"'),id);
  assert.match(markup,/Иллюстрация ИИ/);
  assert.doesNotMatch(markup,/<canvas|Коллаж|Рисунок блюда|Фото пока нет/i);
}
for (const [,src] of card.matchAll(/src="([^"]+)"/g)) assert(fs.existsSync(path.join(web,src)));
assert.equal(vm.runInContext("state.stock.pasta",restart),200);
assert.equal(vm.runInContext("state.purchases[0].amount",restart),150);
for (let i=0;i<15;i++) {
  const plan=planDay(limited,Array.from({length:3},()=>({id:'',pin:false,n:1})),false);
  assert(plan.every(s=>s.id && allowed(byId[s.id],limited)));
  assert.equal(new Set(plan.map(s=>s.id)).size,3);
  plan[0].pin=true;
  const swapped=planDay(limited,plan,false,1);
  assert.equal(plan[0].id,swapped[0].id);
  assert.notEqual(plan[1].id,swapped[1].id);
  assert.equal(plan[2].id,swapped[2].id);
}
console.log({catalog:recipes.length,adaptations:recipes.filter(r=>r.source).length,
  illustrations:hashes.size,largeCovers:largeCovers.size,stages:stages.size,
  stepPictures:recipes.filter(r=>r.steps.some(s=>s.photo)).length,
  ingredients:Object.keys(foods).length,air:find('',options,'air').length,buck:find('что покушать из гречки').length});
