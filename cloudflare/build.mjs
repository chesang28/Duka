// Packs the static site into one Worker (dist/worker.js + dist/f/*).
// Files are imported as Text/Data modules, so nothing is decoded at request time.
// Deploy: npx wrangler deploy   (runs this build first)
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';

const SKIP = /^(tests|supabase|cloudflare|dist)\/|\.md$|^package|^vercel\.json$|^wrangler\.jsonc$|^\./;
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
  entries.push(`[${JSON.stringify('/' + f)},[${JSON.stringify(TYPES[ext] || 'application/octet-stream')},f${i}]]`);
});
const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
const rules = v.headers.map(h => [h.source.replace('/(.*)', '/'), h.source.endsWith('(.*)'), h.headers.map(x => [x.key, x.value])]);

writeFileSync('dist/worker.js', `${imports.join('\n')}
const F=new Map([${entries.join(',')}]);
const R=${JSON.stringify(rules)};
export default{async fetch(req){
  const url=new URL(req.url);
  if(url.hostname.startsWith('www.')){url.hostname=url.hostname.slice(4);return Response.redirect(url.toString(),301)}
  let p;try{p=decodeURIComponent(url.pathname)}catch{p=url.pathname}
  if(p.endsWith('/'))p+='index.html';
  if(!F.has(p)&&F.has(p+'.html'))p+='.html';
  const e=F.get(p);
  if(!e)return new Response('Not found',{status:404,headers:{'content-type':'text/plain'}});
  const h=new Headers({'content-type':e[0]});
  for(const[s,pre,hs]of R)if(pre?p.startsWith(s):p===s)for(const[k,val]of hs)h.set(k,val);
  if(!h.has('cache-control'))h.set('cache-control','public, max-age=0, must-revalidate');
  // Only the real domain should appear in Google; the workers.dev address is a backup.
  if(url.hostname.endsWith('.workers.dev'))h.set('x-robots-tag','noindex');
  if(req.method==='HEAD')return new Response(null,{headers:h});
  if(req.method!=='GET')return new Response('Method not allowed',{status:405,headers:{allow:'GET, HEAD'}});
  return new Response(e[1],{headers:h});
}};
`);
console.log(files.length + ' files packed');
