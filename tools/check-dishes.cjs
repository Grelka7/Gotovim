// Simulate Yandex responses on both app transports. No personal key or paid calls.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {createService}=require('../server/ideas.cjs');
const {openOffline,storage}=require('./check.cjs');
const lamb='шашлык из баранины';
const rabbit='кроличьи лапки с чесноком и лимонным соком';
const pudding='манго с тапиокой';
const step=(text,...uses)=>({text,uses,timer:0});
const ingredient=(key,amount,unit='г')=>({key,amount,unit});
const sample={title:'Шашлык из баранины с луком',description:'Сочное мясо с ароматом углей и лука.',method:'Мангал',gear:['Мангал'],
  prep:45,cook:20,weight:400,category:'m',level:'Просто',kind:'другое',extras:[],
  ingredients:[ingredient('Баранина',500),ingredient('Лук',100),ingredient('Соль',4)],
  steps:[step('Нарежьте баранину кусками по три сантиметра и сложите в миску.','Баранина'),
    step('Помните нарезанный лук с солью и смешайте с мясом. Оставьте в холодильнике на полчаса.','Лук','Соль','Баранина'),
    step('Нанижите мясо на шампуры и готовьте на мангале, поворачивая до 74 °C внутри.','Баранина')]};
const dishes={
  [lamb]:sample,
  [rabbit]:{...sample,title:'Кроличьи лапки с чесноком и лимонным соком',method:'Духовка',gear:['Духовка'],cook:50,
    description:'Нежная крольчатина с лёгкой кислинкой.',ingredients:[ingredient('Кроличьи ножки',480),ingredient('Чеснок',8),ingredient('Лимонный сок',20,'мл')],
    steps:[step('Выложите кроличьи ножки в форму для запекания.','Кроличьи ножки'),
      step('Измельчите чеснок и смешайте с лимонным соком. Полейте мясо.','Чеснок','Лимонный сок'),
      step('Накройте форму и запекайте при 180 °C около 50 минут, проверьте термометром 71 °C в центре.','Кроличьи ножки')]},
  [pudding]:{...sample,title:'Манго с тапиокой',description:'Простой десерт с фруктами и нежной тапиокой.',method:'Варка',gear:['Плита'],
    category:'x',kind:'десерт',weight:450,ingredients:[ingredient('Манго',250),ingredient('Тапиока',50),ingredient('Вода',400,'мл')],
    steps:[step('Вскипятите воду в небольшой кастрюле.','Вода'),
      step('Всыпьте тапиоку и готовьте до прозрачности шариков, помешивая.','Тапиока'),
      step('Мякоть манго нарежьте кубиками, смешайте с готовой тапиокой и разложите по чашкам.','Манго','Тапиока')]}
};
async function run(){
  const origin='http://127.0.0.1:4173',network=global.fetch;
  const preview=createService(undefined,{personal:true});
  await new Promise(resolve=>preview.listen(0,'127.0.0.1',resolve));
  const drafts=[],audits=[];
  function answer(body){
    const input=JSON.parse(JSON.parse(body).messages[1].content);
    const dish=input.dish||input.context.dish;
    (input.candidates?audits:drafts).push(dish);
    const result=input.candidates?{approved:[0]}:
      {ideas:dishes[dish]?[dishes[dish]]:[],reason:dishes[dish]?'':'Уточните пищевое сырьё.',buy:[]};
    return {choices:[{finish_reason:'stop',message:{content:JSON.stringify(result)}}]};
  }
  global.fetch=async (_,options)=>Response.json(answer(options.body));
  const bridge={messageHandlers:{yandex:{async postMessage(m){
    if(m.action==='status')return 'b1g9hkpi5e7iteo7efr4';
    return {status:200,content:JSON.stringify(answer(m.body))};
  }}}};
  try{
    for (const native of [false,true]) {
      storage.clear();
      const browser=openOffline(native?bridge:undefined);
      Object.assign(browser,{AbortController,setTimeout,clearTimeout,crypto,navigator:{onLine:true},location:{origin},
        fetch:(_,opts)=>network('http://127.0.0.1:'+preview.address().port+'/ideas',{...opts,headers:{...opts.headers,Origin:origin}})});
      const js=code=>vm.runInContext(code,browser);
      const html=()=>browser.document.querySelector('#results').innerHTML;
      const submit=async text=>{
        js("switchTab('home')");
        browser.document.querySelector('#raw').value=text;
        await js('submitIdeas()');
      };
      if(!native)js("previewKey='test-value-'+crypto.randomUUID();personalFolder=defaultFolder");
      const before=drafts.length;
      await submit('хочу лимонад');
      assert.equal(drafts.length,before);
      js("addStock('tomato',200)");
      for (const dish of [lamb,rabbit]) {
        await submit(dish);
        assert.equal(js('screen'),'catalog');
        assert.equal(js('query'),dish);
        assert.equal(drafts.at(-1),dish,html().slice(0,400));
        assert.equal(js('session.rows.length'),1,html().slice(0,400));
        assert.equal(audits.at(-1),dish);
        assert.deepEqual({...js('state.stock')},{tomato:200});
        assert(html().includes(dishes[dish].title));
        assert.match(html(),/Докупить/);
        assert.match(html(),/ккал/);
        assert.doesNotMatch(html(),/блюд не найдено/);
        assert(!js("checkedIdea(session.rows[0].record.d,{...currentRequest(),avoid:['meat']},'blocked')"));
        assert(!js("checkedIdea(session.rows[0].record.d,{...currentRequest(),max:'0'},'blocked')"));
      }
      const n=drafts.length;
      browser.document.listeners.input({target:{id:'search',value:pudding}});
      assert.equal(drafts.length,n);
      assert.match(html(),/Составить рецепт с Яндексом/);
      await browser.document.listeners.submit({target:{id:'dishSearch'},preventDefault(){}});
      assert.equal(js('session.rows.length'),1,html().slice(0,400));
      assert.equal(js('session.rows[0].items[1].key'),'extra:г:Тапиока');
      js("current=session.rows[0].id;count=4;toggle('saved',current);rememberIdea(current);mergeShopping(shopping(currentItems(),state).missing);save()");
      assert.match(js('recipePage()'),/БЖУ не рассчитаны/);
      assert.match(js('cart()'),/Тапиока/);
      const offline=openOffline();
      assert.match(vm.runInContext("current=state.saved[0];recipePage()",offline),/Манго с тапиокой/);
      assert.match(vm.runInContext('cart()',offline),/Тапиока/);
      await submit('уши собаки и печень голубя');
      assert.match(html(),/Уточните пищевое сырьё/);
      const end=drafts.length;
      js('state.aiEnabled=false');
      await submit(lamb);
      assert.equal(drafts.length,end);
      assert.match(html(),/Включите ИИ/);
      js('state.aiEnabled=true;navigator.onLine=false');
      await submit(rabbit);
      assert.match(html(),/Нет сети/);
      assert.equal(drafts.length,end);
    }
    console.log('Dish search passed on preview HTTP and simulated iPhone bridge, including unknown ingredients, cart, restrictions, persistence and offline.');
  }finally{global.fetch=network;preview.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
