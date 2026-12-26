// ==UserScript==
// @name         촬영마무리 점수
// @namespace    shoot-finish
// @version      1.5.0
// @description  SM메이트 일스케줄에서 촬영마무리 점수 누락자·월별 점수표와 재촬 칸 찾기 (읽기 전용)
// @match        *://smmate.com/schedule2n.htm*
// @match        *://*.smmate.com/schedule2n.htm*
// @noframes
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/porch3072-wq/shoot-finish/main/shoot-finish.user.js
// @downloadURL  https://raw.githubusercontent.com/porch3072-wq/shoot-finish/main/shoot-finish.user.js
// ==/UserScript==

// 오른쪽 📷 버튼을 누르면 별도 창으로 열림 → 위쪽 버튼으로 점수와 재촬을 전환. 읽기만 하고 스케줄은 바꾸지 않아요.
// OUT이 있으면 SM메이트 밖의 별도 창에서 도는 것. 별도 창은 이 함수를 통째로 넘겨받아 혼자 돌아서, SM메이트에서 날짜를 옮겨도 유지됨
const shootFinish = OUT => {
  const FROM_T = 9 * 60, TO_T = 17 * 60 + 50, PAR = 6, ID = "mm-panel", BID = "mm-wrap", VER = "1.5.0", BUILD = VER, W = "일월화수목금토";
  document.getElementById(ID)?.remove(); document.getElementById(BID)?.remove(); document.getElementById(ID + "-view")?.remove();
  // 업데이트내역: 새 버전을 올릴 때 맨 위에 추가
  const LOG = [
    ["1.5.0", "12/26", ["점수표 정렬 추가 (기본, 합계 높은순, 합계 낮은순, 이름순)", "업데이트내역 버튼 추가", "업데이트 알림 삭제"]],
    ["1.4.0", "12/25", ["재촬 찾기 추가", "📷 버튼을 누르면 별도 창으로 바로 열기", "12~16번 방은 찾기에서 제외"]],
    ["1.3.0", "12/24", ["팝업창을 SM메이트 밖 별도 창으로 꺼내기", "업데이트 알림은 팝업창에만 표시"]],
    ["1.2.0", "12/24", ["제목 줄을 끌어 팝업창 옮기기"]],
    ["1.1.0", "12/24", ["자물쇠로 📷 버튼 옮기고 고정하기", "시작일에 맞춰 종료일 자동 변경", "버전과 업데이트 알림 표시", "표에서 마우스를 올린 줄 강조"]],
    ["1.0.0", "12/24", ["점수 누락자 찾기", "촬영·추촬 월별 점수표와 합계"]]
  ];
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
#${ID}{position:fixed;top:70px;right:20px;width:380px;height:640px;max-height:80vh;display:flex;flex-direction:column;z-index:2147483647;background:#fff;color:#222;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);font:13px/1.5 'Malgun Gothic',sans-serif;text-align:left}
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
#${ID} select{font-size:12px;padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#222;cursor:pointer;width:auto;height:auto;margin:0}
#${ID} .o{overflow-x:auto;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:8px}
#${ID} table{border-collapse:separate;border-spacing:0;width:auto;margin:0;color:#222;font-size:12px;line-height:1.4}
#${ID} th,#${ID} td{padding:3px 6px;height:auto;width:auto;min-width:34px;border:0;border-bottom:1px solid #e2e8f0;border-right:1px solid #f1f5f9;background:#fff;color:#222;font-size:12px;font-weight:400;text-align:right;white-space:nowrap}
#${ID} thead th{background:#f1f5f9;text-align:center}
#${ID} tr>:first-child{position:sticky;left:0;z-index:1;text-align:left;font-weight:700}
#${ID} tr>:last-child{position:sticky;right:0;z-index:1;background:#eff6ff;color:#1d4ed8;font-weight:700;border-left:1px solid #cbd5e1}
#${ID} tr.u>*{background:#eff6ff;font-weight:700}
#${ID} td.x{color:#94a3b8;max-width:52px;overflow:hidden;text-overflow:ellipsis}
#${ID} .b{display:flex;gap:6px}
#${ID}.pop{top:0;right:0;left:0;bottom:0;width:auto;height:auto;max-width:none;max-height:none;border:0;border-radius:0;box-shadow:none}
#${ID}.pop .h{cursor:default}
#${ID}.pop:not(.wide) .p{flex:1 1 auto;min-width:0}
@media (max-width:800px){#${ID}.pop.wide .m{flex-direction:column;overflow:auto}#${ID}.pop.wide .p,#${ID}.pop.wide .t{flex:0 0 auto;width:100%}#${ID}.pop.wide .t{order:2;border-right:0;border-top:1px solid #e2e8f0}}
#${ID}.drop{outline:3px dashed #2563eb}
#${ID} td.e{background:#fee2e2}
#${ID} td.k{background:#fef3c7}
#${ID} tbody tr:hover>*{background:#fde68a;border-bottom-color:#d97706;box-shadow:inset 0 1px 0 #d97706;color:#111}
#${ID} tbody tr:hover>td.e{background:#fca5a5}
#${ID} .v{font-size:11px;font-weight:400;color:#64748b;margin-left:6px}
#${ID} button.lg{margin-left:6px;padding:1px 6px;font-size:11px;font-weight:400;line-height:1.5;color:#64748b;border-radius:5px;white-space:nowrap}
#${ID} .b{flex:none}
#${ID} .b button{white-space:nowrap}
#${ID} .log{display:none;flex:0 0 auto;max-height:45%;overflow:auto;padding:4px 14px 10px;border-bottom:1px solid #e2e8f0;background:#f8fafc;font-size:12px}
#${ID} .log b{display:block;margin-top:6px}
#${ID} .log b i{font-style:normal;font-weight:400;color:#64748b;margin-left:6px}
#${ID} .log div{padding-left:10px;color:#334155;word-break:keep-all}
#${ID} .tabs{display:flex;gap:6px;padding:8px 14px;border-bottom:1px solid #e2e8f0;background:#f8fafc}
#${ID} .tabs button{flex:1 1 0;padding:7px 10px;font-size:13px;font-weight:700;background:#fff;color:#475569}
#${ID} .tabs small{display:block;font-size:11px;font-weight:400;line-height:1.3;min-height:14px}
#${ID} .tabs button.on{background:#2563eb;color:#fff}
#${ID} .rs{display:none;flex:1 1 auto;min-height:0;flex-direction:column;container-type:inline-size}
#${ID}.re .m{display:none}
#${ID}.re .rs{display:flex}
#${ID} .rs-m{flex:1 1 0;min-height:0;overflow:auto;padding:0 14px 14px}
#${ID} .rs-l{word-break:keep-all;overflow-wrap:anywhere}
@container (min-width:560px){#${ID} .rs-m{display:flex;gap:16px;overflow:hidden}#${ID} .rs-k{flex:0 0 200px;overflow:auto}#${ID} .rs-l{flex:1 1 0;min-width:0;overflow:auto}}
#${ID} .rs-c{padding:0 0 12px}
#${ID} .rs-c b{display:block;text-align:center;padding:2px 0 6px}
#${ID} .rs-c div{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
#${ID} .rs-c span{height:25px;line-height:25px;text-align:center;font-size:12px;color:#94a3b8;border-radius:6px}
#${ID} .rs-c span.on{background:#f97316;color:#fff;font-weight:700;cursor:pointer}
#${ID} .rs-d{position:sticky;top:0;background:#fff;padding:4px 0 6px;font-size:14px;font-weight:700;color:#2563eb}
#${ID} .rs-d a{color:inherit;text-decoration:none;cursor:pointer}
#${ID} .rs-d i{font-style:normal;font-size:12px;font-weight:400;color:#64748b;margin-left:6px}
#${ID} .rs-g{border:1px solid #cbd5e1;border-radius:8px;margin:0 0 8px;overflow:hidden;cursor:pointer;background:#fff}
#${ID} .rs-g:hover{border-color:#f97316}
#${ID} .rs-g.on{border-color:#dc2626;box-shadow:inset 0 0 0 1px #dc2626}
#${ID} .rs-t{display:flex;gap:8px;align-items:center;padding:7px 10px 0;font-size:14px;font-weight:700}
#${ID} .rs-t i{font-style:normal;font-size:11px;padding:1px 7px;border-radius:10px;background:#e2e8f0;color:#334155}
#${ID} .rs-t .rs-v{margin-left:auto;width:24px;height:24px;padding:0;border:1.5px solid #94a3b8;border-radius:6px;background:#fff;color:transparent;font-size:15px;font-weight:700;line-height:1}
#${ID} .rs-t .rs-v:hover{border-color:#16a34a}
#${ID} .rs-g.ok .rs-v{background:#16a34a;border-color:#16a34a;color:#fff}
#${ID} .rs-g.ok .rs-b,#${ID} .rs-g.ok .rs-p,#${ID} .rs-g.ok .rs-t span{opacity:.55}
#${ID} .rs-b{padding:3px 10px 7px;color:#334155}
#${ID} .rs-t:last-child{padding-bottom:7px}
#${ID} .rs-p{padding:5px 10px;border-top:1px solid #e2e8f0;background:#f1f5f9;font-weight:700}
#${ID} .rs-p span{margin-right:12px;display:inline-block}
</style>
<div class="h"><span><span data-title style="white-space:nowrap">촬영마무리 점수 누락자</span> <span style="white-space:nowrap"><span class="v">v${VER}</span><button class="lg" data-a="log" aria-expanded="false">업데이트내역</button></span></span><span class="b"><button data-a="out" title="${OUT ? "SM메이트 화면 안으로 되돌리기" : "SM메이트 창 밖으로 꺼내기 (별도 창)"}">${OUT ? "⇲ 안으로" : "⧉ 밖으로"}</button><button data-a="x">닫기</button></span></div>
<div class="log">${LOG.map(([v, d, xs]) => `<b>v${v}${d ? `<i>${d}</i>` : ""}</b>${xs.map(x => `<div>· ${x}</div>`).join("")}`).join("")}</div>
<div class="tabs"><button data-a="tab" data-t="score">촬영마무리 점수<small></small></button><button data-a="tab" data-t="re">재촬 찾기<small></small></button></div>
<div class="m"><div class="t"></div><div class="p">
<div class="c"><input type="date" data-i="a"><span>~</span><input type="date" data-i="b"><button class="on" data-a="go">찾기</button></div>
<div class="c" data-v style="display:none;padding-top:0"><button data-a="tbl">◀ 점수표</button><button data-a="day">날짜별</button><button data-a="who">사람별</button><button data-a="copy">복사</button></div>
<div class="s"></div><div class="l"></div>
</div></div>
<div class="rs">
<div class="c"><input type="date" data-i="ra"><span>~</span><input type="date" data-i="rb"><button class="on" data-a="rgo">찾기</button><button data-a="rstop" style="display:none">중지</button><button data-a="rcopy" data-rv style="display:none">결과 복사</button><button data-a="rdiag" data-rv style="display:none">진단 복사</button></div>
<div class="s" data-rs></div><div class="rs-m"><div class="rs-k"></div><div class="rs-l"></div></div>
</div>`;
  // 📷 실행 버튼 + 자물쇠(잠금: 위치 고정 / 풀림: 끌어서 이동)
  const store = {
    get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const POS = "mmBtnPos", wrap = document.createElement("div"), btn = document.createElement("button"), lock = document.createElement("button");
  let unlocked = false;
  wrap.id = BID;
  wrap.style.cssText = "position:fixed;right:20px;bottom:30%;z-index:2147483646;width:38px;height:38px";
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
  let tab = "score", res = [], view = "day", run = 0, open = false, mon = "", busy = false, chained = false;
  const HINT = "기간을 고르고 찾기를 눌러 주세요.";
  // 기간 선택 창만 띄움(조회는 '찾기'를 눌러야 시작). 닫으면 버튼이 다시 나오고 결과는 비워짐
  const show = () => { if (!res.length) { setDates(); S.textContent = HINT; } box.style.display = ""; wrap.style.display = "none"; placeWin(); };
  // 업데이트내역 펼치기/접기. 창을 껐다 켜면 접힌 상태로 시작
  const showLog = on => { const b = $('[data-a="log"]'); $(".log").style.display = on ? "block" : "none"; b.textContent = on ? "내역 닫기" : "업데이트내역"; b.setAttribute("aria-expanded", on); };
  const hide = () => {
    if (OUT) { window.close(); return; }
    showLog(false);
    // 껐다 켜면 처음부터: 결과와 기간을 비움(재촬 체크표시만 남음)
    run++; busy = false; res = []; open = false; mon = ""; view = "day"; sort = { main: "base", extra: "base" }; box.classList.remove("wide");
    L.innerHTML = T.innerHTML = ""; $("[data-v]").style.display = "none"; $('[data-a="tbl"]').textContent = "◀ 점수표";
    badge("score", ""); RE.reset(); setTab("score");
    box.style.display = "none"; wrap.style.display = "";
  };
  let ext = null;
  btn.addEventListener("click", () => {
    if (dragged) dragged = false;
    else launch();
  });

  // 별도 창 ↔ SM메이트 화면: 날짜·결과·보기 상태를 그대로 넘김
  const pack = () => ({ tab, re: RE.pack(), a: A.value, b: B.value, endEdited, view, open, mon, sort, busy, chained, res: busy ? [] : res.map(o => ({ ...o, d: +o.d })) });
  const unpack = q => {
    A.value = q.a; B.value = q.b; endEdited = q.endEdited; view = q.view; open = q.open; mon = q.mon; if (q.sort) sort = q.sort;
    res = q.res.map(o => ({ ...o, d: new Date(o.d) }));
    if (q.re) RE.unpack(q.re);
    setTab(q.tab || "score");
    if (q.busy) go(q.chained);
    else if (res.length) { draw(); drawT(); }
    else S.textContent = HINT;
  };
  const wide = () => Math.min(1300, screen.availWidth);
  const outW = () => open ? wide() : 400;
  // 별도 창은 보는 내용에 맞춰 넓히거나 줄임
  const fitOut = () => {
    if (!OUT) return;
    const w = outW();
    try { window.resizeTo(w, window.outerHeight); if (window.screenX + w > screen.availLeft + screen.availWidth) window.moveTo(screen.availLeft + screen.availWidth - w, window.screenY); } catch (x) {}
  };
  // 점수 ↔ 재촬 전환. 각각의 기간과 결과는 그대로 남음
  const setTab = t => {
    tab = t; box.classList.toggle("re", t === "re");
    box.querySelectorAll('[data-a="tab"]').forEach(b => { b.className = b.dataset.t === t ? "on" : ""; });
    $("[data-title]").textContent = t === "re" ? "재촬 찾기" : "촬영마무리 점수 누락자";
    placeWin();
  };
  const popOut = (x, y, first) => {
    const w = outW(), h = Math.min(720, screen.availHeight - 80), at = first ? { left: window.innerWidth - win.right - w, top: win.top } : box.getBoundingClientRect();
    const left = Math.round(x ?? window.screenX + at.left), top = Math.round(y ?? window.screenY + window.outerHeight - window.innerHeight + at.top);
    let out = null;
    try { out = window.open("", "mmShootFinish", `popup=yes,width=${w},height=${h},left=${left},top=${top}`); } catch (e) {}
    if (!out) {
      if (first) show();
      (tab === "re" ? $("[data-rs]") : S).textContent = "팝업이 차단돼 화면 안에 열었어요. 주소창 오른쪽에서 팝업을 허용하면 별도 창으로 열려요.";
      return;
    }
    // SM메이트에서 날짜를 옮긴 뒤 다시 눌러도, 이미 떠 있는 창은 그대로 앞으로 가져옴
    if (first) { try { if (out.shootFinishVer === BUILD && out.document.getElementById(ID)) { ext = out; out.focus(); return; } } catch (e) {} }
    const doc = out.document, code = doc.createElement("script"), st = pack();
    doc.title = "촬영마무리 점수"; doc.body.style.margin = "0";
    code.textContent = `window.shootFinish = ${shootFinish}; window.shootFinish(${JSON.stringify({ base: BASE, state: st }).replace(/</g, "\\u003c")});`;
    doc.body.append(code); code.remove();
    if (!doc.getElementById(ID)) { out.close(); S.textContent = "별도 창을 열지 못했어요."; return; }
    RE.cancel(); ext = out; hide(); out.focus();
  };
  const launch = () => {
    if (ext && !ext.closed) { ext.focus(); return; }
    setDates(); popOut(undefined, undefined, true);
  };
  const popIn = () => {
    try {
      const o = window.opener;
      if (!o || o.closed) throw new Error("SM메이트 창이 닫혀 있음");
      // SM메이트 화면이 바뀌어 이 기능이 없어졌거나 다른 버전이면 다시 넣음
      if (!o.shootFinishDock || o.shootFinishDock.ver !== BUILD) {
        const c = o.document.createElement("script");
        c.textContent = `window.shootFinish = ${shootFinish}; window.shootFinish(null);`;
        o.document.body.append(c); c.remove();
      }
      o.shootFinishDock(pack()); o.focus();
    } catch (e) { (tab === "re" ? $("[data-rs]") : S).textContent = "SM메이트 화면으로 되돌리지 못했어요. 일스케줄 화면이 열려 있는지 확인해 주세요."; return; }
    window.close();
  };
  A.addEventListener("change", syncEnd);
  B.addEventListener("change", () => { endEdited = true; });

  // ── 방 번호 ── '12-메이크업' ~ '16-방문초이스' 칸은 찾기에서 뺌
  const SKIP = [12, 16];
  const skipped = room => { const n = parseInt(room, 10); return n >= SKIP[0] && n <= SKIP[1]; };
  // '1-돌1' 같은 방 이름 칸. '16 방문초이스'처럼 띄어 쓴 것은 다른 방 이름과 같은 줄에 있을 때만 인정
  const headsOf = doc => {
    const cs = [...doc.querySelectorAll("td,th")].filter(c => !c.querySelector("td,th") && !c.closest("#" + ID)).map(el => ({ el, t: el.textContent.replace(/\s+/g, " ").trim() })).filter(c => c.t.length <= 18 && !/[:\[]/.test(c.t));
    const sure = cs.filter(c => /^\d{1,2} ?- ?[^\d\s]/.test(c.t)), trs = new Set(sure.map(c => c.el.parentNode));
    const down = trs.size === sure.length && sure.length > 1, idx = new Set(sure.map(c => c.el.cellIndex));
    return sure.concat(cs.filter(c => /^\d{1,2}[ .]*[^\d\s.\-]/.test(c.t) && (down ? idx.has(c.el.cellIndex) : trs.has(c.el.parentNode))));
  };
  // 방 이름들이 가로로 늘어서 있으면 같은 열, 세로로 늘어서 있으면 같은 행에서 찾음
  const pick = (hs, x, y) => {
    if (new Set(hs.map(h => h.l + "," + h.t0)).size < 2) return "";
    const wide = new Set(hs.map(h => h.l)).size >= new Set(hs.map(h => h.t0)).size;
    const hit = hs.filter(h => wide ? h.l <= x && x <= h.r : h.t0 <= y && y <= h.b), far = h => { const d = wide ? y - h.t0 : x - h.l; return d >= 0 ? d : 1e6 - d; };
    return hit.length ? hit.sort((a, b) => far(a) - far(b))[0].t : "";
  };
  // 화면에 그려진 문서: 실제 위치로
  const roomDrawn = doc => {
    const hs = headsOf(doc).filter(h => h.el.getClientRects().length).map(h => { const q = h.el.getBoundingClientRect(); return { t: h.t, l: Math.round(q.left), r: q.right, t0: Math.round(q.top), b: q.bottom }; });
    return td => { if (!td.getClientRects().length) return ""; const q = td.getBoundingClientRect(); return pick(hs, (q.left + q.right) / 2, (q.top + q.bottom) / 2); };
  };
  // 그려지지 않은 문서: 표의 행·열(합친 칸 포함)로
  const roomGrid = doc => {
    const heads = headsOf(doc), memo = new Map();
    const grid = T => {
      if (memo.has(T)) return memo.get(T);
      const pos = new Map(), used = [];
      [...T.rows].forEach((tr, y) => {
        let x = 0;
        [...tr.cells].forEach(c => {
          while (used[y] && used[y][x]) x++;
          const w = c.colSpan || 1, h = Math.min(c.rowSpan || 1, T.rows.length - y);
          for (let j = 0; j < h; j++) { used[y + j] = used[y + j] || []; for (let i = 0; i < w; i++) used[y + j][x + i] = 1; }
          pos.set(c, { l: x, r: x + w - 1, t0: y, b: y + h - 1 }); x += w;
        });
      });
      const at = el => { for (let c = el; c && c !== T; c = c.parentElement) if (pos.has(c)) return pos.get(c); return null; };
      const g = { at, hs: heads.filter(h => T.contains(h.el)).map(h => ({ t: h.t, ...at(h.el) })) };
      memo.set(T, g); return g;
    };
    return td => {
      for (let T = td.closest("table"); T; T = T.parentElement && T.parentElement.closest("table")) {
        const g = grid(T), p = g.at(td), t = p && pick(g.hs, (p.l + p.r) / 2, (p.t0 + p.b) / 2);
        if (t) return t;
      }
      return "";
    };
  };
  // 방 이름이 다른 표에 있어 행·열로 알 수 없으면, 스크립트를 막은 숨은 창에 그려서 위치로 찾음
  const roomsOf = async (doc, html, tds) => {
    const g = roomGrid(doc), out = tds.map(g);
    if (out.every(Boolean)) return out;
    const fr = document.createElement("iframe"), all = [...doc.querySelectorAll("td")];
    fr.setAttribute("sandbox", "allow-same-origin");
    fr.style.cssText = "position:fixed;left:-5000px;top:0;width:1800px;height:1200px;border:0;pointer-events:none";
    try {
      const ready = new Promise(ok => { fr.onload = ok; setTimeout(ok, 6000); });
      fr.srcdoc = `<base href="${BASE}/schedule2n.htm">` + html; document.body.appendChild(fr); await ready;
      const d = fr.contentDocument, f = roomDrawn(d), q = [...d.querySelectorAll("td")];
      return out.map((t, i) => { const c = q[all.indexOf(tds[i])]; return t || (c && c.textContent === tds[i].textContent ? f(c) : ""); });
    } catch (e) { return out; } finally { fr.remove(); }
  };

  const readDay = async d => {
    const r = await fetch(urlOf(d), { credentials: "include", cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const html = new TextDecoder("euc-kr").decode(await r.arrayBuffer()), doc = new DOMParser().parseFromString(html, "text/html");
    if (!/1-돌1/.test(doc.body.textContent.replace(/\s/g, ""))) throw new Error("스케줄표 없음(로그인 확인)");
    const out = { d, cells: 0, skip: 0, noRoom: 0, miss: [], odd: [], pts: [] };
    const found = [...doc.querySelectorAll("td[onmouseover]")].filter(td => {
      const tx = td.textContent.replace(/[\s←→]/g, "");
      const m = /^(?:\(OK\))?(\d{1,2}):(\d{2})촬영마무리/.exec(tx);
      const t = m && +m[1] * 60 + +m[2];
      return m && t >= FROM_T && t <= TO_T;
    });
    const rooms = await roomsOf(doc, html, found);
    found.forEach((td, i) => {
      if (skipped(rooms[i])) { out.skip++; return; }
      if (!rooms[i]) out.noRoom++;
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
    if (SORT[sort[f]][1]) body.sort(SORT[sort[f]][1]);
    const foot = cols.map((c, i) => rnd(body.reduce((a, r) => a + r.cs[i].sum, 0)));
    return { cols, body, foot, sum: rnd(foot.reduce((a, b) => a + b, 0)) };
  };
  // 표마다 따로 고르는 정렬. '기본'은 스케줄에 적힌 순서이고, 합계가 같으면 기본 순서를 따름
  const SORT = {
    base: ["기본", null],
    high: ["합계 높은순", (a, b) => b.sum - a.sum],
    low: ["합계 낮은순", (a, b) => a.sum - b.sum],
    name: ["이름순", (a, b) => a.n.localeCompare(b.n, "ko")]
  };
  let sort = { main: "base", extra: "base" };
  const drawT = () => {
    box.classList.toggle("wide", open); placeWin();
    $('[data-a="tbl"]').textContent = open ? "▶ 점수표 접기" : "◀ 점수표";
    if (!open) return;
    const ms = months();
    if (mon !== "all" && !ms.includes(mon) || mon === "all" && ms.length < 2) mon = ms.length > 1 ? "all" : ms[0];
    const html = f => {
      const x = table(f);
      return `<div class="q"><span>${KIND[f]} · 합계 ${x.sum}</span><span class="b"><select data-sort="${f}" aria-label="${KIND[f]}표 정렬">${Object.entries(SORT).map(([k, v]) => `<option value="${k}"${k === sort[f] ? " selected" : ""}>${v[0]}</option>`).join("")}</select><button data-a="tcopy" data-f="${f}">${KIND[f]}표 복사</button></span></div>`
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
    badge("score", `누락 ${n}건`);
    S.textContent = `촬영마무리 ${done}일 확인 · 누락 ${n}건` + (f ? ` · 회색 ${f}건은 그날 촬영 기록 없음` : "");
    const bad = res.filter(o => o.err), odd = res.filter(o => o.odd && o.odd.length), sum = k => res.reduce((a, o) => a + (o[k] || 0), 0), none = res.filter(o => !o.err && !o.cells);
    L.innerHTML = (rows().map(r => `<div class="r">${r.u ? `<a href="${r.u}" target="_blank" title="새 탭에서 이 날짜 열기">${esc(r.k)}</a>` : `<span>${esc(r.k)}</span>`}<div>${r.v.map(x => `<span class="n${x.off ? " f" : ""}">${esc(x.t)}</span>`).join("")}</div></div>`).join("") || `<div class="r"><span>없음</span></div>`)
      + (bad.length ? `<div class="w">못 읽은 날: ${bad.map(o => esc(label(o.d) + " " + o.err)).join(", ")}</div>` : "")
      + (odd.length ? `<div class="w">형식이 달라 직접 확인: ${odd.map(o => esc(label(o.d) + " " + o.odd.join(" / "))).join(", ")}</div>` : "")
      + (sum("skip") ? `<div class="w">12~16번 방에서 뺀 칸 ${sum("skip")}개</div>` : "")
      + (sum("noRoom") ? `<div class="w">방 번호를 알 수 없어 빼지 못하고 포함한 칸 ${sum("noRoom")}개</div>` : "")
      + (none.length ? `<div class="w">촬영마무리 칸이 없는 날: ${none.map(o => label(o.d)).join(", ")}</div>` : "");
  };
  // 한쪽을 다 찾으면 다른 쪽도 같은 기간으로 이어서 찾음(이어서 찾은 쪽은 다시 이어지지 않음)
  const badge = (t, x) => { $(`[data-a="tab"][data-t="${t}"] small`).textContent = x; };
  const followScore = (a, b, ed) => {
    const yd = new Date(); yd.setHours(0, 0, 0, 0); yd.setDate(yd.getDate() - 1);
    const last = iso(yd);
    if (a > last) { badge("score", "아직 지나지 않은 기간"); return; }
    A.value = a; B.value = b > last ? last : b; endEdited = ed; go(true); // 오늘 이후는 아직 점수가 없어 누락으로 잡히므로 어제까지만
  };
  const go = async auto => {
    const P = v => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
    if (!A.value || !B.value || A.value > B.value) { S.textContent = "기간을 확인해 주세요."; return; }
    const my = ++run, days = [], end = P(B.value);
    for (let d = P(A.value); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(d);
    busy = true; chained = !!auto; res = [];
    const out = Array(days.length); let i = 0, c = 0;
    L.innerHTML = ""; T.innerHTML = ""; $("[data-v]").style.display = "none"; S.textContent = `읽는 중 0/${days.length}`; badge("score", `찾는 중 0/${days.length}`);
    await Promise.all(Array.from({ length: PAR }, async () => {
      while (i < days.length && my === run) {
        const k = i++;
        try { out[k] = await readDay(days[k]); } catch (e) { out[k] = { d: days[k], err: e.message }; }
        if (my === run) { S.textContent = `읽는 중 ${++c}/${days.length}`; badge("score", `찾는 중 ${c}/${days.length}`); }
      }
    }));
    if (my !== run) return;
    busy = false; res = out; mon = ""; draw(); drawT();
    if (!auto) RE.follow(A.value, B.value, endEdited);
  };
  const copy = async (b, text) => {
    const old = b.dataset.t || (b.dataset.t = b.textContent);
    try { await navigator.clipboard.writeText(text); b.textContent = "복사됨"; }
    catch (x) { b.textContent = "복사 실패"; }
    setTimeout(() => { b.textContent = old; }, 1500);
  };
  // ── 재촬 찾기 ── 보이지 않는 창에서 날짜마다 '재촬'을 넣고 검색 버튼만 눌러 결과를 모음
  const RE = (() => {
    const WORD = "재촬", LOAD_MS = 25000;
    const A = $('[data-i="ra"]'), B = $('[data-i="rb"]'), S = $("[data-rs]"), L = $(".rs-l"), K = $(".rs-k");
    const day = v => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
    const monthEnd = d => new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const flat = s => String(s || "").replace(/\s+/g, " ").trim();
    let edited = false;
      const start = () => {
        const now = new Date();
        A.value = iso(new Date(now.getFullYear(), now.getMonth(), 1)); B.value = iso(monthEnd(now)); edited = false;
        S.textContent = "기간을 고르고 찾기를 눌러 주세요.";
      };
      start();
    A.addEventListener("change", () => { if (A.value >= "2000" && !edited) B.value = iso(monthEnd(day(A.value))); });
    B.addEventListener("change", () => { edited = true; });
    let res = [], run = 0, diag = {}, busy = false, chained = false, how = "", list = [], sel = "", view = null, token = 0, worker = null;

    // 글자가 정확히 '검색'인 버튼과 그 바로 앞의 입력칸
    const findSearch = doc => {
      const name = e => (e.tagName === "INPUT" ? (e.type === "image" ? e.alt : e.value) : e.textContent || e.alt || e.title || "").replace(/\s/g, "");
      const inputs = [...doc.querySelectorAll("input")].filter(e => /^(text|search)$/.test(e.type));
      const btns = [...doc.querySelectorAll("button,a,input[type=button],input[type=submit],input[type=image],img,[onclick]")].filter(e => !e.closest("#" + ID) && name(e) === "검색");
      for (const btn of btns) {
        const before = inputs.filter(i => i.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING);
        const input = before.filter(i => btn.form && i.form === btn.form).pop() || before.pop();
        if (input) return { btn, input };
      }
      return null;
    };

    const loaded = async (win, old, ms = LOAD_MS) => {
      for (const end = Date.now() + ms; Date.now() < end; await wait(80)) {
        const d = win.document;
        if (d && d !== old && d.readyState === "complete" && win.location.href !== "about:blank") return d;
      }
      throw new Error("시간 초과");
    };

    // 창 안에서 검색 버튼을 누르고, 결과가 나올 때까지 기다림
    const search = async win => {
      const doc = win.document, f = findSearch(doc);
      if (!f) throw new Error("검색칸 없음(로그인 확인)");
      const { btn, input } = f, form = btn.form || input.form;
      const code = [btn.getAttribute("onclick"), btn.getAttribute("href"), form && form.getAttribute("action"), form && form.getAttribute("onsubmit")].map(x => x || "");
      if (!diag.button) {
        const fn = [...new Set((code.join(" ").match(/[A-Za-z_$][\w$]*(?=\s*\()/g) || []))].map(n => { try { return typeof win[n] === "function" && !/\[native code\]/.test(win[n]) ? String(win[n]).slice(0, 3000) : ""; } catch (e) { return ""; } }).filter(Boolean);
        const bare = e => { const c = e.cloneNode(false); c.removeAttribute("value"); return c.outerHTML.slice(0, 500); };
        Object.assign(diag, { button: bare(btn), input: bare(input), form: form ? { action: form.getAttribute("action"), method: form.method, target: form.target, fields: [...form.elements].map(e => e.name).filter(Boolean).slice(0, 60) } : null, functions: fn });
      }
      if (/delete|save|insert|modify|저장|삭제|수정/i.test(code.join(" "))) throw new Error("검색 버튼이 예상과 달라 누르지 않음");
      if (form && form.target) form.target = "_self";
      let leaving = false, popup = "", said = "", busy = 0, last = Date.now(), changed = false;
      win.addEventListener("beforeunload", () => { leaving = true; });
      const keep = { open: win.open, alert: win.alert, confirm: win.confirm, fetch: win.fetch };
      win.open = u => { popup = String(u || ""); return null; };
      win.alert = m => { said = String(m); };
      win.confirm = () => false;
      const send = win.XMLHttpRequest.prototype.send, ft = win.fetch;
      const done = () => { busy--; last = Date.now(); };
      win.XMLHttpRequest.prototype.send = function (...a) { busy++; this.addEventListener("loadend", done); return send.apply(this, a); };
      if (ft) win.fetch = (...a) => { busy++; const p = ft.apply(win, a); p.then(done, done); return p; };
      input.value = WORD;
      input.dispatchEvent(new win.Event("input", { bubbles: true }));
      const mo = new win.MutationObserver(() => { changed = true; last = Date.now(); });
      mo.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      btn.click();
      const t0 = Date.now();
      while (Date.now() - t0 < LOAD_MS) {
        await wait(80);
        if (win.document !== doc || leaving) { diag.way = "페이지 이동"; const d = await loaded(win, doc); diag.resultUrl = win.location.pathname + win.location.search; return d; }
        if (popup) { diag.way = "새 창"; diag.resultUrl = popup; win.location.href = new URL(popup, doc.baseURI).href; return loaded(win, doc); }
        if (said) { diag.alert = said.slice(0, 100); break; }
        if (!busy && Date.now() - last > (changed ? 500 : 2000)) break;
      }
      mo.disconnect();
      // 막아 둔 알림창·새 창 기능을 되돌려 스케줄 화면을 평소처럼 쓸 수 있게 함
      Object.assign(win, keep); win.XMLHttpRequest.prototype.send = send;
      if (changed) diag.way = "화면 안에서 바뀜"; else diag.way = diag.way || "변화 없음";
      return doc;
    };

    // 화면의 가장 안쪽 칸들
    const tipOf = td => [td, ...td.querySelectorAll("[onmouseover],[title],[alt]")].map(e => {
      const o = e.getAttribute("onmouseover") || "", q = /'([\s\S]*)'/.exec(o);
      return [q ? q[1] : "", e.getAttribute("title") || "", e.getAttribute("alt") || ""].join(" ");
    }).join(" ").replace(/<br\s*\/?>/gi, " / ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
    const cellsOf = doc => {
      const win = doc.defaultView, f = findSearch(doc);
      return [...doc.querySelectorAll("td")].filter(td => !td.querySelector("td") && !td.closest("#" + ID) && !(f && td.contains(f.input))).map(td => {
        const c = win.getComputedStyle(td), k = td.firstElementChild && win.getComputedStyle(td.firstElementChild);
        const text = flat(td.textContent), tip = flat(tipOf(td));
        return { td, text, tip, key: text + "|" + tip, look: [c.backgroundColor, c.color, c.borderTopColor, c.outlineStyle, k && k.backgroundColor, k && k.color].join(), seen: td.getClientRects().length > 0 && c.visibility !== "hidden" };
      }).filter(c => c.text || c.tip);
    };
    // 칸 글자를 내용과 촬영자·연출자로 나눔. 이름 뒤의 메모는 뺌
    const split = td => {
      const parts = [], w = td.ownerDocument.createTreeWalker(td, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) if (!/^(SCRIPT|STYLE)$/.test(w.currentNode.parentNode.tagName)) parts.push(w.currentNode.data);
      const t = flat(parts.join(" ")), re = /\[\s*(촬영|연출)\s*\]\s*([^\s\[\]()\/]*)/g, m = [...t.matchAll(re)], z = m[m.length - 1];
      const who = k => m.filter(x => x[1] === k && x[2]).map(x => x[2]).join(", ");
      const text = flat((z ? t.slice(0, z.index).replace(re, " ") : t).replace(/[←→]/g, " ")).replace(/^(\(OK\)\s*)?\d{1,2}:\d{2}\s*/, "$1").trim();
      return { text: !z && text.length > 60 ? text.slice(0, 60) + "…" : text, shoot: who("촬영"), direct: who("연출") };
    };
    const has = c => (c.text + c.tip).replace(/\s/g, "").includes(WORD);

    // 검색 전후를 비교해 재촬 칸을 고름
    const compare = (all0, all1) => {
      const v0 = all0.filter(c => c.seen), v1 = all1.filter(c => c.seen);
      const looks = new Map(); v0.forEach(c => { if (!looks.has(c.key)) looks.set(c.key, new Set()); looks.get(c.key).add(c.look); });
      const texts = new Set(v0.map(c => c.text)), same = v1.filter(c => texts.has(c.text)).length;
      const other = v0.length > 5 && v1.length > 5 && same < v1.length / 2; // 그날 스케줄이 아닌 화면
      const word = v1.filter(has);
      let more = [];
      if (!other) {
        const fresh = v1.filter(c => !looks.has(c.key) && /[0-9A-Za-z가-힣]/.test(c.key)), marked = v1.filter(c => looks.has(c.key) && !looks.get(c.key).has(c.look));
        more = [fresh, marked].filter(g => g.length <= v1.length / 2).flat();
        if (!word.length && !more.length && v1.length && v1.length < v0.length / 2) more = v1; // 맞는 칸만 남기는 방식
      }
      return { other, hits: [...new Set([...word, ...more])] };
    };

    const readDay = async (win, d) => {
      const old = win.document;
      win.location.href = urlOf(d);
      const doc0 = await loaded(win, old);
      const c0 = cellsOf(doc0).map(c => ({ ...c, td: null })), raw = c0.filter(has);
      const c1 = cellsOf(await search(win)), { other, hits: all } = compare(c0, c1);
      const room = c1.length ? roomDrawn(c1[0].td.ownerDocument) : () => "", rooms = new Map(all.map(c => [c, room(c.td)])), hits = all.filter(c => !skipped(rooms.get(c)));
      diag.days = (diag.days || []).concat(`${iso(d)} 전 ${c0.length}칸(재촬 ${raw.length}, 그중 보임 ${raw.filter(c => c.seen).length}) → 후 ${c1.length}칸(재촬 ${c1.filter(has).length}) 결과 ${hits.length}${other ? " 다른 화면" : ""}`);
      return { d, other, skip: all.filter(c => skipped(rooms.get(c)) && has(c)).length, noRoom: hits.filter(c => !rooms.get(c) && has(c)).length, hits: hits.map(c => {
        const m = /(\d{1,2}):(\d{2})/.exec(c.text);
        return { time: m ? `${p2(m[1])}:${m[2]}` : "", room: rooms.get(c), ...split(c.td), key: c.key, word: has(c) };
      }).sort((a, b) => (a.time || "99").localeCompare(b.time || "99")) };
    };

    // 재촬 글자가 있는 칸만. 끝까지 하나도 없을 때만 검색 후 달라진 칸을 대신 보여줌
    const shown = end => {
      const word = !end || res.some(o => (o.hits || []).some(h => h.word));
      return res.map(o => ({ ...o, hits: (o.hits || []).filter(h => h.word || !word) })).filter(o => o.hits.length);
    };
    const calendar = () => {
      if (!A.value || !B.value || A.value > B.value) return "";
      const on = new Map(list.map(o => [iso(o.d), o.hits.length])), last = day(B.value);
      let h = "";
      for (let m = new Date(day(A.value).getFullYear(), day(A.value).getMonth(), 1); m <= last; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
        h += `<div class="rs-c"><b>${m.getFullYear()}년 ${m.getMonth() + 1}월</b><div>${[...W].map(x => `<span>${x}</span>`).join("")}${"<span></span>".repeat(m.getDay())}`;
        for (let i = 1; i <= monthEnd(m).getDate(); i++) {
          const k = iso(new Date(m.getFullYear(), m.getMonth(), i));
          h += on.has(k) ? `<span class="on" data-d="${k}" title="재촬 ${on.get(k)}건">${i}</span>` : `<span>${i}</span>`;
        }
        h += "</div></div>";
      }
      return h;
    };
    // 확인한 재촬 체크. 내용 대신 짧은 번호로 바꿔 이 브라우저에 저장하므로 다시 찾아도 남아 있음
    const CHK = "mmReCheck";
    const idOf = (o, h) => { let x = 5381; for (const c of `${h.time}|${h.room}|${h.key}`) x = (x * 33 ^ c.codePointAt(0)) >>> 0; return `${iso(o.d)}.${x.toString(36)}`; };
    const checks = () => { const v = store.get(CHK); return Array.isArray(v) ? v : []; };
    const paint = (o, n, on) => {
      const g = L.querySelector(`.rs-g[data-d="${iso(o.d)}"][data-n="${n}"]`), v = g && g.querySelector(".rs-v");
      if (v) { g.classList.toggle("ok", on); v.setAttribute("aria-pressed", on); }
    };
    const setCheck = (o, n, on) => {
      const id = idOf(o, o.hits[n]), rest = checks().filter(x => x !== id);
      store.set(CHK, (on ? [...rest, id] : rest).slice(-3000)); paint(o, n, on);
    };
    const staff = h => [h.shoot && `[촬영]${h.shoot}`, h.direct && `[연출]${h.direct}`].filter(Boolean);
    const draw = () => {
      list = shown(how); const ok = new Set(checks());
      const n = list.reduce((s, o) => s + o.hits.length, 0), bad = res.filter(o => o.err), oth = res.some(o => o.other), sum = k => how ? res.reduce((a, o) => a + (o[k] || 0), 0) : 0;
      if (how) badge("re", `${n}건${how === "stop" ? " (중지됨)" : ""}`);
      if (how) S.textContent = `${res.length}일 확인 · 재촬 ${n}건${how === "stop" ? " (중지됨)" : ""}`;
      $('[data-a="rgo"]').style.display = busy ? "none" : ""; $('[data-a="rstop"]').style.display = busy ? "" : "none";
      box.querySelectorAll("[data-rv]").forEach(b => { b.style.display = how ? "" : "none"; });
      K.innerHTML = calendar();
      L.innerHTML = list.map(o => `<div class="rs-d"><a data-d="${iso(o.d)}">${label(o.d)}</a><i>${o.hits.length}건</i></div>` + o.hits.map((h, i) => {
        const id = `${iso(o.d)}#${i}`, p = staff(h), c = ok.has(idOf(o, h));
        return `<div class="rs-g${id === sel ? " on" : ""}${c ? " ok" : ""}" data-d="${iso(o.d)}" data-n="${i}" title="이 스케줄로 이동">`
          + `<div class="rs-t">${h.time ? `<span>${esc(h.time)}</span>` : ""}${h.room ? `<i>${esc(h.room)}</i>` : ""}<button class="rs-v" data-a="rchk" aria-pressed="${c}" title="확인 표시 켜기/끄기">✓</button></div>`
          + (h.text ? `<div class="rs-b">${esc(h.text)}</div>` : "")
          + (p.length ? `<div class="rs-p">${p.map(x => `<span>${esc(x)}</span>`).join("")}</div>` : "") + `</div>`;
      }).join("")).join("")
        + (how && !n ? `<div>찾은 칸이 없습니다. 직접 검색하면 나오는 날이라면 '진단 복사'를 눌러 보내 주세요.</div>` : "")
        + (list.some(o => o.hits.some(h => !h.word)) ? `<div class="w">'재촬' 글자가 있는 칸이 없어, 검색 후 새로 나오거나 색이 바뀐 칸을 보여드려요.</div>` : "")
        + (sum("skip") ? `<div class="w">12~16번 방에서 뺀 칸 ${sum("skip")}개</div>` : "")
        + (sum("noRoom") ? `<div class="w">방 번호를 알 수 없어 빼지 못하고 포함한 칸 ${sum("noRoom")}개</div>` : "")
        + (oth ? `<div class="w">검색 결과가 그날 스케줄이 아닌 다른 화면으로 나와 날짜가 틀릴 수 있어요. '진단 복사'를 눌러 보내 주세요.</div>` : "")
        + (bad.length ? `<div class="w">못 읽은 날: ${bad.map(o => esc(label(o.d) + " " + o.err)).join(", ")}</div>` : "");
    };

    const cancel = () => { run++; worker?.remove(); worker = null; };
    const go = async auto => {
      if (!A.value || !B.value || A.value > B.value) { S.textContent = "기간을 확인해 주세요."; return; }
      cancel();
      const my = run, days = [], end = day(B.value);
      for (let d = day(A.value); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) days.push(d);
      res = []; diag = {}; busy = true; chained = !!auto; how = ""; sel = ""; draw();
      const open = () => {
        worker?.remove(); worker = document.createElement("iframe");
        worker.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms"); // 새 창·알림창·원래 화면 이동을 막음
        worker.style.cssText = "position:fixed;left:-5000px;top:0;width:1800px;height:1200px;border:0;pointer-events:none";
        document.body.appendChild(worker);
      };
      open();
      // 검색이 서로 섞이지 않게 하루씩 차례로
      for (const [i, d] of days.entries()) {
        S.textContent = `찾는 중 ${i + 1}/${days.length}`; badge("re", S.textContent);
        let o;
        try { o = await readDay(worker.contentWindow, d); } catch (e) { o = { d, err: e.message }; if (my === run) open(); }
        if (my !== run) return;
        res.push(o); draw();
      }
      finish("done");
      if (!auto) followScore(A.value, B.value, edited);
    };
    const finish = h => { cancel(); busy = false; how = h; draw(); };

    // SM메이트 화면 안: 페이지 위에 그날 스케줄을 띄워 이 창이 사라지지 않게 함 / 별도 창: SM메이트 창을 그날로 이동
    const target = url => {
      if (OUT) {
        const o = window.opener && !window.opener.closed ? window.opener : null;
        if (!o) { const n = window.open(url, "_blank"); if (!n) throw new Error("팝업이 차단됨"); return { w: n, old: null }; }
        const old = o.document; o.location.href = url; return { w: o, old };
      }
      view?.remove(); view = document.createElement("iframe");
      view.id = ID + "-view";
      view.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;background:#fff;z-index:2147483645";
      document.body.appendChild(view); document.documentElement.style.overflow = "hidden";
      const w = view.contentWindow, old = w.document;
      // 주소창도 보고 있는 날짜로 맞춰 새로고침해도 그 날짜가 나오게 함
      view.addEventListener("load", () => {
        try { const u = w.location; if (/\/schedule2n\.htm$/.test(u.pathname)) history.replaceState(history.state, "", /[?&]day=/.test(u.search) ? u.href : url); } catch (e) {}
      });
      w.location.href = url;
      return { w, old };
    };
    const show = async (o, n) => {
      const my = ++token, hits = n === undefined ? o.hits : [o.hits[n]], note = t => { if (my === token && !busy) S.textContent = t; };
      sel = n === undefined ? "" : `${iso(o.d)}#${n}`;
      box.querySelectorAll(".rs-g").forEach(g => g.classList.toggle("on", `${g.dataset.d}#${g.dataset.n}` === sel));
      note(`${label(o.d)} 스케줄 여는 중…`);
      try {
        const { w, old } = target(urlOf(o.d));
        await loaded(w, old);
        if (my !== token) return;
        if (hits.length === 1) setCheck(o, n || 0, true); // 스케줄로 이동하면 자동으로 체크
        const doc = await search(w), keys = new Set(hits.map(h => h.key));
        if (my !== token) return;
        const tds = cellsOf(doc).filter(c => c.seen && keys.has(c.key)).map(c => c.td);
        tds.forEach(td => { td.style.outline = "4px solid red"; td.style.outlineOffset = "-4px"; });
        tds[0]?.scrollIntoView({ block: "center", inline: "center" });
        note(`${label(o.d)} 스케줄로 이동했어요.`);
      } catch (e) { note(`${label(o.d)} 재촬 검색을 하지 못했어요: ${e.message}`); }
    };

    return {
      cancel: () => { if (busy) finish("stop"); },
      reset: () => { cancel(); token++; busy = false; res = []; diag = {}; how = ""; sel = ""; draw(); K.innerHTML = ""; badge("re", ""); start(); },
      follow: (a, b, ed) => { A.value = a; B.value = b; edited = ed; go(true); },
      pack: () => ({ a: A.value, b: B.value, edited, busy, chained, how, sel, diag, res: res.map(o => ({ ...o, d: +o.d })) }),
      unpack: q => {
        A.value = q.a; B.value = q.b; edited = q.edited; how = q.how; sel = q.sel; diag = q.diag;
        res = q.res.map(o => ({ ...o, d: new Date(o.d) }));
        if (q.busy) go(q.chained); else if (how) draw();
      },
      // 재촬 쪽 클릭이면 true
      click: (e, a, b) => {
        const l = e.target.closest("[data-d]");
        if (a === "rchk") { const o = list.find(x => iso(x.d) === l.dataset.d); if (o) setCheck(o, +l.dataset.n, b.getAttribute("aria-pressed") !== "true"); }
        else if (l) { const o = list.find(x => iso(x.d) === l.dataset.d); if (o) show(o, l.dataset.n === undefined ? undefined : +l.dataset.n); }
        else if (a === "rgo") go();
        else if (a === "rstop") finish("stop");
        else if (a === "rcopy") copy(b, list.flatMap(o => o.hits.map(h => [label(o.d), h.time, h.room, h.text, h.shoot, h.direct].join("\t"))).join("\n"));
        else if (a === "rdiag") copy(b, JSON.stringify({ ...diag, errors: res.filter(o => o.err).map(o => iso(o.d) + " " + o.err) }, null, 1));
        else return false;
        return true;
      }
    };
  })();
  setTab(tab);
  if (OUT) { box.classList.add("pop"); window.shootFinishVer = BUILD; show(); unpack(OUT.state); }
  else { window.shootFinishDock = q => { show(); unpack(q); }; window.shootFinishDock.ver = BUILD; }
  T.addEventListener("change", e => {
    const f = e.target.dataset.sort;
    if (!f) return;
    const y = T.scrollTop; sort[f] = e.target.value; drawT(); T.scrollTop = y; T.querySelector(`[data-sort="${f}"]`).focus({ preventScroll: true });
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"), a = b && b.dataset.a;
    if (RE.click(e, a, b)) return;
    if (a === "x") hide();
    else if (a === "tab") setTab(b.dataset.t);
    else if (a === "out") OUT ? popIn() : popOut();
    else if (a === "log") showLog($(".log").style.display !== "block");
    else if (a === "go") go();
    else if (a === "tbl") {
      open = !open; drawT();
      fitOut();
    }
    else if (a === "mon") { mon = b.dataset.m; drawT(); }
    else if (a === "tcopy") copy(b, tsv(b.dataset.f));
    else if (a === "day" || a === "who") { view = a; draw(); }
    else if (a === "copy") copy(b, rows().map(r => r.k + "\t" + r.v.map(x => x.t + (x.off ? "(촬영 없음)" : "")).join(", ")).join("\n"));
  });
};
shootFinish(null);
