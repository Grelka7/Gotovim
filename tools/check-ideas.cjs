// Fixtures exercise the HTTP and UI contracts only. Never packaged in the app.
delete process.env.YANDEX_FOLDER_ID;
delete process.env.YANDEX_MODEL;
const {createService}=require('../server/ideas.cjs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {openOffline,storage}=require('./check.cjs');
const base={
  title:'Томатные рожки с яйцом на пару',kind:'паста',category:'l',method:'Варка',gear:['Плита'],
  level:'Просто',description:'Небольшие рожки в густом соусе из спелых томатов.',
  prep:6,cook:20,weight:570,extras:['cheese'],
  ingredients:[{key:'pasta',amount:150},{key:'egg',amount:2},{key:'tomato',amount:240},{key:'water',amount:900}],
  steps:[
    {text:'Вскипятите воду в кастрюле. Отварите макароны за 9 минут и откиньте на дуршлаг.',timer:9,uses:['water','pasta']},
    {text:'Нарежьте помидоры мелким кубиком и прогрейте на сковороде 5 минут под крышкой.',timer:5,uses:['tomato']},
    {text:'Смешайте с макаронами и влейте взбитые яйца. Томите 6 минут до плотной текстуры и 71 °C в центре.',timer:6,uses:['pasta','egg']}
  ]
};
const soup={...base,title:'Томатный суп с яичными нитями',kind:'суп',weight:1230,category:'s',
  steps:[
    {text:'Нарежьте помидоры кусочками по сантиметру. В глубокой кастрюле залейте водой и варите 5 минут.',timer:5,uses:['water','tomato']},
    {text:'Опустите макароны в горячий отвар и варите при слабом кипении 10 минут.',timer:10,uses:['pasta']},
    {text:'Влейте взбитые яйца тонкой струёй, мешая вилкой. Проварите 3 минуты до плотных нитей и минимум 71 °C.',timer:3,uses:['egg']}
  ]};
const third={...base,title:'Запечённые гнёзда в томатах',kind:'запеканка',method:'Духовка',gear:['Плита','Духовка'],cook:30,
  steps:[base.steps[0],base.steps[1],{text:'Выложите в форму макароны и томаты, залейте яйцами. Запекайте 16 минут при 180 °C до 74 °C внутри.',timer:16,uses:['tomato','pasta','egg']}]};
async function checkExpandedPantry(){
  storage.clear();
  const browser=openOffline();
  const js=s=>vm.runInContext(s,browser);
  browser.document.querySelector('#raw').value='Есть авокадо, абрикос и 250 мл кефира';
  js('applyProducts()');
  assert.equal(js('screen'),'home');
  assert.match(browser.document.querySelector('#app').innerHTML,/Кефир 250 мл/);
  const q=js('ideaRequest(state,filters)');
  assert.deepEqual({...q.stock},{avocado:null,apricot:null,kefir:250});
  assert(js('validRequest')(q));
  assert.deepEqual({...vm.runInContext('state.stock',openOffline())},{...q.stock});
  const dish={...base,title:'Кефирный крем с авокадо и абрикосами',kind:'десерт',category:'x',method:'Без нагрева',
    gear:[],prep:10,cook:0,weight:400,extras:[],description:'Нежный фруктовый крем с кусочками абрикоса.',
    ingredients:[{key:'avocado',amount:130},{key:'apricot',amount:80},{key:'kefir',amount:200}],
    steps:[
      {text:'Разрежьте авокадо пополам, выньте косточку и разомните мякоть вилкой в миске.',uses:['avocado'],timer:0},
      {text:'Добавляйте кефир понемногу и размешивайте вилкой до однородности.',uses:['kefir','avocado'],timer:0},
      {text:'Промойте абрикосы, удалите косточки, нарежьте мякоть кубиками и выложите поверх крема.',uses:['apricot'],timer:0}
    ]};
  const data=await js('recipeGenerator.generate')({q,previous:[]},async (_,input)=>{
    if(input.candidates) return {approved:[0]};
    assert.deepEqual(Array.from(input.available.slice(0,3),row=>[...row]),
      [['avocado','Авокадо','г'],['apricot','Абрикосы','г'],['kefir','Кефир','мл']]);
    assert(input.suggestionsOnly.length<50);
    return {ideas:[dish],buy:[],reason:''};
  },new AbortController().signal);
  assert.equal(data.ideas.length,1,data.reason);
  assert(!js('checkedIdea')(dish,{...q,avoid:['dairy']},'blocked'));
  const fantasy={title:'Шуточный рецепт · не для приготовления: яйцо слона с клювом петуха',
    description:'Это выдумка, её нельзя готовить, пробовать или есть в реальности.',kind:'другое',category:'x',
    level:'Просто',method:'Без нагрева',gear:[],prep:0,cook:0,weight:0,ingredients:[],extras:[],steps:[
      {text:'Вообразите, как яйцо слона телепортируется из созвездия в облаке искр.',uses:[],timer:0},
      {text:'В сказочном тумане клюв петуха становится дирижёром хора лунных звёзд.',uses:[],timer:0},
      {text:'Под волшебной радугой фантазия превращается в улыбку и улетает на Марс.',uses:[],timer:0}
    ]};
  const fantasyQ={...q,dish:'яйцо слона с клювом петуха',stock:{},usual:[],all:false,max:''};
  let fantasyCalls=0;
  const silly=await js('recipeGenerator.generate')({q:fantasyQ,previous:[]},async (_,input,format)=>{
    assert.equal(input.fantasy,true);
    assert.equal(input.dish,fantasyQ.dish);
    assert.deepEqual(Object.keys(format.properties),['title','description','steps']);
    fantasyCalls++;
    return fantasyCalls===1?{title:'',description:'',steps:[]}:{
      title:'Лунное яйцо с пернатым дирижёром',
      description:'Это выдумка, её нельзя готовить, пробовать или есть в реальности.',
      steps:[
        'Вообразите, как яйцо слона телепортируется из созвездия в облаке искр.',
        'В сказочном тумане клюв петуха становится дирижёром хора лунных звёзд.',
        'Под волшебной радугой фантазия превращается в улыбку и улетает на Марс.'
      ]
    };
  },new AbortController().signal);
  assert.equal(silly.ideas.length,1,silly.reason);
  assert.equal(fantasyCalls,2);
  const accepted=js('checkedIdea')(silly.ideas[0],fantasyQ,'ai-fantasy');
  assert(accepted?.fictional);
  assert.equal(js('assess')(accepted,2,js('state')).macros,null);
  browser.aiFantasy=accepted;
  js("byId['ai-fantasy']=aiFantasy");
  const sillyPage=js("current='ai-fantasy';recipePage()");
  assert.match(sillyPage,/не для приготовления/);
  assert.doesNotMatch(sillyPage,/Начать готовить/);
  storage.clear();
}
async function run(){
  await checkExpandedPantry();
  const {connectionError}=require('../server/yandex.cjs');
  for (const [code,error] of Object.entries({EACCES:'blocked',EPERM:'blocked',ENOTFOUND:'dns',CERT_HAS_EXPIRED:'tls',UND_ERR_CONNECT_TIMEOUT:'timeout',ECONNRESET:'network'})) {
    assert.equal(connectionError({cause:{code}}),error);
  }
  assert.equal(connectionError({cause:{errors:[{code:'EACCES'}]}}),'blocked');
  delete process.env.KITCHEN_TOKEN;
  delete process.env.YANDEX_API_KEY;
  storage.clear();
  let requests=0,reviews=0,fail=0;
  const server=createService();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const network=global.fetch;
  try{
    const origin='http://127.0.0.1:'+server.address().port;
    const secret='local-test-value';
    global.fetch=async (url,options)=>{
      if (url.startsWith(origin+'/')) return network(url,options);
      assert.equal(url,'https://ai.api.cloud.yandex.net/v1/chat/completions');
      assert.equal(options.headers.Authorization,'Api-Key '+secret);
      assert.equal(options.headers['OpenAI-Project'],'b1g9hkpi5e7iteo7efr4');
      assert.equal(options.headers['x-data-logging-enabled'],'false');
      assert.equal(options.redirect,'error');
      assert(!options.body.includes(secret));
      const body=JSON.parse(options.body);
      assert.equal(body.model,'gpt://b1g9hkpi5e7iteo7efr4/yandexgpt-5.1');
      assert.deepEqual(body.response_format,{type:'json_object'});
      assert.deepEqual(body.messages.map(m=>m.role),['system','user']);
      if(fail>0) return new Response('private Yandex error',{status:fail});
      const input=JSON.parse(body.messages[1].content);
      let output;
      if(input.candidates) {
        reviews++;
        output={approved:input.candidates.map((_,i)=>i)};
      } else {
        assert.deepEqual(input.available.map(a=>a[0]),['pasta','tomato','egg','salt','water','black','paprika','cinnamon']);
        assert(body.max_tokens<=3072);
        assert(body.messages[0].content.includes('"ingredients"'));
        requests++;
        if (requests===2) assert.equal(input.previous.length,2);
        output={ideas:requests===1?[base,soup]:[base,third],buy:[],reason:''};
      }
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(output)}}]});
    };
    assert.deepEqual(await (await fetch(origin+'/health')).json(),{error:'key'});
    process.env.YANDEX_API_KEY=secret;
    assert.equal((await fetch(origin+'/health',{headers:{Origin:'https://example.org'}})).status,403);
    assert.equal((await fetch(origin+'/ideas',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,400);
    const browser=openOffline();
    const js=s=>vm.runInContext(s,browser);
    const html=()=>browser.document.querySelector('#results').innerHTML;
    const complete=js('recipeGenerator.complete');
    for (const [status,input,reason,count] of [[400,{},'draftRejected',2],[422,{candidates:[base]},'reviewRejected',2],
      [400,{check:true},'checkRejected',1],[401,{},'auth',1],[403,{},'access',1],[404,{},'model',1],
      [429,{},'quota',1],[200,{},'incomplete',1]]) {
      let attempts=0;
      await assert.rejects(complete('model','test',input,{},new AbortController().signal,async ()=>{
        attempts++;
        return {status};
      }),{message:reason});
      assert.equal(attempts,count);
    }
    Object.assign(browser,{AbortController,setTimeout,clearTimeout,crypto,location:{origin:'http://127.0.0.1:4173'},
      fetch:(url,opts)=>fetch(url.replace('http://127.0.0.1:4174',origin),opts),navigator:{onLine:true}});
    browser.document.querySelector('#raw').value='У меня есть макароны, помидоры и яйца';
    const work=js("state.allProducts=true;state.avoid=['dairy'];submitIdeas()");
    assert.match(html(),/проверяем состав/);
    await work;
    assert.equal(js('session.rows.length'),2,js('session.message'));
    assert.equal(js('session.rows[0].extras.length'),0);
    const first=html().indexOf('ИИ предлагает из ваших продуктов'),middle=html().indexOf(base.title),last=html().indexOf('Подходящие рецепты из каталога');
    assert(first>=0 && first<middle && middle<last && last<html().indexOf('Пенне с помидорами'));
    assert(!js('session.rows.some(r=>assess(r,2,state).missing.length)'));
    assert.match(html(),/Предложить ещё/);
    await js('requestIdeas(true)');
    assert.equal(js('session.rows.length'),3);
    const q=js('ideaRequest(state,filters)');
    const checked=js('checkedIdea');
    assert(checked(base,q,'ok'));
    assert(!checked(base,{...q,gear:[]},'gear'));
    assert(!checked(base,{...q,avoid:['egg']},'diet'));
    assert(!checked(base,{...q,limit:10},'time'));
    assert(!checked(base,{...q,stock:{...q.stock,egg:1}},'qty'));
    assert(!checked(base,{...q,stock:{...q.stock,rice:null}},'all'));
    assert(checked(base,{...q,all:false,stock:{...q.stock,rice:null}},'partial'));
    for (const hidden of ['Влейте масло.','Добавьте сыр.','Введите молоко.','Смажьте сковороду.','Всыпьте муку.','Добавьте мясо.']) {
      const bad=structuredClone(base);
      bad.steps[1].text+=' '+hidden;
      assert(!checked(bad,q,'hidden'),hidden);
    }
    const unsafe=structuredClone(base);
    unsafe.steps[2].text=unsafe.steps[2].text.replace('71','41');
    assert(!checked(unsafe,q,'unsafe'));
    unsafe.steps[2].text=unsafe.steps[2].text.replace('41','171');
    assert(!checked(unsafe,q,'oven temperature is not internal temperature'));
    const skipped=structuredClone(base);
    skipped.steps[1].text='Поставьте сковороду на средний огонь на пять минут.';
    assert(!checked(skipped,q,'listed but omitted'));
    js("openRecipe(session.rows[0].id);toggle('saved',current);rememberIdea(current);save()");
    assert.match(browser.document.querySelector('#app').innerHTML,/Рецепт создан ИИ/);
    assert.equal(js("currentItems()[0].amount"),150);
    js('count=4');
    assert.equal(js("currentItems()[0].amount"),300);
    const restart=openOffline();
    vm.runInContext("switchTab('favorites');openRecipe(state.saved[0])",restart);
    assert(restart.document.querySelector('#app').innerHTML.includes(base.title));
    js("back();state.portions=3;navigator.onLine=false");
    await js('requestIdeas()');
    assert.match(html(),/Нет сети/);
    assert.match(html(),/Пенне с помидорами/);
    assert.equal(requests,2);
    assert.equal(reviews,2);
    js('navigator.onLine=true');
    for (const [status,expected] of [[401,/отклонил ключ/],[403,/Нет доступа/],[429,/лимит запросов Яндекса/]]) {
      fail=status;
      await js('requestIdeas()');
      assert.match(html(),expected);
      assert.match(html(),/Пенне с помидорами/);
      assert(!html().includes(secret) && !html().includes('private Yandex error'));
    }
    await testPersonal(network);
    storage.clear();
    let locked=true;
    const resumed=openOffline({messageHandlers:{yandex:{async postMessage({action}){
      assert.equal(action,'status');
      return locked?'':'b1g9hkpi5e7iteo7efr4';
    }}}});
    await vm.runInContext('keyReady',resumed);
    assert.equal(vm.runInContext('personalFolder',resumed),'');
    locked=false;
    resumed.document.visibilityState='visible';
    resumed.document.listeners.visibilitychange();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(vm.runInContext('personalFolder',resumed),'b1g9hkpi5e7iteo7efr4');
    await testTomatoEggs(network);
    console.log('Yandex API contract, direct mode, key lifecycle, auth errors, ordering, constraints, quantities, repeats, offline favorites and fallback passed.');
  }finally{
    global.fetch=network;
    delete process.env.YANDEX_API_KEY;
    server.close();
  }
}
async function testPersonal(network) {
  const preview=createService(undefined,{personal:true});
  await new Promise(resolve=>preview.listen(0,'127.0.0.1',resolve));
  const local='http://127.0.0.1:4173';
  const folder='b1g9hkpi5e7iteo7efr4';
  const secret='test-value-'+crypto.randomUUID();
  let saved='',calls=0,rejections=0,mode='';
  function rejectStructured(body) {
    const data=JSON.parse(body);
    if(data.response_format?.type!=='json_object') return 0;
    const review=!!JSON.parse(data.messages[1].content).candidates;
    if ((mode==='draft'&&!review)||(mode==='review'&&review)) {
      rejections++;
      return review?422:400;
    }
    return 0;
  }
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P4//8/AwAI/AL+KDv9ZAAAAABJRU5ErkJggg==';
  const completion=(body)=>{
    assert(!body.includes(secret));
    const data=JSON.parse(body);
    assert.equal(data.model,'gpt://'+folder+'/yandexgpt-5.1');
    const input=JSON.parse(data.messages[1].content);
    const name=input.check?'connection':input.candidates?'review':'draft';
    if (name==='connection') {
      assert.equal(data.response_format.json_schema.name,'connection');
      assert.equal(data.max_tokens,32);
      assert.deepEqual(JSON.parse(data.messages[1].content),{check:true});
      assert(!body.includes('pasta'));
    } else if(mode===name) {
      assert(!('response_format' in data));
      assert(data.max_tokens<=2048);
    } else assert.deepEqual(data.response_format,{type:'json_object'});
    const result=name==='connection'?{status:'ok'}:name==='review'?{approved:[0,1]}:{ideas:[base,{...base,ingredients:[{key:'oil',amount:3}]},soup],reason:'',buy:[]};
    calls++;
    const json=JSON.stringify(result);
    return {choices:[{finish_reason:'stop',message:{content:mode===name?'```json\n'+json+'\n```':json}}]};
  };
  const bridge={messageHandlers:{yandex:{async postMessage(message){
    if(message.action==='status') return saved?folder:'';
    if(message.action==='save') {saved=message.key;return true;}
    if(message.action==='delete') {saved='';return true;}
    assert.equal(saved,secret);
    assert.equal(message.action,'generate');
    const status=rejectStructured(message.body);
    if(status) return {status,content:''};
    return {status:200,content:JSON.stringify(completion(message.body))};
  }}}};
  global.fetch=async (url,options)=>{
    assert.equal(options.headers.Authorization,'Api-Key '+secret);
    assert.equal(url,'https://ai.api.cloud.yandex.net/v1/chat/completions');
    const status=rejectStructured(options.body);
    if(status) return new Response('untrusted upstream error',{status});
    return Response.json(completion(options.body));
  };
  try {
    for (const native of [false,true]) {
      storage.clear();
      const browser=openOffline(native?bridge:undefined);
      const js=code=>vm.runInContext(code,browser);
      Object.assign(browser,{AbortController,setTimeout,clearTimeout,crypto,navigator:{onLine:true},
        location:{origin:native?'null':local},fetch:(url,opts)=>{
          assert(!native);
          assert.equal(url,local+'/ideas');
          return network('http://127.0.0.1:'+preview.address().port+'/ideas',{...opts,headers:{...opts.headers,Origin:local}});
        }});
      js("notify=()=>{};state.ideaServer='https://example.org';go('settings')");
      const field=k=>browser.document.querySelector(k);
      assert(field('#app').innerHTML.includes(folder));
      assert.match(js('yandexSettings()'),/id="yaKey"/);
      assert.doesNotMatch(js('yandexSettings()'),/data-action="yaCheck"/);
      field('#yaFolder').value=folder;
      for (const key of [secret+'previous','Api-Key '+secret]) {
        field('#yaKey').value=key;
        await js('changePersonal()');
        assert.equal(field('#yaKey').value,'');
        assert(!field('#app').innerHTML.includes(secret));
        assert(![...storage.values()].join().includes(secret));
        assert.doesNotMatch(field('#app').innerHTML,/id="ya(Key|Folder)"|data-action="yaSave"/);
        assert.match(js('yandexSettings(true)'),/data-action="yaCancel"/);
        assert.doesNotMatch(js('yandexSettings(true)'),/data-action="yaCheck"/);
      }
      assert.match(field('#app').innerHTML,/Проверить подключение/);
      // Invalid replacement must leave the saved configuration intact.
      field('#yaFolder').value='other';
      field('#yaKey').value=secret+'replacement';
      await js('changePersonal()');
      assert.match(field('#yaEditStatus').textContent,/ID каталога/);
      assert.equal(js('personalFolder'),folder);
      // Simulate stale form controls restored by a password manager.
      field('#yaKey').value=secret;
      await js('checkYandex({})');
      assert.match(field('#yaStatus').textContent,/YandexGPT ответил/);
      // No editable fields exist on the real saved or delete screens.
      const lookup=browser.document.querySelector;
      browser.document.querySelector=k=>['#yaKey','#yaFolder'].includes(k)?null:lookup(k);
      await js('checkYandex({})');
      assert.match(field('#yaStatus').textContent,/YandexGPT ответил/);
      field('#raw').value='макароны, помидоры, яйца';
      mode='draft';
      const cache=new Map();
      browser.imageStore=async (action,id,value)=>action==='put'?cache.set(id,value):cache[action](id);
      js("back()");
      assert.doesNotMatch(js('pantry()'),/withPicture|С фото первого блюда/);
      await js('submitIdeas()');
      assert.equal(js('session.rows.length'),2,js('session.message'));
      assert.match(field('#results').innerHTML,/Как приготовить/);
      assert(field('#results').innerHTML.includes(base.steps[1].text));
      assert.doesNotMatch(field('#results').innerHTML,/data-action="picture|Создать фото/);
      field('#raw').value='';
      mode='review';
      await js('surpriseDish()');
      mode='';
      const localDish=js('surprise.recipe.id');
      assert(js('assess(surprise.recipe,state.portions,state).missing.length')<=2);
      assert.match(field('#app').innerHTML,/Из каталога/);
      assert.equal(js('surprise.idea?.title'),base.title,js('surprise.message'));
      assert.match(field('#app').innerHTML,/От Яндекса/);
      js("openRecipe(surprise.idea.id);toggle('saved',current);rememberIdea(current);save()");
      assert.doesNotMatch(field('#app').innerHTML,/data-action="picture|Создать фото/);
      // Older favorites may already have local illustrations.
      cache.set(js('current'),png);
      assert(![...storage.values()].join().includes(png));
      await js("byId[current].image='ai';restorePhoto(byId[current])");
      assert.match(field('#app').innerHTML,/data:image\/png;base64/);
      js("back();navigator.onLine=false");
      await js('surpriseDish()');
      assert.notEqual(js('surprise.recipe.id'),localDish);
      assert.equal(js('surprise.idea'),null);
      assert.match(field('#app').innerHTML,/Нет сети/);
      js("back();switchTab('catalog');query='лимонад';render()");
      assert.match(field('#app').innerHTML,/data-action="surprise"/);
      await js('surpriseDish()');
      const drink=js('surprise.recipe.id');
      assert.match(js('surprise.recipe.title'),/лимонад/i);
      await js('surpriseDish()');
      assert.notEqual(js('surprise.recipe.id'),drink);
      assert.match(js('surprise.recipe.title'),/лимонад/i);
      js("back();filters.mine=true;render()");
      await js('surpriseDish()');
      assert.equal(js('surprise.recipe'),null);
      assert.match(field('#app').innerHTML,/Подходящих блюд в каталоге нет/);
      js("back();query='';filters.category='b';render()");
      await js('surpriseDish()');
      assert(js("surprise.recipe.tags.includes('b')"));
      js("back();switchTab('home');navigator.onLine=true");
      const setAI=checked=>browser.document.listeners.change({target:{id:'aiEnabled',checked,dataset:{}}});
      const before=calls;
      js("go('settings')");
      assert.match(field('#app').innerHTML,/ИИ-подбор продуктов<input id="aiEnabled"[^>]+role="switch"[^>]+checked/);
      setAI(false);
      assert.equal(field('#aiSettings').hidden,true);
      assert.equal(js('personalFolder'),folder);
      assert.equal(js('session'),null);
      js('back()');
      field('#raw').value='яйца и помидор';
      await js('submitIdeas()');
      assert.match(field('#results').innerHTML,/Яйца на подушке/);
      assert.doesNotMatch(field('#results').innerHTML,/ИИ предлагает|Повторить подбор|Предложить ещё/);
      js("switchTab('catalog')");
      await js('surpriseDish()');
      assert(js('surprise.recipe && !surprise.loading'));
      assert.doesNotMatch(field('#app').innerHTML,/Яндекс|ключ|Нет сети/);
      await js('surpriseDish()');
      assert.equal(calls,before);
      assert(![...storage.values()].join().includes(secret));
      const restart=openOffline(native?bridge:undefined);
      assert.equal(vm.runInContext('state.aiEnabled',restart),false);
      assert.doesNotMatch(vm.runInContext('settings()',restart),/id="aiEnabled"[^>]*checked/);
      assert(vm.runInContext('state.saved.some(id=>byId[id]?.generated)',restart));
      assert.equal(await vm.runInContext('keyReady.then(()=>personalFolder)',restart),native?folder:'');
      js("go('settings')");
      setAI(true);
      assert.equal(field('#aiSettings').hidden,false);
      assert.equal(js('state.aiEnabled'),true);
      assert.equal(js('personalFolder'),folder);
      await js("changePersonal(true)");
      assert.equal(saved,'');
      assert.equal(js('personalFolder+previewKey'),'');
      assert.doesNotMatch(field('#app').innerHTML,/data-action="yaCheck"/);
      assert.match(field('#app').innerHTML,/id="yaKey"/);
    }
    assert.equal(calls,12);
    assert.equal(rejections,4);
  } finally {preview.close();}
}
async function testTomatoEggs(network) {
  const omelet={title:'Омлет с помидорами',kind:'Омлет',category:'завтрак',level:'просто',
    method:'жарка',gear:['сковорода'],description:'Нежный омлет без молока и с кусочками помидора.',
    prep:'3',cook:8,weight:'206',ingredients:[{key:'яйца',amount:'2'},{key:'помидор',amount:120}],
    steps:[
      {text:'Нарежьте помидор кубиками по сантиметру. На антипригарной сковороде прогрейте их без добавления растительного масла 3 минуты.',timer:3},
      {text:'Взбейте куриные яйца.'},
      {text:'Залейте томаты яйцами. Готовьте на слабом огне под крышкой 5 минут, пока яйца полностью не схватятся.',timer:'5'}
    ]};
  const baked={...omelet,title:'Яичница на кружочках томата',kind:'яичница',category:'b',method:'Запекание',
    gear:['духовка'],description:'Целые яйца на ломтиках сочного помидора.',cook:16,
    steps:[{text:'Нарежьте помидор кружочками толщиной 5 мм и выложите в форму.',uses:['tomato']},
      {text:'Разбейте сверху яйца, сохранив желтки целыми.',uses:['egg']},
      {text:'Запекайте при 180 °C около 16 минут до плотного белка и желтка. Внутри должно быть не менее 71 градуса.',timer:16}]};
  const hidden={...omelet,title:'Яичница с добавкой',kind:'яичница',
    steps:[...omelet.steps.slice(0,2),{...omelet.steps[2],text:'Влейте масло. '+omelet.steps[2].text}]};
  const local='http://127.0.0.1:4173';
  const preview=createService(undefined,{personal:true});
  await new Promise(resolve=>preview.listen(0,'127.0.0.1',resolve));
  let mode='',reviewed,drafts=0;
  function reply(body) {
    const input=JSON.parse(JSON.parse(body).messages[1].content);
    const result=(()=>{
      if(input.candidates) {
        reviewed=input.candidates;
        return {approved:mode==='review'?[]:['0','1']};
      }
      assert.deepEqual(input.stock,{egg:null,tomato:null});
      drafts++;
      assert(!input.available.some(([k])=>k==='oil'));
      assert.deepEqual(input.suggestionsOnly,[]);
      if(mode==='empty') return {ideas:[],reason:'Нужно докупить масло.',buy:['oil']};
      if(mode==='format') return {ideas:[{title:'Омлет'}]};
      if(mode==='repair') {
        if (drafts===1) return {ideas:[hidden]};
        assert.match(JSON.parse(body).messages[0].content,/вне списка рецепта/);
        assert(!body.includes(hidden.title));
        return {ideas:[{...omelet,description:'Омлет без масла и молока.',level:'Простая',weight:'206 г',prep:'3 минуты',
          ingredients:[{key:'яйца',amount:'2 шт.'},{key:'помидор',amount:'120 г'},{key:'black',amount:'0,2 г'}],
          steps:[{text:'Вымойте помидоры под проточной водой. Нарежьте и прогрейте на сковороде 3 минуты.',timer:'3 мин'},
            {text:'Взбейте яйца. Поперчите.'},{text:'Залейте томаты яйцами. Готовьте до плотной текстуры и 71ºС в центре.',timer:5}]}]};
      }
      if(mode==='validation') return {ideas:[hidden,{...omelet,steps:[...omelet.steps.slice(0,2),
        {text:'Готовьте яйца до полной готовности при 41 °C.'}]}]};
      return {ideas:[omelet,baked,hidden]};
    })();
    return {choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]};
  }
  const bridge={messageHandlers:{yandex:{async postMessage(m) {
    if(m.action==='status') return 'b1g9hkpi5e7iteo7efr4';
    return {status:200,content:JSON.stringify(reply(m.body))};
  }}}};
  global.fetch=async (url,options)=>Response.json(reply(options.body));
  try {
    for (const native of [false,true]) {
      storage.clear();
      const browser=openOffline(native?bridge:undefined);
      Object.assign(browser,{AbortController,setTimeout,clearTimeout,crypto,navigator:{onLine:true},
        location:{origin:native?'null':local},fetch:(url,opts)=>network('http://127.0.0.1:'+preview.address().port+'/ideas',
          {...opts,headers:{...opts.headers,Origin:local}})});
      const js=code=>vm.runInContext(code,browser);
      if(!native) js("previewKey='test-value-'+crypto.randomUUID();personalFolder=defaultFolder");
      const html=()=>browser.document.querySelector('#results').innerHTML;
      mode='ok';
      reviewed=null;
      browser.document.querySelector('#raw').value='яйца и помидор';
      await js('submitIdeas()');
      assert.equal(js('session.rows.length'),2,js('session.message'));
      assert.equal(reviewed.length,2);
      assert.match(reviewed[0].steps[2].text,/71 °C/);
      assert(js('session.rows.every(r=>!assess(r,state.portions,state).missing.length && r.generated)'));
      const sections=html().split('Подходящие рецепты из каталога');
      assert(sections[0].includes(omelet.title) && sections[0].includes(baked.title));
      for (const id of ['tomato-eggs','tomato-nests']) {
        assert.equal(js("assess(byId['"+id+"'],2,state).group"),0);
        assert(sections[1].includes(js("byId['"+id+"'].title")));
      }
      for (const bad of ['Без масла, затем добавьте масло.','Взбейте куриные яйца и добавьте куриную грудку.',
        'Омлет без молока. Влейте молоко.','Смажьте сковороду.','Промойте помидоры водой. Влейте воду.',
        'Без масла и молока. Добавьте масло.','Посыпьте сыром.','Добавьте морковь.']) {
        assert(!js('textConsistent')(bad,['egg','tomato'],['Плита']),bad);
      }
      mode='repair';
      drafts=0;
      await js('session=null;requestIdeas()');
      assert.equal(drafts,2);
      assert.equal(js('session.rows.length'),1,js('session.message'));
      assert.equal(reviewed.length,1);
      assert.equal(reviewed[0].ingredients[2].amount,0.2);
      assert.match(html(),/Поперчите/);
      assert.match(html(),/71 °C/);
      assert(!html().includes(hidden.title));
      for (mode of ['format','validation','review','empty']) {
        drafts=0;
        await js('session=null;requestIdeas()');
        const [ai,catalog]=html().split('Подходящие рецепты из каталога');
        assert.equal(js('session.rows.length'),0);
        assert.equal(drafts,['format','validation'].includes(mode)?2:1,mode);
        if (mode==='validation') {
          assert.match(ai,/вне списка рецепта/);
          assert.match(ai,/достаточный нагрев/);
        } else if (mode!=='empty') assert.equal(js('session.message'),js("errorsAI['"+mode+"']"));
        assert.match(ai,/без покупок/);
        assert.doesNotMatch(ai,/докуп|масло/i);
        assert.match(catalog,/Яйца на подушке/);
      }
    }
    console.log('Eggs and tomato: preview and native bridge, two accepted ideas, two offline matches, rejected hidden oil and safe fallback passed.');
  } finally {preview.close();global.fetch=network;}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
