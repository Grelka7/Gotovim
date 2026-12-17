// A personal API key never enters localStorage, favorites or a custom server request.
const defaultFolder='b1g9hkpi5e7iteo7efr4';
const nativeYandex=globalThis.window?.webkit?.messageHandlers?.yandex;
let previewKey='', personalFolder='', credentialVersion=0;
async function restoreKeyStatus() {
  if (!nativeYandex || personalFolder) return;
  const version=credentialVersion;
  try {
    // Keychain may be locked at launch. Only the folder ID crosses the bridge.
    const folder=await nativeYandex.postMessage({action:'status'});
    if (!folder || version!==credentialVersion || personalFolder) return;
    personalFolder=folder;
    if (screen==='settings' && !state.useIdeaServer && !$('#yaKey')?.value && $('#yaSettings')) {
      $('#yaSettings').outerHTML=yandexSettings();
    }
  } catch { /* Retry after unlock or before the next selection. */ }
}
const keyReady=restoreKeyStatus();
if (nativeYandex) document.addEventListener('visibilitychange',()=>{
  if (document.visibilityState==='visible') void restoreKeyStatus();
});
const errorsAI={
  offline:'Нет доступа к интернету. Проверьте Wi-Fi или мобильные данные. Каталог работает офлайн.',
  key:'Добавьте ключ Яндекс AI Studio в настройках.',
  auth:'Яндекс отклонил ключ. Проверьте секретную часть ключа и срок его действия.',
  access:'Нет доступа к модели. Проверьте ID каталога, роль ai.languageModels.user и область действия ключа.',
  model:'Модель не найдена. Проверьте доступность модели в выбранном каталоге Яндекса.',
  checkRejected:'Яндекс отклонил запрос проверки подключения. Проверьте настройки AI Studio.',
  draftRejected:'Яндекс отклонил запрос на составление рецептов (400/422). Попробуйте сократить список продуктов. Каталог доступен ниже.',
  reviewRejected:'Яндекс отклонил запрос на проверку рецептов (400/422). Непроверенные идеи скрыты. Каталог доступен ниже.',
  billing:'Проверьте платёжный аккаунт в Яндекс AI Studio.',
  quota:'Достигнут лимит запросов Яндекса. Повторите позже.',
  incomplete:'Яндекс вернул неполный ответ. Попробуйте ещё раз.',
  timeout:'Яндекс не успел ответить. Попробуйте ещё раз.',
  blocked:'Windows запретила серверу предпросмотра доступ к сети. Запустите preview.cmd из папки проекта.',
  network:'Не удалось соединиться с Яндексом. Проверьте подключение к интернету и повторите подбор.',
  dns:'Не удалось найти адрес Яндекса. Проверьте подключение и настройки DNS.',
  tls:'Не удалось установить защищённое соединение с Яндексом. Проверьте дату и время на компьютере.',
  format:'Яндекс вернул рецепты в неполном формате. Повторите подбор.',
  validation:'Сервер отклонил рецепты без уточнения причины. Перезапустите сервер для обновления проверки.',
  review:'При повторной проверке Яндекс отклонил все варианты. Попробуйте ещё раз.',
  upstream:'Сервис Яндекса вернул ошибку. Повторите запрос позже.',
  size:'Запрос слишком длинный. Уменьшите список продуктов.',
  preview:'Предпросмотр не отвечает. Запустите preview.cmd и повторите запрос.',
  provider:'Яндекс AI Studio недоступен. Каталог работает.'
};
async function personalIdeas(request,signal) {
  signal.throwIfAborted();
  if (!state.aiEnabled) throw Error('disabled');
  const scope=aiUsage.scope();
  if (nativeYandex) {
    const uri='gpt://'+personalFolder+'/yandexgpt-5.1';
    const ask=(instructions,input,format)=>recipeGenerator.complete(uri,instructions,input,format,signal,async body=>{
      const result=await nativeYandex.postMessage({action:'generate',body});
      if (result.status===0 && Object.hasOwn(errorsAI,result.error)) throw Error(result.error);
      return {status:result.status,data:result.status===200?JSON.parse(result.content):null};
    },entry=>aiUsage.record(scope,[entry]));
    return request.check?recipeGenerator.checkConnection(ask,signal):recipeGenerator.generate(request,ask,signal);
  }
  if (!previewKey || location.origin!=='http://127.0.0.1:4173') throw Error('key');
  const response=await fetch('http://127.0.0.1:4173/ideas',{
    method:'POST',signal,cache:'no-store',redirect:'error',credentials:'omit',
    headers:{'Content-Type':'application/json','X-Personal-Key':previewKey,'X-Folder-Id':personalFolder},
    body:JSON.stringify(request)
  }).catch(()=>{throw Error(signal.aborted?'timeout':'preview');});
  if (response.status===429) throw Error('Слишком много запросов. Попробуйте через минуту.');
  const data=await response.json().catch(()=>{throw Error('preview');});
  aiUsage.record(scope,data.usage);
  if (!response.ok) throw Error(Object.hasOwn(errorsAI,data.error)?data.error:'provider');
  return data;
}
let accessCode='', session=null;
function ideaModeText() {
  return state.aiEnabled?'Каталог и идеи Яндекса. Если блюда нет в каталоге, при отправке поиска Яндекс получит текст запроса. До трёх платных запросов на подбор.':
    'Только рецепты из каталога. Продукты не отправляются в Яндекс.';
}
function setIdeaMode(enabled) {
  state.aiEnabled=enabled;
  if (!enabled) {
    session?.controller.abort();
    session=null;
    // Keep the local dish intact when returning from settings to the random dish.
    if (surprise) {
      surprise.controller.abort();
      Object.assign(surprise,{idea:null,loading:false,message:''});
    }
  }
  save();
  $('#aiSettings').hidden=!enabled;
  $('#aiMode').textContent=ideaModeText();
}
function connectIdeas() {
  const local=location.origin==='http://127.0.0.1:4173';
  const base=state.ideaServer || (local?'http://127.0.0.1:4174':'');
  if (!base) throw Error('key');
  return base;
}
function restoreIdeas() {
  for (const [id,entry] of Object.entries(state.created)) {
    try {
      if (!/^ai-[a-z0-9-]+$/.test(id) || !validRequest(entry.q)) continue;
      const r=checkedIdea(entry.d,entry.q,id);
      if (r) {
        byId[id]=r;
        restorePhoto(r);
      }
    } catch { /* Corrupt entry cannot interrupt the offline catalog. */ }
  }
}
function rememberIdea(id) {
  if (!byId[id]?.generated) return;
  if (!state.saved.includes(id)) delete state.created[id];
  else if (session?.data[id]) state.created[id]=session.data[id];
  else if (byId[id].record) state.created[id]=byId[id].record;
}
function currentRequest() {
  return tab==='catalog' || tab==='air'?dishRequest(state,filters,query,tab==='air'):ideaRequest(state,filters);
}
function sameQuery() {
  return session && session.key===JSON.stringify(currentRequest());
}
function ideaResults(hits) {
  if (!state.aiEnabled || !sameQuery()) return '';
  const {loading,message,rows,buy}=session;
  const dish=tab!=='home';
  let html='<section class="ideas" aria-live="polite"><h2>'+(dish?'Рецепт от Яндекса':'ИИ предлагает из ваших продуктов')+'</h2>';
  if (dish) html+='<small>По запросу «'+escapeHTML(query)+'»</small>';
  else if (pending?.unknown.length) html+='<small>Не учтено · '+escapeHTML(pending.unknown.join(', '))+'</small>';
  for (const r of rows) {
    const hit=assess(r,state.portions,state);
    const summary='<b>'+escapeHTML(r.title)+'</b><span>'+escapeHTML(r.description)+'</span>'+
      (r.written?'<small>Порций — '+r.servings+'</small>':'<small>'+r.method+' · '+r.minutes+' мин'+(hit.macros?' · '+formatMacros(hit.macros.map(n=>n/state.portions)):'')+'</small><small class="green">'+status(hit)+'</small>')+
      '<strong>Открыть рецепт · '+r.steps.length+' '+(r.steps.length<5?'шага':'шагов')+'</strong>';
    html+='<article>'+button('open:'+r.id,summary,'idea-link')+heart(r.id)+
      '<div class="idea-details"><details data-steps="'+r.id+'" '+(r.expanded?'open':'')+'><summary>Как приготовить</summary><ol>'+
      r.steps.map(step=>'<li>'+escapeHTML(step.text)+'</li>').join('')+'</ol></details></div></article>';
  }
  if (loading) html+='<p class="progress">'+(dish?'Яндекс составляет рецепт…':'Составляем рецепты и проверяем состав…')+'</p>';
  const ready=!dish && !rows.length && !loading && hits.some(h=>!h.missing.length &&
    (!state.allProducts || h.used.length===Object.keys(state.stock).length));
  if (message) html+='<p>'+escapeHTML(ready && session.noIdeas && buy.length?'Яндекс пока не предложил новых вариантов.':message)+'</p>';
  if (ready) html+='<p>Ниже есть рецепты из ваших продуктов без покупок.</p>';
  else if (!rows.length && !loading && buy.length) html+='<p>Можно докупить · '+buy.map(nameOf).join(', ')+'</p>';
  if (rows.length && !loading) html+=button('again','Предложить ещё','pale');
  else if (message && !loading) html+=button('retry','Повторить подбор','link');
  return html+'</section>'+(dish && !hits.length?'':'<h2>Подходящие рецепты из каталога</h2>');
}
async function fetchIdeas(q,previous,signal) {
  if (navigator.onLine===false) throw Error('Нет сети. Каталог работает офлайн.');
  await keyReady;
  if (!state.useIdeaServer && !personalFolder) await restoreKeyStatus();
  signal.throwIfAborted();
  if (!state.aiEnabled) throw Error('disabled');
  const personal=!!personalFolder && !state.useIdeaServer;
  if (!personal && state.personalYandex && !state.useIdeaServer) throw Error('key');
  const base=personal?'':connectIdeas();
  const scope=aiUsage.scope();
  async function send(route,body) {
    signal.throwIfAborted();
    const headers=accessCode?{Authorization:'Bearer '+accessCode}:{};
    if (body) headers['Content-Type']='application/json';
    const response=await fetch(base+route,{method:body?'POST':'GET',signal:signal,
      headers,body:body?JSON.stringify(body):undefined,cache:'no-store',redirect:'error'});
    const data=await response.json();
    if (route==='/ideas') aiUsage.record(scope,data.usage);
    if (response.status===401) throw Error('Проверьте код доступа к серверу в настройках.');
    if (response.status===429) throw Error('Слишком много запросов. Попробуйте через минуту.');
    if (Object.hasOwn(errorsAI,data.error)) throw Error(data.error);
    if (!response.ok) throw Error('Сервис генерации недоступен. Каталог работает.');
    return data;
  }
  let data;
  if (personal) data=await personalIdeas({q,previous},signal);
  else {
    if (!(await send('/health')).ready) throw Error('Сервер ИИ пока не готов.');
    data=await send('/ideas',{q,previous});
  }
  return data;
}
async function requestIdeas(more=false) {
  const dish=screen==='catalog' || screen==='air';
  if (dish?!query.trim():screen!=='home' || !Object.keys(state.stock).length) return;
  if (!state.aiEnabled) {
    results();
    if (!pending?.unclear.length && !pending?.unknown.length) $('#results').scrollIntoView?.({block:'start'});
    return;
  }
  const q=JSON.parse(JSON.stringify(currentRequest()));
  if (sameQuery() && session.loading) return $('#results').scrollIntoView?.();
  if (!sameQuery()) {
    session?.controller.abort();
    session={key:JSON.stringify(q),rows:[],data:{}};
  }
  const task=session;
  const controller=new AbortController();
  Object.assign(task,{controller,loading:true,message:'',buy:[],noIdeas:false});
  results();
  if (!more && !pending?.unclear.length) $('#results').scrollIntoView?.({block:'start'});
  const timeout=setTimeout(()=>controller.abort(),150000);
  try {
    if (dish && !validRequest(q)) throw Error('Введите название блюда до 500 символов. При учёте запасов выберите до 32 продуктов.');
    if (!dish && (pending?.unclear.length || !validRequest(q))) throw Error('Уточните продукты по меткам. Для ИИ выберите до 32 конкретных продуктов.');
    if (pending?.unknown.length && q.all) throw Error('Не все продукты распознаны. Уточните их в строке ввода или добавьте по меткам.');
    if (q.all && Object.keys(q.stock).some(k=>excluded(k,q.avoid))) throw Error('Один из продуктов исключён. Измените набор или разрешите использовать часть.');
    if (!dish && !usableKeys(q).some(k=>Object.hasOwn(q.stock,k) && !spices.includes(k))) {
      const base=['potato','cucumber','apple','rice'].find(k=>!excluded(k,q.avoid) && !available(k,q));
      throw Error('Для блюда нужна основа.'+(base?' Попробуйте добавить продукт «'+nameOf(base)+'».':''));
    }
    const previous=task.rows.slice(-60).map(({title,kind,method})=>({title,kind,method}));
    const data=await fetchIdeas(q,previous,controller.signal);
    if (session!==task || !sameQuery()) return;
    let added=0;
    for (const d of data.ideas.slice(0,3)) {
      const id='ai-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+added);
      const r=checkedIdea(d,q,id);
      if (!r || repeatedIdea(r,task.rows,q.dish) || duplicatesCatalog(r)) continue;
      task.data[id]={d,q};
      r.record=task.data[id];
      byId[id]=r;
      task.rows.push(r);
      added++;
    }
    if (!added) {
      task.noIdeas=true;
      task.message=data.reason || (data.ideas.length || more?'Новых вариантов пока нет.':dish?'Уточните название блюда, состав или способ приготовления.':'Нет подходящих новых рецептов. Попробуйте изменить набор или время.');
      task.buy=data.buy.filter(k=>Object.hasOwn(foods,k) && !excluded(k,q.avoid) && !available(k,q));
    }
  } catch(e) {
    task.message=dish && e.message==='review'?'Яндекс не подтвердил соответствие или безопасность рецепта. Уточните пищевые продукты и способ приготовления.':
      Object.hasOwn(errorsAI,e.message)?errorsAI[e.message]:
      controller.signal.aborted?errorsAI.timeout:
      e.name==='Error'?e.message:'Проверьте интернет или добавьте ключ в «Настройки → Яндекс AI Studio». Каталог работает.';
  } finally {
    clearTimeout(timeout);
    task.loading=false;
    if (session===task && screen===tab && sameQuery()) results();
  }
}
function submitDish(force=false) {
  if (!['catalog','air'].includes(screen) || !query.trim()) return;
  const count=results();
  if (!state.aiEnabled || !force && (count && !fantasyTopic(query) || sameQuery() && session.rows.length)) {
    $('#results').scrollIntoView?.({block:'start'});
    return;
  }
  return requestIdeas();
}
function submitIdeas() {
  if ($('#raw').value.trim()) {
    if (applyProducts()==='dish') return submitDish();
  }
  else if (!Object.keys(state.stock).length) return notify('Введите продукты или пожелание');
  return requestIdeas();
}
function ideaSettings() {
  return yandexSettings()+'<details><summary>Свой сервер ИИ</summary><p>При подборе сервер передаёт в Яндекс AI Studio список продуктов, настройки и названия прошлых идей. Модель создаёт рецепты и отдельно проверяет их. Ключ Яндекса вводится только на сервере.</p>'+
    '<label class="field">Адрес сервера<input id="apiUrl" type="url" placeholder="https://…" value="'+escapeHTML(state.ideaServer||'')+'"></label>'+
    '<label class="field">Код доступа на сеанс<input id="apiCode" type="password" autocomplete="off" placeholder="Код вашего сервера"></label>'+
    button('connect','Применить','pale')+'</details>';
}
function applyConnection() {
  const url=$('#apiUrl').value.trim().replace(/\/+$/,'');
  const code=$('#apiCode').value.trim();
  if (url && !/^https:\/\/[a-z0-9.-]+(:\d+)?(\/[a-z0-9_-]+)*$/i.test(url)) return notify('Нужен адрес HTTPS без параметров');
  if (/^(AQVN|YCAJ|sk-|Api-Key )/i.test(code)) {
    $('#apiCode').value='';
    return notify('Ключ Яндекса вводится только на сервере');
  }
  state.useIdeaServer=Boolean(url||code);
  accessCode=code;
  state.ideaServer=url;
  session?.controller.abort();
  session=null;
  save();
  $('#apiCode').value='';
  notify('Настройки подключения применены');
}


function yandexSettings(edit=false) {
  const folder=personalFolder || state.yandexFolder || defaultFolder;
  const active=personalFolder && !state.useIdeaServer;
  const info='<p>YandexGPT Pro 5.1 получит текст запроса о блюде, выбранные продукты, ограничения и названия прошлых идей. По тарифу Яндекса оплачиваются генерация, при необходимости одно исправление и проверка.</p>';
  // Keep the password field out of the saved view. An autofill event must
  // neither block the check nor silently replace the saved credentials.
  if (active && !edit) {
    return `<details id="yaSettings" open><summary>Яндекс AI Studio · ${nativeYandex?'ключ сохранён':'ключ сохранён на сеанс'}</summary>
      <p>Каталог · ${escapeHTML(personalFolder)}</p>
      ${button('yaCheck','Проверить подключение','pale')}
      <small>Один короткий запрос по тарифу Яндекса. Продукты не отправляются.</small>
      <p id="yaStatus" role="status"></p>
      <div class="spread">${button('yaEdit','Изменить ключ или каталог','link')}${button('yaDelete','Удалить ключ','link')}</div>
      ${info}</details>`;
  }
  return `<details id="yaSettings" open><summary>Яндекс AI Studio</summary>
    ${info}
    <label class="field">Идентификатор каталога
      <input id="yaFolder" value="${escapeHTML(folder)}" autocapitalize="off" autocomplete="off" spellcheck="false"></label>
    <small>Это ID каталога из ссылки AI Studio. Идентификатор самого ключа не нужен.</small>
    <label class="field">Секретный API-ключ
      <input type="password" id="yaKey" autocomplete="new-password" autocapitalize="off" spellcheck="false" placeholder="Вставьте секретную часть ключа"></label>
    <small>${nativeYandex?'Ключ хранится в связке ключей этого iPhone. Запросы идут прямо в Яндекс.':'В предпросмотре ключ действует до перезагрузки страницы. Запросы идут через локальный сервер этого компьютера.'}</small>
    ${edit?'<small>Для замены каталога введите ключ ещё раз.</small>':''}
    <p id="yaEditStatus" role="status"></p>
    ${button('yaSave',nativeYandex?'Сохранить ключ':'Сохранить на сеанс','solid')}
    ${edit?button('yaCancel','Отмена','link'):personalFolder?button('yaDelete','Удалить ключ','link'):''}
  </details>`;
}
async function checkYandex(button) {
  const status=$('#yaStatus');
  if (!status || button.disabled) return;
  if (!personalFolder || state.useIdeaServer || (!nativeYandex && !previewKey)) {
    status.textContent=errorsAI.key;
    return;
  }
  if (navigator.onLine===false) {
    status.textContent='Нет сети. Проверьте подключение к интернету.';
    return;
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),35000);
  button.disabled=true;
  status.textContent='Проверяем доступ к YandexGPT…';
  try {
    const result=await personalIdeas({check:true},controller.signal);
    if (result.ready!==true) throw Error('incomplete');
    status.textContent='YandexGPT ответил. Ключ и каталог подходят. Можно подбирать блюда.';
  } catch(e) {
    status.textContent=controller.signal.aborted?errorsAI.timeout:
      ['validation','incomplete'].includes(e.message)?'Яндекс ответил, но формат ответа не подошёл.':
      Object.hasOwn(errorsAI,e.message)?errorsAI[e.message]:errorsAI.provider;
  } finally {
    clearTimeout(timer);
    button.disabled=false;
  }
}
async function changePersonal(remove=false) {
  const input=$('#yaKey');
  const key=remove?'':input.value.trim().replace(/^Api-Key\s+/i,'');
  const folder=remove?'':$('#yaFolder').value.trim();
  const error=message=>{
    const status=$('#yaEditStatus');
    if (status) status.textContent=message;
    else notify(message);
  };
  if (!remove && !/^[a-z0-9]{20}$/.test(folder)) return error('Проверьте ID каталога из ссылки Яндекса');
  if (!remove && !/^[!-~]{24,512}$/.test(key)) return error('Нужна секретная часть API-ключа без пробелов');
  await keyReady;
  if (nativeYandex) {
    const ok=await nativeYandex.postMessage(remove?{action:'delete'}:{action:'save',folder,key}).catch(()=>false);
    if (!ok) return error('Не удалось изменить ключ в связке ключей iPhone');
  } else {
    if (location.origin!=='http://127.0.0.1:4173') return error('Откройте приложение через preview.cmd');
    previewKey=remove?'':key;
  }
  if (input) input.value='';
  credentialVersion++;
  personalFolder=folder;
  state.personalYandex=!remove;
  state.useIdeaServer=false;
  state.yandexFolder=remove?'':folder;
  if (!remove) {
    state.ideaServer='';
    accessCode='';
  }
  session?.controller.abort();
  session=null;
  save();
  render();
  if (!remove && $('#yaSettings')) $('#yaSettings').open=true;
  notify(remove?'Ключ удалён':'Ключ сохранён. Можно проверить подключение.');
}
