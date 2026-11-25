import {launch,url,report,sleep,watch} from './browser.mjs';
const browser=await launch(), log=[], result=[];
try {
  // Dedicated runs in serial, fixed visible arena, no changing browser workload.
  for (const config of [
    {name:'Desktop',w:1280,h:800,rate:1,seconds:185},
    {name:'Desktop, 4× CPU',w:1280,h:800,rate:4,seconds:14},
    {name:'667×375, DPR 3',w:667,h:375,mobile:true,rate:1,seconds:14},
    {name:'667×375, DPR 3, 4× CPU',w:667,h:375,mobile:true,rate:4,seconds:14},
  ]) {
    const ctx=await browser.newContext({viewport:{width:config.w,height:config.h},isMobile:!!config.mobile,hasTouch:!!config.mobile,deviceScaleFactor:config.mobile?3:1});
    const page=await ctx.newPage();
    watch(page,log,config.name);
    await page.goto(url);
    if(config.mobile)await page.getByRole('button',{name:'Zum Starten tippen'}).tap();else await page.keyboard.press('Enter');
    await page.waitForFunction(()=>HN.Game.state==='playing');
    await page.evaluate(()=>{
      const g=HN.Game;g.startLevel(2);g.hans.x=11380;
      // Hold the encounter open to measure a continuously active renderer and audio scheduler.
      g.hans.invulnerable=1000;g.updateCamera();
    });
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:config.rate});
    await sleep(1500);
    await page.evaluate(()=>{
      window.auditFrames=[];let previous;
      requestAnimationFrame(function sample(t){
        if(previous!==undefined)auditFrames.push(t-previous);
        previous=t;requestAnimationFrame(sample);
      });
    });
    const started=Date.now(), memory=[];
    for (const target of [0,5,...(config.seconds>20?[30,60,90,120,150,180]:[]),config.seconds]) {
      await sleep(Math.max(0,target*1000-(Date.now()-started)));
      const metrics=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
      memory.push({at:(Date.now()-started)/1000,used:metrics.JSHeapUsedSize,total:metrics.JSHeapTotalSize,nodes:metrics.Nodes,listeners:metrics.JSEventListeners});
    }
    await cdp.send('HeapProfiler.collectGarbage');
    const gc=await cdp.send('Runtime.getHeapUsage');
    const frames=await page.evaluate(()=>{
      const a=auditFrames.slice().sort((a,b)=>a-b), total=a.reduce((x,y)=>x+y,0);
      return {frames:a.length,seconds:total/1000,fps:a.length*1000/total,p50ms:a[Math.floor(a.length*.5)],p95ms:a[Math.floor(a.length*.95)],p99ms:a[Math.floor(a.length*.99)],over25ms:a.filter(n=>n>25).length,maxMs:a.at(-1),game:HN.Game.performance,state:HN.Game.state,elapsed:HN.Game.elapsed,folders:HN.Game.boss.folders.length};
    });
    result.push({config,frames,memory,postGC:gc});
    await report('leistung',{browser:browser.version(),result,log});
    console.log(config.name,frames);
    await ctx.close();
  }
} finally {await browser.close();}
