const $ = selector => document.querySelector(selector);
const app = $('#app');
const dialog = $('#dialog');
const groupsUI = ['Можно приготовить сейчас','Нужно немного докупить','Из части ваших продуктов','Другие идеи'];
const tabs = {home:'Главная',catalog:'Каталог',air:'Аэрогриль',favorites:'Избранное'};
const symbols = {
  gear:'M9.6 2h4.8l.5 2.7 1.8 1 2.6-.9 2.4 4.1-2.1 1.8v2.6l2.1 1.8-2.4 4.1-2.6-.9-1.8 1-.5 2.7H9.6l-.5-2.7-1.8-1-2.6.9-2.4-4.1 2.1-1.8v-2.6L2.3 8.9l2.4-4.1 2.6.9 1.8-1ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
  home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
  catalog:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
  air:'M7 3H17Q21 3 21 9V18Q21 21 18 21H6Q3 21 3 18V9Q3 3 7 3ZM3 11H21M10 7H14M12 12V16',
  favorites:'M12 21 3.6 12.6C-2 6.7 5.7-.9 12 5.5 18.3-.9 26 6.7 20.4 12.6Z',
  chef:'M6 15a5 5 0 1 1 1.5-9.8 5 5 0 0 1 9 0A5 5 0 1 1 18 15v6H6ZM6 17H18M9 14 8 11M15 14 16 11',
  cart:'M3 8H21L20 21H4ZM8 10V6A4 4 0 0 1 16 6V10',
  settings:'M3 7H6M12 7H21M3 17H12M18 17H21M6 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  back:'M15 5 8 12 15 19', right:'M9 5 16 12 9 19',
  dice:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3ZM8 8H8.2M12 12H12.2M16 16H16.2M16 8H16.2M8 16H8.2',
  clock:'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M12 7V12L15 14',
  search:'M18 10.5A7.5 7.5 0 1 0 3 10.5A7.5 7.5 0 1 0 18 10.5M16 16 21 21',
  change:'M4 10A8 8 0 0 1 18 7L20 9M20 4V9H15M20 14A8 8 0 0 1 6 17L4 15M4 20V15H9'
};
const icon = id => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[id]}"/></svg>`;
const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button = (action,text,style='',label='') => `<button type="button" class="${style}" data-action="${action}" ${label?'aria-label="'+escapeHTML(label)+'"':''}>${text}</button>`;
const microphone=button('voice',icon('mic'),'mic','Голосовой ввод');
const round = value => Math.round(value*100)/100;
const amountText = (key,n) => n==null ? '' : round(n)+' '+unit(key);
const itemNames = items => items.map(i=>nameOf(i.key).toLowerCase()+
  (Number.isFinite(state.stock[i.key])?' ещё '+amountText(i.key,i.amount):'')).join(', ');
const formatMacros = values => `≈ ${Math.round(values[0])} ккал · Б ${round(values[1])} · Ж ${round(values[2])} · У ${round(values[3])} г`;
const blankFilters = () => ({category:'',method:'',level:'',max:'',cal:'',mine:false});
const newDay = () => meals.map(()=>({id:'',pin:false,n:1}));
let state = {
  stock:{}, usual:[...defaults], avoid:[], gear:[...equipment], saved:[], purchases:[],
  theme:'auto', large:false, portions:2, limit:0, recent:[], day:newDay(), mine:false,
  done:{}, timers:{}, created:{}, aiEnabled:true, allProducts:false, surprises:[], pantryVersion:3
};
let storageFailed=false;
try {
  const prior=JSON.parse(localStorage.getItem('kitchen-v2') || 'null');
  if (prior) {
    Object.assign(state,prior);
    if (!prior.grillVersion && ['Плита','Духовка','Аэрогриль','Блендер'].every(g=>state.gear.includes(g))) state.gear=unique([...state.gear,'Мангал']);
    if (!prior.pantryVersion && state.usual.join()===defaults.concat('oil').join()) state.usual=[...defaults];
  }
  else state.saved=JSON.parse(localStorage.getItem('savedRecipes') || '[]');
} catch { storageFailed=true; }

state.grillVersion=1;
restoreIdeas();
let tab='home', screen='home', filters=blankFilters(), query='', raw='', pending=null;
let pageSize=12, current='', count=2, step=0, menuIndex=-1;
let historyStack=[], toastTimer;
function notify(message) {
  $('#toast').textContent=message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000);
}
function save() {
  try {localStorage.setItem('kitchen-v2',JSON.stringify(state));}
  catch {storageFailed=true;}
  if (storageFailed) notify('Хранилище недоступно. Изменения действуют до перезапуска.');
}
function go(next) {
  historyStack.push([screen,scrollY]);
  screen=next;
  render(true);
}
function back() {
  if (screen==='surprise') cancelSurprise();
  const [previous,offset]=historyStack.pop() || [tab,0];
  screen=previous;
  render();
  window.scrollTo(0,offset);
}
let swipeStart=null;
document.addEventListener('touchstart',event=>{
  if(event.touches.length!==1) {swipeStart=null;return;}
  const t=event.touches[0];
  swipeStart={x:t.clientX,y:t.clientY,time:Date.now(),target:event.target};
},{passive:true});
document.addEventListener('touchend',event=>{
  if(!swipeStart || event.changedTouches.length!==1 || dialog.open || screen==='home') {swipeStart=null;return;}
  const start=swipeStart,end=event.changedTouches[0];swipeStart=null;
  const dx=end.clientX-start.x,dy=end.clientY-start.y;
  if(dx<85 || dx>window.innerWidth*.65 || Math.abs(dy)>Math.max(65,dx*.7) || Date.now()-start.time>800) return;
  if(start.x<24 && start.target.closest?.('input,textarea,select,button,a,[data-no-swipe]')) return;
  if(start.target.closest?.('.strip,.chips,.search,.pantry-input,[data-no-swipe]')) return;
  back();
},{passive:true});
function switchTab(next) {
  cancelSurprise();
  if (next!==tab && session?.loading) {
    session.controller.abort();
    session=null;
  }
  screen=tab=next;
  historyStack=[];
  filters=blankFilters();
  query='';
  pageSize=12;
  render(true);
}
function modal(content) {
  dialog.innerHTML=content;
  dialog.showModal();
}
function select(label,field,items,selected) {
  return `<label class="field">${label}<select data-field="${field}">${Object.entries(items).map(([v,text])=>
    `<option value="${v}" ${String(selected)===v?'selected':''}>${text}</option>`).join('')}</select></label>`;
}
const choices = values => Object.fromEntries(values.map(v=>[v,v]));
const foodOptions = keys => Object.fromEntries(keys.sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'ru')).map(k=>[k,nameOf(k)]));
function foodPicker(field='food',selected='') {
  const keys=field==='add-avoid'?[...Object.keys(labels),...Object.keys(foods)]:Object.keys(foods);
  const choices=field==='food'?keys:keys.filter(k=>!state[field.slice(4)].includes(k));
  return `<div class="food-picker">
    <label class="field">${field==='food'?'Название':'Добавить'}<input type="search" data-food-search placeholder="Найти продукт" autocomplete="off"></label>
    <div aria-live="polite"></div>
    <div data-food-list>${select('Выбор из списка',field,{'':'Выберите продукт',...foodOptions(choices)},selected)}</div>
  </div>`;
}
function matchingFoods(value,keys) {
  const term=normal(value).replace(/[-_\s]+/g,' ');
  const hits=new Set(keys.filter(k=>normal(nameOf(k)).startsWith(term)));
  const allowed=new Set(keys);
  for (const [phrase,key] of dictionary) {
    if (allowed.has(key) && phrase.includes(term)) hits.add(key);
  }
  return [...hits];
}
function filterFoods(input) {
  const parent=input.closest('.food-picker');
  const results=parent.querySelector('[aria-live]');
  const list=parent.querySelector('select');
  parent.querySelector('[data-food-list]').hidden=!!input.value.trim();
  if (!input.value.trim()) {results.innerHTML='';return;}
  const hits=matchingFoods(input.value,Array.from(list.options,o=>o.value).filter(Boolean));
  results.innerHTML=hits.length?'<div class="chips">'+hits.slice(0,12).map(k=>button('chooseFood:'+k,nameOf(k),'pill')).join('')+'</div>'+
    (hits.length>12?'<small>Уточните название, чтобы сузить список.</small>':''):'<small>Ничего не нашли. Попробуйте другое название.</small>';
}
function counter(action,n) {
  return `<span class="counter">${button(action+':-1','−','','Уменьшить порции')}<b>${n}</b>${button(action+':1','+','','Увеличить порции')}</span>`;
}
function heart(id) {
  const active=state.saved.includes(id);
  return button('heart:'+id,icon('favorites'),'circle heart '+(active?'active':''),(active?'Убрать из избранного · ':'В избранное · ')+byId[id].title);
}
function photo(code,thumbnail=false) {
  if (code?.startsWith('data:image/')) return `<span class="photo"><img alt="Иллюстрация ИИ" loading="lazy" decoding="async" class="personal-photo" src="${code}"></span>`;
  if (code==='ai') return '<span class="ai-label">Рецепт создан ИИ</span>';
  if (!code || code==='-') return '<span class="empty-photo">Фото пока нет</span>';
  const cover=code.startsWith('covers/');
  const id=cover?code.slice(7):code;
  const dir=cover?(thumbnail && largeCovers.has(id)?'thumbs':'covers'):'stages';
  return `<span class="photo"><img alt="" class="personal-photo" loading="lazy" decoding="async" src="${dir}/${id}.webp"></span>`;
}
document.addEventListener('error',event=>{
  if (event.target.tagName==='IMG') event.target.parentElement.outerHTML=photo(null);
},true);
function header(title) {
  const cartCount=state.purchases.filter(p=>!p.done).length;
  return `<header>${tabs[screen]? '':button('back',icon('back'),'circle','Назад')}
    <h1>${screen==='home'?icon('chef'):''}${title}</h1>
    ${tabs[screen]?button('cart',icon('cart')+(cartCount?'<i>'+cartCount+'</i>':''),'circle','Список покупок'):''}
    ${screen==='recipe'?heart(current):''}</header>`;
}
function status(hit) {
  if (hit.missing.length && !Object.keys(state.stock).length) return 'Докупить · '+hit.missing.length+' поз.';
  if (hit.missing.length) return 'Докупить: '+itemNames(hit.missing);
  if (hit.items.some(i=>i.original)) return 'Всё есть с заменой';
  return hit.check.length?'Всё есть · сверить количество':'Все продукты есть';
}
function tile(hit,grouped) {
  const {recipe:r,macros,portions}=hit;
  const line=grouped && hit.used.length ? 'В составе: '+hit.used.map(nameOf).join(', ')+' · ' : '';
  return `<article>${button('open:'+r.id,`${photo(r.image,true)}<b>${r.title}</b>
    <span class="meta">${icon('clock')}${r.minutes} мин${macros?' · '+Math.round(macros[0]/portions)+' ккал':''}</span>
    <small class="${hit.missing.length?'':'green'}">${line}${status(hit)}</small>`,'tile')}
    ${heart(r.id)}</article>`;
}
function stockChips() {
  return Object.entries(state.stock).map(([id,n])=>`<span class="tag">${button('edit:'+id,nameOf(id)+' '+amountText(id,n))}${button('remove:'+id,'×','','Удалить '+nameOf(id))}</span>`).join('');
}
function pantry() {
  const has=Object.keys(state.stock).length;
  return `<section class="pantry"><h2>Что есть у вас дома?</h2>
    <form id="products"><div class="search pantry-input">${stockChips()}<span class="pantry-entry"><input id="raw" value="${escapeHTML(raw)}" aria-label="Что есть у вас дома?" placeholder="${has?'Ещё продукты':'Яйца, гречка, макароны…'}" enterkeyhint="search">${microphone}
    ${tab==='home'?'':'<button class="solid circle" aria-label="Подобрать блюда">'+icon('right')+'</button>'}</span></div></form>
    ${has?'<div class="spread"><small>Порции</small>'+counter('base',state.portions)+button('clear','Очистить','link')+'</div>':''}
    ${pending?.unclear.map(({word,choices},i)=>`<p>Уточните «${escapeHTML(word)}»</p><div class="chips">${choices.map(id=>button('resolve:'+i+':'+id,nameOf(id),'pill')).join('')}</div>`).join('') || ''}
    ${pending?.unknown.length?'<p>Не распознано: '+escapeHTML(pending.unknown.join(', '))+'. '+button('edit','Выбрать продукт','link')+'</p>':''}
    ${pending?.estimates.length?'<small>Вес поштучных продуктов оценочный. Нажмите на метку для уточнения.</small>':''}
    ${Object.keys(state.stock).some(id=>groups[id])?'<small>Группы продуктов задают направление поиска. Уточните конкретный продукт в метке, чтобы учесть запас.</small>':''}
    ${tab==='home'?`<button form="products" type="submit" class="solid">${icon('chef')}Что приготовить?</button>`:''}
  </section>`;
}
function filtersUI() {
  const active=!!(filters.level || filters.cal || filters.method || filters.max!=='' || state.avoid.length || tab==='home' && state.aiEnabled && state.allProducts);
  return `<div class="strip">
    ${button('filters',icon('settings')+'Фильтры','pill '+(active?'on':''))}
    <select aria-label="Время" data-field="limit">${[0,10,15,20,30,45,60].map(n=>`<option value="${n}" ${n===state.limit?'selected':''}>${n?'До '+n+' мин':'Время'}</option>`).join('')}</select>
    <select aria-label="Категория" data-field="category">${Object.entries({'':'Категория',...categories}).map(([id,label])=>`<option value="${id}" ${filters.category===id?'selected':''}>${label}</option>`).join('')}</select>
  </div>`;
}
function browse() {
  const home=tab==='home';
  return header(home?'Готовим вкусно':tabs[tab])+
    (home?pantry():
    `<form class="search" id="dishSearch">${icon('search')}<input id="search" type="search" enterkeyhint="search" maxlength="500" aria-label="Поиск" placeholder="Блюдо, продукт или пожелание" value="${escapeHTML(query)}">${microphone}${tab==='favorites'?'':'<button type="submit" class="solid circle" aria-label="Найти блюдо">'+icon('right')+'</button>'}</form>
    <label class="toggle"><input id="mine" type="checkbox" ${filters.mine?'checked':''}>Учитывать мои продукты</label>
    ${filters.mine?pantry():''}
    ${tab==='catalog'?`<div class="catalog-actions">
      ${button('surprise',icon('dice')+'Рандомное блюдо','pale')}
      ${button('menu',icon('catalog')+'Меню на день','pale')}
    </div>`:''}`)+filtersUI()+
    (state.avoid.length?'<small>Исключено: '+state.avoid.map(nameOf).join(', ')+'</small>':'')+
    (tab==='favorites'?'<p>Все рецепты и иллюстрации встроены в приложение и доступны на iPhone без сети.</p>':'')+
    '<div id="results"></div>';
}
function results() {
  const mine=!!Object.keys(state.stock).length && (tab==='home'||filters.mine);
  let hits=selectRecipes(state,{...filters,mine},query,tab);
  const directCount=hits.length;
  const dishSearch=(tab==='catalog'||tab==='air') && !!query.trim();
  let html='';
  if (mine && !hits.some(hit=>!hit.missing.length)) html='<p>Точных совпадений нет. Проверьте, чего не хватает для ближайших вариантов.</p>';
  if (mine && Object.values(state.stock).includes(null)) html+='<small>Запас без количества — сверьте его с рецептом.</small>';
  if (!hits.length && query) {
    const request=parseInput(query);
    const requested=Object.keys(request.stock);
    if (requested.length>1 && !request.unknown.length) {
      const partial={...request,stock:{}};
      hits=selectRecipes(state,{...filters,mine},'',tab).filter(h=>wishes(h.recipe,partial) &&
        h.items.some(i=>requested.some(key=>matches(i.key,key))));
      html='<p>Точного совпадения нет. Эти блюда включают часть продуктов из запроса.</p>';
    }
  }
  if (!hits.length && dishSearch) {
    html=state.aiEnabled?'':'<p>В каталоге совпадений нет. Включите ИИ-подбор в настройках, чтобы заказать рецепт по описанию.</p>'+button('settings','Настройки','pale');
  } else if (!hits.length) {
    html=tab==='favorites' && !state.saved.length ? '<p>Отметьте рецепт сердечком, чтобы сохранить его здесь.</p>' :
      mine && tab==='home' ? '<p>В каталоге нет подходящих рецептов для этих продуктов с текущими фильтрами. '+(state.aiEnabled?'Попробуйте добавить ещё один продукт.':'Для новых идей можно включить ИИ-подбор в настройках.')+'</p>'+button('reset','Сбросить фильтры','pale') :
      '<p>Подходящих блюд не найдено. Проверьте запрос, продукты и доступную технику.</p>'+button('reset','Сбросить фильтры','pale');
  }
  if (!mine && tab==='home') {
    const picks=['shawarma','berry-crepes','potato-pies','smash','veg-shawarma','choco-crepes','fish-burger','chebureki','mushroom-crepes','egg-pies','bbq-wings','cinnamon-rolls','pork-skewers','plum-galette','red-penne','shak','air-kebab','charlotte','veg-chicken','syrniki','wedges','salad'];
    hits.sort((a,b)=>(picks.indexOf(b.recipe.id)>=0?100-picks.indexOf(b.recipe.id):0)-(picks.indexOf(a.recipe.id)>=0?100-picks.indexOf(a.recipe.id):0));
  }
  const visible=mine?hits:hits.slice(0,pageSize);
  const titles=mine ? groupsUI : [tab==='home'?'Идеи для вас':'Рецепты · '+hits.length];
  for (const [i,title] of titles.entries()) {
    const rows=visible.filter(h=>!mine || h.group===i);
    if (!rows.length) continue;
    html+=`<h2>${title}</h2><div class="grid">${rows.slice(0,pageSize).map(hit=>tile(hit,mine)).join('')}</div>`;
    if (rows.length>pageSize) html+=button('more','Показать ещё · '+(rows.length-pageSize),'pale');
  }
  if (visible.length<hits.length) html+=button('more','Показать ещё · '+(hits.length-visible.length),'pale');
  let ideas=(mine && tab==='home'||dishSearch)?ideaResults(hits):'';
  if (dishSearch && state.aiEnabled && !ideas) {
    ideas=(directCount?'':'<p>Точного совпадения в каталоге нет. Яндекс может составить рецепт по вашему описанию.</p>')+
      button('askDish','Составить рецепт с Яндексом',directCount?'link':'solid');
  }
  $('#results').innerHTML=ideas+html+'<footer>Иллюстрации созданы ИИ · ккал на порцию</footer>';
  return directCount;
}
function editStock(id='') {
  modal(`<h2>Продукт дома</h2>${foodPicker('food',id)}
    <label class="field">Количество <span id="measure">${id?unit(id):''}</span>
    <input id="qty" type="number" step="any" min="0" inputmode="decimal" placeholder="Не знаю" value="${state.stock[id]??''}"></label>
    <p>Оставьте пустым, если количество неизвестно.</p>
    ${button('put:'+id,'Сохранить','solid')}${button('close','Отмена','link')}`);
}
function checkList(id,list) {
  return `<div class="chips">${list.map(key=>button('toggle:'+id+':'+key,(state[id].includes(key)?'✓ ':'')+(nameOf(key)||key),
    'pill '+(state[id].includes(key)?'on':''))).join('')}</div>`;
}
function picker(id,title) {
  return `<h3>${title}</h3>${checkList(id,state[id])}${foodPicker('add-'+id)}`;
}
function filterPanel() {
  modal(`<h2>Фильтры</h2>
    ${tab==='home' && state.aiEnabled?'<label class="toggle"><input type="checkbox" data-field="scope" '+(state.allProducts?'checked':'')+'>ИИ использует все продукты</label>':''}
    ${select('Сложность','level',{'':'Любая',...choices(['Просто','Средняя'])},filters.level)}
    ${tab==='air'?'':select('Способ','method',{'':'Любой',...choices(methods)},filters.method)}
    ${select('Ккал на порцию','cal',{'':'Любая калорийность',200:'До 200',350:'До 350',500:'До 500',700:'До 700'},filters.cal)}
    ${select('Сколько докупить','max',{'':'Без ограничения',0:'Всё есть',1:'До одного',2:'До двух',3:'До трёх'},filters.max)}
    ${picker('avoid','Исключить во всём приложении')}
    ${button('apply','Готово','solid')}${button('reset','Сбросить фильтры','link')}`);
}
function settings() {
  return header('Настройки')+
    `<label class="toggle ai-toggle">ИИ-подбор продуктов<input id="aiEnabled" type="checkbox" role="switch" aria-describedby="aiMode" ${state.aiEnabled?'checked':''}></label>
    <small id="aiMode" aria-live="polite">${ideaModeText()}</small>
    <div id="aiSettings" ${state.aiEnabled?'':'hidden'}>${ideaSettings()}</div>`+
    select('Тема','theme',{auto:'Как в системе',light:'Светлая',dark:'Тёмная'},state.theme)+
    `<label class="toggle"><input id="large" type="checkbox" ${state.large?'checked':''}>Увеличенный текст</label>
    <h3>Доступная техника</h3>${checkList('gear',equipment)}
    ${picker('usual','Обычно есть дома')}<p>Эти продукты считаются доступными. Если ввести точное количество, учтём именно его. Нажмите на метку, чтобы убрать продукт.</p>
    ${picker('avoid','Исключённые продукты')}<p>Ограничения действуют и на меню. Состав готовых продуктов проверяйте на упаковке.</p>
    <h3>О данных</h3><p>Отдельных рецептов — ${originalCount}, вариантов по кулинарным формулам — ${recipes.length-originalCount}. Изображения блюд созданы ИИ. Состав и количество продуктов сверяйте по рецепту. Пищевая ценность рассчитана по USDA FoodData Central, SR Legacy, CC0. Для творога использован аналог cottage cheese, для твёрдого сыра — чеддер.</p>
    <p>Температуры в центре продукта указаны по FoodSafety.gov. Проверяйте пищевым термометром.</p>`;
}

function shoppingBlock(items,origin) {
  const {missing,check}=shopping(items,state);
  const rows=list=>list.map(i=>`<div class="line"><span>${nameOf(i.key)}</span><b>${amountText(i.key,i.amount)}</b></div>`).join('');
  return `<section class="panel"><h3>${missing.length?'Нужно докупить':'Все продукты есть'}</h3>
    ${rows(missing)}
    ${check.length?'<h3>Сверьте запас</h3><small>Потребуется на выбранные порции</small>'+rows(check):''}
    ${missing.length?button('buy:'+origin,icon('cart')+'Добавить в покупки','solid'):''}</section>`;
}
const currentItems=()=>requirements(byId[current],count,state);
const timerKey=index=>current+'-'+index;
// Keep the timer and completion marker on the original step, even for long instructions.
function stepText(text) {
  const paragraph=s=>'<p>'+escapeHTML(s)+'</p>';
  if (text.length<230) return paragraph(text);
  const middle=text.length/2;
  let split=0;
  for (const match of text.matchAll(/[.!?] (?=[А-ЯЁ])/g)) {
    const end=match.index+1;
    if (Math.abs(end-middle)<Math.abs(split-middle)) split=end;
  }
  if (split<70 || text.length-split<70) return paragraph(text);
  return paragraph(text.slice(0,split))+paragraph(text.slice(split+1));
}
function stepBlock(instruction,index) {
  const id=timerKey(index);
  const done=state.done[id];
  return `<section class="step"><label class="toggle"><input type="checkbox" data-done="${id}" ${done?'checked':''}>
      Шаг ${index+1} из ${byId[current].steps.length}</label>
    ${instruction.photo?photo(instruction.photo):''}
    ${stepText(instruction.text)}
    ${instruction.timer?button('timer:'+index,'','pale timer').replace('<button','<button data-timer="'+id+'"'):''}
    </section>`;
}
function updateTimers() {
  for (const element of document.querySelectorAll('[data-timer]')) {
    const id=element.dataset.timer;
    const end=state.timers[id];
    const left=Math.max(0,Math.ceil((end-Date.now())/1000));
    const duration=byId[current].steps[Number(element.dataset.action.split(':')[1])].timer;
    const text=!end?'Таймер · '+duration+' мин':left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' · Остановить':'Готово · Сбросить';
    if (element.textContent!==text) element.textContent=text;
  }
}
setInterval(()=>{
  for (const [id,end] of Object.entries(state.timers)) {
    if (end>0 && end<=Date.now()) {
      state.timers[id]=-1;
      const name=id.slice(0,id.lastIndexOf('-'));
      notify('Время вышло · '+byId[name]?.title+' · шаг '+(+id.split('-').at(-1)+1));
      save();
    }
  }
  updateTimers();
},500);

function recipePage() {
  const r=byId[current];
  const items=currentItems();
  const values=totals(items);
  const weight=r.weight*count/2;
  const swaps=r.generated?[]:r.items.filter(i=>substitution[i.key] && !excluded(substitution[i.key][0],state.avoid));
  const capacity=items.filter(i=>!i.optional && Number.isFinite(state.stock[i.key])).map(i=>Math.floor(state.stock[i.key]*count/i.amount));
  const fits=Math.min(...capacity);
  const air=r.method==='Аэрогриль';
  return header('Рецепт')+photo(r.image)+`
    ${r.generated && r.image!=='ai'?'<small>Рецепт и иллюстрация созданы ИИ</small>':''}
    <small>${r.fictional?'Шуточная фантазия · не для приготовления':r.generated?'Рецепт ИИ · '+r.level:'Иллюстрация ИИ · '+r.level}</small>
    <h2 class="title">${r.title}</h2><p>${r.description}</p>
    ${r.fictional?'<p class="notice">Это выдумка, а не рецепт. Нельзя готовить, пробовать или использовать реальные части животных.</p>':'<div class="facts"><span><b>'+r.prep+' мин</b>Подготовка</span><span><b>'+r.cook+' мин</b>Готовка</span><span><b>'+r.minutes+' мин</b>Всего</span></div><p>'+unique([r.method,...r.gear]).join(' · ')+'</p>'}
    ${r.variant?'<small>Вариант по кулинарной формуле</small>':''}
    ${items.some(i=>i.key==='wings')?'<p>Вес крыльев указан с костями. В расчёте БЖУ принято примерно 62% съедобной части.</p>':''}
    ${r.method==='Мангал'?'<p>Используйте мангал только на открытом воздухе. Время указано для подготовленных углей.</p>':''}
    ${r.fictional?'':button('cook','Начать готовить '+icon('right'),'solid')}
    ${r.fictional?'':'<div class="spread"><h2>Порции</h2>'+counter('portions',count)+'</div>'}
    ${!r.fictional && count>2?'<small>Для большой порции может понадобиться несколько партий. Время указано для одной.</small>':''}
    ${Number.isFinite(fits)?'<small>По указанным количествам хватит на '+fits+' полных порц. Остальные продукты проверьте отдельно.</small>':''}
    ${r.fictional?'<p>Съедобных ингредиентов и дозировок нет — компоненты вымышлены.</p>':items.map(i=>`<div class="line"><span>${nameOf(i.key)}
    ${i.optional?'<small>По желанию</small>':''}${i.original?'<small>Вместо '+nameOf(i.original).toLowerCase()+'</small>':''}</span>
    <b>${amountText(i.key,i.amount)}</b></div>`).join('')}
    ${items.some(i=>i.key==='egg'&&!Number.isInteger(i.amount))?'<p>Для части яйца взбейте его и отмерьте долю по весу. Целое яйцо без скорлупы — примерно 50 г.</p>':''}
    ${r.extras?.length?'<h3>По желанию</h3><p>'+r.extras.filter(k=>!excluded(k,state.avoid)).map(nameOf).join(', ')+' · не входят в расчёт</p>':''}
    ${r.fictional?'':shoppingBlock(items,'recipe')}
    ${r.fictional?'<p>Калорийность и БЖУ не рассчитываются для фантазии.</p>':values?`<details><summary>Пищевая ценность</summary>
      <h3>На порцию</h3>${formatMacros(values.map(n=>n/count))}
      <h3>На 100 г</h3>${formatMacros(values.map(n=>n*100/weight))}
      <h3>Всего · выход ≈ ${round(weight)} г</h3>${formatMacros(values)}
      <p>Оценка по USDA SR Legacy без необязательных добавок. Выход после готовки оценочный. Потери масла и сока зависят от приготовления.</p>
    </details>`:`<p>Калории и БЖУ не рассчитаны. В справочнике нет данных для следующих продуктов — ${items.filter(i=>customFood(i.key)).map(i=>nameOf(i.key)).join(', ')}.</p>`}
    <details ${r.generated?'hidden':''} ${items.some(i=>i.original)?'open':''}><summary>Замены</summary>
      ${swaps.map(i=>`<p><b>${nameOf(i.key)} → ${nameOf(substitution[i.key][0])}</b> · ${substitution[i.key][1]}</p>`).join('') || '<p>Для этого рецепта проверенных замен пока нет.</p>'}
    </details>
    <h2>${r.fictional?'Шуточное описание':'Приготовление'}</h2>
    ${air?'<p>Время зависит от модели, толщины кусочков и загрузки. Большие порции готовьте партиями. Если температура в центре ниже указанной, продолжайте нагрев и проверьте снова.</p>':''}
    ${r.steps.map(stepBlock).join('')}
    <footer>${r.fictional?'Шуточный текст создан ИИ · не является инструкцией по приготовлению':r.generated?'Создано ИИ · проверьте готовность и состав перед подачей':r.source?'Адаптация · The Whitehouse Cookbook (1887) · '+r.source+' · общественное достояние в США':r.variant?'Вариант по кулинарной формуле проекта':'Авторский рецепт проекта'}${r.steps.some(s=>s.photo)?'<br>Иллюстрации шагов созданы ИИ':''}</footer>`;
}
function cooking() {
  const r=byId[current];
  return header('Готовим')+`<h2>${r.title}</h2>
    <details><summary>Ингредиенты · ${count} порц.</summary>${currentItems().map(i=>'<p>'+nameOf(i.key)+' · '+amountText(i.key,i.amount)+(i.optional?' · по желанию':'')+'</p>').join('')}</details>
    <div class="cooking">${stepBlock(r.steps[step],step)}</div>
    <div class="spread">${step?button('prev','Назад','pale'):''}
    ${button(step===r.steps.length-1?'finish':'next',step===r.steps.length-1?'Завершить':'Дальше','solid')}</div>
    <footer>Таймеры показывают сигнал при открытом приложении. Иллюстрации созданы ИИ.</footer>`;
}

function dayItems() {
  return state.day.flatMap(slot=>slot.id?requirements(byId[slot.id],slot.n,state):[]);
}
function shuffle(index=-1) {
  const previous=state.day;
  const next=planDay(state,previous,state.mine,index);
  if (index!==-1 && previous[index].id===next[index].id) notify('Других блюд для этих условий нет');
  state.day=next;
  state.recent=unique([...next.map(slot=>slot.id).filter(Boolean),...state.recent]).slice(0,12);
  save();
}
function menu() {
  const items=dayItems();
  const total=totals(items);
  return header('Меню на день')+`<div class="switch">${button('mode:0','Весь каталог',!state.mine?'on':'')}${button('mode:1','Мои продукты',state.mine?'on':'')}</div>
    ${select('Время на блюдо','limit',{'0':'Любое','10':'До 10 мин','15':'До 15 мин','20':'До 20 мин','30':'До 30 мин','45':'До 45 мин','60':'До 60 мин'},state.limit)}
    ${state.mine?'<p>Подбор по основным продуктам. Недостающее соберём в общий список.</p>':''}
    ${state.day.map(({id,n,pin},i)=>{
      const r=byId[id];
      return `<section class="meal"><div class="spread"><h2>${['Завтрак','Обед','Ужин'][i]}</h2>${counter('meal:'+i,n)}</div>
      ${r?`<button class="meal-link" data-action="mealOpen:${i}">${photo(r.image,true)}<span><b>${r.title}</b><small>${r.minutes} мин · ${formatMacros(totals(requirements(r,n,state)))}</small></span></button>
        <div class="spread">${button('pin:'+i,pin?'✓ Закреплено':'Закрепить','pill '+(pin?'on':''))}
        ${pin?'':button('swap:'+i,icon('change')+'Заменить','link')}</div>`:'<p>Нет подходящего блюда. Измените время, доступные продукты или технику.</p>'}</section>`;
    }).join('')}
    ${button('shuffle',icon('dice')+'Новое меню','solid')}
    ${items.length?'<h2>Всего за день</h2><b>'+formatMacros(total)+'</b><p>Сумма по выбранным порциям. Индивидуальные потребности могут отличаться.</p>'+shoppingBlock(items,'menu'):''}
    <footer>Иллюстрации созданы ИИ</footer>`;
}
function cart() {
  return header('Покупки')+(state.purchases.length?state.purchases.map((row,i)=>`<div class="purchase">
    <label class="toggle ${row.done?'strike':''}"><input type="checkbox" data-bought="${i}" ${row.done?'checked':''}>${nameOf(row.key)}</label>
    ${button('quantity:'+i,amountText(row.key,row.amount),'pill')}${button('delete:'+i,'×','circle','Удалить '+nameOf(row.key))}</div>`).join(''):
    '<p>Добавьте недостающие продукты из рецепта или меню на день.</p>')+
    button('addItem','+ Добавить продукт','pale');
}

function render(top=false) {
  cancelDictation();
  document.documentElement.dataset.theme=state.theme;
  document.documentElement.classList.toggle('large',state.large);
  $('#tabs').hidden=screen==='cook';
  const activeTab=screen==='settings'?'settings':tab;
  $('#tabs').innerHTML=Object.entries(tabs).map(([id,title])=>button('tab:'+id,icon(id)+title,activeTab===id?'selected':'')).join('')+
    button('settings',icon('gear')+'Настройки',activeTab==='settings'?'selected':'');
  const views={recipe:recipePage,menu,settings,cart,cook:cooking,surprise:surprisePage};
  app.innerHTML=tabs[screen]?browse():views[screen]();
  if (tabs[screen]) results();
  updateTimers();
  if (top) window.scrollTo(0,0);
}

function adjust(n,delta) {return Math.max(1,Math.min(24,n+Number(delta)));}
function toggle(set,id) {
  const list=state[set];
  if (list.includes(id)) list.splice(list.indexOf(id),1);
  else list.push(id);
}
function mergeShopping(items) {
  for (const {key,amount} of items) {
    const row=state.purchases.find(p=>p.key===key && !p.done);
    if (row) row.amount=round(row.amount+amount);
    else state.purchases.push({key,amount:round(amount),done:false});
  }
}
function openRecipe(id,index=-1) {
  menuIndex=index;
  current=id;
  count=index<0?state.portions:state.day[index].n;
  go('recipe');
}
function addStock(id,amount) {
  state.stock[id]=amount;
  filters.mine=true;
  pageSize=12;
}
function isDishSearch(text,parsed) {
  const phrase=normal(text);
  if (/(^| )(есть|имеется|у меня)( |$)/.test(phrase) || dictionary.has(phrase.replaceAll('-',' '))) return false;
  const desire=/(хочу|хочется|покушать|поесть|подбери|рецепт|быстр|лимонад|что приготовить из|шашлы|каш|выпеч|булочк|пирог|кекс|крыл\S* (bbq|ббк|барбекю))/.test(phrase);
  if (desire || parsed.unknown.some(word=>dishTerms.some(([,term])=>term===word))) return true;
  if (!Object.keys(parsed.stock).length && (parsed.unknown.length || parsed.category || parsed.avoid.length || /[a-z]/i.test(phrase))) return true;
  if (/[,;]/.test(phrase)) return false;
  return !!(parsed.unknown.length || /\s(с|со|из)\s/.test(phrase) || parsed.category && !phrase.includes('что приготовить'));
}
function applyProducts() {
  const text=$('#raw').value.trim();
  if (!text) return notify('Введите продукты или нажмите на метку');
  pending=parseInput(text);
  if (isDishSearch(text,pending)) {
    raw='';
    pending=null;
    if (tab==='home') {
      screen=tab='catalog';
      filters={...filters,mine:false};
    }
    query=text;
    pageSize=12;
    render();
    return 'dish';
  }
  for (const [id,n] of Object.entries(pending.stock)) addStock(id,n);
  if (pending.category) filters.category=pending.category;
  if (pending.limit) state.limit=pending.limit;
  state.avoid=unique([...state.avoid,...pending.avoid]);
  raw='';
  save();
  render(true);
}

document.addEventListener('submit',event=>{
  event.preventDefault();
  if (event.target.id==='dishSearch') return submitDish();
  if (event.target.id==='products') {
    if (tab==='home') return submitIdeas();
    if (applyProducts()==='dish') return submitDish();
  }
});
document.addEventListener('input',event=>{
  if (event.target.dataset?.foodSearch!==undefined) return filterFoods(event.target);
  if (event.target.id==='raw') raw=event.target.value;
  if (event.target.id==='search') {
    if (session && event.target.value!==query) {
      session.controller.abort();
      session=null;
    }
    query=event.target.value;
    pageSize=12;
    results();
  }
});
document.addEventListener('toggle',event=>{
  const id=event.target.dataset?.steps;
  if (id && byId[id]?.generated) byId[id].expanded=event.target.open;
},true);
document.addEventListener('change',event=>{
  const el=event.target;
  const {field,done,bought}=el.dataset;
  if (el.id==='aiEnabled') return setIdeaMode(el.checked);
  if (el.id==='large') state.large=el.checked;
  else if (el.id==='mine') filters.mine=el.checked;
  else if (done) {state.done[done]=el.checked;save();return;}
  else if (bought!==undefined) state.purchases[bought].done=el.checked;
  else if (field==='food') {
    $('#measure').textContent=el.value?unit(el.value):'';
    $('#qty').value='';
    return;
  } else if (field==='theme') state.theme=el.value;
  else if (field==='scope') {state.allProducts=el.checked;save();return;}
  else if (field==='limit') {
    state.limit=Number(el.value);
    if (screen==='menu') shuffle();
  } else if (field?.startsWith('add-') && el.value) {
    toggle(field.slice(4),el.value);
    if (dialog.open) {save();filterPanel();return;}
  } else if (field && Object.hasOwn(filters,field)) {
    filters[field]=el.value;
    if (dialog.open) return;
  } else return;
  pageSize=12;
  save();
  render();
});

document.addEventListener('click',event=>{
  const target=event.target.closest('button[data-action]');
  if (!target) return;
  const [action,id,extra]=target.dataset.action.split(':');
  switch(action) {
    case 'askDish': return submitDish(true);
    case 'chooseFood': {
      const parent=target.closest('.food-picker');
      const list=parent.querySelector('select');
      const input=parent.querySelector('input');
      input.value='';
      filterFoods(input);
      list.value=id;
      list.dispatchEvent(new Event('change',{bubbles:true}));
      return;
    }
    case 'again': return requestIdeas(true);
    case 'retry': return requestIdeas();
    case 'connect': return applyConnection();
    case 'yaEdit':
    case 'yaCancel':
      $('#yaSettings').outerHTML=yandexSettings(action==='yaEdit');
      return;
    case 'yaSave': return changePersonal();
    case 'yaCheck': return checkYandex(target);
    case 'yaDelete': return changePersonal(true);
    case 'voice': return dictate(target);
    case 'tab': return switchTab(id);
    case 'back': return back();
    case 'open': return openRecipe(id);
    case 'settings': return screen==='settings'?window.scrollTo(0,0):go('settings');
    case 'cart': return go('cart');
    case 'filters': return filterPanel();
    case 'close': return dialog.close();
    case 'apply': dialog.close();pageSize=12;break;
    case 'reset':
      dialog.close();
      filters=blankFilters();
      state.limit=0;
      query='';
      pageSize=12;
      break;
    case 'toggle':
      toggle(id,extra);
      if (dialog.open) {save();filterPanel();return;}
      break;
    case 'heart':
      toggle('saved',id);
      rememberIdea(id);
      persistPhoto(byId[id]);
      save();
      if (screen==='favorites') results();
      else target.outerHTML=heart(id);
      return;
    case 'more': pageSize+=12;return results();
    case 'surprise': return surpriseDish();
    case 'clear':
      state.stock={};
      pending=null;
      filters.category='';
      raw='';
      break;
    case 'remove': delete state.stock[id];break;
    case 'edit': return editStock(id);
    case 'resolve': {
      const entry=pending.unclear.splice(Number(id),1)[0];
      if (entry.negative) state.avoid=unique([...state.avoid,extra]);
      else addStock(extra,quantity(extra,entry.count,entry.measure));
      break;
    }
    case 'put': case 'setQty': {
      const search=dialog.querySelector('[data-food-search]');
      if (search?.value.trim()) {search.focus();return notify('Выберите продукт из результатов поиска');}
      const key=dialog.querySelector('[data-field=food]')?.value || state.purchases[id]?.key;
      const value=$('#qty').value;
      const field=key?$('#qty'):dialog.querySelector('select');
      field.setCustomValidity(!key?'Выберите продукт':$('#qty').validity.badInput || value && !(Number(value)>0) || !value && action==='setQty'?'Укажите количество больше нуля':'');
      if (!field.reportValidity()) {
        field.oninput=()=>field.setCustomValidity('');
        return;
      }
      if (action==='put') {
        if (id) delete state.stock[id];
        addStock(key,value?Number(value):null);
        if (pending) pending.unknown=[];
      } else if (id!==undefined) state.purchases[id].amount=Number(value);
      else mergeShopping([{key,amount:Number(value)}]);
      dialog.close();
      break;
    }
    case 'base': state.portions=adjust(state.portions,id);break;
    case 'portions':
      count=adjust(count,id);
      if (menuIndex>=0) state.day[menuIndex].n=count;
      break;
    case 'buy': {
      const items=id==='menu'?dayItems():currentItems();
      mergeShopping(shopping(items,state).missing);
      save();
      return go('cart');
    }
    case 'delete': state.purchases.splice(+id,1);break;
    case 'quantity': case 'addItem': {
      const row=state.purchases[id];
      return modal(`<h2>${row?nameOf(row.key):'Новая покупка'}</h2>
        ${row?'':foodPicker()}
        <label class="field">Количество <span id="measure">${row?unit(row.key):''}</span>
        <input id="qty" type="number" step="any" min="0" inputmode="decimal" value="${row?.amount??''}"></label>
        ${button(row?'setQty:'+id:'setQty','Сохранить','solid')}${button('close','Отмена','link')}`);
    }
    case 'menu': shuffle();return go('menu');
    case 'mode': state.mine=id==='1';shuffle();break;
    case 'pin': state.day[id].pin=!state.day[id].pin;break;
    case 'mealOpen': return openRecipe(state.day[id].id,+id);
    case 'meal': state.day[id].n=adjust(state.day[id].n,extra);break;
    case 'swap': shuffle(+id);break;
    case 'shuffle': shuffle();break;
    case 'cook': step=0;return go('cook');
    case 'prev': step--;return render(true);
    case 'next': step++;return render(true);
    case 'finish':
      byId[current].steps.forEach((_,i)=>{delete state.done[timerKey(i)];delete state.timers[timerKey(i)];});
      save();
      return back();
    case 'timer': {
      const key=timerKey(id);
      if (state.timers[key]) delete state.timers[key];
      else state.timers[key]=Date.now()+byId[current].steps[id].timer*60000;
      save();
      return updateTimers();
    }
  }
  save();
  render();
});

render();
if (storageFailed) notify('Не удалось прочитать сохранённые данные.');
