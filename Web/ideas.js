// Shared by the WKWebView and the generation service. Never execute model output.
const ideaKinds=['суп','омлет','яичница','запеканка','салат','каша','паста','рагу','котлеты','выпечка','напиток','десерт','гарнир','закуска','жаркое','блины','сэндвич','другое'];
const spices=['salt','water',...groups.spice];
const bounded=(n,min,max)=>Number.isInteger(n) && n>=min && n<=max;
const safeLine=(s,min,max)=>typeof s==='string' && s.trim().length>=min && s.length<=max && !/[<>&\x00-\x1f{}]/.test(s) && /[а-яё]/i.test(s);
function ideaRequest(state,filters) {
  const {stock,usual,avoid,gear,portions,limit,allProducts}=state;
  const {category,method,cal,level}=filters;
  return {stock,usual,avoid,gear,portions,limit,all:!!allProducts,category,method,cal,level};
}
function dishRequest(state,filters,text,air=false) {
  const dish=text.trim();
  const parsed=parseInput(dish);
  const q=ideaRequest(state,filters);
  return {...q,dish,max:'',cal:'',all:false,stock:filters.mine?Object.fromEntries(Object.entries(q.stock).filter(([k])=>Object.hasOwn(foods,k))):{},
    usual:filters.mine?q.usual:[],avoid:unique([...q.avoid,...parsed.avoid]),
    category:q.category||parsed.category,method:air?'Аэрогриль':q.method,
    limit:parsed.limit?Math.min(parsed.limit,q.limit||1440):q.limit};
}
function validRequest(q) {
  if (Object.hasOwn(q,'dish')) {
    if (typeof q.dish!=='string' || !/\p{L}/u.test(q.dish) || q.dish.length>500 || /[\x00-\x1f<>]/.test(q.dish) ||
        !['','0','1','2','3'].includes(q.max) || q.all) return false;
  } else if (Object.hasOwn(q,'max')) return false;
  if (!q.stock || Array.isArray(q.stock) || typeof q.stock!=='object' ||
    ![q.usual,q.gear,q.avoid].every(list=>Array.isArray(list) && list.length<=Object.keys(foods).length+Object.keys(groups).length && list.every(k=>typeof k==='string'))) return false;
  const keys=Object.keys(q.stock);
  const known=k=>typeof k==='string' && Object.hasOwn(foods,k);
  return (!!q.dish || keys.length>0) && keys.length<=32 && keys.every(k=>known(k) &&
    (q.stock[k]===null || Number.isFinite(q.stock[k]) && q.stock[k]>0 && q.stock[k]<=1e6)) &&
    q.usual.every(known) && q.gear.every(g=>equipment.includes(g)) &&
    q.avoid.every(k=>known(k)||Object.hasOwn(groups,k)) && bounded(q.portions,1,24) &&
    bounded(q.limit,0,1440) && typeof q.all==='boolean' && (q.category===''||Object.hasOwn(categories,q.category)) &&
    (q.method===''||methods.includes(q.method)) && ['', 'Просто','Средняя'].includes(q.level) &&
    ['', '200','350','500','700'].includes(q.cal);
}
function usableKeys(q) {
  return unique([...Object.keys(q.stock),...q.usual]).filter(k=>!excluded(k,q.avoid));
}
// Guard against common implicit additions, including inflected nouns and cooking verbs.
const mentions={
  'масл(?!ин)|смажь|смаз|промасл':['oil','olive','butter','ghee','coconutoil','sesameoil','avooil','flaxoil','margarine'],
  'сыр(?:а|у|ом|е|ы|ов|ами|ах)?$|сырн':cheeses,
  'молок|молоч':['milk','powdermilk','condensed','soymilk','coconutmilk','almondmilk'],'сметан':['sour'],'сливк|сливок':['cream','coconutcream'],'сахар|подсласт':['sugar','honey','powder','brownsugar','maple'],
  'соль|соли|солью|посол|подсол|присол':['salt'],'перец|перц|поперч':['black','pepper','chili','cayenne','whitepepper','allspice','jalapeno'],
  'чеснок':['garlic','drygarlic'],'лук|луков':['onion',...relatedFoods.onion],'мук':flours,'яй|яич|яиц':['egg','hardegg','yolk','eggwhite'],'желтк|желток':['egg','hardegg','yolk'],
  'хлеб|сухар':['bread',...relatedFoods.bread],'лаваш|тортиль':['lavash'],'зелень|зеленью':groups.herbs,'укроп':['dill'],'базилик':['basil','drybasil'],
  'морков':['carrot'],'картоф':['potato'],'фарш(?:а|ем|у|е)?$':ambiguous.фарш,'говяж|говядин':['beef','steak','beefliver'],'свинин|свиную|свиной':['pork','mincedpork'],
  'капуст':['cabbage','kelp',...relatedFoods.cabbage],'шампиньон|гриб':groups.mushrooms,'огур':['cucumber','pickle','gherkin'],
  'петруш':['parsley'],'паприк':['paprika'],'вод[ауыео]|кипят':['water'],'томат|помидор':['tomato','passata','tomatopaste','tomatojuice','tomatosauce'],
  'макарон|спагетти':['pasta','cooked'],'паст[уыаое]$':['pasta','cooked','tomatopaste','peanutbutter','tahini','cheesespread'],'куриц|курин':['chicken',...relatedFoods.chicken],
  'мяс[оау]|мясн':groups.meat,'рис[ауеом]?$':['rice','boiled','brownrice'],
  'дрожж':['yeast'],'крыл':['wings'],'слоен':['puff'],'моцарел':['mozz'],'шоколад':['chocolate','milkchoc','whitechoc'],'барбекю':['bbq'],
  'бекон':['bacon'],'колбас':['sausage','bologna','salami'],'майонез':['mayo'],'кетчуп':['ketchup'],'соев':['soy','soymilk'],
  'уксус':['vinegar',...relatedFoods.vinegar],'вино$|вина$':[],'орегано':['oregano'],'тимьян':['thyme'],'горчиц':['mustard','mustardpowder'],'маргарин':['margarine']
};
const mentionRules=Object.entries(mentions).map(([pattern,list])=>[new RegExp('^('+pattern+')'),list]);
const requiredMentions={
  egg:/яй|яич|яиц|желт/,tomato:/помидор|томат/,pasta:/паст[ауые]|макарон|спагетти|пенне|фузилли|вермишел|рожк|лапш/,
  water:/вод[аыуео]|кипят/,milk:/молок/,oil:/масл/,salt:/сол/,cheese:/сыр/,flour:/мук/,
  chicken:/кури|грудк|филе/,rice:/рис/,buck:/греч|ядриц/,beef:/фарш|говяд/,potato:/карто/,
  butter:/масл/,olive:/масл/,sugar:/сахар/,onion:/лук/,carrot:/морков/,
  black:/перец|перц|поперч/,pepper:/перец|перц/,paprika:/паприк/,cinnamon:/кориц/,curry:/карри/,
  garlic:/чеснок/,cucumber:/огур/,mushroom:/шампиньон|гриб/,zucchini:/кабач/,cabbage:/капуст/,
  pork:/свинин|свин|вырезк/,turkey:/индейк|индюш/,salmon:/лосос|семг/,shrimp:/кревет/,
  sour:/сметан/,curd:/творог/,cream:/сливк|сливок/,apple:/яблок/,banana:/банан/,avocado:/авокадо/,apricot:/абрикос/
};
const ideaProblems={
  dish:'Рецепт не соответствует запрошенному блюду или ограничениям.',
  structure:'Не хватает подробных шагов или описания.',
  filters:'Блюдо не подходит под выбранные фильтры или время.',
  equipment:'Для блюда нужна недоступная техника.',
  products:'Состав не совпадает с выбранными продуктами.',
  quantity:'Яндекс указал неверные дозировки или превысил запас.',
  yield:'Вес готового блюда не согласуется с количеством продуктов.',
  timing:'Длительность шагов не согласуется с общим временем.',
  nutrition:'Не сходится расчёт калорийности или превышен лимит.',
  unused:'В шагах пропущен продукт из состава.',
  mismatch:'В тексте упомянут продукт или прибор вне списка рецепта.',
  heat:'Не удалось подтвердить достаточный нагрев блюда.',
  repeat:'Эти варианты уже были показаны.',
  format:'Яндекс не заполнил обязательные поля рецепта.'
};
// Match whole words so that голубцы, голубика and петушки из сахара stay ordinary dishes.
function fantasyTopic(text) {
  return /(?:^|[^а-я])(?:носорог[а-я]*|слон(?:а|ов|у|ом|ы)?|клюв[а-я]*|собак[а-я]*|голуб(?:ь|я|ей|ем)|динозавр[а-я]*|единорог[а-я]*|дракон[а-я]*|русалк[а-я]*|вампир[а-я]*)(?=$|[^а-я])/.test(normal(text));
}
// A recipe can be read even if the local food table cannot represent its quantities.
function checkedWrittenIdea(d,q,id,reject) {
  if (!safeLine(d.title,3,85) || !safeLine(d.description,1,500) ||
      !Array.isArray(d.lines) || !d.lines.length || d.lines.length>40 || !d.lines.every(line=>safeLine(line,1,240)) ||
      !Array.isArray(d.steps) || d.steps.length<2 || d.steps.length>15 ||
      !d.steps.every(s=>safeLine(s,4,1000))) return reject('structure');
  const used=Object.keys(parseInput(d.lines.join(', ')).stock);
  if (used.some(key=>excluded(key,q.avoid))) return reject('filters');
  return {id,title:d.title,search:normal(d.title),description:d.description,lines:d.lines,written:true,
    fictional:d.fictional===true,servings:q.portions,kind:'другое',tags:q.category||'m',method:q.method||'Без нагрева',
    gear:[],minutes:0,weight:0,items:[],extras:[],image:'ai',generated:true,level:'Просто',base:'',
    steps:d.steps.map(text=>({text,timer:0}))};
}
// Support previously saved stories.
const fantasyPrefix='Шуточный рецепт · не для приготовления:';
const fantasyStep=/волшеб|сказоч|воображ|фантаз|представ|заклин|искр|звезд|облак|дракон|появля|телепорт|лунн|магичес/i;
function checkedFantasyIdea(d,q,id,reject) {
  if (!safeLine(d.title,12,100) || !d.title.startsWith(fantasyPrefix) ||
      !safeLine(d.description,20,280) || !/выдум|фантаз/i.test(d.description) ||
      !/(нельзя|не следует).{0,80}(готов|проб|есть|употреб)/i.test(d.description) ||
      !ideaKinds.includes(d.kind) || !Object.hasOwn(categories,d.category) ||
      !methods.includes(d.method) || !['Просто','Средняя'].includes(d.level) ||
      d.ingredients.length!==0 || d.extras.length!==0 || d.prep!==0 || d.cook!==0 || d.weight!==0 ||
      d.steps.length<3 || d.steps.length>5 || d.steps.some(s=>!safeLine(s.text,12,300) ||
        s.uses.length!==0 || s.timer!==0 || !fantasyStep.test(s.text) ||
        /нареж|смеша|добав|влей|всып|полож|постав|нагр|вар|жар|запек|выпека|взбей|готов|попроб|съешь|съед|подавай|очисти/i.test(s.text))) return reject('dish');
  const recipe={id,title:d.title,search:normal(d.title),tags:d.category,method:'Без нагрева',gear:[],prep:0,cook:0,
    minutes:0,weight:0,image:'ai',description:d.description,items:[],extras:[],kind:d.kind,steps:d.steps,
    level:d.level,base:'',generated:true,fictional:true};
  return recipe;
}
// Ignore only the explicitly negated ingredient, never the rest of the sentence.
function ingredientText(text) {
  const absent='(?:(?:(?:растительного|оливкового|сливочного|подсолнечного)\\s+)?масла|молока|сыра|воды|соли|сахара)';
  return normal(text)
    .replace(new RegExp('(^|[^а-я])без\\s+(?:(?:добавления|использования)\\s+)?'+absent+'(?:\\s+и\\s+'+absent+')?(?=$|[^а-я])','g'),'$1 ')
    .replace(/(^|[^а-я])не добавляйте (?:масло|молоко|сыр|воду|соль|сахар)(?=[.,!]|$)/g,'$1 ')
    .replace(/((?:промойте|вымойте|ополосните)[^.,;!?]{0,60}?)\s+(?:под (?:струей )?(?:холодной |проточной )?вод(?:ой|ы)|(?:холодной |проточной )?водой)/g,'$1')
    .replace(/(^|[^а-я])курин(?:ое|ого|ые|ых|ыми|ым|ому|ом)\s+(?=яйц|яиц)/g,'$1');
}
function textConsistent(text,keys,gear) {
  let cleaned=ingredientText(text);
  for (const id of keys.filter(customFood)) {
    const phrase=normal(nameOf(id));
    cleaned=cleaned.replace(new RegExp('(^|[^а-я])'+phrase+'(?=$|[^а-я])','g'),'$1,');
  }
  const words=cleaned.match(/[а-я]+|[,;.!?]/g)||[];
  for (let i=0;i<words.length;i++) {
    const w=words[i];
    if (!/[а-я]/.test(w)) continue;
    // Validate a compound as a whole. Coconut milk must not require cow's milk.
    const {key,length}=ingredientAt(words,i);
    if (foods[key] && keys.includes(key)) {i+=length-1;continue;}
    if (length>1) return false;
    let generic=false;
    for (const [pattern,list] of mentionRules) {
      if (!pattern.test(w)) continue;
      if (!list.some(k=>keys.includes(k))) return false;
      generic=true;
    }
    if (foods[key] && !generic && !(key==='eggwhite' && keys.some(k=>['egg','hardegg'].includes(k)))) return false;
  }
  return ![['духов|духовк|противн','Духовка'],['аэрогрил','Аэрогриль'],['мангал|на углях','Мангал'],['блендер','Блендер'],['сковород|конфорк|кастрюл|плите','Плита']]
    .some(([pattern,g])=>new RegExp(pattern).test(normal(text)) && !gear.includes(g));
}
function safetyTarget(keys,kind) {
  if (kind==='запеканка' || keys.some(k=>poultry.includes(k) || ['pork','steak','lamb','beefliver','bacon','frank','boiled','boiledbuck','cooked'].includes(k))) return 74;
  if (keys.some(k=>['egg','eggwhite','yolk','beef','mincedpork','mincedlamb','rabbit'].includes(k))) return 71;
  if (keys.some(k=>rawFish.includes(k) || ['shrimp','scallop','squid','mussel'].includes(k))) return 63;
  return 0;
}
function matchesDish(q,keys,title) {
  // Only require exact ingredient mentions, never a guess made by typo correction.
  const tokens=normal(q.dish).match(/[а-я]+|[,;]/g)||[];
  if (tokens.some(w=>w.startsWith('шашлы')) && !/шашлы/.test(normal(title))) return false;
  if (tokens.includes('или')) return true;
  const parsed=parseInput(q.dish);
  for (let i=0;i<tokens.length;i++) {
    const {key,length}=ingredientAt(tokens,i);
    if (key && Object.hasOwn(parsed.stock,key) && !keys.some(k=>matches(k,key) || relatedFoods[key]?.includes(k))) return false;
    i+=length-1;
  }
  return true;
}
function checkedIdea(d,q,id,reject=()=>undefined) {
  if (q.dish && d.written===true) return checkedWrittenIdea(d,q,id,reject);
  if (q.dish && d.title?.startsWith(fantasyPrefix)) return checkedFantasyIdea(d,q,id,reject);
  const keys=d.ingredients.map(i=>i.key);
  const present=Object.keys(q.stock);
  const used=keys.filter(k=>present.includes(k));
  if (!safeLine(d.title,3,85) || !safeLine(d.description,10,280) || !ideaKinds.includes(d.kind) ||
      !Object.hasOwn(categories,d.category) || !methods.includes(d.method) || !['Просто','Средняя'].includes(d.level) ||
      !bounded(d.steps.length,3,10)) return reject('structure');
  if (![d.category,''].includes(q.category) || ![d.method,''].includes(q.method) || ![d.level,''].includes(q.level)) return reject('filters');
  if (unique(keys).length!==keys.length) return reject('products');
  if (q.dish) {
    if (!keys.some(k=>!spices.includes(k)) || keys.some(k=>!Object.hasOwn(foods,k) && !customFood(k) || excluded(k,q.avoid)) ||
        !matchesDish(q,keys,d.title)) return reject('dish');
    if (q.max!=='' && shopping(d.ingredients,q).missing.length>Number(q.max)) return reject('filters');
  } else if (!used.some(k=>!spices.includes(k)) || q.all && used.length!==present.length ||
      keys.some(k=>!usableKeys(q).includes(k))) return reject('products');
  if (!bounded(d.prep,1,q.dish?1440:180) || !bounded(d.cook,0,q.dish?720:360)) return reject('timing');
  if (!bounded(d.weight,30*q.portions,1500*q.portions)) return reject('yield');
  const gear=unique([...d.gear,...(methods.slice(0,4).includes(d.method)?['Плита']:equipment.includes(d.method)?[d.method]:[])]);
  if (!gear.every(g=>q.gear.includes(g))) return reject('equipment');
  const max={salt:5,black:2,cinnamon:4,paprika:8,curry:8,egg:5,oil:60,olive:60,water:2000,sugar:120,garlic:25};
  let grams=0;
  const items=[];
  for (const {key,amount} of d.ingredients) {
    if (!Number.isFinite(amount) || amount<.1 || amount>(max[key] || (groups.spice.includes(key)?5:700))*q.portions ||
        !q.dish && amount>available(key,q) || key==='egg' && !Number.isInteger(amount)) return reject('quantity');
    grams+=amount*(key==='egg'?50:density[key]||1);
    items.push({key,amount:amount*2/q.portions,main:q.dish?!spices.includes(key):used.includes(key),optional:false});
  }
  if (d.weight>grams*1.12 || d.weight<grams*.12) return reject('yield');
  const macros=totals(items);
  const energy=macros?.[0]/2;
  if (!macros ? !!q.cal : energy<5 || energy>2000 || q.cal && energy>+q.cal || energy*q.portions>d.weight*9) return reject('nutrition');
  const minutes=d.cook+d.prep;
  const seen=new Set();
  for (const step of d.steps) {
    if (!safeLine(step.text,5,550) || seen.has(step.text)) return reject('structure');
    if (!step.uses.every(k=>keys.includes(k))) return reject('products');
    if (!bounded(step.timer,0,minutes)) return reject('timing');
    seen.add(step.text);
  }
  if (!keys.every(k=>d.steps.some(s=>s.uses.includes(k)))) return reject('unused');
  if (d.steps.reduce((n,s)=>n+s.timer,0)>minutes) return reject('timing');
  const body=d.steps.map(s=>s.text).join(' ');
  if (body.length<90) return reject('structure');
  if (!textConsistent([d.title,d.description,body].join(' '),keys,gear)) return reject('mismatch');
  if (keys.some(k=>requiredMentions[k] && !d.steps.some(s=>s.uses.includes(k) && requiredMentions[k].test(ingredientText(s.text))))) return reject('unused');
  const usedText=ingredientText(body);
  if (!keys.includes('butter') && /сливочн\S* масл/.test(usedText) ||
      !keys.includes('olive') && /оливков\S* масл/.test(usedText) ||
      !keys.includes('oil') && /растительн\S* масл/.test(usedText)) return reject('mismatch');
  const target=safetyTarget(keys,d.kind);
  if ((target || keys.some(k=>flours.includes(k) || ['puff','pasta','potato','rice','lentil','drychickpea','splitpeas','mung','greenbeans','brownrice','soba','cornmeal'].includes(k))) && (d.cook<3 || d.method==='Без нагрева')) return reject('heat');
  const temperatures=Array.from(body.matchAll(/(?:^|[^\d])(\d+)\s*(?:°\s*[CС]|градус[а-я]*)/gi),m=>Number(m[1]));
  if (target && (!temperatures.some(t=>t>=target && t<=100) || temperatures.some(t=>t>40 && t<target))) return reject('heat');
  if (temperatures.some(t=>t>270)) return reject('heat');
  if (d.method==='Аэрогриль' && !/(1[2-9]\d|200)\s*°\s*[CС]/.test(body)) return reject('heat');
  if (/сырой желток|жидк[а-я]*\s+желт|желт[а-я]*\s+(?:остан[а-я]*\s+)?жидк|всмятку|сыры[ем] яйц|полусыро|мыть куриц/i.test(body)) return reject('heat');
  const extras=unique(d.extras).filter(k=>Object.hasOwn(foods,k) && !keys.includes(k) && !excluded(k,q.avoid)).slice(0,3);
  const recipe={id,title:d.title,search:normal(d.title),tags:d.category,method:d.method,gear,prep:d.prep,cook:d.cook,
    minutes,weight:d.weight*2/q.portions,image:'ai',description:d.description,items,extras,kind:d.kind,
    steps:d.steps.map(({text,timer})=>({text,timer})),level:d.level,base:used[0]||keys[0],generated:true};
  if (allowed(recipe,q)) return recipe;
  return reject('filters');
}
function repeatedIdea(r,previous,dish=false) {
  return previous.some(p=>normal(p.title)===r.search || !dish && p.kind===r.kind && p.method===r.method);
}
function duplicatesCatalog(idea) {
  const core=r=>r.items.filter(i=>!i.optional && !spices.includes(i.key)).map(i=>i.key).sort().join(',');
  const steps=r=>normal(r.steps.map(s=>s.text).join(' '));
  return recipes.some(r=>r.search===idea.search && r.method===idea.method && core(r)===core(idea) && steps(r)===steps(idea));
}
