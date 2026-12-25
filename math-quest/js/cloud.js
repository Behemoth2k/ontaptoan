/* Đăng nhập và đồng bộ qua Supabase (gọi REST trực tiếp, không cần thư viện). */
window.MQCloud = (function () {
  "use strict";
  const SK = "mq_cloud_session", DK = "mq_cloud_dirty", TK = "mq_cloud_synced";
  const cfg = () => window.MQ_CLOUD || {};
  function secretKey(k) {
    if (/^sb_secret_/.test(k)) return true;
    try { return JSON.parse(atob(k.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "service_role"; } catch (e) { return false; }
  }
  const enabled = () => { const c = cfg(); return !!(c.url && c.anonKey) && !secretKey(c.anonKey); };
  const session = () => { try { return JSON.parse(localStorage.getItem(SK)); } catch (e) { return null; } };
  const setSession = s => s ? localStorage.setItem(SK, JSON.stringify(s)) : localStorage.removeItem(SK);
  const pack = j => ({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user && j.user.id, email: j.user && j.user.email });

  async function http(path, opt) {
    opt = opt || {};
    const c = cfg(), headers = Object.assign({ apikey: c.anonKey, "content-type": "application/json" }, opt.headers || {});
    if (opt.token) headers.authorization = "Bearer " + opt.token;
    let res;
    try { res = await fetch(c.url.replace(/\/+$/, "") + path, { method: opt.method || "GET", headers, body: opt.body ? JSON.stringify(opt.body) : undefined }); }
    catch (e) { const x = new Error("Không kết nối được máy chủ. Hãy kiểm tra mạng."); x.offline = true; throw x; }
    const text = await res.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { /* không phải JSON */ }
    if (!res.ok) { const x = new Error(viMessage(res.status, j)); x.status = res.status; throw x; }
    return j;
  }
  function viMessage(status, j) {
    const m = String((j && (j.error_description || j.msg || j.message || j.error)) || "");
    if (/invalid login/i.test(m)) return "Email hoặc mật khẩu không đúng.";
    if (/not confirmed/i.test(m)) return "Email chưa được xác nhận. Hãy bấm liên kết trong thư xác nhận rồi đăng nhập lại.";
    if (/already registered|already exists/i.test(m)) return "Email này đã được đăng ký. Hãy đăng nhập.";
    if (status === 429 || /rate limit/i.test(m)) return "Bạn thao tác quá nhanh, hãy thử lại sau ít phút.";
    return "Máy chủ báo lỗi " + status + (m ? ": " + m : "");
  }

  async function token() {
    let s = session(); if (!s) throw new Error("Bạn chưa đăng nhập.");
    if (s.exp - Date.now() < 60000) {
      const j = await http("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh } });
      s = pack(j); setSession(s);
    }
    return s.access;
  }
  const authed = async (path, opt) => http(path, Object.assign({}, opt, { token: await token() }));

  /* ---------- tài khoản ---------- */
  const redirect = () => location.origin + location.pathname;
  async function signUp(email, password, meta) {
    const j = await http("/auth/v1/signup?redirect_to=" + encodeURIComponent(redirect()), { method: "POST", body: { email, password, data: meta } });
    if (!j.access_token) return null; /* cần xác nhận email */
    const s = pack(j); setSession(s); return { id: s.uid, email: s.email, meta: j.user.user_metadata || meta };
  }
  async function signIn(email, password) {
    const j = await http("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
    const s = pack(j); setSession(s); return { id: s.uid, email: s.email, meta: j.user.user_metadata || {} };
  }
  async function signOut() { try { await authed("/auth/v1/logout", { method: "POST" }); } catch (e) { /* vẫn xóa phiên trên máy */ } setSession(null); }
  const recover = email => http("/auth/v1/recover?redirect_to=" + encodeURIComponent(redirect()), { method: "POST", body: { email } });
  const setPassword = password => authed("/auth/v1/user", { method: "PUT", body: { password } });

  /* Người dùng quay về từ liên kết trong thư (xác nhận đăng ký / đặt lại mật khẩu) */
  async function fromUrl() {
    if (!enabled() || !/(^#|&)access_token=/.test(location.hash)) return null;
    const p = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, "", location.pathname);
    const j = { access_token: p.get("access_token"), refresh_token: p.get("refresh_token"), expires_in: +p.get("expires_in") };
    const user = await http("/auth/v1/user", { token: j.access_token });
    setSession(pack(Object.assign(j, { user })));
    return { id: user.id, email: user.email, meta: user.user_metadata || {}, type: p.get("type") };
  }

  /* ---------- dữ liệu ---------- */
  async function pull(id) { const r = await authed("/rest/v1/profiles?select=data,updated_at&id=eq." + encodeURIComponent(id)); return r && r[0] ? r[0] : null; }
  const upsert = (table, row) => authed("/rest/v1/" + table + "?on_conflict=id", { method: "POST", body: row, headers: { Prefer: "resolution=merge-duplicates,return=representation" } });
  const strip = u => { const d = Object.assign({}, u); delete d.salt; delete d.hash; delete d.bgImage; return d; };

  /* Gộp khi hai máy cùng thay đổi: không làm mất lượt làm bài nào */
  function merge(remote, local) {
    const out = Object.assign({}, remote, local);
    const byId = (a, b) => [...new Map([...(a || []), ...(b || [])].map(x => [x.id, x])).values()];
    out.attempts = byId(remote.attempts, local.attempts).sort((a, b) => a.ts - b.ts);
    out.xpLog = {}; out.attempts.forEach(a => { out.xpLog[a.day] = (out.xpLog[a.day] || 0) + a.xp; });
    out.progress = Object.assign({}, remote.progress);
    Object.entries(local.progress || {}).forEach(([k, p]) => { const r = out.progress[k]; out.progress[k] = r ? Object.assign({}, r, p, { best: Math.max(r.best, p.best), attempts: Math.max(r.attempts, p.attempts), passed: r.passed || p.passed }) : p; });
    out.badges = Object.assign({}, remote.badges, local.badges);
    out.docs = byId(remote.docs, local.docs).slice(0, 12);
    out.goalHit = !!(remote.goalHit || local.goalHit);
    return out;
  }

  let hooks = null, timer = null, version = 0, running = null;
  const init = h => { hooks = h; };
  const dirty = () => localStorage.getItem(DK);
  function touch(id) {
    const s = session(); if (!enabled() || !s || s.uid !== id) return;
    version++; localStorage.setItem(DK, id); clearTimeout(timer); timer = setTimeout(() => flush().catch(() => {}), 1500);
  }
  /* Đồng bộ hai chiều. Trả về true nếu dữ liệu trên máy vừa được thay đổi từ đám mây. */
  function flush() {
    if (running) return running;
    running = (async () => {
      const s = session(); if (!enabled() || !s) return false;
      const id = s.uid, v = version, local = hooks.read(id), remote = await pull(id), seen = localStorage.getItem(TK + id);
      const changed = !!remote && remote.updated_at !== seen, isDirty = dirty() === id || !remote;
      if (!local || (!isDirty && changed)) {
        if (!remote) return false;
        hooks.write(Object.assign({}, remote.data, { id, cloud: true, bgImage: local && local.bgImage }));
        localStorage.setItem(TK + id, remote.updated_at); return true;
      }
      if (!isDirty) return false;
      let user = local;
      if (changed) { user = Object.assign(merge(remote.data, strip(local)), { id, cloud: true, bgImage: local.bgImage }); hooks.write(user); }
      const saved = await upsert("profiles", { id, data: strip(user) });
      localStorage.setItem(TK + id, saved[0].updated_at);
      await upsert("scores", Object.assign({ id }, hooks.score(user)));
      if (version === v) localStorage.removeItem(DK); else touch(id);
      return changed;
    })().finally(() => { running = null; });
    return running;
  }
  const forget = id => { localStorage.removeItem(TK + id); if (dirty() === id) localStorage.removeItem(DK); clearTimeout(timer); };
  const board = () => authed("/rest/v1/scores?select=id,name,avatar,grade,total_xp,week_xp,week_start&order=total_xp.desc&limit=200");
  async function deleteAccount() { await authed("/rest/v1/rpc/delete_me", { method: "POST", body: {} }); setSession(null); }

  return { enabled, session, signUp, signIn, signOut, recover, setPassword, fromUrl, init, touch, flush, forget, board, deleteAccount, dirty };
})();
