// Import individually generated and visually reviewed photos. No network or API credentials.
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const os=require('node:os');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const web=path.join(root,'Web');
const manifest=path.join(__dirname,'single-prompts.json');
const record=JSON.parse(fs.readFileSync(manifest,'utf8'));
const context=vm.createContext({});
for(const file of ['foods','recipes','collection','engine']){
  vm.runInContext(fs.readFileSync(path.join(web,file+'.js'),'utf8'),context);
}
const {recipes,nameOf}=vm.runInContext('({recipes,nameOf})',context);
const byId=new Map(recipes.map(r=>[r.id,r]));
const target=(dir,id)=>path.join(web,dir,id+'.webp');
const remaining=()=>recipes.filter(r=>!Object.hasOwn(record.subjects,r.id));
function status(){
  const todo=remaining();
  console.log({total:recipes.length,completed:recipes.length-todo.length,remaining:todo.length});
}
function detail(r){
  const foods=r.items.filter(i=>!i.optional && !['salt','water','oil'].includes(i.key)).map(i=>nameOf(i.key));
  return 'Subject: '+r.title+'. '+r.description+' Method: '+r.method+'. Only these food ingredients: '+foods.join(', ')+'. Show the exact finished dish, no sides or extra toppings. '+(r.tags.includes('t')?'Serve in a single clear glass.':'');
}
function sharpLibrary(){
  const bundled=path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','sharp');
  return require(fs.existsSync(bundled)?bundled:'sharp');
}
const hash=data=>createHash('sha256').update(data).digest('hex');
function writeFile(file,data){
  const tmp=file+'.partial';
  fs.writeFileSync(tmp,data);
  fs.renameSync(tmp,file);
}
async function install(batch){
  const sharp=sharpLibrary();
  if (!Array.isArray(batch) || !batch.length) throw Error('Expected array of {id,file,subject?}');
  const ids=new Set();
  for(const {id,file,subject} of batch){
    if (!byId.has(id)|| !/^[a-z0-9-]+$/.test(id) || ids.has(id)||Object.hasOwn(record.subjects,id)) throw Error('Unknown or already installed '+id);
    if(!/\.png$/i.test(file) || !fs.statSync(file).isFile()) throw Error('Missing PNG for '+id);
    if(subject!==undefined && (typeof subject!=='string'||!subject.trim())) throw Error('Invalid subject '+id);
    ids.add(id);
  }
  const known=new Set(Object.keys(record.subjects).map(id=>hash(fs.readFileSync(target('covers',id)))));
  const prepared=[];
  for(const {id,file,subject} of batch){
    const src=sharp(file);
    const info=await src.metadata();
    if(info.format!=='png'||info.width!==info.height||info.width<1024) throw Error('Expected a standalone square photo of 1024px or larger for '+id);
    const cover=await src.clone().webp({quality:92,effort:4}).toBuffer();
    if(known.has(hash(cover))) throw Error('Repeated cover '+id);
    known.add(hash(cover));
    const thumbnail=await src.resize(416,416,{fit:'inside'}).webp({quality:85}).toBuffer();
    prepared.push({id,cover,thumbnail,subject:subject??detail(byId.get(id))});
  }
  // Reject a concurrent run that already updated the queue.
  if(JSON.stringify(record)!==JSON.stringify(JSON.parse(fs.readFileSync(manifest,'utf8')))) throw Error('The photo queue changed, please re-check status.');
  for(const {id,cover,thumbnail,subject} of prepared){
    writeFile(target('covers',id),cover);
    writeFile(target('thumbs',id),thumbnail);
    record.subjects[id]=subject;
  }
  writeFile(path.join(web,'photos.js'),'// One full-size local image per recipe. Only large images need a separate thumbnail.\nconst largeCovers=new Set('+JSON.stringify(Object.keys(record.subjects),null,2)+');\n');
  writeFile(manifest,JSON.stringify(record,null,2)+'\n');
  status();
}
async function main(){
  const [action='status',arg]=process.argv.slice(2);
  if(action==='status') return status();
  if(action==='next') {
    const rows=remaining().slice(0,Number(arg||8)).map(r=>({id:r.id,subject:detail(r)}));
    return console.log(JSON.stringify({reference:record.reference,style:record.style,rows},null,2));
  }
  if(action==='import') return install(JSON.parse(fs.readFileSync(arg||0,'utf8').replace(/^\uFEFF/,'')));
  if(action==='verify'){
    const sharp=sharpLibrary();
    for(const dir of ['covers','thumbs','stages']){
      const names=fs.readdirSync(path.join(web,dir)).filter(file=>file.endsWith('.webp'));
      let min=Infinity,max=0;
      for(const file of names){
        const image=sharp(path.join(web,dir,file),{failOn:'warning'});
        const {width,height}=await image.metadata();
        if(width!==height) throw Error(file);
        await image.raw().toBuffer();
        min=Math.min(min,width);
        max=Math.max(max,width);
      }
      console.log(dir,names.length,min,max);
    }
    return status();
  }
  throw Error('Use status, next [count], import [file], or verify.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
