const categories = {
  b:'Завтраки', l:'Обеды', d:'Ужины', s:'Супы', v:'Салаты', a:'Закуски',
  m:'Основные блюда', g:'Гарниры', p:'Выпечка', x:'Десерты', t:'Напитки'
};
const methods = ['Жарка','Варка','Тушение','На пару','Духовка','Аэрогриль','Без нагрева','Мангал'];
const equipment = ['Плита','Духовка','Аэрогриль','Блендер','Мангал'];
const defaults = ['salt','water','black','paprika','cinnamon'];
const cheeses='cheese parm feta mozz softcheese ricotta gouda gruyere brie camembert edam bluecheese roquefort goatcheese processed cheesespread'.split(' ');
const poultry='chicken roast turkey wings duck thigh drumstick chickenliver mincedchicken mincedturkey'.split(' ');
const rawFish='salmon cod trout tilapia pollock pink mackerel herring perch pike zander carp seabass halibut flounder haddock'.split(' ');
const seafood='shrimp squid mussel scallop crab'.split(' ');
const flours='flour cornflour riceflour ryeflour wholeflour oatflour buckflour chickflour'.split(' ');
const groups = {
  meat: [...poultry,...'pork beef steak lamb rabbit beefliver mincedpork mincedlamb bacon frank salami sausage ham bologna'.split(' ')],
  poultry, seafood,
  fish: [...rawFish,...seafood,...'tuna tunaoil saltmackerel pinkcan sardine anchovy crabsticks marinated smokedsalmon fishsauce oystersauce'.split(' ')],
  veg: 'potato carrot cabbage cauli broccoli peas pepper pumpkin zucchini tomato cucumber spinach asparagus radish sweet eggplant beet celery corn cannedcorn cannedpeas greenbeans kale kohlrabi redcabbage napa brussels savoy bokchoy kraut daikon rutabaga turnip parsnip artichoke sunchoke celeriac leek scallion shallot iceberg romaine arugula chard fennel okra pickle gherkin lettuce onion'.split(' '),
  dairy: [...cheeses,...'milk cream butter curd yogurt sour kefir buttermilk greek condensed powdermilk icecream ghee milkchoc whitechoc'.split(' ')],
  grain: 'rice buck oats boiled quinoa millet barley bulgur couscous semolina boiledbuck brownrice cornmeal'.split(' '),
  fruit: 'apple banana pear lemon orange avocado kiwi pineapple plum apricot cherry mango peach grape pomelo watermelon melon kumquat lime grapefruit mandarin clementine quince feijoa lychee passion pomegranate nectarine papaya persimmon fig guava'.split(' '),
  berry: 'raspberry strawberry blueberry mulberry cranberry gooseberry blackberry sourcherry blackcurrant redcurrant cherry'.split(' '),
  dried: 'prune raisin driedapricot driedfig driedapple driedcran date'.split(' '),
  nuts: 'almond walnut cashew hazelnut peanut pistachio pecan macadamia pinenut brazilnut almondmilk peanutbutter'.split(' '),
  legumes: 'beans chickpea lentil peas cannedpeas greenbeans splitpeas drychickpea mung whitebeans blackbeans hummus tofu tempeh chickflour'.split(' '),
  herbs: 'parsley dill mint basil scallion chives cilantro cress arugula thyme rosemary'.split(' '),
  mushrooms: 'mushroom oyster shiitake portobello enoki cannedmushroom'.split(' '),
  spice: 'black paprika cinnamon curry bay caraway cardamom coriander cumin gingerpowder marjoram mustardpowder cayenne whitepepper saffron sage tarragon allspice anise drybasil cloves drygarlic nutmeg onionpowder oregano turmeric'.split(' ')
};
const labels = {meat:'Мясо',poultry:'Птица',veg:'Овощи',fish:'Рыба и морепродукты',seafood:'Морепродукты',dairy:'Молочные продукты',grain:'Крупы',
  fruit:'Фрукты',berry:'Ягоды',dried:'Сухофрукты',nuts:'Орехи',legumes:'Бобовые',herbs:'Зелень',mushrooms:'Все грибы',spice:'Специи'};
const pieceWeight = {egg:50,apple:150,banana:120,pear:160,orange:140,lemon:85,carrot:80,potato:140,onion:90,cucumber:120,tomato:120,pepper:150,zucchini:250,garlic:4,
  avocado:201,apricot:35,peach:150,plum:66,kiwi:69,lime:67,mandarin:88,pomegranate:282,nectarine:142,persimmon:168,cherry:8.2,eggwhite:33,yolk:17,hardegg:50};
const density = {milk:1.03, oil:.92, olive:.92, cream:1, water:1, juice:1.03,
  kefir:1.03,buttermilk:1.03,almondmilk:1,soymilk:1,coconutmilk:1,coconutcream:1,orangejuice:1.04,applejuice:1.04,tomatojuice:1.03,limejuice:1.03,
  sesameoil:.92,flaxoil:.92,avooil:.92,soy:1.07,fishsauce:1.2,vinegar:1,cidervinegar:1,winevinegar:1,balsamic:1.06,coffee:1,greentea:1,tea:1,vanilla:.9};
// Recipe-local ingredients never modify the shared pantry dictionary. The
// restrictive encoding also travels with favorites and independent cart rows.
const customFood = id => typeof id==='string' && /^extra:(г|мл):[А-ЯЁа-яё][А-ЯЁа-яё -]{1,58}$/u.test(id);
const unit = id => id === 'egg' ? 'шт.' : customFood(id) ? id.split(':')[1] : density[id] ? 'мл' : 'г';
const nameOf = id => customFood(id) ? id.split(':')[2] : foods[id]?.name || labels[id];
const unique = values => [...new Set(values)];
const normal = text => text.toLowerCase().replaceAll('ё','е').trim();
const matches = (id, key) => id === key || !!groups[key]?.includes(id);
const substitution = {
  olive:['oil','Возьмите столько же растительного масла. Аромат будет нейтральнее.'],
  oil:['olive','То же количество оливкового масла для готовки придаст травяной аромат.'],
  sour:['yogurt','Замените один к одному натуральным йогуртом. Заправка будет жиже.'],
  parm:['cheese','Натрите столько же твёрдого сыра. Вкус будет мягче.'],
  juice:['lemon','Отожмите свежие лимоны. Ориентир — 30 мл с одного плода, отмерьте сок после отжима.'],
  parsley:['basil','Замените тем же весом свежего базилика, аромат станет ярче.']
};

function parseRecipe(block) {
  const [header, ingredients, description, ...steps] = block.split(/\r?\n/);
  const [id,heading,tags,technique,values,image,source] = header.split('|');
  const grammar=s=>s.replace(/ с (шпинат|спарж|свин|слив|сметан)/g,' со $1');
  const title=grammar(heading);
  const [method,...gear] = technique.split('+');
  if (methods.slice(0,4).includes(method)) gear.push('Плита');
  if (equipment.includes(method)) gear.push(method);
  const [prep,cook,weight] = values.split(' ').map(Number);
  const items = ingredients.split(' ').map(token => {
    const [,role,key,amount] = token.match(/^([*?]?)([a-z]+)(\d+(?:\.\d+)?)$/);
    if (!foods[key] || !(+amount > 0)) throw Error(id + ' / ' + token);
    return {key, amount:+amount, main:role === '*', optional:role === '?'};
  });
  const instructions = steps.map(line => {
    const [,text,timer,photo] = line.match(/^(.+?)(?: ~(\d+))?(?: @(\w+))?$/);
    return {text, timer:Number(timer || 0), photo};
  });
  if (!items.some(i=>i.main) || instructions.length < 2 || !weight || !title) throw Error(id);
  const level = ['bake','muffin','cutlet','syrniki','pancakes','pork-apple','chicken-pasta','lula','honey-cake','berry-cheesecake','eggplant-moussaka','broccoli-quiche'].includes(id) || items.some(i=>i.key==='yeast') ? 'Средняя' : 'Просто';
  return {id,title,search:normal(title),tags,method,gear,prep,cook,minutes:prep+cook,weight,image:image==='none'?'-':'covers/'+id,sourceImage:image,source,
    description:grammar(description),items,steps:instructions,level,base:items.find(i=>i.main).key};
}

const recipes = recipeText.trim().split(/\r?\n\r?\n/).map(parseRecipe);
const originalCount = recipes.length;
for (const block of collection()) {
  const r=parseRecipe(block);
  if (r.sourceImage==='-') r.sourceImage='art/'+r.id;
  recipes.push({...r,variant:true});
}
const byId = Object.fromEntries(recipes.map(r=>[r.id,r]));
const dictionary = new Map();
for (const [id,food] of Object.entries(foods)) {
  for (const word of [food.name,...food.aliases]) dictionary.set(normal(word.replace(/[_-]/g,' ')),id);
}
for (const [key,words] of Object.entries({
  meat:'мясо мяса мясом мясное',veg:'овощи овощей овощами овощное',fish:'рыба рыбы рыбой рыбу',
  dairy:'молочное молочных молочки',grain:'крупы круп',poultry:'птица птицы птицу птицей',seafood:'морепродукты морепродуктов морепродуктами',
  fruit:'фрукты фруктов фруктами',berry:'ягоды ягод ягодами',dried:'сухофрукты сухофруктов сухофруктами',
  nuts:'орехи орехов орехами',legumes:'бобовые бобовых',herbs:'зелень зеленью зелени',spice:'специи специй специями'
})) for (const word of words.split(' ')) dictionary.set(word,key);

const ambiguous = {
  масло:['oil','butter','olive','ghee','coconutoil','sesameoil','avooil','flaxoil'], перец:['black','pepper','chili','whitepepper'],
  филе:['chicken','turkey','cod','salmon','duck','pollock'], фарш:['beef','mincedpork','mincedchicken','mincedturkey','mincedlamb'],
  фасоль:['beans','greenbeans','whitebeans','blackbeans'], нут:['chickpea','drychickpea'], сок:['juice','applejuice','orangejuice','tomatojuice','limejuice'], куриное:['chicken'],
  смородина:['blackcurrant','redcurrant'], семечки:['sunflower','seeds'], печень:['chickenliver','beefliver'], сельдь:['herring','marinated']
};
for (const [word,key] of Object.entries({масла:'масло',перца:'перец',фарша:'фарш',фасоли:'фасоль',нута:'нут',сока:'сок',смородины:'смородина',семечек:'семечки',печени:'печень',селедка:'сельдь'})) ambiguous[word]=ambiguous[key];

const longestTerm=Math.max(...Array.from(dictionary.keys(),term=>term.split(' ').length));
function ingredientAt(tokens,i) {
  for (let length=Math.min(longestTerm,tokens.length-i); length>0; length--) {
    const key=dictionary.get(tokens.slice(i,i+length).join(' '));
    if (key) return {key,length};
  }
  return {length:1};
}

// One insertion, deletion, substitution or neighbour transposition.
function similar(word, candidate) {
  if (Math.abs(word.length-candidate.length)>1 || word.length<4) return false;
  if (word.length>candidate.length) [word,candidate]=[candidate,word];
  let at=0;
  while (at<word.length && word[at]===candidate[at]) at++;
  if (word.length!==candidate.length) return word.slice(at)===candidate.slice(at+1);
  return word.slice(at+1)===candidate.slice(at+1) ||
    (word[at]===candidate[at+1] && word[at+1]===candidate[at] && word.slice(at+2)===candidate.slice(at+2));
}

const keywords = {b:'завтрак',l:'обед',d:'ужин',s:'суп',v:'салат',a:'закуск',g:'гарнир',x:'десерт',t:'напит',p:'выпеч',m:'основн'};
const porridgeTerms=[/^каш(?:а|и|у|ей|е|ам|ами|ах)?$/,'каша'];
const dishTerms=[
  porridgeTerms,
  [/^лимонад(?:а|у|ом|ы|ов|ами|е)?$/,'лимонад'],
  [/^блин(?:ы|а|ов|ами|у|чик(?:и|а|ов|ами)?)?$/,'блин'],
  [/^пирож(?:ок|ки|ка|ков|ками)$/,'пирож'],
  [/^(?:шаурм|шаверм)[ауыой]+$/,'шаурм'],
  [/^(?:гам)?бургер(?:а|ы|ов|ом)?$/,'бургер'],
  [/^чизбургер(?:а|ы|ов|ом)?$/,'смэш-бургер'],
  [/^чебурек(?:а|и|ов|ом)?$/,'чебурек']
];
const skipWords = new Set('есть у меня нас дома имеется в и а с из со на что нибудь можно хочу приготовить нужно сделать за до быстро минут мин изо для или только чем продуктов продукты еще немного пожалуйста мои к без по очень обычный две штуки'.split(' '));
for (const word of 'покушать поесть съесть кушать готовить приготовь сварить вкусное вкусного вкусно рецепт рецепты блюда блюдо хочется подбери найди покажи мне бы как какой какие'.split(' ')) skipWords.add(word);

function quantity(key, number, measure) {
  if (!number || !foods[key]) return null;
  if (measure.startsWith('шт') || !measure && pieceWeight[key]) {
    if (key==='egg') return number;
    return pieceWeight[key] ? number*pieceWeight[key] : null;
  }
  const value = number * (['кг','л','литр','литра'].includes(measure) ? 1000 : 1);
  if (key==='egg') return value/50;
  if (density[key] && ['г','кг','гр','грамм','граммов'].includes(measure)) return value/density[key];
  if (!density[key] && ['мл','л','литр','литра'].includes(measure)) return null;
  return value;
}

function parseInput(raw) {
  const text = normal(raw).replace(/bbq|ббк/gi,'барбекю').replace(/шашлы(?:ков|ки|чки|чок|ка|ку|ком|ках)/g,'шашлык')
    .replace(/(\d),(\d)/g,'$1.$2').replace(/(^| )(два|две|пара|пару)(?= |$)/g,' 2 ')
    .replace(/полкило(грамма)?/g,'500 г').replace(/пол-?литра/g,'500 мл')
    .replace(/варен(ых|ые) макарон(ы)?|макароны (вареные|отварные|готовые)/g,'готовые макароны')
    .replace(/готового риса|рис (отварной|вареный|готовый)/g,'готовый рис')
    .replace(/(^| )(одно|одна|один)(?= |$)/g,' 1 ').replace(/(^| )три(?= |$)/g,' 3 ');
  const minutes = text.match(/(\d+)\s*мин/);
  const limit = minutes ? +minutes[1] : text.includes('быстр') ? 30 : 0;
  const tokens = text.replace(/\d+\s*мин[а-я]*/g,' ').match(/\d+(?:\.\d+)?|[а-я]+|[,;]/g) || [];
  const stock={}, avoid=[], unclear=[], unknown=[], estimates=[];
  let negative=false, category='', count=0, measure='';
  const isMeasure = word => /^(кг|г|гр|грамм|граммов|мл|л|литр|литра|шт|штук|штуки)$/.test(word);
  for (let i=0;i<tokens.length;i++) {
    const word=tokens[i];
    if (word==='без' || word==='кроме') { negative=true; continue; }
    if (['с','из','на','есть'].includes(word)) negative=false;
    if (+word>0) {
      count=+word;
      measure=isMeasure(tokens[i+1]) ? tokens[++i] : '';
      continue;
    }
    if (skipWords.has(word) || word.startsWith('быстр') || word===',' || word===';') continue;
    let {key,length}=ingredientAt(tokens,i);
    if (!key) {
      const cat=Object.keys(keywords).find(key=>word.startsWith(keywords[key]));
      if (cat) {category=cat;continue;}
      const dish=dishTerms.find(([pattern])=>pattern.test(word));
      if (dish) {unknown.push(dish[1]);continue;}
    }
    i+=length-1;
    let choices=ambiguous[word];
    if (!key && !choices && word.length>=4 && !word.startsWith('лимонад') && !/^лапк/.test(word)) {
      const near=unique([...dictionary].filter(([term])=>!term.includes(' ') && similar(word,term)).map(([,id])=>id));
      if (near.length===1) key=near[0];
      else if (near.length) choices=near;
    }
    if (!count && +tokens[i+1]>0 && (isMeasure(tokens[i+2]) || i+2===tokens.length)) {
      count=+tokens[++i];
      measure=isMeasure(tokens[i+1]) ? tokens[++i] : '';
    }
    if (key && negative) avoid.push(key);
    else if (key) {
      if (count && (!measure || measure.startsWith('шт')) && key!=='egg' && pieceWeight[key]) estimates.push(key);
      stock[key]=quantity(key,count,measure);
    } else if (choices) unclear.push({word,choices,count,measure,negative});
    else unknown.push(word.startsWith('лимонад') ? 'лимонад' : word);
    count=0;
    measure='';
  }
  return {stock,avoid,category,limit,unclear,unknown,estimates};
}

// A related product can be excluded without making it interchangeable in stock.
const relatedFoods={
  chicken:['roast','wings','thigh','drumstick','chickenliver','mincedchicken'], turkey:['mincedturkey'],
  pork:['mincedpork','ham','bacon','salami','bologna','sausage'], steak:['beef','beefliver','bologna','salami','sausage'], lamb:['mincedlamb'],
  egg:['hardegg','eggwhite','yolk','mayo'], pasta:['cooked','soba','ricenoodle'], rice:['boiled','brownrice','riceflour','ricenoodle'],
  buck:['boiledbuck','buckflour','soba'], oats:['oatflour'], flour:[...flours,'puff','bread','bun','lavash','pita','crumbs','ryebread','wholebread','bagel','croissant'],
  bread:['bun','lavash','pita','crumbs','ryebread','wholebread','bagel'], cheese:[...cheeses,'pesto'], milk:['powdermilk','condensed','milkchoc','whitechoc','icecream'],
  butter:['ghee'], yogurt:['greek'], chocolate:['milkchoc','whitechoc'], sugar:['powder','brownsugar'],
  almond:['almondmilk'], peanut:['peanutbutter'], sesame:['tahini','sesameoil','hummus'], coconut:['flakes','coconutmilk','coconutcream','coconutoil'],
  apricot:['driedapricot'], plum:['prune'], fig:['driedfig'], grape:['raisin'], apple:['applejuice','driedapple','cidervinegar'],
  lemon:['juice','zest'], lime:['limejuice'], orange:['orangejuice','orangezest'], cranberry:['driedcran'], avocado:['avooil'],
  vinegar:['cidervinegar','balsamic','winevinegar'], mustard:['mustardpowder'], onion:['leek','scallion','shallot','chives','onionpowder'],
  garlic:['drygarlic'], ginger:['gingerpowder'], basil:['drybasil','pesto'], celery:['celeriac'], mushroom:groups.mushrooms,
  tomato:['passata','tomatopaste','tomatojuice','tomatosauce','ketchup'], cucumber:['gherkin','pickle'],
  cabbage:['cauli','napa','redcabbage','savoy','brussels','bokchoy','kraut','kale','kohlrabi'], lettuce:['iceberg','romaine'],
  beans:['whitebeans','blackbeans','greenbeans'], chickpea:['drychickpea','chickflour','hummus'], peas:['cannedpeas','splitpeas'],
  corn:['cornflour','cornmeal','cornflakes','starch','cannedcorn'], salmon:['smokedsalmon'], tuna:['tunaoil'],
  herring:['marinated'], mackerel:['saltmackerel'], pink:['pinkcan'], coffee:['instant']
};
function excluded(id,avoid) {
  if (customFood(id)) {
    const words=normal(nameOf(id)).split(/[ -]+/);
    return words.some(word=>[dictionary.get(word),...(ambiguous[word]||[])].some(k=>k && excluded(k,avoid)));
  }
  return avoid.some(key=>matches(id,key) || relatedFoods[key]?.includes(id) ||
    groups[key]?.some(member=>relatedFoods[member]?.includes(id)));
}

function available(id,options) {
  if (Object.hasOwn(options.stock,id)) return options.stock[id] ?? Infinity;
  return options.usual.includes(id) ? Infinity : 0;
}

function requirements(recipe,portions,options) {
  return recipe.items.map(item=>{
    const amount=item.amount*portions/2;
    const alt=!recipe.generated && substitution[item.key];
    if (alt && !item.optional && item.key!=='juice' &&
        available(item.key,options)<amount && available(alt[0],options)>=amount && !excluded(alt[0],options.avoid)) {
      return {...item,key:alt[0],original:item.key,amount};
    }
    return {...item,amount};
  });
}

function totals(items) {
  const result=[0,0,0,0];
  for (const {key,amount,optional} of items) {
    if (optional) continue;
    if (customFood(key)) return null;
    // Wing quantities are bone-in. USDA reports edible meat and skin only.
    const grams=amount*(key==='egg' ? 50 : key==='wings' ? .62 : density[key] || 1);
    foods[key].macros.forEach((value,i)=>result[i]+=value*grams/100);
  }
  return result;
}

function shopping(items,options) {
  const sums={};
  for (const {key,amount,optional} of items) {
    if (!optional) sums[key]=(sums[key] || 0)+amount;
  }
  const missing=[], check=[];
  for (const [key,amount] of Object.entries(sums)) {
    const stock=available(key,options);
    if (stock===Infinity && (Object.hasOwn(options.stock,key) || !defaults.includes(key))) check.push({key,amount});
    else if (amount-stock>0.001) missing.push({key,amount:amount-stock});
  }
  return {missing,check};
}

function allowed(recipe,options) {
  return (!options.limit || recipe.minutes<=options.limit) &&
    recipe.gear.every(tool=>options.gear.includes(tool)) &&
    !recipe.items.some(item=>excluded(item.key,options.avoid));
}

function assess(recipe,portions,options) {
  if (recipe.written || recipe.fictional) return {recipe,portions,items:[],missing:[],check:[],used:[],score:0,group:0,macros:null,fictional:recipe.fictional};
  const items=requirements(recipe,portions,options);
  const {missing,check}=shopping(items,options);
  const keys=Object.keys(options.stock);
  const used=keys.filter(key=>items.some(item=>!item.optional && matches(item.key,key)));
  const main=items.filter(item=>item.main);
  const hits=main.filter(item=>used.some(key=>matches(item.key,key))).length;
  const lacks=main.filter(item=>missing.some(x=>x.key===item.key)).length;
  const score=hits*12 + 14*hits/main.length + used.length*4 - lacks*8 - missing.length*3 - recipe.minutes/60 + (!recipe.sourceImage?.startsWith('art/')?3:0);
  let group=0;
  if ((!used.length && keys.length) || missing.length>2) group=3;
  else if (used.length<keys.length || keys.length && !hits) group=2;
  else if (missing.length) group=1;
  return {recipe,portions,items,missing,check,used,score,group,macros:totals(items)};
}

function wishes(recipe,parsed) {
  const keys=Object.keys(parsed.stock);
  const title=recipe.id==='apple-puffs'?recipe.search+' слойки':recipe.search;
  if (parsed.category && !recipe.tags.includes(parsed.category)) return false;
  if (parsed.limit && recipe.minutes>parsed.limit) return false;
  if (recipe.items.some(i=>excluded(i.key,parsed.avoid))) return false;
  if (!keys.every(k=>recipe.items.some(i=>matches(i.key,k) || k==='lemon' && i.key==='juice'))) return false;
  return parsed.unknown.every(word=>{
    if (word==='шашлык') return title.includes('шашлы');
    if (dishTerms.some(([,term])=>term===word)) return title.includes(word);
    return title.includes(word) || title.split(' ').some(part=>similar(word,part));
  });
}

function selectRecipes(options,filter,query,mode) {
  const parsed=parseInput(query);
  const needle=normal(query);
  const meaningful=parsed.unknown.length || parsed.avoid.length || parsed.category || parsed.limit || Object.keys(parsed.stock).length;
  const keys=Object.keys(options.stock);
  const all=[];
  const source=mode==='favorites'?options.saved.map(id=>byId[id]).filter(Boolean):recipes;
  for (const recipe of source) {
    if (!allowed(recipe,options) || mode==='air' && recipe.method!=='Аэрогриль') continue;
    if (mode==='favorites' && !options.saved.includes(recipe.id)) continue;
    if (filter.category && !recipe.tags.includes(filter.category) ||
        filter.method && recipe.method!==filter.method ||
        filter.level && recipe.level!==filter.level) continue;
    if (needle && (!meaningful || !wishes(recipe,parsed)) && !recipe.search.includes(needle)) continue;
    if (filter.mine && keys.length && !recipe.items.some(i=>
      keys.some(key=>matches(i.key,key) || substitution[i.key]?.[0]===key))) continue;
    const hit=assess(recipe,options.portions,options);
    if (filter.cal && (!hit.macros || hit.macros[0]/hit.portions>filter.cal) ||
        filter.max!=='' && hit.missing.length>Number(filter.max)) continue;
    if (!filter.mine || hit.used.length || !Object.keys(options.stock).length) all.push(hit);
  }
  if (!filter.mine) return all;
  all.sort((a,b)=>a.group-b.group || b.score-a.score);
  // Alternate main ingredients among similarly ranked dishes.
  for (let i=1;i<all.length;i++) {
    const current=all[i];
    if (all[i-1].recipe.base!==current.recipe.base) continue;
    let other=-1;
    for (let j=i+1;j<Math.min(i+10,all.length);j++) {
      if (all[j].group!==current.group || all[j].score<current.score-4) break;
      if (all[j].recipe.base!==current.recipe.base) {other=j;break;}
    }
    if (other>i) all.splice(i,0,...all.splice(other,1));
  }
  return all;
}

const meals=['b','l','d'];
function planDay(options,previous,mine,replace=-1) {
  const next=previous.map((slot,i)=>{
    const recipe=byId[slot.id];
    const keep=slot.pin || (replace>=0 && replace!==i);
    if (keep && recipe && allowed(recipe,options) && (!mine || assess(recipe,slot.n,options).used.length)) return {...slot};
    return {id:'',pin:false,n:slot.n};
  });
  for (const [index,slot] of next.entries()) {
    if (slot.id) continue;
    const bases=next.flatMap(other=>byId[other.id]?.items.filter(i=>i.main).map(i=>i.key)||[]);
    let pool=recipes.filter(recipe=>recipe.tags.includes(meals[index]) && allowed(recipe,options) &&
      !next.some(other=>other.id===recipe.id)).map(recipe=>assess(recipe,slot.n,options));
    if (mine) pool=pool.filter(hit=>hit.used.length>0 && hit.items.some(i=>i.main && hit.used.some(k=>matches(i.key,k))));
    const alternatives=pool.filter(hit=>hit.recipe.id!==previous[index].id);
    if (alternatives.length) pool=alternatives;
    for (const hit of pool) {
      const repeated=hit.items.filter(i=>i.main && bases.includes(i.key)).length;
      hit.rank=Math.random()*12 - (options.recent.includes(hit.recipe.id)?17:0) -
        repeated*16 + (mine?hit.score:0) + (!hit.recipe.sourceImage?.startsWith('art/')?6:0);
    }
    pool.sort((a,b)=>b.rank-a.rank);
    slot.id=pool[0]?.recipe.id || '';
  }
  return next;
}
