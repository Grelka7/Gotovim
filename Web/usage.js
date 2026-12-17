// Usage is scoped to the current folder (or the configured private service).
// No prompts, API keys, IAM tokens or recipe contents go into this ledger.
const aiUsage=(()=>{
  let period=7;
  const types={dish:'По описанию',stock:'Из продуктов',review:'Проверка рецептов',check:'Проверка подключения'};
  const scope=()=>state.useIdeaServer?'server-'+state.ideaServer:personalFolder||state.yandexFolder||defaultFolder;
  const key=s=>'kitchen-usage-v1:'+s;
  const memory=new Map();
  function load(s) {
    if (memory.has(s)) return memory.get(s);
    try {
      const data=JSON.parse(localStorage.getItem(key(s)));
      if (data?.days && typeof data.days==='object') return data;
    } catch {}
    return {days:{},total:0,rate:0.8};
  }
  function persist(s,data) {
    try {localStorage.setItem(key(s),JSON.stringify(data));memory.delete(s);}
    catch {memory.set(s,data);}
  }
  const day=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  function record(s,entries) {
    if (!Array.isArray(entries)||!entries.length) return;
    const data=load(s),today=day(new Date());
    for (const e of entries) {
      if (!e || !Object.hasOwn(types,e.type) || ![e.total,e.incoming,e.outgoing].every(integer) ||
          !e.total || e.total<e.incoming+e.outgoing || e.total>100000000) continue;
      const row=data.days[today]??={incoming:0,outgoing:0,total:0,requests:0};
      row.incoming+=e.incoming;
      row.outgoing+=e.outgoing;
      row.total+=e.total;
      row.requests++;
      row[e.type]=(row[e.type]||0)+e.total;
      data.total+=e.total;
      spend(data,e.total*data.rate/1000,today);
    }
    persist(s,data);
    if (screen==='usage' && s===scope() && !dialog.open) render();
  }
  function spend(data,amount,today) {
    const b=data.budget;
    if (!b) return;
    const grant=b.expiry && b.expiry<today?0:b.grant;
    const credit=Math.min(grant,amount);
    b.grant-=credit;
    b.cash-=amount-credit;
  }
  const number=n=>n.toLocaleString('ru-RU');
  const money=n=>n.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
  const date=d=>new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
  function budgetCard(data) {
    const b=data.budget;
    if (!b) return `<section class="usage-box"><h3>Сколько токенов осталось</h3>
      <p>Укажите баланс и доступный грант в рублях. Приложение оценит, на сколько токенов их хватит.</p>
      ${button('usageBudget','Указать баланс и грант','pale')}</section>`;
    const expired=b.expiry && b.expiry<day(new Date());
    const available=Math.max(0,b.cash)+(expired?0:b.grant);
    const remaining=Math.floor(available*1000/data.rate);
    const percent=Math.min(100,100*available/(b.start||1));
    return `<section class="usage-box">
      <div class="spread"><small>Остаток токенов · оценка</small>${button('usageBudget','Обновить','link')}</div>
      <b class="usage-number">≈ ${number(remaining)}</b>
      <div class="usage-meter"><i style="width:${percent}%"></i></div>
      <div class="spread"><span>Баланс</span><b>${money(b.cash)}</b></div>
      <div class="spread"><span>Грант</span><b>${expired?'Срок истёк':money(b.grant)}</b></div>
      ${b.expiry?'<small>Срок гранта до '+escapeHTML(b.expiry)+'</small>':''}
      <small>${b.api?'Баланс из Billing':'Ручной ввод'} · ${new Date(b.updated).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'})}</small>
      <small>Расходы этого устройства вычитаются сначала из гранта. После пополнения или трат в других приложениях обновите суммы.</small>
    </section>`;
  }
  function days(data) {
    return Array.from({length:period},(_,i)=>{
      const d=new Date();
      d.setDate(d.getDate()+i+1-period);
      const id=day(d);
      return {id,...data.days[id]};
    });
  }
  function graph(rows) {
    const max=Math.max(1,...rows.map(row=>row.total||0));
    const bars=rows.map(({id,total=0,incoming=0,outgoing=0})=>{
      const label=date(id)+' · '+number(total)+' токенов';
      return `<button data-action="usageDay:${id}" aria-label="${label}" title="${label}" ${total?'':'disabled'}>
        <span style="height:${total?Math.max(3,100*total/max):0}%">
          <i style="height:${total?100*outgoing/total:0}%"></i>
          <i style="height:${total?100*incoming/total:0}%"></i>
        </span></button>`;
    }).join('');
    return `<div class="usage-bars" data-no-swipe>${bars}</div><div class="spread"><small>${date(rows[0].id)}</small><small>Сегодня</small></div>`;
  }
  function breakdown(row) {
    const unknown=row.total-row.incoming-row.outgoing;
    return `<div class="usage-pair"><div><small>Входящие</small><b>${number(row.incoming)}</b></div>
      <div><small>Исходящие</small><b>${number(row.outgoing)}</b></div></div>
      ${unknown?'<small>Без разбивки · '+number(unknown)+'</small>':''}
      ${Object.entries(types).filter(([id])=>row[id]).map(([id,title])=>'<div class="line"><span>'+title+'</span><b>'+number(row[id])+'</b></div>').join('')}`;
  }
  function page() {
    const s=scope(),data=load(s),rows=days(data);
    const sum={requests:0,total:0,incoming:0,outgoing:0};
    for (const row of rows) {
      for (const k of [...Object.keys(types),'incoming','outgoing','total','requests']) sum[k]=(sum[k]||0)+(row[k]||0);
    }
    const cost=sum.total*data.rate/1000;
    return header('Расход ИИ')+`
      <small>${state.useIdeaServer?'Свой сервер':'Яндекс AI Studio · '+escapeHTML(s)}</small>
      ${memory.has(s)?'<p>Статистика доступна только до перезагрузки. Хранилище заполнено.</p>':''}
      ${budgetCard(data)}
      <div class="switch">${[7,30].map(n=>button('usagePeriod:'+n,n+' дней',period===n?'on':'')).join('')}</div>
      <section class="usage-box">
        <small>Потрачено токенов</small>
        <div class="spread"><b class="usage-number">${number(sum.total)}</b><b>≈ ${cost>0&&cost<0.01?'менее 0,01 ₽':money(cost)}</b></div>
        <small>Запросов к модели · ${number(sum.requests)}</small>
        ${sum.total?graph(rows)+breakdown(sum):'<p>За этот период данных нет. График появится после первого ответа Яндекса со статистикой.</p>'}
      </section>
      <small>Учитываются ответы на этом устройстве с момента обновления, включая повторные запросы. Прошлые расходы аккаунта не загружаются.</small>
      <p>${state.useIdeaServer?'Расчётный тариф':'YandexGPT Pro 5.1'} · ${money(data.rate)} за 1 000 токенов</p>
      ${button('usageStudio','Открыть Яндекс AI Studio ↗','pale')}`;
  }
  function edit() {
    const data=load(scope()),b=data.budget;
    const field=(id,label,v)=>`<label class="field">${label}<input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${v==null?'':Number(v.toFixed(5))}"></label>`;
    modal(`<h2>Баланс и грант</h2>
      <small>Введите текущие суммы из Яндекса. Учитывайте только грант, доступный для AI Studio.</small>
      ${field('usageCash','Баланс, ₽',b?.cash)}
      <details id="usageBilling"><summary>Получить баланс из Яндекса</summary>
        <small>Нужны ID платёжного аккаунта из Billing и временный IAM-токен с правом просмотра. Токен используется один раз и не сохраняется.</small>
        <div id="usageFields"></div>
      </details>
      ${field('usageGrant','Остаток гранта, ₽',b?.grant)}
      <label class="field">Срок гранта, если есть<input type="date" id="usageExpiry" value="${escapeHTML(b?.expiry||'')}"></label>
      ${field('usageRate','Цена 1 000 токенов, ₽',data.rate)}
      <p role="alert" id="usageError"></p>
      ${button('usageSave','Сохранить','solid')}${button('close','Отмена','link')}`);
    const billing=$('#usageBilling'),fields=$('#usageFields');
    billing.ontoggle=()=>{
      fields.innerHTML=billing.open?`<form autocomplete="off">
        <label class="field">ID платёжного аккаунта<input id="usageAccount" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escapeHTML(b?.account||'')}"></label>
        <label class="field">IAM-токен<input id="usageIAM" type="password" autocomplete="new-password" autocapitalize="off" spellcheck="false"></label>
        ${button('usageSync','Получить баланс','pale')}<p role="status" id="usageSyncMessage"></p>
      </form>`:'';
    };
    dialog.onclose=()=>{fields.replaceChildren();dialog.onclose=null;};
  }
  function saveBudget() {
    const value=id=>Number($(id).value.replace(/\s/g,'').replace(',','.'));
    const cash=value('#usageCash'),grant=value('#usageGrant'),rate=value('#usageRate');
    if ((!$('#usageCash').value.trim() && !$('#usageGrant').value.trim()) ||
        ![cash,grant,rate].every(n=>Number.isFinite(n)&&Math.abs(n)<1e9) || grant<0 || rate<0.00001) {
      $('#usageError').textContent='Проверьте суммы и цену. Цена должна быть больше нуля.';
      return;
    }
    const data=load(scope()),expiry=$('#usageExpiry').value,field=$('#usageCash');
    const api=field.dataset.synced===field.value;
    data.rate=rate;
    data.budget={cash,grant,expiry,api,updated:Date.now(),start:Math.max(0,cash)+grant,
      account:api?field.dataset.account:''};
    persist(scope(),data);
    dialog.close();
    render();
  }
  async function sync(target) {
    const account=$('#usageAccount').value.trim(),field=$('#usageIAM'),message=$('#usageSyncMessage');
    const token=field.value.trim().replace(/^Bearer\s+/i,'');
    field.value='';
    if (!/^[a-z0-9]{1,50}$/.test(account)||account===scope()||!/^[!-~]{20,4096}$/.test(token)||/^AQVN/.test(token)) {
      message.textContent='Проверьте ID платёжного аккаунта и временный IAM-токен. Ключ рецептов здесь не подходит.';
      return;
    }
    message.textContent='Запрашиваем баланс…';
    target.disabled=true;
    try {
      let result;
      if (nativeYandex) result=await nativeYandex.postMessage({action:'balance',account,token});
      else {
        if (location.origin!=='http://127.0.0.1:4173') throw Error();
        const response=await fetch('/billing',{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
          signal:AbortSignal.timeout(18000),headers:{Authorization:'Bearer '+token,'X-Billing-Account':account}});
        result={...response.ok?await response.json():{},status:response.status};
      }
      if (!target.isConnected || !dialog.open) return;
      if (result.status!==200) {
        message.textContent=({401:'IAM-токен не принят или истёк.',403:'Нет прав на просмотр баланса.',404:'Проверьте ID платёжного аккаунта.'})[result.status]||'Не удалось получить баланс. Можно ввести сумму вручную.';
        return;
      }
      if (result.currency!=='RUB') {
        message.textContent='Для этого расчёта нужен рублёвый аккаунт.';
        return;
      }
      if (!/^-?\d+(\.\d+)?$/.test(result.balance)) throw Error();
      const cash=$('#usageCash');
      cash.dataset.account=account;
      cash.dataset.synced=cash.value=String(Number(result.balance));
      message.textContent='Баланс получен. Проверьте остаток гранта и нажмите «Сохранить».';
    } catch {message.textContent='Нет связи с Billing. Введите баланс вручную или повторите позже.';}
    finally {target.disabled=false;}
  }
  function detail(id) {
    const row=load(scope()).days[id];
    if (row) modal('<h2>'+date(id)+'</h2><p>Токенов · '+number(row.total)+'<br>Запросов · '+number(row.requests)+'</p>'+breakdown(row)+button('close','Закрыть','link'));
  }
  function studio() {
    const folder=personalFolder||state.yandexFolder||defaultFolder;
    if (!/^[a-z0-9]{20}$/.test(folder)) return;
    if (nativeYandex) return nativeYandex.postMessage({action:'studio',folder}).catch(()=>notify('Не удалось открыть AI Studio'));
    window.open('https://aistudio.yandex.ru/platform/folders/'+folder,'_blank','noopener,noreferrer');
  }
  return {scope,record,page,edit,detail,sync,saveBudget,studio,setPeriod:n=>{period=n==='30'?30:7;render();}};
})();
