// Serves everything the browser specs open: the built app and one page per component harness.
// Started by playwright.config.ts; run `npm run build` first.
import {build} from 'esbuild';
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';

const harnesses={4190:'learning-lifecycle',4194:'terminal-lifecycle',4196:'session-lifecycle',4197:'signin-lifecycle',4198:'dashboard-recovery'};
const data=mkdtempSync(join(tmpdir(),'shqipops-browser-'));
const children=[];
const stop=()=>{for(const child of children)child.kill();rmSync(data,{recursive:true,force:true});process.exit();};
process.on('SIGTERM',stop);process.on('SIGINT',stop);

async function serveHarness(port,name){
 const {outputFiles}=await build({entryPoints:[`tests/${name}-harness.tsx`],bundle:true,format:'esm',jsx:'automatic',write:false,outdir:'out',entryNames:'app',logLevel:'error',define:{'process.env.NODE_ENV':'"development"'}});
 const file=extension=>outputFiles.find(output=>output.path.endsWith(extension))?.text;
 const js=file('.js'),css=file('.css')??'';
 const html=`<!doctype html><meta charset="utf-8"><style>${css}</style><div id="root"></div><script type="module" src="/app.js"></script>`;
 await new Promise(ready=>createServer((request,response)=>{
  const script=request.url==='/app.js';
  response.writeHead(200,{'Content-Type':script?'text/javascript':'text/html'}).end(script?js:html);
 }).listen(Number(port),'127.0.0.1',ready));
}
function serveApp(port){
 const child=spawn(process.execPath,['dist/server.cjs'],{stdio:['ignore','pipe','inherit'],env:{...process.env,NODE_ENV:'production',PORT:String(port),DB_PATH:join(data,`${port}.db`),JWT_SECRET:randomBytes(32).toString('hex'),AUTH_RATE_LIMIT:'1000',GEMINI_API_KEY:'',STRIPE_SECRET_KEY:'',SMTP_URL:''}});
 children.push(child);
 return new Promise((ready,fail)=>{child.stdout.on('data',text=>{if(String(text).includes('Server running'))ready();});child.once('exit',code=>fail(Error(`App on port ${port} exited with ${code}`)));});
}
await Promise.all([...Object.entries(harnesses).map(([port,name])=>serveHarness(port,name)),serveApp(4171),serveApp(4173)]);
// Playwright waits for this port, so open it last.
createServer((_,response)=>response.end('ready')).listen(4170,'127.0.0.1');
