// ==UserScript==
// @name         촬영마무리 점수
// @namespace    shoot-finish
// @version      1.3.0
// @description  SM메이트 일스케줄에서 촬영마무리 점수 누락자와 월별 점수표 보기 (읽기 전용)
// @match        *://smmate.com/schedule2n.htm*
// @match        *://*.smmate.com/schedule2n.htm*
// @noframes
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/porch3072-wq/shoot-finish/main/shoot-finish.user.js
// @downloadURL  https://raw.githubusercontent.com/porch3072-wq/shoot-finish/main/shoot-finish.user.js
// ==/UserScript==

// 오른쪽 📷 버튼 → 기간 선택 → 찾기. 읽기만 하고 스케줄은 바꾸지 않아요.
// OUT이 있으면 SM메이트 밖의 별도 창에서 도는 것. 별도 창은 이 함수를 통째로 넘겨받아 혼자 돌아서, SM메이트에서 날짜를 옮겨도 유지됨
const shootFinish = OUT => {
  const FROM_T = 9 * 60, TO_T = 17 * 60 + 50, PAR = 6, ID = "mm-panel", BID = "mm-wrap", VER = "1.3.0", W = "일월화수목금토";
  document.getElementById(ID)?.remove(); document.getElementById(BID)?.remove();
  const p2 = n => String(n).padStart(2, "0");
  const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const label = d => `${d.getMonth() + 1}/${d.getDate()}(${W[d.getDay()]})`;
  const BASE = OUT ? OUT.base : location.origin;
  const urlOf = d => `${BASE}/schedule2n.htm?year=${d.getFullYear()}&month=${d.getMonth() + 1}&day=${d.getDate()}`;

  // 기본 기간: 어제가 속한 달의 1일 ~ 어제
  const setDates = () => {
    const yd = new Date(); yd.setHours(0, 0, 0, 0); yd.setDate(yd.getDate() - 1);
    A.value = iso(new Date(yd.getFullYear(), yd.getMonth(), 1)); B.value = iso(yd); endEdited = false;
  };
  // 시작일을 바꾸면 종료일도 그 달 말일로(이번 달이면 아직 점수가 없는 날을 빼고 어제까지). 종료일을 직접 고친 뒤에는 그대로 둠
  let endEdited = false;
  const syncEnd = () => {
    if (endEdited || !A.value || A.value < "2000") return;
    const [y, m] = A.value.split("-").map(Number), yd = new Date(); yd.setHours(0, 0, 0, 0); yd.setDate(yd.getDate() - 1);
    const last = iso(new Date(y, m, 0)), yes = iso(yd);
    B.value = last > yes && A.value <= yes ? yes : last;
  };
  const box = document.createElement("div");
  box.id = ID; box.style.display = "none";
  box.innerHTML = `<style>
#${ID}{position:fixed;top:70px;right:20px;width:380px;max-height:80vh;display:flex;flex-direction:column;z-index:2147483647;background:#fff;color:#222;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:13px/1.5 'Malgun Gothic',sans-serif;text-align:left}
#${ID}.wide{width:calc(100vw - 40px);max-width:1500px}
#${ID} *{box-sizing:border-box;font-family:inherit}
#${ID} .h{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:15px;font-weight:700;cursor:move;user-select:none;touch-action:none}
#${ID} .m{display:flex;flex:1 1 auto;min-height:0}
#${ID} .p{flex:0 0 378px;display:flex;flex-direction:column;min-height:0}
#${ID} .t{display:none;flex:1 1 0;min-width:0;overflow:auto;padding:10px 14px 14px;border-right:1px solid #e2e8f0}
#${ID}.wide .t{display:block}
#${ID} .c{padding:10px 14px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#${ID} input{font-size:12px;padding:4px;border:1px solid #cbd5e1;border-radius:6px;width:122px}
#${ID} button{font-size:12px;padding:5px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#222;cursor:pointer}
#${ID} button.on{background:#2563eb;border-color:#2563eb;color:#fff}
#${ID} .s{padding:0 14px 8px;color:#475569}
#${ID} .l{overflow:auto;padding:0 14px 12px}
#${ID} .r{display:flex;gap:10px;padding:6px 0;border-top:1px solid #f1f5f9}
#${ID} .r>:first-child{flex:0 0 78px;font-weight:700;color:#2563eb;text-decoration:none;font-size:13px}
#${ID} .n{display:inline-block;margin:0 8px 2px 0}
#${ID} .n.f{color:#94a3b8}
#${ID} .w{color:#b45309;font-size:12px;padding-top:6px;border-top:1px solid #f1f5f9}
#${ID} .g{display:flex;gap:6px;flex-wrap:wrap}
#${ID} .q{display:flex;justify-content:space-between;align-items:center;margin:12px 0 6px;font-size:14px;font-weight:700}
#${ID} .o{overflow-x:auto;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px}
#${ID} table{border-collapse:separate;border-spacing:0;width:auto;margin:0;color:#222;font-size:12px;line-height:1.4}
#${ID} th,#${ID} td{padding:3px 6px;height:auto;width:auto;min-width:34px;border:0;border-bottom:1px solid #e2e8f0;border-right:1px solid #f1f5f9;background:#fff;color:#222;font-size:12px;font-weight:400;text-align:right;white-space:nowrap}
#${ID} thead th{background:#f1f5f9;text-align:center}
#${ID} tr>:first-child{position:sticky;left:0;z-index:1;text-align:left;font-weight:700}
#${ID} tr>:last-child{position:sticky;right:0;z-index:1;background:#eff6ff;color:#1d4ed8;font-weight:700;border-left:1px solid #cbd5e1}
#${ID} tr.u>*{background:#eff6ff;font-weight:700}
#${ID} td.x{color:#94a3b8;max-width:52px;overflow:hidden;text-overflow:ellipsis}
#${ID} .b{display:flex;gap:6px}
#${ID}.pop{top:0;right:0;left:0;bottom:0;width:auto;max-width:none;max-height:none;border:0;border-radius:0;box-shadow:none}
#${ID}.pop .h{cursor:default}
#${ID}.pop:not(.wide) .p{flex:1 1 auto;min-width:0}
@media (max-width:800px){#${ID}.pop.wide .m{flex-direction:column;overflow:auto}#${ID}.pop.wide .p,#${ID}.pop.wide .t{flex:0 0 auto;width:100%}#${ID}.pop.wide .t{order:2;border-right:0;border-top:1px solid #e2e8f0}}
#${ID}.drop{outline:3px dashed #2563eb}
#${ID} td.e{background:#fee2e2}
#${ID} td.k{background:#fef3c7}
#${ID} tbody tr:hover>*{background:#fde68a;border-bottom-color:#d97706;box-shadow:inset 0 1px 0 #d97706;color:#111}
#${ID} tbody tr:hover>td.e{background:#fca5a5}
#${ID} .v{font-size:11px;font-weight:400;color:#64748b;margin-left:6px}
#${ID} .up{display:none;padding:4px 14px;font-size:11px;color:#64748b;border-bottom:1px solid #e2e8f0}
#${ID} button.up.need{width:100%;border:0;border-radius:0;padding:7px 14px;font-size:12px;font-weight:700;text-align:center;background:#ff8a3d;color:#fff}
</style>
<div class="h"><span>촬영마무리 점수 누락자<span class="v">v${VER}</span></span><span class="b"><button data-a="out" title="${OUT ? "SM메이트 화면 안으로 되돌리기" : "SM메이트 창 밖으로 꺼내기 (별도 창)"}">${OUT ? "⇲ 안으로" : "⧉ 밖으로"}</button><button data-a="x">닫기</button></span></div>
<div class="up" data-u="ok"></div><button class="up need" data-u="need" data-a="up"></button>
<div class="m"><div class="t"></div><div class="p">
<div class="c"><input type="date" data-i="a"><span>~</span><input type="date" data-i="b"><button class="on" data-a="go">찾기</button></div>
<div class="c" data-v style="display:none;padding-top:0"><button data-a="tbl">◀ 점수표</button><button data-a="day">날짜별</button><button data-a="who">사람별</button><button data-a="copy">복사</button></div>
<div class="s"></div><div class="l"></div>
</div></div>`;
  // 📷 실행 버튼 + 자물쇠(잠금: 위치 고정 / 풀림: 끌어서 이동)
  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const POS = "mmBtnPos", wrap = document.createElement("div"), btn = document.createElement("button"), lock = document.createElement("button");
  let unlocked = false;
  wrap.id = BID;
  wrap.style.cssText = "position:fixed;right:20px;bottom:30%;z-index:99999;width:38px;height:38px";
  btn.type = lock.type = "button";
  btn.textContent = "📷"; btn.title = "촬영마무리 점수"; btn.setAttribute("aria-label", "촬영마무리 점수");
  const place = () => {
    const p = store.get(POS);
    if (!p || !Number.isFinite(p.right) || !Number.isFinite(p.bottom)) return;
    wrap.style.right = Math.max(0, Math.min(window.innerWidth - 38, p.right)) + "px";
    wrap.style.bottom = Math.max(0, Math.min(window.innerHeight - 38, p.bottom)) + "px";
  };
  const lockUi = () => {
    lock.textContent = unlocked ? "🔓" : "🔒";
    lock.title = unlocked ? "누르면 지금 위치에 고정" : "자물쇠를 풀면 버튼을 끌어서 옮길 수 있어요";
    lock.setAttribute("aria-label", unlocked ? "버튼 위치 고정" : "버튼 위치 잠금 풀기");
    lock.style.cssText = `position:absolute;top:-6px;left:-8px;box-sizing:border-box;width:18px;height:18px;margin:0;padding:0;display:flex;align-items:center;justify-content:center;font-size:10px;line-height:1;border:1px solid #d6c8f0;border-radius:50%;background:${unlocked ? "#fff3c4" : "#fff"};cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.15)`;
    btn.style.cssText = `box-sizing:border-box;width:38px;height:38px;margin:0;padding:0;display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1;border:1.5px solid #d6c8f0;border-radius:50%;background:linear-gradient(145deg,#f6f1ff,#e6dcfa);color:#6d5a8a;cursor:${unlocked ? "grab" : "pointer"};outline:${unlocked ? "2px dashed #b9a3e3" : "none"};box-shadow:0 2px 6px rgba(120,100,160,.2);user-select:none;touch-action:none`;
  };
  lock.addEventListener("click", () => {
    if (unlocked) { const q = wrap.getBoundingClientRect(); store.set(POS, { right: Math.round(window.innerWidth - q.right), bottom: Math.round(window.innerHeight - q.bottom) }); }
    unlocked = !unlocked; lockUi();
  });
  let dragged = false;
  btn.addEventListener("pointerdown", e => {
    dragged = false;
    if (!unlocked || e.button) return;
    const q = wrap.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
    try { btn.setPointerCapture(e.pointerId); } catch (x) {}
    const mv = v => {
      if (!dragged && Math.hypot(v.clientX - sx, v.clientY - sy) < 5) return;
      dragged = true;
      const l = Math.max(0, Math.min(window.innerWidth - q.width, q.left + v.clientX - sx)), t = Math.max(0, Math.min(window.innerHeight - q.height, q.top + v.clientY - sy));
      wrap.style.right = window.innerWidth - l - q.width + "px"; wrap.style.bottom = window.innerHeight - t - q.height + "px";
    };
    const end = () => { btn.removeEventListener("pointermove", mv); btn.removeEventListener("pointerup", end); btn.removeEventListener("pointercancel", end); };
    btn.addEventListener("pointermove", mv); btn.addEventListener("pointerup", end); btn.addEventListener("pointercancel", end);
  });
  window.addEventListener("resize", () => { if (!unlocked) place(); });
  wrap.append(btn, lock); lockUi(); place();
  document.body.append(box); if (!OUT) document.body.append(wrap);

  // 창 제목 줄을 끌어서 이동. 위치는 저장하고, 화면 밖으로 나가지 않게 맞춤
  const WIN = "mmWinPos", sp = store.get(WIN);
  let win = sp && Number.isFinite(sp.right) && Number.isFinite(sp.top) ? sp : { right: 20, top: 70 };
  const placeWin = () => {
    if (OUT) return;
    const t = Math.max(0, Math.min(window.innerHeight - 200, win.top));
    box.style.top = t + "px"; box.style.maxHeight = `min(80vh, ${window.innerHeight - t - 10}px)`;
    box.style.right = Math.max(0, Math.min(document.documentElement.clientWidth - box.offsetWidth, win.right)) + "px";
  };
  const head = box.querySelector(".h");
  head.addEventListener("pointerdown", e => {
    if (OUT || e.button || e.target.closest("button")) return;
    const sx = e.clientX, sy = e.clientY, r0 = parseFloat(getComputedStyle(box).right), t0 = parseFloat(getComputedStyle(box).top);
    let moved = false;
    const outside = v => v.clientX < -30 || v.clientY < -30 || v.clientX > window.innerWidth + 30 || v.clientY > window.innerHeight + 30;
    const gx = sx - box.getBoundingClientRect().left, gy = sy - box.getBoundingClientRect().top, before = win;
    try { head.setPointerCapture(e.pointerId); } catch (x) {}
    const mv = v => {
      if (!moved && Math.hypot(v.clientX - sx, v.clientY - sy) < 4) return;
      moved = true; win = { right: r0 - (v.clientX - sx), top: t0 + v.clientY - sy }; placeWin(); box.classList.toggle("drop", outside(v));
    };
    const end = v => {
      box.classList.remove("drop");
      head.removeEventListener("pointermove", mv); head.removeEventListener("pointerup", end); head.removeEventListener("pointercancel", end);
      if (moved && v.type === "pointerup" && outside(v)) { win = before; placeWin(); popOut(v.screenX - gx, v.screenY - gy); } // 화면 밖에서 놓으면 별도 창으로
      else if (moved) { win = { right: parseFloat(box.style.right), top: parseFloat(box.style.top) }; store.set(WIN, win); }
    };
    head.addEventListener("pointermove", mv); head.addEventListener("pointerup", end); head.addEventListener("pointercancel", end);
  });
  window.addEventListener("resize", () => { if (box.style.display !== "none") placeWin(); });
  const $ = q => box.querySelector(q), A = $('[data-i="a"]'), B = $('[data-i="b"]'), S = $(".s"), L = $(".l"), T = $(".t");
  let res = [], view = "day", run = 0, open = false, mon = "", busy = false;
  const HINT = "기간을 고르고 찾기를 눌러 주세요.";
  // 버튼을 누르면 기간 선택 창만 띄움(조회는 '찾기'를 눌러야 시작). 닫으면 버튼이 다시 나오고 마지막 결과는 남아 있음
  const show = () => { if (!res.length) { setDates(); S.textContent = HINT; } box.style.display = ""; wrap.style.display = "none"; placeWin(); checkUpdate(); };
  const hide = () => {
    if (OUT) { window.close(); return; }
    if (busy) { run++; busy = false; res = []; box.classList.remove("wide"); }
    box.style.display = "none"; wrap.style.display = "";
  };
  let ext = null;
  btn.addEventListener("click", () => {
    if (dragged) dragged = false;
    else if (ext && !ext.closed) ext.focus();
    else show();
  });

  // 별도 창 ↔ SM메이트 화면: 날짜·결과·보기 상태를 그대로 넘김
  const pack = () => ({ a: A.value, b: B.value, endEdited, view, open, mon, busy, res: busy ? [] : res.map(o => ({ ...o, d: +o.d })) });
  const unpack = q => {
    A.value = q.a; B.value = q.b; endEdited = q.endEdited; view = q.view; open = q.open; mon = q.mon;
    res = q.res.map(o => ({ ...o, d: new Date(o.d) }));
    if (q.busy) go();
    else if (res.length) { draw(); drawT(); }
    else S.textContent = HINT;
  };
  const wide = () => Math.min(1300, screen.availWidth);
  const popOut = (x, y) => {
    const w = open ? wide() : 400, h = Math.min(720, screen.availHeight - 80), at = box.getBoundingClientRect();
    const left = Math.round(x ?? window.screenX + at.left), top = Math.round(y ?? window.screenY + window.outerHeight - window.innerHeight + at.top);
    let out = null;
    try { out = window.open("", "mmShootFinish", `popup=yes,width=${w},height=${h},left=${left},top=${top}`); } catch (e) {}
    if (!out) { S.textContent = "팝업이 차단됐어요. 주소창 오른쪽에서 팝업을 허용해 주세요."; return; }
    const doc = out.document, code = doc.createElement("script"), st = pack();
    doc.title = "촬영마무리 점수"; doc.body.style.margin = "0";
    code.textContent = `(${shootFinish})(${JSON.stringify({ base: BASE, state: st }).replace(/</g, "\\u003c")});`;
    doc.body.append(code); code.remove();
    if (!doc.getElementById(ID)) { out.close(); S.textContent = "별도 창을 열지 못했어요."; return; }
    ext = out; hide(); out.focus();
  };
  const popIn = () => {
    try { if (window.opener && !window.opener.closed && window.opener.shootFinishDock) { window.opener.shootFinishDock(pack()); window.opener.focus(); } } catch (e) {}
    window.close();
  };
  A.addEventListener("change", syncEnd);
  B.addEventListener("change", () => { endEdited = true; });

  // 깃허브에 올라간 버전과 비교
  const UPD = "https://raw.githubusercontent.com/porch3072-wq/shoot-finish/main/shoot-finish.user.js";
  const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  const checkUpdate = async () => {
    const ok = $('[data-u="ok"]'), need = $('[data-u="need"]');
    try {
      const r = await fetch(UPD + "?t=" + Date.now(), { cache: "no-store", credentials: "omit" });
      const m = r.ok && /@version\s+([\d.]+)/.exec(await r.text());
      if (!m) throw new Error("버전 없음");
      const up = newer(m[1], VER);
      ok.textContent = `✓ 최신 버전 (v${VER})`; need.textContent = `⬆ 업데이트 필요 (새 버전 v${m[1]}) · 누르기`;
      ok.style.display = up ? "none" : "block"; need.style.display = up ? "block" : "none";
    } catch (e) {
      if (need.style.display !== "block") { ok.textContent = "버전 확인 실패 (인터넷 연결 확인)"; ok.style.display = "block"; }
    }
  };
  const openUpdate = () => {
    window.open(UPD, "_blank", "noopener");
    $('[data-u="need"]').textContent = "열린 화면에서 업데이트한 뒤 SM메이트를 새로고침하세요";
  };

  const readDay = async d => {
    const r = await fetch(urlOf(d), { credentials: "include", cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const doc = new DOMParser().parseFromString(new TextDecoder("euc-kr").decode(await r.arrayBuffer()), "text/html");
    if (!/1-돌1/.test(doc.body.textContent.replace(/\s/g, ""))) throw new Error("스케줄표 없음(로그인 확인)");
    const out = { d, cells: 0, miss: [], odd: [], pts: [] };
    doc.querySelectorAll("td[onmouseover]").forEach(td => {
      const tx = td.textContent.replace(/[\s←→]/g, "");
      const m = /^(?:\(OK\))?(\d{1,2}):(\d{2})촬영마무리/.exec(tx);
      if (!m) return;
      const t = +m[1] * 60 + +m[2];
      if (t < FROM_T || t > TO_T) return;
      out.cells++;
      const q = /'([\s\S]*)'/.exec(td.getAttribute("onmouseover"));
      (q ? q[1] : "").split(/<br\s*\/?>/i).forEach(x => {
        const line = x.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
        if (!line) return;
        const k = /^(.+?)\s*촬영\s*(.*?)\s*추촬\s*(.*)$/.exec(line);
        if (!k) { out.odd.push(line); return; }
        const p = { name: k[1], main: k[2], extra: k[3] };
        out.pts.push(p);
        if (!p.main) out.miss.push(p); // 'x'는 적힌 것으로 봄
      });
    });
    // 그날 [촬영]/[연출]에 이름이 한 번도 없으면 off(휴무 등으로 추정) → 회색
    const cells = [...doc.querySelectorAll("td[onmouseover]")].map(td => td.textContent.replace(/\s/g, ""));
    out.miss.forEach(p => { const n = p.name.replace(/\s/g, ""); p.off = !cells.some(x => x.includes("[촬영]" + n) || x.includes("[연출]" + n)); });
    out.miss.sort((a, b) => a.off - b.off);
    return out;
  };

  const ex = p => p.extra ? `(추촬 ${p.extra}만 있음)` : "";
  const rows = () => {
    if (view === "day") return res.filter(o => o.miss && o.miss.length).map(o => ({ k: label(o.d), u: urlOf(o.d), v: o.miss.map(p => ({ t: p.name + ex(p), off: p.off })) }));
    const by = new Map();
    res.forEach(o => (o.miss || []).forEach(p => { if (!by.has(p.name)) by.set(p.name, []); by.get(p.name).push({ t: label(o.d) + ex(p), off: p.off }); }));
    return [...by].map(([k, v]) => ({ k: `${k} ${v.filter(x => !x.off).length}회`, v, c: v.filter(x => !x.off).length })).sort((a, b) => b.c - a.c);
  };

  // ── 점수표 ── 숫자만 합산하고 x·글자는 그대로 보여주되 합계에서 뺌
  const KIND = { main: "촬영", extra: "추촬" };
  const isNum = s => /^\d+(\.\d+)?$/.test(s);
  const rnd = n => Math.round(n * 100) / 100;
  const weird = s => isNum(s) && (+s > 30 || +s * 2 % 1 !== 0); // 30점 초과이거나 0.5 단위가 아니면 오타 의심
  const ym = d => iso(d).slice(0, 7);
  const months = () => [...new Set(res.map(o => ym(o.d)))];
  const mName = m => (new Set(months().map(x => x.slice(0, 4))).size > 1 ? m.slice(2, 4) + "년 " : "") + +m.slice(5) + "월";
  const table = f => {
    const all = mon === "all", use = res.filter(o => o.pts && o.cells && (all || ym(o.d) === mon));
    const cols = all ? months().map(m => ({ t: mName(m), days: use.filter(o => ym(o.d) === m) })) : use.map(o => ({ t: `${o.d.getDate()}(${W[o.d.getDay()]})`, days: [o] }));
    const names = [...new Set(use.flatMap(o => o.pts.map(p => p.name)))];
    const body = names.map(n => {
      const cs = cols.map(c => {
        const ps = c.days.flatMap(o => o.pts.filter(p => p.name === n)), ns = ps.filter(p => isNum(p[f]));
        const sum = ns.reduce((a, p) => a + +p[f], 0);
        return {
          sum, num: ns.length > 0,
          t: ns.length ? String(rnd(sum)) : all ? "" : ps.map(p => p[f]).filter(Boolean).join("/"),
          miss: !all && f === "main" && ps.some(p => !p.main && !p.off),
          odd: !all && ps.some(p => weird(p[f]))
        };
      });
      return { n, cs, sum: rnd(cs.reduce((a, c) => a + c.sum, 0)) };
    });
    const foot = cols.map((c, i) => rnd(body.reduce((a, r) => a + r.cs[i].sum, 0)));
    return { cols, body, foot, sum: rnd(foot.reduce((a, b) => a + b, 0)) };
  };
  const drawT = () => {
    box.classList.toggle("wide", open); placeWin();
    $('[data-a="tbl"]').textContent = open ? "▶ 점수표 접기" : "◀ 점수표";
    if (!open) return;
    const ms = months();
    if (mon !== "all" && !ms.includes(mon) || mon === "all" && ms.length < 2) mon = ms.length > 1 ? "all" : ms[0];
    const html = f => {
      const x = table(f);
      return `<div class="q"><span>${KIND[f]} · 합계 ${x.sum}</span><button data-a="tcopy" data-f="${f}">${KIND[f]}표 복사</button></div>`
        + (x.body.length ? `<div class="o"><table><thead><tr><th>이름</th>${x.cols.map(c => `<th>${esc(c.t)}</th>`).join("")}<th>합계</th></tr></thead><tbody>`
          + x.body.map(r => `<tr><td>${esc(r.n)}</td>${r.cs.map(c => `<td class="${c.miss ? "e" : c.odd ? "k" : c.num ? "" : "x"}" title="${esc(c.miss ? "누락" : c.t)}">${esc(c.t)}</td>`).join("")}<td>${r.sum}</td></tr>`).join("")
          + `<tr class="u"><td>합계</td>${x.foot.map(n => `<td>${n}</td>`).join("")}<td>${x.sum}</td></tr></tbody></table></div>` : `<div>점수 없음</div>`);
    };
    const inM = res.filter(o => mon === "all" || ym(o.d) === mon);
    const odd = inM.flatMap(o => (o.pts || []).flatMap(p => ["main", "extra"].filter(f => weird(p[f])).map(f => `${label(o.d)} ${p.name} ${KIND[f]} ${p[f]}`)));
    const bad = inM.filter(o => o.err || o.odd && o.odd.length);
    T.innerHTML = `<div class="g">${(ms.length > 1 ? ["all", ...ms] : ms).map(m => `<button data-a="mon" data-m="${m}" class="${m === mon ? "on" : ""}">${m === "all" ? "월별 합계" : mName(m)}</button>`).join("")}</div>`
      + html("main") + html("extra")
      + `<div class="w">선택한 기간만 집계 · x나 글자는 합계에서 제외${mon === "all" ? "" : " · 빨간 칸은 누락"}</div>`
      + (odd.length ? `<div class="w">오타 의심(합계에는 포함됨): ${esc(odd.join(", "))}</div>` : "")
      + (bad.length ? `<div class="w">합계에서 일부 또는 전부 빠진 날: ${esc(bad.map(o => label(o.d)).join(", "))}</div>` : "");
  };
  const tsv = f => {
    const x = table(f);
    return [["이름", ...x.cols.map(c => c.t), "합계"], ...x.body.map(r => [r.n, ...r.cs.map(c => c.t), r.sum]), ["합계", ...x.foot, x.sum]].map(r => r.join("\t")).join("\n");
  };

  const draw = () => {
    $("[data-v]").style.display = "flex";
    $('[data-a="day"]').className = view === "day" ? "on" : ""; $('[data-a="who"]').className = view === "who" ? "on" : "";
    const all = res.flatMap(o => o.miss || []), n = all.filter(p => !p.off).length, f = all.length - n, done = res.filter(o => o.cells).length;
    S.textContent = `촬영마무리 ${done}일 확인 · 누락 ${n}건` + (f ? ` · 회색 ${f}건은 그날 촬영 기록 없음` : "");
    const bad = res.filter(o => o.err), odd = res.filter(o => o.odd && o.odd.length), none = res.filter(o => !o.err && !o.cells);
    L.innerHTML = (rows().map(r => `<div class="r">${r.u ? `<a href="${r.u}" target="_blank" title="새 탭에서 이 날짜 열기">${esc(r.k)}</a>` : `<span>${esc(r.k)}</span>`}<div>${r.v.map(x => `<span class="n${x.off ? " f" : ""}">${esc(x.t)}</span>`).join("")}</div></div>`).join("") || `<div class="r"><span>없음</span></div>`)
      + (bad.length ? `<div class="w">못 읽은 날: ${bad.map(o => esc(label(o.d) + " " + o.err)).join(", ")}</div>` : "")
      + (odd.length ? `<div class="w">형식이 달라 직접 확인: ${odd.map(o => esc(label(o.d) + " " + o.odd.join(" / "))).join(", ")}</div>` : "")
      + (none.length ? `<div class="w">촬영마무리 칸이 없는 날: ${none.map(o => label(o.d)).join(", ")}</div>` : "");
  };
  const go = async () => {
    const P = v => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
    if (!A.value || !B.value || A.value > B.value) { S.textContent = "기간을 확인해 주세요."; return; }
    const my = ++run, days = [], end = P(B.value);
    for (let d = P(A.value); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(d);
    busy = true;
    const out = Array(days.length); let i = 0, c = 0;
    L.innerHTML = ""; T.innerHTML = ""; $("[data-v]").style.display = "none"; S.textContent = `읽는 중 0/${days.length}`;
    await Promise.all(Array.from({ length: PAR }, async () => {
      while (i < days.length && my === run) {
        const k = i++;
        try { out[k] = await readDay(days[k]); } catch (e) { out[k] = { d: days[k], err: e.message }; }
        if (my === run) S.textContent = `읽는 중 ${++c}/${days.length}`;
      }
    }));
    if (my !== run) return;
    busy = false; res = out; mon = ""; draw(); drawT();
  };
  const copy = async (b, text) => {
    const old = b.dataset.t || (b.dataset.t = b.textContent);
    try { await navigator.clipboard.writeText(text); b.textContent = "복사됨"; }
    catch (x) { b.textContent = "복사 실패"; }
    setTimeout(() => { b.textContent = old; }, 1500);
  };
  if (OUT) { box.classList.add("pop"); show(); unpack(OUT.state); }
  else window.shootFinishDock = q => { show(); unpack(q); };
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"), a = b && b.dataset.a;
    if (a === "x") hide();
    else if (a === "out") OUT ? popIn() : popOut();
    else if (a === "up") openUpdate();
    else if (a === "go") go();
    else if (a === "tbl") {
      open = !open; drawT();
      if (OUT) { // 별도 창은 표를 펼치면 넓히고 접으면 줄임
        const w = open ? wide() : 400;
        try { window.resizeTo(w, window.outerHeight); if (window.screenX + w > screen.availLeft + screen.availWidth) window.moveTo(screen.availLeft + screen.availWidth - w, window.screenY); } catch (x) {}
      }
    }
    else if (a === "mon") { mon = b.dataset.m; drawT(); }
    else if (a === "tcopy") copy(b, tsv(b.dataset.f));
    else if (a === "day" || a === "who") { view = a; draw(); }
    else if (a === "copy") copy(b, rows().map(r => r.k + "\t" + r.v.map(x => x.t + (x.off ? "(촬영 없음)" : "")).join(", ")).join("\n"));
  });
};
shootFinish(null);
