// Tapped buttons show a spinner and the top bar runs while the server is answering (slow fake backend).
const BASE=process.env.BASE_URL||'http://127.0.0.1:8765/';
const { chromium } = require('playwright');
const R=[];const check=(n,ok,x='')=>R.push(`${ok?'PASS':'FAIL'}  ${n}${x?'  ('+x+')':''}`);
(async()=>{const b=await chromium.launch();const page=await b.newPage({viewport:{width:390,height:844}});const errs=[];
 page.on('pageerror',e=>errs.push(e.message));const dialogs=[];page.on('dialog',d=>{dialogs.push(d.message());d.accept()});
 await page.route('**/*supabase.co/**',async r=>{
  if(r.request().url().includes('/auth/v1/signup')){await new Promise(x=>setTimeout(x,1200));
   return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({id:'u1',email:'a@b.co',aud:'authenticated',role:'',user_metadata:{},app_metadata:{},identities:[{}]})})}
  r.fulfill({status:200,contentType:'application/json',body:'[]'})});
 await page.goto(BASE);await page.waitForSelector('#em');
 await page.fill('#em','a@b.co');await page.fill('#pw','password123');
 const btn=page.locator('button:has-text("Create account")');await btn.click();await page.waitForTimeout(300);
 check('button shows it is working',await btn.evaluate(e=>e.classList.contains('wait')&&e.disabled));
 check('top progress bar runs',await page.evaluate(()=>document.documentElement.classList.contains('busy')));
 await page.waitForTimeout(1500);
 check('button back to normal after the answer',await btn.evaluate(e=>!e.classList.contains('wait')&&!e.disabled));
 check('progress bar gone',await page.evaluate(()=>!document.documentElement.classList.contains('busy')));
 check('confirmation message shown',dialogs.some(m=>/Check your email/.test(m)),dialogs.join(' | '));
 check('no JavaScript errors',!errs.length,errs.join(' | '));
 await b.close();console.log(R.join('\n'));if(R.some(x=>x.startsWith('FAIL')))process.exitCode=1})();
