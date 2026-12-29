/* Carga: AI with free keys, for the GitHub Pages version (inside Claude the app uses Claude itself).
   Providers are tried in order; when one hits its free limit, the next one answers.
   Keys stay only on this device (localStorage), never in the account or the repository. */
(function(){
  const K = "carga.ai";
  const get = () => { try{ return JSON.parse(localStorage.getItem(K)) || {}; }catch(e){ return {}; } };
  const put = v => { try{ localStorage.setItem(K, JSON.stringify(v)); }catch(e){} };
  const P = {
    gemini: {name:"Google Gemini", keyUrl:"https://aistudio.google.com/apikey", note:"Grátis, lê fotos. O Google pode usar o que você envia para melhorar os modelos."},
    groq: {name:"Groq", keyUrl:"https://console.groq.com/keys", note:"Grátis e muito rápido. Bom para o coach."},
    openrouter: {name:"OpenRouter", keyUrl:"https://openrouter.ai/keys", note:"Grátis com 50 pedidos por dia. Escolhe sozinho um modelo gratuito."}
  };
  let lastUsed = null, gemModel = null;
  const groqModel = {};
  async function httpErr(r){ let t = ""; try{ t = await r.text(); }catch(e){} const e = new Error("HTTP " + r.status + " " + t.slice(0, 300)); e.status = r.status; e.code = r.status === 429 ? "rate_limited" : (r.status === 401 || r.status === 403) ? "bad_key" : "http"; return e; }
  const toUrl = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });
  const norm = input => typeof input === "string" ? [{role:"user", content:input}] : input.map(m => ({role:m.role === "assistant" ? "assistant" : "user", content:typeof m.content === "string" ? m.content : JSON.stringify(m.content)}));

  async function gemini(key, ms, imgs, signal){
    if(!gemModel){
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=" + encodeURIComponent(key), {signal});
      if(!r.ok) throw await httpErr(r);
      const list = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini/.test(m.name) && !/(image|tts|audio|live|embed|computer|robotics)/.test(m.name));
      const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1]) || 0;
      const score = n => ver(n) + (/flash/.test(n) ? 10 : 0) - (/lite/.test(n) ? 3 : 0) - (/preview|exp/.test(n) ? 1 : 0);
      list.sort((a, b) => score(b.name) - score(a.name));
      gemModel = list.length ? list[0].name : "models/gemini-flash-latest";
    }
    const contents = ms.map(m => ({role:m.role === "assistant" ? "model" : "user", parts:[{text:m.content}]}));
    const last = contents[contents.length - 1];
    imgs.forEach(u => { const [h, b] = u.split(","); last.parts.push({inline_data:{mime_type:(h.match(/data:([^;]+)/) || [])[1] || "image/jpeg", data:b}}); });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${gemModel}:generateContent?key=${encodeURIComponent(key)}`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({contents}), signal});
    if(!r.ok){ if(r.status === 404) gemModel = null; throw await httpErr(r); }
    const j = await r.json(), c = (j.candidates || [])[0];
    return ((c && c.content && c.content.parts) || []).map(p => p.text || "").join("");
  }
  async function groqPick(key, vision, signal){
    const k = vision ? "v" : "t"; if(groqModel[k]) return groqModel[k];
    const r = await fetch("https://api.groq.com/openai/v1/models", {headers:{Authorization:"Bearer " + key}, signal});
    if(!r.ok) throw await httpErr(r);
    const ids = ((await r.json()).data || []).filter(m => m.active !== false).map(m => m.id).filter(i => !/(whisper|guard|tts|orpheus|playai|safeguard|compound)/i.test(i));
    const pick = vision ? ids.find(i => /(llama-4|scout|maverick|vision|qwen3\.6|vl)/i.test(i)) : (ids.find(i => /gpt-oss-120b/i.test(i)) || ids.find(i => /(llama-4|maverick|scout)/i.test(i)) || ids.find(i => /(qwen|llama|kimi)/i.test(i)));
    if(!pick){ const e = new Error("no model"); e.code = "no_model"; throw e; }
    return groqModel[k] = pick;
  }
  async function chat(base, key, model, ms, imgs, signal, extra){
    const m2 = ms.map(m => ({role:m.role, content:m.content}));
    if(imgs.length){ const last = m2[m2.length - 1]; last.content = [{type:"text", text:last.content}].concat(imgs.map(u => ({type:"image_url", image_url:{url:u}}))); }
    const r = await fetch(base + "/chat/completions", {method:"POST", headers:Object.assign({"Content-Type":"application/json", Authorization:"Bearer " + key}, extra || {}), body:JSON.stringify({model, messages:m2}), signal});
    if(!r.ok) throw await httpErr(r);
    const j = await r.json(), c = (j.choices || [])[0];
    return (c && c.message && c.message.content) || "";
  }
  async function sample(input, opts){
    opts = opts || {};
    const s = get(), keys = s.keys || {}, order = (s.order || ["gemini", "groq", "openrouter"]).filter(p => keys[p]);
    if(!order.length){ const e = new Error("no key"); e.code = "no_key"; throw e; }
    const ms = norm(input), imgs = [];
    for(const b of (opts.images || [])) imgs.push(await toUrl(b));
    let last = null;
    for(const p of order){
      try{
        let text;
        if(p === "gemini") text = await gemini(keys.gemini, ms, imgs, opts.signal);
        else if(p === "groq") text = await chat("https://api.groq.com/openai/v1", keys.groq, await groqPick(keys.groq, imgs.length > 0, opts.signal), ms, imgs, opts.signal);
        else text = await chat("https://openrouter.ai/api/v1", keys.openrouter, "openrouter/free", ms, imgs, opts.signal, {"HTTP-Referer":location.origin, "X-Title":"E-Fit"});
        if(!text) throw Object.assign(new Error("empty"), {code:"empty"});
        lastUsed = p;
        if(opts.onText) opts.onText({text, delta:text});
        return {text};
      }catch(e){
        if(e && e.name === "AbortError"){ e.code = "cancelled"; throw e; }
        console.warn("[Carga AI]", p, e); last = e;
      }
    }
    throw last;
  }
  sample.limits = async () => ({images:true, tools:false});
  async function test(p, key){ const s = get(); const keep = s; put({order:[p], keys:{[p]:key}}); try{ const r = await sample("Responda só com a palavra ok."); return r.text; } finally { put(keep); } }
  window.CargaAI = {sample, test, get, put, P, ready:() => Object.values(get().keys || {}).some(Boolean), lastUsed:() => lastUsed};
})();
