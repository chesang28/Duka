// Packs the static site into one Worker (dist/worker.js + dist/f/*).
// Files are imported as Text/Data modules, so nothing is decoded at request time.
// Deploy: npx wrangler deploy   (runs this build first)
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SKIP = /^(tests|supabase|cloudflare|dist|scripts)\/|\.md$|^package|^vercel\.json$|^wrangler\.jsonc$|^\./;
const TYPES = { html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8',
  json:'application/json', xml:'application/xml; charset=utf-8', webmanifest:'application/manifest+json', svg:'image/svg+xml', txt:'text/plain; charset=utf-8',
  png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', webp:'image/webp', ico:'image/x-icon', woff2:'font/woff2' };
const TEXT = new Set(['html','js','css','json','webmanifest','svg','txt','xml']);

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/f', { recursive: true });
const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(f => f && !SKIP.test(f));
const imports = [], entries = [];
files.forEach((f, i) => {
  const ext = f.split('.').pop().toLowerCase();
  const out = `f/${i}.${TEXT.has(ext) ? 'txt' : 'bin'}`;
  copyFileSync(f, 'dist/' + out);
  imports.push(`import f${i} from './${out}';`);
  // A fingerprint of the file, so browsers can ask "changed?" and get a tiny 304 instead of the whole file again.
  const etag = '"' + createHash('sha1').update(readFileSync(f)).digest('base64url').slice(0, 16) + '"';
  entries.push(`[${JSON.stringify('/' + f)},[${JSON.stringify(TYPES[ext] || 'application/octet-stream')},f${i},${JSON.stringify(etag)}]]`);
});
const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
const rules = v.headers.map(h => [h.source.replace('/(.*)', '/'), h.source.endsWith('(.*)'), h.headers.map(x => [x.key, x.value])]);

writeFileSync('dist/worker.js', `${imports.join('\n')}
const F=new Map([${entries.join(',')}]);
const R=${JSON.stringify(rules)};
const NOT_FOUND='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found · Duka</title><style>body{margin:0;font:17px/1.5 system-ui,sans-serif;background:#1d1815;color:#f0e6d8;display:grid;place-items:center;min-height:100vh;text-align:center;padding:16px}a{color:#e2a65b}</style></head><body><main><h1>Page not found</h1><p>This page does not exist. <a href="/home.html">What is Duka?</a> · <a href="/">Open the app</a></p><p><a href="/boutique.html">Boutiques</a> · <a href="/pharmacy.html">Pharmacies</a> · <a href="/agrovet.html">Agrovets</a> · <a href="/hardware.html">Hardware</a> · <a href="/decor.html">Home décor</a> · <a href="/cosmetics.html">Cosmetics</a> · <a href="/carwash.html">Car wash</a></p></main></body></html>';
export default{async fetch(req){
  const url=new URL(req.url);
  // Always the secure address without www: http://, www. → https://dukaapp.co.ke (one 301, kept by browsers and Google).
  if(url.protocol==='http:'||url.hostname.startsWith('www.')){url.protocol='https:';if(url.hostname.startsWith('www.'))url.hostname=url.hostname.slice(4);return Response.redirect(url.toString(),301)}
  const MOVED={'/services.html':'/carwash.html','/services-sw.html':'/carwash-sw.html'};if(MOVED[url.pathname]){url.pathname=MOVED[url.pathname];return Response.redirect(url.toString(),301)}
  let p;try{p=decodeURIComponent(url.pathname)}catch{p=url.pathname}
  // Shop pages: /s/<name> is one page that loads that shop's products.
  if(p.startsWith('/s/')&&/^[a-z0-9-]{3,40}$/i.test(p.slice(3).replace(/[/]$/,'')))p='/shop.html';
  if(p.endsWith('/'))p+='index.html';
  if(!F.has(p)&&F.has(p+'.html'))p+='.html';
  const e=F.get(p);
  if(!e)return new Response(NOT_FOUND,{status:404,headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex'}});
  const h=new Headers({'content-type':e[0]});
  for(const[s,pre,hs]of R)if(pre?p.startsWith(s):p===s)for(const[k,val]of hs)h.set(k,val);
  if(!h.has('cache-control'))h.set('cache-control','public, max-age=0, must-revalidate');
  h.set('etag',e[2]);
  if((req.headers.get('if-none-match')||'').split(/\s*,\s*/).includes(e[2]))return new Response(null,{status:304,headers:h});
  // Only the real domain should appear in Google; the workers.dev address is a backup.
  if(url.hostname.endsWith('.workers.dev'))h.set('x-robots-tag','noindex');
  if(req.method==='HEAD')return new Response(null,{headers:h});
  if(req.method!=='GET')return new Response('Method not allowed',{status:405,headers:{allow:'GET, HEAD'}});
  return new Response(e[1],{headers:h});
}};
`);
console.log(files.length + ' files packed');
