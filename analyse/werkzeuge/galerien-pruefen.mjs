import {launch,out,report,watch} from './browser.mjs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const browser=await launch(),log=[],galleries=[];
try{
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  watch(page,log,'Galerien');
  for(const entry of ['mockups/index.html','screenshots/index.html']){
    await page.goto(pathToFileURL(join(out,entry)).href);
    const images=await page.evaluate(async()=>{
      const all=[...document.images];
      for(const img of all)img.loading='eager';
      const result=await Promise.allSettled(all.map(img=>img.decode()));
      return {count:all.length,failed:result.map((r,i)=>r.status==='rejected'?all[i].getAttribute('src'):null).filter(Boolean)};
    });
    if(images.failed.length)throw Error(entry+' '+JSON.stringify(images.failed));
    galleries.push({entry,...images});
  }
  await report('galerien',{galleries,log});
  console.log(galleries);
}finally{await browser.close();}
