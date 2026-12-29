/* E-Fit, app pessoal de treino. Dados de exercícios: RepDB (repdb.co), licença de uso em app com atribuição. */
(function(){
"use strict";

/* ===================== utilidades ===================== */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const clone = o => JSON.parse(JSON.stringify(o));
const DAYS = ["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const DAYSL = ["segunda","terça","quarta","quinta","sexta","sábado","domingo"];
const MONTHS = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function dkey(d){ d = d || new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function fmt(n, dec){ if(n == null || !isFinite(n)) return "–"; const p = dec == null ? 1 : dec, m = Math.pow(10,p), r = Math.round(n*m)/m; return (Number.isInteger(r) ? String(r) : r.toFixed(p)).replace(".",","); }
function fmtK(n){ if(n >= 1e6) return fmt(n/1e6,1)+"M"; if(n >= 1e4) return fmt(n/1e3,0)+"k"; if(n >= 1e3) return fmt(n/1e3,1)+"k"; return fmt(n,0); }
function num(s){ if(s === "" || s == null) return null; const n = parseFloat(String(s).replace(",",".")); return isFinite(n) ? n : null; }
function conv(w, from, to){ if(w == null) return null; if(!from || !to || from === to) return w; const v = from === "kg" ? w*2.20462 : w/2.20462; return Math.round(v*2)/2; }
function roundTo(w, step){ return Math.round(w/step)*step; }
function range(reps){ const m = String(reps||"").match(/(\d+)\D*(\d+)?/); if(!m) return [8,12]; const a = +m[1], b = m[2] ? +m[2] : a; return [Math.min(a,b), Math.max(a,b)]; }
function mmss(s){ s = Math.max(0, Math.round(s)); const h = Math.floor(s/3600); if(h) return h+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
function norm(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim(); }
function dayLabel(ms){ const d = new Date(ms); return DAYSL[(d.getDay()+6)%7]+", "+d.getDate()+" de "+MONTHS[d.getMonth()]; }
function shortDate(ms){ const d = new Date(ms); return d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"); }
function e1rm(w, r){ if(!w || !r) return 0; return r === 1 ? w : w*(1+Math.min(r,12)/30); }
function toast(msg){ const t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2400); }
function weekStart(ms){ const d = ms ? new Date(ms) : new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - (d.getDay()+6)%7); return d; }
const IC = {
  back:'<path d="M15 5l-7 7 7 7"/>', more:'<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', play:'<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor" stroke="none"/>', swap:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  flame:'<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.5-5.4 3.6-8.3.4 1.8 1.4 2.9 2.5 3.4C12 6.4 13.6 3.9 16 3c-.4 3 1 4.8 2.1 6.6.9 1.4 1.4 2.8 1.4 4.6 0 4-3.3 6.8-7.5 6.8z"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', link:'<path d="M9 15l6-6M10 6.5l1.5-1.5a4 4 0 015.7 5.7L15.7 12M8.3 12l-1.5 1.5a4 4 0 005.7 5.7l1.5-1.5"/>',
  note:'<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>', trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', up:'<path d="M12 19V5M6 11l6-6 6 6"/>', down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  plates:'<rect x="3" y="7" width="3" height="10" rx="1"/><rect x="7" y="5" width="3" height="14" rx="1"/><path d="M10 12h11"/>', camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', share:'<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>',
  trophy:'<path d="M8 4h8v6a4 4 0 01-8 0zM8 6H4.5a3 3 0 003 4M16 6h3.5a3 3 0 01-3 4M12 14v4M8 20h8"/>', bolt:'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>', target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>', scale:'<path d="M5 20h14l-2-12H7z"/><circle cx="12" cy="5" r="2"/>'
};
const ico = (k, cls) => `<svg class="${cls||"ic"}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||""}</svg>`;

/* ===================== biblioteca ===================== */
let LIB = {}, LIBL = [], OLD = {}, DET = null, detP = null;
const GRPS = ["Peito","Costas","Ombros","Trapézio","Bíceps","Tríceps","Antebraço","Abdômen","Lombar","Glúteos","Quadríceps","Posterior","Adutores","Panturrilha"];
const FGROUPS = {Peito:["Peito"],Costas:["Costas","Trapézio","Lombar"],Ombros:["Ombros"],"Braços":["Bíceps","Tríceps","Antebraço"],Pernas:["Quadríceps","Posterior","Adutores","Panturrilha"],"Glúteos":["Glúteos"],Core:["Abdômen"]};
const EQL = {barra:"Barra",ez:"Barra EZ",halter:"Halteres",kettlebell:"Kettlebell",cabo:"Cabo",maquina:"Máquina",smith:"Smith",corpo:"Peso do corpo",elastico:"Elástico",outro:"Outros"};
const DIFF = {b:"Iniciante",i:"Intermediário",a:"Avançado"};
const MUSPT = {pectoralis_major:"Peitoral maior",serratus_anterior:"Serrátil",latissimus_dorsi:"Grande dorsal",rhomboids:"Romboides",trapezius:"Trapézio",anterior_deltoid:"Deltoide anterior",lateral_deltoid:"Deltoide lateral",posterior_deltoid:"Deltoide posterior",infraspinatus_teres_minor:"Manguito rotador",biceps_brachii:"Bíceps",brachialis:"Braquial",triceps_brachii:"Tríceps",forearm_flexors:"Flexores do antebraço",forearm_extensors:"Extensores do antebraço",brachioradialis:"Braquiorradial",rectus_abdominis:"Reto abdominal",obliques:"Oblíquos",transverse_abdominis:"Transverso",hip_flexors:"Flexores do quadril",erector_spinae:"Eretores da espinha",quadratus_lumborum:"Quadrado lombar",gluteus_maximus:"Glúteo máximo",gluteus_medius:"Glúteo médio",abductors:"Abdutores",quadriceps:"Quadríceps",hamstrings:"Posteriores da coxa",adductors:"Adutores",gastrocnemius:"Gastrocnêmio",soleus:"Sóleo",tibialis_anterior:"Tibial anterior"};
const MUSGRP = {pectoralis_major:"Peito",serratus_anterior:"Peito",latissimus_dorsi:"Costas",rhomboids:"Costas",trapezius:"Trapézio",anterior_deltoid:"Ombros",lateral_deltoid:"Ombros",posterior_deltoid:"Ombros",infraspinatus_teres_minor:"Ombros",biceps_brachii:"Bíceps",brachialis:"Bíceps",triceps_brachii:"Tríceps",forearm_flexors:"Antebraço",forearm_extensors:"Antebraço",brachioradialis:"Antebraço",rectus_abdominis:"Abdômen",obliques:"Abdômen",transverse_abdominis:"Abdômen",hip_flexors:"Abdômen",erector_spinae:"Lombar",quadratus_lumborum:"Lombar",gluteus_maximus:"Glúteos",gluteus_medius:"Glúteos",abductors:"Glúteos",quadriceps:"Quadríceps",hamstrings:"Posterior",adductors:"Adutores",gastrocnemius:"Panturrilha",soleus:"Panturrilha",tibialis_anterior:"Panturrilha"};
const TYPES = {w:"Peso × reps",bw:"Peso do corpo",as:"Assistido",t:"Tempo (segundos)"};
const OLDNAMES = {crossover:["Crossover de baixo para cima","Peito","cabo","cable-fly"],crossoverhi:["Crossover de cima para baixo","Peito","cabo","cable-fly"],legpressL:["Leg press pés baixos","Quadríceps","maquina","leg-press"],cablerowW:["Remada sentada pegada aberta","Costas","cabo","seated-cable-row"],ropepush:["Tríceps corda na polia","Tríceps","cabo","tricep-pushdown"],calflp:["Panturrilha no leg press","Panturrilha","maquina","leg-press"]};

async function loadLib(){
  const r = await fetch("lib.json");
  const j = await r.json();
  LIBL = j.lib; OLD = j.old || {};
  LIBL.forEach(x => { LIB[x.i] = x; x.nn = norm(x.n+" "+x.e+" "+(x.al||[]).join(" ")); });
}
function loadDet(){ if(!detP) detP = fetch("det.json").then(r => r.json()).then(j => { DET = j; return j; }).catch(() => { detP = null; return null; }); return detP; }

/* exercício normalizado */
function EX(id){
  const b = LIB[id] || LIB[OLD[id]];
  if(b) return {id, name:LANG() === "en" ? b.e : b.n, en:b.e, src:b.src, g:b.g, p:b.p, s:b.s, k:b.k, q:b.q, c:b.c, d:b.d, m:b.m, f:b.f, u:b.u, t:b.t, v:b.v, fr:b.o ? 0 : b.fr, ly:b.ly, img:b.sp || b.o ? id : b.vi || null, sim:!b.sp && !b.o && !!b.vi, cue:S.cues[id]||""};
  const c = S.custom[id];
  if(c) return {id, name:c.name, en:"", g:c.g||"Peito", p:[], s:[], k:c.k||"outro", q:"", c:"strength", d:"i", m:"c", f:"", u:0, t:c.t||"w", v:"", fr:c.img && LIB[c.img] ? LIB[c.img].fr : 0, ly:0, img:c.img && LIB[c.img] ? c.img : null, cue:S.cues[id]||c.cue||"", custom:true};
  return {id, name:"Exercício removido", en:"", g:"Peito", p:[], s:[], k:"outro", q:"", c:"strength", d:"i", m:"c", f:"", u:0, t:"w", v:"", fr:0, ly:0, img:null, cue:""};
}
const ORSEX = () => (prof().sex === "f" ? "female" : "male");
const ORHOST = "https://murillowelsi.github.io/openreps/media";
function heroInner(id){ const L = LIB[id]; if(!L || !L.o) return ""; const g = ORSEX(); return `<i class="orsq" style="background-image:url(or/${g}.webp);${orPos(L.oi)}"></i><img class="oranim" src="${ORHOST}/${g}/small/${L.o}.webp" alt="" loading="lazy" onerror="this.remove()">`; }
function orPos(i){ const c = i % 14, r = Math.floor(i / 14); return `background-size:1400% 1400%;background-position:${(c/13*100).toFixed(3)}% ${(r/13*100).toFixed(3)}%`; }
function spr(id, f){ const L = LIB[id]; if(!L) return ""; if(L.o) return `background-image:url(or/${ORSEX()}.webp);${orPos(L.oi)}`; if(!L.sp) return ""; const [a,c,r] = L.sp; return `background-image:url(s/${a}.webp);background-size:800% 600%;background-position:${((c*2+(f||0))/7*100).toFixed(3)}% ${(r/5*100).toFixed(3)}%`; }
function sprVars(id){ const L = LIB[id]; if(!L || L.o) return ""; if(!L.sp) return ""; const [a,c,r] = L.sp; return `background-image:url(s/${a}.webp);background-size:800% 600%;--x0:${(c*2/7*100).toFixed(3)}%;--x1:${((c*2+1)/7*100).toFixed(3)}%;--y:${(r/5*100).toFixed(3)}%;background-position:var(--x0) var(--y)`; }
const art = ids => ids.filter(Boolean).slice(0,3).map(id => `<i class="ai spr" style="${spr(id,0)}"></i>`).join("");
function photoSrc(id){ const p = S.photos[id]; if(!p) return null; return p.a ? "/_blob/"+p.a : (p.d || null); }
function thumb(id, cls, tag, attrs){
  const e = EX(id), ph = photoSrc(id), t = tag || "span", at = attrs || "";
  if(ph) return `<${t} class="th ph ${cls||""}" ${at}><img src="${esc(ph)}" alt="" loading="lazy"></${t}>`;
  if(e.img) return `<${t} class="th spr ${cls||""}" style="${spr(e.img,0)}" ${at}></${t}>`;
  return `<${t} class="th ${cls||""}" ${at}>${esc((e.name||"?").slice(0,1))}</${t}>`;
}
function groupsOf(e){ const o = {}; (e.p||[]).forEach(m => { const g = MUSGRP[m]; if(g) o[g] = Math.max(o[g]||0, 1); }); (e.s||[]).forEach(m => { const g = MUSGRP[m]; if(g && !o[g]) o[g] = .5; }); if(!Object.keys(o).length && e.g) o[e.g] = 1; return o; }

/* ===================== estado ===================== */
function parseItems(str){ return str.split(";").map(s => s.trim()).filter(Boolean).map(s => { const [ex, sr, rest] = s.split(/\s+/); const [n, reps] = sr.split("x"); return {ex, n:+n, reps: reps === "max" ? "AMRAP" : reps, rest: isNaN(+rest) ? 90 : +rest}; }); }
function blankState(){
  return {v:2, upd:0, name:"", settings:{unit:"lb", rest:90, incLb:5, incKg:2.5, barLb:45, barKg:20, sound:true, noLying:true, target:5, schedule:[null,null,null,null,null,null,null]},
    off:[], custom:{}, cues:{}, photos:{}, routines:[], body:[], meas:[], fav:[], goalW:null, nutri:null, foods:{}, active:null, deleted:[], migrated:false, prog:null};
}
let S = blankState(), W = {}, HV = 0;
const ui = {xsub:"prog", pq:"", xf:{}, xview:"grid", pick:null, chat:[], chatDraft:"", chatCtl:null, chatAct:[], selDay:null, lsub:"plan", utab:"ov", per:"3M", met:"dur", wlim:12, fday:null, fmeal:null, fq:"", coachFocus:"", tab:"home", stack:[], sheet:null, q:"", grp:"", eq:"", lim:60, tsub:"meus", gfilter:"Todos", period:30, calM:null, confirm:null, open:false, summary:null, xtab:"sobre", onlyHist:false};
const R = {db:null, uid:null, assets:null, mode:"local"};

function lsGet(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
const chains = {};
function queue(key, fn){ chains[key] = (chains[key] || Promise.resolve()).then(fn).catch(err => { console.error(err); toast(err && err.code === "quota_exceeded" ? "Espaço da conta cheio" : "Sem conexão. Salvo no aparelho."); }); return chains[key]; }
function base(){ return "data/users/" + R.uid; }
function coreForRemote(){ const c = clone(S); for(const k in c.photos) if(c.photos[k] && !c.photos[k].a) delete c.photos[k]; return c; }
let coreTimer = null;
function saveCore(now){
  S.upd = Date.now(); lsSet("carga.core", S);
  clearTimeout(coreTimer);
  const go = () => { if(R.mode === "db") queue("core", () => R.db.doc(base()+"/carga").set(coreForRemote())); };
  if(now) go(); else coreTimer = setTimeout(go, 1200);
}
function saveW(w){ W[w.id] = w; HV++; lsSet("carga.w", W); if(R.mode === "db") queue("w-"+w.id, () => R.db.doc(base()+"/lists/carga/"+w.id).set(clone(w))); }
function delW(id){ delete W[id]; HV++; if(!S.deleted.includes(id)) S.deleted.push(id); lsSet("carga.w", W); saveCore(true); if(R.mode === "db") queue("w-"+id, () => R.db.doc(base()+"/lists/carga/"+id).delete()); }
function withTimeout(p, ms){ return Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]); }

function adopt(c){ const b = blankState(); const s = Object.assign(b, c); s.settings = Object.assign(blankState().settings, c.settings || {}); ["off","routines","body","meas","deleted","fav"].forEach(k => { if(!Array.isArray(s[k])) s[k] = []; }); ["custom","cues","photos","foods"].forEach(k => { if(!s[k] || typeof s[k] !== "object") s[k] = {}; }); return s; }
function loadLocal(){
  const c = lsGet("carga.core", null);
  R.fresh = !(c && c.routines);
  if(c && c.routines) S = adopt(c);
  W = lsGet("carga.w", {}) || {};
}
async function connect(){
  if(!window.claude || typeof window.claude.use !== "function"){ if(window.CargaCloud && CargaCloud.ready()) return connectCloud(); return; }
  try{
    const got = await withTimeout(Promise.all([window.claude.use("db"), window.claude.use("user"), window.claude.use("assets")]), 15000);
    if(!got) return;
    const [db, user, assets] = got; R.assets = assets || null;
    if(!db || !user) return;
    const id = await withTimeout(user.id(), 8000); if(!id) return;
    R.db = db; R.uid = id;
    await syncDown();
    await syncFood().catch(e => console.warn(e));
    trLoadRemote(); exTrLoad();
    R.mode = "db";
    upgrade(true);
    if(R.pushAll){ R.pushAll = false; saveCore(true); for(const k in W) saveW(W[k]); }
    render();
    if(R.migratedCount) toast(`${R.migratedCount} treinos do caderno antigo importados`);
  }catch(e){ console.warn(e); }
}
// GitHub Pages: the same sync, with the account in Supabase.
let cloudHooked = false;
async function connectCloud(){
  try{
    if(!cloudHooked){ cloudHooked = true; CargaCloud.onChange((ev) => { if(ev === "SIGNED_IN" && R.mode !== "db") connectCloud(); if(ev === "SIGNED_OUT"){ R.mode = "local"; R.db = null; R.cloud = "out"; render(); } }).catch(() => {}); }
    const s = await withTimeout(CargaCloud.session(), 12000);
    if(!s){ R.cloud = "out"; render(); if(!sessionStorage.getItem("carga.askLogin")){ sessionStorage.setItem("carga.askLogin", "1"); openSheet({k:"login"}); } return; }
    R.cloud = "in"; R.email = s.user.email || ""; R.db = CargaCloud.db; R.uid = s.user.id;
    await syncDown();
    await syncFood().catch(e => console.warn(e));
    trLoadRemote(); exTrLoad();
    R.mode = "db"; upgrade(true);
    if(R.pushAll){ R.pushAll = false; saveCore(true); for(const k in W) saveW(W[k]); }
    render();
  }catch(e){ console.warn(e); R.cloud = "err"; render(); toast("Sem conexão com a nuvem. Salvo no aparelho."); }
}
async function syncDown(){
  const db = R.db;
  const [core, wl] = await Promise.all([withTimeout(db.doc(base()+"/carga").get(), 12000), withTimeout(db.collection(base()+"/lists/carga").get(), 12000)]);
  if(!core || !wl) throw new Error("timeout");
  const fromCache = core.metadata && core.metadata.fromCache;
  const remoteW = {}; wl.docs.forEach(d => { remoteW[d.id] = clone(d.data()); });
  if(core.exists){
    const rc = clone(core.data());
    const deleted = new Set([...(rc.deleted||[]), ...(S.deleted||[])]);
    let pushCore = false;
    if(R.fresh || !(S.upd > (rc.upd||0))){ const lp = S.photos; S = adopt(rc); for(const k in lp) if(lp[k] && lp[k].d && !S.photos[k]) S.photos[k] = lp[k]; }
    else pushCore = true;
    S.deleted = [...deleted];
    const merged = {}, toPush = [];
    for(const k in remoteW) if(!deleted.has(k)) merged[k] = remoteW[k];
    for(const k in W) if(!deleted.has(k) && !merged[k]){ merged[k] = W[k]; toPush.push(W[k]); }
    for(const k in remoteW) if(deleted.has(k)) db.doc(base()+"/lists/carga/"+k).delete().catch(()=>{});
    W = merged; HV++; lsSet("carga.core", S); lsSet("carga.w", W);
    R.mode = "db"; toPush.forEach(saveW); if(pushCore) saveCore(true);
  } else if(!fromCache){
    for(const k in remoteW) if(!W[k]) W[k] = remoteW[k];
    if(!S.migrated) await migrateLegacyRemote();
    R.pushAll = true;
  }
}

/* ---------- migrações ---------- */
function mapId(id){ if(LIB[id] || S.custom[id]) return id; if(OLD[id] && LIB[OLD[id]]) return OLD[id]; if(OLDNAMES[id]){ const [name,g,k,img] = OLDNAMES[id]; S.custom[id] = {id, name, g, k, t:"w", img}; return id; } return id; }
function upgrade(remote){
  let core = false;
  if(!S.v || S.v < 2){
    S.routines.forEach(r => (r.items||[]).forEach(x => { x.ex = mapId(x.ex); }));
    if(S.active) S.active.items.forEach(x => { x.ex = mapId(x.ex); x.sets.forEach(s => { if(s.wu){ s.k = "w"; delete s.wu; } }); });
    ["photos","cues"].forEach(k => { const o = {}; for(const id in S[k]) o[mapId(id)] = S[k][id]; S[k] = o; });
    const RM = {pull:"arc-0",push:"arc-1",legs:"arc-2",upper:"arc-3",lower:"arc-4"};
    S.routines.forEach(r => { if(RM[r.id]){ r.id = RM[r.id]; r.prog = "arc"; } });
    S.settings.schedule = (S.settings.schedule||[]).map(x => RM[x] || x);
    if(S.active && RM[S.active.rid]) S.active.rid = RM[S.active.rid];
    if(S.routines.some(r => r.prog === "arc")) S.prog = {id:"arc", next:0};
    if(S.settings.noLying == null) S.settings.noLying = true;
    S.v = 2; core = true;
  }
  if(!S.routines.length && !S.inited){ followProgram("arc", true); S.inited = true; core = true; }
  for(const id in W){
    const w = W[id]; let ch = false;
    (w.items||[]).forEach(x => { const n = mapId(x.ex); if(n !== x.ex){ x.ex = n; ch = true; } (x.sets||[]).forEach(s => { if(s.wu){ s.k = "w"; delete s.wu; ch = true; } }); });
    if(ch) saveW(w);
  }
  if(core){ if(remote) saveCore(true); else lsSet("carga.core", S); }
}
function findByName(name){ const n = norm(name); for(const id in LIB) if(norm(LIB[id].n) === n || norm(LIB[id].e) === n) return id; for(const k in OLDNAMES) if(norm(OLDNAMES[k][0]) === n) return mapId(k); for(const id in S.custom) if(norm(S.custom[id].name) === n) return id; return null; }
function ensureEx(name){ let id = findByName(name); if(!id){ id = "c"+uid(); S.custom[id] = {id, name, g:"Peito", k:"outro", t:/prancha/i.test(name)?"t":"w"}; } return id; }
function migrateFrom(oldPlan, oldLogs, oldImages){
  const map = {}, dayOf = {};
  if(oldPlan && oldPlan.days) oldPlan.days.forEach(d => { [d.exercises||[], d.reserve||[]].concat((d.workouts||[]).map(w => w.exercises||[])).forEach(l => l.forEach(e => {
    const nid = ensureEx(e.name); map[e.id] = nid; dayOf[e.id] = d.name;
    if(e.img && e.img.a && !S.photos[nid]) S.photos[nid] = {a:e.img.a};
    if(e.img && e.img.i && oldImages && oldImages[e.id] && !S.photos[nid]) S.photos[nid] = {d:oldImages[e.id], up:true};
  })); });
  const byDate = {}; (oldLogs||[]).forEach(m => (m.entries||[]).forEach(en => { (byDate[en.date] = byDate[en.date] || []).push(en); }));
  let count = 0;
  for(const date in byDate){
    const ens = byDate[date], unit = ens[0].unit || "lb", names = {};
    ens.forEach(en => { const n = dayOf[en.ex]; if(n) names[n] = (names[n]||0)+1; });
    const name = Object.keys(names).sort((a,b) => names[b]-names[a])[0] || "Treino";
    const [y,mo,da] = date.split("-").map(Number), start = new Date(y, mo-1, da, 18, 0).getTime(), items = [];
    ens.forEach(en => { const ex = map[en.ex] || ensureEx(en.name); let it = items.find(x => x.ex === ex); if(!it){ it = {ex, reps:"", sets:[]}; items.push(it); } (en.sets||[]).forEach(s => it.sets.push({w:conv(s.w||0, en.unit||unit, unit), r:s.r})); });
    const id = "m"+date.replace(/-/g,"");
    if(!W[id]){ W[id] = {id, rid:null, name, start, end:start+3600000, unit, items, imported:true}; count++; }
  }
  S.migrated = true; HV++; if(count) R.migratedCount = count;
}
async function migrateLegacyRemote(){
  try{
    const [p, logs, imgs] = await Promise.all([withTimeout(R.db.doc(base()+"/plan").get(), 8000), withTimeout(R.db.collection(base()+"/profile/logs").get(), 8000), withTimeout(R.db.collection(base()+"/profile/images").get(), 8000)]);
    const plan = p && p.exists ? clone(p.data()) : null, months = logs ? logs.docs.map(d => clone(d.data())) : [], images = {};
    if(imgs) imgs.docs.forEach(d => { images[d.id] = d.data().src; });
    if(plan || months.length) migrateFrom(plan, months, images); else S.migrated = true;
    for(const k in S.photos) if(S.photos[k].up) uploadDataUrl(k, S.photos[k].d);
  }catch(e){ console.warn(e); S.migrated = true; }
}

/* ===================== histórico e métricas ===================== */
const isWork = s => !(s.wu || s.k === "w");
let HC = {v:-1, map:{}};
function hist(){
  if(HC.v === HV) return HC.map;
  const map = {};
  Object.values(W).sort((a,b) => b.start - a.start).forEach(w => (w.items||[]).forEach(it => {
    const sets = (it.sets||[]).filter(s => isWork(s) && s.r);
    if(sets.length) (map[it.ex] = map[it.ex] || []).push({w, it, sets});
  }));
  HC = {v:HV, map}; return map;
}
const sessions = id => hist()[id] || [];
const sortedW = () => Object.values(W).sort((a,b) => b.start - a.start);
function setsSummary(ses, unit){ return ses.sets.map(s => (s.w ? fmt(conv(s.w, ses.w.unit, unit))+"×" : "") + fmt(s.r)).join(", "); }
function topW(ses, unit){ return Math.max(0, ...ses.sets.map(s => conv(s.w||0, ses.w.unit, unit))); }
function bestE1(ses, unit){ return Math.max(0, ...ses.sets.map(s => e1rm(conv(s.w||0, ses.w.unit, unit), s.r))); }
function isBW(id){ const H = sessions(id); return H.length ? H.every(s => s.sets.every(x => !x.w)) : (EX(id).t === "bw" || EX(id).t === "t"); }
function metric(id, ses, unit){ return isBW(id) ? Math.max(...ses.sets.map(x => x.r)) : bestE1(ses, unit); }
function metricLbl(id){ return isBW(id) ? (EX(id).t === "t" ? "melhor tempo (s)" : "máx. reps") : "1RM estimado"; }
function volume(w, unit){ let v = 0; (w.items||[]).forEach(x => x.sets.forEach(s => { if(isWork(s)) v += conv(s.w||0, w.unit, unit||w.unit)*(s.r||0); })); return v; }
function setCount(w){ let n = 0; (w.items||[]).forEach(x => x.sets.forEach(s => { if(isWork(s)) n++; })); return n; }
function musclesOf(ws){ const c = {}; GRPS.forEach(g => c[g] = 0); ws.forEach(w => (w.items||[]).forEach(x => { const n = x.sets.filter(isWork).length, g = groupsOf(EX(x.ex)); for(const k in g) if(c[k] != null) c[k] += n*g[k]; })); return c; }
function inc(){ return S.settings.unit === "kg" ? (+S.settings.incKg || 2.5) : (+S.settings.incLb || 5); }

/* ===================== sugestão de progressão ===================== */
function suggest(exId, reps, unit){
  const e = EX(exId), [lo, hi] = range(reps), H = sessions(exId), step = inc();
  if(String(reps).toUpperCase() === "AMRAP"){ const l = H[0]; return {kind:"hold", w: l ? topW(l, unit) || null : null, r:"", txt: l ? `Max reps. Last time: ${setsSummary(l, unit)}.` : "As many reps as you can with good form."}; }
  if(!H.length){
    const sib = Object.keys(hist()).find(id => id !== exId && ((e.v && EX(id).v === e.v) || (e.p[0] && EX(id).p[0] === e.p[0] && EX(id).f === e.f)));
    let txt = e.t === "t" ? `First time. Aim for ${lo} to ${hi} seconds.` : `First time. Pick a weight that leaves 2 reps in reserve at ${lo}${hi!==lo?" to "+hi:""} reps.`;
    if(sib) txt += ` Similar: ${EX(sib).name}, ${setsSummary(sessions(sib)[0], unit)}.`;
    return {kind:"new", w:null, r:lo, txt};
  }
  const last = H[0], ws = last.sets, lw = topW(last, unit), sum = setsSummary(last, unit);
  const rirOk = ws.every(s => s.rir == null || s.rir >= 1);
  const allTop = ws.length && ws.every(s => s.r >= hi) && rirOk;
  const lowNow = ws.some(s => s.r < lo), lowPrev = H[1] && H[1].sets.some(s => s.r < lo) && Math.abs(topW(H[1], unit) - lw) < .01;
  const maxR = Math.max(...ws.map(s => s.r));
  if(e.t === "t"){ if(allTop) return {kind:"up", w:lw||null, r:hi+5, txt:`You hit ${hi}s on every set. Try <b>${hi+5}s</b>.`}; return {kind:"hold", w:lw||null, r:Math.min(hi, maxR+5), txt:`Last: ${sum}. Try ${Math.min(hi, maxR+5)}s.`}; }
  if(e.t === "as"){ if(allTop){ const nw = Math.max(0, roundTo(lw - step, step)); return {kind:"up", w:nw, r:lo, txt:`Less assistance: <b>${fmt(nw)} × ${lo}</b>. Last: ${sum}.`}; } return {kind:"hold", w:lw, r:Math.min(hi, ws[0].r+1), txt:`Same assistance, try ${Math.min(hi, ws[0].r+1)} reps. Last: ${sum}.`}; }
  if(allTop){
    if(e.t === "bw" && !lw) return {kind:"up", w:null, r:hi, txt:`You hit ${hi} on every set. Time to <b>add weight</b> with a belt or by holding a dumbbell.`};
    const nw = roundTo(lw + step, step);
    return {kind:"up", w:nw, r:lo, txt:`Go up to <b>${fmt(nw)} × ${lo}</b>. You did ${sum} with reps to spare.`};
  }
  if(lowNow && lowPrev && lw){ const nw = roundTo(lw*.9, step); return {kind:"down", w:nw, r:lo, txt:`Two sessions under ${lo} reps. Drop to <b>${fmt(nw)}</b> and build back up.`}; }
  const tr = Math.min(hi, ws[0].r + 1);
  return {kind:"hold", w:lw || null, r:tr, txt:`Same weight, try <b>${tr} reps</b>. Last: ${sum}.`};
}

/* ===================== programas ===================== */
const PROGS = window.PROGRAMS || [];
const PCOL = {Hipertrofia:"#e8501a",Força:"#c62a3b",Iniciante:"#0f8a7a","Em casa":"#5b5bd6",Glúteos:"#c2367f",Braços:"#b45309",Abdômen:"#2563eb",Ombros:"#7c3aed",Costas:"#0e7490",Peito:"#b91c1c",Pernas:"#15803d",Rápido:"#0369a1",Condicionamento:"#0d9488"};
const PHUES = ["#e8501a","#c62a3b","#0f8a7a","#5b5bd6","#c2367f","#b45309","#2563eb","#7c3aed","#0e7490","#15803d"];
const pcol = p => p.id === "arc" ? "#e8501a" : PHUES[Math.max(0, PROGS.indexOf(p)) % PHUES.length];
function subLying(ex){ if(S.settings.noLying && LIB[ex] && LIB[ex].ly) return (window.SUBS||{})[ex] || "chest-press-machine"; return ex; }
function dayItems(day){ return parseItems(day[2]).map(x => Object.assign(x, {ex: subLying(x.ex), orig: subLying(x.ex) !== x.ex ? x.ex : undefined})); }
function followProgram(pid, quiet){
  const p = PROGS.find(x => x.id === pid); if(!p) return;
  const ids = p.days.map((d,i) => { const id = p.id+"-"+i; S.routines = S.routines.filter(r => r.id !== id); S.routines.push({id, name:d[0], focus:d[1], prog:p.id, items:dayItems(d).map(({ex,n,reps,rest}) => ({ex,n,reps,rest}))}); return id; });
  if(!p.addon && !p.single){ S.settings.schedule = (p.sched||[]).map(i => i >= 0 ? ids[i] : null); S.prog = {id:p.id, next:0, start:Date.now()}; }
  if(!quiet){ saveCore(true); toast(p.single ? "Treino salvo em Meus treinos" : p.addon ? "Treinos adicionados em Meus treinos" : "Programa ativado. Sua semana foi montada."); }
}
function todayRoutine(){ const di = (new Date().getDay()+6)%7; return S.routines.find(r => r.id === S.settings.schedule[di]) || null; }

/* ===================== treino ativo ===================== */
function startWorkout(rid, fromDay){
  if(S.active){ ui.open = true; render(); return; }
  let r = S.routines.find(x => x.id === rid), items = [], name = "Treino livre";
  if(fromDay){ items = fromDay.items; name = fromDay.name; }
  else if(r){ items = r.items; name = r.name; }
  S.active = {id:uid(), rid: r ? r.id : null, name, start:Date.now(), unit:S.settings.unit, restEnd:0, restDur:0,
    items: items.map(x => ({ex:x.ex, reps:x.reps, rest:x.rest || S.settings.rest, sg:x.sg||null, sets:Array.from({length:x.n||3}, () => ({w:"", r:"", done:false}))}))};
  ui.open = true; ui.stack = []; ui.sheet = null; saveCore(true); render();
  if(!items.length) openPick({mode:"addActive"});
}
function placeholder(item, j, sug){
  const s = item.sets[j];
  if(s.k === "w") return {w: sug.w ? roundTo(sug.w*.5, inc()) : "", r:10};
  const before = item.sets.slice(0, j).filter(x => x.k !== "w" && x.w !== "").pop();
  if(before) return {w:num(before.w), r: s.k === "d" ? "" : (num(before.r) || sug.r)};
  return {w: sug.w == null ? "" : sug.w, r:sug.r};
}
function tick(i, j){
  const a = S.active, item = a.items[i], s = item.sets[j];
  if(s.done){ s.done = false; saveCore(); renderWork(); return; }
  const sug = suggest(item.ex, item.reps, a.unit), ph = placeholder(item, j, sug);
  if(s.w === "" && ph.w !== "" && ph.w != null) s.w = String(ph.w);
  if(s.r === "" && ph.r) s.r = String(ph.r);
  if(!num(s.r)){ toast(EX(item.ex).t === "t" ? "Coloque os segundos" : "Coloque as repetições"); return; }
  s.done = true; s.at = Date.now(); unlockAudio(); buzz(12); try{ livePR(i, j); }catch(e){ console.warn(e); }
  const next = a.items[i+1];
  if(item.sg && next && next.sg === item.sg){ toast("Superset: now " + EX(next.ex).name); a.restEnd = 0; }
  else startRest(s.k === "w" ? Math.min(60, item.rest || S.settings.rest) : (item.rest || S.settings.rest));
  saveCore(); renderWork();
}
function startRest(sec){ const a = S.active; if(!sec) return; a.restDur = sec; a.restEnd = Date.now() + sec*1000; a.restRang = false; drawRest(); }
function finishWorkout(){
  const a = S.active;
  const items = a.items.map(x => ({ex:x.ex, reps:x.reps, sg:x.sg||undefined, note:x.note||undefined,
    sets:x.sets.filter(s => s.done && num(s.r)).map(s => { const o = {w:num(s.w)||0, r:num(s.r)}; if(s.rir != null) o.rir = s.rir; if(s.k && s.k !== "n") o.k = s.k; return o; })})).filter(x => x.sets.length);
  if(!items.length){ toast("Nenhuma série marcada. Use Descartar para sair."); return; }
  const w = {id:a.id, rid:a.rid, name:a.name, start:a.start, end:Date.now(), unit:a.unit, items};
  const prs = [];
  items.forEach(x => {
    const prev = sessions(x.ex); if(!prev.length) return;
    const ws = x.sets.filter(isWork), nm = EX(x.ex).name;
    if(isBW(x.ex) && !ws.some(s => s.w)){ const pr = Math.max(...prev.map(p => Math.max(...p.sets.map(s => s.r)))), nr = Math.max(0, ...ws.map(s => s.r)); if(nr > pr) prs.push([nm, `${fmt(nr)} reps`]); return; }
    const pe = Math.max(...prev.map(p => bestE1(p, a.unit))), pw = Math.max(...prev.map(p => topW(p, a.unit)));
    const ne = Math.max(0, ...ws.map(s => e1rm(s.w, s.r))), nw = Math.max(0, ...ws.map(s => s.w));
    if(nw > pw && nw > 0) prs.push([nm, `maior carga, ${fmt(nw)} ${a.unit}`]);
    else if(ne > pe + .01) prs.push([nm, `1RM estimado ${fmt(ne)} ${a.unit}`]);
  });
  const r = a.rid && S.routines.find(x => x.id === a.rid);
  let changed = false;
  if(r){ const sig = it => it.map(x => x.ex+"/"+(x.n || x.sets.length)).join(","); changed = sig(r.items) !== sig(a.items); }
  if(S.prog && r && r.prog === S.prog.id){ const p = PROGS.find(x => x.id === S.prog.id); if(p){ const idx = +(r.id.split("-").pop()); if(!isNaN(idx)) S.prog.next = (idx+1) % p.days.length; } }
  w.recs = recordsOf(a.items.map(x => ({ex:x.ex, sets:x.sets.filter(s => s.done)})), a.unit, w.id);
  saveW(w);
  ui.summary = {w, prs, changed, rid: r ? r.id : null, items:a.items.map(x => ({ex:x.ex, n:x.sets.length, reps:x.reps, rest:x.rest, sg:x.sg||undefined}))};
  S.active = null; ui.open = false; ui.confirm = null; saveCore(true);
  ui.sheet = null; ui.stack = [{k:"celebrate", v:w.id}]; render(); setTimeout(() => { confetti(); buzz([30,40,60]); }, 250);
}
function discardWorkout(){ S.active = null; ui.open = false; ui.confirm = null; saveCore(true); toast("Treino descartado"); render(); }

/* som */
let AC = null;
function unlockAudio(){ try{ if(!AC){ const C = window.AudioContext || window.webkitAudioContext; if(C) AC = new C(); } if(AC && AC.state === "suspended") AC.resume(); }catch(e){} }
function beep(){
  if(!S.settings.sound) return;
  try{ if(AC) [0,.22,.44].forEach(t => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = t > .4 ? 1320 : 880; g.gain.setValueAtTime(.0001, AC.currentTime+t); g.gain.exponentialRampToValueAtTime(.3, AC.currentTime+t+.02); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime+t+.18); o.connect(g); g.connect(AC.destination); o.start(AC.currentTime+t); o.stop(AC.currentTime+t+.2); }); }catch(e){}
  try{ navigator.vibrate && navigator.vibrate([200,100,200]); }catch(e){}
}

/* ===================== mapa muscular ===================== */
const FRONT = {
  "Trapézio":["M42,30 L48,29 L48,33 L38,35 Z"], "Ombros":["M29,37 Q35,32 40.5,35.5 Q37.5,44 30,48 Q27,43 29,37 Z"],
  "Peito":["M41,36.5 Q46,34.5 49.5,36.5 L49.5,51 Q43,54.5 37.5,50 Q35.5,43 41,36.5 Z"], "Bíceps":["M27.5,49 Q31.5,47.5 31.5,53 L29.5,64 Q25.5,66 23.5,63 L24.3,54 Q25,50 27.5,49 Z"],
  "Antebraço":["M22.5,68 Q26.5,67 26.5,71 L21.2,89 Q18.3,90.5 17.3,88 L19.3,74 Z"], "Abdômen":["M44.2,54 L49.5,54 L49.5,90 L45,88 Q43,72 44.2,54 Z","M36.8,54 L43,55.5 Q42.2,72 44,88 L38.4,85 Q35.6,70 36.8,54 Z"],
  "Quadríceps":["M37,106 Q43,103.5 47,109.5 Q48.2,130 46.2,148 Q41,152 38,148 Q34,128 37,106 Z"], "Adutores":["M47.6,108 L50,108 L50,128 Q48.2,126 47.6,118 Z"],
  "Panturrilha":["M38.4,160 Q42,157 45.2,161 Q46.2,176 44,188 L40.2,188 Q37.2,176 38.4,160 Z"]
};
const BACK = {
  "Trapézio":["M50,27.5 L50,62 Q45.5,56 42.5,46 L36,36 Q44,33 50,27.5 Z"], "Ombros":["M29,37 Q35,32 40,35.5 Q37,44 30,48 Q27,43 29,37 Z"],
  "Costas":["M37,42.5 Q42,48 46,56 L47.3,78 Q41,78 37.2,70 Q34.3,56 37,42.5 Z"], "Lombar":["M43.4,80 L50,80 L50,96 L42.8,96 Z"],
  "Tríceps":["M28,47 Q32,48 31.5,54 L29.5,64 Q25.5,66 23.5,62 L24.3,52 Q25,48 28,47 Z"], "Antebraço":["M22.5,68 Q26.5,67 26.5,71 L21.2,89 Q18.3,90.5 17.3,88 L19.3,74 Z"],
  "Glúteos":["M36,98 Q43,95 50,100 L50,116 Q43,121 37,116.5 Q34,108 36,98 Z"], "Posterior":["M37,119.5 Q43,122.5 48.5,119.5 Q48.5,134 46.3,148 Q41,152 38,148 Q35,134 37,119.5 Z"],
  "Panturrilha":["M38.2,155 Q42.3,152 46.2,156.5 Q47.4,170 44.3,183 L40.2,183 Q36.4,170 38.2,155 Z"]
};
const SIL = ["M50,30 L40,31 Q31,33 28,40 L27,52 Q30,70 34,92 L36,104 L50,106 Z","M28,38 Q21,42 20.2,52 L19.2,66 Q22,70 26,68 L30.5,54 Z","M19.2,66 L15.2,90 Q17,94 21,92 L26.2,70 Z","M36,102 Q33,128 36,150 L37,160 Q35,176 38,196 L46,196 Q46.2,176 46.2,160 L48,150 Q50,128 50,106 Z","M37.2,196 L46.8,196 L48,202 L35,202 Z"];
let PAL = null;
function palette(){
  if(PAL && PAL.t === document.documentElement.dataset.theme + matchMedia("(prefers-color-scheme: dark)").matches) return PAL;
  const el = document.createElement("i"); document.body.appendChild(el);
  const rd = v => { el.style.color = `var(${v})`; const m = getComputedStyle(el).color.match(/[\d.]+/g) || [0,0,0]; return m.slice(0,3).map(Number); };
  PAL = {acc:rd("--acc"), mus:rd("--mus"), sil:rd("--sil"), mut:rd("--mut"), ink:rd("--ink"), t:document.documentElement.dataset.theme + matchMedia("(prefers-color-scheme: dark)").matches};
  el.remove(); return PAL;
}
const rgb = a => `rgb(${a.map(Math.round).join(",")})`;
const mix = (a, b, t) => a.map((v,i) => v + (b[i]-v)*t);
function bodySVG(vals, opt){
  opt = opt || {}; const P = opt.pal || palette();
  const max = Math.max(opt.scale || 1, ...Object.values(vals));
  const fill = g => { const v = vals[g] || 0; return v > 0 ? rgb(mix(P.mus, P.acc, .25 + .75*Math.min(1, v/max))) : rgb(P.mus); };
  const fig = (map, dx, label) => {
    const side = sh => sh.map(d => `<path d="${d}"/>`).join("");
    let s = `<g transform="translate(${dx},0)"><g fill="${rgb(P.sil)}"><ellipse cx="50" cy="15" rx="9.5" ry="11.5"/><rect x="45" y="23" width="10" height="9" rx="3"/>${side(SIL)}<g transform="matrix(-1 0 0 1 100 0)">${side(SIL)}<ellipse cx="17" cy="97" rx="3.8" ry="5.5"/></g><ellipse cx="17" cy="97" rx="3.8" ry="5.5"/></g>`;
    for(const g in map){ const f = fill(g); s += `<g fill="${f}" data-g="${esc(g)}">${side(map[g])}<g transform="matrix(-1 0 0 1 100 0)">${side(map[g])}</g></g>`; }
    if(opt.labels !== false) s += `<text x="50" y="214" text-anchor="middle" font-size="8" font-family="Inter,system-ui,sans-serif" fill="${rgb(P.mut)}">${label}</text>`;
    return s + `</g>`;
  };
  return `<svg class="body" viewBox="0 0 215 220" role="img" aria-label="${esc(opt.aria || "Mapa muscular")}" xmlns="http://www.w3.org/2000/svg">${fig(FRONT, 2, "Frente")}${fig(BACK, 113, "Costas")}</svg>`;
}

/* ===================== interface (estilo Lyfta) ===================== */
Object.assign(IC, {
  bm:'<path d="M7 4h10v16l-5-3.5L7 20z"/>', filter:'<path d="M4 6h16M7 12h10M10 18h4"/>', cal:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M4.2 7.5l2.2 1.3M17.6 15.2l2.2 1.3M4.2 16.5l2.2-1.3M17.6 8.8l2.2-1.3"/>', grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  listi:'<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', send:'<path d="M5 12l14-7-5 14-2.5-5.5z"/>', stop:'<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
  chev:'<path d="M9 6l6 6-6 6"/>', chevd:'<path d="M6 9l6 6 6-6"/>', spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>', dumb:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  user:'<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.4-3.8 4.2-5.6 7.5-5.6s6.1 1.8 7.5 5.6"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5H4v12h4"/>', ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
});
const MIMG = {"Peito":"pectoralis-major","Costas":"latissimus-dorsi","Ombros":"lateral-deltoid","Trapézio":"trapezius","Bíceps":"biceps-brachii","Tríceps":"triceps-brachii","Antebraço":"forearm-flexors","Abdômen":"rectus-abdominis","Lombar":"erector-spinae","Glúteos":"gluteus-maximus","Quadríceps":"quadriceps","Posterior":"hamstrings","Adutores":"adductors","Panturrilha":"gastrocnemius"};
const EQIMG = {barra:"barbell",halter:"dumbbell",cabo:"cable",maquina:"chest-press-machine",smith:"smith-machine",ez:"ez-bar",kettlebell:"kettlebell",corpo:"pull-up-bar",elastico:"resistance-band",outro:"stability-ball"};
const mimg = g => MIMG[g] ? `mus/${MIMG[g]}.webp` : "";
const SHORT = {wglute4:"Glutes and legs",wfb3:"Full body starter",wlower5:"Lower focus 5 days",wstr3:"Strength basics",whome3:"Home glutes","w-glute30":"Glute burner","w-upper40":"Upper sculpt",arc:"Meu plano ARC",ppl6:"PPL 6 dias",ppl3:"PPL 3 dias",ul4:"Upper Lower",fb3:"Full body",sl5x5:"5 x 5",str4:"Força 4 dias",tiers:"T1 T2 T3",gvt:"10 x 10",phul:"Força + massa",bro5:"5 dias split",arnold:"Split Arnold",glute3:"Glúteos",machines:"Só máquinas",home:"Em casa",calis:"Calistenia",core:"Core",arms:"Braços",
  "w-full30":"30 min","w-shoulders":"Ombros 3D","w-back":"Costas largas","w-chest":"Peito sem supino","w-quads":"Quadríceps","w-post":"Posterior","w-arms":"Pump de braço","w-core15":"Core 15","w-forearm":"Antebraço","w-cardio":"Cardio leve"};
const POSTER_BG = ["#b8321f","#20242c","#5a1f8a","#0f5f55","#7a1d2e","#1c3f7a","#8a4b12","#2c2c2e","#14532d","#831843"];
const pbg = p => POSTER_BG[Math.max(0, PROGS.indexOf(p)) % POSTER_BG.length];
function firstEx(p){ return p.days.map(d => subLying(parseItems(d[2])[0].ex)); }
function poster(p, tag){ return `<div class="poster" style="--c1:${pbg(p)}"><div class="art">${art(firstEx(p).slice(0,1))}</div>${tag ? `<span class="tg">${esc(tag)}</span>` : ""}<b>${esc(SHORT[p.id] || p.name)}</b><i>${esc((p.goal||[])[0] || "")}</i></div>`; }
function initial(){ return esc((S.name || "V").slice(0,1).toUpperCase()); }
function streak(){
  const tgt = Math.max(1, +S.settings.target || 3), ws = weekStart().getTime(), by = {};
  Object.values(W).forEach(w => { const k = weekStart(w.start).getTime(); by[k] = (by[k]||0)+1; });
  let n = 0, k = ws; if((by[k]||0) >= tgt) n++;
  k -= 7*864e5; while((by[k]||0) >= 1 && (by[k]||0) >= tgt){ n++; k -= 7*864e5; }
  return n;
}
function recovery(){
  const now = Date.now(), f = {}, last = {}; GRPS.forEach(g => { f[g] = 0; last[g] = 0; });
  Object.values(W).forEach(w => { const h = (now - (w.end||w.start))/36e5; (w.items||[]).forEach(x => { const n = x.sets.filter(isWork).length, gs = groupsOf(EX(x.ex)); for(const g in gs){ if(f[g] == null) continue; if(w.start > last[g]) last[g] = w.start; const k = Math.max(0, 1 - h/72); f[g] += n*gs[g]*11*k; } }); });
  const out = {}; GRPS.forEach(g => out[g] = Math.max(0, Math.round(100 - Math.min(100, f[g]))));
  out._avg = Math.round(GRPS.reduce((t,g) => t + out[g], 0)/GRPS.length); out._last = last; return out;
}
const pctCls = v => v >= 80 ? "" : v >= 50 ? "mid" : "low";
function ago(ms){ if(!ms) return "No recent exercises"; const h = (Date.now()-ms)/36e5; if(h < 24) return "Trained "+Math.max(1, Math.round(h))+" h ago"; const d = Math.round(h/24); return "Trained "+d+(d===1?" day":" days")+" ago"; }
function durTxt(ms){ const m = Math.round(ms/60000); if(m < 1) return "0s"; const h = Math.floor(m/60); return h ? `${h}h ${m%60}m` : `${m}m`; }
function estMin(items){ return Math.round(items.reduce((t,x) => t + (x.n||3)*(40 + (x.rest||S.settings.rest)), 0)/60); }
function prog(){ return S.prog && PROGS.find(p => p.id === S.prog.id); }
function progWeek(){ const p = prog(); if(!p || !S.prog.start) return null; return Math.max(1, Math.floor((weekStart().getTime() - weekStart(S.prog.start).getTime())/(7*864e5)) + 1); }
const doneDays = () => { const o = {}; Object.values(W).forEach(w => { const k = dkey(new Date(w.start)); (o[k] = o[k] || []).push(w); }); return o; };

function render(){
  applyLook();
  syncMyProgs();
  { const want = LANG() === "en" ? "en" : "pt-BR"; if(document.documentElement.lang !== want){ applyLangArrays(); setTimeout(trStart, 0); } }
  if(S.prog && !S.prog.start) fixProg();
  if(S.nutri && S.nutri.prof && !S.profMig) migrateProfile();
  const tabs = $("tabs");
  tabs.querySelectorAll("button[data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === ui.tab));
  const app = $("app"), y = window.scrollY;
  const V = {home:viewHome, explore:viewExplore, workout:viewWorkout, diet:viewDiet, library:viewLibrary, you:viewYou};
  app.innerHTML = (V[ui.tab] || viewHome)();
  const vk = ui.tab+"|"+(ui.tab === "you" ? ui.utab : "")+"|"+(ui.tab === "explore" ? ui.xsub : "")+"|"+(ui.tab === "diet" ? ui.fday : "");
  if(vk !== lastView){ lastView = vk; animateIn(app); }
  window.scrollTo(0, y);
  const fab = $("fab");
  const showFab = ui.tab === "workout" || (!!S.active && ui.tab !== "home");
  fab.hidden = !showFab || ui.open;
  fab.classList.toggle("live", !!S.active);
  fab.dataset.a = S.active ? "open" : "start"; fab.dataset.v = "";
  fab.innerHTML = S.active ? `${ico("play")} ${esc(S.active.name)} · <span id="fabt">${mmss((Date.now()-S.active.start)/1000)}</span>` : `${ico("play")} Começar treino vazio`;
  renderPage(); renderWork(); renderSheet(); drawCharts();
}
function topbar(center, right, left){ return `<div class="top">${left != null ? left : `<button class="av" data-a="tab" data-v="you" aria-label="Você">${initial()}</button>`}<div class="${center && center.startsWith("<") ? "mid" : "mid"}">${center||""}</div>${right||""}</div>`; }

/* ---------- Início ---------- */
function greet(){ const h = new Date().getHours(); return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; }
function spark(vals){
  if(vals.length < 2) return "";
  const w = 120, h = 40, mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1;
  const pts = vals.map((v,i) => `${(i/(vals.length-1)*w).toFixed(1)},${(h - 4 - (v-mn)/rg*(h-8)).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function heroToday(){
  const r = todayRoutine(), dd = doneDays()[dkey()], rec = recovery();
  if(dd) return `<div class="hero2" style="--c1:#14532d"><div class="art">${art([(dd[0].items[0]||{}).ex])}</div><span class="tg">Feito hoje</span><b>${esc(dd[0].name)}</b><p>${durTxt(dd[0].end-dd[0].start)} · ${setCount(dd[0])} séries · ${fmtK(volume(dd[0]))} ${esc(dd[0].unit)}</p><button class="btn w sm" data-a="push" data-k="workout" data-v="${esc(dd[0].id)}">Ver treino</button></div>`;
  if(r) return `<div class="hero2"><div class="art">${art([(r.items[0]||{}).ex])}</div><span class="tg">Treino de hoje</span><b>${esc(r.name)}</b><p>${r.items.length} exercícios · ~${durTxt(estMin(r.items)*60000)}${r.focus ? " · "+esc(r.focus) : ""}</p><div class="row"><button class="btn w" data-a="start" data-v="${esc(r.id)}">${ico("play")} Começar</button><button class="btn glass" data-a="push" data-k="routine" data-v="${esc(r.id)}">Ver exercícios</button></div></div>`;
  if(S.routines.length) return `<div class="hero2" style="--c1:#1c3f7a"><span class="tg">Hoje</span><b>Dia de descanso</b><p>Seus músculos estão ${rec._avg}% recuperados. Descanso também é treino.</p><div class="row"><button class="btn w sm" data-a="start" data-v="">${ico("play")} Treino livre</button><button class="btn glass sm" data-a="push" data-k="planner">Planejar semana</button></div></div>`;
  return `<div class="hero2"><span class="tg">Comece aqui</span><b>Escolha um programa</b><p>Siga um plano pronto e o app monta sua semana.</p><button class="btn w sm" data-a="tab" data-v="explore">Explorar programas</button></div>`;
}
function homeDiet(){
  const t = tot(fday(dkey()).items), g = goals();
  if(!g && !t.kcal) return `<div class="card hd"><div class="row" style="flex-wrap:nowrap;gap:14px"><span class="hicon">${ico("food")}</span><div class="grow"><b>Comece a registrar a dieta</b><div class="sub">Tire foto do prato e a IA calcula calorias e proteína.</div></div></div><div class="row" style="margin-top:12px"><button class="btn w sm grow" data-a="fphoto" data-v="plate">${ico("camera")} Foto do prato</button><button class="btn sm grow" data-a="goalsSheet">Definir metas</button></div></div>`;
  return `<button class="card hd" data-a="tab" data-v="diet" style="display:block;width:100%;border:0;text-align:left;color:var(--ink)"><div class="row" style="justify-content:space-between"><b>Dieta de hoje</b>${ico("chev")}</div><div class="row" style="flex-wrap:nowrap;gap:14px;margin-top:8px">${calRing(t, g, 96)}<div class="grow">${macroBars(t, g, true)}</div></div></button>`;
}
function homeWeek(){
  const ws = weekStart(), dd = doneDays(), today = dkey(); let nw = 0, nf = 0;
  const cells = DAYS.map((d,i) => { const day = new Date(ws); day.setDate(ws.getDate()+i); const k = dkey(day), w = !!dd[k], f = !!((F[k]||{}).items||[]).length, pl = !!S.settings.schedule[i]; if(w) nw++; if(f) nf++;
    return `<div class="hw ${k===today?"td":""}"><small>${d.slice(0,1)}</small><span class="${w?"w":pl&&k<today?"miss":pl?"pl":""}">${w ? ico("check") : day.getDate()}</span><i class="${f?"on":""}"></i></div>`; }).join("");
  const tgt = S.settings.schedule.filter(Boolean).length || S.settings.target;
  return `<div class="card"><div class="row" style="justify-content:space-between"><b>Esta semana</b><span class="sub">${nw}/${tgt} treinos · ${nf} dias de dieta</span></div><div class="hweek">${cells}</div><div class="row sub" style="gap:14px;font-size:.74rem"><span><i class="lg w"></i>treino feito</span><span><i class="lg pl"></i>planejado</span><span><i class="lg f"></i>dieta registrada</span></div></div>`;
}
function viewHome(){
  const unit = S.settings.unit, B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1), cur = B.length ? conv(B[B.length-1].w, B[B.length-1].u, unit) : null, b30 = bwAt(30), rec = recovery(), st = streak(), ws = sortedW();
  const right = `<button class="ib" data-a="push" data-k="coach" aria-label="Coach com IA">${ico("spark")}</button><button class="ib" data-a="push" data-k="settings" aria-label="Ajustes">${ico("gear")}</button>`;
  let out = `<div class="top"><button class="av" data-a="tab" data-v="you">${initial()}</button><div class="grow"><h1 style="font-size:1.3rem">${greet()}${S.name ? ", "+esc(S.name.split(" ")[0]) : ""}</h1><div class="sub">${esc(dayLabel(Date.now()).replace(/^./, c => c.toUpperCase()))}</div></div>${right}</div>`;
  if(S.active) out += `<button class="live" data-a="open">${ico("play")}<span class="grow"><b>${esc(S.active.name)}</b> em andamento</span><span id="fabt2">${mmss((Date.now()-S.active.start)/1000)}</span></button>`;
  out += heroToday() + (profileComplete() ? "" : `<button class="card nudge" data-a="profSheet"><span class="hicon">${ico("user")}</span><span class="grow"><b>Complete seu perfil</b><span class="sub">Idade, altura e peso ajustam suas metas de dieta e o coach.</span></span>${ico("chev")}</button>`) + homeDiet();
  out += `<div class="qa"><button data-a="fphoto" data-v="plate"><span>${ico("camera")}</span>Foto do prato</button><button data-a="start" data-v=""><span>${ico("dumb")}</span>Treino livre</button><button data-a="bwSheet"><span>${ico("scale")}</span>Pesar</button><button data-a="push" data-k="coach"><span>${ico("spark")}</span>Coach IA</button></div>`;
  out += weeklySnap() + homeWeek();
  out += `<div class="ins"><button class="card" data-a="push" data-k="recovery" style="border:0;color:var(--ink);text-align:left;display:block"><span class="sub">Recuperação</span><div class="row" style="flex-wrap:nowrap;margin-top:8px"><span class="ringsm" style="--p:${rec._avg}"><span>${rec._avg}%</span></span><span class="sub" style="font-size:.76rem">${esc(lowest(rec))}</span></div></button>
    <div class="card" style="text-align:left;display:block"><span class="sub">Sequência</span><div class="row" style="flex-wrap:nowrap;margin-top:8px"><svg viewBox="0 0 24 24" class="ic" style="width:34px;height:34px;color:${st?"var(--acc)":"var(--mut)"}">${IC.flame}</svg><div><b class="big" style="font-size:1.5rem">${st}</b><div class="sub" style="font-size:.76rem">${st===1?"semana":"semanas"} na meta</div></div></div></div></div>`;
  out += `<button class="card" data-a="youMe" style="display:flex;width:100%;border:0;color:var(--ink);text-align:left;align-items:center;gap:12px;margin-top:12px"><div class="grow"><span class="sub">Peso corporal</span><div class="big" style="font-size:1.5rem">${cur != null ? dual(cur, unit) : "Sem registro"}</div><div class="sub">${cur != null && b30 != null ? (cur-b30 >= 0 ? "+" : "")+fmt(cur-b30)+" "+unit+" em 30 dias" : "Toque para ver medidas"}</div></div>${spark(B.slice(-12).map(b => conv(b.w, b.u, unit)))}</button>`;
  out += `<div class="sec"><h2>Atividade recente</h2>${ws.length ? `<button class="link" data-a="youHist">Ver tudo</button>` : ""}</div>`;
  if(!ws.length) out += `<div class="skel"><div class="row"><i style="width:40px;height:40px;border-radius:50%;margin:0"></i><i style="width:40%"></i></div><i style="height:70px;margin-top:14px"></i></div><p class="mut" style="text-align:center">Quando você terminar um treino, ele aparece aqui.</p>`;
  else out += ws.slice(0, 2).map(feedCard).join("");
  return out;
}
function lowest(rec){ const L = GRPS.filter(g => rec[g] < 80).sort((a,b) => rec[a]-rec[b]); return L.length ? "Ainda cansados: "+L.slice(0,2).join(", ") : "Tudo pronto para treinar"; }
function feedCard(w){
  const unit = S.settings.unit;
  const ex = (w.items||[]).slice(0, 4).map(x => { const ws = x.sets.filter(isWork); const b = ws.reduce((a,s) => e1rm(s.w,s.r) >= e1rm(a.w||0,a.r||0) ? s : a, ws[0] || {}); return `<div class="row" style="gap:10px;margin:7px 0;flex-wrap:nowrap">${thumb(x.ex,"sm")}<span class="grow" style="font-size:.9rem">${x.sets.length} ${x.sets.length===1?"série":"séries"} · ${esc(EX(x.ex).name)}</span><span class="sub" style="white-space:nowrap">${b && b.r ? (b.w ? fmt(conv(b.w,w.unit,unit))+" × " : "")+fmt(b.r) : ""}</span></div>`; }).join("");
  return `<button class="feed" data-a="push" data-k="workout" data-v="${esc(w.id)}"><div class="row" style="flex-wrap:nowrap"><span class="av">${initial()}</span><div class="grow"><b style="font-size:.92rem">${esc(S.name || "Você")}</b><div class="sub">${esc(dayLabel(w.start))}</div></div></div>
    <b style="display:block;font-size:1.15rem;margin-top:10px">${esc(w.name)}</b>
    <div class="st"><div>Tempo<b>${w.imported ? "–" : durTxt(w.end - w.start)}</b></div><div>Volume<b>${fmtK(volume(w, unit))} ${unit}<small class="du2">${fmtK(unit === "kg" ? volume(w, unit)*2.20462 : volume(w, unit)/2.20462)} ${unit === "kg" ? "lb" : "kg"}</small></b></div><div>Séries<b>${setCount(w)}</b></div>${(Array.isArray(w.recs) ? w.recs.length : w.recs) ? `<div>Recordes<b class="crown">${ico("crown")} ${Array.isArray(w.recs) ? w.recs.length : w.recs}</b></div>` : ""}</div>${ex}${w.items.length > 4 ? `<div class="sub" style="margin-top:4px">+ ${w.items.length-4} exercícios</div>` : ""}</button>`;
}

/* ---------- Explorar ---------- */
function pcard(p, tag){ return `<button class="pc" data-a="push" data-k="program" data-v="${esc(p.id)}">${poster(p, tag)}<div class="nm">${esc(p.name)}</div><div class="mt">${p.single ? "Treino avulso · "+esc(p.dur) : p.dpw+" dias por semana · "+esc(p.level)}</div></button>`; }
function carousel(title, list, tagFn){ if(!list.length) return ""; return `<div class="sec"><h2>${esc(title)}</h2></div><div class="car">${list.map(p => pcard(p, tagFn && tagFn(p))).join("")}</div>`; }
function viewExplore(){
  const isEx = ui.xsub === "ex";
  const head = `<div class="top" style="display:block;padding-bottom:4px"><label class="search">${ico("search")}<input id="eq" type="search" placeholder="${isEx ? "Buscar exercícios" : "Buscar programas"}" value="${esc(isEx ? ui.q : ui.pq)}" data-in="${isEx ? "exq" : "pq"}" autocomplete="off" aria-label="Buscar"></label>
    <div class="utabs" style="margin:8px -16px 0;justify-content:center;gap:40px"><button class="${!isEx?"on":""}" data-a="xsub" data-v="prog">Programas</button><button class="${isEx?"on":""}" data-a="xsub" data-v="ex">Exercícios</button></div></div>`;
  if(isEx) return head + exTiles();
  const P = id => PROGS.find(p => p.id === id);
  const by = g => PROGS.filter(p => !p.single && (p.goal||[]).includes(g));
  const q = norm(ui.pq);
  if(q){ const L = PROGS.filter(p => norm(p.name+" "+(p.goal||[]).join(" ")+" "+p.desc).includes(q)); return head + `<div class="sec"><h2>Resultados</h2><span class="sub">${L.length}</span></div><div class="xgrid">${L.map(p => pcard(p)).join("")}</div>`; }
  const cur = S.prog && S.prog.id;
  return head +
    carousel("Populares", ["ppl6","ul4","fb3","sl5x5","bro5","arnold"].map(P).filter(Boolean), p => p.id === cur ? "Seguindo" : "") +
    carousel("Recomendados para você", (prof().sex === "f" ? ["wglute4","wfb3","wstr3","whome3","glute3"] : ["arc","phul","ppl3","machines","glute3"]).map(P).filter(Boolean), p => p.id === cur ? "Seguindo" : p.id === "arc" ? "Seu plano" : "") +
    carousel("Ganhar massa", by("Hipertrofia")) + carousel("Ficar mais forte", by("Força")) +
    carousel("Em casa ou pouco equipamento", by("Em casa")) +
    carousel("Push Pull Legs e outras divisões", ["ppl6","ppl3","arc","arnold","bro5","ul4","phul"].map(P).filter(Boolean)) +
    carousel("Complementos e foco", PROGS.filter(p => p.addon || ["glute3"].includes(p.id))) +
    carousel("Treinos avulsos", PROGS.filter(p => p.single)) +
    (S.settings.noLying ? `<p class="sub" style="margin-top:16px">Supinos deitados são trocados por alternativas automaticamente, como você pediu. Dá para mudar nos ajustes.</p>` : "");
}
function exTiles(){
  const groups = ["Peito","Bíceps","Tríceps","Costas","Ombros","Abdômen","Quadríceps","Posterior","Glúteos","Panturrilha","Antebraço","Trapézio","Lombar","Adutores"];
  return `<div class="sec"><h2>Grupos musculares</h2><button class="link" data-a="exlib" data-v="">Ver todos</button></div><div class="tiles">${groups.map(g => `<button class="tile" data-a="exlib" data-g="${esc(g)}"><span class="mi"><img src="${mimg(g)}" alt="" loading="lazy"></span>${esc(g)}</button>`).join("")}
    <button class="tile" data-a="exlib" data-g="Cardio"><span class="mi"><img src="eq/treadmill.webp" alt="" loading="lazy" style="width:70%;height:70%"></span>Cardio</button><button class="tile" data-a="exlib" data-g="Alongamento"><span class="mi"><img src="eq/stability-ball.webp" alt="" loading="lazy" style="width:60%;height:60%"></span>Alongamento</button></div>
    <div class="sec"><h2>Equipamentos</h2></div><div class="tiles">${Object.keys(EQL).map(k => `<button class="tile" data-a="exlib" data-e="${k}"><span class="eqi"><img src="eq/${EQIMG[k]}.webp" alt="" loading="lazy"></span>${esc(EQL[k])}</button>`).join("")}</div>`;
}

/* ---------- Biblioteca de exercícios (página) ---------- */
function exFiltered(){
  const f = ui.xf, q = norm(ui.q), H = hist();
  let L = LIBL.map(x => x.i).concat(Object.keys(S.custom));
  if(q){ const terms = q.split(" "); L = L.filter(id => { const s = LIB[id] ? LIB[id].nn : norm(S.custom[id].name); return terms.every(t => s.includes(t)); }); }
  if(f.g === "Cardio") L = L.filter(id => LIB[id] && LIB[id].c === "cardio");
  else if(f.g === "Alongamento") L = L.filter(id => LIB[id] && LIB[id].c === "stretching");
  else if(f.g) L = L.filter(id => { const e = EX(id); return (e.g === f.g || (e.p||[]).some(m => MUSGRP[m] === f.g)) && (!LIB[id] || (LIB[id].c !== "stretching" && LIB[id].c !== "cardio")); });
  if(f.e) L = L.filter(id => EX(id).k === f.e);
  if(f.fav) L = L.filter(id => S.fav.includes(id));
  if(f.done) L = L.filter(id => H[id]);
  if(f.custom) L = L.filter(id => S.custom[id]);
  L.sort((a,b) => (S.fav.includes(b) - S.fav.includes(a)) || ((H[b]||[]).length - (H[a]||[]).length) || ((LIB[a]&&LIB[a].c==="strength"?0:1) - (LIB[b]&&LIB[b].c==="strength"?0:1)) || EX(a).name.localeCompare(EX(b).name, "pt"));
  return L;
}
function xcard(id){
  const e = EX(id), ph = photoSrc(id), pk = ui.pick, sel = pk && pk.sel.includes(id), fav = S.fav.includes(id);
  const im = ph ? `<span class="im ph" style="background-image:url('${esc(ph)}')"></span>` : e.img ? `<span class="im spr" style="${spr(e.img,0)}"></span>` : `<span class="im" style="display:grid;place-items:center;color:#456;font-weight:800;font-size:2rem">${esc(e.name.slice(0,1))}</span>`;
  return `<div class="xc ${sel?"sel":""}" style="cursor:pointer" data-a="xtap" data-v="${esc(id)}" role="button" tabindex="0" aria-label="${esc(e.name)}">${im}<span class="tx"><b>${esc(e.name)}</b><span>${esc(e.g)}${sessions(id).length ? " · feito" : ""}</span></span><button class="bm ${fav?"on":""}" data-a="fav" data-v="${esc(id)}" aria-label="${fav?"Tirar dos favoritos":"Favoritar"}" aria-pressed="${fav}">${ico("bm")}</button>${pk ? `<span class="ck">${sel ? ico("check") : ""}</span>` : ""}</div>`;
}
function xrow(id){ const e = EX(id), n = sessions(id).length, sel = ui.pick && ui.pick.sel.includes(id); return `<li><button class="li" data-a="xtap" data-v="${esc(id)}" style="${sel?"background:color-mix(in srgb,var(--acc) 15%,transparent);border-radius:12px":""}">${thumb(id)}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${esc(e.g)} · ${esc(EQL[e.k]||"Outros")}${n ? ` · ${n} ${n===1?"treino":"treinos"}` : ""}</div></div>${ico(sel?"check":"chev")}</button></li>`; }
function filterLabel(){ const f = ui.xf; return [f.g, f.e && EQL[f.e], f.fav && "Favoritos", f.done && "Já feitos", f.custom && "Personalizados"].filter(Boolean).join(" · ") || "Todos os exercícios"; }
function pageExlib(){
  const pk = ui.pick, L = exFiltered(), f = ui.xf;
  const title = pk ? (pk.mode.includes("swap") ? "Trocar exercício" : "Adicionar exercícios") : "Biblioteca";
  const groups = ["Peito","Costas","Ombros","Bíceps","Tríceps","Abdômen","Quadríceps","Posterior","Glúteos","Panturrilha","Antebraço","Trapézio"];
  let alts = "";
  if(pk && pk.from && !ui.q && !f.g && !f.e){ const A = alternatives(pk.from); if(A.length) alts = `<div class="sec" style="margin-top:6px"><h2>Mesmo movimento</h2></div>${ui.xview==="list" ? `<ul class="list xl">${A.map(xrow).join("")}</ul>` : `<div class="xgrid">${A.slice(0,6).map(xcard).join("")}</div>`}`; }
  const body = ui.xview === "list" ? `<ul class="list xl">${L.slice(0, ui.lim).map(xrow).join("")}</ul>` : `<div class="xgrid">${L.slice(0, ui.lim).map(xcard).join("")}</div>`;
  const nf = [f.e, f.fav, f.done, f.custom].filter(Boolean).length;
  return `<div class="pbar"><div class="in"><button class="circ" data-a="pop" aria-label="Fechar">${ico("x")}</button><span class="ttl" style="text-align:left">${title}</span><button class="ib" data-a="xfilter" aria-label="Filtros">${ico("filter")}${nf ? `<span class="pr" style="position:absolute;margin:-18px 0 0 18px;font-size:.6rem">${nf}</span>` : ""}</button><button class="ib" data-a="newEx" aria-label="Criar exercício">${ico("plus")}</button></div></div>
    <div class="wrap" style="padding-bottom:${pk?"110px":"40px"}"><label class="search">${ico("search")}<input id="xq" type="search" placeholder="Buscar em ${LIBL.length} exercícios" value="${esc(ui.q)}" data-in="xq" autocomplete="off" aria-label="Buscar exercício"></label>
    <div class="mrow"><button class="${f.fav?"on":""}" data-a="xff" data-v="fav" aria-label="Favoritos" style="display:grid;place-items:center;color:var(--ink)">${ico("bm")}</button>${groups.map(g => `<button class="${f.g===g?"on":""}" data-a="xg" data-v="${esc(g)}" aria-label="${esc(g)}" title="${esc(g)}"><img src="${mimg(g)}" alt=""></button>`).join("")}</div>
    ${alts}<div class="row" style="justify-content:space-between;margin:8px 0 10px"><b style="font-size:.92rem">${esc(filterLabel())} <span class="sub" id="xcount">${L.length}</span></b><button class="ib" data-a="xview" aria-label="Trocar visualização">${ico(ui.xview==="list"?"grid":"listi")}</button></div>
    <div id="xbody">${body}</div>${L.length > ui.lim ? `<button class="btn full" data-a="more" style="margin-top:12px">Mostrar mais</button>` : ""}</div>
    ${pk && !pk.mode.includes("swap") && pk.sel.length ? `<div class="selbar"><button class="btn w full" data-a="pickDone" style="min-height:52px">Adicionar ${pk.sel.length} ${pk.sel.length===1?"exercício":"exercícios"}</button></div>` : ""}`;
}

/* ---------- Treino ---------- */
function viewWorkout(){
  const ws = weekStart(), today = dkey(), sel = ui.selDay || today, dd = doneDays(), pw = progWeek(), p = prog();
  const days = []; for(let i = 0; i < 7; i++){ const d = new Date(ws); d.setDate(ws.getDate()+i); days.push(d); }
  const center = p ? `<button data-a="push" data-k="planner" style="border:0;background:none;font-weight:700;font-size:1.05rem;color:var(--ink)">Semana ${pw} ${ico("chevd")}</button>` : "Esta semana";
  let out = topbar(center, `<button class="ib" data-a="push" data-k="planner" aria-label="Planejar semana">${ico("cal")}</button>`);
  out += `<div class="wk">${days.map((d,i) => { const k = dkey(d), rid = S.settings.schedule[i]; return `<button class="${k===sel?"sel":""} ${dd[k]?"dn":""} ${rid?"pl":""}" data-a="selDay" data-v="${k}"><small>${k===today?"HOJE":DAYS[i].slice(0,1).toUpperCase()}</small><b>${d.getDate()}</b><i></i></button>`; }).join("")}</div>`;
  const sd = new Date(sel+"T12:00"), di = (sd.getDay()+6)%7, r = S.routines.find(x => x.id === S.settings.schedule[di]), done = dd[sel];
  out += `<div class="sec"><h2>Treinos</h2></div>`;
  if(done) out += done.map(w => `<div class="wcard" style="--acc:var(--good)"><div class="row" style="flex-wrap:nowrap">${thumb((w.items[0]||{}).ex,"sm")}<div class="grow"><b style="text-transform:uppercase">${esc(w.name)}</b><div class="sub">Concluído · ${w.imported ? "importado" : durTxt(w.end-w.start)} · ${setCount(w)} séries</div></div></div><button class="btn full" data-a="push" data-k="workout" data-v="${esc(w.id)}" style="margin-top:12px">Ver treino</button></div>`).join("");
  if(r && !done) out += `<div class="wcard"><div class="row" style="flex-wrap:nowrap">${thumb((r.items[0]||{}).ex,"sm")}<div class="grow"><b style="text-transform:uppercase">${esc(r.name)}</b><div class="sub">${esc(dayLabel(sd.getTime()))}</div></div><button class="ib" data-a="push" data-k="routine" data-v="${esc(r.id)}" aria-label="Editar rotina">${ico("more")}</button></div>
      <p style="margin:10px 0 12px;font-size:.92rem">${r.items.length} ${r.items.length===1?"exercício":"exercícios"} · ~${durTxt(estMin(r.items)*60000)}</p><button class="btn w full" data-a="start" data-v="${esc(r.id)}">${ico("play")} Começar</button></div>`;
  if(!r && !done) out += `<div class="card"><b>Dia de descanso</b><p class="sub" style="margin:4px 0 12px">Nada planejado para ${esc(dayLabel(sd.getTime()))}.</p><button class="btn full" data-a="dayPick" data-i="${di}">Planejar um treino neste dia</button></div>`;
  const ww = Object.values(W).filter(w => w.start >= ws.getTime()).length, tgt = S.settings.schedule.filter(Boolean).length || S.settings.target;
  const rec = recovery();
  out += `<button class="card" data-a="push" data-k="planner" style="display:block;width:100%;border:0;text-align:left;color:var(--ink)"><div class="row" style="justify-content:space-between"><span class="sub">${p ? "Week view "+pw : "Week view"}</span>${ico("chev")}</div><div class="row" style="margin-top:8px;flex-wrap:nowrap"><span class="ringsm" style="--p:${Math.min(100, ww/Math.max(1,tgt)*100)}"><span>${ico("dumb")}</span></span><div><b>Esta semana</b><div class="sub">${ww} / ${tgt} treinos</div></div></div></button>
    ${p ? `<button class="card" data-a="push" data-k="plan" style="display:block;width:100%;border:0;text-align:left;color:var(--ink)"><div class="row" style="flex-wrap:nowrap;gap:12px"><div style="width:68px;flex:none">${poster(p).replace('<b>','<b style="font-size:.7rem">').replace(/<i>.*?<\/i>/,'')}</div><div class="grow"><span class="sub">Seu plano</span><b style="display:block">${esc(p.name)}</b><div class="sub">Semana ${pw} de 12</div><div class="bars" style="--n:12">${Array.from({length:12}, (_,i) => `<i class="${i < pw-1 ? "on" : ""}"></i>`).join("")}</div></div>${ico("chev")}</div></button>` : ""}
    <div class="row" style="margin-bottom:4px"><button class="btn sm grow" data-a="exlib" data-v="">${ico("search")} Biblioteca de exercícios</button><button class="btn sm grow" data-a="tab" data-v="explore">Programas</button></div>
    <div class="sec"><h2>Seus indicadores</h2></div>
    <div class="ins"><button class="card" data-a="push" data-k="recovery" style="border:0;color:var(--ink)"><div class="ring" style="--p:${rec._avg}"><div><b>${rec._avg}<small>%</small></b><span>Recuperado</span></div></div></button><div class="card"><svg viewBox="0 0 24 24" class="ic" style="width:40px;height:40px;color:var(--acc)">${IC.flame}</svg><b class="big">${streak()}</b><span class="sub">semanas</span></div></div>
    ${genCard()}
    <div class="sec"><h2>Minhas rotinas</h2><button class="link" data-a="newR">+ Nova</button></div>
    ${S.routines.map(rc).join("") || `<p class="empty">Nenhuma rotina. Explore programas prontos.</p>`}
    <button class="ai-card" data-a="push" data-k="coach" style="display:block;width:100%;border:0;text-align:left;color:var(--ink);margin-top:14px"><div class="row" style="flex-wrap:nowrap">${ico("spark")}<div class="grow"><b>Coach com IA</b><div class="sub">Pergunte ao Claude ou ao ChatGPT sobre seus treinos.</div></div>${ico("chev")}</div></button>`;
  return out;
}
function rc(r){ return `<div class="card"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><button data-a="push" data-k="routine" data-v="${esc(r.id)}" style="border:0;background:none;padding:0;text-align:left;flex:1;color:var(--ink)"><b style="font-size:1.05rem">${esc(r.name)}</b><div class="sub">${r.items.length} exercícios · ~${durTxt(estMin(r.items)*60000)}</div></button><button class="btn w sm" data-a="start" data-v="${esc(r.id)}">${ico("play")} Começar</button></div><div class="row" style="margin-top:10px;gap:6px;flex-wrap:nowrap;overflow:hidden">${r.items.slice(0,6).map(x => thumb(x.ex,"sm")).join("")}${r.items.length > 6 ? `<span class="th sm" style="background:var(--s2);color:var(--mut);font-size:.8rem">+${r.items.length-6}</span>` : ""}</div></div>`; }
function pagePlanner(){
  const ws = weekStart(), dd = doneDays(), pw = progWeek();
  const week = (off) => { const st = new Date(ws); st.setDate(ws.getDate()+off*7); const en = new Date(st); en.setDate(st.getDate()+6);
    let n = 0; const rows = DAYS.map((d,i) => { const day = new Date(st); day.setDate(st.getDate()+i); const r = S.routines.find(x => x.id === S.settings.schedule[i]); if(r) n++; const k = dkey(day);
      return `<div class="plan"><div class="d">${d}<b>${day.getDate()}</b></div>${r ? `<button class="p" data-a="dayPick" data-i="${i}">${thumb((r.items[0]||{}).ex,"sm")}<div class="grow"><b style="font-size:.9rem;text-transform:uppercase">${esc(r.name)}</b><div class="sub">${r.items.length} exercícios · ~${durTxt(estMin(r.items)*60000)}${dd[k] ? " · feito" : ""}</div></div>${ico("listi")}</button>` : `<button class="p rest" data-a="dayPick" data-i="${i}">Descanso${dd[k] ? " · treinou" : ""}</button>`}</div>`; }).join("");
    return `<div class="row" style="justify-content:space-between;margin:20px 0 4px"><div><b style="font-size:1.05rem">${st.getDate()} ${MONTHS[st.getMonth()].slice(0,3)} – ${en.getDate()} ${MONTHS[en.getMonth()].slice(0,3)}</b><div class="sub">${n} treinos planejados</div></div>${pw ? `<span class="chip on" style="font-size:.72rem;padding:4px 10px">Semana ${pw+off}</span>` : ""}</div>${rows}`; };
  return pbar("Semana") + `<div class="wrap"><p class="sub">Toque num dia para escolher o treino ou deixar de descanso. O padrão se repete toda semana.</p>${week(0)}${week(1)}</div>`;
}

/* ---------- Biblioteca (seu plano) ---------- */
function viewLibrary(){
  const p = prog(), sub = ui.lsub || "plan";
  let out = `<div class="top"><button class="av" data-a="tab" data-v="you">${initial()}</button><h1>Sua biblioteca</h1><button class="ib" data-a="newR" aria-label="Nova rotina">${ico("plus")}</button></div>
    <div class="chips" style="margin-bottom:10px"><button class="chip ${sub==="plan"?"on":""}" data-a="lsub" data-v="plan">Seu plano</button><button class="chip ${sub==="rot"?"on":""}" data-a="lsub" data-v="rot">Rotinas</button><button class="chip" data-a="exlib" data-v="">Exercícios</button><button class="chip ${sub==="fav"?"on":""}" data-a="lsub" data-v="fav">Favoritos</button></div>`;
  if(sub === "rot") return out + (S.routines.map(rc).join("") || `<p class="empty">Nenhuma rotina.</p>`) + `<button class="btn full" data-a="newR">${ico("plus")} Nova rotina</button>`;
  if(sub === "fav") return out + (S.fav.length ? `<div class="xgrid">${S.fav.map(xcard).join("")}</div>` : `<p class="empty">Toque no marcador de um exercício para guardar aqui.</p><button class="btn full" data-a="exlib" data-v="">Abrir a biblioteca de exercícios</button>`);
  if(!p) return out + `<div class="card" style="text-align:center"><b>Nenhum plano ativo</b><p class="sub">Siga um programa pronto e ele aparece aqui com o progresso semana a semana.</p><button class="btn w" data-a="tab" data-v="explore">Explorar programas</button></div>`;
  return out + planBody(p);
}
function planBody(p){
  const pw = progWeek(), total = 12, dd = doneDays(), ws0 = weekStart(S.prog.start);
  const weeks = [];
  const showTo = Math.min(total, pw);
  for(let k = 1; k <= showTo; k++){
    const st = new Date(ws0); st.setDate(ws0.getDate() + (k-1)*7); const en = new Date(st); en.setDate(st.getDate()+6);
    let planned = 0, done = 0;
    const rows = DAYS.map((d,i) => { const r = S.routines.find(x => x.id === S.settings.schedule[i]); if(!r) return ""; planned++; const day = new Date(st); day.setDate(st.getDate()+i); const key = dkey(day), ok = !!dd[key]; if(ok) done++; const past = day.getTime() < new Date().setHours(0,0,0,0);
      return `<div class="dayrow"><span class="st ${ok?"ok":past?"no":""}">${ok ? ico("check") : past ? ico("x") : ""}</span><small>${d.toUpperCase()}</small><span>${esc(r.name)}</span></div>`; }).join("");
    weeks.push(`<div class="card"><div class="row" style="justify-content:space-between"><span class="sub">${st.getDate()} ${MONTHS[st.getMonth()].slice(0,3)} – ${en.getDate()} ${MONTHS[en.getMonth()].slice(0,3)}</span>${k===pw ? `<span class="chip on" style="font-size:.7rem;padding:3px 9px">Atual</span>` : ""}</div><div class="row" style="margin:8px 0;flex-wrap:nowrap"><span class="ringsm" style="--p:${planned ? done/planned*100 : 0}"><span>${ico("dumb")}</span></span><div><b>Semana ${k}</b><div class="sub">${done} / ${planned} treinos</div></div></div>${rows}</div>`);
  }
  const doneWeeks = Math.max(0, pw - 1);
  return `<button class="pcard" data-a="push" data-k="program" data-v="${esc(p.id)}" style="display:block;width:100%;border:0;padding:0;background:none;color:var(--ink);text-align:left"><div class="card" style="padding:0;overflow:hidden"><div style="aspect-ratio:16/8">${poster(p).replace('class="poster"','class="poster" style="--c1:'+pbg(p)+';aspect-ratio:auto;height:100%;border-radius:0"')}</div><div style="padding:14px"><b>${esc(p.name)}</b><div class="sub" style="margin-top:8px">Semanas concluídas</div><b class="big" style="font-size:1.3rem">${doneWeeks}/${total}</b><div class="bars" style="--n:${total}">${Array.from({length:total}, (_,i) => `<i class="${i < doneWeeks ? "on" : ""}"></i>`).join("")}</div></div></div></button>` + weeks.reverse().join("");
}

function pagePlan(){ const p = prog(); return pbar("Seu plano") + `<div class="wrap">` + (p ? planBody(p) : `<p class="empty">Nenhum plano ativo.</p>`) + `</div>`; }

/* ---------- Você ---------- */
function viewYou(){
  const t = ui.utab || "ov";
  const tabs = [["ov","Visão geral"],["ex","Exercícios"],["me","Medidas"],["hi","Histórico"]].map(([k,l]) => `<button class="${t===k?"on":""}" data-a="utab" data-v="${k}">${l}</button>`).join("");
  const right = `<button class="ib" data-a="shareLast" aria-label="Compartilhar último treino">${ico("share")}</button><button class="ib" data-a="push" data-k="planner" aria-label="Semana">${ico("cal")}</button><button class="ib" data-a="push" data-k="settings" aria-label="Ajustes">${ico("gear")}</button>`;
  const head = `<div class="top"><h1>Você</h1>${right}</div>${profHero()}<div class="utabs">${tabs}</div>`;
  if(t === "ex") return head + youEx();
  if(t === "me") return head + youMe();
  if(t === "hi") return head + (sortedW().length ? sortedW().slice(0, ui.wlim || 15).map(feedCard).join("") + (sortedW().length > (ui.wlim||15) ? `<button class="btn full" data-a="wmore">Ver mais</button>` : "") : `<p class="empty" style="text-align:center;margin-top:40px">Nenhum treino ainda.<br>Registre um treino para ver aqui.</p>`);
  return head + youOv();
}
const PER = {"3M":13,"6M":26,"1Y":52,"All":0};
function weekSeries(){
  const unit = S.settings.unit, ws = weekStart().getTime(), all = Object.values(W);
  let n = PER[ui.per || "3M"];
  if(!n){ const f = all.length ? Math.min(...all.map(w => w.start)) : Date.now(); n = Math.min(104, Math.max(4, Math.ceil((ws - weekStart(f).getTime())/(7*864e5)) + 1)); }
  const arr = [];
  for(let i = n-1; i >= 0; i--){ const s = ws - i*7*864e5, L = all.filter(w => w.start >= s && w.start < s + 7*864e5);
    const v = ui.met === "vol" ? L.reduce((t,w) => t + volume(w, unit), 0) : ui.met === "wk" ? L.length : L.reduce((t,w) => t + (w.imported ? 0 : (w.end-w.start)/60000), 0);
    arr.push({x:s, y:v}); }
  return arr;
}
function metFmt(v){ const unit = S.settings.unit; return ui.met === "vol" ? fmtK(v)+" "+unit : ui.met === "wk" ? fmt(v,0)+(v===1?" treino":" treinos") : durTxt(v*60000); }
function youOv(){
  const ser = weekSeries(), cur = ser[ser.length-1].y, rec = recovery();
  const groups = ["Peito","Ombros","Tríceps","Costas","Bíceps","Abdômen","Quadríceps","Posterior","Glúteos","Panturrilha","Antebraço","Trapézio"];
  const per = Object.keys(PER).map(k => `<button class="${(ui.per||"3M")===k?"on":""}" data-a="per" data-v="${k}">${k}</button>`).join("");
  const mets = [["dur","Duração","clock"],["vol","Volume","dumb"],["wk","Treinos","bolt"]].map(([k,l,i]) => `<button class="chip ${(ui.met||"dur")===k?"on":""}" data-a="met" data-v="${k}">${ico(i)} ${l}</button>`).join("");
  const since = Date.now() - 7*864e5, wk = Object.values(W).filter(w => w.start >= since);
  const radarDays = {"3M":91,"6M":182,"1Y":365,"All":36500}[ui.per||"3M"];
  const all = Object.values(W), first = all.length ? Math.min(...all.map(w => w.start)) : null;
  const H = hist(); let prs = 0; for(const id in H){ let best = 0; H[id].slice().reverse().forEach(s => { const v = bestE1(s, S.settings.unit); if(v > best + .01){ if(best) prs++; best = v; } }); }
  const ctx = {n:all.length, st:streak(), v:all.reduce((t,w) => t + volume(w, S.settings.unit), 0), pr:prs};
  return levelCard() + `<div class="seg">${per}</div><p class="sub" style="margin:16px 0 0">Esta semana</p><b class="big">${metFmt(cur)}</b>
    <svg class="chart" data-chart="wk" role="img" aria-label="Evolução semanal"></svg><div class="chips" style="margin-top:6px">${mets}</div>
    <div class="hr"></div>
    <div class="row" style="flex-wrap:nowrap"><div class="grow"><h2 style="font-size:1.4rem">Recuperação muscular</h2><p class="sub" style="margin:2px 0 0">Quais músculos estão prontos para treinar</p></div><span class="ringsm" style="--p:${rec._avg}"><span>${rec._avg}%</span></span></div>
    <div class="rec" style="margin-top:12px">${groups.map(g => `<button data-a="push" data-k="recovery"><img src="${mimg(g)}" alt="${esc(g)}" loading="lazy"><span class="pct ${pctCls(rec[g])}">${rec[g]}%</span></button>`).join("")}</div>
    <div style="text-align:right"><button class="sec link" data-a="push" data-k="recovery" style="border:0;background:none;color:var(--ink);font-weight:600;margin:8px 0 0">Ver tudo</button></div>
    ${weeklyVolumeCard()}
    <div class="hr"></div><h2 style="font-size:1.4rem">Esta semana</h2><p class="sub" style="margin:2px 0 10px">Músculos que você treinou nos últimos 7 dias</p>${bodySVG(musclesOf(wk), {scale:10, aria:"Séries por músculo nos últimos 7 dias"})}
    <div class="hr"></div>${calendar()}<div class="row" style="margin-top:10px"><svg viewBox="0 0 24 24" class="ic" style="color:var(--acc)">${IC.flame}</svg><span class="sub">Sua sequência: <b style="color:var(--ink)">${streak()} semanas</b></span></div>
    <div class="hr"></div><h2 style="font-size:1.4rem">Divisão muscular</h2><p class="sub" style="margin:2px 0 6px">Séries por grupo muscular no período</p><svg class="chart" data-chart="radar" data-days="${radarDays}" style="height:300px" role="img" aria-label="Divisão muscular"></svg>
    <div class="hr"></div>
    <div class="ai-card"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${ico("spark")}<div class="grow"><b style="font-size:1.1rem">Aproveite mais o seu treino</b><p class="sub" style="margin:4px 0 14px">Converse com o Claude ou com o ChatGPT sobre seus treinos para receber conselhos e ajustar seus programas.</p></div></div>
      <button class="btn w full" data-a="coachGo" data-v="claude" style="margin-bottom:8px">Conectar Claude</button><button class="btn full" data-a="coachGo" data-v="gpt">Conectar ChatGPT</button></div>
    <div class="sec"><h2>Conquistas</h2><span class="sub">${BADGES.filter(b => b[1](ctx)).length}/${BADGES.length}</span></div>
    <div class="badges">${BADGES.map(([l,f,ic]) => `<div class="badge ${f(ctx)?"on":""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[ic]}</svg>${l}</div>`).join("")}</div>
    ${first ? `<p class="sub" style="text-align:center;margin-top:18px">Treinando desde ${new Date(first).toLocaleDateString("pt-BR",{month:"long",year:"numeric"})} · ${all.length} treinos</p>` : ""}`;
}
const BADGES = [
  ["Primeiro treino", w => w.n >= 1, "check"],["10 treinos", w => w.n >= 10, "bolt"],["25 treinos", w => w.n >= 25, "bolt"],["50 treinos", w => w.n >= 50, "trophy"],["100 treinos", w => w.n >= 100, "trophy"],
  ["4 semanas seguidas", w => w.st >= 4, "flame"],["12 semanas seguidas", w => w.st >= 12, "flame"],["100 mil de volume", w => w.v >= 1e5, "target"],["1 milhão de volume", w => w.v >= 1e6, "target"],["10 recordes", w => w.pr >= 10, "trophy"]
];
function youEx(){
  const H = hist(), unit = S.settings.unit, ids = Object.keys(H).sort((a,b) => H[b][0].w.start - H[a][0].w.start);
  if(!ids.length) return `<p class="empty" style="text-align:center;margin-top:40px">Registre seu primeiro treino para ver o progresso de cada exercício.</p>`;
  return `<ul class="list xl">${ids.map(id => { const s = H[id][0]; return `<li><button class="li" data-a="exopen" data-v="${esc(id)}">${thumb(id)}<div class="grow"><div class="t">${esc(EX(id).name)}</div><div class="s">${H[id].length} treinos · último ${shortDate(s.w.start)}: ${esc(setsSummary(s, unit))}</div></div><div style="text-align:right"><b class="num">${fmt(Math.max(...H[id].map(x => metric(id, x, unit))),0)}</b><div class="sub" style="font-size:.66rem">${isBW(id) ? "reps" : "1RM "+unit}</div></div></button></li>`; }).join("")}</ul>`;
}
function bwAt(daysAgo){ const unit = S.settings.unit, B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1); if(!B.length) return null; const lim = dkey(new Date(Date.now() - daysAgo*864e5)); let c = null; B.forEach(b => { if(b.d <= lim) c = b; }); return c ? conv(c.w, c.u, unit) : null; }
function youMe(){
  const unit = S.settings.unit, B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1), last = B[B.length-1], cur = last ? conv(last.w, last.u, unit) : null;
  const days30 = []; for(let i = 29; i >= 0; i--) days30.push(dkey(new Date(Date.now() - i*864e5)));
  const have = new Set(B.map(b => b.d)), wkIn = days30.slice(-7).filter(d => have.has(d)).length;
  const changes = [3,7,14,30,90].map(n => { const v = bwAt(n), d = cur != null && v != null ? cur - v : null; return `<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap"><span class="sub" style="width:64px">${n} dias</span><span class="grow" style="height:2px;background:var(--blue);margin:0 10px;opacity:.5"></span><b style="width:80px;text-align:right">${d == null ? "–" : (d>0?"+":"")+fmt(d)+" "+unit}</b><span class="sub" style="width:96px;text-align:right">${d == null ? "sem dado" : Math.abs(d) < .05 ? "sem mudança" : d > 0 ? "↑ subiu" : "↓ desceu"}</span></div>`; }).join("");
  const meas = {}; S.meas.forEach(m => { (meas[m.k] = meas[m.k] || []).push(m); });
  const kinds = ["% de gordura","Altura","Braço","Peito","Cintura","Quadril","Coxa","Panturrilha","Ombros","Pescoço"].concat(Object.keys(meas).filter(k => !["% de gordura","Altura","Braço","Peito","Cintura","Quadril","Coxa","Panturrilha","Ombros","Pescoço"].includes(k)));
  const mcard = k => { const l = (meas[k]||[]).sort((a,b) => a.d < b.d ? -1 : 1), z = l[l.length-1], a = l[0]; return `<button class="card" data-a="measSheet" data-v="${esc(k)}" style="margin:0;border:0;text-align:left;color:var(--ink);display:flex;flex-direction:column;justify-content:space-between;min-height:118px"><b>${esc(k)}</b><div>${z ? `<b class="big" style="font-size:1.4rem">${fmt(z.v)} <small class="sub">${esc(z.u)}</small></b>${l.length > 1 ? `<div class="sub">${z.v-a.v >= 0 ? "+" : ""}${fmt(z.v-a.v)} desde ${shortDate(new Date(a.d+"T12:00").getTime())}</div>` : ""}` : `<span class="sub" style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:8px">Adicionar ${ico("chev")}</span>`}</div></button>`; };
  return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><div class="card" style="margin:0"><b>Peso atual</b><div class="big" style="margin:6px 0 10px">${cur != null ? dual(cur, unit) : "–"}</div>${S.goalW ? `<div class="sub" style="margin-bottom:8px">Meta: ${fmt(S.goalW)} ${unit}${cur != null ? ` · faltam ${fmt(Math.abs(S.goalW - cur))}` : ""}</div>` : ""}<button class="btn w sm full" data-a="goalSheet">${ico("plus")} ${S.goalW ? "Mudar meta" : "Definir meta"}</button></div>
    <button class="card" data-a="bwSheet" style="margin:0;border:0;text-align:left;color:var(--ink)"><b>Pesagens</b><div class="sub">Últimos 30 dias</div><div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;margin:10px 0">${days30.map(d => `<i style="aspect-ratio:1;border-radius:3px;background:${have.has(d)?"var(--good)":"var(--s2)"}"></i>`).join("")}</div><span class="sub">${wkIn}/7 nesta semana</span></button></div>
    <div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between"><b>Evolução do peso</b><button class="btn sm w" data-a="bwSheet">${ico("plus")} Registrar</button></div>${B.length >= 2 ? `<svg class="chart" data-chart="body" role="img" aria-label="Evolução do peso"></svg>` : `<p class="sub">Registre pelo menos duas pesagens para ver o gráfico.</p>`}</div>
    <div class="card"><b>Mudanças de peso</b>${changes}<p class="sub" style="margin:10px 0 0;font-size:.78rem">Para ganhar massa com pouca gordura, algo entre +0,5 e +1 lb (0,25 a 0,5 kg) por semana.</p></div>
    <div class="sec"><h2>Outras medidas</h2></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${kinds.map(mcard).join("")}</div>
    <div class="sec"><h2>Medida personalizada</h2></div><button class="card" data-a="measSheet" data-v="" style="width:100%;border:0;color:var(--ink);display:grid;place-items:center;min-height:110px">${ico("plus")}<b style="margin-top:6px">Adicionar medida</b></button>`;
}
function calendar(){
  const now = new Date(), m = ui.calM || {y:now.getFullYear(), m:now.getMonth()};
  const first = new Date(m.y, m.m, 1), days = new Date(m.y, m.m+1, 0).getDate(), off = (first.getDay()+6)%7, done = doneDays();
  let cells = DAYS.map(d => `<span>${d.slice(0,1)}</span>`).join(""), n = 0;
  for(let i = 0; i < off; i++) cells += `<b class="x"></b>`;
  for(let d = 1; d <= days; d++){ const k = dkey(new Date(m.y, m.m, d)), on = !!done[k]; if(on) n++; cells += `<b class="${on?"on":""} ${k===dkey()?"td":""}">${d}</b>`; }
  return `<div class="row" style="justify-content:space-between;margin-bottom:12px;flex-wrap:nowrap"><h2 style="font-size:1.4rem;text-transform:capitalize">${MONTHS[m.m]} ${m.y}</h2><div class="row"><button class="circ" data-a="cal" data-v="-1" aria-label="Mês anterior">${ico("back")}</button><button class="circ" data-a="cal" data-v="1" aria-label="Próximo mês" style="transform:scaleX(-1)">${ico("back")}</button></div></div><div class="cal">${cells}</div><p class="sub" style="margin:8px 0 0">${n} ${n===1?"treino":"treinos"} neste mês</p>`;
}

/* ===================== páginas ===================== */
function push(k, v){ ui.stack.push({k, v, t:"sobre"}); ui.confirm = null; render(); $("page").scrollTop = 0; }
function pop(){ const t = ui.stack.pop(); if(t && t.k === "exlib") ui.pick = null; ui.confirm = null; render(); }
function renderPage(){
  const el = $("page"), top = ui.stack[ui.stack.length-1];
  if(!top){ el.classList.remove("on"); el.innerHTML = ""; lockScroll(); return; }
  const isNew = !(el.classList.contains("on") && el.dataset.k === top.k+top.v), keep = isNew ? 0 : el.scrollTop;
  const f = {celebrate:pageCelebrate, records:pageRecords, notif:pageNotif, plist:pagePlist, pedit:pageProgEdit, guide:pageGuide, food:pageFood, plan:pagePlan, program:pageProgram, routine:pageRoutine, exercise:pageExercise, workout:pageWorkout, exlib:pageExlib, planner:pagePlanner, recovery:pageRecovery, settings:pageSettings, coach:pageCoach}[top.k];
  el.innerHTML = f(top); el.dataset.k = top.k+top.v; el.classList.add("on"); el.scrollTop = keep; lockScroll();
  if(top.k === "celebrate"){ const c = $("csl"); if(c && !c._s){ c._s = 1; c.addEventListener("scroll", () => { const i = Math.round(c.scrollLeft / c.clientWidth); document.querySelectorAll(".cdots i").forEach((d,k) => d.classList.toggle("on", k === i)); }, {passive:true}); } }
  if(isNew){ el.classList.remove("slide"); void el.offsetWidth; el.classList.add("slide"); const w = el.querySelector(".wrap"); if(w) animateIn(w); }
  if(top.k === "coach") scrollChat();
}
function lockScroll(){ document.body.style.overflow = (ui.stack.length || (S.active && ui.open) || ui.sheet) ? "hidden" : ""; }
function pbar(title, right){ return `<div class="pbar"><div class="in"><button class="circ" data-a="pop" aria-label="Voltar">${ico("back")}</button><span class="ttl">${esc(title)}</span>${right || `<span style="width:38px"></span>`}</div></div>`; }
function pageProgram(top){
  const p = PROGS.find(x => x.id === top.v); if(!p) return pbar("Programa");
  const following = S.prog && S.prog.id === p.id;
  const days = p.days.map((d,i) => { const items = dayItems(d); return `<div class="card"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div class="grow"><p class="sub" style="margin:0">${p.single ? "Treino" : "Dia "+(i+1)}</p><b style="font-size:1.1rem">${esc(d[0])}</b><div class="sub">${esc(d[1])} · ~${durTxt(estMin(items)*60000)}</div></div><button class="btn w sm" data-a="startDay" data-v="${esc(p.id)}" data-i="${i}">${ico("play")} Agora</button></div>
    <ul class="list" style="margin-top:6px">${items.map(x => `<li><button class="li" data-a="exopen" data-v="${esc(x.ex)}">${thumb(x.ex,"sm")}<div class="grow"><div class="t" style="font-size:.92rem">${esc(EX(x.ex).name)}</div><div class="s">${x.n} × ${esc(x.reps)}${EX(x.ex).t==="t"?" s":""} · descanso ${mmss(x.rest)}${x.orig ? " · no lugar de "+esc(EX(x.orig).name) : ""}</div></div></button></li>`).join("")}</ul>
    ${p.single ? "" : `<button class="btn sm" data-a="saveDay" data-v="${esc(p.id)}" data-i="${i}" style="margin-top:6px">Salvar só este treino</button>`}</div>`; }).join("");
  const sched = p.sched && !p.addon && !p.single ? `<div class="wk" style="margin:14px 0">${DAYS.map((d,i) => `<button style="pointer-events:none"><small>${d.toUpperCase()}</small><b style="width:auto;height:34px;padding:0 4px;border-radius:10px;background:${p.sched[i] >= 0 ? "var(--s1)" : "none"};font-size:.7rem;font-weight:700">${p.sched[i] >= 0 ? esc(p.days[p.sched[i]][0].split(" ")[0].slice(0,6)) : "–"}</b></button>`).join("")}</div>` : "";
  return pbar(p.name) + `<div class="wrap" style="padding-top:4px"><div style="max-width:320px;margin:0 auto 14px">${poster(p, following ? "Seguindo" : "")}</div>
    <h2 style="font-size:1.6rem;text-align:center">${esc(p.name)}</h2><div class="row" style="justify-content:center;margin:12px 0">${[p.single ? "Avulso" : p.dpw+" dias/semana", p.level, p.dur, p.equip].map(t => `<span class="chip" style="font-size:.76rem;padding:5px 11px">${esc(t)}</span>`).join("")}</div>
    <p style="margin:0 0 10px">${esc(p.desc)}</p>${sched}
    ${p.single ? `<button class="btn w full" data-a="saveDay" data-v="${esc(p.id)}" data-i="0" style="min-height:52px">Salvar em meus treinos</button>` : `<button class="btn ${following?"":"w"} full" data-a="follow" data-v="${esc(p.id)}" style="min-height:52px">${following ? "Você está seguindo este programa" : p.addon ? "Adicionar aos meus treinos" : "Seguir programa"}</button>`}
    ${!p.single && !p.addon && !following ? `<p class="sub" style="margin:8px 0 0">Seguir cria as rotinas e monta sua semana. Suas outras rotinas e todo o histórico continuam.</p>` : ""}
    <div class="sec"><h2>${p.single ? "Exercícios" : "Treinos"}</h2></div>${days}</div>`;
}
function sgColor(sg){ const c = ["#ff6b1a","#7c5cff","#30d158","#0a84ff","#ff375f"]; let h = 0; for(const ch of String(sg)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return c[h % c.length]; }
function pageRoutine(top){
  const r = S.routines.find(x => x.id === top.v); if(!r) return pbar("Rotina");
  const items = r.items.map((x,i) => { const e = EX(x.ex), ss = x.sg && ((r.items[i-1]||{}).sg === x.sg || (r.items[i+1]||{}).sg === x.sg);
    return `<div class="ex ${ss?"ss":""}" style="${ss?"--ssc:"+sgColor(x.sg):""}"><div class="hd">${thumb(x.ex, "", "button", `data-a="exopen" data-v="${esc(x.ex)}" aria-label="Detalhes"`)}<div class="grow">${ss?`<div class="ssl">SUPERSET</div>`:""}<button class="nm" data-a="exopen" data-v="${esc(x.ex)}">${esc(e.name)}</button><div class="mt">${esc(e.g)} · ${esc(EQL[e.k]||"")}</div></div><button class="kb" data-a="rmenu" data-i="${i}" aria-label="Opções">${ico("more")}</button></div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:4px 12px 6px"><label class="field"><span>Séries</span><input inputmode="numeric" value="${x.n}" data-in="ritem" data-i="${i}" data-f="n"></label><label class="field"><span>${e.t==="t"?"Segundos":"Reps"}</span><input value="${esc(x.reps)}" data-in="ritem" data-i="${i}" data-f="reps"></label><label class="field"><span>Descanso (s)</span><input inputmode="numeric" value="${x.rest||""}" data-in="ritem" data-i="${i}" data-f="rest"></label></div></div>`; }).join("");
  const sched = DAYS.map((d,i) => `<button class="chip ${S.settings.schedule[i]===r.id?"on":""}" data-a="rday" data-i="${i}">${d}</button>`).join("");
  return pbar(r.name, `<button class="btn w sm" data-a="start" data-v="${esc(r.id)}">${ico("play")} Começar</button>`) + `<div class="wrap" style="padding-top:8px">
    <label class="field"><span>Nome</span><input value="${esc(r.name)}" data-in="rname" style="font-size:1.3rem;font-weight:700"></label>
    <label class="field"><span>Descrição</span><input value="${esc(r.focus||"")}" data-in="rfocus"></label>
    <p class="sub" style="margin:10px 0 6px">Dias da semana</p><div class="chips" style="margin-bottom:12px">${sched}</div>
    ${items || `<p class="empty">Nenhum exercício ainda.</p>`}
    <button class="btn w full" data-a="radd" style="min-height:50px">${ico("plus")} Adicionar exercícios</button>
    <div class="row" style="margin-top:12px"><button class="btn" data-a="rdup">Duplicar</button><button class="btn r" data-a="rremove">${ui.confirm==="rremove"?"Toque de novo para apagar":"Apagar rotina"}</button></div></div>`;
}
function alternatives(id){
  const e = EX(id); if(!LIB[id]) return [];
  const H = hist();
  let L = LIBL.filter(x => !x.h && x.i !== id && x.c === LIB[id].c && !S.off.includes(x.k) && !(S.settings.noLying && x.ly));
  const same = L.filter(x => e.v && x.v === e.v), sim = L.filter(x => x.p[0] && x.p[0] === e.p[0] && x.f === e.f && !(e.v && x.v === e.v));
  const sc = x => ((H[x.i]||[]).length*10) + (["maquina","cabo","halter","barra","smith","ez"].includes(x.k) ? 3 : 0) + (x.d === "a" ? -2 : 0);
  return same.sort((a,b) => sc(b)-sc(a)).concat(sim.sort((a,b) => sc(b)-sc(a))).slice(0, 10).map(x => x.i);
}
function pageExercise(top){
  const id = top.v, e = EX(id), unit = S.settings.unit, H = sessions(id), ph = photoSrc(id), t = top.t || "sobre", fav = S.fav.includes(id);
  if(!DET && LIB[id]) loadDet().then(() => { const tp = ui.stack[ui.stack.length-1]; if(tp && tp.v === id) renderPage(); });
  const det = DET && DET[id];
  const hero = e.img ? `<div class="hero spr ${e.fr===2?"anim":""}" role="img" aria-label="Ilustração de ${esc(e.name)}" style="${sprVars(e.img)}">${heroInner(e.img)}</div>` : ph ? `<div class="hero" style="background:url('${esc(ph)}') center/cover"></div>` : "";
  const tabs = [["sobre","Sobre"],["hist","Histórico"],["prog","Progresso"]].map(([k,l]) => `<button class="${t===k?"on":""}" data-a="xtab" data-v="${k}">${l}</button>`).join("");
  let body = "";
  if(t === "sobre"){
    const mus = (list, lbl) => list.length ? `<p class="sub" style="margin:14px 0 6px">${lbl}</p><div class="mgrid">${list.map(m => `<div class="mcard"><img src="mus/${m.replace(/_/g,"-")}.webp" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(MUSPT[m]||m)}<small>${esc(MUSGRP[m]||"")}</small></span></div>`).join("")}</div>` : "";
    const alts = alternatives(id);
    body = (det && det[0] ? `<p style="margin:0 0 12px">${esc(det[0])}</p>` : "") +
      `<div class="row">${e.q ? `<span class="chip" style="font-size:.78rem"><img src="eq/${esc(e.q.replace(/_/g,"-"))}.webp" alt="" style="width:20px;height:20px" onerror="this.remove()">${esc(EQL[e.k]||e.q)}</span>` : `<span class="chip" style="font-size:.78rem">${esc(EQL[e.k]||"Outros")}</span>`}<span class="chip" style="font-size:.78rem">${esc(DIFF[e.d]||"")}</span><span class="chip" style="font-size:.78rem">${e.m==="c"?"Composto":"Isolado"}</span>${e.u ? `<span class="chip" style="font-size:.78rem">Unilateral</span>` : ""}</div>` +
      mus(e.p||[], "Músculos principais") + mus(e.s||[], "Músculos secundários") +
      (det && det[1] && det[1].length ? `<div class="sec"><h2>Como fazer</h2></div><ol class="steps">${det[1].map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : (LIB[id] && LIB[id].w ? `<p class="sub">Step-by-step demo video on <a href="${esc(LIB[id].w)}" target="_blank" rel="noopener" style="color:var(--ink)">MoveKit</a>.</p>` : LIB[id] && !DET ? `<p class="sub">Carregando instruções…</p>` : "")) +
      (det && det[2] && det[2].length ? `<div class="sec"><h2>Dicas</h2></div><ul style="margin:0;padding-left:20px">${det[2].map(s => `<li style="margin-bottom:8px">${esc(s)}</li>`).join("")}</ul>` : "") +
      `<div class="sec"><h2>Sua anotação</h2></div><textarea class="inp" data-in="cue" data-v="${esc(id)}" placeholder="Ex. banco na posição 4, máquina perto da janela no ARC" style="min-height:70px">${esc(e.cue)}</textarea>
      <div class="sec"><h2>Foto da máquina</h2></div>${ph ? `<img src="${esc(ph)}" alt="Sua foto" style="width:100%;border-radius:16px;margin-bottom:8px">` : ""}<div class="row"><button class="btn" data-a="photo" data-v="${esc(id)}">${ico("camera")} ${ph ? "Trocar foto" : "Foto da academia"}</button>${ph ? `<button class="btn r" data-a="rmphoto" data-v="${esc(id)}">Remover</button>` : ""}<a class="btn" href="https://www.youtube.com/results?search_query=${encodeURIComponent((e.en||e.name)+" form")}" target="_blank" rel="noopener">Vídeo</a></div>` +
      (alts.length ? `<div class="sec"><h2>Alternativas</h2></div><div class="xgrid">${alts.slice(0,6).map(xcard).join("")}</div>` : "") +
      (e.custom ? `<button class="btn r" data-a="delEx" data-v="${esc(id)}" style="margin-top:14px">${ui.confirm==="delEx"?"Toque de novo para apagar":"Apagar exercício"}</button>` : "");
  } else if(t === "hist"){
    body = H.length ? H.map(s => `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(s.w.name)}</b><span class="sub">${esc(dayLabel(s.w.start))}</span></div><div style="margin-top:6px;display:grid;gap:4px">${s.it.sets.map((x,j) => `<div class="row" style="font-size:.92rem;flex-wrap:nowrap"><span class="sub" style="width:26px">${x.k==="w"?"A":x.k==="d"?"D":x.k==="f"?"F":j+1}</span><span class="grow">${x.w ? fmt(conv(x.w,s.w.unit,unit))+" "+unit+` <span class="sub">(${altU(conv(x.w,s.w.unit,unit), unit)})</span> × ` : ""}${fmt(x.r)}${e.t==="t"?" s":""}${x.rir!=null?` <span class="sub">(${x.rir===3?"3+":x.rir} sobrando)</span>`:""}</span>${x.w ? `<span class="sub">1RM ${fmt(e1rm(conv(x.w,s.w.unit,unit), x.r),0)}</span>` : ""}</div>`).join("")}</div></div>`).join("") : `<p class="empty">Você ainda não fez este exercício.</p>`;
  } else {
    if(!H.length) body = `<p class="empty">Sem registros ainda.</p>`;
    else {
      const best = Math.max(...H.map(s => metric(id, s, unit))), bw = Math.max(...H.map(s => topW(s, unit))), bv = Math.max(...H.map(s => s.sets.reduce((tt,x) => tt + conv(x.w||0, s.w.unit, unit)*x.r, 0))), br = Math.max(...H.map(s => Math.max(...s.sets.map(x => x.r))));
      const pct = !isBW(id) ? `<div class="sec"><h2>Cargas pelo seu 1RM</h2></div><div class="kpis" style="--n:4">${[[95,2],[90,3],[85,5],[80,7],[75,9],[70,11],[65,14],[60,16]].map(([pp,rr]) => `<div class="kpi"><b style="font-size:1.1rem">${fmt(roundTo(best*pp/100, inc()))}</b><span>${pp}% · ~${rr} reps</span></div>`).join("")}</div>` : "";
      body = `<div class="card"><p class="sub" style="margin:0 0 6px">${metricLbl(id)} por treino</p><svg class="chart" data-chart="ex" data-v="${esc(id)}" role="img" aria-label="Evolução"></svg></div>
        <div class="kpis" style="--n:2"><div class="kpi"><b>${fmt(best)}</b><span>${metricLbl(id)}</span></div><div class="kpi"><b>${bw ? fmt(bw) : "–"}</b><span>maior carga (${unit})</span></div><div class="kpi"><b>${bv ? fmtK(bv) : "–"}</b><span>maior volume num treino</span></div><div class="kpi"><b>${br}</b><span>máx. reps numa série</span></div></div>${pct}`;
    }
  }
  const act = S.active ? `<button class="btn w full" data-a="addToActive" data-v="${esc(id)}" style="min-height:52px">${ico("plus")} Adicionar ao treino</button>` : `<button class="btn full" data-a="addToRoutine" data-v="${esc(id)}" style="min-height:52px">${ico("plus")} Adicionar a uma rotina</button>`;
  return pbar(e.name, `<button class="circ" data-a="fav" data-v="${esc(id)}" aria-label="Favoritar" style="${fav?"color:var(--acc)":""}">${ico("bm")}</button>`) + `<div class="wrap" style="padding-top:4px">${hero}<h2 style="font-size:1.6rem">${esc(e.name)}</h2>${e.en && e.en !== e.name ? `<p class="sub" style="margin:4px 0 0">${esc(e.en)}</p>` : ""}<div class="utabs" style="margin-top:12px">${tabs}</div>${body}<div style="margin-top:18px">${act}</div></div>`;
}
function pageWorkout(top){
  const w = W[top.v]; if(!w) return pbar("Treino") + `<div class="wrap"><p class="empty">Treino não encontrado.</p></div>`;
  return pbar(w.name) + `<div class="wrap" style="padding-top:6px"><p class="sub" style="margin:0 0 6px">${esc(dayLabel(w.start))}${w.imported ? " · importado do caderno" : " · "+new Date(w.start).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</p>
    <div class="kpis" style="--n:3"><div class="kpi"><b>${w.imported ? "–" : durTxt(w.end-w.start)}</b><span>tempo</span></div><div class="kpi"><b>${fmtK(volume(w))}</b><span>volume (${esc(w.unit)})</span></div><div class="kpi"><b>${setCount(w)}</b><span>séries</span></div></div>
    <div class="card">${bodySVG(musclesOf([w]), {scale:6, aria:"Músculos trabalhados neste treino"})}</div>
    ${w.items.map(x => `<div class="card"><button class="li" data-a="exopen" data-v="${esc(x.ex)}" style="padding:0 0 8px">${thumb(x.ex,"sm")}<b class="grow">${esc(EX(x.ex).name)}</b></button>${x.sets.map((s,j) => `<div class="row" style="font-size:.92rem;margin:3px 0;flex-wrap:nowrap"><span class="sub" style="width:26px">${s.k==="w"||s.wu?"A":s.k==="d"?"D":s.k==="f"?"F":j+1}</span><span class="grow">${s.w ? fmt(s.w)+" "+esc(w.unit)+" × " : ""}${fmt(s.r)}${EX(x.ex).t==="t"?" s":""}${s.rir!=null?` <span class="sub">(${s.rir===3?"3+":s.rir} sobrando)</span>`:""}</span></div>`).join("")}${x.note ? `<p class="sub" style="margin:6px 0 0">Nota: ${esc(x.note)}</p>` : ""}</div>`).join("")}
    <div class="row"><button class="btn" data-a="shareW" data-v="${esc(w.id)}">${ico("share")} Compartilhar</button><button class="btn" data-a="redo" data-v="${esc(w.id)}">${ico("play")} Repetir</button></div>
    <button class="btn r" data-a="delW" data-v="${esc(w.id)}" style="margin-top:12px">${ui.confirm==="delW"?"Toque de novo para apagar":"Apagar treino"}</button></div>`;
}
function pageRecovery(){
  const rec = recovery(), G = {"Empurrar":["Peito","Ombros","Tríceps"],"Puxar":["Costas","Bíceps","Antebraço","Trapézio"],"Pernas":["Quadríceps","Posterior","Glúteos","Panturrilha","Adutores"],"Core":["Abdômen","Lombar"]};
  return pbar("Recuperação muscular") + `<div class="wrap"><div class="row" style="flex-wrap:nowrap;gap:16px;margin:6px 0 10px"><div class="ring" style="--p:${rec._avg};margin:0;width:104px;height:104px"><div style="width:90px;height:90px;background:var(--bg)"><b>${rec._avg}<small>%</small></b><span>Recuperado</span></div></div><div><b style="font-size:1.1rem">Recuperação geral</b><p class="sub" style="margin:4px 0 0">Média de todos os grupos, estimada pelas séries dos últimos dias. Cada série cansa o músculo, que volta ao normal em cerca de 72 horas.</p></div></div>
    ${Object.keys(G).map(k => `<div class="sec"><h2>${k}</h2></div>${G[k].map(g => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap"><img src="${mimg(g)}" alt="" style="width:52px;height:52px;object-fit:contain"><div class="grow"><b>${g}</b><div class="sub">${ago(rec._last[g])}</div></div><span class="pct ${pctCls(rec[g])}">${rec[g]}%</span></div>`).join("")}`).join("")}</div>`;
}
const LOOKS = [["classic","Classic","Floating bar, glow, rounded","linear-gradient(135deg,#ff9a1a,#ff3d6e)"],["arena","Arena","Sporty, condensed type, docked bar","linear-gradient(135deg,#f97316 50%,#22c55e 50%)"],["mono","Mono","Black, hairlines, big numbers","linear-gradient(135deg,#000 50%,#fff 50%)"],["soft","Soft","Light, round cards, gentle depth","linear-gradient(135deg,#eef0f5 50%,#ff5a3c 50%)"]];
function applyLook(){ const v = (S.settings && S.settings.look) || "classic"; if(document.documentElement.dataset.look !== v){ document.documentElement.dataset.look = v; PAL = null; } }
function pageSettings(){
  const st = S.settings, unit = st.unit;
  const seg = (a, opts, v) => `<div class="seg" style="min-width:170px;background:var(--s2)">${opts.map(([val,l]) => `<button class="${String(v)===String(val)?"on":""}" data-a="${a}" data-v="${val}">${l}</button>`).join("")}</div>`;
  const line = (label, ctrl) => `<div class="setl">${label}${ctrl}</div>`;
  const eq = Object.keys(EQL).filter(k => !["corpo","outro","elastico"].includes(k)).map(k => `<button class="chip ${S.off.includes(k)?"":"on"}" data-a="eqOff" data-v="${k}" aria-pressed="${!S.off.includes(k)}">${EQL[k]}</button>`).join("");
  return pbar("Ajustes") + `<div class="wrap">
    <button class="profline" data-a="profSheet" style="margin-top:6px"><span class="av">${initial()}</span><span class="grow"><b>${esc(S.name || "Seu perfil")}</b><span class="sub">${esc(profTxt() || "Idade, altura e peso")}</span></span>${ico("chev")}</button>
    <div class="sec"><h2>Design</h2></div><p class="sub" style="margin:-4px 0 10px;font-size:.84rem">Four versions of the app. Switch freely, nothing else changes.</p>
    <div class="looks">${LOOKS.map(([k, n, d, c]) => `<button class="lookb ${(st.look||"classic")===k?"on":""}" data-a="lookSet" data-v="${k}" aria-pressed="${(st.look||"classic")===k}"><i style="background:${c}"></i><b>${n}</b><span>${d}</span></button>`).join("")}</div>
    <div class="sec"><h2>Treino</h2></div>
    ${line("Unidade", seg("unitMode", [["auto","Auto"],["lb","lb"],["kg","kg"]], S.settings.unitAuto === false ? unit : "auto"))}
    <p class="sub" style="font-size:.78rem;margin:6px 0 0">${S.settings.unitAuto === false ? "Unidade fixa." : `Automático pelo seu local (${esc(localInfo().tz || "fuso do aparelho")}): ${unit}. Os valores sempre mostram a conversão embaixo.`}</p>
    ${line("Meta por semana", seg("target", [[3,"3"],[4,"4"],[5,"5"],[6,"6"]], st.target))}
    ${line("Evitar supino deitado", seg("noLying", [[1,"Sim"],[0,"Não"]], st.noLying ? 1 : 0))}
    ${line("Som no fim do descanso", seg("sound", [[1,"Sim"],[0,"Não"]], st.sound ? 1 : 0))}
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding-top:12px"><label class="field"><span>Descanso (s)</span><input inputmode="numeric" value="${st.rest}" data-in="set" data-f="rest"></label><label class="field"><span>Incremento</span><input inputmode="decimal" value="${unit==="kg"?st.incKg:st.incLb}" data-in="set" data-f="${unit==="kg"?"incKg":"incLb"}"></label><label class="field"><span>Barra (${unit})</span><input inputmode="decimal" value="${unit==="kg"?st.barKg:st.barLb}" data-in="set" data-f="${unit==="kg"?"barKg":"barLb"}"></label></div>
    <div class="sec"><h2>Equipamentos da academia</h2></div><p class="sub" style="margin:-4px 0 10px">Desmarque o que não existe ou vive ocupado. As trocas sugeridas ignoram esses equipamentos.</p><div class="row">${eq}</div>
    <div class="sec"><h2>Notificações</h2></div>
    <button class="setl" data-a="push" data-k="notif">${ico("bell")}<span class="grow"><b>Notificações no celular</b><div class="sub">${S.notif && S.notif.on ? "On, "+esc(S.notif.tone)+" style" : "Off"}</div></span>${ico("chev")}</button>
    <div class="sec"><h2>Integrações</h2></div>
    <button class="setl" data-a="goalsSheet">${ico("food")}<span class="grow"><b>Metas de dieta</b><div class="sub">${S.nutri && S.nutri.kcal ? fmt0(S.nutri.kcal)+" kcal · protein "+fmt0(S.nutri.p)+" g" : "Not set yetinidas"}</div></span>${ico("chev")}</button>
    <button class="setl" data-a="push" data-k="coach">${ico("spark")}<span class="grow"><b>Assistentes de IA</b><div class="sub">Converse com o Claude ou o ChatGPT sobre seus treinos</div></span>${ico("chev")}</button>
    <div class="sec"><h2>Ferramentas</h2></div>
    <button class="setl" data-a="ormSheet">${ico("calc")}<span class="grow">Calculadora de 1RM</span>${ico("chev")}</button>
    <button class="setl" data-a="plateSheet">${ico("plates")}<span class="grow">Calculadora de anilhas</span>${ico("chev")}</button>
    ${window.claude ? "" : `<div class="sec"><h2>Conta e IA</h2></div>
    <button class="setl" data-a="sheet2" data-v="login">${ico("user")}<span class="grow"><b>Conta na nuvem</b><div class="sub">${R.cloud === "in" ? "Conectado como " + esc(R.email) : R.cloud === "err" ? "Sem conexão agora" : window.CargaCloud && CargaCloud.ready() ? "Entre para salvar na nuvem" : "Ainda não configurada"}</div></span>${ico("chev")}</button>
    <button class="setl" data-a="sheet2" data-v="aikeys">${ico("spark")}<span class="grow"><b>IA grátis</b><div class="sub">${window.CargaAI && CargaAI.ready() ? "Ativa" : "Coloque uma chave grátis do Gemini, Groq ou OpenRouter"}</div></span>${ico("chev")}</button>`}
    <div class="sec"><h2>Seus dados</h2></div><p class="sub" style="margin:-4px 0 10px">${R.mode === "db" && !window.claude ? "Salvo na sua conta na nuvem. Aparece em qualquer aparelho onde você entrar." : R.mode === "db" ? "Salvo na sua conta Claude. Aparece em qualquer aparelho onde você abrir este link, e só você vê." : "Salvo neste aparelho. Quando a conta conectar, os dados sobem sozinhos."}</p>
    <button class="setl" data-a="export">${ico("copy")}<span class="grow">Copiar backup</span>${ico("chev")}</button>
    <button class="setl" data-a="import">${ico("up")}<span class="grow">Restaurar backup</span>${ico("chev")}</button>
    <button class="setl" data-a="newEx">${ico("plus")}<span class="grow">Criar exercício</span>${ico("chev")}</button>
    <button class="setl" data-a="resetR" style="color:var(--red)">${ico("swap")}<span class="grow">${ui.confirm==="resetR"?"Toque de novo para restaurar":"Restaurar seu plano do ARC"}</span></button>
    <p class="sub" style="font-size:.78rem;margin-top:20px">Exercise illustrations and data by <a href="https://repdb.co" rel="nofollow" target="_blank" style="color:inherit">RepDB (repdb.co)</a>. Photos from Free Exercise DB (public domain). 3D exercise animations by <a href="https://github.com/murillowelsi/openreps" target="_blank" style="color:inherit">OpenReps</a> (CC BY 4.0), male and female figures. Extra exercise metadata by <a href="https://movekit.com" target="_blank" style="color:inherit">MoveKit</a>, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" style="color:inherit">CC BY 4.0</a>. Foods from the Brazilian Food Composition Table (TACO), NEPA/UNICAMP. Programs inspired by well-known methods, with no affiliation. Not medical advice.</p></div>`;
}

/* ===================== coach com IA ===================== */
function trainingSummary(n){
  const unit = S.settings.unit, p = prog(), rec = recovery();
  const sched = DAYS.map((d,i) => { const r = S.routines.find(x => x.id === S.settings.schedule[i]); return d+": "+(r ? r.name : "rest"); }).join(", ");
  const B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1);
  const lines = [
    profTxt() ? `Profile: ${profTxt()}${prof().sex ? ", "+(prof().sex === "f" ? "female" : "male") : ""}${S.profile && S.profile.btype ? ", body type "+S.profile.btype : ""}.` : "",
    `Units: ${unit}. Goal: ${S.settings.target} workouts a week. ${S.settings.noLying ? "Avoids lying bench press (flat, incline or decline on a bench)." : ""}`,
    p ? `Current program: ${p.name}.` : "No active program.",
    `Planned week: ${sched}.`,
    B.length ? `Body weight: ${B.slice(-4).map(b => `${b.d} ${fmt(conv(b.w,b.u,unit))}`).join("; ")} ${unit}.` : "",
    `Estimated recovery (%): ${GRPS.map(g => g+" "+rec[g]).join(", ")}.`,
    `Sets per muscle in the last 7 days: ${Object.entries(musclesOf(Object.values(W).filter(w => w.start >= Date.now()-7*864e5))).filter(([,v]) => v > 0).map(([g,v]) => g+" "+fmt(v)).join(", ") || "none"}.`,
    dietSummary(),
    `Recent workouts:`
  ];
  sortedW().slice(0, n).forEach(w => { lines.push(`- ${dkey(new Date(w.start))} ${w.name} (${w.imported ? "" : durTxt(w.end-w.start)+", "}${setCount(w)} sets): ` + w.items.map(x => `${EX(x.ex).name} ${x.sets.filter(isWork).map(s => (s.w ? fmt(conv(s.w,w.unit,unit))+"x" : "")+s.r+(s.rir!=null?"@"+s.rir+"rir":"")).join(",")}`).join("; ")); });
  if(!Object.keys(W).length) lines.push("- no workouts logged yet");
  return lines.filter(Boolean).join("\n");
}
function coachRules(){
  return `You are the strength training and sports nutrition coach inside the user's personal workout and diet app. Reply in US English, direct and practical, with concrete numbers (weights, sets, reps) when it helps. Be honest about risks and weak points, with no empty praise. Don't make up data: use only the summary below and the tools. If you suggest a new workout and tools are available, use search_exercises to find real ids and create_routine to save it, then tell the user the routine was created. Respect the user's preferences. If a body type is given, use it lightly: ectomorph means fewer sets per session, compound focus, longer rest and a bigger surplus; endomorph means a smaller surplus and more protein. The weight trend outranks the label. Use short lists with "- " when useful. No tables.\n\nCurrent summary of the user's data:\n${trainingSummary(8)}`;
}
function coachTools(){
  return [
    {name:"get_exercise_history", description:"Returns the last sessions of an exercise (date, sets with weight and reps). Use the English name or the id.", inputSchema:{type:"object", properties:{exercise:{type:"string"}}, required:["exercise"]},
      execute(inp){ const q = norm(String(inp.exercise||"")); let id = LIB[inp.exercise] || S.custom[inp.exercise] ? String(inp.exercise) : null; if(!id){ const f = Object.keys(hist()).find(k => norm(EX(k).name+" "+EX(k).en).includes(q)) || (LIBL.find(x => x.nn.includes(q))||{}).i; id = f; } if(!id) throw new Error("exercise not found"); const unit = S.settings.unit; return {exercise:EX(id).name, id, sessions:sessions(id).slice(0,8).map(s => ({date:dkey(new Date(s.w.start)), sets:s.sets.map(x => ({w:conv(x.w||0,s.w.unit,unit), r:x.r, rir:x.rir}))})), unit}; }},
    {name:"get_nutrition", description:"Returns what the user ate per day (items with grams, kcal and macros) and the goals, for the last N days (max 14).", inputSchema:{type:"object", properties:{days:{type:"number"}}},
      execute(inp){ const n = Math.max(1, Math.min(14, Number(inp.days)||7)), out = []; for(let i = n-1; i >= 0; i--){ const k = dkey(new Date(Date.now()-i*864e5)), dd = F[k]; if(!dd || !dd.items.length) continue; const t = tot(dd.items); out.push({date:k, kcal:Math.round(t.kcal), protein:Math.round(t.p), carbs:Math.round(t.c), fat:Math.round(t.f), water_ml:dd.water||0, items:dd.items.map(x => ({meal:mealName(x.m, dd), name:x.n, grams:x.g||null, kcal:Math.round(x.kcal), protein:Math.round(x.p)}))}); } return {goals:S.nutri ? {kcal:S.nutri.kcal, protein:S.nutri.p, carbs:S.nutri.c, fat:S.nutri.f, water_ml:S.nutri.water} : null, days:out}; }},
    {name:"search_exercises", description:"Searches the app's exercise library. Returns up to 15 with id, name, muscle group and equipment. Use before creating a routine.", inputSchema:{type:"object", properties:{query:{type:"string", description:"search term in English, e.g. 'row', 'lat pulldown'"}, muscle:{type:"string", description:"optional, one of these internal values: Peito (chest), Costas (back), Ombros (shoulders), Bíceps, Tríceps, Quadríceps, Posterior (hamstrings), Glúteos (glutes), Panturrilha (calves), Abdômen (abs)"}}, required:["query"]},
      execute(inp){ const terms = norm(String(inp.query||"")).split(" ").filter(Boolean), m = inp.muscle ? String(inp.muscle) : ""; return LIBL.filter(x => !x.h && x.c === "strength" && terms.every(t => x.nn.includes(t)) && (!m || x.g === m) && !(S.settings.noLying && x.ly)).slice(0,15).map(x => ({id:x.i, name:x.e || x.n, group:x.g, equipment:EQL[x.k]})); }},
    {name:"create_routine", description:"Creates a new routine in the user's My workouts. Changes or deletes nothing that exists. exercises takes ids returned by search_exercises.", inputSchema:{type:"object", properties:{name:{type:"string"}, focus:{type:"string"}, exercises:{type:"array", items:{type:"object", properties:{id:{type:"string"}, sets:{type:"number"}, reps:{type:"string"}, rest:{type:"number"}}, required:["id"]}}}, required:["name","exercises"]},
      execute(inp){ const items = (Array.isArray(inp.exercises) ? inp.exercises : []).map(x => ({ex:subLying(String(x.id)), n:Math.max(1, Math.min(10, Number(x.sets)||3)), reps:String(x.reps||"8-12"), rest:Math.max(30, Math.min(300, Number(x.rest)||90))})).filter(x => LIB[x.ex]); if(!items.length) throw new Error("no valid id; use search_exercises"); const id = "r"+uid(); S.routines.push({id, name:String(inp.name||"Coach workout").slice(0,60), focus:String(inp.focus||"Made by the coach").slice(0,120), items}); saveCore(true); ui.chatAct = (ui.chatAct||[]).concat(`Routine "${S.routines[S.routines.length-1].name}" created with ${items.length} exercises`); return {ok:true, routine_id:id, exercises:items.length}; }}
  ];
}
function md(t){
  const lines = esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").split(/\n/);
  let out = "", inList = false;
  lines.forEach(l => { const m = l.match(/^\s*[-•*]\s+(.*)/); if(m){ if(!inList){ out += "<ul>"; inList = true; } out += `<li>${m[1]}</li>`; } else { if(inList){ out += "</ul>"; inList = false; } if(l.trim()) out += `<p>${l.replace(/^#+\s*/,"")}</p>`; } });
  if(inList) out += "</ul>"; return out || "…";
}
function claudeLink(q){ return "https://claude.ai/new?q=" + encodeURIComponent(coachPrompt(q)); }
function coachPrompt(q){ return `You are my strength training and nutrition coach. Use the data from my workout app below to help me. Answer in English, direct and practical.\n\n${trainingSummary(5)}\n\nMy question: ${q || "Review my last weeks and tell me what to adjust."}`; }
function gptLink(q){ const prompt = `You are my strength training coach. Use the data from my workout app below to help me. Answer in English, direct and practical.\n\n${trainingSummary(5)}\n\nMy question: ${q || "Review my last few weeks and suggest changes to weight, volume and exercises."}`; return "https://chatgpt.com/?q=" + encodeURIComponent(prompt.slice(0, 3500)); }
function pageCoach(){
  const chat = ui.chat, busy = !!ui.chatCtl;
  const ok = window.claude ? R.sample !== null : !!(window.CargaAI && CargaAI.ready());
  const quick = ui.coachFocus === "diet" ? ["Como está minha dieta esta semana?","Estou comendo proteína suficiente?","O que comer depois do treino de hoje?","Monte um dia de refeições para bater minhas metas"] : ["Como foi minha última semana?","Sugira cargas para o meu próximo treino","Monte um treino de 45 minutos para hoje","Como está minha dieta esta semana?"];
  const msgs = chat.map((m,i) => m.role === "user" ? `<div class="msg u">${esc(m.content)}</div>` : `<div class="msg a" id="m${i}">${m.content ? md(m.content) : `<span class="sub">Pensando…</span>`}${m.act ? m.act.map(a => `<div class="act">✓ ${esc(a)}</div>`).join("") : ""}${m.err ? `<div class="err">${esc(m.err)}</div>` : ""}</div>`).join("");
  return pbar("Coach com IA", chat.length ? `<button class="circ" data-a="chatClear" aria-label="Nova conversa">${ico("trash")}</button>` : "") + `<div class="wrap" style="padding-bottom:0">
    ${window.claude ? `<div class="conn"><span class="lg" style="background:#d97757">C</span><div class="grow"><b>Claude</b><div class="sub">${ok ? "Conectado dentro do app. Lê seus treinos e sua dieta e pode criar rotinas." : "Não disponível nesta visualização. Abra o app pelo Claude."}</div></div>${ok ? `<span class="pct">Ativo</span>` : ""}</div>` : `<button class="conn" data-a="sheet2" data-v="aikeys" style="width:100%;text-align:left;border:0;color:var(--ink)"><span class="lg" style="background:#4285f4">IA</span><div class="grow"><b>IA grátis no app</b><div class="sub">${ok ? "Ativa. Lê seus treinos e sua dieta." : "Toque para colocar uma chave grátis do Gemini, Groq ou OpenRouter."}</div></div>${ok ? `<span class="pct">Ativo</span>` : ico("chev")}</button>
    <div class="conn"><span class="lg" style="background:#d97757">C</span><div class="grow"><b>Claude</b><div class="sub">Abre o app do Claude com o resumo e a pergunta.</div></div><a class="btn w sm" href="${esc(claudeLink(ui.chatDraft))}" target="_blank" rel="noopener">${ico("ext")} Abrir</a></div>
    <div class="conn"><span class="lg" style="background:#1f6feb">G</span><div class="grow"><b>Gemini</b><div class="sub">Copia o resumo e abre o Gemini. É só colar.</div></div><button class="btn w sm" data-a="openGemini">${ico("ext")} Abrir</button></div>`}
    <div class="conn" id="gpt"><span class="lg" style="background:#1a1a1a;border:1px solid var(--s3)">G</span><div class="grow"><b>ChatGPT</b><div class="sub">Abre o ChatGPT já com um resumo dos seus treinos e da dieta.</div></div><a class="btn w sm" href="${esc(gptLink(ui.chatDraft))}" target="_blank" rel="noopener">${ico("ext")} Abrir</a></div>
    <div class="row" style="margin-bottom:14px"><button class="btn sm" data-a="copySum">${ico("copy")} Copiar resumo dos treinos</button></div>
    ${chat.length ? "" : `<p class="sub" style="margin:10px 0 8px">Pergunte ao Claude</p><div class="row">${quick.map(q => `<button class="chip" data-a="ask" data-v="${esc(q)}">${esc(q)}</button>`).join("")}</div>`}
    <div class="msgs" id="msgs">${msgs}</div></div>
    <div class="chatbar"><div class="in"><textarea id="chatIn" rows="1" placeholder="${ok ? "Pergunte sobre seus treinos" : "Indisponível aqui"}" data-in="chat" aria-label="Mensagem para o Claude">${esc(ui.chatDraft||"")}</textarea>${busy ? `<button class="circ" data-a="chatStop" aria-label="Parar" style="width:44px;height:44px">${ico("stop")}</button>` : `<button class="circ" data-a="chatSend" aria-label="Enviar" style="width:44px;height:44px;background:var(--acc);color:#fff">${ico("send")}</button>`}</div></div>`;
}
function scrollChat(){ const el = $("page"); requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; }); }
async function askCoach(text){
  text = String(text||"").trim(); if(!text || ui.chatCtl) return;
  const sample = await getSample().catch(() => null);
  if(!sample){ if(!window.claude) openSheet({k:"aikeys"}); else toast("Claude indisponível nesta visualização"); renderPage(); return; }
  ui.chat.push({role:"user", content:text}); ui.chatDraft = "";
  const msg = {role:"assistant", content:""}; ui.chat.push(msg); ui.chatAct = [];
  const ctl = new AbortController(); ui.chatCtl = ctl; renderPage();
  const turns = [{role:"user", content:coachRules()}].concat(ui.chat.slice(0,-1).slice(-12).filter(m => m.content).map(m => ({role:m.role, content:m.content})));
  const opts = {cache:false, signal:ctl.signal, onText:({text}) => { msg.content = text; const el = $("m"+(ui.chat.length-1)); if(el){ el.innerHTML = md(text); scrollChat(); } }};
  try{ const lim = await sample.limits().catch(() => null); if(lim && lim.tools) opts.tools = coachTools(); }catch(e){}
  try{ const r = await sample(turns, opts); msg.content = r.text; if(r.truncated) msg.err = "Resposta cortada. Peça algo mais curto."; }
  catch(e){ msg.content = e && e.text || ""; const c = e && e.code; msg.err = c === "cancelled" ? "" : c === "not_granted" ? "Você não autorizou o app a usar o Claude. Toque em enviar de novo para permitir." : c === "rate_limited" ? "Limite de uso atingido. Tente mais tarde." : c === "sampling_disabled" ? "O Claude não está disponível nesta conta." : "Não consegui responder agora. Tente de novo."; if(c === "sampling_disabled") R.sample = null; }
  if(ui.chatAct && ui.chatAct.length) msg.act = ui.chatAct;
  ui.chatCtl = null; lsSet("carga.chat", ui.chat.slice(-30)); render(); scrollChat();
}

/* ===================== tela do treino ===================== */
function renderWork(){
  const el = $("work");
  if(!S.active || !ui.open){ el.classList.remove("on"); el.innerHTML = ""; drawRest(); lockScroll(); return; }
  const a = S.active, unit = a.unit, keep = el.classList.contains("on") ? el.scrollTop : 0;
  const doneN = a.items.reduce((t,x) => t + x.sets.filter(s => s.done).length, 0), totN = Math.max(1, a.items.reduce((t,x) => t + x.sets.length, 0));
  const vol = a.items.reduce((t,x) => t + x.sets.filter(s => s.done && s.k !== "w").reduce((u,s) => u + (num(s.w)||0)*(num(s.r)||0), 0), 0);
  const cards = a.items.map((x,i) => {
    const e = EX(x.ex), sug = suggest(x.ex, x.reps, unit), prev = sessions(x.ex)[0], isT = e.t === "t";
    const ss = x.sg && ((a.items[i-1]||{}).sg === x.sg || (a.items[i+1]||{}).sg === x.sg);
    const prevW = prev ? prev.it.sets.filter(isWork) : [];
    let wn = 0;
    const rows = x.sets.map((s,j) => {
      const ph = placeholder(x, j, sug), label = s.k === "w" ? "A" : s.k === "d" ? "D" : s.k === "f" ? "F" : String(++wn), pv = s.k === "w" ? null : prevW[wn-1];
      const pvTxt = pv ? (pv.w ? fmt(conv(pv.w, prev.w.unit, unit))+"×" : "")+fmt(pv.r) : "–";
      return `<tr class="${s.done?"done":""}"><td class="n"><button class="snum ${s.k||""}" data-a="stype" data-i="${i}" data-j="${j}" aria-label="Série ${j+1}. Toque para mudar o tipo">${label}</button></td>
        <td class="pv"><button data-a="copyprev" data-i="${i}" data-j="${j}" data-p="${wn-1}" ${pv?"":"disabled"}>${pvTxt}</button></td>
        <td><input class="si" inputmode="decimal" value="${esc(s.w)}" placeholder="${esc(ph.w === "" || ph.w == null ? "0" : fmt(ph.w))}" data-in="sw" data-i="${i}" data-j="${j}" aria-label="${e.t==="as"?"Ajuda":"Peso"} série ${j+1}"><small class="alt" id="alt-${i}-${j}">${altU(num(s.w) || num(ph.w) || 0, unit)}</small></td>
        <td><input class="si" inputmode="numeric" value="${esc(s.r)}" placeholder="${esc(ph.r||"")}" data-in="sr" data-i="${i}" data-j="${j}" aria-label="${isT?"Segundos":"Repetições"} série ${j+1}"></td>
        <td class="ok"><button class="tick" data-a="tick" data-i="${i}" data-j="${j}" aria-label="Concluir série ${j+1}">${ico("check","")}</button></td></tr>`;
    }).join("");
    const lastDone = x.sets.map((s,j) => s.done && s.k !== "w" ? j : -1).filter(j => j >= 0).pop();
    const rir = lastDone != null && !isT ? `<div class="rir">Reps left? ${[0,1,2,3].map(v => `<button class="${x.sets[lastDone].rir===v?"on":""}" data-a="rir" data-i="${i}" data-j="${lastDone}" data-v="${v}">${v===3?"3+":v}</button>`).join("")}</div>` : "";
    return `<section class="ex ${ss?"ss":""}" style="${ss?"--ssc:"+sgColor(x.sg):""}" aria-label="${esc(e.name)}">
      <div class="hd">${thumb(x.ex, "", "button", `data-a="exopen" data-v="${esc(x.ex)}" aria-label="Detalhes"`)}<div class="grow">${ss?`<div class="ssl">SUPERSET</div>`:""}<button class="nm" data-a="exopen" data-v="${esc(x.ex)}">${esc(e.name)}</button><div class="mt">${esc(x.reps||"")}${isT?" s":" reps"} · descanso ${mmss(x.rest||S.settings.rest)}</div></div><button class="kb" data-a="xmenu" data-i="${i}" aria-label="Opções do exercício">${ico("more")}</button></div>
      <div class="sug ${sug.kind==="up"?"up":""}">${sug.txt}${sug.w ? ` <span class="altc">(${altU(sug.w, unit)})</span>` : ""}</div>
      <table class="sets"><thead><tr><th>SÉRIE</th><th>ANTERIOR</th><th>${e.t==="as"?"AJUDA":e.t==="bw"?"+"+unit.toUpperCase():unit.toUpperCase()}</th><th>${isT?"SEG":"REPS"}</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      ${rir}${x.note ? `<p class="sub" style="margin:4px 12px 0">Nota: ${esc(x.note)}</p>` : ""}
      <button class="addset" data-a="addset" data-i="${i}">${ico("plus")} Adicionar série</button></section>`;
  }).join("");
  el.innerHTML = `<div class="pbar"><div class="in"><button class="circ" data-a="min" aria-label="Minimizar">${ico("chevd")}</button><div class="grow"><b style="display:block;font-size:1.05rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(a.name)}</b><span class="sub"><span id="elapsed">${mmss((Date.now()-a.start)/1000)}</span> · ${doneN}/${totN} séries · ${fmtK(vol)} ${unit}</span></div><button class="btn o sm" data-a="finish" style="min-height:38px">Terminar</button></div><div class="prog"><i style="width:${doneN/totN*100}%"></i></div></div>
    <div class="wrap" style="padding-top:12px;padding-bottom:130px">${cards || `<p class="empty">Adicione o primeiro exercício.</p>`}
      <button class="btn w full" data-a="addEx" style="min-height:52px">${ico("plus")} Adicionar exercícios</button>
      <div class="row" style="margin-top:10px;justify-content:center"><button class="btn r" data-a="discard">${ui.confirm==="discard"?"Toque de novo para descartar":"Descartar treino"}</button></div>
      <p class="sub" style="font-size:.76rem;text-align:center">Toque no número da série para marcar aquecimento (A), drop set (D) ou falha (F).</p></div>`;
  el.classList.add("on"); el.scrollTop = keep; lockScroll(); drawRest();
}
function drawRest(){
  const el = $("rest"), a = S.active;
  if(!a || !ui.open || !a.restEnd){ el.classList.remove("on"); return; }
  const left = (a.restEnd - Date.now())/1000;
  if(left <= -6){ a.restEnd = 0; el.classList.remove("on","end"); return; }
  if(left <= 0 && !a.restRang){ a.restRang = true; beep(); }
  el.classList.add("on"); el.classList.toggle("end", left <= 0);
  const pct = a.restDur ? Math.max(0, Math.min(100, (1 - left/a.restDur)*100)) : 0;
  const html = left > 0 ? `<span class="tm">${mmss(left)}</span><span class="grow" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Descanso</span><button data-a="rest" data-v="-15">−15</button><button data-a="rest" data-v="15">+15</button><button data-a="rest" data-v="skip">Pular</button><span class="rb" style="width:${pct}%"></span>`
    : `<span class="tm">0:00</span><span class="grow" style="font-weight:800">Próxima série</span><button data-a="rest" data-v="skip">Ok</button>`;
  if(el.dataset.k !== html){ el.innerHTML = html; el.dataset.k = html; }
}

/* ===================== folhas ===================== */
function openSheet(s){ ui.sheet = s; renderSheet(); }
function closeSheet(){ ui.sheet = null; renderSheet(); }
function renderSheet(){
  const sh = $("sheet"), pan = $("pan");
  if(!ui.sheet){ sh.classList.remove("on"); pan.innerHTML = ""; lockScroll(); return; }
  const f = {login:shLogin, aikeys:shAIKeys, xinfo:shXinfo, xmore:shXmore, howlog:shHowlog, folders:shFolders, folderMenu:shFolderMenu, folderNew:shFolderNew, profile:shProfile, newMeal:shNewMeal, mealMenu:shMealMenu, fadd:shFadd, portion:shPortion, fedit:shFedit, fquick:shFquick, fnewFood:shFnewFood, fdesc:shFdesc, goals:shGoals, ai:shAI, xmenu:shXmenu, rmenu:shRmenu, note:shNote, summary:shSummary, share:shShare, export:shExport, import:shImport, newEx:shNewEx, plates:shPlates, orm:shOrm, bw:shBw, meas:shMeas, restEdit:shRest, toRoutine:shToRoutine, filter:shFilter, dayPick:shDayPick, goal:shGoal}[ui.sheet.k];
  const was = sh.classList.contains("on") && sh.dataset.k === ui.sheet.k, keep = pan.scrollTop;
  pan.innerHTML = `<div class="grab"></div>` + f(); sh.dataset.k = ui.sheet.k;
  const opening = !sh.classList.contains("on");
  sh.classList.add("on"); pan.scrollTop = was ? keep : 0; lockScroll(); drawCharts();
  if(opening){ pan.classList.remove("up"); void pan.offsetWidth; pan.classList.add("up"); }
}
function shLogin(){
  const mode = ui.sheet.mode || "in";
  if(R.cloud === "in") return shHead("Sua conta") + `<p class="sub" style="margin-top:-4px">Conectado como <b>${esc(R.email)}</b>. Treinos, dieta e ajustes ficam salvos na nuvem e aparecem em qualquer aparelho.</p><button class="btn full" data-a="cloudOut">Sair da conta</button>`;
  return shHead(mode === "up" ? "Criar conta" : "Entrar") + `<p class="sub" style="margin-top:-4px">${mode === "up" ? "Crie a conta uma vez. Depois é só entrar em qualquer aparelho." : "Entre para salvar seus treinos e sua dieta na nuvem. Sem conta, tudo fica só neste aparelho."}</p>
    <label class="field"><span>E-mail</span><input id="ce" type="email" autocomplete="email" inputmode="email" value="${esc(ui.sheet.email || "")}"></label>
    <label class="field"><span>Senha</span><input id="cp" type="password" autocomplete="${mode === "up" ? "new-password" : "current-password"}"></label>
    ${ui.sheet.err ? `<p class="sub" style="color:var(--red)">${esc(ui.sheet.err)}</p>` : ""}${ui.sheet.msg ? `<p class="sub" style="color:var(--good)">${esc(ui.sheet.msg)}</p>` : ""}
    <button class="btn w full" data-a="${mode === "up" ? "cloudUp" : "cloudIn"}" ${ui.sheet.busy ? "disabled" : ""}>${ui.sheet.busy ? "Aguarde…" : mode === "up" ? "Criar conta" : "Entrar"}</button>
    <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn sm" data-a="cloudMode" data-v="${mode === "up" ? "in" : "up"}">${mode === "up" ? "Já tenho conta" : "Criar conta"}</button>${mode === "in" ? `<button class="btn sm" data-a="cloudReset">Esqueci a senha</button>` : ""}</div>`;
}
function shAIKeys(){
  const st = window.CargaAI ? CargaAI.get() : {}, keys = st.keys || {}, P = window.CargaAI ? CargaAI.P : {};
  return shHead("IA grátis") + `<p class="sub" style="margin-top:-4px">Coach, foto do prato, descrição de refeição e traduções usam uma IA com chave grátis. Coloque uma ou mais: quando uma atinge o limite do dia, a próxima responde. As chaves ficam só neste aparelho.</p>
    ${Object.keys(P).map(k => `<label class="field"><span>${esc(P[k].name)} · <a href="${P[k].keyUrl}" target="_blank" rel="noopener" style="color:var(--blue)">pegar chave grátis</a></span><input id="ak-${k}" type="password" autocomplete="off" placeholder="Cole a chave aqui" value="${esc(keys[k] || "")}"><span style="font-size:.74rem">${esc(P[k].note)}</span></label>`).join("")}
    ${ui.sheet.msg ? `<p class="sub">${esc(ui.sheet.msg)}</p>` : ""}
    <div class="row"><button class="btn w" data-a="aiKeysSave">Salvar</button><button class="btn" data-a="aiKeysTest" ${ui.sheet.busy ? "disabled" : ""}>${ui.sheet.busy ? "Testando…" : "Testar"}</button></div>`;
}
const shHead = t => `<div class="sh"><span style="width:38px"></span><h2>${esc(t)}</h2><button class="circ" data-a="close" aria-label="Fechar">${ico("x")}</button></div>`;
function shFilter(){
  const f = ui.xf, n = exFiltered().length;
  const groups = ["Peito","Bíceps","Tríceps","Abdômen","Glúteos","Quadríceps","Posterior","Costas","Ombros","Antebraço","Panturrilha","Trapézio","Lombar","Adutores"];
  return shHead("Filtro") + `<p style="font-weight:700;margin:4px 0 10px">Equipamento</p><div class="ftiles">${Object.keys(EQL).map(k => `<button class="${f.e===k?"on":""}" data-a="xe" data-v="${k}"><span><img src="eq/${EQIMG[k]}.webp" alt=""></span>${esc(EQL[k])}</button>`).join("")}</div>
    <p style="font-weight:700;margin:18px 0 10px">Parte do corpo</p><div class="ftiles">${groups.map(g => `<button class="${f.g===g?"on":""}" data-a="xg" data-v="${esc(g)}"><span style="border-radius:16px"><img src="${mimg(g)}" alt="" style="width:86%;height:86%"></span>${esc(g)}</button>`).join("")}<button class="${f.g==="Cardio"?"on":""}" data-a="xg" data-v="Cardio"><span><img src="eq/treadmill.webp" alt=""></span>Cardio</button><button class="${f.g==="Alongamento"?"on":""}" data-a="xg" data-v="Alongamento"><span><img src="eq/stability-ball.webp" alt=""></span>Alongamento</button></div>
    <div class="row" style="margin:18px 0"><button class="chip ${f.fav?"on":""}" data-a="xff" data-v="fav">${ico("bm")} Favoritos</button><button class="chip ${f.done?"on":""}" data-a="xff" data-v="done">${ico("check")} Já feitos</button><button class="chip ${f.custom?"on":""}" data-a="xff" data-v="custom">${ico("user")} Personalizados</button></div>
    <div class="row" style="justify-content:space-between;position:sticky;bottom:0;background:var(--bg);padding:10px 0"><button class="btn" data-a="xclear" style="background:none">Limpar tudo</button><button class="btn w" data-a="close">Mostrar ${n} exercícios</button></div>`;
}
function shDayPick(){ const i = ui.sheet.i; return shHead(DAYSL[i][0].toUpperCase()+DAYSL[i].slice(1)) + `<div class="menu">${S.routines.map(r => `<button data-a="setDay" data-v="${esc(r.id)}">${thumb((r.items[0]||{}).ex,"sm")}<span class="grow">${esc(r.name)}<div class="sub">${r.items.length} exercícios</div></span>${S.settings.schedule[i]===r.id ? ico("check") : ""}</button>`).join("")}<button data-a="setDay" data-v="">${ico("x")}<span class="grow">Descanso</span>${!S.settings.schedule[i] ? ico("check") : ""}</button></div>`; }
function shGoal(){ const unit = S.settings.unit; return shHead("Meta de peso") + `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="goalv" inputmode="decimal" value="${esc(S.goalW||"")}" placeholder="Meta" aria-label="Weight goal in ${unit}"><span class="sub">${unit}</span><button class="btn w" data-a="saveGoal">Salvar</button></div>`; }
function shXmenu(){
  const i = ui.sheet.i, x = S.active.items[i], e = EX(x.ex), nx = S.active.items[i+1];
  const barbell = ["barra","smith","ez"].includes(e.k);
  return shHead(e.name) + `<div class="menu">
    <button data-a="swap" data-i="${i}">${ico("swap")} Trocar exercício</button>
    ${nx ? `<button data-a="superset" data-i="${i}">${ico("link")} ${x.sg && nx.sg === x.sg ? "Desfazer superset com o próximo" : "Superset com "+esc(EX(nx.ex).name)}</button>` : ""}
    ${e.t === "w" || e.t === "bw" ? `<button data-a="warmup" data-i="${i}">${ico("flame")} Adicionar aquecimento</button>` : ""}
    <button data-a="note" data-i="${i}">${ico("note")} Nota</button>
    <button data-a="restEdit" data-i="${i}">${ico("clock")} Descanso (${mmss(x.rest||S.settings.rest)})</button>
    ${barbell ? `<button data-a="plateSheet" data-v="${esc(num((x.sets.find(s=>s.w!=="")||{}).w)||"")}">${ico("plates")} Calculadora de anilhas</button>` : ""}
    <button data-a="amove" data-i="${i}" data-d="-1" ${i===0?"disabled":""}>${ico("up")} Mover para cima</button>
    <button data-a="amove" data-i="${i}" data-d="1" ${i===S.active.items.length-1?"disabled":""}>${ico("down")} Mover para baixo</button>
    <button data-a="rmset" data-i="${i}" ${x.sets.length<=1?"disabled":""}>${ico("trash")} Tirar a última série</button>
    <button class="r" data-a="arm" data-i="${i}">${ico("trash")} ${ui.confirm==="arm"+i?"Toque de novo para remover":"Remover exercício"}</button></div>`;
}
function shRmenu(){ const r = curR(), i = ui.sheet.i, x = r.items[i], nx = r.items[i+1]; return shHead(EX(x.ex).name) + `<div class="menu"><button data-a="rswap" data-i="${i}">${ico("swap")} Trocar exercício</button>${nx ? `<button data-a="rsuperset" data-i="${i}">${ico("link")} ${x.sg && nx.sg === x.sg ? "Desfazer superset com o próximo" : "Superset com "+esc(EX(nx.ex).name)}</button>` : ""}<button data-a="rmove" data-i="${i}" data-d="-1" ${i===0?"disabled":""}>${ico("up")} Mover para cima</button><button data-a="rmove" data-i="${i}" data-d="1" ${i===r.items.length-1?"disabled":""}>${ico("down")} Mover para baixo</button><button class="r" data-a="rdel" data-i="${i}">${ico("trash")} ${ui.confirm==="rdel"+i?"Toque de novo para remover":"Remover da rotina"}</button></div>`; }
function shNote(){ const x = S.active && S.active.items[ui.sheet.i]; return shHead("Nota") + `<textarea class="inp" id="notein" style="min-height:120px" placeholder="Ex. banco na posição 4, pegada fechada">${esc(x ? x.note||"" : "")}</textarea><button class="btn w full" data-a="saveNote" style="margin-top:10px">Salvar</button>`; }
function shRest(){ const x = S.active.items[ui.sheet.i], cur = x.rest || S.settings.rest; return shHead("Descanso") + `<div class="row">${[30,45,60,75,90,120,150,180,240].map(v => `<button class="chip ${v===cur?"on":""}" data-a="setRest" data-v="${v}">${mmss(v)}</button>`).join("")}</div>`; }
function shSummary(){
  const sm = ui.summary || {}, w = sm.w; if(!w) return shHead("Treino salvo");
  return `<div style="text-align:center;padding:6px 0 4px"><p class="sub">Treino concluído</p><h2 style="font-size:2rem">${esc(w.name)}</h2></div>
    <div class="kpis" style="--n:3"><div class="kpi"><b>${durTxt(w.end-w.start)}</b><span>tempo</span></div><div class="kpi"><b>${fmtK(volume(w))}</b><span>volume (${esc(w.unit)})</span></div><div class="kpi"><b>${setCount(w)}</b><span>séries</span></div></div>
    <div class="card">${bodySVG(musclesOf([w]), {scale:6})}</div>
    ${sm.prs.length ? `<div class="sec" style="margin-top:6px"><h2>Recordes de hoje</h2></div><ul class="list">${sm.prs.map(([n,t]) => `<li class="li"><span class="pr">PR</span><span class="grow"><b>${esc(n)}</b><div class="s">${esc(t)}</div></span></li>`).join("")}</ul>` : `<p class="sub">Sem recorde hoje. O que conta é repetir semana que vem com um pouco mais.</p>`}
    ${sm.changed && sm.rid ? `<div class="card" style="margin-top:12px"><p style="margin:0 0 10px">Você mudou exercícios ou séries em relação à rotina. Quer salvar assim para a próxima vez?</p><button class="btn w" data-a="updR">Atualizar rotina</button></div>` : ""}
    <button class="btn w full" data-a="shareW" data-v="${esc(w.id)}" style="margin-top:14px;min-height:52px">${ico("share")} Cartão para compartilhar</button>
    <button class="btn full" data-a="close" style="margin-top:10px">Fechar</button>`;
}
function shShare(){ return shHead("Cartão do treino") + `<div class="share" id="shareBox"><p class="sub">Gerando imagem…</p></div><p class="sub" style="margin-top:10px">No celular, toque e segure a imagem para salvar ou compartilhar.</p>`; }
function shExport(){ const json = JSON.stringify({app:"carga", v:3, at:Date.now(), core:S, workouts:W, food:F}); return shHead("Backup") + `<p class="sub" style="margin-top:-4px">Copie e guarde numa nota ou mande para o seu e-mail. Para restaurar, cole em Ajustes, Restaurar backup.</p><button class="btn w" data-a="copy">Copiar backup</button><textarea class="inp" id="exp" readonly style="margin-top:10px;min-height:160px;font-size:12px;font-family:ui-monospace,monospace">${esc(json)}</textarea>`; }
function shImport(){ return shHead("Restaurar backup") + `<p class="sub" style="margin-top:-4px">Cole o texto do backup ou escolha o arquivo. Os treinos se juntam aos que já estão aqui, e rotinas e ajustes passam a ser os do backup.</p><textarea class="inp" id="imp" style="min-height:140px;font-size:12px" placeholder="Cole aqui"></textarea><div class="row" style="margin-top:10px"><button class="btn w" data-a="doImport">Restaurar</button><label class="btn">Escolher arquivo<input type="file" id="impf" accept=".json,.txt,application/json,text/plain" hidden></label></div>`; }
function shNewEx(){
  const sel = (id, opts, v) => `<select id="${id}">${Object.entries(opts).map(([k,l]) => `<option value="${esc(k)}" ${k===v?"selected":""}>${esc(l)}</option>`).join("")}</select>`;
  const g = {}; GRPS.forEach(x => g[x] = x);
  return shHead("Criar exercício") + `<label class="field"><span>Nome</span><input id="nx-name" value="${esc(ui.sheet.q||"")}" autocomplete="off" style="font-size:1.2rem;font-weight:700"></label>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Músculo principal</span>${sel("nx-g", g, "Peito")}</label><label class="field"><span>Equipamento</span>${sel("nx-k", EQL, "maquina")}</label><label class="field"><span>Tipo de registro</span>${sel("nx-t", TYPES, "w")}</label><label class="field"><span>Ilustração parecida (opcional)</span><input id="nx-img" placeholder="Ex. pec deck" autocomplete="off"></label></div>
    <label class="field"><span>Anotação</span><textarea id="nx-cue"></textarea></label><button class="btn w full" data-a="saveEx">Salvar exercício</button>`;
}
function plateCalc(total, unit){ const bar = unit === "kg" ? +S.settings.barKg || 20 : +S.settings.barLb || 45, plates = unit === "kg" ? [25,20,15,10,5,2.5,1.25] : [45,35,25,10,5,2.5]; let side = (total - bar)/2; const out = []; if(side < 0) return {bar, out, rest:side}; plates.forEach(p => { while(side >= p - 1e-9){ out.push(p); side -= p; } }); return {bar, out, rest:side}; }
function shPlates(){
  const unit = S.settings.unit, v = num(ui.sheet.v) || "", res = v ? plateCalc(v, unit) : null;
  const vis = res && res.out.length ? `<div class="row" style="gap:3px;align-items:center;justify-content:center;margin:18px 0;flex-wrap:nowrap"><span style="width:44px;height:8px;background:var(--mut);border-radius:3px"></span>${res.out.map(p => `<span style="width:${p>=20?18:p>=10?14:10}px;height:${Math.round(40+(p/(unit==="kg"?25:45))*70)}px;border-radius:4px;background:${p>=(unit==="kg"?20:45)?"var(--acc)":p>=(unit==="kg"?10:25)?"var(--blue)":"var(--mut)"}"></span>`).join("")}<span style="width:12px;height:30px;background:var(--mut);border-radius:3px"></span></div>` : "";
  return shHead("Calculadora de anilhas") + `<label class="field"><span>Peso total (${unit})</span><input id="plv" inputmode="decimal" value="${esc(v)}" data-in="plv"></label>${res ? (res.rest < 0 ? `<p>Menos que a barra (${fmt(res.bar)} ${unit}).</p>` : `${vis}<p style="text-align:center;font-size:1.1rem"><b>Cada lado:</b> ${res.out.length ? res.out.map(fmt).join(" + ") : "nada"} ${unit}</p><p class="sub" style="text-align:center">Barra de ${fmt(res.bar)} ${unit}${res.rest > .01 ? `. Sobram ${fmt(res.rest*2)} ${unit} que não fecham com anilhas comuns.` : ""}</p>`) : `<p class="sub">Digite o peso total com a barra. O peso da barra se ajusta nos ajustes.</p>`}`;
}
function shOrm(){
  const unit = S.settings.unit, w = num(ui.sheet.w), r = num(ui.sheet.r), one = w && r ? (r === 1 ? w : (w*(1+r/30) + w*36/(37-Math.min(r,36)))/2) : null;
  return shHead("Calculadora de 1RM") + `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Carga (${unit})</span><input inputmode="decimal" value="${esc(ui.sheet.w||"")}" data-in="ormw"></label><label class="field"><span>Repetições</span><input inputmode="numeric" value="${esc(ui.sheet.r||"")}" data-in="ormr"></label></div>
    ${one ? `<div style="text-align:center;margin:10px 0"><p class="sub">1RM estimado</p><b class="num" style="font-size:3rem">${fmt(one,0)} ${unit}</b><p class="sub" style="font-size:.8rem">Média das fórmulas de Epley e Brzycki. Fica menos preciso acima de 10 reps.</p></div><div class="kpis" style="--n:4">${[[95,2],[90,4],[85,6],[80,8],[75,10],[70,12],[65,15],[60,18]].map(([p,rr]) => `<div class="kpi"><b style="font-size:1.1rem">${fmt(roundTo(one*p/100, inc()))}</b><span>${p}% · ~${rr} reps</span></div>`).join("")}</div>` : `<p class="sub">Coloque uma série recente feita perto da falha.</p>`}`;
}
function shBw(){ const unit = S.settings.unit, B = S.body.slice().sort((a,b) => a.d < b.d ? 1 : -1); return shHead("Peso corporal") + `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="bwv" inputmode="decimal" placeholder="Peso de hoje" aria-label="Today's weight in ${unit}"><span class="sub">${unit}</span><button class="btn w" data-a="saveBw">Salvar</button></div><p class="sub" style="font-size:.82rem">Pese-se de manhã, em jejum, algumas vezes por semana.</p><ul class="list" style="margin-top:6px">${B.slice(0,14).map(b => `<li class="li" style="border-bottom:1px solid var(--line)"><span class="grow">${shortDate(new Date(b.d+"T12:00").getTime())}</span><b>${fmt(conv(b.w,b.u,unit))} ${unit}</b><button class="circ" data-a="delBw" data-v="${esc(b.d)}" aria-label="Apagar">${ico("trash")}</button></li>`).join("")}</ul>`; }
function shMeas(){
  const k = ui.sheet.mk, unitOf = k => k === "% de gordura" ? "%" : k === "Altura" ? "cm" : "cm";
  const l = S.meas.filter(m => m.k === k).sort((a,b) => a.d < b.d ? 1 : -1);
  return shHead(k || "Nova medida") + (k ? "" : `<label class="field"><span>Nome da medida</span><input id="mk" placeholder="Ex. antebraço" autocomplete="off"></label>`) + `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="mv" inputmode="decimal" placeholder="Valor" aria-label="Valor"><span class="sub">${k ? unitOf(k) : "cm"}</span><button class="btn w" data-a="saveMeas">Salvar</button></div><p class="sub" style="font-size:.82rem">Meça sempre no mesmo ponto, de manhã, sem contrair.</p>${l.length ? `<ul class="list">${l.map(m => `<li class="li" style="border-bottom:1px solid var(--line)"><span class="grow">${shortDate(new Date(m.d+"T12:00").getTime())}</span><b>${fmt(m.v)} ${esc(m.u)}</b></li>`).join("")}</ul>` : ""}`;
}
function shToRoutine(){ return shHead("Adicionar a qual rotina?") + `<div class="menu">${S.routines.map(r => `<button data-a="toR" data-v="${esc(r.id)}">${esc(r.name)}</button>`).join("")}<button data-a="toR" data-v="">${ico("plus")} Nova rotina</button></div>`; }

/* ===================== gráficos novos ===================== */
function drawCharts(){
  requestAnimationFrame(() => document.querySelectorAll("svg[data-chart]").forEach(svg => {
    const unit = S.settings.unit, k = svg.dataset.chart;
    if(k === "ex"){ const id = svg.dataset.v; line(svg, sessions(id).map(s => ({x:s.w.start, y:metric(id, s, unit)})).reverse().filter(p => p.y > 0), isBW(id) ? (EX(id).t === "t" ? "s" : "reps") : unit); }
    else if(k === "body") line(svg, S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1).map(b => ({x:new Date(b.d+"T12:00").getTime(), y:conv(b.w, b.u, unit)})), unit);
    else if(k === "wk") wline(svg, weekSeries());
    else if(k === "radar") radar(svg, +svg.dataset.days || 91);
    else if(k === "kcal7") kcalBars(svg);
  }));
}
function wline(svg, arr){
  const W_ = svg.clientWidth || 340, H_ = 190, L = 6, Rr = 46, T = 14, B = 18;
  svg.setAttribute("viewBox", `0 0 ${W_} ${H_}`);
  const max = Math.max(1, ...arr.map(a => a.y)), n = arr.length;
  const X = i => L + (n === 1 ? 0 : i/(n-1))*(W_ - L - Rr), Y = v => T + (1 - v/max)*(H_ - T - B);
  let g = "";
  [0, .5, 1].forEach(f => { const y = Y(max*f); g += `<line x1="${L}" x2="${W_-Rr+6}" y1="${y}" y2="${y}" stroke="var(--s2)"/><text x="${W_-Rr+12}" y="${y+4}" font-size="10" fill="var(--mut)">${esc(metFmt(max*f))}</text>`; });
  g += `<line x1="${X(n-1)}" x2="${X(n-1)}" y1="${T}" y2="${H_-B}" stroke="var(--ink)" stroke-width="1.5"/>`;
  g += `<path d="${arr.map((a,i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(a.y).toFixed(1)).join("")}" fill="none" stroke="var(--blue)" stroke-width="2"/>`;
  g += arr.map((a,i) => `<circle cx="${X(i)}" cy="${Y(a.y)}" r="${i===n-1?5:3.5}" fill="${i===n-1?"var(--blue)":"var(--bg)"}" stroke="var(--blue)" stroke-width="1.8"/>`).join("");
  svg.innerHTML = g;
}
function radar(svg, days){
  const ax = [["Peito",["Peito"]],["Costas",["Costas","Trapézio","Lombar"]],["Ombros",["Ombros"]],["Bíceps",["Bíceps","Antebraço"]],["Tríceps",["Tríceps"]],["Pernas",["Quadríceps","Posterior","Adutores","Panturrilha"]],["Glúteos",["Glúteos"]],["Core",["Abdômen"]]];
  const m = musclesOf(Object.values(W).filter(w => w.start >= Date.now() - days*864e5));
  const vals = ax.map(([,gs]) => gs.reduce((t,g) => t + (m[g]||0), 0)), max = Math.max(1, ...vals);
  const W_ = svg.clientWidth || 340, H_ = 300, cx = W_/2, cy = H_/2, R0 = Math.min(W_, H_)/2 - 46, n = ax.length;
  svg.setAttribute("viewBox", `0 0 ${W_} ${H_}`);
  const pt = (i, r) => [cx + r*Math.sin(2*Math.PI*i/n), cy - r*Math.cos(2*Math.PI*i/n)];
  let g = "";
  [.25,.5,.75,1].forEach(f => { g += `<polygon points="${ax.map((_,i) => pt(i, R0*f).join(",")).join(" ")}" fill="none" stroke="var(--s3)"/>`; });
  ax.forEach((_,i) => { const [x,y] = pt(i, R0); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--s3)"/>`; });
  g += `<polygon points="${vals.map((v,i) => pt(i, R0*Math.max(.04, v/max)).join(",")).join(" ")}" fill="var(--acc)" fill-opacity=".28" stroke="var(--acc)" stroke-width="2"/>`;
  ax.forEach(([l],i) => { const [x,y] = pt(i, R0 + 24); g += `<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--ink)">${esc(l)}</text><text x="${x}" y="${y+17}" text-anchor="middle" font-size="10" fill="var(--mut)">${esc(fmt(vals[i],0))}</text>`; });
  svg.innerHTML = g;
}
/* ===================== gráficos ===================== */
function line(svg, pts, unit){
  const W_ = svg.clientWidth || 320, H_ = 180, L = 42, Rr = 12, T = 12, B = 24;
  svg.setAttribute("viewBox", `0 0 ${W_} ${H_}`);
  if(pts.length < 2){ svg.innerHTML = `<text x="${W_/2}" y="${H_/2}" text-anchor="middle" fill="var(--mut)" font-size="13">Precisa de pelo menos 2 registros</text>`; return; }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys); const pad = (hi - lo)*.15 || hi*.05 || 1; lo -= pad; hi += pad;
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const X = x => L + (x - x0)/((x1 - x0) || 1)*(W_ - L - Rr), Y = y => T + (1 - (y - lo)/(hi - lo))*(H_ - T - B);
  let g = "";
  for(let i = 0; i <= 3; i++){ const v = lo + (hi - lo)*i/3, y = Y(v); g += `<line x1="${L}" x2="${W_-Rr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mut)">${esc(fmt(v,0))}</text>`; }
  const d = pts.map((p,i) => (i ? "L" : "M") + X(p.x).toFixed(1) + " " + Y(p.y).toFixed(1)).join("");
  const last = pts[pts.length-1];
  g += `<path d="${d} L${X(last.x).toFixed(1)} ${H_-B} L${X(pts[0].x).toFixed(1)} ${H_-B}Z" fill="var(--acc)" opacity=".12"/><path d="${d}" fill="none" stroke="var(--acc)" stroke-width="2.5" stroke-linejoin="round"/>`;
  g += `<circle cx="${X(last.x)}" cy="${Y(last.y)}" r="5" fill="var(--acc)" stroke="var(--s1)" stroke-width="2"/>`;
  g += `<text x="${L}" y="${H_-6}" font-size="11" fill="var(--mut)">${shortDate(x0)}</text><text x="${W_-Rr}" y="${H_-6}" text-anchor="end" font-size="11" fill="var(--mut)">${shortDate(x1)} · ${esc(fmt(last.y))} ${esc(unit)}</text>`;
  svg.innerHTML = g;
}
function bars(svg, arr, unit){
  const W_ = svg.clientWidth || 320, H_ = 180, L = 8, Rr = 8, T = 18, B = 24, n = arr.length, bw = (W_ - L - Rr)/n;
  svg.setAttribute("viewBox", `0 0 ${W_} ${H_}`);
  const max = Math.max(1, ...arr.map(a => a.y));
  let g = "";
  arr.forEach((a,i) => { const h = (a.y/max)*(H_ - T - B), x = L + i*bw + bw*.15, cur = i === n-1; g += `<rect x="${x}" y="${H_-B-h}" width="${bw*.7}" height="${Math.max(h, a.y ? 2 : 0)}" rx="4" fill="${cur ? "var(--acc)" : "var(--s3)"}"/>`; if(i % 3 === 2 || cur) g += `<text x="${x + bw*.35}" y="${H_-7}" text-anchor="middle" font-size="10" fill="var(--mut)">${shortDate(a.x)}</text>`; });
  const last = arr[n-1];
  g += `<text x="${W_-Rr}" y="12" text-anchor="end" font-size="11" fill="var(--mut)">Esta semana: ${esc(fmtK(last.y))} ${esc(unit)}</text>`;
  svg.innerHTML = g;
}

/* ===================== cartão para compartilhar ===================== */
async function shareCard(w){
  openSheet({k:"share"});
  try{ await document.fonts.ready; }catch(e){}
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 1080, 1350); gr.addColorStop(0, "#15171d"); gr.addColorStop(1, "#0a0b0f");
  x.fillStyle = gr; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = "#ff6a2b"; x.fillRect(0, 0, 1080, 14);
  x.fillStyle = "#ff6a2b"; x.font = "900 44px Archivo, sans-serif"; x.fillText("E-FIT", 72, 110);
  x.fillStyle = "#8a92a0"; x.font = "500 34px Inter, sans-serif"; x.fillText(dayLabel(w.start), 72, 170);
  x.fillStyle = "#ffffff"; x.font = "900 104px Archivo, sans-serif";
  let name = w.name; while(x.measureText(name).width > 940 && name.length > 4) name = name.slice(0, -2);
  if(name !== w.name) name += "…";
  x.fillText(name, 68, 290);
  const stats = [[String(Math.round((w.end - w.start)/60000)), "minutos"], [fmtK(volume(w)), "volume ("+w.unit+")"], [String(setCount(w)), "séries"]];
  stats.forEach(([v,l], i) => { const sx = 72 + i*320; x.fillStyle = "#1c1f27"; roundRect(x, sx, 340, 296, 170, 28); x.fill(); x.fillStyle = "#fff"; x.font = "900 72px Archivo, sans-serif"; x.fillText(v, sx+28, 435); x.fillStyle = "#8a92a0"; x.font = "500 28px Inter, sans-serif"; x.fillText(l, sx+28, 482); });
  const svg = bodySVG(musclesOf([w]), {scale:6, labels:false, pal:{acc:[255,106,43], mus:[46,51,64], sil:[29,33,41], mut:[138,146,160]}});
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await new Promise(r => { img.onload = r; img.onerror = r; });
  try{ x.drawImage(img, 60, 540, 520, 532); }catch(e){}
  x.font = "700 30px Inter, sans-serif";
  (w.items||[]).slice(0, 7).forEach((it, i) => {
    const ws = it.sets.filter(isWork), b = ws.reduce((a,s) => e1rm(s.w,s.r) >= e1rm(a.w,a.r) ? s : a, ws[0] || {});
    let n = EX(it.ex).name; x.font = "700 30px Inter, sans-serif"; while(x.measureText(n).width > 400 && n.length > 4) n = n.slice(0, -2);
    if(n !== EX(it.ex).name) n += "…";
    x.fillStyle = "#fff"; x.fillText(n, 600, 600 + i*92);
    x.fillStyle = "#8a92a0"; x.font = "500 26px Inter, sans-serif"; x.fillText(`${it.sets.length} ${it.sets.length===1?"série":"séries"}${b && b.r ? " · melhor "+(b.w ? fmt(b.w)+" × " : "")+fmt(b.r) : ""}`, 600, 636 + i*92);
  });
  x.fillStyle = "#8a92a0"; x.font = "500 26px Inter, sans-serif"; x.fillText("Made with E-Fit", 72, 1290);
  const url = c.toDataURL("image/png");
  const box = $("shareBox"); if(box) box.innerHTML = `<img src="${url}" alt="Cartão do treino ${esc(w.name)}">`;
}
function roundRect(x, a, b, w, h, r){ x.beginPath(); x.moveTo(a+r, b); x.arcTo(a+w, b, a+w, b+h, r); x.arcTo(a+w, b+h, a, b+h, r); x.arcTo(a, b+h, a, b, r); x.arcTo(a, b, a+w, b, r); x.closePath(); }

/* ===================== fotos ===================== */
let photoFor = null;
function resizeImg(file, max){ return new Promise((res, rej) => { const url = URL.createObjectURL(file), img = new Image(); img.onload = () => { const s = Math.min(1, max/Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c); }; img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("img")); }; img.src = url; }); }
async function uploadDataUrl(id, dataUrl){ if(!R.assets || !dataUrl) return; try{ const bin = atob(dataUrl.split(",")[1]), arr = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); const up = await R.assets.upload(new Blob([arr], {type:"image/jpeg"}), {type:"image/jpeg"}); S.photos[id] = {a:up.id}; saveCore(); }catch(e){ console.warn(e); } }
$("file").addEventListener("change", async ev => {
  const f = ev.target.files && ev.target.files[0], id = photoFor; photoFor = null; ev.target.value = "";
  if(!f || !id) return; toast("Salvando foto…");
  try{
    if(R.assets){ const c = await resizeImg(f, 1100); const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .82)); const up = await R.assets.upload(blob, {type:"image/jpeg"}); const old = S.photos[id] && S.photos[id].a; S.photos[id] = {a:up.id}; if(old) R.assets.delete(old).catch(() => {}); }
    else { const c = await resizeImg(f, 420); S.photos[id] = {d:c.toDataURL("image/jpeg", .7)}; }
    saveCore(true); toast("Foto salva"); render();
  }catch(e){ console.error(e); toast("Não foi possível salvar a foto"); }
});

/* ===================== ações ===================== */
function armed(key){ if(ui.confirm === key){ ui.confirm = null; return true; } ui.confirm = key; clearTimeout(armed.t); armed.t = setTimeout(() => { ui.confirm = null; render(); }, 3500); render(); return false; }
function curR(){ for(let k = ui.stack.length-1; k >= 0; k--){ const t = ui.stack[k]; if(t.k === "routine") return S.routines.find(r => r.id === t.v); } return null; }
function newSet(l){ return {w: l ? l.w : "", r: l ? l.r : "", done:false}; }
function defReps(e){ return e.t === "t" ? "30-45" : e.m === "c" ? "8-12" : "10-15"; }
function defRest(e){ return e.t === "t" ? 45 : e.m === "c" ? 120 : 75; }
function openPick(p){ ui.pick = Object.assign({sel:[]}, p); ui.q = ""; ui.lim = 60; ui.xf = {}; ui.sheet = null; push("exlib", p.mode); }
function applyPick(ids){
  const p = ui.pick; if(!p) return;
  ids.forEach(id => { const e = EX(id);
    if(p.mode === "addActive" && S.active) S.active.items.push({ex:id, reps:defReps(e), rest:defRest(e), sets:[0,1,2].map(() => newSet())});
    else if(p.mode === "swap" && S.active){ const x = S.active.items[p.i]; if(x){ x.ex = id; x.sets.forEach(st => { if(!st.done){ st.w = ""; st.r = ""; } }); } }
    else if(p.mode === "radd"){ const r = S.routines.find(q => q.id === p.rid); if(r) r.items.push({ex:id, n:3, reps:defReps(e), rest:defRest(e)}); }
    else if(p.mode === "rswap"){ const r = S.routines.find(q => q.id === p.rid); if(r && r.items[p.i]) r.items[p.i].ex = id; }
  });
  saveCore(true);
  toast(ids.length === 1 ? EX(ids[0]).name + (p.mode.includes("swap") ? " no lugar" : " adicionado") : ids.length+" exercises added");
  ui.pick = null; const t = ui.stack.pop(); render();
}
function refocus(id){ const e = $(id); if(e){ e.focus(); try{ e.setSelectionRange(e.value.length, e.value.length); }catch(x){} } }
const ACT = {
  tab(b){ ui.tab = b.dataset.v; ui.stack = []; ui.pick = null; ui.confirm = null; window.scrollTo(0,0); render(); },
  push(b){ push(b.dataset.k, b.dataset.v); }, pop(){ pop(); },
  xsub(b){ ui.xsub = b.dataset.v; render(); }, lsub(b){ ui.lsub = b.dataset.v; render(); }, utab(b){ ui.utab = b.dataset.v; window.scrollTo(0,0); render(); },
  per(b){ ui.per = b.dataset.v; render(); }, met(b){ ui.met = b.dataset.v; render(); },
  selDay(b){ ui.selDay = b.dataset.v; render(); },
  dayPick(b){ openSheet({k:"dayPick", i:+b.dataset.i}); },
  setDay(b){ S.settings.schedule[ui.sheet.i] = b.dataset.v || null; saveCore(true); closeSheet(); render(); },
  exlib(b){ ui.pick = null; ui.q = ""; ui.lim = 60; ui.xf = {}; if(b.dataset.g) ui.xf.g = b.dataset.g; if(b.dataset.e) ui.xf.e = b.dataset.e; push("exlib", ""); },
  xtap(b){ const id = b.dataset.v, p = ui.pick; if(!p){ push("exercise", id); return; } if(p.mode.includes("swap")){ applyPick([id]); return; } p.sel = p.sel.includes(id) ? p.sel.filter(x => x !== id) : p.sel.concat(id); renderPage(); },
  pickDone(){ if(ui.pick && ui.pick.sel.length) applyPick(ui.pick.sel.slice()); },
  fav(b){ const id = b.dataset.v; S.fav = S.fav.includes(id) ? S.fav.filter(x => x !== id) : S.fav.concat(id); saveCore(); toast(S.fav.includes(id) ? "Salvo nos favoritos" : "Tirado dos favoritos"); render(); },
  xfilter(){ openSheet({k:"filter"}); },
  xg(b){ ui.xf.g = ui.xf.g === b.dataset.v ? "" : b.dataset.v; ui.lim = 60; renderPage(); if(ui.sheet) renderSheet(); },
  xe(b){ ui.xf.e = ui.xf.e === b.dataset.v ? "" : b.dataset.v; ui.lim = 60; renderPage(); if(ui.sheet) renderSheet(); },
  xff(b){ const k = b.dataset.v; ui.xf[k] = !ui.xf[k]; ui.lim = 60; renderPage(); if(ui.sheet) renderSheet(); },
  xclear(){ ui.xf = {}; ui.lim = 60; renderPage(); renderSheet(); },
  xview(){ ui.xview = ui.xview === "list" ? "grid" : "list"; lsSet("carga.xview", ui.xview); renderPage(); },
  exopen(b){ ui.sheet = null; push("exercise", b.dataset.v); },
  xtab(b){ ui.stack[ui.stack.length-1].t = b.dataset.v; renderPage(); drawCharts(); },
  start(b){ startWorkout(b.dataset.v || null); },
  startDay(b){ const p = PROGS.find(x => x.id === b.dataset.v), d = p.days[+b.dataset.i]; startWorkout(null, {name:d[0], items:dayItems(d)}); },
  saveDay(b){ const p = PROGS.find(x => x.id === b.dataset.v), d = p.days[+b.dataset.i]; const id = "r"+uid(); S.routines.push({id, name:d[0], focus:d[1], items:dayItems(d).map(({ex,n,reps,rest}) => ({ex,n,reps,rest}))}); saveCore(true); toast("Salvo em Minhas rotinas"); render(); },
  follow(b){ if(S.prog && S.prog.id === b.dataset.v) return; followProgram(b.dataset.v); render(); },
  redo(b){ const w = W[b.dataset.v]; if(!w) return; startWorkout(null, {name:w.name, items:w.items.map(x => ({ex:x.ex, n:x.sets.length, reps:x.reps || "8-12", rest:defRest(EX(x.ex)), sg:x.sg}))}); },
  open(){ ui.open = true; ui.stack = []; render(); }, min(){ ui.open = false; render(); },
  finish(){ finishWorkout(); }, discard(){ if(armed("discard")) discardWorkout(); },
  tick(b){ tick(+b.dataset.i, +b.dataset.j); },
  stype(b){ const s = S.active.items[+b.dataset.i].sets[+b.dataset.j], order = ["n","w","d","f"]; s.k = order[(order.indexOf(s.k||"n")+1) % 4]; saveCore(); renderWork(); },
  copyprev(b){ const i = +b.dataset.i, j = +b.dataset.j, x = S.active.items[i], p = sessions(x.ex)[0]; if(!p) return; const ps = p.it.sets.filter(isWork)[+b.dataset.p]; if(!ps) return; const s = x.sets[j]; s.w = ps.w ? String(conv(ps.w, p.w.unit, S.active.unit)) : ""; s.r = String(ps.r); saveCore(); renderWork(); },
  rir(b){ const s = S.active.items[+b.dataset.i].sets[+b.dataset.j], v = +b.dataset.v; s.rir = s.rir === v ? null : v; saveCore(); renderWork(); },
  addset(b){ const x = S.active.items[+b.dataset.i], l = x.sets[x.sets.length-1]; x.sets.push(newSet(l)); saveCore(); renderWork(); },
  rmset(b){ const x = S.active.items[+b.dataset.i]; if(x.sets.length > 1){ let k = x.sets.map(s => s.done).lastIndexOf(false); if(k < 0) k = x.sets.length-1; x.sets.splice(k,1); saveCore(); closeSheet(); renderWork(); } },
  xmenu(b){ openSheet({k:"xmenu", i:+b.dataset.i}); },
  swap(b){ const i = +b.dataset.i; openPick({mode:"swap", i, from:S.active.items[i].ex}); },
  superset(b){ const a = S.active.items, i = +b.dataset.i, x = a[i], nx = a[i+1]; if(x.sg && nx.sg === x.sg){ nx.sg = null; if(!a.some((y,k) => k !== i && y.sg === x.sg)) x.sg = null; } else { const g = x.sg || uid(); x.sg = g; nx.sg = g; } saveCore(); closeSheet(); renderWork(); },
  note(b){ openSheet({k:"note", i:+b.dataset.i}); },
  saveNote(){ const x = S.active && S.active.items[ui.sheet.i]; if(x){ x.note = $("notein").value.trim(); saveCore(); } closeSheet(); renderWork(); },
  restEdit(b){ openSheet({k:"restEdit", i:+b.dataset.i}); },
  setRest(b){ S.active.items[ui.sheet.i].rest = +b.dataset.v; saveCore(); closeSheet(); renderWork(); },
  amove(b){ const i = +b.dataset.i, j = i + (+b.dataset.d), a = S.active.items; if(j >= 0 && j < a.length){ [a[i], a[j]] = [a[j], a[i]]; saveCore(); closeSheet(); renderWork(); } },
  arm(b){ const i = +b.dataset.i; if(ui.confirm === "arm"+i){ ui.confirm = null; S.active.items.splice(i,1); saveCore(); closeSheet(); renderWork(); } else { ui.confirm = "arm"+i; renderSheet(); setTimeout(() => { if(ui.confirm === "arm"+i){ ui.confirm = null; if(ui.sheet && ui.sheet.k === "xmenu") renderSheet(); } }, 3500); } },
  addEx(){ openPick({mode:"addActive"}); },
  addToActive(b){ const e = EX(b.dataset.v); S.active.items.push({ex:e.id, reps:defReps(e), rest:defRest(e), sets:[0,1,2].map(() => newSet())}); saveCore(); ui.stack = []; ui.pick = null; ui.open = true; toast(e.name+" adicionado"); render(); },
  addToRoutine(b){ openSheet({k:"toRoutine", ex:b.dataset.v}); },
  toR(b){ const e = EX(ui.sheet.ex); let r = S.routines.find(x => x.id === b.dataset.v); if(!r){ r = {id:"r"+uid(), name:"Nova rotina", focus:"", items:[]}; S.routines.push(r); } r.items.push({ex:e.id, n:3, reps:defReps(e), rest:defRest(e)}); saveCore(true); closeSheet(); toast(e.name+" adicionado em "+r.name); },
  rest(b){ const a = S.active; if(!a) return; const v = b.dataset.v; if(v === "skip") a.restEnd = 0; else { a.restEnd += (+v)*1000; a.restDur = Math.max(1, a.restDur + (+v)); if(a.restEnd > Date.now()) a.restRang = false; } saveCore(); drawRest(); },
  close(){ closeSheet(); },
  more(){ ui.lim += 80; render(); }, wmore(){ ui.wlim = (ui.wlim||12) + 20; render(); },
  newEx(){ openSheet({k:"newEx", q:ui.q}); },
  saveEx(){
    const name = $("nx-name").value.trim(); if(!name){ toast("Dê um nome ao exercício"); return; }
    const im = norm($("nx-img").value); let img = null;
    if(im){ const f = LIBL.find(x => x.nn.includes(im)); if(f) img = f.i; }
    const id = "c"+uid(); S.custom[id] = {id, name, g:$("nx-g").value, k:$("nx-k").value, t:$("nx-t").value, img, cue:$("nx-cue").value.trim()};
    saveCore(true); closeSheet();
    if(ui.pick){ if(ui.pick.mode.includes("swap")) applyPick([id]); else { ui.pick.sel.push(id); renderPage(); } } else push("exercise", id);
  },
  delEx(b){ if(armed("delEx")){ delete S.custom[b.dataset.v]; S.fav = S.fav.filter(x => x !== b.dataset.v); saveCore(true); pop(); } },
  photo(b){ photoFor = b.dataset.v; $("file").click(); },
  rmphoto(b){ const id = b.dataset.v, p = S.photos[id]; if(p && p.a && R.assets) R.assets.delete(p.a).catch(() => {}); delete S.photos[id]; saveCore(true); render(); },
  delW(b){ if(armed("delW")){ delW(b.dataset.v); pop(); toast("Treino apagado"); } },
  shareW(b){ const w = W[b.dataset.v]; if(w) shareCard(w); },
  shareLast(){ const w = sortedW()[0]; if(w) shareCard(w); else toast("Nenhum treino para compartilhar ainda"); },
  updR(){ const sm = ui.summary, r = S.routines.find(x => x.id === sm.rid); if(r){ r.items = sm.items; saveCore(true); toast("Rotina atualizada"); } sm.changed = false; renderSheet(); },
  newR(){ const id = "r"+uid(); S.routines.push({id, name:"Nova rotina", focus:"", items:[]}); saveCore(true); push("routine", id); },
  rmenu(b){ openSheet({k:"rmenu", i:+b.dataset.i}); },
  rmove(b){ const r = curR(), i = +b.dataset.i, j = i + (+b.dataset.d); if(r && j >= 0 && j < r.items.length){ [r.items[i], r.items[j]] = [r.items[j], r.items[i]]; saveCore(); closeSheet(); render(); } },
  rswap(b){ const r = curR(), i = +b.dataset.i; openPick({mode:"rswap", i, from:r.items[i].ex, rid:r.id}); },
  rsuperset(b){ const r = curR(), i = +b.dataset.i, x = r.items[i], nx = r.items[i+1]; if(x.sg && nx.sg === x.sg){ nx.sg = undefined; if(!r.items.some((y,k) => k !== i && y.sg === x.sg)) x.sg = undefined; } else { const g = x.sg || uid(); x.sg = g; nx.sg = g; } saveCore(); closeSheet(); render(); },
  rdel(b){ const i = +b.dataset.i; if(ui.confirm === "rdel"+i){ ui.confirm = null; curR().items.splice(i,1); saveCore(); closeSheet(); render(); } else { ui.confirm = "rdel"+i; renderSheet(); } },
  radd(){ const r = curR(); openPick({mode:"radd", rid:r.id}); },
  rday(b){ const r = curR(), i = +b.dataset.i; S.settings.schedule[i] = S.settings.schedule[i] === r.id ? null : r.id; saveCore(true); render(); },
  rdup(){ const r = curR(); const c = clone(r); c.id = "r"+uid(); c.name = r.name+" (copy)"; delete c.prog; S.routines.push(c); saveCore(true); ui.stack.pop(); push("routine", c.id); },
  rremove(){ if(armed("rremove")){ const id = curR().id; S.routines = S.routines.filter(r => r.id !== id); S.settings.schedule = S.settings.schedule.map(x => x === id ? null : x); saveCore(true); pop(); } },
  unit(b){ S.settings.unit = b.dataset.v; saveCore(true); render(); },
  target(b){ S.settings.target = +b.dataset.v; saveCore(true); render(); },
  noLying(b){ S.settings.noLying = b.dataset.v === "1"; saveCore(true); render(); },
  sound(b){ S.settings.sound = b.dataset.v === "1"; saveCore(); render(); },
  eqOff(b){ const k = b.dataset.v; S.off = S.off.includes(k) ? S.off.filter(x => x !== k) : S.off.concat(k); saveCore(); render(); },
  resetR(){ if(armed("resetR")){ followProgram("arc"); render(); } },
  export(){ openSheet({k:"export"}); }, import(){ openSheet({k:"import"}); },
  copy(){ const t = $("exp"); try{ navigator.clipboard.writeText(t.value).then(() => toast("Backup copiado"), () => { t.select(); toast("Selecionei o texto. Copie manualmente."); }); }catch(e){ t.select(); toast("Selecionei o texto. Copie manualmente."); } },
  doImport(){ importText($("imp").value); },
  cal(b){ const n = new Date(), m = ui.calM || {y:n.getFullYear(), m:n.getMonth()}; const d = new Date(m.y, m.m + (+b.dataset.v), 1); ui.calM = {y:d.getFullYear(), m:d.getMonth()}; render(); },
  bwSheet(){ openSheet({k:"bw"}); }, ormSheet(){ openSheet({k:"orm"}); }, goalSheet(){ openSheet({k:"goal"}); },
  measSheet(b){ openSheet({k:"meas", mk:b.dataset.v || ""}); },
  plateSheet(b){ openSheet({k:"plates", v:b && b.dataset && b.dataset.v || ""}); },
  saveBw(){ const v = num($("bwv").value); if(!v || v < 30 || v > 700){ toast("Coloque um peso válido"); return; } const d = dkey(); S.body = S.body.filter(x => x.d !== d); S.body.push({d, w:v, u:S.settings.unit}); saveCore(true); toast("Peso salvo"); closeSheet(); autoGoals(); render(); },
  delBw(b){ S.body = S.body.filter(x => x.d !== b.dataset.v); saveCore(true); renderSheet(); render(); },
  saveGoal(){ const v = num($("goalv").value); S.goalW = v && v > 30 ? v : null; saveCore(true); closeSheet(); render(); },
  saveMeas(){ const v = num($("mv").value), k = ui.sheet.mk || ($("mk") && $("mk").value.trim()); if(!k){ toast("Dê um nome à medida"); return; } if(!v){ toast("Coloque um valor"); return; } const d = dkey(); S.meas = S.meas.filter(x => !(x.d === d && x.k === k)); S.meas.push({d, k, v, u: k === "% de gordura" ? "%" : "cm"}); saveCore(true); toast(k+" salvo"); closeSheet(); render(); },
  coachGo(b){ ui.coachFocus = b.dataset.v; push("coach", b.dataset.v); },
  youMe(){ ui.tab = "you"; ui.utab = "me"; ui.stack = []; window.scrollTo(0,0); render(); },
  youHist(){ ui.tab = "you"; ui.utab = "hi"; ui.stack = []; window.scrollTo(0,0); render(); },
  ask(b){ askCoach(b.dataset.v); },
  chatSend(){ const t = $("chatIn"); askCoach(t ? t.value : ""); },
  chatStop(){ if(ui.chatCtl) ui.chatCtl.abort(); },
  chatClear(){ if(ui.chatCtl) return; ui.chat = []; lsSet("carga.chat", []); renderPage(); },
  sheet2(b){ openSheet({k:b.dataset.v}); },
  openGemini(){ const t = coachPrompt(ui.chatDraft); try{ navigator.clipboard.writeText(t).then(() => toast("Resumo copiado. Cole no Gemini."), () => {}); }catch(e){} window.open("https://gemini.google.com/app", "_blank", "noopener"); },
  cloudMode(b){ ui.sheet.mode = b.dataset.v; ui.sheet.err = ui.sheet.msg = ""; renderSheet(); },
  async cloudIn(){ const e = ($("ce").value||"").trim(), p = $("cp").value||""; ui.sheet.email = e; if(!e || !p){ ui.sheet.err = "Preencha e-mail e senha"; renderSheet(); return; } ui.sheet.busy = true; ui.sheet.err = ""; renderSheet();
    try{ await CargaCloud.signIn(e, p); ui.sheet.busy = false; closeSheet(); toast("Conta conectada"); connectCloud(); }catch(x){ ui.sheet.busy = false; ui.sheet.err = /confirm/i.test(x.message||"") ? "Confirme o e-mail pelo link que chegou e entre de novo." : "E-mail ou senha incorretos."; renderSheet(); } },
  async cloudUp(){ const e = ($("ce").value||"").trim(), p = $("cp").value||""; ui.sheet.email = e; if(!e || p.length < 8){ ui.sheet.err = "Use um e-mail válido e uma senha de 8 letras ou mais"; renderSheet(); return; } ui.sheet.busy = true; ui.sheet.err = ""; renderSheet();
    try{ const d = await CargaCloud.signUp(e, p); ui.sheet.busy = false; if(d && d.session){ closeSheet(); toast("Conta criada"); connectCloud(); } else { ui.sheet.mode = "in"; ui.sheet.msg = "Conta criada. Abra o link que chegou no seu e-mail e depois entre aqui."; renderSheet(); } }catch(x){ ui.sheet.busy = false; ui.sheet.err = x.message || "Não consegui criar a conta"; renderSheet(); } },
  async cloudReset(){ const e = ($("ce").value||"").trim(); if(!e){ ui.sheet.err = "Escreva seu e-mail primeiro"; renderSheet(); return; } try{ await CargaCloud.reset(e); ui.sheet.msg = "Enviei um link para trocar a senha."; }catch(x){ ui.sheet.err = x.message || "Não consegui enviar"; } renderSheet(); },
  async cloudOut(){ await CargaCloud.signOut().catch(() => {}); closeSheet(); toast("Você saiu. Os dados continuam neste aparelho."); },
  aiKeysSave(){ const st = CargaAI.get(), keys = {}; Object.keys(CargaAI.P).forEach(k => { const v = ($("ak-"+k).value||"").trim(); if(v) keys[k] = v; }); st.keys = keys; CargaAI.put(st); closeSheet(); toast(Object.keys(keys).length ? "IA pronta" : "Sem chaves salvas"); render(); },
  async aiKeysTest(){ const out = []; ui.sheet.busy = true; renderSheet();
    for(const k of Object.keys(CargaAI.P)){ const v = ($("ak-"+k).value||"").trim(); if(!v) continue; try{ await CargaAI.test(k, v); out.push(CargaAI.P[k].name + ": funcionando"); }catch(e){ out.push(CargaAI.P[k].name + ": " + (e.code === "bad_key" ? "chave inválida" : e.code === "rate_limited" ? "limite do dia atingido" : "erro")); } }
    ui.sheet.busy = false; ui.sheet.msg = out.length ? out.join(" · ") : "Cole pelo menos uma chave."; renderSheet(); },
  copySum(){ const t = trainingSummary(8); try{ navigator.clipboard.writeText(t).then(() => toast("Resumo copiado. Cole em qualquer IA."), () => toast("Não consegui copiar")); }catch(e){ toast("Não consegui copiar"); } }
};
function importText(txt){
  let o; try{ o = JSON.parse(txt); }catch(e){ toast("Esse texto não é um backup válido"); return; }
  if(!o || o.app !== "carga" || !o.core || !o.core.routines){ toast("That text isn't an E-Fit backup"); return; }
  const keep = S.active; S = adopt(o.core); if(keep) S.active = keep;
  const del = new Set(S.deleted || []); for(const id in (o.workouts||{})) if(!del.has(id)) W[id] = o.workouts[id];
  for(const k in (o.food||{})) if(!F[k] || (o.food[k].upd||0) > (F[k].upd||0)) saveDay(Object.assign({}, o.food[k]));
  HV++; lsSet("carga.w", W); upgrade(true); saveCore(true); if(R.mode === "db") for(const id in W) saveW(W[id]);
  closeSheet(); toast("Backup restaurado"); render();
}

document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]");
  if(!b || b.disabled) return;
  const f = ACT[b.dataset.a];
  if(f){ ev.preventDefault(); ev.stopPropagation(); unlockAudio(); f(b, ev); }
});
$("sheet").addEventListener("click", ev => { if(ev.target.id === "sheet") closeSheet(); });
document.addEventListener("input", ev => {
  const t = ev.target, k = t.dataset && t.dataset.in; if(!k) return;
  if(k === "sw" || k === "sr"){ const s = S.active.items[+t.dataset.i].sets[+t.dataset.j]; s[k === "sw" ? "w" : "r"] = t.value; saveCore(); if(k === "sw"){ const el = $("alt-"+t.dataset.i+"-"+t.dataset.j); if(el) el.textContent = altU(num(t.value) || 0, S.active.unit); } return; }
  if(k === "xq"){ ui.q = t.value; ui.lim = 60; clearTimeout(ACT.qt); ACT.qt = setTimeout(() => { const L = exFiltered(), xb = $("xbody"); if(xb) xb.innerHTML = ui.xview === "list" ? `<ul class="list xl">${L.slice(0, ui.lim).map(xrow).join("")}</ul>` : `<div class="xgrid">${L.slice(0, ui.lim).map(xcard).join("")}</div>`; const xc = $("xcount"); if(xc) xc.textContent = L.length; }, 140); return; }
  if(k === "exq"){ ui.q = t.value; ui.pick = null; ui.xf = {}; ui.lim = 60; push("exlib", ""); refocus("xq"); return; }
  if(k === "pq"){ ui.pq = t.value; clearTimeout(ACT.pqt); ACT.pqt = setTimeout(() => { render(); refocus("eq"); }, 180); return; }
  if(k === "chat"){ ui.chatDraft = t.value; t.style.height = "auto"; t.style.height = Math.min(120, t.scrollHeight)+"px"; const a = document.querySelector("#gpt a"); if(a) a.href = gptLink(t.value); return; }
  if(k === "fq"){ ui.fq = t.value; clearTimeout(ACT.fqt); ACT.fqt = setTimeout(() => { const el = $("flist"); if(el) el.innerHTML = foodListHTML(); }, 120); return; }
  if(k === "pg" && ui.sheet && ui.sheet.k === "portion"){ ui.sheet.g = t.value; const el = $("pmac"); if(el) el.innerHTML = pmacHTML(portionVals(ui.sheet.food, num(t.value)||0)); return; }
  if(k === "eg" && ui.sheet && ui.sheet.k === "fedit"){ ui.sheet.g = t.value; const s = ui.sheet, x = fday(s.d).items.find(i => i.id === s.id), g = num(t.value)||0, el = $("pmac"); if(x && el) el.innerHTML = pmacHTML({kcal:x.kcal/x.g*g, p:x.p/x.g*g, c:x.c/x.g*g, f:x.f/x.g*g}); return; }
  if(k === "aig" && ui.sheet && ui.sheet.res){ const i = +t.dataset.i, x = ui.sheet.res.items[i]; if(!x) return; x.g = num(t.value) || 0; const v = aiVals(x), el = $("aiv"+i); if(el) el.textContent = fmt0(v.kcal)+" kcal · "+macroLine(v); const tt = $("aitot"); if(tt) tt.innerHTML = aiTotHTML(ui.sheet.res.items); return; }
  if(k === "gcalc" && ui.sheet && ui.sheet.k === "goals"){ readGoalForm(); return; }
  if(k === "wnote" && ui.summary && ui.summary.w){ const w = W[ui.summary.w.id]; if(w){ w.note = t.value; clearTimeout(ACT.wn); ACT.wn = setTimeout(() => saveW(w), 600); } return; }
  if(k === "pmeta"){ const p = curP(); if(p){ p[t.dataset.f] = t.value; saveProg(p); } return; }
  if(k === "pday"){ const p = curP(); if(p){ p.days[+t.dataset.di][+t.dataset.f] = t.value; saveProg(p); } return; }
  if(k === "pit"){ const p = curP(); if(!p) return; const di = +t.dataset.di, it = pdayItems(p, di), x = it[+t.dataset.ii], f = t.dataset.f; if(!x) return; if(f === "reps"){ const v = t.value.trim(); if(!v) return; x.reps = /^max$/i.test(v) ? "AMRAP" : v.replace(/\s+/g, ""); } else { const v = parseInt(t.value, 10); if(!(v >= 0)) return; x[f] = f === "n" ? Math.min(12, Math.max(1, v)) : v; } setPdayItems(p, di, it); return; }
  if(k === "cue"){ S.cues[t.dataset.v] = t.value; saveCore(); return; }
  if(k === "name"){ S.name = t.value.trim(); saveCore(); return; }
  if(k === "set"){ const v = num(t.value); if(v != null && v > 0){ S.settings[t.dataset.f] = v; saveCore(); } return; }
  if(k === "plv"){ ui.sheet.v = t.value; clearTimeout(ACT.pt); ACT.pt = setTimeout(() => { renderSheet(); refocus("plv"); }, 450); return; }
  if(k === "ormw" || k === "ormr"){ ui.sheet[k === "ormw" ? "w" : "r"] = t.value; clearTimeout(ACT.ot); const sel = k; ACT.ot = setTimeout(() => { renderSheet(); const e = document.querySelector(`[data-in=${sel}]`); if(e){ e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }, 450); return; }
  const r = curR(); if(!r) return;
  if(k === "rname"){ r.name = t.value; saveCore(); return; }
  if(k === "rfocus"){ r.focus = t.value; saveCore(); return; }
  if(k === "ritem"){ const x = r.items[+t.dataset.i], f = t.dataset.f; if(f === "reps") x.reps = t.value; else { const v = parseInt(t.value, 10); if(v > 0) x[f] = f === "n" ? Math.min(v, 12) : v; } saveCore(); }
});
document.addEventListener("change", ev => {
  const t = ev.target;
  if(t.dataset && t.dataset.ch === "gsel" && ui.sheet && ui.sheet.k === "goals"){ readGoalForm(); return; }
  if(t.dataset && t.dataset.ch === "aiOne" && ui.sheet){ ui.sheet.one = t.checked; return; }
  if(t.dataset && t.dataset.ch === "psched"){ const p = curP(); if(p){ p.sched = p.sched || [-1,-1,-1,-1,-1,-1,-1]; p.sched[+t.dataset.i] = +t.value; saveProg(p); } return; }
  if(t.id === "ffile"){ foodFileChosen(t.files && t.files[0]); return; }
  if(t.id === "impf" && t.files && t.files[0]){ const fr = new FileReader(); fr.onload = () => importText(String(fr.result)); fr.readAsText(t.files[0]); }
});
document.addEventListener("keydown", ev => {
  if(ev.key === "Escape"){ if(ui.sheet) closeSheet(); else if(ui.stack.length) pop(); }
  if(ev.key === "Enter" && !ev.shiftKey && ev.target && ev.target.id === "chatIn"){ ev.preventDefault(); ACT.chatSend(); }
  if((ev.key === "Enter" || ev.key === " ") && ev.target && ev.target.classList && ev.target.classList.contains("xc") && ev.target === document.activeElement){ ev.preventDefault(); ACT.xtap(ev.target); }
});
document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible"){ drawRest(); const u = S.settings.unit; autoUnit(); if(u !== S.settings.unit) render(); } });
setInterval(() => { if(!S.active) return; const t = mmss((Date.now()-S.active.start)/1000), e = $("elapsed"), f = $("fabt"), f2 = $("fabt2"); if(e) e.textContent = t; if(f) f.textContent = t; if(f2) f2.textContent = t; if(ui.open) drawRest(); }, 500);
let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(drawCharts, 150); });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { PAL = null; render(); });
new MutationObserver(() => { PAL = null; render(); }).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});

/* ===================== dieta ===================== */
Object.assign(IC, {
  food:'<path d="M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11"/>', drop:'<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 01-12 0c0-3.3 3-6.5 6-10.5z"/>',
  label:'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8 8h8M8 11.5h8M8 15h5"/>', pen:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  minus:'<path d="M5 12h14"/>', gallery:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 16l5-5 4 4 2-2 5 5"/><circle cx="15.5" cy="9" r="1.4"/>'
});
let FOODS = null, foodsP = null, F = {};
const MEALS = [["b","Café da manhã"],["l","Almoço"],["d","Jantar"]];
const OUTRO = ["o","Outros ao longo do dia"];
function mealsOf(dd){ return MEALS.concat(((dd && dd.xm) || []).map(x => [x.k, x.n]), [OUTRO]); }
function mealName(m, dd){ const f = mealsOf(dd || fday(ui.fday || dkey())).find(x => x[0] === m); return f ? f[1] : m === "s" ? OUTRO[1] : "Refeição"; }
const MEALN = new Proxy({}, {get:(t, k) => mealName(k)});
function normDay(dd){ (dd.items||[]).forEach(i => { if(i.m === "s") i.m = "o"; }); return dd; }
function yItems(m){ const k = ui.fday || dkey(), y = fday(dkey(new Date(new Date(k+"T12:00").getTime() - 864e5))); let ym = m; if(m.startsWith("x")){ const nm = mealName(m), f = (y.xm||[]).find(x => x.n === nm); ym = f ? f.k : null; } return ym ? y.items.filter(x => x.m === ym) : []; }
function loadFoods(){
  if(!foodsP) foodsP = fetch("foods.json").then(r => r.json()).then(j => { FOODS = j.foods.map(x => ({id:"t"+x[0], n:x[8] || x[1], cat:x[2], kcal:x[3], p:x[4], c:x[5], f:x[6], fb:x[7], per:100, nn:norm(x[1] + " " + (x[8] || ""))})); return FOODS; }).catch(() => { foodsP = null; return null; });
  return foodsP;
}
function mealNow(){ const h = new Date().getHours() + new Date().getMinutes()/60; return h < 10.5 ? "b" : h < 15 ? "l" : h < 18 ? "o" : "d"; }
function fday(k){ return F[k] || {d:k, upd:0, water:0, items:[]}; }
function saveDay(dd){ dd.upd = Date.now(); F[dd.d] = dd; lsSet("carga.f", F); if(R.mode === "db") queue("f-"+dd.d, () => R.db.doc(base()+"/lists/carga-food/"+dd.d).set(clone(dd))); }
async function syncFood(){
  const fl = await withTimeout(R.db.collection(base()+"/lists/carga-food").get(), 12000); if(!fl) return;
  const remote = {}; fl.docs.forEach(d => { remote[d.id] = clone(d.data()); });
  for(const k in remote){ const l = F[k]; if(!l || (remote[k].upd||0) > (l.upd||0)){ if(l) (l.items||[]).forEach(it => { if(it.ph && it.ph.d){ const m = (remote[k].items||[]).find(x => x.id === it.id); if(m && !m.ph) m.ph = it.ph; } }); F[k] = normDay(remote[k]); } }
  for(const k in F){ if(!remote[k] || (F[k].upd||0) > (remote[k].upd||0)){ const dd = F[k]; queue("f-"+k, () => R.db.doc(base()+"/lists/carga-food/"+k).set(stripLocalPh(dd))); } }
  lsSet("carga.f", F);
}
function stripLocalPh(dd){ const c = clone(dd); (c.items||[]).forEach(it => { if(it.ph && !it.ph.a) delete it.ph; }); return c; }
function loadFood(){
  F = lsGet("carga.f", {}) || {}; for(const k in F) normDay(F[k]);
  const lim = dkey(new Date(Date.now() - 21*864e5));
  let ch = false; for(const k in F) if(k < lim) (F[k].items||[]).forEach(it => { if(it.ph && it.ph.d){ delete it.ph; ch = true; } });
  if(ch) lsSet("carga.f", F);
}
const tot = items => items.reduce((t,x) => ({kcal:t.kcal+(+x.kcal||0), p:t.p+(+x.p||0), c:t.c+(+x.c||0), f:t.f+(+x.f||0), fb:t.fb+(+x.fb||0)}), {kcal:0,p:0,c:0,f:0,fb:0});
function goals(){ const n = S.nutri; return n && n.kcal ? n : null; }
function bwKg(){ const B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1), l = B[B.length-1]; return l ? conv(l.w, l.u, "kg") : null; }
function calcGoals(pf){
  const bmr = 10*pf.w + 6.25*pf.h - 5*pf.age + (pf.sex === "f" ? -161 : 5), tdee = bmr*pf.act, adj = ({bulk:{ecto:500, endo:200}, cut:{ecto:-350, endo:-500}}[pf.goal] || {})[pf.bt] ?? ({bulk:300, keep:0, cut:-450}[pf.goal] || 0);
  const kcal = Math.round((tdee + adj)/10)*10, p = Math.round(pf.w*((pf.goal === "cut" ? 2.2 : 1.8) + (pf.bt === "endo" ? .2 : 0))), f = Math.round(pf.w*(pf.bt === "endo" ? .8 : .9)), c = Math.max(0, Math.round((kcal - p*4 - f*9)/4));
  return {kcal, p, c, f, water:Math.max(1500, Math.round(pf.w*35/250)*250), tdee:Math.round(tdee)};
}
function photoUrl(ph){ return ph ? (ph.a ? "/_blob/"+ph.a : ph.d || null) : null; }
const fmt0 = v => fmt(Math.round(v||0), 0);
function itemLine(x){ return `${x.g ? fmt0(x.g)+" g · " : ""}${fmt0(x.kcal)} kcal`; }
function macroLine(x){ return `P ${fmt(x.p||0)} · C ${fmt(x.c||0)} · G ${fmt(x.f||0)}`; }
function recentFoods(){
  const seen = new Set(), out = [];
  Object.keys(F).sort().reverse().forEach(k => (F[k].items||[]).slice().reverse().forEach(x => { const key = norm(x.n); if(!seen.has(key) && out.length < 24){ seen.add(key); out.push(x); } }));
  return out;
}

/* ---------- aba Dieta ---------- */
function ringSVG(pct, size, stroke, col, inner){
  const r = (size - stroke)/2, C = 2*Math.PI*r, p = Math.max(0, Math.min(1, pct));
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="display:block;flex:none" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="var(--s3)" stroke-width="${stroke}"/><defs><linearGradient id="rg-${size}-${col.length}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${col === "var(--red)" ? "#ff453a" : "#ffb020"}"/><stop offset="1" stop-color="${col === "var(--red)" ? "#ff2d55" : "#ff3d6e"}"/></linearGradient></defs><circle class="rg" cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#rg-${size}-${col.length})" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/>${inner||""}</svg>`;
}
const MC = {p:"#0a84ff", c:"#ffb020", f:"#ff5e8a"};
function macroBars(t, g, compact){
  return `<div class="mbars ${compact?"sm":""}">${[["p","Proteína"],["c","Carbo"],["f","Gordura"]].map(([k,l]) => { const goal = g ? g[k] : 0, v = t[k], pct = goal ? Math.min(100, v/goal*100) : 0; return compact ? `<div><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span class="sub">${l}</span><b style="font-size:.84rem">${fmt0(v)}${goal ? `<span class="sub">/${fmt0(goal)} g</span>` : " g"}</b></div><i class="mb"><i style="width:${pct}%;background:${MC[k]};box-shadow:0 0 12px ${MC[k]}99"></i></i></div>` : `<div><span class="sub" style="display:block">${l}</span><b style="font-size:.95rem">${fmt0(v)}</b>${goal ? `<span class="sub" style="font-size:.78rem"> / ${fmt0(goal)} g</span>` : `<span class="sub"> g</span>`}<i class="mb"><i style="width:${pct}%;background:${MC[k]};box-shadow:0 0 12px ${MC[k]}99"></i></i></div>`; }).join("")}</div>`;
}
function calRing(t, g, size){
  const goal = g ? g.kcal : 0, left = goal - t.kcal, over = goal && left < 0;
  const inner = `<text x="50%" y="46%" text-anchor="middle" font-size="${size*.17}" font-weight="800" fill="var(--ink)" data-cu="${Math.round(goal ? Math.abs(left) : t.kcal)}">${esc(fmt0(goal ? Math.abs(left) : t.kcal))}</text><text x="50%" y="62%" text-anchor="middle" font-size="${size*.085}" fill="var(--mut)">${goal ? (over ? "kcal acima" : "kcal restantes") : "kcal hoje"}</text>`;
  return ringSVG(goal ? t.kcal/goal : 0, size, size*.085, over ? "var(--red)" : "var(--acc)", inner);
}
function viewDiet(){
  const k = ui.fday || dkey(), dd = fday(k), t = tot(dd.items), g = goals(), today = dkey();
  const base0 = new Date(k+"T12:00"), ws = weekStart(base0);
  const days = []; for(let i = 0; i < 7; i++){ const d = new Date(ws); d.setDate(ws.getDate()+i); days.push(d); }
  const strip = `<div class="wk">${days.map((d,i) => { const kk = dkey(d), it = (F[kk]||{}).items||[], tt = tot(it), hit = g && it.length && tt.kcal >= g.kcal*.9 && tt.kcal <= g.kcal*1.1; return `<button class="${kk===k?"sel":""} ${hit?"dn":""} ${it.length?"pl":""}" data-a="fdaySel" data-v="${kk}" ${kk > today ? "disabled style=\"opacity:.35\"" : ""}><small>${kk===today?"HOJE":DAYS[i].slice(0,1).toUpperCase()}</small><b>${d.getDate()}</b><i></i></button>`; }).join("")}</div>`;
  const nav = `<div class="row" style="justify-content:space-between;margin-top:-2px"><button class="circ" data-a="fweek" data-v="-7" aria-label="Semana anterior">${ico("back")}</button><span class="sub">${k === today ? "Hoje" : esc(dayLabel(base0.getTime()))}</span><button class="circ" data-a="fweek" data-v="7" aria-label="Próxima semana" style="transform:scaleX(-1)" ${dkey(new Date(ws.getTime()+7*864e5)) > today ? "disabled" : ""}>${ico("back")}</button></div>`;
  const sum = g ? `<div class="card dsum"><div class="row" style="flex-wrap:nowrap;gap:16px">${calRing(t, g, 128)}<div class="grow"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span class="sub">Consumido</span><b>${fmt0(t.kcal)}</b></div><div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:4px"><span class="sub">Meta</span><b>${fmt0(g.kcal)}</b></div><div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:4px"><span class="sub">Fibra</span><b>${fmt0(t.fb)} g</b></div></div></div>${macroBars(t, g)}</div>`
    : `<div class="card dsum"><div class="row" style="flex-wrap:nowrap;gap:16px">${calRing(t, null, 110)}<div class="grow"><b>Defina suas metas</b><p class="sub" style="margin:4px 0 10px">Calculo calorias, proteína, carbo, gordura e água a partir do seu peso, altura e objetivo.</p><button class="btn w sm" data-a="goalsSheet">Definir metas</button></div></div>${macroBars(t, null)}</div>`;
  const acts = `<div class="dacts"><button class="btn w" data-a="fphoto" data-v="plate">${ico("camera")} Foto do prato</button><button class="btn" data-a="fsearch">${ico("search")} Buscar</button><button class="btn" data-a="fdesc">${ico("pen")} Descrever</button></div>`;
  const wg = g ? g.water : 2500, cups = Math.max(6, Math.ceil(wg/250));
  const water = `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><b>Água</b><div class="sub">${fmt(dd.water/1000)} de ${fmt(wg/1000)} L</div></div><div class="row"><button class="circ" data-a="water" data-v="-250" aria-label="Tirar 250 ml">${ico("minus")}</button><button class="circ" data-a="water" data-v="250" aria-label="Adicionar 250 ml" style="background:var(--blue);color:#fff">${ico("plus")}</button></div></div><div class="cups">${Array.from({length:cups}, (_,i) => `<button data-a="waterTo" data-v="${(i+1)*250}" class="${dd.water >= (i+1)*250 ? "on" : ""}" aria-label="${(i+1)*250} ml">${ico("drop")}</button>`).join("")}</div></div>`;
  const meals = mealsOf(dd).map(([m, l]) => { const its = dd.items.filter(x => x.m === m), mt = tot(its), ex = m.startsWith("x"), out = m === "o";
    return `<div class="card meal ${out?"outros":""}"><div class="row" style="flex-wrap:nowrap"><span class="mic m-${out?"o":ex?"x":m}">${ico(out?"bolt":ex?"clock":"food")}</span><div class="grow"><b>${esc(l)}</b><div class="sub">${its.length ? `${fmt0(mt.kcal)} kcal · P ${fmt0(mt.p)} g` : out ? "Beliscos, bebidas e suplementos" : "Nada registrado"}</div></div>${ex ? `<button class="circ" data-a="mealMenu" data-v="${m}" aria-label="Opções de ${esc(l)}">${ico("more")}</button>` : ""}<button class="circ add" data-a="fadd" data-v="${m}" aria-label="Adicionar em ${esc(l)}">${ico("plus")}</button></div>${its.map(fitem).join("")}</div>`; }).join("") + `<button class="addmeal" data-a="newMeal">${ico("plus")} Adicionar refeição</button>`;
  return `<div class="top"><button class="av" data-a="tab" data-v="you">${initial()}</button><h1>Dieta</h1><button class="ib" data-a="goalsSheet" aria-label="Metas">${ico("target")}</button></div>${strip}${nav}${sum}${acts}${water}${meals}
    ${tdeeCard()}
    <div class="sec"><h2>Últimos 7 dias</h2></div><div class="card"><svg class="chart" data-chart="kcal7" style="height:170px" role="img" aria-label="Calorias dos últimos 7 dias"></svg>${week7Txt()}</div>
    <button class="ai-card" data-a="coachGo" data-v="diet" style="display:block;width:100%;border:0;text-align:left;color:var(--ink)"><div class="row" style="flex-wrap:nowrap">${ico("spark")}<div class="grow"><b>Pergunte sobre sua dieta</b><div class="sub">O coach vê o que você comeu e os seus treinos.</div></div>${ico("chev")}</div></button>
    <p class="sub" style="font-size:.76rem;margin-top:14px">Valores da busca vêm da Tabela Brasileira de Composição de Alimentos (TACO, NEPA/UNICAMP). Fotos e descrições são estimativas da IA e podem errar a porção em 20% ou mais, principalmente óleo e molhos.</p>`;
}
function fitem(x){
  const ph = photoUrl(x.ph);
  return `<button class="fi" data-a="fedit" data-v="${esc(x.id)}">${ph ? `<span class="th sm" style="background:url('${esc(ph)}') center/cover"></span>` : `<span class="th sm fth">${esc((x.n||"?").slice(0,1).toUpperCase())}</span>`}<span class="grow"><span class="t">${esc(x.n)}</span><span class="s">${esc(itemLine(x))} · ${esc(macroLine(x))}</span></span>${x.src === "ai" ? `<span class="aitag" title="Estimado pela IA">IA</span>` : ""}</button>`;
}
function last7(){ const out = []; for(let i = 6; i >= 0; i--){ const k = dkey(new Date(Date.now() - i*864e5)), it = (F[k]||{}).items || []; out.push({k, n:it.length, t:tot(it)}); } return out; }
function week7Txt(){
  const L = last7().filter(x => x.n), g = goals(); if(!L.length) return `<p class="sub" style="margin:6px 0 0">Registre refeições para ver a média.</p>`;
  const ak = L.reduce((t,x) => t + x.t.kcal, 0)/L.length, ap = L.reduce((t,x) => t + x.t.p, 0)/L.length, hitP = g ? L.filter(x => x.t.p >= g.p*.9).length : 0;
  return `<div class="kpis" style="--n:3;margin-bottom:0"><div class="kpi"><b>${fmt0(ak)}</b><span>kcal por dia</span></div><div class="kpi"><b>${fmt0(ap)} g</b><span>proteína por dia</span></div><div class="kpi"><b>${g ? hitP+"/"+L.length : L.length}</b><span>${g ? "dias na meta de proteína" : "dias registrados"}</span></div></div>`;
}
function kcalBars(svg){
  const L = last7(), g = goals(), W_ = svg.clientWidth || 340, H_ = 170, B = 22, T = 12;
  svg.setAttribute("viewBox", `0 0 ${W_} ${H_}`);
  const max = Math.max(g ? g.kcal*1.25 : 1, ...L.map(x => x.t.kcal), 1), bw = (W_ - 20)/7;
  const Y = v => T + (1 - v/max)*(H_ - T - B);
  let s = "";
  L.forEach((x,i) => { const h = Math.max(0, (H_ - B) - Y(x.t.kcal)), over = g && x.t.kcal > g.kcal*1.1; s += `<rect x="${10 + i*bw + bw*.2}" y="${Y(x.t.kcal)}" width="${bw*.6}" height="${h}" rx="5" fill="${over ? "var(--red)" : "var(--acc)"}" opacity="${x.n ? 1 : .25}"/><text x="${10 + i*bw + bw/2}" y="${H_-6}" text-anchor="middle" font-size="10.5" fill="var(--mut)">${DAYS[(new Date(x.k+"T12:00").getDay()+6)%7].slice(0,3)}</text>`; });
  if(g){ const y = Y(g.kcal); s += `<line x1="6" x2="${W_-6}" y1="${y}" y2="${y}" stroke="var(--ink)" stroke-dasharray="4 4" opacity=".6"/><text x="${W_-8}" y="${y-5}" text-anchor="end" font-size="10" fill="var(--mut)">meta ${esc(fmt0(g.kcal))}</text>`; }
  svg.innerHTML = s;
}

/* ---------- página de busca ---------- */
function foodMatches(q){
  const terms = norm(q).split(" ").filter(Boolean);
  const custom = Object.values(S.foods).map(c => Object.assign({nn:norm(c.n), custom:true}, c));
  const all = custom.concat(FOODS || []);
  if(!terms.length) return [];
  return all.filter(x => terms.every(t => x.nn.includes(t))).sort((a,b) => (b.custom?1:0) - (a.custom?1:0) || a.n.length - b.n.length).slice(0, 80);
}
function foodRow(x, kind, i){ const per = x.custom ? `1 porção (${fmt0(x.sg)} g)` : "100 g"; return `<li><button class="li" data-a="fpick" data-k="${kind}" data-v="${esc(kind === "r" ? String(i) : x.id)}"><span class="th sm fth">${esc(x.n.slice(0,1).toUpperCase())}</span><div class="grow"><div class="t">${esc(x.n)}</div><div class="s">${kind === "r" ? esc(itemLine(x)) : per+" · "+fmt0(x.kcal)+" kcal · P "+fmt(x.p)}</div></div>${ico("plus")}</button></li>`; }
function foodListHTML(){
  if(!FOODS) return `<p class="sub">Carregando a tabela de alimentos…</p>`;
  const q = ui.fq || "";
  if(!q){ const R_ = recentFoods(), C = Object.values(S.foods); return (R_.length ? `<div class="sec" style="margin-top:10px"><h2>Recentes</h2></div><ul class="list xl">${R_.map((x,i) => foodRow(x, "r", i)).join("")}</ul>` : "") + (C.length ? `<div class="sec"><h2>Seus alimentos</h2></div><ul class="list xl">${C.map(x => foodRow(x, "c")).join("")}</ul>` : "") + (!R_.length && !C.length ? `<p class="sub" style="margin-top:14px">Busque por nome, por exemplo arroz, frango grelhado, banana, ovo.</p>` : ""); }
  const L = foodMatches(q);
  return L.length ? `<ul class="list xl">${L.map(x => foodRow(x, x.custom ? "c" : "t")).join("")}</ul>` : `<p class="sub" style="margin-top:14px">Nada encontrado na tabela. Tente outro nome, descreva a refeição para a IA ou crie o alimento.</p><div class="row"><button class="btn sm" data-a="fdesc">${ico("pen")} Descrever para a IA</button><button class="btn sm" data-a="fnewFood">${ico("plus")} Criar alimento</button></div>`;
}
function pageFood(top){
  if(!FOODS) loadFoods().then(() => { const el = $("flist"); if(el) el.innerHTML = foodListHTML(); });
  return pbar("Adicionar em "+(MEALN[ui.fmeal]||"refeição")) + `<div class="wrap"><label class="search">${ico("search")}<input id="fq" type="search" placeholder="Buscar em ${FOODS ? FOODS.length : 591} alimentos" value="${esc(ui.fq||"")}" data-in="fq" autocomplete="off" aria-label="Buscar alimento"></label>
    <div class="chips" style="margin:10px -16px 0">${MEALS.map(([m,l]) => `<button class="chip ${ui.fmeal===m?"on":""}" data-a="fmealSel" data-v="${m}">${l}</button>`).join("")}</div>
    <div class="row" style="margin:10px 0 0"><button class="btn sm" data-a="fphoto" data-v="plate">${ico("camera")} Foto</button><button class="btn sm" data-a="fphoto" data-v="label">${ico("label")} Rótulo</button><button class="btn sm" data-a="fquick">${ico("bolt")} Rápido</button><button class="btn sm" data-a="fnewFood">${ico("plus")} Criar</button></div>
    <div id="flist">${foodListHTML()}</div></div>`;
}

/* ---------- folhas da dieta ---------- */
function mealChips(cur, act){ return `<div class="chips" style="margin:4px -16px 12px">${mealsOf(fday(ui.fday || dkey())).map(([m,l]) => `<button class="chip ${cur===m?"on":""}" data-a="${act}" data-v="${m}">${l}</button>`).join("")}</div>`; }
function shFadd(){
  const m = ui.sheet.m, yd = yItems(m);
  return shHead(MEALN[m]) + `<div class="menu">
    <button data-a="fphoto" data-v="plate">${ico("camera")}<span class="grow">Foto do prato<div class="sub">A IA identifica os alimentos e estima porções</div></span></button>
    <button data-a="fphoto" data-v="label">${ico("label")}<span class="grow">Foto do rótulo<div class="sub">Lê a tabela nutricional de um produto</div></span></button>
    <button data-a="fdesc">${ico("pen")}<span class="grow">Descrever a refeição<div class="sub">Ex. 2 ovos mexidos e uma torrada</div></span></button>
    <button data-a="fsearch">${ico("search")}<span class="grow">Buscar alimento<div class="sub">Tabela TACO e seus alimentos</div></span></button>
    <button data-a="fquick">${ico("bolt")}<span class="grow">Adicionar rápido<div class="sub">Só calorias e macros</div></span></button>
    ${yd.length ? `<button data-a="fcopyY">${ico("swap")}<span class="grow">Repetir de ontem<div class="sub">${yd.length} ${yd.length===1?"item":"itens"} · ${fmt0(tot(yd).kcal)} kcal</div></span></button>` : ""}</div>`;
}
function portionVals(food, g){ const k = g/(food.per || food.sg || 100); return {kcal:food.kcal*k, p:food.p*k, c:food.c*k, f:food.f*k, fb:(food.fb||0)*k}; }
function shPortion(){
  const s = ui.sheet, food = s.food, v = portionVals(food, num(s.g) || 0);
  const chips = food.custom ? [[food.sg,"1 porção"],[food.sg*2,"2 porções"],[food.sg*.5,"½ porção"]] : [[50,"50 g"],[100,"100 g"],[150,"150 g"],[200,"200 g"],[250,"250 g"]];
  return shHead(food.n) + `<p class="sub" style="margin:-6px 0 12px;text-align:center">${food.custom ? `Porção de ${fmt0(food.sg)} g: ${fmt0(food.kcal)} kcal` : `Por 100 g: ${fmt0(food.kcal)} kcal · ${esc(macroLine(food))}`}</p>
    <div class="row" style="flex-wrap:nowrap"><input class="inp" id="pg" inputmode="decimal" value="${esc(s.g)}" data-in="pg" aria-label="Quantidade em gramas" style="font-size:1.4rem;font-weight:800;text-align:center"><span class="sub">gramas</span></div>
    <div class="row" style="margin:10px 0">${chips.map(([g,l]) => `<button class="chip" data-a="pgSet" data-v="${g}">${l}</button>`).join("")}</div>
    <div class="card" id="pmac" style="text-align:center">${pmacHTML(v)}</div>${mealChips(s.m, "pMeal")}
    <button class="btn w full" data-a="pSave" style="min-height:52px">${s.edit ? "Salvar" : "Adicionar"}</button>`;
}
function pmacHTML(v){ return `<b class="big">${fmt0(v.kcal)} kcal</b><div class="sub" style="margin-top:4px">Proteína ${fmt(v.p)} g · Carbo ${fmt(v.c)} g · Gordura ${fmt(v.f)} g</div>`; }
function shFedit(){
  const s = ui.sheet, dd = fday(s.d), x = dd.items.find(i => i.id === s.id); if(!x) return shHead("Item");
  const ph = photoUrl(x.ph);
  if(!x.g) return shHead(x.n) + quickFields(x) + mealChips(s.m, "eMeal") + `<button class="btn w full" data-a="eSaveQ" style="min-height:50px">Salvar</button><button class="btn r full" data-a="eDel" style="margin-top:8px">${ui.confirm==="eDel"?"Toque de novo para apagar":"Apagar"}</button>`;
  const v = {kcal:x.kcal/x.g*(num(s.g)||0), p:x.p/x.g*(num(s.g)||0), c:x.c/x.g*(num(s.g)||0), f:x.f/x.g*(num(s.g)||0)};
  return shHead(x.n) + (ph ? `<img src="${esc(ph)}" alt="Foto da refeição" style="width:100%;max-height:220px;object-fit:cover;border-radius:16px;margin-bottom:12px">` : "") + `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="pg" inputmode="decimal" value="${esc(s.g)}" data-in="eg" aria-label="Gramas" style="font-size:1.4rem;font-weight:800;text-align:center"><span class="sub">gramas</span></div>
    <div class="card" id="pmac" style="text-align:center;margin-top:10px">${pmacHTML(v)}</div>${mealChips(s.m, "eMeal")}
    ${x.src === "ai" ? `<p class="sub" style="font-size:.8rem;margin-top:-4px">Estimado pela IA. Mudar os gramas recalcula tudo na mesma proporção.</p>` : ""}
    <button class="btn w full" data-a="eSave" style="min-height:50px">Salvar</button><button class="btn r full" data-a="eDel" style="margin-top:8px">${ui.confirm==="eDel"?"Toque de novo para apagar":"Apagar"}</button>`;
}
function quickFields(x){ x = x || {}; return `<label class="field"><span>Nome (opcional)</span><input id="qn" value="${esc(x.n && x.n !== "Adição rápida" ? x.n : "")}" placeholder="Ex. barra de proteína"></label><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Calorias</span><input id="qk" inputmode="decimal" value="${esc(x.kcal != null ? fmt0(x.kcal) : "")}"></label><label class="field"><span>Proteína (g)</span><input id="qp" inputmode="decimal" value="${esc(x.p != null ? fmt(x.p) : "")}"></label><label class="field"><span>Carbo (g)</span><input id="qc" inputmode="decimal" value="${esc(x.c != null ? fmt(x.c) : "")}"></label><label class="field"><span>Gordura (g)</span><input id="qf" inputmode="decimal" value="${esc(x.f != null ? fmt(x.f) : "")}"></label></div>`; }
function shFquick(){ return shHead("Adicionar rápido") + quickFields() + mealChips(ui.sheet.m, "qMeal") + `<button class="btn w full" data-a="qSave" style="min-height:50px">Adicionar</button>`; }
function shFnewFood(){
  const s = ui.sheet, v = s.v || {};
  return shHead("Criar alimento") + `<p class="sub" style="margin:-6px 0 12px">Copie do rótulo os valores de uma porção. Ou tire foto do rótulo e a IA preenche.</p><label class="field"><span>Nome</span><input id="nf-n" value="${esc(v.n||"")}" placeholder="Ex. whey da Optimum, 1 scoop"></label>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Porção (g ou ml)</span><input id="nf-s" inputmode="decimal" value="${esc(v.sg||"")}"></label><label class="field"><span>Calorias por porção</span><input id="nf-k" inputmode="decimal" value="${esc(v.kcal!=null?v.kcal:"")}"></label><label class="field"><span>Proteína (g)</span><input id="nf-p" inputmode="decimal" value="${esc(v.p!=null?v.p:"")}"></label><label class="field"><span>Carbo (g)</span><input id="nf-c" inputmode="decimal" value="${esc(v.c!=null?v.c:"")}"></label><label class="field"><span>Gordura (g)</span><input id="nf-f" inputmode="decimal" value="${esc(v.f!=null?v.f:"")}"></label><label class="field"><span>Fibra (g)</span><input id="nf-fb" inputmode="decimal" value="${esc(v.fb!=null?v.fb:"")}"></label></div>
    <button class="btn w full" data-a="nfSave" style="min-height:50px">Salvar e escolher a quantidade</button><button class="btn full" data-a="fphoto" data-v="label" style="margin-top:8px">${ico("label")} Ler da foto do rótulo</button>`;
}
function shFdesc(){ return shHead("Descrever refeição") + `<textarea class="inp" id="fdt" style="min-height:110px" placeholder="${LANG() === "en" ? "E.g. dining hall plate with 2 ladles of rice, beans, a medium grilled chicken breast and salad" : "Ex. prato do dining hall com 2 conchas de arroz, feijão, um filé de frango grelhado médio e salada"}">${esc(ui.sheet.text||"")}</textarea><p class="sub" style="font-size:.8rem">Quanto mais detalhe de quantidade (colheres, conchas, unidades, gramas), melhor a estimativa.</p>${mealChips(ui.sheet.m, "dMeal")}<button class="btn w full" data-a="fdescGo" style="min-height:50px">${ico("spark")} Analisar com a IA</button>`; }
function shGoals(){
  const n = S.nutri || {}, s = ui.sheet; s.act = s.act || n.act || 1.55; s.goal = s.goal || n.goal || "bulk";
  const c = goalCalcNow(s.act, s.goal), pr = prof();
  const sel = (id, opts, v) => `<select id="${id}" data-ch="gsel">${opts.map(([k,l]) => `<option value="${k}" ${String(k)===String(v)?"selected":""}>${l}</option>`).join("")}</select>`;
  return shHead("Metas de dieta") + `<button class="profline" data-a="profSheet" data-v="goals"><span class="av">${initial()}</span><span class="grow"><b>${c ? esc(profTxt()) : "Complete seu perfil"}</b><span class="sub">${c ? "Dados do seu perfil. Toque para editar." : "Preciso de idade, altura e peso para calcular."}</span></span>${ico("chev")}</button>
    <label class="field"><span>Nível de atividade, contando a academia</span>${sel("g-act", [[1.375,"Treina 1 a 3 vezes por semana"],[1.55,"Treina 3 a 5 vezes por semana"],[1.725,"Treina 6 ou 7 vezes, ou trabalho físico"]], s.act)}</label>
    <label class="field"><span>Objetivo</span>${sel("g-goal", [["bulk","Ganhar massa"],["keep","Manter"],["cut","Perder gordura"]], s.goal)}</label>
    <div class="card glow" id="gres">${goalResHTML(c)}</div>
    <p class="sub" style="font-size:.8rem">Estimativa pela fórmula de Mifflin-St Jeor. Usando o cálculo, as metas se ajustam sozinhas quando você registra um peso novo ou muda o perfil. Se o peso ficar parado por duas semanas ganhando massa, some 150 a 200 kcal na mão.</p>
    <button class="btn w full" data-a="gUse" ${c ? "" : "disabled"} style="min-height:50px">Usar o cálculo</button>
    <div class="sec"><h2>Ou ajuste na mão</h2></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Calorias</span><input id="m-k" inputmode="numeric" value="${esc(n.kcal||"")}"></label><label class="field"><span>Proteína (g)</span><input id="m-p" inputmode="numeric" value="${esc(n.p||"")}"></label><label class="field"><span>Carbo (g)</span><input id="m-c" inputmode="numeric" value="${esc(n.c||"")}"></label><label class="field"><span>Gordura (g)</span><input id="m-f" inputmode="numeric" value="${esc(n.f||"")}"></label><label class="field"><span>Água (ml)</span><input id="m-w" inputmode="numeric" value="${esc(n.water||"")}"></label></div>
    <button class="btn full" data-a="gManual">Salvar valores manuais</button>`;
}
function goalCalcFromForm(pf){ const unit = S.settings.unit, w = num(pf.w), h = num(pf.h), age = num(pf.age); if(!w || !h || !age) return null; return calcGoals({sex:pf.sex, age, h, w: unit === "kg" ? w : w*0.45359237, act:+pf.act, goal:pf.goal}); }
function goalResHTML(c){ return c ? `<div class="row" style="justify-content:space-between"><span class="sub">Gasto estimado</span><b>${fmt0(c.tdee)} kcal</b></div><div class="row" style="justify-content:space-between;margin-top:6px"><span class="sub">Meta</span><b class="big" style="font-size:1.3rem">${fmt0(c.kcal)} kcal</b></div><div class="sub" style="margin-top:6px">Proteína ${c.p} g · Carbo ${c.c} g · Gordura ${c.f} g · Água ${fmt(c.water/1000)} L</div>` : `<p class="sub" style="margin:0">Preencha idade, altura e peso.</p>`; }

/* ---------- IA: foto, rótulo, descrição ---------- */
async function getSample(){
  if(!window.claude || typeof window.claude.use !== "function") return window.CargaAI && CargaAI.ready() ? CargaAI.sample : null;
  if(R.sample === null) return null;
  if(!R.sample){ const s = await window.claude.use("sample"); R.sample = s || null; }
  return R.sample;
}
function parseJSONLoose(t){ const a = t.indexOf("{"), b = t.lastIndexOf("}"); if(a < 0 || b <= a) throw new Error("json"); return JSON.parse(t.slice(a, b+1)); }
const nnum = v => { const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
const PLATE = (hasImg, text) => `You are a nutritionist estimating what is in a meal ${hasImg ? "from a photo" : "from a description"}.
${hasImg ? "Identify each visible food and estimate its portion in grams from its size on the plate. Use the plate and cutlery for scale (a dinner plate is usually 26 cm)." : "Use the amounts described. Where no amount is given, assume a typical adult portion."}
Account for oil, butter, cheese and sauces that are visible or likely in the cooking, and list them as separate items when over 40 kcal.
Use reference tables (TACO for Brazilian food, USDA for everything else). kcal and macros are for the estimated portion, not per 100 g.
${text ? `User's note: ${text}\n` : ""}Reply with valid JSON only, no text before or after, in this format:
{"meal":"short meal name in English","items":[{"name":"food name in English","grams":150,"kcal":195,"protein":4.1,"carbs":42,"fat":0.4,"fiber":1.6,"confidence":"alta"}],"notes":"one sentence in English on what is most likely off in the estimate"}
confidence must be exactly "alta" (high), "media" (medium) or "baixa" (low). If it is not food, reply {"meal":"","items":[],"notes":"reason in English"}.`;
const LABEL = `Read the nutrition label in this photo (US Nutrition Facts or a Brazilian table). Reply with valid JSON only, no text before or after:
{"name":"product name if visible, otherwise the food type, in English","serving_g":31,"serving_label":"serving text, e.g. 1 scoop (31 g)","kcal":120,"protein":24,"carbs":3,"fat":1.5,"fiber":0}
Values are for one serving. serving_g is in grams (or ml for liquids). If it can't be read, reply {"error":"short reason in English"}.`;
let fotoMode = null;
async function runAI(){
  const s = ui.sheet; if(!s || s.k !== "ai") return;
  s.st = "busy"; s.err = ""; renderSheet();
  let sample;
  try{ sample = await getSample(); }catch(e){ sample = null; }
  if(!sample){ s.st = "err"; s.err = "A análise por IA só funciona com o app aberto dentro do Claude. Use a busca ou o adicionar rápido."; renderSheet(); return; }
  const opts = {modelTier:"default", cache:false};
  const ctl = new AbortController(); opts.signal = ctl.signal; s.ctl = ctl;
  if(s.blob){ const lim = await sample.limits().catch(() => ({})); if(!lim || !lim.images){ s.st = "err"; s.err = "Este app ainda não tem permissão para enviar imagens ao Claude. Descreva a refeição em texto por enquanto."; renderSheet(); return; } opts.images = [s.blob]; }
  try{
    const r = await sample(s.mode === "label" ? LABEL : PLATE(!!s.blob, s.text), opts);
    if(ui.sheet !== s) return;
    const j = parseJSONLoose(r.text);
    if(s.mode === "label"){
      if(j.error){ s.st = "err"; s.err = "Couldn't read the label: "+String(j.error).slice(0,140); renderSheet(); return; }
      ui.sheet = {k:"fnewFood", m:s.m, v:{n:String(j.name||"Produto").slice(0,60), sg:nnum(j.serving_g)||100, kcal:Math.round(nnum(j.kcal)), p:+nnum(j.protein).toFixed(1), c:+nnum(j.carbs).toFixed(1), f:+nnum(j.fat).toFixed(1), fb:+nnum(j.fiber).toFixed(1)}, img:s.img};
      toast("Rótulo lido. Confira os números."); renderSheet(); return;
    }
    const items = (Array.isArray(j.items) ? j.items : []).map(x => { const g = nnum(x.grams); return {n:String(x.name||"Alimento").slice(0,60), g, g0:g||1, b:{kcal:nnum(x.kcal), p:nnum(x.protein), c:nnum(x.carbs), f:nnum(x.fat), fb:nnum(x.fiber)}, conf:String(x.confidence||"").slice(0,6)}; }).filter(x => x.b.kcal > 0 || x.g > 0);
    if(!items.length){ s.st = "err"; s.err = j.notes ? "Didn't find food here: "+String(j.notes).slice(0,160) : "Não reconheci nenhum alimento. Tente outra foto ou descreva."; renderSheet(); return; }
    s.res = {meal:String(j.meal||"Refeição").slice(0,60), notes:String(j.notes||"").slice(0,240), items}; s.st = "done"; renderSheet();
  }catch(e){
    if(ui.sheet !== s) return;
    const c = e && e.code; s.st = "err";
    s.err = c === "cancelled" ? "Análise cancelada." : c === "not_granted" ? "Você não autorizou o app a usar o Claude. Toque em tentar de novo para permitir." : c === "rate_limited" ? "Limite de uso do Claude atingido. Tente mais tarde ou use a busca." : e && e.message === "json" || e instanceof SyntaxError ? "A resposta veio num formato que não entendi. Tente de novo." : "Não consegui analisar agora. Tente de novo.";
    renderSheet();
  }
}
const aiVals = x => { const k = (x.g || 0)/x.g0; return {kcal:x.b.kcal*k, p:x.b.p*k, c:x.b.c*k, f:x.b.f*k, fb:x.b.fb*k}; };
function aiTotHTML(items){ const t = tot(items.map(aiVals)); return `<b class="big">${fmt0(t.kcal)} kcal</b><div class="sub">Proteína ${fmt0(t.p)} g · Carbo ${fmt0(t.c)} g · Gordura ${fmt0(t.f)} g</div>`; }
function shAI(){
  const s = ui.sheet, img = s.img ? `<img src="${esc(s.img)}" alt="Foto enviada" class="aiimg ${s.st==="busy"?"busy":""}">` : "";
  const title = s.mode === "label" ? "Lendo o rótulo" : s.blob ? "Foto do prato" : "Descrição";
  if(s.st === "busy") return shHead(title) + img + `<div style="text-align:center;padding:10px 0 4px"><div class="spin"></div><p style="font-weight:700;margin:10px 0 2px">${s.mode === "label" ? "Lendo a tabela nutricional…" : "Identificando os alimentos…"}</p><p class="sub" style="margin:0">Leva uns 10 segundos.</p><button class="btn" data-a="aiCancel" style="margin-top:12px">Cancelar</button></div>`;
  if(s.st === "err") return shHead(title) + img + `<p style="margin:6px 0 14px">${esc(s.err)}</p><div class="row"><button class="btn w" data-a="aiRetry">Tentar de novo</button><button class="btn" data-a="fsearch">Buscar alimento</button><button class="btn" data-a="fquick">Rápido</button></div>`;
  const r = s.res;
  return shHead(title) + img + `<label class="field"><span>Nome da refeição</span><input id="ai-meal" value="${esc(r.meal)}"></label>
    <div class="card" id="aitot" style="text-align:center">${aiTotHTML(r.items)}</div>
    <p class="sub" style="margin:0 0 8px">Confira os gramas. Mudar um valor recalcula as calorias desse item.</p>
    <div class="aiits">${r.items.map((x,i) => { const v = aiVals(x); return `<div class="aiit"><div class="grow"><b>${esc(x.n)}</b>${x.conf ? ` <span class="conf ${esc(x.conf.slice(0,3))}">${esc(x.conf === "media" ? "média" : x.conf)}</span>` : ""}<div class="sub" id="aiv${i}">${fmt0(v.kcal)} kcal · ${esc(macroLine(v))}</div></div><input class="si" inputmode="decimal" value="${esc(fmt0(x.g))}" data-in="aig" data-i="${i}" aria-label="Gramas de ${esc(x.n)}" style="width:74px"><span class="sub">g</span><button class="circ" data-a="aiDel" data-i="${i}" aria-label="Remover ${esc(x.n)}">${ico("x")}</button></div>`; }).join("")}</div>
    ${r.notes ? `<p class="sub" style="font-size:.82rem;margin:10px 0">${esc(r.notes)}</p>` : ""}${mealChips(s.m, "aiMeal")}
    <button class="btn w full" data-a="aiSave" style="min-height:52px">Salvar no diário</button>
    <label class="row" style="margin-top:10px;font-size:.88rem;gap:8px;flex-wrap:nowrap"><input type="checkbox" id="ai-one" ${s.one ? "checked" : ""} data-ch="aiOne"> Salvar como um item só, com o nome da refeição</label>`;
}
async function mealThumb(dataUrl){
  try{
    const img = new Image(); img.src = dataUrl; await img.decode();
    const big = !!R.assets, max = big ? 480 : 160, sc = Math.min(1, max/Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = Math.round(img.width*sc); c.height = Math.round(img.height*sc); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    if(R.assets){ const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .8)); const up = await R.assets.upload(blob, {type:"image/jpeg"}); return {a:up.id}; }
    return {d:c.toDataURL("image/jpeg", .6)};
  }catch(e){ return null; }
}
function addItems(k, items){ const dd = fday(k), g = goals(), before = tot(dd.items).p; dd.items = dd.items.concat(items); saveDay(dd); buzz(15);
  if(g && g.p && k === dkey() && before < g.p && tot(dd.items).p >= g.p) setTimeout(() => { confetti(); toast("Meta de proteína batida hoje"); }, 600); }
function foodFileChosen(file){
  const mode = fotoMode || "plate", m = (ui.sheet && ui.sheet.m) || ui.fmeal || mealNow(); fotoMode = null;
  if(!file) return;
  resizeImg(file, 1024).then(async c => {
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .85));
    const img = c.toDataURL("image/jpeg", .8);
    ui.stack = ui.stack.filter(t => t.k !== "food"); ui.sheet = {k:"ai", mode, m, blob, img, st:"busy"}; render(); runAI();
  }).catch(() => toast("Não consegui abrir essa imagem"));
}

/* ---------- ações da dieta ---------- */
function fid(){ return "f"+uid(); }
Object.assign(ACT, {
  fdaySel(b){ ui.fday = b.dataset.v; render(); },
  fweek(b){ const d = new Date((ui.fday||dkey())+"T12:00"); d.setDate(d.getDate() + (+b.dataset.v)); const k = dkey(d) > dkey() ? dkey() : dkey(d); ui.fday = k; render(); },
  water(b){ const k = ui.fday || dkey(), dd = fday(k); dd.water = Math.max(0, (dd.water||0) + (+b.dataset.v)); saveDay(dd); render(); },
  waterTo(b){ const k = ui.fday || dkey(), dd = fday(k), v = +b.dataset.v; dd.water = dd.water === v ? v - 250 : v; saveDay(dd); render(); },
  fadd(b){ ui.fmeal = b.dataset.v; openSheet({k:"fadd", m:b.dataset.v}); },
  fsearch(){ ui.fmeal = (ui.sheet && ui.sheet.m) || ui.fmeal || mealNow(); ui.sheet = null; ui.fq = ""; renderSheet(); if(!ui.stack.length || ui.stack[ui.stack.length-1].k !== "food") push("food", ""); loadFoods(); setTimeout(() => refocus("fq"), 60); },
  fmealSel(b){ ui.fmeal = b.dataset.v; renderPage(); },
  fpick(b){
    const kind = b.dataset.k, v = b.dataset.v; let food;
    if(kind === "r"){ const x = recentFoods()[+v]; if(!x) return; const g = x.g || 0; food = g ? {n:x.n, per:g, kcal:x.kcal, p:x.p, c:x.c, f:x.f, fb:x.fb||0, src:x.src, ref:x.ref} : null; if(!food){ addItems(ui.fday||dkey(), [{id:fid(), m:ui.fmeal||mealNow(), n:x.n, g:0, kcal:x.kcal, p:x.p, c:x.c, f:x.f, fb:x.fb||0, src:"quick", t:Date.now()}]); toast(x.n+" adicionado"); return; } openSheet({k:"portion", food, g:String(fmt0(g)), m:ui.fmeal||mealNow()}); return; }
    if(kind === "c"){ const c = S.foods[v]; if(!c) return; food = Object.assign({custom:true, per:c.sg}, c); openSheet({k:"portion", food, g:String(c.sg), m:ui.fmeal||mealNow()}); return; }
    food = (FOODS||[]).find(x => x.id === v); if(food) openSheet({k:"portion", food, g:"100", m:ui.fmeal||mealNow()});
  },
  pgSet(b){ ui.sheet.g = String(fmt0(+b.dataset.v)); renderSheet(); },
  pMeal(b){ ui.sheet.m = b.dataset.v; renderSheet(); },
  pSave(){ const s = ui.sheet, g = num(s.g); if(!g){ toast("Coloque a quantidade"); return; } const f = s.food, v = portionVals(f, g); addItems(ui.fday||dkey(), [{id:fid(), m:s.m, n:f.n, g, kcal:+v.kcal.toFixed(1), p:+v.p.toFixed(1), c:+v.c.toFixed(1), f:+v.f.toFixed(1), fb:+v.fb.toFixed(1), src:f.custom ? "custom" : f.src || "taco", ref:f.id || f.ref, t:Date.now()}]); ui.fmeal = s.m; closeSheet(); toast(f.n+" adicionado"); if(ui.stack.length && ui.stack[ui.stack.length-1].k === "food"){ ui.fq = ""; pop(); } else render(); },
  fedit(b){ const k = ui.fday || dkey(), x = fday(k).items.find(i => i.id === b.dataset.v); if(!x) return; openSheet({k:"fedit", d:k, id:x.id, g:String(fmt0(x.g)), m:x.m}); },
  eMeal(b){ ui.sheet.m = b.dataset.v; renderSheet(); },
  eSave(){ const s = ui.sheet, dd = fday(s.d), x = dd.items.find(i => i.id === s.id), g = num(s.g); if(!x || !g){ toast("Coloque os gramas"); return; } const k = g/x.g; ["kcal","p","c","f","fb"].forEach(f => { x[f] = +((x[f]||0)*k).toFixed(1); }); x.g = g; x.m = s.m; saveDay(dd); closeSheet(); render(); },
  eSaveQ(){ const s = ui.sheet, dd = fday(s.d), x = dd.items.find(i => i.id === s.id); if(!x) return; const k = num($("qk").value); if(!k){ toast("Coloque as calorias"); return; } x.n = $("qn").value.trim() || "Adição rápida"; x.kcal = k; x.p = num($("qp").value)||0; x.c = num($("qc").value)||0; x.f = num($("qf").value)||0; x.m = s.m; saveDay(dd); closeSheet(); render(); },
  eDel(){ if(ui.confirm !== "eDel"){ ui.confirm = "eDel"; renderSheet(); return; } ui.confirm = null; const s = ui.sheet, dd = fday(s.d), x = dd.items.find(i => i.id === s.id); if(x && x.ph && x.ph.a && R.assets && !dd.items.some(i => i !== x && i.ph && i.ph.a === x.ph.a)) R.assets.delete(x.ph.a).catch(() => {}); dd.items = dd.items.filter(i => i.id !== s.id); saveDay(dd); closeSheet(); toast("Item apagado"); render(); },
  fquick(){ openSheet({k:"fquick", m:(ui.sheet && ui.sheet.m) || ui.fmeal || mealNow()}); },
  qMeal(b){ ui.sheet.m = b.dataset.v; renderSheet(); },
  qSave(){ const k = num($("qk").value); if(!k){ toast("Coloque as calorias"); return; } addItems(ui.fday||dkey(), [{id:fid(), m:ui.sheet.m, n:$("qn").value.trim() || "Adição rápida", g:0, kcal:k, p:num($("qp").value)||0, c:num($("qc").value)||0, f:num($("qf").value)||0, fb:0, src:"quick", t:Date.now()}]); closeSheet(); toast("Adicionado"); if(ui.stack.length && ui.stack[ui.stack.length-1].k === "food") pop(); else render(); },
  fnewFood(){ openSheet({k:"fnewFood", m:(ui.sheet && ui.sheet.m) || ui.fmeal || mealNow()}); },
  nfSave(){ const n = $("nf-n").value.trim(), sg = num($("nf-s").value), k = num($("nf-k").value); if(!n || !sg || k == null){ toast("Preencha nome, porção e calorias"); return; } const id = "u"+uid(); S.foods[id] = {id, n, sg, kcal:k, p:num($("nf-p").value)||0, c:num($("nf-c").value)||0, f:num($("nf-f").value)||0, fb:num($("nf-fb").value)||0}; saveCore(true); const m = ui.sheet.m; openSheet({k:"portion", food:Object.assign({custom:true, per:sg}, S.foods[id]), g:String(sg), m}); },
  fdesc(){ openSheet({k:"fdesc", m:(ui.sheet && ui.sheet.m) || ui.fmeal || mealNow()}); },
  dMeal(b){ ui.sheet.text = $("fdt").value; ui.sheet.m = b.dataset.v; renderSheet(); },
  fdescGo(){ const t = $("fdt").value.trim(); if(t.length < 3){ toast("Escreva o que você comeu"); return; } ui.stack = ui.stack.filter(x => x.k !== "food"); ui.sheet = {k:"ai", mode:"text", m:ui.sheet.m, text:t, st:"busy"}; render(); runAI(); },
  fphoto(b){ fotoMode = b.dataset.v; if(ui.sheet && ui.sheet.m) ui.fmeal = ui.sheet.m; else if(!ui.stack.length || ui.stack[ui.stack.length-1].k !== "food") ui.fmeal = mealNow(); const f = $("ffile"); f.value = ""; f.click(); },
  aiCancel(){ const s = ui.sheet; if(s && s.ctl) s.ctl.abort(); },
  aiRetry(){ runAI(); },
  aiDel(b){ const r = ui.sheet.res; r.items.splice(+b.dataset.i, 1); renderSheet(); },
  aiMeal(b){ const s = ui.sheet; s.res.meal = $("ai-meal").value; s.m = b.dataset.v; renderSheet(); },
  async aiSave(b){
    const s = ui.sheet, r = s.res; if(!r || !r.items.length){ toast("Nada para salvar"); return; }
    b.disabled = true; b.textContent = "Salvando…";
    const ph = s.img ? await mealThumb(s.img) : null, meal = ($("ai-meal") || {}).value || r.meal, now = Date.now(), k = ui.fday || dkey();
    let items;
    if(s.one){ const t = tot(r.items.map(aiVals)), g = r.items.reduce((a,x) => a + (x.g||0), 0); items = [{id:fid(), m:s.m, n:meal.trim() || "Refeição", g, kcal:+t.kcal.toFixed(1), p:+t.p.toFixed(1), c:+t.c.toFixed(1), f:+t.f.toFixed(1), fb:+t.fb.toFixed(1), src:"ai", ph, t:now}]; }
    else items = r.items.filter(x => x.g > 0).map((x,i) => { const v = aiVals(x); return {id:fid(), m:s.m, n:x.n, g:x.g, kcal:+v.kcal.toFixed(1), p:+v.p.toFixed(1), c:+v.c.toFixed(1), f:+v.f.toFixed(1), fb:+v.fb.toFixed(1), src:"ai", ph: i === 0 ? ph : null, meal, t:now}; });
    items.forEach(x => { if(!x.ph) delete x.ph; });
    addItems(k, items); ui.fmeal = s.m; ui.sheet = null; ui.tab = "diet"; ui.stack = []; toast("Refeição salva"); render();
  },
  fcopyY(){ const m = ui.sheet.m, k = ui.fday || dkey(), y = yItems(m); addItems(k, y.map(x => Object.assign(clone(x), {id:fid(), m, t:Date.now()}))); closeSheet(); toast(y.length+" itens copiados de ontem"); render(); },
  goalsSheet(){ openSheet({k:"goals"}); },
  gUse(){ const s = ui.sheet, c = goalCalcNow(s.act, s.goal); if(!c) return; S.nutri = {kcal:c.kcal, p:c.p, c:c.c, f:c.f, water:c.water, auto:true, act:+s.act, goal:s.goal}; saveCore(true); closeSheet(); toast("Metas salvas"); render(); },
  gManual(){ const k = num($("m-k").value); if(!k){ toast("Coloque pelo menos as calorias"); return; } const s0 = ui.sheet; S.nutri = {kcal:k, p:num($("m-p").value)||0, c:num($("m-c").value)||0, f:num($("m-f").value)||0, water:num($("m-w").value)||2500, auto:false, act:+s0.act||1.55, goal:s0.goal||"bulk"}; saveCore(true); closeSheet(); toast("Metas salvas"); render(); },
});
function dietSummary(){
  const g = goals(), L = last7(), td = L[6], logged = L.filter(x => x.n);
  if(!logged.length && !g) return "Diet: nothing logged.";
  const parts = [];
  if(g) parts.push(`Diet goals: ${fmt0(g.kcal)} kcal, protein ${fmt0(g.p)} g, carbs ${fmt0(g.c)} g, fat ${fmt0(g.f)} g${g.goal ? ", goal "+({bulk:"gain muscle", keep:"maintain", cut:"lose fat"}[g.goal]) : ""}.`);
  parts.push(`Today: ${fmt0(td.t.kcal)} kcal, P ${fmt0(td.t.p)} g, C ${fmt0(td.t.c)} g, F ${fmt0(td.t.f)} g, water ${fmt(fday(dkey()).water/1000)} L.`);
  if(logged.length) parts.push(`Last 7 days logged (${logged.length}/7): ` + logged.map(x => `${x.k} ${fmt0(x.t.kcal)} kcal P ${fmt0(x.t.p)}`).join("; ") + ".");
  return parts.join("\n");
}
function readGoalForm(){ const s0 = ui.sheet; s0.act = +$("g-act").value; s0.goal = $("g-goal").value; const c = goalCalcNow(s0.act, s0.goal), el = $("gres"); if(el) el.innerHTML = goalResHTML(c); }


/* ===================== v6: biblioteca, programas, conhecimento, app ===================== */
Object.assign(IC, {
  bmf:'<path d="M7 4h10v16l-5-3.5L7 20z" fill="currentColor"/>', qm:'<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 114 1.6c-.8.6-1.8 1-1.8 2.2M12 16.5h.01"/>',
  folder:'<path d="M4 7.5a2 2 0 012-2h3.5l2 2H18a2 2 0 012 2V17a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>', pause:'<rect x="7" y="6" width="3.5" height="12" rx="1" fill="currentColor"/><rect x="13.5" y="6" width="3.5" height="12" rx="1" fill="currentColor"/>',
  yt:'<rect x="3.5" y="6.5" width="17" height="11" rx="3"/><path d="M10.5 9.5l4 2.5-4 2.5z" fill="currentColor"/>', info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  book:'<path d="M5 5.5A2.5 2.5 0 017.5 3H19v15H7.5A2.5 2.5 0 005 20.5zM5 20.5A2.5 2.5 0 017.5 18H19v3H7.5"/>', globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>',
  wand:'<path d="M5 19L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.6 1.4L21 13l-1.4.6L19 15l-.6-1.4L17 13l1.4-.6z"/>', edit:'<path d="M4 20l4-1 11-11-3-3L5 16z"/>'
});
const EQX = [
  ["barbell","Barra","barbell", x => x.k === "barra"], ["body","Peso do corpo","dip-station", x => x.k === "corpo"],
  ["cable","Cabo","cable", x => x.k === "cabo"], ["dumbbell","Halteres","dumbbell", x => x.k === "halter"],
  ["ez","Barra EZ","ez-bar", x => x.k === "ez"], ["machine","Máquina","chest-press-machine", x => x.k === "maquina"],
  ["smith","Smith","smith-machine", x => x.k === "smith"], ["kettlebell","Kettlebell","kettlebell", x => x.k === "kettlebell"],
  ["band","Elástico","resistance-band", x => x.k === "elastico" || /band/.test(x.q||"")], ["pullup","Barra fixa","pull-up-bar", x => x.q === "pull_up_bar" || /pull-?ups?|chin-?ups?/.test(x.i)],
  ["bench","Banco","flat-bench", x => x.q === "flat_bench"], ["trx","Suspensão","suspension-trainer", x => x.q === "suspension_trainer" || /^trx-/.test(x.i)],
  ["rings","Argolas","rings", x => x.q === "rings" || /ring/.test(x.i)], ["bosu","Bosu","bosu-ball", x => x.q === "bosu_ball"],
  ["ball","Bola suíça","stability-ball", x => x.q === "stability_ball"], ["med","Medicine ball","medicine-ball", x => /medicine_ball|slam_ball|wall_ball/.test(x.q||"")],
  ["rope","Corda naval","battle-rope", x => x.q === "battle_rope" || /battle/.test(x.i)], ["sled","Trenó","sled", x => x.q === "sled" || /sled/.test(x.i)],
  ["jump","Pular corda","jump-rope", x => x.q === "jump_rope"], ["abw","Roda abdominal","ab-wheel", x => x.q === "ab_wheel" || /rollout/.test(x.i)],
  ["trap","Barra hexagonal","trap-bar", x => x.q === "trap_bar" || /hex-bar|trap-bar/.test(x.i)], ["plates","Anilha","plates", x => x.q === "plates" || /plate/.test(x.i)],
  ["box","Caixa","plyo-box", x => x.q === "plyo_box" || /box/.test(x.i)], ["cardio","Cardio","treadmill", x => x.c === "cardio" || /treadmill|bike|bicycle|elliptical|rower|ski_erg|stair/.test(x.q||"")]
];
const EQXM = Object.fromEntries(EQX.map(e => [e[0], e]));
const GROUPS_UI = ["Peito","Bíceps","Tríceps","Costas","Ombros","Abdômen","Quadríceps","Posterior","Glúteos","Panturrilha","Antebraço","Trapézio","Lombar","Adutores"];
Object.assign(ui, {xsearch:false, favTab:"all", heroPause:false, tr:lsGet("carga.tr", {}) || {}});

/* ---------- programas personalizados ---------- */
function syncMyProgs(){
  if(!S.myProgs || typeof S.myProgs !== "object") S.myProgs = {};
  for(let i = PROGS.length-1; i >= 0; i--) if(PROGS[i].custom) PROGS.splice(i, 1);
  Object.values(S.myProgs).forEach(p => PROGS.unshift(p));
}
function progById(id){ return PROGS.find(p => p.id === id); }
function firstEx(p){ return p.days.map(d => { const it = parseItems(d[2]||"")[0]; return it ? subLying(it.ex) : null; }).filter(Boolean); }
function itemsStr(items){ return items.map(x => `${x.ex} ${Math.max(1, Math.min(12, +x.n || 3))}x${x.reps === "AMRAP" ? "max" : String(x.reps || "8-12").replace(/\s+/g, "")} ${Math.max(0, +x.rest || 90)}`).join("; "); }
function followProgram(pid, quiet){
  const p = progById(pid); if(!p) return;
  const keepStart = S.prog && S.prog.id === p.id && S.prog.start;
  const ids = p.days.map((d,i) => { const id = p.id+"-"+i; S.routines = S.routines.filter(r => r.id !== id); S.routines.push({id, name:d[0], focus:d[1], prog:p.id, items:dayItems(d).map(({ex,n,reps,rest}) => ({ex,n,reps,rest}))}); return id; });
  S.routines = S.routines.filter(r => !(r.prog === p.id && !ids.includes(r.id)));
  if(!p.addon && !p.single){ S.settings.schedule = (p.sched||[]).map(i => i >= 0 && ids[i] ? ids[i] : null); S.prog = {id:p.id, next:0, start:keepStart || Date.now()}; }
  if(!quiet){ saveCore(true); toast(p.single ? "Treino salvo em Minhas rotinas" : p.addon ? "Treinos adicionados em Minhas rotinas" : "Programa ativado. Sua semana foi montada."); }
}
function cloneProg(p){
  const id = "my-"+uid();
  const c = {id, name:p.custom ? p.name+" (copy)" : p.name, goal:(p.goal||[]).slice(), level:p.level, dpw:p.dpw, dur:p.dur, equip:p.equip, desc:p.desc, sched:(p.sched||[]).slice(), days:p.days.map(d => [d[0], d[1], d[2]]), custom:true, from:p.from || p.id};
  if(p.single) c.single = true; if(p.addon) c.addon = true;
  S.myProgs[id] = c; saveCore(true); syncMyProgs(); return c;
}
function saveProg(p){ if(!p.single && !p.addon) p.dpw = (p.sched||[]).filter(i => i >= 0).length || p.days.length; saveCore(); }

/* ---------- Explorar ---------- */
function progSections(){
  const P = ids => ids.map(progById).filter(Boolean), by = (...g) => PROGS.filter(p => !p.single && !p.addon && !p.custom && (p.goal||[]).some(x => g.includes(x)));
  return [
    ["mine","Meus programas", PROGS.filter(p => p.custom)],
    ["pop","Populares", P(["ppl6","ul4","vtaper4","pb4","aesthetic5","phul","arnold","bro6","sl5x5"])],
    ["rec","Recomendados para você", P(prof().sex === "f" ? ["wglute4","wfb3","wstr3","wlower5","whome3","glute3"] : ["arc","chestspec","hybrid5","vtaper4","legspec","ppla6"])],
    ...(prof().sex === "f" ? [["fem","Women's training", by("Feminino")], ["aes","Men's aesthetics", by("Estética")]] : [["aes","Men's aesthetics", by("Estética")], ["fem","Women's training", by("Feminino")]]),
    ["hyp","Ganhar massa", by("Hipertrofia")],
    ["str","Força e powerbuilding", by("Força","Powerbuilding")],
    ["spec","Especialização", PROGS.filter(p => !p.custom && (p.goal||[]).includes("Especialização"))],
    ["beg","Para iniciantes", by("Iniciante")],
    ["fast","Pouco tempo", by("Rápido")],
    ["home","Em casa, halteres e calistenia", by("Em casa","Halteres","Calistenia")],
    ["ath","Atlético e definição", by("Atlético","Definição")],
    ["add","Complementos", PROGS.filter(p => p.addon && !p.custom)],
    ["single","Treinos avulsos", PROGS.filter(p => p.single && !p.custom)]
  ].filter(s => s[2].length);
}
function carousel2(key, title, list){ const cur = S.prog && S.prog.id; return `<div class="sec"><h2>${esc(title)}</h2>${list.length > 3 ? `<button class="link" data-a="push" data-k="plist" data-v="${key}">Ver todos</button>` : ""}</div><div class="car">${list.map(p => pcard(p, p.id === cur ? "Seguindo" : p.custom ? "Meu" : (S.favP||[]).includes(p.id) ? "Salvo" : "")).join("")}</div>`; }
function exploreTabs(){
  const t = ui.xsub || "prog", B = (k, l, ic) => `<button class="${t===k?"on":""}" data-a="xsub" data-v="${k}"><span>${ico(ic)}</span>${l}</button>`;
  return `<div class="xtabs">${B("prog","Programas","grid")}${B("ex","Exercícios","dumb")}${B("fav","Favoritos","bm")}</div>`;
}
function viewExplore(){
  const t = ui.xsub || "prog";
  const ph = t === "ex" ? `Buscar em ${LIBL.length} exercícios` : t === "fav" ? "Buscar nos favoritos" : `Buscar em ${PROGS.length} programas`;
  const head = `<div class="top" style="display:block;padding-bottom:0"><label class="search">${ico("search")}<input id="eq" type="search" placeholder="${ph}" value="${esc(t === "ex" ? "" : ui.pq)}" data-in="${t === "ex" ? "exq" : "pq"}" autocomplete="off" aria-label="Buscar"></label>${exploreTabs()}</div>`;
  if(t === "ex") return head + exTiles();
  if(t === "fav") return head + favView();
  const q = norm(ui.pq);
  if(q){ const L = PROGS.filter(p => norm(p.name+" "+(p.goal||[]).join(" ")+" "+p.desc+" "+p.level).includes(q)); return head + `<div class="sec"><h2>Resultados</h2><span class="sub">${L.length}</span></div><div class="pgrid">${L.map(p => pcard(p)).join("")}</div>`; }
  return head + progSections().map(s => carousel2(s[0], s[1], s[2])).join("") + guidesCarousel() +
    (S.settings.noLying ? `<p class="sub" style="margin-top:16px">Supinos deitados são trocados por alternativas automaticamente, como você pediu.</p>` : "");
}
function pagePlist(top){
  const s = progSections().find(x => x[0] === top.v); if(!s) return pbar("Programas");
  return pbar(s[1]) + `<div class="wrap"><p class="sub">${s[2].length} programas</p><div class="pgrid">${s[2].map(p => pcard(p)).join("")}</div></div>`;
}
function exTiles(){
  return `<div class="sec"><h2>Grupos musculares</h2><button class="link" data-a="exlib" data-v="">Ver todos</button></div><div class="tiles mg">${GROUPS_UI.map(g => `<button class="tile" data-a="exlib" data-g="${esc(g)}"><span class="mi"><img src="${mimg(g)}" alt="" loading="lazy"></span>${esc(g)}</button>`).join("")}
    <button class="tile" data-a="exlib" data-g="Cardio"><span class="mi"><img src="eq/treadmill.webp" alt="" loading="lazy" style="width:70%;height:70%"></span>Cardio</button><button class="tile" data-a="exlib" data-g="Alongamento"><span class="mi"><img src="eq/stability-ball.webp" alt="" loading="lazy" style="width:60%;height:60%"></span>Alongamento</button></div>
    <div class="sec"><h2>Equipamentos</h2></div><div class="tiles eqg">${EQX.map(([k,l,ic]) => `<button class="tile" data-a="exlib" data-e="${k}"><span class="eqi"><img src="eq/${ic}.webp" alt="" loading="lazy"></span>${esc(l)}</button>`).join("")}</div>
    <p class="sub" style="font-size:.76rem;margin-top:18px">${LIBL.length} exercícios. Ilustrações de RepDB (repdb.co) e fotos do Free Exercise DB (domínio público).</p>`;
}
function favView(){
  const ft = ui.favTab || "all", folders = S.folders || [], q = norm(ui.pq);
  const chips = [["all","Tudo"],["prog","Programas"],["ex","Exercícios"]].map(([k,l]) => `<button class="chip ${ft===k?"on":""}" data-a="favTab" data-v="${k}">${l}</button>`).join("") + folders.map(f => `<button class="chip ${ft===f.id?"on":""}" data-a="favTab" data-v="${esc(f.id)}">${ico("folder")} ${esc(f.n)}</button>`).join("") + `<button class="chip" data-a="folderNew">${ico("plus")} Pasta</button>`;
  const favP = (S.favP||[]).map(progById).filter(Boolean).filter(p => !q || norm(p.name).includes(q)), mine = PROGS.filter(p => p.custom && (!q || norm(p.name).includes(q)));
  let exIds = S.fav.slice(); const fold = folders.find(f => f.id === ft); if(fold) exIds = fold.ids.slice();
  exIds = exIds.filter(id => !q || norm(EX(id).name+" "+(EX(id).en||"")).includes(q));
  let out = `<div class="chips" style="margin:12px -16px 4px">${chips}</div>`;
  if(fold) out += `<div class="row" style="justify-content:space-between;margin:8px 0"><b>${esc(fold.n)} <span class="sub">${fold.ids.length}</span></b><button class="btn sm" data-a="folderMenu" data-v="${esc(fold.id)}">${ico("more")}</button></div>`;
  if((ft === "all" || ft === "prog") && !fold){
    out += `<div class="sec"><h2>Programas salvos</h2></div>` + (favP.length ? `<div class="car">${favP.map(p => pcard(p)).join("")}</div>` : `<p class="empty">Toque no marcador de um programa para salvar aqui.</p>`);
    if(mine.length) out += `<div class="sec"><h2>Meus programas</h2></div><div class="car">${mine.map(p => pcard(p, "Meu")).join("")}</div>`;
  }
  if(ft !== "prog"){
    out += `<div class="sec"><h2>${fold ? "Exercícios" : "Exercícios favoritos"}</h2><span class="sub">${exIds.length}</span></div>`;
    out += exIds.length ? `<div class="xgrid">${exIds.map(xcard).join("")}</div>` : `<div class="emptyx">${ico("bm")}<p>${fold ? "Pasta vazia. Adicione exercícios pelo menu de um exercício." : "Nenhum favorito ainda. Toque no marcador de qualquer exercício."}</p><button class="btn sm" data-a="exlib" data-v="">Abrir biblioteca</button></div>`;
  }
  return out;
}

/* ---------- biblioteca ---------- */
function exFiltered(){
  const f = ui.xf, q = norm(ui.q), H = hist();
  let L = LIBL.filter(x => !x.h || H[x.i]).map(x => x.i).concat(Object.keys(S.custom));
  const O = id => LIB[id] || EX(id);
  if(q){ const terms = q.split(" "); L = L.filter(id => { const s = LIB[id] ? LIB[id].nn : norm(S.custom[id].name); return terms.every(t => s.includes(t)); }); }
  if(f.g === "Cardio") L = L.filter(id => O(id).c === "cardio");
  else if(f.g === "Alongamento") L = L.filter(id => O(id).c === "stretching");
  else if(f.g) L = L.filter(id => { const e = EX(id); return (e.g === f.g || (e.p||[]).some(m => MUSGRP[m] === f.g)) && e.c !== "stretching" && e.c !== "cardio"; });
  if(f.e && EQXM[f.e]) L = L.filter(id => { const o = O(id); return EQXM[f.e][3](Object.assign({i:id}, o, LIB[id] ? {} : {k:o.k, q:"", c:o.c})); });
  if(f.fav) L = L.filter(id => S.fav.includes(id));
  if(f.done) L = L.filter(id => H[id]);
  if(f.custom) L = L.filter(id => S.custom[id]);
  if(f.lvl) L = L.filter(id => O(id).d === f.lvl);
  const rank = id => (LIB[id] && LIB[id].src === "f" ? 1 : 0) + (LIB[id] && LIB[id].c !== "strength" ? 1 : 0);
  L.sort((a,b) => (S.fav.includes(b) - S.fav.includes(a)) || ((H[b]||[]).length - (H[a]||[]).length) || (rank(a) - rank(b)) || EX(a).name.localeCompare(EX(b).name, "pt"));
  return L;
}
function exImg(id, cls){
  const e = EX(id), ph = photoSrc(id);
  if(ph) return `<span class="${cls} ph" style="background-image:url('${esc(ph)}')"></span>`;
  if(e.img) return `<span class="${cls} spr" style="${spr(e.img,0)}"></span>`;
  return `<span class="${cls} none">${esc(e.name.slice(0,1))}</span>`;
}
function xcard(id){
  const e = EX(id), pk = ui.pick, sel = pk && pk.sel.includes(id), fav = S.fav.includes(id);
  return `<div class="xc ${sel?"sel":""}" data-a="xtap" data-v="${esc(id)}" role="button" tabindex="0" aria-label="${esc(e.name)}">${exImg(id, "im")}<button class="bm ${fav?"on":""}" data-a="fav" data-v="${esc(id)}" aria-label="${fav?"Tirar dos favoritos":"Favoritar"}" aria-pressed="${fav}">${ico(fav?"bmf":"bm")}</button>${pk ? `<span class="ck">${sel ? ico("check") : ""}</span>` : `<button class="qm" data-a="xinfo" data-v="${esc(id)}" aria-label="Ver resumo">${ico("qm")}</button>`}<span class="tx"><b>${esc(e.name)}</b><span>${esc(e.g)}${sessions(id).length ? " · feito" : ""}</span></span></div>`;
}
function xrow(id){ const e = EX(id), n = sessions(id).length, sel = ui.pick && ui.pick.sel.includes(id), fav = S.fav.includes(id); return `<li><div class="li xr ${sel?"sel":""}" data-a="xtap" data-v="${esc(id)}" role="button" tabindex="0">${thumb(id)}<div class="grow"><div class="t">${esc(e.name)}</div><div class="s">${esc(e.g)} · ${esc(EQL[e.k]||"Outros")}${n ? ` · ${n} ${n===1?"treino":"treinos"}` : ""}</div></div><button class="ib ${fav?"on":""}" data-a="fav" data-v="${esc(id)}" aria-label="Favoritar">${ico(fav?"bmf":"bm")}</button></div></li>`; }
function filterLabel(){ const f = ui.xf; return [f.g, f.e && EQXM[f.e] && EQXM[f.e][1], f.lvl && DIFF[f.lvl], f.fav && "Favoritos", f.done && "Já feitos", f.custom && "Personalizados"].filter(Boolean).join(" · ") || "Todos os exercícios"; }
function exBody(L){
  const body = ui.xview === "list" ? `<ul class="list xl">${L.slice(0, ui.lim).map(xrow).join("")}</ul>` : `<div class="xgrid">${L.slice(0, ui.lim).map(xcard).join("")}</div>`;
  if(!L.length) return `<div class="emptyx">${ico("search")}<p>Nenhum exercício com esses filtros</p><button class="btn sm" data-a="xclear">Limpar filtros</button></div>`;
  return body + (L.length > ui.lim ? `<div id="xsent" class="xsent"><button class="btn sm" data-a="more">Carregar mais</button></div>` : `<div class="emptyx end">${ico("dumb")}<p>Não há mais exercícios</p>${Object.values(ui.xf).some(Boolean) ? `<button class="btn sm" data-a="xclear">Limpar filtros</button>` : ""}</div>`);
}
function pageExlib(){
  const pk = ui.pick, L = exFiltered(), f = ui.xf;
  const title = pk ? (pk.mode.includes("swap") ? "Trocar exercício" : "Adicionar exercícios") : "Biblioteca";
  let alts = "";
  if(pk && pk.from && !ui.q && !f.g && !f.e){ const A = alternatives(pk.from); if(A.length) alts = `<div class="sec" style="margin-top:6px"><h2>Mesmo movimento</h2></div><div class="car xcar">${A.slice(0,10).map(xcard).join("")}</div>`; }
  const nf = [f.e, f.fav, f.done, f.custom, f.lvl].filter(Boolean).length;
  return `<div class="pbar"><div class="in"><button class="circ" data-a="pop" aria-label="Fechar">${ico("x")}</button><span class="ttl" style="text-align:left">${title}</span><button class="ib" data-a="xsearchT" aria-label="Buscar">${ico("search")}</button><button class="ib badge" data-a="xfilter" aria-label="Filtros">${ico("filter")}${nf ? `<i>${nf}</i>` : ""}</button><button class="ib" data-a="newEx" aria-label="Criar exercício">${ico("plus")}</button></div></div>
    <div class="wrap" style="padding-bottom:${pk?"110px":"40px"}">${ui.xsearch || ui.q ? `<label class="search" style="margin-bottom:6px">${ico("search")}<input id="xq" type="search" placeholder="Buscar em ${LIBL.length} exercícios" value="${esc(ui.q)}" data-in="xq" autocomplete="off" aria-label="Buscar exercício"></label>` : ""}
    <div class="mrow"><button class="mfav ${f.fav?"on":""}" data-a="xff" data-v="fav" aria-label="Favoritos">${ico(f.fav?"bmf":"bm")}</button>${GROUPS_UI.map(g => `<button class="${f.g===g?"on":""}" data-a="xg" data-v="${esc(g)}" aria-label="${esc(g)}" title="${esc(g)}"><img src="${mimg(g)}" alt=""></button>`).join("")}</div>
    ${alts}<div class="row" style="justify-content:space-between;margin:8px 0 10px;flex-wrap:nowrap"><b style="font-size:.95rem">${esc(filterLabel())} <span class="sub" id="xcount">${L.length}</span></b><button class="ib" data-a="xview" aria-label="Trocar visualização">${ico(ui.xview==="list"?"grid":"listi")}</button></div>
    <div id="xbody">${exBody(L)}</div></div>
    ${pk && !pk.mode.includes("swap") && pk.sel.length ? `<div class="selbar"><button class="btn w full" data-a="pickDone" style="min-height:52px">Adicionar ${pk.sel.length} ${pk.sel.length===1?"exercício":"exercícios"}</button></div>` : ""}`;
}
function shFilter(){
  const f = ui.xf, n = exFiltered().length;
  return shHead("Filtro") + `<p class="fh">Equipamento</p><div class="ftiles">${EQX.map(([k,l,ic]) => `<button class="${f.e===k?"on":""}" data-a="xe" data-v="${k}"><span><img src="eq/${ic}.webp" alt=""></span>${esc(l)}</button>`).join("")}</div>
    <p class="fh">Parte do corpo</p><div class="ftiles">${GROUPS_UI.map(g => `<button class="${f.g===g?"on":""}" data-a="xg" data-v="${esc(g)}"><span style="border-radius:16px"><img src="${mimg(g)}" alt="" style="width:86%;height:86%"></span>${esc(g)}</button>`).join("")}<button class="${f.g==="Cardio"?"on":""}" data-a="xg" data-v="Cardio"><span><img src="eq/treadmill.webp" alt=""></span>Cardio</button><button class="${f.g==="Alongamento"?"on":""}" data-a="xg" data-v="Alongamento"><span><img src="eq/stability-ball.webp" alt=""></span>Alongamento</button></div>
    <p class="fh">Nível</p><div class="row">${Object.entries(DIFF).map(([k,l]) => `<button class="chip ${f.lvl===k?"on":""}" data-a="xlvl" data-v="${k}">${l}</button>`).join("")}</div>
    <p class="fh">Mostrar</p><div class="row"><button class="chip ${f.fav?"on":""}" data-a="xff" data-v="fav">${ico("bm")} Favoritos</button><button class="chip ${f.done?"on":""}" data-a="xff" data-v="done">${ico("check")} Já feitos</button><button class="chip ${f.custom?"on":""}" data-a="xff" data-v="custom">${ico("user")} Personalizados</button></div>
    <div class="fbar"><button class="btn" data-a="xclear" style="background:none">Limpar tudo</button><button class="btn w" data-a="close">Mostrar ${n} exercícios</button></div>`;
}
function shXinfo(){
  const id = ui.sheet.id, e = EX(id), pk = ui.pick;
  return shHead(e.name) + (e.img ? `<div class="hero2x spr ${e.fr===2?"anim":""}" style="${sprVars(e.img)}">${heroInner(e.img)}</div>` : "") + `<div class="row" style="margin:10px 0">${chipsInfo(e)}</div>${muscleLegend(e)}
    <div class="row" style="margin-top:14px"><button class="btn w grow" data-a="exopen" data-v="${esc(id)}">Ver detalhes</button>${pk && !pk.mode.includes("swap") ? `<button class="btn grow" data-a="xtapS" data-v="${esc(id)}">${pk.sel.includes(id) ? "Tirar da seleção" : "Selecionar"}</button>` : ""}</div>`;
}
function chipsInfo(e){ return [EQL[e.k]||"Outros", DIFF[e.d]||"", e.m === "c" ? "Composto" : "Isolado", e.u ? "Unilateral" : ""].filter(Boolean).map(t => `<span class="chip" style="font-size:.76rem;padding:5px 11px">${esc(t)}</span>`).join(""); }

/* ---------- shaded body map, male or female figure ---------- */
function bodySVG(vals, opt){
  opt = opt || {}; const P = opt.pal || palette();
  const lum = a => .299*a[0] + .587*a[1] + .114*a[2], dark = lum(P.sil) < 128;
  const max = Math.max(opt.scale || 1, ...Object.values(vals));
  const base = dark ? mix(P.mus, [255,255,255], .06) : mix(P.mus, [0,0,0], .02);
  const fill = g => { if(opt.colors) return opt.colors[g] || rgb(base); if(opt.cats){ const c = opt.cats[g]; return c === "p" ? "#ff453a" : c === "s" ? "#ff9f0a" : rgb(base); } const v = vals[g] || 0; return v > 0 ? rgb(mix(dark ? [120,52,30] : [255,196,170], P.acc, .35 + .65*Math.min(1, v/max))) : rgb(base); };
  const pal = dark ? {sk1:rgb(mix(P.sil, [255,255,255], .16)), sk2:rgb(mix(P.sil, [0,0,0], .15)), hi:.32, lo:.45, spec:.55, edge:.55, shadow:.6, label:rgb(P.mut)}
                   : {sk1:rgb(mix(P.sil, [255,255,255], .3)), sk2:rgb(mix(P.sil, [0,0,0], .06)), hi:.6, lo:.16, spec:.5, edge:.26, shadow:.22, label:rgb(P.mut)};
  const fem = opt.fem != null ? opt.fem : prof().sex === "f";
  return window.bodyFigure3D({pal, fem, fill, labels:opt.labels, aria:esc(opt.aria || "Muscle map"), frontLabel:"Front", backLabel:"Back"});
}
function muscleCats(e){ const c = {}; (e.s||[]).forEach(m => { const g = MUSGRP[m]; if(g) c[g] = "s"; }); (e.p||[]).forEach(m => { const g = MUSGRP[m]; if(g) c[g] = "p"; }); if(!Object.keys(c).length && e.g) c[e.g] = "p"; return c; }
function muscleLegend(e){
  const nm = list => list.map(m => MUSPT[m] || m).filter((x,i,a) => a.indexOf(x) === i).join(", ");
  return `<div class="mleg"><div><i style="background:#ff453a"></i><b>Músculos principais</b><span>${esc(nm(e.p||[]) || e.g)}</span></div>${(e.s||[]).length ? `<div><i style="background:#ff9f0a"></i><b>Músculos secundários</b><span>${esc(nm(e.s))}</span></div>` : ""}</div>`;
}

/* ---------- padrões de força ---------- */
const STD = {
  "squat":[141,206,287,381,483], "deadlift":[173,246,336,440,552], "bench-press":[103,154,217,291,372], "incline-bench-press":[98,142,196,260,329],
  "ohp":[71,99,139,183,231], "seated-barbell-overhead-press":[66,99,141,192,247], "push-press":[82,126,183,251,325], "hex-bar-deadlift":[201,276,366,472,582], "goblet-squat":[30,56,93,140,192]
};
/* female averages from Strength Level, lb at about 145 lb body weight; lifts without a verified female table show no card for women */
const STDF = {"squat":[65,107,161,227,300], "bench-press":[38,69,111,164,223], "ohp":[33,51,73,100,129], "hip-thrust":[78,140,225,329,448]};
const LVL = ["Iniciante","Novato","Intermediário","Avançado","Elite"];
function strengthCard(id){
  const fem = prof().sex === "f", st = (fem ? STDF : STD)[id]; if(!st) return "";
  const unit = S.settings.unit, bwl = (() => { const kg = bwKg(); return kg ? kg/0.45359237 : null; })();
  const k = bwl ? Math.pow(bwl/(fem ? 145 : 181), .67) : 1, adj = st.map(v => v*k), toU = v => unit === "kg" ? v*0.45359237 : v;
  const H = sessions(id), one = H.length ? Math.max(...H.map(s => bestE1(s, "lb"))) : 0;
  let pos = 0, lvl = -1; if(one){ for(let i = 0; i < 5; i++) if(one >= adj[i]) lvl = i; const lo = lvl < 0 ? 0 : adj[lvl], hi = lvl >= 4 ? adj[4]*1.2 : adj[lvl+1]; pos = Math.min(1, ((lvl < 0 ? 0 : lvl) + Math.min(1, (one - lo)/(hi - lo)))/5); }
  const W_ = 300, H_ = 90, curve = Array.from({length:61}, (_,i) => { const x = i/60, y = Math.exp(-Math.pow((x-.42)/.17, 2)/2); return `${(x*W_).toFixed(1)},${(H_-8-y*(H_-20)).toFixed(1)}`; }).join(" ");
  const mx = pos*W_, my = H_-8-Math.exp(-Math.pow((pos-.42)/.17, 2)/2)*(H_-20);
  return `<div class="card strength"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="grow"><b style="font-size:1.05rem">Quão forte você é?</b><div class="sub">${one ? `1RM estimado ${fmt(toU(one),0)} ${unit}${bwl ? ` · ${fmt(one/bwl,2)}x seu peso` : ""}` : "Registre uma série para ver seu nível."}</div></div>${one ? `<span class="lvl l${Math.max(0,lvl)}">${lvl < 0 ? "Abaixo de iniciante" : LVL[lvl]}</span>` : ""}</div>
    <svg viewBox="0 0 ${W_} ${H_}" class="bell" aria-hidden="true"><defs><linearGradient id="bellg" x1="0" x2="1"><stop offset="0" stop-color="#0a84ff"/><stop offset="1" stop-color="#bf5af2"/></linearGradient></defs><polygon points="0,${H_-8} ${curve} ${W_},${H_-8}" fill="url(#bellg)" opacity=".22"/><polyline points="${curve}" fill="none" stroke="url(#bellg)" stroke-width="2.2"/>${one ? `<line x1="${mx}" x2="${mx}" y1="${my}" y2="${H_-8}" stroke="var(--ink)" stroke-dasharray="3 3"/><circle cx="${mx}" cy="${my}" r="5.5" fill="#ff6b1a" stroke="var(--bg)" stroke-width="2"/>` : ""}</svg>
    <div class="lvls">${LVL.map((l,i) => `<div class="${i===lvl?"on":""}"><b>${fmt(roundTo(toU(adj[i]), unit === "kg" ? 2.5 : 5),0)}</b><small>${altU(roundTo(toU(adj[i]), unit === "kg" ? 2.5 : 5), unit)}</small><span>${l}</span></div>`).join("")}</div>
    <p class="sub" style="font-size:.72rem;margin:8px 0 0">${fem ? "Rough reference for women" : "Rough reference for men"}, based on Strength Level's public averages and adjusted for your body weight. Doesn't account for age.</p></div>`;
}

/* ---------- página do exercício ---------- */
function alternatives(id){
  const e = EX(id), H = hist(); const base = LIB[id] || {c:"strength"};
  let L = LIBL.filter(x => !x.h && x.i !== id && x.c === base.c && !S.off.includes(x.k) && !(S.settings.noLying && x.ly));
  const same = L.filter(x => e.v && x.v === e.v), sim = L.filter(x => x.p[0] && x.p[0] === (e.p||[])[0] && (!e.f || x.f === e.f) && !(e.v && x.v === e.v));
  const sc = x => ((H[x.i]||[]).length*10) + (["maquina","cabo","halter","barra","smith","ez"].includes(x.k) ? 3 : 0) + (x.d === "a" ? -2 : 0) + (x.src === "f" ? -1 : 0);
  return same.sort((a,b) => sc(b)-sc(a)).concat(sim.sort((a,b) => sc(b)-sc(a))).slice(0, 12).map(x => x.i);
}
function detFor(id){ const t = LANG() === "en" ? null : ui.tr[id]; if(t) return {d:t, tr:true}; return {d:DET && DET[id], tr:false}; }
const exTrTried = new Set(); let exTrSaveT = null;
// In Portuguese the instructions translate by themselves, once, and stay saved in the account.
async function autoExTr(id){
  if(LANG() === "en" || exTrTried.has(id) || ui.tr[id]) return; const d = DET && DET[id]; if(!d) return; exTrTried.add(id);
  const sample = await getSample().catch(() => null); if(!sample){ renderPage(); return; }
  try{
    const r = await sample(`Traduza para português do Brasil, em linguagem de academia, o texto deste exercício de musculação. Mantenha o sentido e o número de itens. Responda só com JSON válido no formato {"d":"descrição","steps":["passo"],"tips":["dica"]}.\n\n${JSON.stringify({d:d[0]||"", steps:d[1]||[], tips:d[2]||[]})}`, {modelTier:"default", cache:false});
    const j = parseJSONLoose(r.text); if(!j || !(j.steps||[]).length) throw 0;
    ui.tr[id] = [String(j.d||""), (j.steps||[]).map(String), (j.tips||[]).map(String)]; lsSet("carga.tr", ui.tr);
    clearTimeout(exTrSaveT); exTrSaveT = setTimeout(() => { if(R.mode === "db") queue("extr", () => R.db.doc(base()+"/carga-extr").set({m:ui.tr})); }, 1500);
  }catch(e){}
  const tp = ui.stack[ui.stack.length-1]; if(tp && tp.v === id) renderPage();
}
async function exTrLoad(){ try{ const d = await withTimeout(R.db.doc(base()+"/carga-extr").get(), 8000); if(d && d.exists){ ui.tr = Object.assign({}, (d.data()||{}).m || {}, ui.tr); lsSet("carga.tr", ui.tr); } }catch(e){} }
function pageExercise(top){
  const id = top.v, e = EX(id), unit = S.settings.unit, H = sessions(id), ph = photoSrc(id), t = top.t || "sobre", fav = S.fav.includes(id);
  if(!DET && LIB[id]) loadDet().then(() => { const tp = ui.stack[ui.stack.length-1]; if(tp && tp.v === id) renderPage(); });
  const {d:det, tr} = detFor(id);
  const tabs = [["sobre","Sobre"],["hist","Histórico"],["prog","Progresso"]].map(([k,l]) => `<button class="${t===k?"on":""}" data-a="xtab" data-v="${k}">${l}</button>`).join("");
  let body = "";
  if(t === "sobre"){
    const hero = e.img ? `<div class="hero2x spr ${e.fr===2 && !ui.heroPause ? "anim" : ""}" role="img" aria-label="Ilustração de ${esc(e.name)}" style="${sprVars(e.img)}">${heroInner(e.img)}${e.fr===2 ? `<button class="hpause" data-a="heroPause" aria-label="${ui.heroPause?"Animar":"Pausar"}">${ico(ui.heroPause?"play":"pause")}</button>` : ""}${e.sim ? `<span class="simtag">Similar exercise shown</span>` : ""}</div>` : ph ? `<div class="hero2x" style="background:#fff url('${esc(ph)}') center/cover"></div>` : "";
    const english = det && !tr && LIB[id] && LANG() !== "en";
    if(english) setTimeout(() => autoExTr(id), 0);
    const acts = `<div class="xacts"><button class="chip ${fav?"on":""}" data-a="fav" data-v="${esc(id)}">${ico(fav?"bmf":"bm")} Favoritos</button><a class="chip" href="https://www.youtube.com/results?search_query=${encodeURIComponent((e.en||e.name)+" exercise form")}" target="_blank" rel="noopener">${ico("yt")} YouTube</a><button class="chip" data-a="xshare" data-v="${esc(id)}">${ico("share")} Compartilhar</button><button class="chip" data-a="howlog" data-v="${esc(id)}">${ico("info")} Como registrar</button>${english ? `<button class="chip" data-a="xtr" data-v="${esc(id)}">${ico("globe")} Traduzir</button>` : ""}<button class="chip" data-a="folderAdd" data-v="${esc(id)}">${ico("folder")} Pasta</button></div>`;
    const alts = alternatives(id);
    body = hero + acts + `<h3 class="xh">Músculos alvo</h3><div class="bodywrap">${bodySVG({}, {cats:muscleCats(e), labels:false, aria:"Músculos trabalhados", pal:(() => { const P = palette(); return Object.assign({}, P, {mus:mix(P.mus, [255,255,255], .16), sil:mix(P.sil, [255,255,255], .08)}); })()})}</div>${muscleLegend(e)}` + strengthCard(id) +
      (det && det[0] ? `<p style="margin:14px 0 0">${esc(det[0])}</p>` : "") + `<div class="row" style="margin:12px 0 0">${chipsInfo(e)}</div>` +
      (det && det[1] && det[1].length ? `<h3 class="xh">Como fazer ${tr ? `<span class="sub">traduzido pelo Claude</span>` : english ? `<span class="sub">${exTrTried.has(id) ? "em inglês" : "traduzindo…"}</span>` : ""}</h3><ol class="steps">${det[1].map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : (LIB[id] && LIB[id].w ? `<p class="sub">Step-by-step demo video on <a href="${esc(LIB[id].w)}" target="_blank" rel="noopener" style="color:var(--ink)">MoveKit</a>.</p>` : LIB[id] && !DET ? `<p class="sub">Carregando instruções…</p>` : "")) +
      (det && det[2] && det[2].length ? `<h3 class="xh">Dicas</h3><ul style="margin:0;padding-left:20px">${det[2].map(s => `<li style="margin-bottom:8px">${esc(s)}</li>`).join("")}</ul>` : "") +
      (alts.length ? `<h3 class="xh">Exercícios alternativos</h3><div class="car xcar">${alts.map(xcard).join("")}</div>` : "") +
      `<h3 class="xh">Sua anotação</h3><textarea class="inp" data-in="cue" data-v="${esc(id)}" placeholder="Ex. banco na posição 4, máquina perto da janela no ARC" style="min-height:70px">${esc(e.cue)}</textarea>
      <h3 class="xh">Foto da máquina</h3>${ph ? `<img src="${esc(ph)}" alt="Sua foto" style="width:100%;border-radius:16px;margin-bottom:8px">` : ""}<div class="row"><button class="btn" data-a="photo" data-v="${esc(id)}">${ico("camera")} ${ph ? "Trocar foto" : "Foto da academia"}</button>${ph ? `<button class="btn r" data-a="rmphoto" data-v="${esc(id)}">Remover</button>` : ""}</div>` +
      (e.custom ? `<button class="btn r" data-a="delEx" data-v="${esc(id)}" style="margin-top:14px">${ui.confirm==="delEx"?"Toque de novo para apagar":"Apagar exercício"}</button>` : "");
  } else if(t === "hist"){
    body = H.length ? H.map(s => `<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(s.w.name)}</b><span class="sub">${esc(dayLabel(s.w.start))}</span></div><div style="margin-top:6px;display:grid;gap:4px">${s.it.sets.map((x,j) => `<div class="row" style="font-size:.92rem;flex-wrap:nowrap"><span class="sub" style="width:26px">${x.k==="w"?"A":x.k==="d"?"D":x.k==="f"?"F":j+1}</span><span class="grow">${x.w ? fmt(conv(x.w,s.w.unit,unit))+" "+unit+` <span class="sub">(${altU(conv(x.w,s.w.unit,unit), unit)})</span> × ` : ""}${fmt(x.r)}${e.t==="t"?" s":""}${x.rir!=null?` <span class="sub">(${x.rir===3?"3+":x.rir} sobrando)</span>`:""}</span>${x.w ? `<span class="sub">1RM ${fmt(e1rm(conv(x.w,s.w.unit,unit), x.r),0)}</span>` : ""}</div>`).join("")}</div></div>`).join("")
      : `<div class="emptyx tall">${ico("clock")}<p>Termine <b style="color:var(--blue)">1 treino</b> com este exercício para ver o histórico.</p></div>`;
  } else {
    const best = H.length ? Math.max(...H.map(s => metric(id, s, unit))) : 0, bw = H.length ? Math.max(...H.map(s => topW(s, unit))) : 0, bv = H.length ? Math.max(...H.map(s => s.sets.reduce((tt,x) => tt + conv(x.w||0, s.w.unit, unit)*x.r, 0))) : 0;
    const recs = {}; H.forEach(s => s.sets.forEach(x => { const r = Math.round(x.r), w = conv(x.w||0, s.w.unit, unit); if(r >= 1 && r <= 12 && w > (recs[r]||0)) recs[r] = w; }));
    const card = (title, val, chart) => `<div class="card pc2"><div class="row" style="justify-content:space-between"><b>${title}</b></div><div class="big">${val}</div>${H.length >= 2 ? `<svg class="chart" data-chart="${chart}" data-v="${esc(id)}" role="img" aria-label="${esc(title)}"></svg>` : `<p class="sub">${H.length ? "Mais um treino e o gráfico aparece." : "Sem dados ainda."}</p>`}</div>`;
    body = card(isBW(id) ? "Máximo de reps" : "Força estimada (1RM)", best ? fmt(best,0)+` <small class="sub">${isBW(id) ? "reps" : unit}</small>` : "0", "ex") +
      (isBW(id) ? "" : card("Maior carga", bw ? fmt(bw)+` <small class="sub">${unit}</small>` : "0", "exw")) + card("Volume por treino", bv ? fmtK(bv)+` <small class="sub">${unit}</small>` : "0", "exv") +
      (Object.keys(recs).length ? `<div class="card"><b>Recordes por repetições</b><div class="rgrid">${Array.from({length:12}, (_,i) => i+1).map(r => `<div class="${recs[r]?"":"off"}"><span>${r} rep${r>1?"s":""}</span><b>${recs[r] ? fmt(recs[r]) : "–"}</b></div>`).join("")}</div></div>` : "") +
      (!isBW(id) && best ? `<div class="sec"><h2>Cargas pelo seu 1RM</h2></div><div class="kpis" style="--n:4">${[[95,2],[90,3],[85,5],[80,7],[75,9],[70,11],[65,14],[60,16]].map(([pp,rr]) => `<div class="kpi"><b style="font-size:1.1rem">${fmt(roundTo(best*pp/100, inc()))}</b><span>${pp}% · ~${rr} reps</span></div>`).join("")}</div>` : "");
  }
  const act = S.active ? `<button class="btn w full" data-a="addToActive" data-v="${esc(id)}" style="min-height:52px">${ico("plus")} Adicionar ao treino</button>` : `<button class="btn full" data-a="addToRoutine" data-v="${esc(id)}" style="min-height:52px">${ico("plus")} Adicionar a uma rotina</button>`;
  return pbar(e.name, `<button class="circ" data-a="xmore" data-v="${esc(id)}" aria-label="Mais opções">${ico("more")}</button>`) + `<div class="wrap" style="padding-top:0"><div class="utabs sticky">${tabs}</div>${body}<div style="margin-top:18px">${act}</div></div>`;
}
function shXmore(){ const id = ui.sheet.id; return shHead(EX(id).name) + `<div class="menu"><button data-a="xshare" data-v="${esc(id)}">${ico("share")} Compartilhar exercício</button><button data-a="xdup" data-v="${esc(id)}">${ico("copy")} Duplicar exercício</button><button data-a="folderAdd" data-v="${esc(id)}">${ico("folder")} Adicionar a uma pasta</button><button data-a="addToRoutine" data-v="${esc(id)}">${ico("plus")} Adicionar a uma rotina</button></div>`; }
function shHowlog(){ const e = EX(ui.sheet.id); const T = {w:"Coloque o peso total que você levantou e as repetições de cada série. Em halteres, use o peso de um halter.", bw:"Coloque só as repetições. Se usar cinto ou colete de peso, coloque o peso extra no campo de carga.", as:"Coloque quanto a máquina ajudou (o contrapeso). Quanto menor a ajuda, mais forte você está.", t:"Coloque os segundos que você segurou ou fez o exercício."}; return shHead("Como registrar") + `<p>${esc(T[e.t] || T.w)}</p><p class="sub">Toque no número da série para marcar aquecimento (A), drop set (D) ou falha (F). Depois de cada série, marque quantas reps ainda sobravam. Isso deixa a sugestão de carga mais precisa.</p>`; }
function shFolders(){
  const id = ui.sheet.id, F_ = S.folders || [];
  return shHead("Adicionar a uma pasta") + `<div class="menu">${F_.map(f => `<button data-a="folderToggle" data-v="${esc(f.id)}">${ico("folder")}<span class="grow">${esc(f.n)}<div class="sub">${f.ids.length} exercícios</div></span>${f.ids.includes(id) ? ico("check") : ""}</button>`).join("") || `<p class="sub">Nenhuma pasta ainda.</p>`}</div><div class="row" style="margin-top:12px;flex-wrap:nowrap"><input class="inp" id="fold-n" placeholder="Nova pasta, ex. Peito sem banco" autocomplete="off"><button class="btn w" data-a="folderCreate">Criar</button></div>`;
}
function shFolderMenu(){ const f = (S.folders||[]).find(x => x.id === ui.sheet.id); if(!f) return shHead("Pasta"); return shHead(f.n) + `<label class="field"><span>Nome</span><input id="fold-r" value="${esc(f.n)}"></label><button class="btn w full" data-a="folderRename">Salvar nome</button><button class="btn r full" data-a="folderDel" style="margin-top:8px">${ui.confirm==="folderDel" ? "Toque de novo para apagar" : "Apagar pasta"}</button><p class="sub" style="font-size:.8rem">Apagar a pasta não tira os exercícios dos favoritos.</p>`; }
function shFolderNew(){ return shHead("Nova pasta") + `<div class="row" style="flex-wrap:nowrap"><input class="inp" id="fold-n" placeholder="Ex. Treino de casa" autocomplete="off"><button class="btn w" data-a="folderCreate">Criar</button></div>`; }

/* ---------- página do programa ---------- */
function pageProgram(top){
  const p = progById(top.v); if(!p) return pbar("Programa");
  const following = S.prog && S.prog.id === p.id, saved = (S.favP||[]).includes(p.id);
  const days = p.days.map((d,i) => { const items = dayItems(d); return `<div class="card"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div class="grow"><p class="sub" style="margin:0">${p.single ? "Treino" : "Dia "+(i+1)}</p><b style="font-size:1.1rem">${esc(d[0])}</b><div class="sub">${esc(d[1])} · ${items.length} exercícios · ~${durTxt(estMin(items)*60000)}</div></div>${items.length ? `<button class="btn w sm" data-a="startDay" data-v="${esc(p.id)}" data-i="${i}">${ico("play")} Agora</button>` : ""}</div>
    <ul class="list" style="margin-top:6px">${items.map(x => `<li><button class="li" data-a="exopen" data-v="${esc(x.ex)}">${thumb(x.ex,"sm")}<div class="grow"><div class="t" style="font-size:.92rem">${esc(EX(x.ex).name)}</div><div class="s">${x.n} × ${esc(x.reps)}${EX(x.ex).t==="t"?" s":""} · descanso ${mmss(x.rest)}${x.orig ? " · no lugar de "+esc(EX(x.orig).name) : ""}</div></div></button></li>`).join("")}</ul>
    ${p.single ? "" : `<button class="btn sm" data-a="saveDay" data-v="${esc(p.id)}" data-i="${i}" style="margin-top:6px">Salvar só este treino</button>`}</div>`; }).join("");
  const sched = p.sched && !p.addon && !p.single ? `<div class="wk" style="margin:14px 0">${DAYS.map((d,i) => `<button style="pointer-events:none"><small>${d.toUpperCase()}</small><b style="width:auto;height:34px;padding:0 4px;border-radius:10px;background:${p.sched[i] >= 0 ? "var(--s1)" : "none"};font-size:.7rem;font-weight:700">${p.sched[i] >= 0 && p.days[p.sched[i]] ? esc(p.days[p.sched[i]][0].split(" ")[0].slice(0,6)) : "–"}</b></button>`).join("")}</div>` : "";
  const right = `<button class="circ" data-a="favP" data-v="${esc(p.id)}" aria-label="${saved?"Tirar dos salvos":"Salvar programa"}" style="${saved?"color:var(--acc)":""}">${ico(saved?"bmf":"bm")}</button>`;
  return pbar(p.name, right) + `<div class="wrap" style="padding-top:4px"><div style="max-width:320px;margin:0 auto 14px">${poster(p, following ? "Seguindo" : p.custom ? "Meu programa" : "")}</div>
    <h2 style="font-size:1.6rem;text-align:center">${esc(p.name)}</h2><div class="row" style="justify-content:center;margin:12px 0">${[p.single ? "Avulso" : p.dpw+" dias/semana", p.level, p.dur, p.equip].filter(Boolean).map(t => `<span class="chip" style="font-size:.76rem;padding:5px 11px">${esc(t)}</span>`).join("")}</div>
    <p style="margin:0 0 10px">${esc(p.desc||"")}</p>${sched}
    ${p.single ? `<button class="btn w full" data-a="saveDay" data-v="${esc(p.id)}" data-i="0" style="min-height:52px">Salvar em minhas rotinas</button>` : `<button class="btn ${following?"":"w"} full" data-a="follow" data-v="${esc(p.id)}" style="min-height:52px">${following ? "Você está seguindo este programa" : p.addon ? "Adicionar às minhas rotinas" : "Seguir programa"}</button>`}
    <div class="row" style="margin-top:8px">${p.custom ? `<button class="btn grow" data-a="push" data-k="pedit" data-v="${esc(p.id)}">${ico("edit")} Editar programa</button>` : `<button class="btn grow" data-a="progClone" data-v="${esc(p.id)}">${ico("edit")} Personalizar</button>`}<button class="btn grow" data-a="progClone" data-v="${esc(p.id)}" data-dup="1">${ico("copy")} Duplicar</button></div>
    ${!p.single && !p.addon && !following ? `<p class="sub" style="margin:8px 0 0">Seguir cria as rotinas e monta sua semana. Personalizar cria uma cópia sua para trocar exercícios, séries e dias.</p>` : ""}
    <div class="sec"><h2>${p.single ? "Exercícios" : "Treinos"}</h2></div>${days}</div>`;
}
function pageProgEdit(top){
  const p = progById(top.v); if(!p || !p.custom) return pbar("Editar");
  const dayOpts = (v) => `<option value="-1" ${v < 0 ? "selected" : ""}>Descanso</option>` + p.days.map((d,i) => `<option value="${i}" ${v === i ? "selected" : ""}>${esc(d[0] || "Dia "+(i+1))}</option>`).join("");
  const following = S.prog && S.prog.id === p.id;
  return pbar("Editar programa", `<button class="btn w sm" data-a="pdone" data-v="${esc(p.id)}">Pronto</button>`) + `<div class="wrap">
    <label class="field"><span>Nome</span><input value="${esc(p.name)}" data-in="pmeta" data-f="name" style="font-size:1.2rem;font-weight:700"></label>
    <label class="field"><span>Descrição</span><textarea data-in="pmeta" data-f="desc">${esc(p.desc||"")}</textarea></label>
    ${p.single || p.addon ? "" : `<div class="sec"><h2>Semana</h2></div><div class="pweek">${DAYS.map((d,i) => `<label><span>${d}</span><select data-ch="psched" data-i="${i}">${dayOpts((p.sched||[])[i] ?? -1)}</select></label>`).join("")}</div>`}
    <div class="sec"><h2>Treinos</h2><span class="sub">${p.days.length}</span></div>
    ${p.days.map((d,di) => { const its = parseItems(d[2]||""); return `<div class="card pday"><div class="row" style="flex-wrap:nowrap"><input class="inp" value="${esc(d[0])}" data-in="pday" data-di="${di}" data-f="0" aria-label="Nome do treino" style="font-weight:700"><button class="circ" data-a="pdayDel" data-di="${di}" aria-label="Remover treino">${ico("trash")}</button></div><input class="inp" value="${esc(d[1]||"")}" data-in="pday" data-di="${di}" data-f="1" placeholder="Foco, ex. Peito e tríceps" style="margin-top:8px;font-size:.9rem">
      ${its.map((x,ii) => `<div class="pit">${thumb(x.ex,"sm","button",`data-a="exopen" data-v="${esc(x.ex)}"`)}<div class="grow"><b>${esc(EX(x.ex).name)}</b><div class="pitf"><label><input inputmode="numeric" value="${x.n}" data-in="pit" data-di="${di}" data-ii="${ii}" data-f="n"><span>séries</span></label><label><input value="${esc(x.reps === "AMRAP" ? "max" : x.reps)}" data-in="pit" data-di="${di}" data-ii="${ii}" data-f="reps"><span>reps</span></label><label><input inputmode="numeric" value="${x.rest}" data-in="pit" data-di="${di}" data-ii="${ii}" data-f="rest"><span>desc. s</span></label></div></div><div class="pitb"><button class="circ" data-a="pitUp" data-di="${di}" data-ii="${ii}" aria-label="Subir" ${ii===0?"disabled":""}>${ico("up")}</button><button class="circ" data-a="pswap" data-di="${di}" data-ii="${ii}" aria-label="Trocar">${ico("swap")}</button><button class="circ" data-a="pitDel" data-di="${di}" data-ii="${ii}" aria-label="Remover">${ico("x")}</button></div></div>`).join("")}
      <button class="addset" data-a="padd" data-di="${di}" style="width:100%;margin:10px 0 0">${ico("plus")} Adicionar exercícios</button></div>`; }).join("")}
    <button class="addmeal" data-a="pdayAdd">${ico("plus")} Adicionar treino</button>
    ${following ? `<button class="btn w full" data-a="papply" data-v="${esc(p.id)}" style="min-height:50px">Aplicar mudanças às minhas rotinas</button>` : `<button class="btn w full" data-a="follow" data-v="${esc(p.id)}" style="min-height:50px">Seguir este programa</button>`}
    <button class="btn r full" data-a="pdel" data-v="${esc(p.id)}" style="margin-top:8px">${ui.confirm==="pdel" ? "Toque de novo para apagar" : "Apagar programa"}</button></div>`;
}
function curP(){ for(let k = ui.stack.length-1; k >= 0; k--){ const t = ui.stack[k]; if(t.k === "pedit") return progById(t.v); } return null; }
function pdayItems(p, di){ return parseItems(p.days[di][2] || ""); }
function setPdayItems(p, di, items){ p.days[di][2] = itemsStr(items); saveProg(p); }

/* ---------- conhecimento ---------- */
const GUIDES = [
  {id:"overload", ic:"bolt", c:"#ff6b1a", t:"How to progress", s:"Double progression and overload", b:`<p>Muscle grows when training gets a little harder over time. The simplest way to do that is <b>double progression</b>.</p><ul><li>Pick a rep range, for example 8 to 12.</li><li>Use a weight you can lift for 8. Over the next weeks, do more reps with the same weight.</li><li>Once you hit 12 on every set, add the smallest weight jump you can and go back to 8.</li></ul><p>That is exactly what the orange suggestion card does during a workout. It looks at your last sessions and the reps you had left.</p>`},
  {id:"volume", ic:"dumb", c:"#0a84ff", t:"How many sets a week", s:"Volume for hypertrophy", b:`<p>For building muscle, most research shows that <b>10 or more sets per muscle per week</b> grow more than fewer than 5. A meta-analysis by Schoenfeld and colleagues (2017) found this dose-response relationship.</p><ul><li>Start near 10 sets per muscle and add slowly.</li><li>Above 20 sets a week, many people stop recovering well.</li><li>Splitting the volume over two sessions a week usually works better than one big day.</li></ul><p>In You, the weekly volume card shows where each muscle stands.</p>`},
  {id:"rir", ic:"target", c:"#30d158", t:"Failure and reps in reserve", s:"How close to failure to train", b:`<p>Training close to failure matters, but going all the way on every set is too tiring. The sweet spot for most sets is leaving <b>1 to 3 reps in reserve</b> (RIR 1 to 3).</p><ul><li>Heavy compound lifts (squat, deadlift): stay at 2 to 3 reps in reserve.</li><li>Isolation and machine work: 0 or 1 is safe.</li><li>Log your reps in reserve in the app so it knows when to raise the weight.</li></ul>`},
  {id:"rest", ic:"clock", c:"#bf5af2", t:"How long to rest", s:"Rest between sets", b:`<p>Longer rest lets you lift more weight on the next sets. A study by Schoenfeld and colleagues (2016) found more strength and size gains with 3 minutes than with 1 minute on compound lifts.</p><ul><li>Heavy compounds: 2 to 3 minutes.</li><li>Isolation work: 60 to 90 seconds.</li><li>Supersets of opposing muscles save time without losing much.</li></ul>`},
  {id:"protein", ic:"food", c:"#ffb020", t:"Protein and calories", s:"Eat to grow", b:`<p>A meta-analysis by Morton and colleagues (2018) showed that muscle gain from training stops increasing at around <b>1.6 g of protein per kg of body weight per day</b>. Going up to 2.2 g/kg is a safety margin.</p><ul><li>Split protein across 3 to 5 meals.</li><li>To gain muscle with little fat, a surplus of 200 to 400 kcal is usually enough.</li><li>If your weight doesn't move in two weeks, add 150 to 200 kcal. The real burn estimate in the Diet tab helps with this.</li></ul>`},
  {id:"sleep", ic:"user", c:"#5e5ce6", t:"Sleep and recovery", s:"Where muscle grows", b:`<p>Short sleep hurts strength, recovery and appetite control. For hard training, <b>7 to 9 hours</b> is the target.</p><ul><li>A regular schedule matters as much as the hours.</li><li>Exam weeks call for less volume, not more.</li><li>The app's muscle recovery is an estimate from your sets. It doesn't know how you slept.</li></ul>`},
  {id:"deload", ic:"swap", c:"#ff375f", t:"Deload", s:"When to back off", b:`<p>A deload is a week with about half the sets and comfortable weights. It clears accumulated fatigue.</p><ul><li>Do one every 4 to 8 weeks, or when strength drops on several lifts in a row.</li><li>Lingering joint pain and no motivation to train are signs too.</li><li>There is a ready-made deload workout in Explore.</li></ul>`},
  {id:"nobench", ic:"dumb", c:"#00b39b", t:"Chest without flat bench", s:"Alternatives that work", b:`<p>The chest grows with any exercise that stretches and contracts the pecs under load. The bench is optional.</p><ul><li><b>Seated chest press machine</b> and <b>cable chest press</b>: the same movement, with less stress on the shoulder.</li><li><b>Landmine press</b>: great for the upper chest.</li><li><b>Dips</b> with the torso leaning forward.</li><li><b>Cable fly and pec deck</b> for a loaded stretch.</li></ul><p>With "Avoid lying bench press" on, the app swaps these exercises in programs by itself.</p>`},
  {id:"women", ic:"dumb", c:"#ff5e8a", t:"Training as a woman", s:"What changes and what doesn't", b:`<p>Women build muscle and strength at about the same relative rate as men. The same rules work: enough hard sets, close to failure, a bit more weight or reps over time.</p><ul><li>Many women recover faster between sets and handle a little more volume, so 12 to 20 sets per muscle a week is a fair range once you're past the first months.</li><li>Lifting heavy won't make you bulky by accident. Size comes from years of surplus eating and training.</li><li>Protein targets are the same per kg of body weight, about 1.6 g/kg.</li><li>Research on planning training around the menstrual cycle is mixed and mostly weak. Train by how you feel that day, and keep logging so the app sees the trend.</li></ul><p>Set your sex in the profile and the app uses female strength references, a female body map and recommends the programs under Women's training.</p>`},
  {id:"bodytype", ic:"user", c:"#ff9f0a", t:"Body type", s:"What it changes and what it doesn't", b:`<p>Ectomorph, mesomorph and endomorph are useful shorthand for how easily you gain weight, not fixed categories. Research doesn't support training each type differently in any big way.</p><ul><li><b>Ectomorph</b> (gains slowly): the app sets a larger calorie surplus and more carbs, and the coach keeps sessions shorter with longer rest, so you can recover and eat enough.</li><li><b>Endomorph</b> (gains easily): a smaller surplus and more protein.</li><li><b>Mesomorph</b> or not set: standard targets.</li></ul><p>Your weight trend beats any label. If the scale doesn't move in two weeks, the diet tab will tell you to adjust.</p>`}
];
function guidesCarousel(){ return `<div class="sec"><h2>Aprender</h2></div><div class="car">${GUIDES.map(g => `<button class="gcard" data-a="push" data-k="guide" data-v="${g.id}" style="--gc:${g.c}"><span class="gi">${ico(g.ic)}</span><b>${esc(g.t)}</b><span>${esc(g.s)}</span></button>`).join("")}</div>`; }
function pageGuide(top){ const g = GUIDES.find(x => x.id === top.v); if(!g) return pbar("Guia"); return pbar(g.t) + `<div class="wrap guide"><div class="ghero" style="--gc:${g.c}"><span class="gi">${ico(g.ic)}</span><h2>${esc(g.t)}</h2><p>${esc(g.s)}</p></div>${g.b}<p class="sub" style="font-size:.76rem;margin-top:20px">Conteúdo educativo. Não substitui orientação de um profissional de saúde.</p></div>`; }

function weeklyVolumeCard(){
  const m = musclesOf(Object.values(W).filter(w => w.start >= Date.now() - 7*864e5)), G = ["Peito","Costas","Ombros","Bíceps","Tríceps","Quadríceps","Posterior","Glúteos","Panturrilha","Abdômen"], mx = 24;
  return `<div class="hr"></div><h2 style="font-size:1.4rem">Volume semanal</h2><p class="sub" style="margin:2px 0 12px">Séries por músculo nos últimos 7 dias. A faixa verde é de 10 a 20 séries, onde a maioria das pessoas cresce mais.</p>
    <div class="vol">${G.map(g => { const v = m[g]||0, c = v >= 10 && v <= 20 ? "ok" : v > 20 ? "hi" : v >= 5 ? "mid" : "lo"; return `<div class="vr"><span>${g}</span><div class="vb"><i class="zone" style="left:${10/mx*100}%;width:${10/mx*100}%"></i><i class="v ${c}" style="width:${Math.min(100, v/mx*100)}%"></i></div><b>${fmt(v,0)}</b></div>`; }).join("")}</div>`;
}
function tdeeEst(){
  const days = 28, since = dkey(new Date(Date.now() - days*864e5));
  const logs = Object.values(F).filter(d => d.d >= since && d.d < dkey() && (d.items||[]).length >= 2);
  const B = S.body.filter(b => b.d >= since).map(b => ({t:new Date(b.d+"T12:00").getTime()/864e5, w:conv(b.w, b.u, "kg")})).sort((a,b) => a.t - b.t);
  const need = {logs:Math.max(0, 10 - logs.length), w:Math.max(0, 3 - B.length), span:B.length ? Math.max(0, 10 - Math.round(B[B.length-1].t - B[0].t)) : 10};
  if(need.logs || need.w || need.span) return {need};
  const n = B.length, mt = B.reduce((a,b) => a + b.t, 0)/n, mw = B.reduce((a,b) => a + b.w, 0)/n;
  const slope = B.reduce((a,b) => a + (b.t-mt)*(b.w-mw), 0) / (B.reduce((a,b) => a + (b.t-mt)*(b.t-mt), 0) || 1);
  const intake = logs.reduce((a,d) => a + tot(d.items).kcal, 0)/logs.length;
  return {tdee:Math.round((intake - slope*7700)/10)*10, intake:Math.round(intake), slope:slope*7, logs:logs.length, nw:n};
}
function tdeeCard(){
  const r = tdeeEst(), g = goals(), unit = S.settings.unit;
  if(r.need){ const parts = [r.need.logs ? `${r.need.logs} dias com registro` : "", r.need.w ? `${r.need.w} pesagens` : "", !r.need.w && r.need.span ? `pesagens cobrindo mais ${r.need.span} dias` : ""].filter(Boolean); return `<div class="card tdee"><div class="row" style="flex-wrap:nowrap">${ico("wand")}<div class="grow"><b>Estimated real burn</b><div class="sub">Com seus registros, o app calcula quanto você realmente gasta, como o MacroFactor faz. Faltam ${esc(parts.join(" e "))}.</div></div></div></div>`; }
  const wk = unit === "kg" ? r.slope : r.slope/0.45359237, adj = g && g.goal ? ({bulk:300, keep:0, cut:-450}[g.goal]||0) : 0, sug = r.tdee + adj;
  return `<div class="card tdee"><div class="row" style="flex-wrap:nowrap">${ico("wand")}<div class="grow"><b>Estimated real burn</b><div class="big" style="font-size:1.6rem">${fmt0(r.tdee)} <small class="sub">kcal/dia</small></div><div class="sub">You ate ${fmt0(r.intake)} kcal on average and your weight changed ${wk >= 0 ? "+" : ""}${fmt(wk)} ${unit} a week (${r.logs} days, ${r.nw} weigh-ins).</div></div></div>${g ? `<div class="row" style="margin-top:10px;flex-wrap:nowrap"><span class="sub grow">Suggested goal to ${({bulk:"gain muscle", keep:"maintain", cut:"lose fat"}[g.goal]||"reach your goal")}: <b style="color:var(--ink)">${fmt0(sug)} kcal</b></span>${Math.abs(sug - g.kcal) > 80 ? `<button class="btn w sm" data-a="tdeeUse" data-v="${sug}">Use</button>` : `<span class="pct">On target</span>`}</div>` : ""}</div>`;
}
function genWorkout(min){
  const rec = recovery(), blocks = {Push:["Peito","Ombros","Tríceps"], Pull:["Costas","Bíceps","Trapézio"], Pernas:["Quadríceps","Posterior","Glúteos","Panturrilha"]};
  const score = k => blocks[k].reduce((a,g) => a + rec[g], 0)/blocks[k].length, order = Object.keys(blocks).sort((a,b) => score(b) - score(a));
  const H = hist(), DEF = {Peito:["chest-press-machine","cable-fly","landmine-press","dips"], Ombros:["seated-db-press","lateral-raise","rear-delt-fly"], "Tríceps":["tricep-pushdown","cable-overhead-tricep-extension"], Costas:["pull-up","seated-cable-row","lat-pulldown","chest-supported-db-row"], "Bíceps":["ez-bar-curl","incline-db-curl","hammer-curl"], "Trapézio":["shrug","face-pull"], "Quadríceps":["squat","leg-press","leg-extension","hack-squat"], Posterior:["romanian-deadlift","leg-curl"], "Glúteos":["hip-thrust","bulgarian-split-squat"], Panturrilha:["standing-calf-raise","seated-calf-raise"]};
  const n = Math.max(4, Math.round(min/9)), groups = blocks[order[0]].slice(); if(min >= 60) groups.push(order[1] === "Pernas" ? "Abdômen" : blocks[order[1]][0]);
  const used = new Set(), items = []; let gi = 0, guard = 0;
  while(items.length < n && guard++ < 40){
    const g = groups[gi++ % groups.length], pool = (DEF[g] || []).concat(Object.keys(H).filter(id => EX(id).g === g).sort((a,b) => H[b].length - H[a].length));
    const id = pool.map(subLying).find(x => !used.has(x) && (LIB[x] || S.custom[x]) && !S.off.includes(EX(x).k)); if(!id) continue;
    used.add(id); const e = EX(id), comp = e.m === "c"; items.push({ex:id, n:3, reps:comp ? "6-10" : "10-15", rest:comp ? 150 : 75});
  }
  return {name:"Gerado: "+order[0], items, score:Math.round(score(order[0]))};
}
function genCard(){ const g = genWorkout(45); return `<div class="card gen"><div class="row" style="flex-wrap:nowrap">${ico("wand")}<div class="grow"><b>Treino gerado pela recuperação</b><div class="sub">Hoje o mais descansado é ${esc(g.name.replace("Gerado: ",""))} (${g.score}% recuperado). Escolha a duração.</div></div></div><div class="row" style="margin-top:10px">${[30,45,60].map(m => `<button class="btn sm grow ${m===45?"w":""}" data-a="genGo" data-v="${m}">${m} min</button>`).join("")}</div></div>`; }

/* ---------- toast com ação ---------- */
function toastA(msg, label, act, v){ const t = $("toast"); t.innerHTML = `<span>${esc(msg)}</span><button data-a="${act}" data-v="${esc(v||"")}">${esc(label)}</button>`; t.classList.add("on","act"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on","act"), 3600); }

/* ---------- ações v6 ---------- */
Object.assign(ACT, {
  xsub(b){ ui.xsub = b.dataset.v; window.scrollTo(0,0); render(); },
  favTab(b){ ui.favTab = b.dataset.v; render(); },
  xsearchT(){ ui.xsearch = !ui.xsearch; renderPage(); if(ui.xsearch) setTimeout(() => refocus("xq"), 30); },
  xlvl(b){ ui.xf.lvl = ui.xf.lvl === b.dataset.v ? "" : b.dataset.v; ui.lim = 60; renderPage(); renderSheet(); },
  xinfo(b){ openSheet({k:"xinfo", id:b.dataset.v}); },
  xtapS(b){ closeSheet(); ACT.xtap(b); },
  heroPause(){ ui.heroPause = !ui.heroPause; renderPage(); },
  fav(b){ const id = b.dataset.v, on = !S.fav.includes(id); S.fav = on ? S.fav.concat(id) : S.fav.filter(x => x !== id); saveCore(); buzz(10); render(); if(on) toastA("Salvo nos favoritos", "+ Pasta", "folderAdd", id); else toast("Tirado dos favoritos"); },
  favP(b){ const id = b.dataset.v; S.favP = (S.favP||[]); const on = !S.favP.includes(id); S.favP = on ? S.favP.concat(id) : S.favP.filter(x => x !== id); saveCore(); buzz(10); toast(on ? "Programa salvo em Favoritos" : "Programa tirado dos salvos"); render(); },
  folderAdd(b){ openSheet({k:"folders", id:b.dataset.v}); },
  folderNew(){ openSheet({k:"folderNew"}); },
  folderCreate(){ const n = $("fold-n").value.trim().slice(0, 30); if(!n){ toast("Dê um nome à pasta"); return; } const f = {id:"fd"+uid(), n, ids:[]}; S.folders = (S.folders||[]).concat(f); const id = ui.sheet && ui.sheet.id; if(id && ui.sheet.k === "folders"){ f.ids.push(id); if(!S.fav.includes(id)) S.fav.push(id); } saveCore(true); toast("Pasta criada"); if(ui.sheet.k === "folders") renderSheet(); else { closeSheet(); ui.favTab = f.id; render(); } },
  folderToggle(b){ const f = (S.folders||[]).find(x => x.id === b.dataset.v), id = ui.sheet.id; if(!f) return; f.ids = f.ids.includes(id) ? f.ids.filter(x => x !== id) : f.ids.concat(id); if(!S.fav.includes(id)) S.fav.push(id); saveCore(true); renderSheet(); render(); },
  folderMenu(b){ openSheet({k:"folderMenu", id:b.dataset.v}); },
  folderRename(){ const f = (S.folders||[]).find(x => x.id === ui.sheet.id), n = $("fold-r").value.trim(); if(f && n){ f.n = n.slice(0,30); saveCore(true); } closeSheet(); render(); },
  folderDel(){ if(ui.confirm !== "folderDel"){ ui.confirm = "folderDel"; renderSheet(); return; } ui.confirm = null; S.folders = (S.folders||[]).filter(x => x.id !== ui.sheet.id); ui.favTab = "all"; saveCore(true); closeSheet(); render(); },
  xmore(b){ openSheet({k:"xmore", id:b.dataset.v}); },
  howlog(b){ openSheet({k:"howlog", id:b.dataset.v}); },
  async xshare(b){ const e = EX(b.dataset.v), txt = `${e.name}${e.en && e.en !== e.name ? " ("+e.en+")" : ""}. Músculos: ${(e.p||[]).map(m => MUSPT[m]||m).join(", ") || e.g}.`; try{ if(navigator.share){ await navigator.share({title:e.name, text:txt}); return; } }catch(x){ return; } try{ await navigator.clipboard.writeText(txt); toast("Copiado para compartilhar"); }catch(x){ toast("Não consegui compartilhar"); } },
  xdup(b){ const e = EX(b.dataset.v), id = "c"+uid(); S.custom[id] = {id, name:e.name+" (copy)", g:e.g, k:e.k, t:e.t, img:e.img, cue:e.cue}; saveCore(true); closeSheet(); toast("Exercício duplicado"); push("exercise", id); },
  async xtr(b){
    const id = b.dataset.v, d = DET && DET[id]; if(!d) return;
    const sample = await getSample().catch(() => null); if(!sample){ toast("A tradução usa o Claude e só funciona com o app aberto no Claude"); return; }
    b.disabled = true; b.innerHTML = `${ico("globe")} Traduzindo…`;
    try{
      const r = await sample(`Traduza para português do Brasil, em linguagem de academia, o texto deste exercício de musculação. Mantenha o sentido e o número de itens. Responda só com JSON válido no formato {"d":"descrição","steps":["passo"],"tips":["dica"]}.\n\n${JSON.stringify({d:d[0]||"", steps:d[1]||[], tips:d[2]||[]})}`, {modelTier:"default", cache:false});
      const j = parseJSONLoose(r.text); ui.tr[id] = [String(j.d||""), (j.steps||[]).map(String), (j.tips||[]).map(String)]; lsSet("carga.tr", ui.tr); renderPage(); toast("Traduzido");
    }catch(e){ toast(e && e.code === "not_granted" ? "Você não autorizou o Claude" : "Não consegui traduzir agora"); renderPage(); }
  },
  progClone(b){ const p = progById(b.dataset.v); if(!p) return; const c = cloneProg(p); if(b.dataset.dup) c.name = p.name+" (copy)"; saveCore(true); toast("Cópia criada em Meus programas"); ui.stack.pop(); push("program", c.id); push("pedit", c.id); },
  pdone(b){ ui.stack.pop(); render(); toast("Programa salvo"); },
  papply(b){ followProgram(b.dataset.v, true); saveCore(true); toast("Rotinas atualizadas com as mudanças"); render(); },
  pdel(b){ if(ui.confirm !== "pdel"){ ui.confirm = "pdel"; renderPage(); setTimeout(() => { if(ui.confirm === "pdel"){ ui.confirm = null; renderPage(); } }, 3500); return; } ui.confirm = null; const id = b.dataset.v; delete S.myProgs[id]; S.favP = (S.favP||[]).filter(x => x !== id); saveCore(true); syncMyProgs(); ui.stack = ui.stack.filter(t => t.v !== id); toast("Programa apagado"); render(); },
  pdayAdd(){ const p = curP(); p.days.push(["Treino "+(p.days.length+1), "", ""]); saveProg(p); renderPage(); },
  pdayDel(b){ const p = curP(), di = +b.dataset.di; if(p.days.length <= 1){ toast("O programa precisa de pelo menos um treino"); return; } p.days.splice(di, 1); p.sched = (p.sched||[]).map(i => i === di ? -1 : i > di ? i-1 : i); saveProg(p); renderPage(); },
  pitDel(b){ const p = curP(), di = +b.dataset.di, it = pdayItems(p, di); it.splice(+b.dataset.ii, 1); setPdayItems(p, di, it); renderPage(); },
  pitUp(b){ const p = curP(), di = +b.dataset.di, ii = +b.dataset.ii, it = pdayItems(p, di); if(ii > 0){ [it[ii-1], it[ii]] = [it[ii], it[ii-1]]; setPdayItems(p, di, it); renderPage(); } },
  padd(b){ const p = curP(); openPick({mode:"padd", pid:p.id, di:+b.dataset.di}); },
  pswap(b){ const p = curP(), di = +b.dataset.di, ii = +b.dataset.ii; openPick({mode:"pswap", pid:p.id, di, ii, from:pdayItems(p, di)[ii].ex}); },
  warmup(b){ const i = +b.dataset.i, x = S.active.items[i], e = EX(x.ex), sug = suggest(x.ex, x.reps, S.active.unit); const first = x.sets.find(s => s.k !== "w" && num(s.w)); const top_ = num(first && first.w) || sug.w; if(!top_){ toast("Coloque a carga da primeira série antes"); return; } const bar = ["barra","smith","ez"].includes(e.k) ? (S.settings.unit === "kg" ? +S.settings.barKg : +S.settings.barLb) : 0; const ws = [[.4,10],[.6,5],[.8,3]].map(([p,r]) => ({w:String(Math.max(bar, roundTo(top_*p, inc()))), r:String(r), done:false, k:"w"})); x.sets = ws.concat(x.sets.filter(s => s.k !== "w" || s.done)); saveCore(); closeSheet(); renderWork(); toast("3 séries de aquecimento: 40%, 60% e 80%"); },
  genGo(b){ const g = genWorkout(+b.dataset.v); if(!g.items.length){ toast("Não consegui montar um treino"); return; } startWorkout(null, {name:g.name, items:g.items}); },
  tdeeUse(b){ const k = +b.dataset.v, n = S.nutri; if(!n) return; const c = Math.max(0, Math.round((k - n.p*4 - n.f*9)/4)); Object.assign(n, {kcal:k, c, auto:false}); saveCore(true); toast("Meta ajustada para "+fmt0(k)+" kcal"); render(); }
});
function applyPick(ids){
  const p = ui.pick; if(!p) return;
  ids.forEach(id => { const e = EX(id);
    if(p.mode === "addActive" && S.active) S.active.items.push({ex:id, reps:defReps(e), rest:defRest(e), sets:[0,1,2].map(() => newSet())});
    else if(p.mode === "swap" && S.active){ const x = S.active.items[p.i]; if(x){ x.ex = id; x.sets.forEach(st => { if(!st.done){ st.w = ""; st.r = ""; } }); } }
    else if(p.mode === "radd"){ const r = S.routines.find(q => q.id === p.rid); if(r) r.items.push({ex:id, n:3, reps:defReps(e), rest:defRest(e)}); }
    else if(p.mode === "rswap"){ const r = S.routines.find(q => q.id === p.rid); if(r && r.items[p.i]) r.items[p.i].ex = id; }
    else if(p.mode === "padd"){ const pr = progById(p.pid); if(pr){ const it = pdayItems(pr, p.di); it.push({ex:id, n:3, reps:defReps(e), rest:defRest(e)}); setPdayItems(pr, p.di, it); } }
    else if(p.mode === "pswap"){ const pr = progById(p.pid); if(pr){ const it = pdayItems(pr, p.di); if(it[p.ii]) it[p.ii].ex = id; setPdayItems(pr, p.di, it); } }
  });
  saveCore(true);
  toast(ids.length === 1 ? EX(ids[0]).name + (p.mode.includes("swap") ? " no lugar" : " adicionado") : ids.length+" exercises added");
  ui.pick = null; ui.stack.pop(); render();
}
function drawCharts(){
  requestAnimationFrame(() => document.querySelectorAll("svg[data-chart]").forEach(svg => {
    const unit = S.settings.unit, k = svg.dataset.chart, id = svg.dataset.v;
    if(k === "ex") line(svg, sessions(id).map(s => ({x:s.w.start, y:metric(id, s, unit)})).reverse().filter(p => p.y > 0), isBW(id) ? (EX(id).t === "t" ? "s" : "reps") : unit);
    else if(k === "exw") line(svg, sessions(id).map(s => ({x:s.w.start, y:topW(s, unit)})).reverse().filter(p => p.y > 0), unit);
    else if(k === "exv") line(svg, sessions(id).map(s => ({x:s.w.start, y:s.sets.reduce((t,x) => t + conv(x.w||0, s.w.unit, unit)*x.r, 0)})).reverse().filter(p => p.y > 0), unit);
    else if(k === "body") line(svg, S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1).map(b => ({x:new Date(b.d+"T12:00").getTime(), y:conv(b.w, b.u, unit)})), unit);
    else if(k === "wk") wline(svg, weekSeries());
    else if(k === "radar") radar(svg, +svg.dataset.days || 91);
    else if(k === "kcal7") kcalBars(svg);
  }));
}

/* ---------- gestos de app ---------- */
(function gestures(){
  const pg = $("page"); let sx = 0, sy = 0, dx = 0, on = false, lock = null;
  pg.addEventListener("touchstart", e => { const t = e.touches[0]; if(t.clientX > 26 || !ui.stack.length) return; on = true; lock = null; sx = t.clientX; sy = t.clientY; dx = 0; pg.style.transition = "none"; }, {passive:true});
  pg.addEventListener("touchmove", e => { if(!on) return; const t = e.touches[0]; dx = Math.max(0, t.clientX - sx); if(lock === null && (Math.abs(t.clientY - sy) > 10 || dx > 10)) lock = dx > Math.abs(t.clientY - sy) ? "x" : "y"; if(lock === "x"){ pg.style.transform = `translateX(${dx}px)`; pg.style.boxShadow = "-20px 0 40px rgba(0,0,0,.5)"; } }, {passive:true});
  pg.addEventListener("touchend", () => { if(!on) return; on = false; pg.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; if(lock === "x" && dx > 90){ pg.style.transform = "translateX(100%)"; setTimeout(() => { pg.style.transition = ""; pg.style.transform = ""; pg.style.boxShadow = ""; pop(); }, 200); } else { pg.style.transform = ""; setTimeout(() => { pg.style.transition = ""; pg.style.boxShadow = ""; }, 230); } });
  const pan = $("pan"); let py = 0, pdy = 0, pon = false;
  pan.addEventListener("touchstart", e => { if(pan.scrollTop > 0) return; pon = true; py = e.touches[0].clientY; pdy = 0; pan.style.transition = "none"; }, {passive:true});
  pan.addEventListener("touchmove", e => { if(!pon) return; pdy = e.touches[0].clientY - py; if(pdy > 0 && pan.scrollTop <= 0) pan.style.transform = `translateY(${pdy}px)`; }, {passive:true});
  pan.addEventListener("touchend", () => { if(!pon) return; pon = false; pan.style.transition = "transform .22s ease"; if(pdy > 120){ pan.style.transform = "translateY(100%)"; setTimeout(() => { pan.style.transition = ""; pan.style.transform = ""; closeSheet(); }, 200); } else { pan.style.transform = ""; setTimeout(() => { pan.style.transition = ""; }, 230); } });
  const io = new IntersectionObserver(es => es.forEach(en => { if(en.isIntersecting && ui.stack.length && ui.stack[ui.stack.length-1].k === "exlib"){ ui.lim += 60; const xb = $("xbody"); if(xb){ xb.innerHTML = exBody(exFiltered()); const s = $("xsent"); if(s) io.observe(s); } } }), {root:pg, rootMargin:"400px"});
  new MutationObserver(() => { const s = $("xsent"); if(s && !s._o){ s._o = 1; io.observe(s); } }).observe(pg, {childList:true, subtree:true});
  if("serviceWorker" in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register("sw.js").catch(() => {});
})();

/* ===================== v7: recordes, gamificação, notificações ===================== */
Object.assign(IC, {crown:'<path d="M4 8l4 4 4-7 4 7 4-4-2 11H6z"/>', medal:'<circle cx="12" cy="15" r="5.5"/><path d="M8.5 3.5l2 6M15.5 3.5l-2 6M8.5 3.5h7"/>', bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>', star:'<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'});
const RT = [["e1","1RM estimado","#ff9f0a"],["w","Carga máxima","#ffd60a"],["v","Melhor volume numa série","#0a84ff"],["r","Máximo de reps","#ff453a"]];
function rtLabel(t, ex){ return t === "r" && EX(ex).t === "t" ? "Maior tempo" : RT.find(x => x[0] === t)[1]; }
function rtVal(t, v, unit, ex){ return t === "r" ? fmt(v,0)+(EX(ex).t === "t" ? " s" : " reps") : (t === "v" ? fmtK(v) : fmt(v, t === "e1" ? 0 : 1))+" "+unit; }
function bestsBefore(ex, unit, skipId){
  const b = {e1:0, w:0, v:0, r:0};
  sessions(ex).forEach(s => { if(skipId && s.w.id === skipId) return; s.sets.filter(isWork).forEach(x => { const w = conv(x.w||0, s.w.unit, unit), r = +x.r || 0; if(w) b.e1 = Math.max(b.e1, e1rm(w, r)); b.w = Math.max(b.w, w); b.v = Math.max(b.v, w*r); b.r = Math.max(b.r, r); }); });
  return b;
}
function beat(b, w, r, bw){
  const out = [];
  if(w > 0){ const e = e1rm(w, r); if(e > b.e1 + .01) out.push(["e1", e]); if(w > b.w + .001) out.push(["w", w]); if(w*r > b.v + .01) out.push(["v", w*r]); }
  if(r > b.r && (bw || (w > 0 && w >= b.w))) out.push(["r", r]);
  return out;
}
function absorb(b, w, r){ if(w){ b.e1 = Math.max(b.e1, e1rm(w, r)); } b.w = Math.max(b.w, w); b.v = Math.max(b.v, w*r); b.r = Math.max(b.r, r); }
function recordsOf(items, unit, skipId){
  const per = {}, out = [];
  items.forEach(x => { if(!per[x.ex]) per[x.ex] = bestsBefore(x.ex, unit, skipId); const b = per[x.ex], bw = isBW(x.ex);
    x.sets.forEach(s => { if(s.k === "w" || s.wu || (s.done === false)) return; const w = num(s.w) || 0, r = num(s.r) || 0; if(!r) return; const got = beat(b, w, r, bw); got.forEach(([t,v]) => { const prev = out.find(o => o.ex === x.ex && o.t === t); if(prev) prev.v = v; else out.push({ex:x.ex, t, v}); }); absorb(b, w, r); }); });
  return out;
}
function livePR(i, j){
  const a = S.active, x = a.items[i], s = x.sets[j]; if(s.k === "w") return;
  const b = bestsBefore(x.ex, a.unit), bw = isBW(x.ex);
  a.items.forEach((y, yi) => { if(y.ex !== x.ex) return; y.sets.forEach((z, zj) => { if(!z.done || z.k === "w" || (yi === i && zj === j) || yi > i || (yi === i && zj > j)) return; absorb(b, num(z.w)||0, num(z.r)||0); }); });
  const got = beat(b, num(s.w)||0, num(s.r)||0, bw); if(!got.length) return;
  prShow(x.ex, got, a.unit); buzz([20,30,20,30,60]);
}
let prQ = [], prT = null;
function prShow(ex, got, unit){
  prQ = got.map(([t,v], k) => ({ex, t, v, unit, k, n:got.length}));
  const el = $("prb"); el.innerHTML = `<div class="prmedal">${ico("medal")}<b>PR</b></div>`; el.className = "on medal";
  clearTimeout(prT); prT = setTimeout(prNext, 900);
}
function prNext(){
  const el = $("prb"), q = prQ.shift();
  if(!q){ el.className = ""; return; }
  const c = RT.find(r => r[0] === q.t)[2];
  el.className = "on banner"; el.innerHTML = `<div class="prcard" style="--rc:${c}">${thumb(q.ex,"sm")}<div class="grow"><b>${esc(EX(q.ex).name)}</b><span>${esc(rtLabel(q.t, q.ex))} · ${esc(rtVal(q.t, q.v, q.unit, q.ex))}</span><small>${q.k+1} de ${q.n} ${q.n === 1 ? "recorde" : "recordes"}</small></div><i>Novo PR!</i></div>`;
  prT = setTimeout(prNext, 1700);
}

/* ---------- XP e níveis ---------- */
const LEVELS = ["Frango","Novato","Aprendiz","Rato de academia","Focado","Marombeiro","Máquina","Monstro","Titã","Lenda"];
let xpC = {k:"", v:null};
function xpData(){
  const key = HV+"|"+Object.keys(F).length+"|"+Object.keys(W).length;
  if(xpC.k === key) return xpC.v;
  let xp = 0; const all = sortedW().slice().reverse(), g = goals();
  all.forEach(w => { xp += 25 + 2*setCount(w) + 15*(w.recs ? (Array.isArray(w.recs) ? w.recs.length : w.recs) : 0); });
  const by = {}; all.forEach(w => { const k = weekStart(w.start).getTime(); by[k] = (by[k]||0)+1; });
  Object.values(by).forEach(n => { if(n >= (+S.settings.target || 3)) xp += 60; });
  Object.values(F).forEach(d => { const it = d.items||[]; if(it.length >= 3) xp += 8; if(g && tot(it).p >= g.p*.95) xp += 12; if(g && (d.water||0) >= g.water) xp += 5; });
  xp += Math.min(10, S.body.length)*5;
  let lvl = 1, need = 150, acc = 0; while(xp >= acc + need){ acc += need; lvl++; need = Math.round(need*1.35); }
  const v = {xp, lvl, into:xp-acc, need, name:LEVELS[Math.min(LEVELS.length-1, Math.floor((lvl-1)/2))]};
  xpC = {k:key, v}; return v;
}
function levelCard(){
  const x = xpData(), recs = allRecordsCount();
  return `<button class="card lvlcard" data-a="push" data-k="records"><div class="row" style="flex-wrap:nowrap;gap:14px"><div class="lvlb"><span>Nível</span><b>${x.lvl}</b></div><div class="grow"><b style="font-size:1.1rem">${esc(x.name)}</b><div class="sub">${fmt0(x.xp)} XP · faltam ${fmt0(x.need - x.into)} para o nível ${x.lvl+1}</div><i class="mb" style="margin-top:8px"><i style="width:${Math.round(x.into/x.need*100)}%;background:linear-gradient(90deg,#ffd60a,#ff9f0a)"></i></i></div></div><div class="row" style="margin-top:12px;gap:8px">${ico("crown")}<span class="sub grow"><b style="color:var(--ink)">${recs}</b> recordes pessoais</span><span class="sub">Sala de troféus</span>${ico("chev")}</div></button>`;
}
function allRecordsCount(){ return sortedW().reduce((t,w) => t + (Array.isArray(w.recs) ? w.recs.length : (w.recs||0)), 0); }
function weeklySnap(){
  const ws = weekStart().getTime(), lw = ws - 7*864e5, unit = S.settings.unit, all = Object.values(W);
  const cur = all.filter(w => w.start >= ws), prev = all.filter(w => w.start >= lw && w.start < ws);
  const m = L => ({n:L.length, d:L.reduce((t,w) => t + (w.imported ? 0 : (w.end-w.start)/60000), 0), v:L.reduce((t,w) => t + volume(w, unit), 0)});
  const a = m(cur), b = m(prev), d = (x,y) => { if(!y && !x) return ""; const up = x >= y; return `<i class="dl ${up?"up":"dn"}">${up ? "▲" : "▼"}</i>`; };
  return `<div class="card snap"><div class="row" style="justify-content:space-between"><b>Seu resumo da semana</b><span class="sub">vs semana passada</span></div><div class="snapg"><div class="sf"><svg viewBox="0 0 24 24" class="ic" style="width:30px;height:30px;color:${streak()?"var(--acc)":"var(--mut)"}">${IC.flame}</svg><small>${streak()} sem.</small></div><div><b>${a.n}${d(a.n,b.n)}</b><span>treinos</span></div><div><b>${durTxt(a.d*60000)}${d(a.d,b.d)}</b><span>duração</span></div><div><b>${fmtK(a.v)}${d(a.v,b.v)}</b><span>volume ${unit}</span></div></div></div>`;
}
function pageRecords(){
  const unit = S.settings.unit, H = hist(), x = xpData();
  const ids = Object.keys(H).filter(id => H[id].some(s => s.sets.some(isWork)));
  const rows = ids.map(id => { const b = bestsBefore(id, unit), last = H[id][0].w.start; return {id, b, last}; }).sort((a,b) => b.last - a.last);
  const recent = sortedW().flatMap(w => (Array.isArray(w.recs) ? w.recs : []).map(r => Object.assign({at:w.start, unit:w.unit}, r))).slice(0, 12);
  return pbar("Sala de troféus") + `<div class="wrap"><div class="trophy"><div class="lvlb big"><span>Nível</span><b>${x.lvl}</b></div><h2>${esc(x.name)}</h2><p class="sub">${fmt0(x.xp)} XP no total · ${allRecordsCount()} recordes · ${sortedW().length} treinos</p><i class="mb"><i style="width:${Math.round(x.into/x.need*100)}%;background:linear-gradient(90deg,#ffd60a,#ff9f0a)"></i></i><p class="sub" style="font-size:.76rem;margin:8px 0 0">XP vem de treinos, séries, recordes, semanas na meta, dieta registrada, proteína e água batidas.</p></div>
    ${recent.length ? `<div class="sec"><h2>Recordes recentes</h2></div><div class="car">${recent.map(r => { const c = RT.find(t => t[0] === r.t)[2]; return `<button class="reccard" data-a="exopen" data-v="${esc(r.ex)}" style="--rc:${c}"><span class="prmedal sm">${ico("medal")}</span><b>${esc(rtVal(r.t, r.v, r.unit, r.ex))}</b><span>${esc(rtLabel(r.t, r.ex))}</span><small>${esc(EX(r.ex).name)}</small><small>${esc(shortDate(r.at))}</small></button>`; }).join("")}</div>` : ""}
    <div class="sec"><h2>Seus melhores por exercício</h2><span class="sub">${rows.length}</span></div>
    ${rows.length ? rows.map(r => `<button class="card recrow" data-a="exopen" data-v="${esc(r.id)}"><div class="row" style="flex-wrap:nowrap">${thumb(r.id,"sm")}<b class="grow">${esc(EX(r.id).name)}</b><span class="sub">${esc(shortDate(r.last))}</span></div><div class="recg">${RT.filter(t => isBW(r.id) ? t[0] === "r" : true).map(([t,l,c]) => `<div style="--rc:${c}"><span>${esc(rtLabel(t, r.id))}</span><b>${r.b[t] ? esc(rtVal(t, r.b[t], unit, r.id)) : "–"}</b></div>`).join("")}</div></button>`).join("") : `<div class="emptyx tall">${ico("crown")}<p>Seus recordes aparecem aqui depois do primeiro treino.</p></div>`}
    <div class="sec"><h2>Conquistas</h2></div>${badgesHTML()}</div>`;
}
function badgesHTML(){
  const all = Object.values(W), H = hist(); let prs = allRecordsCount();
  const ctx = {n:all.length, st:streak(), v:all.reduce((t,w) => t + volume(w, S.settings.unit), 0), pr:prs, lvl:xpData().lvl, ex:Object.keys(H).length, food:Object.values(F).filter(d => (d.items||[]).length >= 3).length};
  return `<div class="badges">${BADGES.map(([l,f,ic]) => `<div class="badge ${f(ctx)?"on":""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[ic]}</svg>${l}</div>`).join("")}</div>`;
}
BADGES.push(["Nível 5", w => w.lvl >= 5, "star"], ["Nível 10", w => w.lvl >= 10, "star"], ["50 recordes", w => w.pr >= 50, "crown"], ["25 exercícios diferentes", w => w.ex >= 25, "dumb"], ["7 dias de dieta", w => w.food >= 7, "food"], ["30 dias de dieta", w => w.food >= 30, "food"]);

/* ---------- comemoração pós-treino ---------- */
const THINGS = [[1850,"Teslas","um Tesla"],[1000,"carros populares","um carro popular"],[6000,"elefantes africanos","um elefante africano"],[500,"pianos de cauda","um piano de cauda"],[450,"ursos polares","um urso polar"],[12000,"ônibus urbanos","um ônibus urbano"],[700,"vacas leiteiras","uma vaca leiteira"],[150,"geladeiras","uma geladeira"]];
function funCompare(kg){
  const opts = THINGS.map(([w, pl, one]) => ({n:kg/w, pl, one})).filter(o => o.n >= 1 && o.n <= 40).sort((a,b) => Math.abs(a.n-4) - Math.abs(b.n-4));
  const o = opts[0]; if(!o) return kg < 150 ? "Cada quilo conta. Semana que vem tem mais." : "Isso é mais do que muita gente levanta num mês.";
  const n = Math.round(o.n); return n === 1 ? `É como levantar ${o.one}!` : `É como levantar ${n} ${o.pl}!`;
}
function pageCelebrate(){
  const sm = ui.summary || {}, w = sm.w; if(!w) return pbar("Treino salvo");
  const kg = volume(w, "kg"), unit = w.unit, num_ = sortedW().length, recs = Array.isArray(w.recs) ? w.recs : [];
  const slides = [`<div class="cs"><small>Treino número ${num_}</small><h2>Você levantou</h2><b class="huge">${fmt0(volume(w))} ${esc(unit)}</b><p>${esc(funCompare(kg))}</p><div class="cstats"><div><b>${durTxt(w.end-w.start)}</b><span>tempo</span></div><div><b>${setCount(w)}</b><span>séries</span></div><div><b>${recs.length}</b><span>recordes</span></div></div></div>`]
    .concat(recs.map(r => { const c = RT.find(t => t[0] === r.t)[2]; return `<div class="cs rec" style="--rc:${c}"><span class="prmedal">${ico("medal")}<b>PR</b></span><h2>${esc(rtLabel(r.t, r.ex))}</h2><b class="huge">${esc(rtVal(r.t, r.v, unit, r.ex))}</b><div class="csimg">${exImg(r.ex, "im")}</div><p>${esc(EX(r.ex).name)}</p></div>`; }))
    .concat([`<div class="cs"><h2>Músculos de hoje</h2><div style="max-width:300px;margin:8px auto 0">${bodySVG(musclesOf([w]), {scale:6})}</div><p class="sub">+${25 + 2*setCount(w) + 15*recs.length} XP · nível ${xpData().lvl}</p></div>`]);
  return `<div class="pbar"><div class="in"><button class="circ" data-a="celDone" aria-label="Fechar">${ico("x")}</button><span class="ttl" style="color:var(--acc)">${recs.length ? "Que treino!" : "Continue assim!"}</span><button class="circ" data-a="shareW" data-v="${esc(w.id)}" aria-label="Compartilhar">${ico("share")}</button></div></div>
    <div class="wrap" style="padding-top:6px"><div class="cslides" id="csl">${slides.join("")}</div><div class="cdots">${slides.map((_,i) => `<i class="${i?"":"on"}"></i>`).join("")}</div>
    <div class="card" style="margin-top:14px"><b>Quão difícil foi?</b><div class="rpe">${[1,2,3,4,5,6,7,8,9,10].map(n => `<button class="${w.rpe===n?"on":""}" data-a="rpe" data-v="${n}">${n}</button>`).join("")}</div><div class="row sub" style="justify-content:space-between;font-size:.72rem"><span>Fácil</span><span>No limite</span></div>
    <textarea class="inp" data-in="wnote" placeholder="Como foi? Algo para lembrar no próximo treino" style="margin-top:12px;min-height:70px">${esc(w.note||"")}</textarea></div>
    ${sm.changed && sm.rid ? `<div class="card"><p style="margin:0 0 10px">Você mudou exercícios ou séries em relação à rotina. Quer salvar assim para a próxima vez?</p><button class="btn w" data-a="updR">Atualizar rotina</button></div>` : ""}
    <button class="btn w full" data-a="celDone" style="min-height:52px;margin-top:6px">Concluir</button></div>`;
}

/* ---------- notificações ---------- */
const NOTIF = [["treino","Treino do dia","Lembra do treino planejado e cutuca se ficar para trás"],["sequencia","Sequência em risco","Avisa quando a meta da semana está escapando"],["recordes","Recordes e níveis","Comemora PRs, níveis e conquistas"],["dieta","Dieta e proteína","Lembra de registrar refeições e da proteína do dia"],["agua","Água","Lembretes para beber água"],["pesagem","Pesagem","Lembra de se pesar de manhã, algumas vezes por semana"],["resumo","Resumo semanal","Um balanço divertido no domingo"]];
function notifCfg(){ if(!S.notif || typeof S.notif !== "object") S.notif = {on:false, tone:"divertido", slots:{manha:true, tarde:true, noite:true}, cats:Object.fromEntries(NOTIF.map(n => [n[0], true]))}; S.notif.tz = Intl.DateTimeFormat().resolvedOptions().timeZone; return S.notif; }
function sw(on, act, v, label){ return `<button class="swt ${on?"on":""}" data-a="${act}" data-v="${esc(v||"")}" role="switch" aria-checked="${on}" aria-label="${esc(label||"")}"><i></i></button>`; }
function pageNotif(){
  const n = notifCfg();
  return pbar("Notificações") + `<div class="wrap"><div class="card ncard"><div class="row" style="flex-wrap:nowrap;gap:12px"><span class="hicon">${ico("bell")}</span><div class="grow"><b>Notificações no celular</b><div class="sub">${n.on ? "Ligadas" : "Desligadas"}</div></div>${sw(n.on, "nOn", "", "Notificações")}</div><p class="sub" style="margin:12px 0 0;font-size:.82rem">Chegam pelo app do Claude no iPhone, com as notificações dele ligadas. Um lembrete agendado lê estas escolhas e os seus dados antes de mandar cada aviso.</p></div>
    <div class="sec"><h2>Estilo</h2></div><div class="seg" style="background:var(--s1)">${[["divertido","Divertido"],["motivador","Motivador"],["direto","Direto"]].map(([k,l]) => `<button class="${n.tone===k?"on":""}" data-a="nTone" data-v="${k}">${l}</button>`).join("")}</div>
    <p class="sub" style="font-size:.82rem;margin:8px 0 0">${n.tone === "divertido" ? "Exemplo: “Sua barra fixa mandou mensagem perguntando se acabou. Responde ela hoje às 18h? 💪”" : n.tone === "motivador" ? "Exemplo: “Hoje é dia de Pull. Duas semanas seguidas na meta, não para agora.”" : "Exemplo: “Pull hoje. 8 exercícios, cerca de 60 min.”"}</p>
    <div class="sec"><h2>Horários</h2></div><div class="card">${[["manha","Manhã"],["tarde","Tarde"],["noite","Noite"]].map(([k,l]) => `<div class="nrow"><span class="grow">${l}</span>${sw(n.slots[k], "nSlot", k, l)}</div>`).join("")}</div>
    <div class="sec"><h2>Sobre o quê</h2></div><div class="card">${NOTIF.map(([k,l,d]) => `<div class="nrow"><div class="grow"><b>${l}</b><div class="sub">${d}</div></div>${sw(n.cats[k], "nCat", k, l)}</div>`).join("")}</div>
    <p class="sub" style="font-size:.78rem;margin-top:14px">Nada é mandado com as notificações desligadas. Mudanças aqui valem no próximo horário.</p></div>`;
}
Object.assign(ACT, {
  nOn(){ const n = notifCfg(); n.on = !n.on; saveCore(true); buzz(10); renderPage(); toast(n.on ? "Notificações ligadas" : "Notificações desligadas"); },
  nTone(b){ notifCfg().tone = b.dataset.v; saveCore(true); renderPage(); },
  nSlot(b){ const n = notifCfg(); n.slots[b.dataset.v] = !n.slots[b.dataset.v]; saveCore(true); renderPage(); },
  nCat(b){ const n = notifCfg(); n.cats[b.dataset.v] = !n.cats[b.dataset.v]; saveCore(true); renderPage(); },
  rpe(b){ const w = W[ui.summary.w.id]; if(!w) return; w.rpe = +b.dataset.v; ui.summary.w = w; saveW(w); renderPage(); },
  celDone(){ ui.stack = ui.stack.filter(t => t.k !== "celebrate"); render(); }
});

/* ===================== perfil ===================== */
function prof(){ if(!S.profile || typeof S.profile !== "object") S.profile = {sex:"", birth:"", age:null, ageAt:null, h:null}; return S.profile; }
function ageNow(){ const p = prof(); if(p.birth){ const b = new Date(p.birth+"T12:00"), n = new Date(); if(isNaN(b)) return null; let a = n.getFullYear()-b.getFullYear(); if(n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a > 0 && a < 120 ? a : null; } if(p.age && p.ageAt) return p.age + Math.floor((Date.now()-p.ageAt)/(365.25*864e5)); return null; }
function bwNow(){ const B = S.body.slice().sort((a,b) => a.d < b.d ? -1 : 1), l = B[B.length-1]; return l ? conv(l.w, l.u, S.settings.unit) : null; }
function heightTxt(){ const h = prof().h; if(!h) return ""; if(S.settings.unit === "lb"){ const inch = Math.round(h/2.54), ft = Math.floor(inch/12); return `${fmt0(h)} cm (${ft}'${inch%12}")`; } return fmt0(h)+" cm"; }
function profTxt(){ const a = ageNow(), w = bwNow(); return [a ? a+" anos" : "", heightTxt(), w ? fmt(w)+" "+S.settings.unit : ""].filter(Boolean).join(" · "); }
function profileComplete(){ return !!(ageNow() && prof().h && bwKg()); }
function goalCalcNow(act, goal){ const a = ageNow(), p = prof(), w = bwKg(); if(!a || !p.h || !w) return null; return calcGoals({sex:p.sex || "m", age:a, h:p.h, w, act:+act || 1.55, goal:goal || "bulk", bt:p.btype || ""}); }
function autoGoals(quiet){ const n = S.nutri; if(!n || !n.auto) return false; const c = goalCalcNow(n.act, n.goal); if(!c || (c.kcal === n.kcal && c.p === n.p && c.water === n.water)) return false; Object.assign(n, {kcal:c.kcal, p:c.p, c:c.c, f:c.f, water:c.water}); saveCore(true); if(!quiet) setTimeout(() => toast("Metas de dieta ajustadas para "+fmt0(c.kcal)+" kcal"), 900); return true; }
function migrateProfile(){
  const o = S.nutri.prof || {}, p = prof();
  if(!p.sex && o.sex) p.sex = o.sex;
  if(!p.age && !p.birth && num(o.age)){ p.age = num(o.age); p.ageAt = Date.now(); }
  if(!p.h && num(o.h)) p.h = num(o.h);
  if(!S.body.length && num(o.w)) S.body.push({d:dkey(), w:num(o.w), u:S.settings.unit});
  if(S.nutri.act == null) S.nutri.act = +o.act || 1.55;
  if(!S.nutri.goal) S.nutri.goal = o.goal || "bulk";
  if(S.nutri.auto == null){ const c = goalCalcNow(S.nutri.act, S.nutri.goal); S.nutri.auto = !!(c && Math.abs(c.kcal - S.nutri.kcal) < 15); }
  delete S.nutri.prof; S.profMig = true; saveCore(true);
}
function profHero(){
  const a = ageNow(), w = bwNow(), p = prof();
  const stat = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  return `<button class="phero" data-a="profSheet"><span class="av big">${initial()}</span><span class="grow"><b style="font-size:1.25rem">${esc(S.name || "Seu perfil")}</b><span class="sub">${profileComplete() ? "Toque para editar" : "Complete idade, altura e peso"}</span></span>${ico("pen")}</button>
    <div class="pstats">${stat(a ? a : "–", "anos")}${stat(p.h ? fmt0(p.h) : "–", "cm")}${stat(w ? fmt(w) : "–", S.settings.unit + (w ? " · "+altU(w, S.settings.unit) : ""))}${stat(sortedW().length, "treinos")}</div>`;
}
function shProfile(){
  const p = prof(), s = ui.sheet, unit = S.settings.unit, w = bwNow();
  return shHead("Seu perfil") + `<label class="field"><span>Nome</span><input id="pf-n" value="${esc(S.name)}" placeholder="Como quer ser chamado" autocomplete="given-name"></label>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px"><label class="field"><span>Sexo</span><select id="pf-s"><option value="m" ${p.sex!=="f"?"selected":""}>Masculino</option><option value="f" ${p.sex==="f"?"selected":""}>Feminino</option></select></label>
    <label class="field"><span>Nascimento</span><input id="pf-b" type="date" value="${esc(p.birth||"")}" max="${dkey()}"></label>
    <label class="field"><span>Altura (cm)</span><input id="pf-h" inputmode="decimal" value="${esc(p.h ? fmt(p.h) : "")}" placeholder="Ex. 180"></label>
    <label class="field"><span>Peso atual (${unit})</span><input id="pf-w" inputmode="decimal" value="${esc(w ? fmt(w) : "")}"></label></div>
    <label class="field"><span>Body type (optional)</span><select id="pf-bt"><option value="" ${!p.btype?"selected":""}>Rather not say</option><option value="ecto" ${p.btype==="ecto"?"selected":""}>Ectomorph · gains weight slowly</option><option value="meso" ${p.btype==="meso"?"selected":""}>Mesomorph · gains muscle easily</option><option value="endo" ${p.btype==="endo"?"selected":""}>Endomorph · gains fat easily</option></select><span style="font-size:.74rem">Adjusts your calorie surplus, protein and how the coach plans for you. Your weight trend still has the last word.</span></label>
    ${!p.birth && ageNow() ? `<p class="sub" style="font-size:.8rem;margin-top:-4px">Hoje está salvo ${ageNow()} anos. Com a data de nascimento a idade se atualiza sozinha.</p>` : ""}
    <p class="sub" style="font-size:.8rem">Esses dados ficam só na sua conta. Eles ajustam as metas de dieta, a hidratação e o que o coach sabe sobre você. Mudar o peso aqui registra uma pesagem de hoje.</p>
    <button class="btn w full" data-a="profSave" data-v="${esc(s.ret||"")}" style="min-height:52px">Salvar perfil</button>`;
}
function shNewMeal(){
  const sug = ["Pré-treino","Pós-treino","Lanche da tarde","Lanche da manhã","Ceia"].concat(S.mealNames || []).filter((x,i,a) => a.indexOf(x) === i).slice(0, 10);
  return shHead("Nova refeição") + `<label class="field"><span>Nome</span><input id="nm-n" placeholder="Ex. Pós-treino" autocomplete="off"></label><div class="row" style="margin-bottom:14px">${sug.map(x => `<button class="chip" data-a="nmPick" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div><button class="btn w full" data-a="nmSave" style="min-height:50px">Criar e adicionar comida</button><p class="sub" style="font-size:.8rem">A refeição vale para este dia. Nomes que você usa ficam como sugestão.</p>`;
}
function shMealMenu(){ const m = ui.sheet.m; return shHead(mealName(m)) + `<label class="field"><span>Renomear</span><input id="mm-n" value="${esc(mealName(m))}"></label><button class="btn w full" data-a="mmRename">Salvar nome</button><button class="btn r full" data-a="mmDel" style="margin-top:8px">${ui.confirm==="mmDel" ? "Toque de novo para apagar" : "Apagar refeição"}</button><p class="sub" style="font-size:.8rem">Ao apagar, os itens dela passam para Outros ao longo do dia.</p>`; }
Object.assign(ACT, {
  profSheet(b){ openSheet({k:"profile", ret:b && b.dataset && b.dataset.v || ""}); },
  profSave(b){
    const p = prof(), unit = S.settings.unit, h = num($("pf-h").value), w = num($("pf-w").value), birth = $("pf-b").value;
    S.name = $("pf-n").value.trim(); p.sex = $("pf-s").value; p.btype = $("pf-bt").value;
    if(birth){ p.birth = birth; p.age = null; p.ageAt = null; }
    if(h){ if(h < 100 || h > 250){ toast("Altura em centímetros, ex. 180"); return; } p.h = h; }
    if(w){ const cur = bwNow(); if(w < 30 || w > 700){ toast("Coloque um peso válido"); return; } if(cur == null || Math.abs(cur - w) > .05){ const d = dkey(); S.body = S.body.filter(x => x.d !== d); S.body.push({d, w, u:unit}); } }
    saveCore(true); autoGoals(); toast("Perfil salvo");
    const ret = b.dataset.v; if(ret) openSheet({k:ret}); else closeSheet(); render();
  },
  newMeal(){ openSheet({k:"newMeal"}); },
  nmPick(b){ $("nm-n").value = b.dataset.v; },
  nmSave(){ const n = $("nm-n").value.trim().slice(0, 40); if(!n){ toast("Dê um nome à refeição"); return; } const k = ui.fday || dkey(), dd = fday(k), m = "x"+uid(); dd.xm = (dd.xm||[]).concat({k:m, n}); saveDay(dd); S.mealNames = [n].concat((S.mealNames||[]).filter(x => x !== n)).slice(0, 8); saveCore(); ui.fmeal = m; openSheet({k:"fadd", m}); render(); },
  mealMenu(b){ openSheet({k:"mealMenu", m:b.dataset.v}); },
  mmRename(){ const n = $("mm-n").value.trim().slice(0, 40), dd = fday(ui.fday || dkey()), x = (dd.xm||[]).find(q => q.k === ui.sheet.m); if(!n || !x) return; x.n = n; saveDay(dd); closeSheet(); render(); },
  mmDel(){ if(ui.confirm !== "mmDel"){ ui.confirm = "mmDel"; renderSheet(); return; } ui.confirm = null; const m = ui.sheet.m, dd = fday(ui.fday || dkey()); dd.items.forEach(i => { if(i.m === m) i.m = "o"; }); dd.xm = (dd.xm||[]).filter(q => q.k !== m); saveDay(dd); closeSheet(); toast("Refeição apagada"); render(); }
});

/* ===================== movimento ===================== */
let lastView = "";
const RM = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function animateIn(root){
  if(!root || RM()) return;
  root.classList.remove("enter"); void root.offsetWidth;
  [...root.children].forEach((c,i) => c.style.setProperty("--i", Math.min(i, 12)));
  root.classList.add("enter"); countUps(root);
  clearTimeout(root._t); root._t = setTimeout(() => root.classList.remove("enter"), 1500);
}
function countUps(root){
  root.querySelectorAll("[data-cu]").forEach(el => { const to = +el.dataset.cu; if(!isFinite(to) || to <= 0) return; const fin = el.textContent, t0 = performance.now(), d = 950;
    const step = now => { const q = Math.min(1, (now-t0)/d), e = 1 - Math.pow(1-q, 3); el.textContent = q < 1 ? fmt(Math.round(to*e), 0) : fin; if(q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
}
function buzz(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
function confetti(){
  if(RM()) return;
  const c = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1); c.className = "confetti"; c.width = innerWidth*dpr; c.height = innerHeight*dpr; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#ff6b1a","#30d158","#0a84ff","#ffd60a","#ff375f","#bf5af2"];
  const P = Array.from({length:150}, () => ({x:c.width/2 + (Math.random()-.5)*c.width*.4, y:c.height*.38, vx:(Math.random()-.5)*15*dpr, vy:(-Math.random()*17-6)*dpr, r:(5+Math.random()*6)*dpr, c:cols[Math.random()*cols.length|0], a:Math.random()*6, va:(Math.random()-.5)*.35}));
  const t0 = performance.now();
  (function f(now){ const t = now - t0; x.clearRect(0, 0, c.width, c.height);
    P.forEach(q => { q.vy += .5*dpr; q.vx *= .99; q.x += q.vx; q.y += q.vy; q.a += q.va; x.save(); x.translate(q.x, q.y); x.rotate(q.a); x.globalAlpha = Math.max(0, 1 - t/2800); x.fillStyle = q.c; x.fillRect(-q.r/2, -q.r/4, q.r, q.r/2); x.restore(); });
    if(t < 2800) requestAnimationFrame(f); else c.remove(); })(t0);
}

/* ===================== v8: idioma, local e unidades duplas ===================== */
const LANG = () => "en";
const PT_ARR = {D:DAYS.slice(), DL:DAYSL.slice(), M:MONTHS.slice()};
const EN_ARR = {D:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], DL:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"], M:["January","February","March","April","May","June","July","August","September","October","November","December"]};
function applyLangArrays(){ const A = LANG() === "en" ? EN_ARR : PT_ARR; DAYS.splice(0, 7, ...A.D); DAYSL.splice(0, 7, ...A.DL); MONTHS.splice(0, 12, ...A.M); document.documentElement.lang = LANG() === "en" ? "en" : "pt-BR"; }
function dayLabel(ms){ const d = new Date(ms); if(LANG() === "en") return d.toLocaleDateString("en-US", {weekday:"long", month:"long", day:"numeric"}); return DAYSL[(d.getDay()+6)%7]+", "+d.getDate()+" de "+MONTHS[d.getMonth()]; }
function shortDate(ms){ const d = new Date(ms); return LANG() === "en" ? (d.getMonth()+1)+"/"+d.getDate() : d.getDate()+"/"+String(d.getMonth()+1).padStart(2,"0"); }
function fmt(n, dec){ if(n == null || !isFinite(n)) return "–"; const p = dec == null ? 1 : dec, m = Math.pow(10,p), r = Math.round(n*m)/m; const s = Number.isInteger(r) ? String(r) : r.toFixed(p); return LANG() === "en" ? s : s.replace(".",","); }

/* ---------- unidades pelo local ---------- */
const US_TZ = /^(America\/(New_York|Detroit|Kentucky|Indiana|Chicago|Menominee|North_Dakota|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak)|Pacific\/Honolulu|US\/)/;
function localInfo(){ const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "", lang = navigator.language || ""; const us = US_TZ.test(tz) || (!tz && /-US$/i.test(lang)) || /Monrovia|Yangon|Rangoon/.test(tz); return {tz, lang, unit:us ? "lb" : "kg", us}; }
function autoUnit(quiet){
  if(S.settings.unitAuto === false) return;
  const L = localInfo(); if(S.notif) S.notif.tz = L.tz;
  if(S.settings.unitAuto == null){ S.settings.unitAuto = true; }
  if(S.settings.unit !== L.unit){ S.settings.unit = L.unit; saveCore(true); if(!quiet) setTimeout(() => toast((LANG() === "en" ? "Units set to " : "Unidade ajustada para ")+L.unit+(LANG() === "en" ? " for your location" : " pelo seu local")), 1200); }
}
function altU(v, unit){ if(v == null || !isFinite(v) || !v) return ""; const o = unit === "kg" ? "lb" : "kg", x = unit === "kg" ? v*2.20462 : v/2.20462; return fmt(x, x >= 100 ? 0 : 1)+" "+o; }
function dual(v, unit, dec){ if(v == null || !isFinite(v)) return "–"; return `<span class="du">${fmt(v, dec)} ${unit}${v ? `<small>${altU(v, unit)}</small>` : ""}</span>`; }
function heightTxt(){ const h = prof().h; if(!h) return ""; const inch = Math.round(h/2.54), ft = Math.floor(inch/12); return S.settings.unit === "lb" ? `${ft}'${inch%12}" (${fmt0(h)} cm)` : `${fmt0(h)} cm (${ft}'${inch%12}")`; }
function rtVal(t, v, unit, ex){ if(t === "r") return fmt(v,0)+(EX(ex).t === "t" ? " s" : " reps"); const main = (t === "v" ? fmtK(v) : fmt(v, t === "e1" ? 0 : 1))+" "+unit, a = unit === "kg" ? v*2.20462 : v/2.20462; return main+" · "+(t === "v" ? fmtK(a) : fmt(a, t === "e1" ? 0 : 1))+" "+(unit === "kg" ? "lb" : "kg"); }

/* ---------- tradução ---------- */
const EN = {"Português":"Português","English":"English","Sim":"Yes","Não":"No","Auto":"Auto","Ajustes":"Settings","Meta por semana":"Weekly target","Evitar supino deitado":"Avoid lying bench press","Som no fim do descanso":"Sound when rest ends","Descanso (s)":"Rest (s)","Incremento":"Increment","Unidade fixa.":"Fixed unit.","Equipamentos da academia":"Gym equipment","Início":"Home","Explorar":"Explore","Treino":"Workout","Dieta":"Diet","Você":"You","Biblioteca":"Library","Programas":"Programs","Exercícios":"Exercises","Favoritos":"Favorites","Começar":"Start","Começar treino vazio":"Start empty workout","Terminar":"Finish","Adicionar série":"Add set","Adicionar exercícios":"Add exercises","SÉRIE":"SET","ANTERIOR":"PREVIOUS","REPS":"REPS","SEG":"SEC","AJUDA":"ASSIST","Descanso":"Rest","Pular":"Skip","Visão geral":"Overview","Medidas":"Measurements","Histórico":"History","Progresso":"Progress","Sobre":"About","Ajustes":"Settings","Salvar":"Save","Cancelar":"Cancel","Fechar":"Close","Concluir":"Done","Pronto":"Done","Editar":"Edit","Apagar":"Delete","Voltar":"Back","Buscar":"Search","Filtro":"Filter","Limpar tudo":"Clear all","Limpar filtros":"Clear filters","Ver todos":"See all","Ver tudo":"See all","Ver mais":"See more","Hoje":"Today","HOJE":"TODAY","Ontem":"Yesterday","Semana":"Week","Esta semana":"This week","Seu plano":"Your plan","Minhas rotinas":"My routines","Nova rotina":"New routine","Seus indicadores":"Your insights","Recuperado":"Recovered","Recuperação muscular":"Muscle recovery","Sequência":"Streak","semanas":"weeks","semana":"week","treinos":"workouts","treino":"workout","séries":"sets","série":"set","exercícios":"exercises","Duração":"Duration","Volume":"Volume","Treinos":"Workouts","Tempo":"Time","Recordes":"Records","Músculos alvo":"Target muscles","Músculos principais":"Primary muscles","Músculos secundários":"Secondary muscles","Como fazer":"How to","Dicas":"Tips","Exercícios alternativos":"Alternative exercises","Sua anotação":"Your note","Foto da máquina":"Machine photo","Foto da academia":"Gym photo","Compartilhar":"Share","Como registrar":"How to log","Traduzir":"Translate","Pasta":"Folder","Grupos musculares":"Muscle groups","Equipamentos":"Equipment","Equipamento":"Equipment","Parte do corpo":"Body part","Nível":"Level","Mostrar":"Show","Já feitos":"Done before","Personalizados":"Custom","Todos os exercícios":"All exercises","Peito":"Chest","Costas":"Back","Ombros":"Shoulders","Bíceps":"Biceps","Tríceps":"Triceps","Abdômen":"Abs","Quadríceps":"Quadriceps","Posterior":"Hamstrings","Glúteos":"Glutes","Panturrilha":"Calves","Antebraço":"Forearms","Trapézio":"Traps","Lombar":"Lower back","Adutores":"Adductors","Cardio":"Cardio","Alongamento":"Stretching","Barra":"Barbell","Peso do corpo":"Body weight","Cabo":"Cable","Halteres":"Dumbbells","Barra EZ":"EZ bar","Máquina":"Machine","Smith":"Smith machine","Elástico":"Band","Barra fixa":"Pull-up bar","Banco":"Bench","Suspensão":"Suspension","Argolas":"Rings","Bola suíça":"Stability ball","Corda naval":"Battle rope","Trenó":"Sled","Pular corda":"Jump rope","Roda abdominal":"Ab wheel","Barra hexagonal":"Trap bar","Anilha":"Plate","Caixa":"Box","Iniciante":"Beginner","Intermediário":"Intermediate","Avançado":"Advanced","Composto":"Compound","Isolado":"Isolation","Unilateral":"Unilateral","Café da manhã":"Breakfast","Almoço":"Lunch","Jantar":"Dinner","Outros ao longo do dia":"Other through the day","Adicionar refeição":"Add meal","Água":"Water","Consumido":"Eaten","Meta":"Goal","Fibra":"Fiber","Proteína":"Protein","Carbo":"Carbs","Gordura":"Fat","Foto do prato":"Plate photo","Descrever":"Describe","Nada registrado":"Nothing logged","Beliscos, bebidas e suplementos":"Snacks, drinks and supplements","kcal restantes":"kcal left","kcal acima":"kcal over","kcal hoje":"kcal today","Últimos 7 dias":"Last 7 days","Metas de dieta":"Diet goals","Seu perfil":"Your profile","Nome":"Name","Sexo":"Sex","Nascimento":"Birth date","Altura (cm)":"Height (cm)","Masculino":"Male","Feminino":"Female","Salvar perfil":"Save profile","anos":"years","Peso corporal":"Body weight","Peso atual":"Current weight","Pesagens":"Weigh-ins","Evolução do peso":"Weight progress","Mudanças de peso":"Weight changes","Outras medidas":"Other measurements","Atividade recente":"Recent activity","Seu resumo da semana":"Your weekly snapshot","vs semana passada":"vs last week","duração":"duration","Treino de hoje":"Today's workout","Feito hoje":"Done today","Ver exercícios":"See exercises","Ver treino":"See workout","Treino livre":"Free workout","Pesar":"Weigh in","Coach IA":"AI coach","Dieta de hoje":"Today's diet","Bom dia":"Good morning","Boa tarde":"Good afternoon","Boa noite":"Good evening","treino feito":"workout done","planejado":"planned","dieta registrada":"diet logged","Unidade":"Units","Idioma":"Language","Notificações":"Notifications","Integrações":"Integrations","Ferramentas":"Tools","Seus dados":"Your data","Treino gerado pela recuperação":"Workout from recovery","Volume semanal":"Weekly volume","Conquistas":"Achievements","Sala de troféus":"Trophy room","Recordes recentes":"Recent records","Seus melhores por exercício":"Your bests by exercise","1RM estimado":"Estimated 1RM","Carga máxima":"Max weight","Melhor volume numa série":"Best set volume","Máximo de reps":"Max reps","Novo PR!":"New PR!","Quão forte você é?":"How strong are you?","Quão difícil foi?":"How hard was it?","Fácil":"Easy","No limite":"All out","Você levantou":"You lifted","Que treino!":"What a workout!","Continue assim!":"Keep it up!","Aprender":"Learn","Populares":"Popular","Recomendados para você":"Recommended for you","Meus programas":"My programs","Programas salvos":"Saved programs","Exercícios favoritos":"Favorite exercises","Tudo":"All","Seguir programa":"Follow program","Personalizar":"Customize","Duplicar":"Duplicate","Editar programa":"Edit program","Seguindo":"Following","Dia de descanso":"Rest day","Descansar":"Rest","Frente":"Front","Iniciante ":"Beginner ","Novato":"Novice","Elite":"Elite","Estilo":"Style","Horários":"Times","Manhã":"Morning","Tarde":"Afternoon","Noite":"Evening","Sobre o quê":"About what","Divertido":"Fun","Motivador":"Motivating","Direto":"Straight","Ligadas":"On","Desligadas":"Off","Frango":"Rookie","Aprendiz":"Apprentice","Rato de academia":"Gym rat","Focado":"Locked in","Marombeiro":"Lifter","Máquina ":"Machine ","Monstro":"Beast","Titã":"Titan","Lenda":"Legend"};
let I18N = lsGet("carga.i18n", {}) || {}, trMiss = new Set(), trTried = new Set(), trBusy = false, trTimer = null, trSaveT = null;
const PTRX = /[ãõçáéíóúâêôàÃÕÇÁÉÍÓÚÂÊÔ]|\b(de|do|da|dos|das|para|com|sem|seu|sua|seus|suas|você|não|mais|por|em|no|na|um|uma|os|as|ao|à|é|e|ou|que|treino|semana|dias|dia|séries|exercício|refeição|meta|peso|músculos?|programa|hoje|ontem|faltam|toque|abrir|adicionar|registre|nenhum|nada)\b/i;
function trKey(s){ const nums = []; const k = s.replace(/\d+(?:[.,]\d+)?/g, m => { nums.push(m); return "{n}"; }); return [k, nums]; }
if(window.EN2) Object.assign(EN, window.EN2, window.EN_PROG || {});
let PT2EN = null;
// A name inside a sentence: an exercise, a muscle group, a meal, or a list of them.
function trName(x){
  if(!PT2EN){ PT2EN = {}; LIBL.forEach(e => { if(e.n && e.e) PT2EN[e.n] = e.e; }); }
  return x.split(", ").map(p => { const d = EN[p] != null ? EN[p] : I18N[p]; return d != null ? d : PT2EN[p] || trLookup(p, true) || p; }).join(", ");
}
function trLookup(s, quiet){
  const [k, nums] = trKey(s); let en = EN[k] != null ? EN[k] : I18N[k];
  if(en == null){
    for(const [rx, f] of (window.EN2RX || [])){ const m = s.match(rx); if(m) return f(m[0], ...m.slice(1).map(g => /^\d+$/.test(g) ? g : trName(g))); }
    if(!quiet && s.includes(" · ")){ const parts = s.split(" · "), out = parts.map(p => { const q = trLookup(p, true); return q != null ? q : PTRX.test(p) ? trLookup(p) : p; }); if(out.every(v => v != null)) return out.join(" · "); return null; }
    if(!quiet && PTRX.test(s) && !trTried.has(k)) trMiss.add(k); return null;
  }
  let i = 0; return en.replace(/\{n\}/g, () => nums[i++] != null ? nums[i-1] : "");
}
function trNode(n){
  const v = n.nodeValue, s = v.trim(); if(!s || s.length > 900 || !/[A-Za-zÀ-ú]/.test(s)) return;
  const out = trLookup(s); if(out != null && out !== s) n.nodeValue = v.replace(s, out);
}
function trTree(root){
  if(LANG() !== "en" || !root) return;
  if(root.nodeType === 3){ const p = root.parentElement; if(p && !p.closest("textarea,script,style,.notr,[data-notr]")) trNode(root); return; }
  if(root.nodeType !== 1 || root.closest && root.closest("textarea,script,style,.notr,[data-notr]")) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement && n.parentElement.closest("textarea,script,style,.notr,[data-notr]") ? 2 : 1});
  let n; while((n = w.nextNode())) trNode(n);
  [root].concat([...root.querySelectorAll("[placeholder],[aria-label],[title]")]).forEach(el => { ["placeholder","aria-label","title"].forEach(a => { const v = el.getAttribute && el.getAttribute(a); if(v){ const o = trLookup(v.trim()); if(o != null) el.setAttribute(a, o); } }); });
  if(trMiss.size){ clearTimeout(trTimer); trTimer = setTimeout(trFetch, 700); }
}
const trObs = new MutationObserver(ms => { if(LANG() !== "en") return; trObs.disconnect(); try{ ms.forEach(m => { if(m.type === "characterData") trTree(m.target); else m.addedNodes.forEach(trTree); }); } finally { trObs.observe(document.body, {childList:true, subtree:true, characterData:true}); } });
function trStart(){ trObs.disconnect(); if(LANG() === "en"){ trTree(document.body); trObs.observe(document.body, {childList:true, subtree:true, characterData:true}); } }
async function trFetch(){
  if(trBusy || LANG() !== "en" || !trMiss.size) return;
  const keys = [...trMiss].slice(0, 70); keys.forEach(k => { trMiss.delete(k); trTried.add(k); });
  let sample = null; try{ sample = await getSample(); }catch(e){}
  if(!sample) return;
  trBusy = true;
  try{
    const r = await sample(`Translate these interface strings of a gym and diet tracking app from Brazilian Portuguese to natural, short US English. Keep every {n} placeholder exactly, in the same order. Keep exercise and food names readable in English. Keep emoji. Reply only with a JSON object that maps each original string to its translation.\n\n${JSON.stringify(keys)}`, {modelTier:"default", cache:false});
    const j = parseJSONLoose(r.text); let got = 0;
    keys.forEach(k => { const v = j[k]; if(typeof v === "string" && (v.match(/\{n\}/g)||[]).length === (k.match(/\{n\}/g)||[]).length){ I18N[k] = v; got++; } });
    if(got){ lsSet("carga.i18n", I18N); clearTimeout(trSaveT); trSaveT = setTimeout(() => { if(R.mode === "db") queue("i18n", () => R.db.doc(base()+"/carga-i18n").set({m:I18N})); }, 1500); trStart(); }
  }catch(e){ if(e && e.code === "not_granted") toast("To translate everything, allow the app to use Claude"); }
  trBusy = false; if(trMiss.size) setTimeout(trFetch, 300);
}
async function trLoadRemote(){ try{ const d = await withTimeout(R.db.doc(base()+"/carga-i18n").get(), 8000); if(d && d.exists){ Object.assign(I18N, (d.data()||{}).m || {}); lsSet("carga.i18n", I18N); if(LANG() === "en") trStart(); } }catch(e){} }
function setLang(l){ S.settings.lang = l; saveCore(true); applyLangArrays(); lastView = ""; render(); trStart(); }
Object.assign(ACT, {
  lang(b){ setLang(b.dataset.v); toast(b.dataset.v === "en" ? "Language: English" : "Idioma: Português"); },
  lookSet(b){ S.settings.look = b.dataset.v; saveCore(true); applyLook(); render(); },
  unitMode(b){ const v = b.dataset.v; if(v === "auto"){ S.settings.unitAuto = true; autoUnit(); } else { S.settings.unitAuto = false; S.settings.unit = v; } saveCore(true); render(); }
});

/* ===================== início ===================== */
(async function boot(){
  try{ loadLocal(); loadFood(); }catch(e){ console.error(e); S = blankState(); W = {}; F = {}; }
  ui.chat = lsGet("carga.chat", []) || []; ui.xview = lsGet("carga.xview", "grid");
  if(!window.claude || typeof window.claude.use !== "function") R.sample = null;
  try{ await loadLib(); }catch(e){ $("app").innerHTML = `<div class="boot"><div><b>E-Fit</b>Não consegui carregar a biblioteca. Recarregue a página.</div></div>`; return; }
  upgrade(false); fixProg(); autoUnit();
  if(S.active) ui.open = true;
  render();
  setTimeout(loadDet, 2500); setTimeout(loadFoods, 1200);
  connect();
})();
function fixProg(){ if(S.prog && !S.prog.start){ const ws = Object.values(W).map(w => w.start); S.prog.start = ws.length ? Math.min(...ws) : Date.now(); } }
window.__cargaTr = s => trLookup(s, true);
})();
