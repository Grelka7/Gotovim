// One-time migration of the existing atlas entries to individual app resources.
// These are the old illustrations, never counted as new generations.
// Requires Node.js + sharp. The app itself has no dependency on sharp.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const sharp=require('sharp');
const web=path.resolve(__dirname,'../Web');
const archive=path.join(__dirname,'catalog-sources');
const source=fs.existsSync(path.join(archive,'photos.js'))?archive:web;
const ctx=vm.createContext({});
for(const script of ['foods','recipes','collection','photos','engine']){
  vm.runInContext(fs.readFileSync(path.join(script==='photos'?source:web,script+'.js'),'utf8'),ctx);
}
const {recipes,photoBook}=vm.runInContext('({recipes,photoBook})',ctx);
const sheets=new Map();
function entry(code,output) {
  const full=code.startsWith('art/');
  const frame=full?photoBook[code.slice(4)]:null;
  if (full && !frame) throw Error(code);
  const sheet=frame?'art/'+frame.sheet:code.slice(0,-1);
  const size=frame?frame.size:sheet==='dishes'?2:3;
  const index=frame?frame.index:Number(code.at(-1))-1;
  if (!sheets.has(sheet)) sheets.set(sheet,new Map());
  sheets.get(sheet).set(output,{size,index,zoom:full?1.06:1.02});
}
for(const recipe of recipes){
  if (recipe.sourceImage!=='single') entry(recipe.sourceImage,'covers/'+recipe.id);
  for(const s of recipe.steps) if (s.photo) entry(s.photo,'stages/'+s.photo);
}
async function unpack(){
  for(const dir of ['covers','stages']) fs.mkdirSync(path.join(web,dir),{recursive:true});
  for (const [sheet,frames] of sheets) {
    const {data,info:raw}=await sharp(path.join(source,sheet+'.png')).raw().toBuffer({resolveWithObject:true});
    for(const [name,{size,index,zoom}] of frames){
      const target=path.join(web,name+'.webp');
      if(fs.existsSync(target))continue;
      // Preserve the same visible area as the original square viewport.
      const stride=raw.width/size;
      const side=Math.floor(stride/zoom);
      const left=Math.round((index%size+.5)*stride-side/2);
      const top=Math.round((Math.floor(index/size)+.5)*stride-side/2);
      await sharp(data,{raw}).extract({left,top,width:side,height:side}).webp({quality:95,effort:3}).toFile(target);
    }
  }
  console.log('Unpacked',sheets.size,'source sheets.');
}
unpack().catch(e=>{console.error(e);process.exitCode=1;});
