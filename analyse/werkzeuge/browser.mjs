import {existsSync} from 'node:fs';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {join} from 'node:path';
export const root=fileURLToPath(new URL('../..',import.meta.url));
export const out=join(root,'analyse');
const local=join(process.env.HOME,'.local/lib/node_modules/little-coder/node_modules/playwright/index.mjs');
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || (existsSync(local)?pathToFileURL(local).href:'playwright'));
export const launch=()=>chromium.launch({channel:'chromium',executablePath:process.env.CHROMIUM_PATH,args:['--disable-dev-shm-usage','--no-proxy-server']});
export const origin=process.env.AUDIT_ORIGIN||'http://127.0.0.1:8765';
export const url=origin+'/index.html';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function report(name,data){
  await mkdir(join(out,'messungen'),{recursive:true});
  await writeFile(join(out,'messungen',name+'.json'),JSON.stringify(data,null,2)+'\n');
}
export function watch(page,log,label){
  page.on('pageerror',e=>log.push({label,type:'pageerror',text:e.message}));
  page.on('console',m=>{if(['error','warning'].includes(m.type()))log.push({label,type:m.type(),text:m.text()});});
  page.on('requestfailed',r=>log.push({label,type:'requestfailed',text:r.url()+' '+r.failure()?.errorText}));
  page.on('response',r=>{if(r.status()>=400)log.push({label,type:'http',text:r.status()+' '+r.url()});});
}
