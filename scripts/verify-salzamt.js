/* Prüft einen Salzamt-Code aus Hans-networX ohne Server:
 *   node scripts/verify-salzamt.js HNX-ABCD-EFGH-JKLM-NPQR
 * Gültig heißt: der Code wurde vom Spiel erzeugt (Prüfsumme passt). */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const window={};const context={window,atob:s=>Buffer.from(s,'base64').toString('binary'),btoa:s=>Buffer.from(s,'binary').toString('base64'),matchMedia:()=>({matches:false}),localStorage:{getItem:()=>null,setItem(){}}};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/progress.js'),'utf8'),context);
const code=String(process.argv[2]||'').trim().toUpperCase();
const m=/^HNX-([A-Z2-9]{4})-([A-Z2-9]{4})-([A-Z2-9]{4})-([A-Z2-9]{4})$/.exec(code);
const ok=!!m&&window.HN.Progress.checksum(m[1]+m[2]+m[3])===m[4];
console.log(ok?'GÜLTIG: '+code:'UNGÜLTIG: '+(code||'(kein Code angegeben)'));
process.exit(ok?0:1);
