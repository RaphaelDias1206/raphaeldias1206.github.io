// Leitura de páginas copiadas (Cmd+A, Cmd+C) e classificação das ofertas. Sem rede e sem IA.
const SITES={
 ebay:{name:'eBay',re:/ebay\.[a-z.]+\/itm\/(?:[^\/?"]*\/)?(\d{9,})/,url:i=>'https://www.ebay.com/itm/'+i},
 amazon:{name:'Amazon',re:/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=[\/?"&%]|$)/,url:i=>'https://www.amazon.com/dp/'+i},
 facebook:{name:'Facebook',re:/\/marketplace\/item\/(\d{6,})/,url:i=>'https://www.facebook.com/marketplace/item/'+i+'/'},
 walmart:{name:'Walmart',re:/(?:walmart\.com|^)\/ip\/(?:[^\/?"]*\/)?(\d{5,})/,url:i=>'https://www.walmart.com/ip/'+i},
 target:{name:'Target',re:/(?:target\.com|^)\/p\/[^?"]*A-(\d{6,})/,url:i=>'https://www.target.com/p/-/A-'+i},
 bestbuy:{name:'Best Buy',re:/bestbuy\.com\/(?:site\/[^?"]*\/(\d{6,9})\.p|product\/[^?"]*\/sku\/(\d{6,9})|product\/[^\/?"]+\/([A-Z0-9]{8,12}))/,url:i=>/^\d+$/.test(i)?`https://www.bestbuy.com/site/-/${i}.p?skuId=${i}`:'https://www.bestbuy.com/product/-/'+i},
 lego:{name:'LEGO.com',re:/lego\.com\/[a-z]{2}-[a-z]{2}\/product\/([a-z0-9-]+)/,url:i=>'https://www.lego.com/en-us/product/'+i},
 mercari:{name:'Mercari',re:/mercari\.com\/(?:us\/)?item\/(m\d+)/,url:i=>'https://www.mercari.com/us/item/'+i+'/'},
 gamestop:{name:'GameStop',re:/gamestop\.com\/([^?"\s]*\/\d{5,}\.html)/,url:i=>'https://www.gamestop.com/'+encodeURI(i)},
 barnes:{name:'Barnes & Noble',re:/barnesandnoble\.com\/w\/([^?"\s]*\d{6,})/,url:i=>'https://www.barnesandnoble.com/w/'+encodeURI(i)}};
const RETAIL=new Set(['amazon','walmart','target','bestbuy','lego','gamestop','barnes']);
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const money=s=>{const m=/\$\s?(\d[\d,]*)(?:\s?\.\s?(\d{2}))?/.exec(s);return m?Number(m[1].replace(/,/g,'')+'.'+(m[2]||'00')):null};
function lines(el){const o=[],w=el.ownerDocument.createTreeWalker(el,4);let n;while(n=w.nextNode()){if(/^(SCRIPT|STYLE)$/.test(n.parentElement?.tagName))continue;const t=n.nodeValue.replace(/\s+/g,' ').trim();if(t)o.push({t,cut:!!n.parentElement?.closest('s,del,strike')||/line-through/.test(n.parentElement?.getAttribute('style')||'')})}return o}
function which(href){for(const k in SITES){const m=SITES[k].re.exec(href);if(m)return{site:k,id:m.slice(1).find(Boolean)}}return null}
function parseCopied(html){
 const doc=new DOMParser().parseFromString(html,'text/html'),by=new Map();
 for(const a of doc.querySelectorAll('a[href]')){let h=a.getAttribute('href');try{h=decodeURIComponent(h)}catch{}const w=which(h);if(!w)continue;const k=w.site+w.id;(by.get(k)||by.set(k,{...w,as:[]}).get(k)).as.push(a)}
 const mine=el=>{const s=new Set();for(const a of el.querySelectorAll('a[href]')){let h=a.getAttribute('href');try{h=decodeURIComponent(h)}catch{}const w=which(h);if(w)s.add(w.site+w.id)}return s.size};
 const out=[];
 for(const g of by.values()){
  let card=g.as[0];while(card.parentElement&&card.parentElement!==doc.body&&mine(card.parentElement)<=1)card=card.parentElement;
  const L=lines(card).filter(x=>!/^opens in a new window/i.test(x.t)),live=L.filter(x=>!x.cut),txt=live.map(x=>x.t).join('\n');
  const img=[...card.querySelectorAll('img')].map(i=>i.getAttribute('src')||i.getAttribute('data-src')||'').find(u=>/^https:\/\//.test(u)&&!/sprite|transparent|grey-pixel/.test(u))||null;
  const alt=card.querySelector('img[alt]')?.getAttribute('alt')||'';
  let title=card.querySelector('h2,h3,[role=heading]')?.textContent||'';
  if(!title||title.length<6)title=live.map(x=>x.t).filter(t=>!/\$|^(new listing|sponsored|free|pre-owned|brand new)$/i.test(t)&&/[a-z]{3}/i.test(t)).sort((a,b)=>b.length-a.length)[0]||alt;
  title=title.replace(/\s+/g,' ').replace(/opens in a new window or tab/i,'').replace(/^(new listing|sponsored)\s*/i,'').trim();
  if(!title||/^shop on ebay$/i.test(title))continue;
  let i=live.findIndex(x=>/\$\s?\d/.test(x.t)&&!/deliver|shipping|list:|typical|\/\s?(count|ea|oz)|^(was|reg|save|comp|msrp|orig)\b|\b(save|off|month)\b/i.test(x.t)),price=null,multi=false,brl=false;
  if(i>=0){const j=live.slice(i,i+4).map(x=>x.t).join(' ');brl=/R\$/.test(j);price=money(live[i].t);if(/\.\d{2}/.test(live[i].t)===false&&g.site==='amazon')price=money(j);multi=/\$\s?[\d.,]+\s*(to|-|–|a)\s*\$?\s?\d/i.test(j)}
  else if(g.site==='facebook'&&/^(free|gr[aá]tis)$/im.test(txt))price=0;
  if(price==null||brl)continue;
  let ship=null,note='';const near=RETAIL.has(g.site)&&g.site!=='amazon'||g.site==='mercari',s=near?/\$ ?([\d,.]+) *(?:delivery|shipping)/i.exec(txt):/\$\s?([\d,.]+)\s*(?:estimated\s*)?(?:delivery|shipping|postage)/i.exec(txt.replace(/\n/g,' '));
  let pickup=false,city='';
  if(g.site==='facebook'){if(/free shipping/i.test(txt))ship=0;else if(!/ships? to you|shipping|\bships\b/i.test(txt)){pickup=true;city=live.map(x=>x.t).find(t=>/^[A-Z][\w .'-]+, ?[A-Z]{2}$/.test(t))||''}}
  else if(s)ship=Number(s[1].replace(/,/g,''));
  else if(/free\s+(?:international\s+)?(delivery|shipping|postage)/i.test(txt.replace(/\n/g,' '))){if(/on \$\d+ of items|on orders over|first order/i.test(txt.replace(/\n/g,' ')))note='frete grátis só acima do mínimo';else ship=0}
  if(ship==null&&!note&&RETAIL.has(g.site)&&g.site!=='amazon')note='frete grátis acima do mínimo ou retire na loja';if(ship==null&&g.site==='mercari')note='o frete aparece ao abrir o anúncio';
  if(g.site==='ebay'&&ship==null&&/local pick ?up/i.test(txt))pickup=true;
  const cond=/pre-owned|\bused\b|usado/i.test(txt)?'used':/brand new|\bnew\b/i.test(txt.replace(/new listing/ig,''))||RETAIL.has(g.site)?'new':'unknown';
  out.push({site:g.site,id:g.id,title:title.slice(0,180),price,ship,multi,note,pickup,city,cond,img,url:SITES[g.site].url(g.id)});
 }
 return out}
const PART=/\b(torsos?|legs|lower body|upper body|parts?|spares?|incomplete|headless)\b|\b(head|hair|hood|helmet|mask|cape|weapons?|swords?|blades?|accessor\w+|armou?r|body)s? only\b|\bonly (the )?(head|hair|hood|helmet|mask|cape|weapons?|swords?|accessor\w+)\b|\b(no|without|missing) (the )?(head|legs|torso|minifig\w*|figure)\b/;
const FAKE=/\b(custom|moc|replica|compatible|not lego|non lego|unbranded|knock ?off|3d print\w*|printed on|for lego)\b/;
const THING=/\b(instructions?|manual|stickers?|decals?|key ?chains?|magnets?|posters?|books?|magazine|empty|box only|display case|stand only|card game|trading card|checklists?|check list|leaflet|paper|poster|baseplates?|stands? only|costume for|t-?shirt|plush|clock|lamp|backpack)\b/;
const MULTI=/\b(you pick|u pick|pick your|you choose|choose|your choice|select|bundle|lots?|set of|bulk|\d+ ?(pcs|pack|figs|minifigures))\b/;
const STOP=new Set('the and with for lego dos das cmf'.split(' '));
function coreName(n){return n.replace(/\([^)]*\)/g,' ').split(',')[0].replace(/\bCMF\b/g,'').replace(/\s+/g,' ').trim()}
const TRADE=/\b(trades?|trading|swaps?|iso|wtb|wtt|in search of|looking for|wanted|buying)\b/,NOTRADE=/\b(no|not|without|zero) (for )?(trades?|trading|swaps?)\b|\btrading cards?\b/g;
const isTrade=t=>TRADE.test(plain(t).replace(NOTRADE,' ')),PICKONLY=/\b(pick ?up only|local only|no shipping|will not ship|cash only)\b/;
const fakePrice=o=>o.site==='facebook'&&(o.price<=1||[123,1234,12345,1111,9999,99999].includes(o.price));
const words=s=>plain(s).replace(/['’]s\b/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>1&&!STOP.has(w));
function classify(o,f){
 const t=' '+plain(o.title).replace(/['’]s\b/g,'')+' ',tw=new Set(words(o.title));
 if(FAKE.test(t))return{k:'out',why:'custom ou réplica'};
 if(PART.test(t))return{k:'out',why:'só peça'};
 if(THING.test(t))return{k:'out',why:'não é minifig'};
 const alts=coreName(f.name).split('/').map(words).filter(a=>a.length),hit=Math.max(0,...alts.map(a=>a.filter(w=>tw.has(w)||tw.has(w+'s')||tw.has(w.replace(/s$/,''))).length/a.length));
 const code=f.code&&t.includes(plain(f.code)),set=(f.sets||[]).some(s=>new RegExp('\\b'+s.split('-')[0]+'\\b').test(t)),ser=/^Série (\d+)$/.exec(f.series||''),inSer=ser&&new RegExp('\\bseries ?'+ser[1]+'\\b').test(t);
 if(f.code&&!code){const x=/\b(njo|sh|col|coltlnm|sw|bat|dis|hp|tlm|colmar|colsh)\d{2,4}[a-z]?\b/.exec(t);if(x)return{k:'out',why:'cita outro código'}}
 if(!code&&hit<.6)return{k:'out',why:'outra figura'};
 if(o.multi||MULTI.test(t))return{k:'out',why:'lote ou anúncio com várias opções'};
 if(code||(hit===1&&(inSer||set)))return{k:'sure',why:code?'cita o código':inSer?'cita a série':'cita o set'};
 return{k:'maybe',why:/\blego\b/.test(t)?'confira a versão pela foto':'não diz LEGO, confira'}}
// Descobre qual figura do catálogo o anúncio vende, para comparar uma série inteira de uma vez.
function prep(f){f.wa=coreName(f.name).split('/').map(words).filter(a=>a.length);const n=/^Série (\d+)$/.exec(f.series);f.sn=n?+n[1]:0;f.nums=(f.sets||[]).map(s=>s.split('-')[0]);return f}
function assign(o,cat,pool){
 const t=' '+plain(o.title).replace(/['’]s\b/g,'')+' ',tw=new Set(words(o.title));
 if(FAKE.test(t))return{k:'out',why:'custom ou réplica'};if(PART.test(t))return{k:'out',why:'só peça'};if(THING.test(t))return{k:'out',why:'não é minifig'};
 const sn=[...t.matchAll(/\bseries ?#?(\d{1,2})\b/g)].map(m=>+m[1]),nums=(t.match(/\b\d{4,5}\b/g)||[]),says=f=>(f.sn&&sn.includes(f.sn))||f.nums.some(n=>nums.includes(n)),any=sn.length||cat.some(f=>f.g.includes('c')&&f.nums.some(n=>nums.includes(n)));
 if(o.multi||MULTI.test(t))return[...pool].some(says)?{k:'pick',why:'escolha a figura no anúncio'}:{k:'out',why:'lote ou várias opções'};
 let b=null,bs=0,bh=0;
 for(const f of cat){let h=0,n=0;for(const a of f.wa){const c=a.filter(w=>tw.has(w)||tw.has(w+'s')).length/a.length;if(c>h){h=c;n=a.length}}
  if(h<.6)continue;const m=says(f),s=h*10+(m?4:any?-4:0)+(pool.has(f)?1:0)+n*.3;if(h<1&&!m)continue;if(any&&!m&&f.g.includes('c'))continue;if(s>bs){bs=s;b=f;bh=h}}
 if(!b)return{k:'other',why:/\blego\b/.test(t)?'outra minifig':'não diz LEGO'};
 return{k:bh===1&&says(b)?'sure':'maybe',f:b,why:bh===1&&says(b)?'cita nome e série':'confira pela foto'}}
// Séries citadas no título. As licenciadas vêm antes, para "Disney Series 2" não virar "Série 2".
const LIC=[[/disney ?100/,'71038'],[/disney.*series ?2|disney.*71024/,'71024'],[/disney/,'71012'],[/(harry potter|fantastic beasts|wizarding).*series ?2/,'71028'],[/harry potter|fantastic beasts/,'71022'],[/simpsons.*series ?2/,'71009'],[/simpsons/,'71005'],[/marvel.*series ?2/,'71039'],[/spider ?-?verse/,'71050'],[/marvel studios|marvel.*series/,'71031'],[/dc (comics )?(super ?heroes|series)/,'71026'],[/muppets?/,'71033'],[/looney/,'71030'],[/dungeons|d ?& ?d\b/,'71047'],[/shrek/,'71053'],[/team gb|olympic/,'8909'],[/\bdfb\b|german.*(football|soccer)/,'71014'],[/batman movie.*(series ?2|\b2\b)/,'71020'],[/batman movie/,'71017'],[/ninjago movie/,'71019'],[/lego movie ?(2|ii|two)/,'71023'],[/(the )?lego movie/,'71004']];
function refs(t,byNum){
 const s=new Set();for(const n of t.match(/\b(8\d{3}|71\d{3})\b/g)||[])if(byNum.has(n))s.add(byNum.get(n));if(s.size)return[...s];
 const lic=LIC.find(([r])=>r.test(t));if(lic)return byNum.has(lic[1])?[byNum.get(lic[1])]:[];
 const add=n=>{const p=byNum.get('s'+n);if(p)s.add(p)};let m;
 if(m=/\bseries ?#?(\d{1,2}) ?(?:-|–|to|thru|through) ?#?(\d{1,2})\b/.exec(t)){const a=+m[1],b=+m[2];if(b>a&&b-a<30)for(let i=a;i<=b;i++)add(i)}
 for(const x of t.matchAll(/\bseries ?#?((?:\d{1,2}(?: ?(?:,|&|and|\+) ?)?)+)/g))for(const n of x[1].match(/\d{1,2}/g))add(+n);
 return[...s]}
const PICK=/\b(you pick|u pick|pick your|you choose|choose|your choice|select)\b/,CASE=/\b(case|box|boxes) of (20|30|36|60)\b|\b(36|60) ?(ct|count|packs?|boxes|bags)\b|\bsealed (case|display)\b|\bfeed box\b/;
function countOf(t){
 const bad=n=>n<2||n>400;let m;
 for(const r of[/\b(?:all|set of|lot of|lot|bundle of|collection of|pack of|complete)\s*\(?(\d{1,3})\b(?! ?(?:st|nd|rd|th|%))/,/\b(\d{1,3}) ?x? ?(?:different |unique |new |lego |cmf |collectible |collectable |complete |assorted |used |mixed )*(?:mini ?-?fig\w*|figures?|figs?|characters)\b/,/\b(\d{1,3}) ?\/ ?\1\b/])if((m=r.exec(t))&&!bad(+m[1])&&!new RegExp('series ?#?'+m[1]+'\\b').test(m[0]))return+m[1];
 return 0}
/* caixa surpresa: cita a série, mas não diz a figura */
const BLIND=/\b(blind|mystery|surprise|random|unopened|sealed|1 of \d+|limited edition|building (toy|kit|set)|collectible (figure|toy|minifigure)s? ?(set|kit|pack|box)?)\b/;
function blind(o,byNum){const t=' '+plain(o.title)+' ';if(FAKE.test(t)||PART.test(t)||THING.test(t)||/\bempty\b|\bopened\b/.test(t)||!(RETAIL.has(o.site)||BLIND.test(t)))return null;const ps=refs(t,byNum);if(ps.length!==1)return null;
 const m=/\b(?:pack of|set of|box of|case of|bundle of) ?(\d{1,2})\b|\b(\d{1,2})[ -]?(?:packs?|pk|ct|count|boxes|bags)\b/.exec(t),n=m?+(m[1]||m[2]):1;return{ps,n:Math.max(1,n)}}
function namesIn(tw,l){return l.filter(f=>f.wa.some(a=>a.every(w=>tw.has(w)||tw.has(w+'s'))))}
/* set completo, caixa fechada, lote, "escolha a figura" ou avulsa */
function lot(o,ctx){
 const t=' '+plain(o.title).replace(/['’]s\b/g,'')+' ',tw=new Set(words(o.title));
 if(FAKE.test(t))return{k:'out',why:'custom ou réplica'};
 if(/\bempty\b|\b(checklists?|leaflets?|stands?|baseplates?|accessor\w+|codes?) only\b|\bno (mini ?)?fig/.test(t))return{k:'out',why:'não é minifig'};
 if(PICK.test(t)||o.multi)return{k:'pick',why:'escolha a figura no anúncio',ps:refs(t,ctx.byNum)};
 const ps=refs(t,ctx.byNum),n=countOf(t),full=(/\b(complete|full|entire|whole)\b/.test(t)&&/\b(set|series|collection|lot)\b/.test(t))||/\bset of (all )?\d/.test(t);
 if(CASE.test(t))return{k:'case',ps,n:+(CASE.exec(t).slice(1).find(x=>/^\d+$/.test(x))||n||36),why:'caixa fechada, pode vir repetida'};
 const pool=ps.length?ps.flatMap(p=>p.l):ctx.cat,fg=namesIn(tw,pool);
 if(ps.length){const size=ps.reduce((s,p)=>s+p.n0,0),hit=n&&(n===size||(size===17&&n===16)||(full&&n>=size-1&&n<=size+2)),said=full||/\b(all|set of)\b/.test(t);
  if((hit||(full&&!n))&&!(fg.length===1&&!hit)&&!PART.test(t))return{k:'set',ps,n:size,why:!said?'mesma quantidade da série, confirme se não há repetidas':hit?'cita a quantidade certa':'diz completo'};}
 if((n>1||fg.length>1||/\b(lots?|bundle|bulk|collection)\b/.test(t))&&!PART.test(t)&&!THING.test(t.replace(/checklists?|leaflets?|stands?|baseplates?|paper/g,''))){
  if(!/\blego\b/.test(t))return{k:'out',why:'não diz LEGO'};
  if(!ps.length&&!/\b(cmf|collect[ia]ble|series|minifigures? series)\b/.test(t))return{k:'out',why:'lote sem CMF no título'};
  const real=ps.length||fg.length>2?fg:[];return{k:'lot',ps,n:n||real.length||0,figs:real,why:real.length?`cita ${real.length} figura${real.length>1?'s':''}`:'não diz quais vêm'}}
 return null}
if(typeof module!=='undefined')module.exports={parseCopied,classify,coreName,money,words,assign,prep,lot,refs,countOf};
