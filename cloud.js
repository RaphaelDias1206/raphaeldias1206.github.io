/* Carga: account in the cloud (Supabase) for the GitHub Pages version.
   It offers the same small interface the app uses inside Claude: db.doc(path).get/set/delete and db.collection(path).get. */
(function(){
  const cfg = window.CARGA_CLOUD || {};
  const SB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.112.4/dist/umd/supabase.js";
  const T = "docs";
  let client = null, loading = null;
  const inClaude = () => !!(window.claude && typeof window.claude.use === "function");
  function ready(){ return !!(cfg.url && cfg.key) && !inClaude(); }
  function load(){
    if(window.supabase) return Promise.resolve();
    if(!loading) loading = new Promise((res, rej) => { const s = document.createElement("script"); s.src = SB; s.onload = res; s.onerror = () => { loading = null; rej(new Error("supabase")); }; document.head.appendChild(s); });
    return loading;
  }
  async function cl(){
    await load();
    if(!client) client = window.supabase.createClient(cfg.url, cfg.key, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, storageKey:"carga.auth"}});
    return client;
  }
  const fail = e => { if(e){ const x = new Error(e.message || "cloud"); x.code = e.code === "PGRST301" ? "auth" : "cloud"; throw x; } };
  const snap = (path, row) => ({id:path.split("/").pop(), exists:!!row, data:() => row ? row.data : undefined, metadata:{fromCache:false}});
  const esc = p => p.replace(/[\\%_]/g, m => "\\" + m);
  const db = {
    doc(path){ return {
      async get(){ const c = await cl(); const {data, error} = await c.from(T).select("data").eq("path", path).maybeSingle(); fail(error); return snap(path, data); },
      async set(obj){ const c = await cl(); const {error} = await c.from(T).upsert({path, data:obj, updated_at:new Date().toISOString()}, {onConflict:"user_id,path"}); fail(error); },
      async delete(){ const c = await cl(); const {error} = await c.from(T).delete().eq("path", path); fail(error); }
    }; },
    collection(path){ return { async get(){
      const c = await cl(), docs = [];
      for(let from = 0; ; from += 1000){
        const {data, error} = await c.from(T).select("path,data").like("path", esc(path) + "/%").range(from, from + 999); fail(error);
        data.forEach(r => { const rest = r.path.slice(path.length + 1); if(rest && !rest.includes("/")) docs.push({id:rest, data:() => r.data}); });
        if(data.length < 1000) break;
      }
      return {docs};
    } }; }
  };
  window.CargaCloud = {
    ready, db,
    async session(){ const c = await cl(); const {data} = await c.auth.getSession(); return data.session; },
    async signIn(email, password){ const c = await cl(); const {error} = await c.auth.signInWithPassword({email, password}); if(error) throw error; },
    async signUp(email, password){ const c = await cl(); const {data, error} = await c.auth.signUp({email, password, options:{emailRedirectTo:location.origin + location.pathname}}); if(error) throw error; return data; },
    async reset(email){ const c = await cl(); const {error} = await c.auth.resetPasswordForEmail(email, {redirectTo:location.origin + location.pathname}); if(error) throw error; },
    async signOut(){ const c = await cl(); await c.auth.signOut(); },
    async onChange(fn){ const c = await cl(); c.auth.onAuthStateChange((ev, s) => fn(ev, s)); }
  };
})();
