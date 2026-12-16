// Show one local recipe immediately. The independent Yandex request may finish later.
let surprise=null;
const previousSurprises=[];
function cancelSurprise() {
  if (!surprise) return;
  surprise.controller.abort();
  if (surprise.idea && !state.saved.includes(surprise.idea.id)) delete byId[surprise.idea.id];
  surprise=null;
}
function chooseSurprise(hits,recent) {
  if (!hits.length) return null;
  const fresh=hits.filter(h=>!recent.includes(h.recipe.id));
  const options=fresh.length?fresh:hits.filter(h=>h.recipe.id!==recent[0]);
  const pool=options.length?options:hits;
  // Hundreds of grain combinations should not crowd out pastries, snacks or soups.
  const groups=new Map();
  for(const hit of pool) {
    const key=hit.recipe.variant?hit.recipe.id.split('-')[0]:hit.recipe.base;
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(hit);
  }
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  return pick(pick([...groups.values()])).recipe;
}
function surprisePage() {
  const {recipe,idea,loading,message}=surprise;
  const show=r=>'<div class="surprise">'+tile(assess(r,state.portions,state),false)+'</div>';
  return header('Рандомное блюдо')+
    (recipe?'<h2>Из каталога</h2>'+show(recipe):'<p>Подходящих блюд в каталоге нет. Попробуйте изменить фильтры.</p>')+
    '<section aria-live="polite">'+(idea?'<h2>От Яндекса</h2>'+show(idea):'')+
    (loading?'<p class="progress">Яндекс придумывает ещё одно блюдо…</p>':'')+
    (message?'<p>'+escapeHTML(message)+'</p>':'')+'</section>'+
    button('surprise',icon('dice')+'Ещё вариант','solid');
}
async function surpriseDish() {
  const repeat=screen==='surprise';
  const catalog=tab==='catalog';
  let wish=repeat?surprise.wish:catalog?query.trim():'';
  if (!repeat && (!catalog || filters.mine) && $('#raw')?.value?.trim()) {
    const text=$('#raw').value.trim(), parsed=parseInput(text);
    if (!catalog && isDishSearch(text,parsed)) wish=text;
    else {
      applyProducts();
      if (screen!==tab||pending?.unclear.length||pending?.unknown.length) return;
      if (catalog) wish=query.trim();
    }
  }
  cancelSurprise();
  const mine=!!Object.keys(state.stock).length && (catalog?filters.mine:!wish);
  const hits=selectRecipes(state,{...filters,mine},wish,tab);
  let candidates=hits;
  if (mine && hits.length) {
    const others=hits.filter(h=>h.recipe.id!==state.surprises[0]);
    const pool=others.length?others:hits;
    const least=pool.reduce((n,h)=>Math.min(n,h.missing.length),Infinity);
    const close=pool.filter(h=>h.missing.length<= (least===1?2:least));
    const best=close.reduce((n,h)=>Math.max(n,h.used.length),0);
    const preferred=close.filter(h=>h.used.length===best);
    candidates=preferred.some(h=>!state.surprises.includes(h.recipe.id))?preferred:close;
  }
  const recipe=chooseSurprise(candidates,state.surprises);
  if (recipe) {
    state.surprises=unique([recipe.id,...state.surprises]).slice(0,20);
    save();
  }
  const controller=new AbortController();
  const task=surprise={recipe,wish,controller,loading:state.aiEnabled,message:'',idea:null};
  if (repeat) render(true);
  else go('surprise');
  if (!state.aiEnabled) return;
  const q=JSON.parse(JSON.stringify(ideaRequest(state,filters)));
  if (!mine && recipe) {
    // An empty search is a request for inspiration, not a change to the user's pantry.
    q.stock=Object.fromEntries(recipe.items.filter(i=>!i.optional).map(i=>[i.key,null]));
    q.all=false;
  }
  const parsed=parseInput(wish);
  if (wish || !mine) {
    q.category=filters.category || parsed.category || (mine?'':recipe?.tags[0] || '');
    q.avoid=unique([...q.avoid,...parsed.avoid]);
    if(parsed.limit) q.limit=Math.min(q.limit||Infinity,parsed.limit);
  }
  const timer=setTimeout(()=>controller.abort(),150000);
  try {
    if (!recipe && (!mine || wish)) return;
    if (!validRequest(q)) throw Error('Уточните продукты для Яндекса.');
    await keyReady;
    if (surprise!==task || controller.signal.aborted) return;
    const data=await fetchIdeas(q,previousSurprises,controller.signal);
    if (surprise!==task || controller.signal.aborted) return;
    for (const d of data.ideas.slice(0,3)) {
      const id='ai-'+crypto.randomUUID();
      const idea=checkedIdea(d,q,id);
      if (!idea || duplicatesCatalog(idea) || previousSurprises.some(p=>normal(p.title)===idea.search)) continue;
      if (catalog && wish && !wishes(idea,parsed) && !idea.search.includes(normal(wish))) continue;
      const hit=assess(idea,state.portions,state);
      if (filters.max!=='' && hit.missing.length>Number(filters.max)) continue;
      idea.record={d,q};
      task.idea=byId[id]=idea;
      previousSurprises.unshift({title:idea.title,kind:idea.kind,method:idea.method});
      previousSurprises.splice(12);
      break;
    }
    if (!task.idea) task.message='Яндекс не предложил нового подходящего блюда.';
  } catch(e) {
    if (!state.aiEnabled || surprise!==task || !task.loading) return;
    const noKey=!personalFolder && !state.useIdeaServer && !state.ideaServer;
    task.message=errorsAI[e.message] || (controller.signal.aborted?errorsAI.timeout:
      navigator.onLine===false?'Нет сети. Каталог работает офлайн.':
      noKey?errorsAI.key:'Яндекс недоступен. Можно выбрать блюдо из каталога.');
  } finally {
    clearTimeout(timer);
    task.loading=false;
    if (surprise===task && screen==='surprise') render();
  }
}
