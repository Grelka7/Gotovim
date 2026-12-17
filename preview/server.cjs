const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const serviceFile = require.resolve('../server/ideas.cjs');
let personal = require(serviceFile).createService(undefined,{personal:true});

const web = path.resolve(__dirname, '../Web');
const host = '127.0.0.1:4173';
const url = 'http://' + host + '/';
const checkNetwork = process.argv.includes('--check-yandex');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

// A server-only restart can keep the current page and its in-memory API key.
const resume = process.argv.find(arg=>/^--resume=\d{13}$/.test(arg));
let revision = resume ? Number(resume.slice(9)) : Date.now();
// On Windows a watcher can fire even when no app file was written. Reloading
// the frame in that case would clear the user's in-memory preview credentials.
function appVersion() {
  const files=[];
  // Background cover imports must not reset an active recipe or API session.
  // Individual resources are served with no-store and refresh on next use.
  for (const name of fs.readdirSync(web).sort()) {
    if (name==='photos.js' || !types[path.extname(name)]) continue;
    const info=fs.statSync(path.join(web,name),{throwIfNoEntry:false});
    if (info?.isFile()) files.push([name,info.size,info.mtimeMs]);
  }
  return JSON.stringify(files);
}
let lastVersion=appVersion();
let debounce;
fs.watch(web, () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    try {
      const current=appVersion();
      if (current===lastVersion) return;
      // The service loads its own copy of the Web scripts into a VM.
      // Replace it before publishing the revision to the browser.
      delete require.cache[serviceFile];
      personal=require(serviceFile).createService(undefined,{personal:true});
      lastVersion=current;
      revision=Date.now();
    } catch (err) {
      console.warn('Preview change check failed:',err.code);
    }
  }, 200);
});

function openPreview() {
  if (process.platform === 'win32' && !process.argv.includes('--no-open')) {
    spawn('cmd.exe', ['/d', '/c', 'start', url], { windowsHide: true });
  }
}

// A one-time IAM token is separate from the model key. Never forward it
// to configurable hosts or expose the other fields of the billing account.
async function balance(request,response) {
  const account=request.headers['x-billing-account'];
  const auth=request.headers.authorization;
  if (request.headers.origin!=='http://'+host || !/^[a-z0-9]{1,50}$/.test(account||'') ||
      !/^Bearer [!-~]{20,4096}$/.test(auth||'')) return response.writeHead(403).end();
  try {
    const result=await fetch('https://billing.api.cloud.yandex.net/billing/v1/billingAccounts/'+account,{
      headers:{Authorization:auth},redirect:'error',signal:AbortSignal.timeout(15000)
    });
    if (!result.ok) {
      await result.body?.cancel();
      return response.writeHead(result.status).end();
    }
    const {balance,currency}=await result.json();
    response.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({balance,currency}));
  } catch {response.writeHead(502).end();}
}
const server = http.createServer((request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  if (request.headers.host===host && request.url==='/billing' && request.method==='POST') {
    return balance(request,response);
  }
  if (request.headers.host === host && request.url === '/ideas' && request.method === 'POST') {
    personal.emit('request',request,response);
    return;
  }
  if (request.headers.host !== host || request.method !== 'GET') {
    return response.writeHead(403).end();
  }
  let route;
  try {
    route = decodeURIComponent(new URL(request.url, url).pathname);
  } catch {
    return response.writeHead(400).end();
  }
  if (route === '/revision') {
    return response.end(String(revision));
  }
  let file = path.join(__dirname, 'index.html');
  if (route !== '/') {
    if (!route.startsWith('/Web/') || /[\\:\0]/.test(route)) {
      return response.writeHead(404).end();
    }
    try {
      file = fs.realpathSync(path.join(web, route.slice(5)));
      if (!file.startsWith(web + path.sep) || !fs.statSync(file).isFile()) {
        return response.writeHead(404).end();
      }
    } catch {
      return response.writeHead(404).end();
    }
  }
  response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  const stream = fs.createReadStream(file);
  stream.on('error', () => response.destroy());
  stream.pipe(response);
});

server.on('error', async error => {
  if (error.code === 'EADDRINUSE') {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) }).catch(() => null);
    if (response?.ok && (await response.text()).includes('<title>Готовим вкусно · Предпросмотр</title>')) {
      console.log('Preview already running: ' + url);
      if (checkNetwork) {
        console.error('Network check skipped. Stop the previous preview with Ctrl+C, then run preview.cmd --check-yandex again.');
        process.exit(1);
      }
      openPreview();
      process.exit(0);
    }
  }
  console.error(error.message);
  process.exit(1);
});
server.listen(4173, '127.0.0.1', () => {
  console.log('Gotovim Vkusno | ' + url + ' | Ctrl+C to stop');
  if (checkNetwork) {
    const {probe,connectionError}=require('../server/yandex.cjs');
    probe().then(status=>{
      console.log('Yandex API responded (no key sent, HTTP '+status+'). Credentials were not checked.');
      openPreview();
    }).catch(err=>{
      console.error('Yandex API connection failed:',err.cause?.code||err.name);
      if (connectionError(err)==='blocked') {
        // Do not occupy port 4173 with a restricted process after a failed network check.
        console.error('Access denied. Start preview.cmd in Windows outside the restricted environment.');
        process.exit(1);
      }
      openPreview();
    });
    return;
  }
  openPreview();
});
