// Explicit, billable smoke test. Never part of CI. No user storage is read.
const {generate}=require('../server/ideas.cjs');
const assert=require('node:assert/strict');
if (!process.env.YANDEX_API_KEY) {
  console.error('Укажите YANDEX_API_KEY в окружении сервера или запустите ideas.cmd --test.');
  process.exitCode=1;
} else {
  const q={stock:{pasta:null,tomato:null,egg:null},usual:['salt','water','black','paprika','cinnamon'],
    avoid:['dairy','oil'],gear:['Плита','Духовка'],limit:45,portions:2,all:true,category:'',method:'',level:'',cal:''};
  generate({q,previous:[]}).then(({ideas})=>{
    for(const recipe of ideas) {
      const keys=recipe.ingredients.map(item=>item.key);
      assert(Object.keys(q.stock).every(k=>keys.includes(k)));
      assert(keys.every(k=>Object.hasOwn(q.stock,k)||q.usual.includes(k)));
      console.log(recipe.title, recipe.prep+recipe.cook, 'мин',recipe.ingredients);
      for(const s of recipe.steps) console.log(s.text);
    }
    assert(ideas.length>=2,'Меньше двух разных рецептов прошло проверку');
  }).catch(err=>{console.error(err.message);process.exitCode=1;});
}
