// Node 22+, no packages.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const shared=vm.createContext({});
for (const f of ['foods','recipes','collection','engine','ideas','generation']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../Web/'+f+'.js'),'utf8'),shared);
}
const generator=vm.runInContext('recipeGenerator',shared);
const {normalize}=generator;
const {configured,modelUri,provider}=require('./yandex.cjs');
const ask=provider(generator);
function generate(body,service=ask,signal=AbortSignal.timeout(145000)) {
  return generator.generate(body,service,signal);
}
function createService(service=ask,{personal=false}={}) {
  const recent=[];
  const token=personal ? '' : process.env.KITCHEN_TOKEN;
  if (token && (token.length<24 || /^(AQVN|YCAJ|sk-)/.test(token) || token===process.env.YANDEX_API_KEY?.trim())) throw Error('KITCHEN_TOKEN must be a separate random access code of at least 24 characters');
  const digest=s=>crypto.createHash('sha256').update(s).digest();
  return http.createServer(async(req,res)=>{
    const origin=req.headers.origin;
    const usage=[];
    const send=(code,data)=>res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'})
      .end(JSON.stringify(usage.length?{...data,usage}:data));
    if (!token && !/^127\.0\.0\.1:\d+$/.test(req.headers.host)) return send(403,{});
    if (origin && origin!=='http://127.0.0.1:4173' && !(token && origin==='null')) return send(403,{});
    if (origin) res.setHeader('Access-Control-Allow-Origin',origin);
    res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
    if (req.method==='OPTIONS') return send(204,{});
    if (token && !crypto.timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+token))) return send(401,{});
    let requestProvider=service;
    if (personal) {
      if (origin!=='http://127.0.0.1:4173' || req.method!=='POST' || req.url!=='/ideas') return send(403,{});
      const key=req.headers['x-personal-key'],folder=req.headers['x-folder-id'];
      if (!/^[!-~]{24,512}$/.test(key||'') || !/^[a-z0-9]{20}$/.test(folder||'')) return send(400,{error:'key'});
      requestProvider=provider(generator,{key,folder});
    }
    if (requestProvider===ask && !configured()) return send(503,{error:'key'});
    if (req.method==='GET' && req.url==='/health') return send(200,{ready:true});
    if (req.url!=='/ideas' || req.method!=='POST' || req.headers['content-type']!=='application/json') return send(400,{});
    let body;
    try {
      const buf=[];
      let size=0;
      for await (const chunk of req) {
        size+=chunk.length;
        if(size>24000) return send(413,{});
        buf.push(chunk);
      }
      const request=JSON.parse(Buffer.concat(buf));
      if(personal && Object.keys(request).length===1 && request.check===true) body={check:true};
      else if(personal && Object.keys(request).length===1 && typeof request.picture==='string' && request.picture.length>0 && request.picture.length<=500) body={picture:request.picture};
      else body=normalize(request);
    } catch {return send(400,{});}
    while(recent.length && recent[0]<Date.now()-60000) recent.shift();
    if (recent.length>=6) return send(429,{});
    recent.push(Date.now());
    const controller=new AbortController();
    res.once('close',()=>controller.abort());
    try {
      const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(body.check?30000:145000)]);
      if(body.picture) return send(200,await requestProvider('',body,null,signal));
      const tracked=(...args)=>requestProvider(...args,entry=>usage.push(entry));
      send(200,body.check ? await generator.checkConnection(tracked,signal) : await generate(body,tracked,signal));
    } catch(e) {
      const known=['format','validation','review','key','auth','access','quota','model','billing','incomplete','blocked','network','dns','tls','timeout','upstream','size','draftRejected','reviewRejected','checkRejected'];
      send(502,{error:known.includes(e.message)?e.message:e.name==='TimeoutError'?'timeout':'provider'});
    }
  });
}
if (require.main===module) createService().listen(4174,'127.0.0.1',()=>console.log('Kitchen API http://127.0.0.1:4174',configured()?modelUri:'YANDEX_API_KEY missing'));
module.exports={generate,createService};
