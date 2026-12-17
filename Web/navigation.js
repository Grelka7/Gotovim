// The WKWebView has a single document. Keep the actual page nodes for the
// return trip, including unsubmitted form values, decoded images and details.
const edgeBack=(()=>{
  let gesture=null;
  const enabled=()=>historyStack.length && !tabs[screen] && screen!=='settings' && !dialog.open;
  const strips='.strip,.chips,.search,.pantry-input,[data-no-swipe]';
  const excluded=strips+',input,textarea,select,[contenteditable=true],[role=slider],audio,video,canvas';
  function version(name) {
    // Update a saved page if a nested action changed its underlying data.
    if (name==='menu') return JSON.stringify(state.day);
    if (name==='surprise') return JSON.stringify([surprise?.loading,surprise?.idea?.id,surprise?.message]);
    if (tabs[name]) return JSON.stringify([state.limit,state.avoid,state.usual,state.gear,state.aiEnabled,
      name==='favorites' && state.saved,session?.loading,session?.rows.length,session?.message]);
    return '';
  }
  function capture() {
    const entry={name:screen,offset:Math.max(0,scrollY),pageSize,version:version(screen)};
    if (!document.createElement) return entry;
    entry.content=document.createElement('main');
    entry.left=Array.from(app.querySelectorAll(strips),el=>[el,el.scrollLeft]);
    entry.nav=$('#tabs').cloneNode(true);
    entry.nav.removeAttribute('id');
    entry.content.append(...app.childNodes);
    return entry;
  }
  function align(entry,rebuilt=false) {
    const updated=rebuilt && app.querySelectorAll(strips);
    entry.left.forEach(([el,x],i)=>{
      const target=rebuilt?updated[i]:el;
      if (target) target.scrollLeft=x;
    });
  }
  function restore(entry) {
    screen=entry.name;
    pageSize=entry.pageSize;
    if (!entry.content) render();
    else {
      cancelDictation();
      app.replaceChildren(...entry.content.childNodes);
      renderChrome();
      const changed=entry.version!==version(screen);
      if (changed) {
        // A request can finish or favorites can change while a recipe is
        // open. Preserve drafts that haven't been submitted to search.
        const drafts=Array.from(app.querySelectorAll('#raw,#search'),el=>[el.id,el.value]);
        render();
        for (const [id,value] of drafts) {
          const input=app.querySelector('#'+id);
          if (input) input.value=value;
        }
      }
      align(entry,changed);
      updateTimers();
    }
    window.scrollTo(0,entry.offset);
  }
  function refresh(entry) {
    const page=entry.content;
    for (const el of page.querySelectorAll('[data-done]')) el.checked=!!state.done[el.dataset.done];
    for (const el of page.querySelectorAll('[data-action^="heart:"]')) {
      const id=el.dataset.action.slice(6);
      if (byId[id] && el.classList.contains('active')!==state.saved.includes(id)) el.outerHTML=heart(id);
    }
    const cart=page.querySelector('[data-action="cart"]');
    if (cart) {
      const n=state.purchases.filter(p=>!p.done).length;
      cart.innerHTML=icon('cart')+(n?'<i>'+n+'</i>':'');
    }
  }
  function mount(g) {
    const entry=g.entry;
    refresh(entry);
    const layer=g.layer=document.createElement('div');
    layer.className='back-layer';
    layer.inert=true;
    layer.setAttribute('aria-hidden','true');
    const viewport=document.createElement('div');
    viewport.className='back-viewport';
    viewport.append(entry.content);
    layer.append(viewport);
    if (screen==='cook') layer.append(entry.nav);
    document.body.append(layer);
    viewport.scrollTop=entry.offset;
    align(entry);
    document.body.classList.add('back-drag');
    app.setPointerCapture?.(g.id);
  }
  function draw(g,distance) {
    const p=Math.max(0,Math.min(1,distance/g.width));
    g.progress=p;
    app.style.transform='translate3d('+p*g.width+'px,0,0)';
    app.style.opacity=String(1-.035*p);
    g.layer.style.transform='translate3d('+(-.22*(1-p)*g.width)+'px,0,0)';
    g.layer.style.setProperty('--shade',String(.14*(1-p)));
  }
  function cleanup(g) {
    if (gesture!==g) return;
    gesture=null;
    clearTimeout(g.timer);
    if (!g.layer) return;
    if (g.end) app.removeEventListener('transitionend',g.end);
    if (app.hasPointerCapture?.(g.id)) app.releasePointerCapture(g.id);
    document.body.classList.remove('back-drag','back-settle');
    document.body.style.removeProperty('--back-time');
    app.style.removeProperty('transform');
    app.style.removeProperty('opacity');
    g.layer.remove();
  }
  function stop() {
    if (gesture) cleanup(gesture);
  }
  function settle(g,commit,speed=0) {
    if (!g.layer) return stop();
    g.settling=true;
    const distance=Math.abs(Number(commit)-g.progress);
    const finish=()=>{
      if (gesture!==g) return;
      cleanup(g);
      if (commit && historyStack.at(-1)===g.entry) back(true);
    };
    if (distance<.002 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return finish();
    const ms=Math.round(Math.max(100,Math.min(300,100+distance*240-Math.abs(speed)*45)));
    document.body.style.setProperty('--back-time',ms+'ms');
    // Commit the finger's last frame before enabling the release animation.
    void app.offsetWidth;
    document.body.classList.add('back-settle');
    g.end=e=>{if (e.target===app && e.propertyName==='transform') finish();};
    app.addEventListener('transitionend',g.end);
    g.timer=setTimeout(finish,ms+90);
    draw(g,Number(commit));
  }
  function start(e) {
    if (gesture) {
      if (!gesture.settling && e.pointerId!==gesture.id) stop();
      return;
    }
    if (!enabled() || !e.isPrimary || e.button!==0 || e.clientX>26 || e.clientX<0 ||
        !app.contains(e.target) || e.target.closest(excluded) || scrollY<0 ||
        window.visualViewport?.scale>1) return;
    for (let el=e.target;el && el!==app;el=el.parentElement) {
      if (el.scrollWidth>el.clientWidth+1 && /scroll|auto/.test(getComputedStyle(el).overflowX)) return;
    }
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,width:window.innerWidth,entry:historyStack.at(-1),
      samples:[[e.timeStamp,0]],peak:0,progress:0};
  }
  function move(e) {
    const g=gesture;
    if (!g || g.id!==e.pointerId || g.settling) return;
    const dx=e.clientX-g.x,dy=Math.abs(e.clientY-g.y);
    if (!g.layer) {
      if (Math.max(Math.abs(dx),dy)<4) return;
      if (dx<dy*1.25 || dx<=0 || !enabled()) return stop();
      mount(g);
    }
    if (e.cancelable) e.preventDefault();
    g.peak=Math.max(g.peak,dx);
    g.samples.push([e.timeStamp,dx]);
    while (g.samples.length>2 && e.timeStamp-g.samples[0][0]>95) g.samples.shift();
    draw(g,dx);
  }
  function end(e) {
    const g=gesture;
    if (!g || g.id!==e.pointerId || g.settling) return;
    // On touch, transferring implicit capture from a child to #app also
    // fires lostpointercapture on that child. Our drag is still active.
    if (e.type==='lostpointercapture' && e.target!==app) return;
    if (!g.layer) return stop();
    if (e.type!=='pointerup') return settle(g,false);
    const dx=e.clientX-g.x;
    while (g.samples.length>1 && e.timeStamp-g.samples[0][0]>95) g.samples.shift();
    const [time,startX]=g.samples[0];
    const elapsed=e.timeStamp-time;
    const speed=elapsed>125?0:(dx-startX)/Math.max(12,elapsed);
    const reversed=g.peak-dx>12 || speed<-.25;
    const enough=dx>=g.width*.38 || dx>=18 && speed>.55;
    settle(g,!reversed && enough,speed);
  }
  document.addEventListener('pointerdown',start,{passive:true});
  document.addEventListener('pointermove',move,{passive:false});
  for (const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,end);
  window.addEventListener('click',e=>{
    if (gesture?.layer) {e.preventDefault();e.stopImmediatePropagation();}
  },true);
  window.addEventListener('resize',stop);
  window.addEventListener('pagehide',stop);
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop();});
  return {capture,restore,refresh,stop};
})();
