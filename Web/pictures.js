// Large pictures live outside localStorage. Only pinned recipes keep them after restart.
let imageDatabase;
function imageStore(action,id,value) {
  if (!globalThis.indexedDB) return Promise.reject(Error('storage'));
  imageDatabase??=new Promise((resolve,reject)=>{
    const open=indexedDB.open('gotovim-pictures',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('pictures');
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
  });
  return imageDatabase.then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction('pictures',action==='get'?'readonly':'readwrite');
    const table=tx.objectStore('pictures');
    const request=action==='put'?table.put(value,id):table[action](id);
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  }));
}
function photoData(data) {
  if (typeof data!=='string' || data.length>12000000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return '';
  const type=data.startsWith('iVBORw0KGgo')?'png':data.startsWith('/9j/')?'jpeg':data.startsWith('UklGR')?'webp':'';
  return type?'data:image/'+type+';base64,'+data:'';
}
async function restorePhoto(recipe) {
  try {
    const data=await imageStore('get',recipe.id);
    const url=photoData(data);
    if (!url || recipe.image!=='ai') return;
    recipe.image=url;
    if (screen==='recipe' && current===recipe.id || screen==='favorites') render();
  } catch { /* The saved text remains available without IndexedDB. */ }
}
function persistPhoto(recipe) {
  if(!recipe?.generated) return;
  if (!state.saved.includes(recipe.id)) imageStore('delete',recipe.id).catch(()=>{});
  else if (recipe.image.startsWith('data:image/')) {
    imageStore('put',recipe.id,recipe.image.split(',')[1]).catch(()=>notify('Картинка доступна до закрытия приложения'));
  }
}
