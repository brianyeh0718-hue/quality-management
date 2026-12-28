"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bandText = b => b[0] === b[1] ? `${b[0]}` : `${b[0]}–${b[1]}`;
const apTag = a => `<span class="ap ${a}">${AP_TEXT[a].name} ${a}</span>`;

/* 目錄 */
const toc = $("#toc"), menuBtn = $("#menuBtn");
function setMenu(open) { toc.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); }
menuBtn.onclick = () => setMenu(!toc.classList.contains("open"));
toc.onclick = e => { if (e.target.closest("a")) setMenu(false); };
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && toc.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});
const secs = $$("main section[id]").filter(s => $(`a[href="#${s.id}"]`, toc));
function markToc() {
  const line = innerHeight * 0.3;
  let cur = null;
  secs.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
  $$("a", toc).forEach(a => {
    if (cur && a.hash === "#" + cur.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", markToc, { passive: true });
addEventListener("resize", markToc);
markToc();

/* 密封圈示意 */
$("#ringBtn").onclick = e => {
  const off = $("#cap").classList.toggle("off");
  e.currentTarget.setAttribute("aria-pressed", off);
  e.currentTarget.textContent = off ? "裝回密封圈" : "拿掉密封圈";
  $("#capMsg").textContent = off ? "熱水沿著縫隙漏出來，而且從外觀很難看出少了零件。" : "密封圈在位，熱水出不來。";
};

/* 分類練習 */
function buildSort(box, data) {
  const label = Object.fromEntries(data.opts);
  let right = 0, done = 0;
  box.innerHTML = data.items.map((it, i) => `<div class="sort-item" data-i="${i}"><p id="${box.id}${i}">${it.t}</p>
    <div class="opts" role="group" aria-labelledby="${box.id}${i}">${data.opts.map(o => `<button type="button" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>
    <p class="why" aria-live="polite" hidden></p></div>`).join("") +
    `<div class="tally"><strong aria-live="polite">已答 0/${data.items.length}</strong><button type="button" class="btn ghost">重做</button></div>`;
  $$(".sort-item", box).forEach(row => row.onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    const it = data.items[row.dataset.i], ok = b.dataset.v === it.a;
    $$("button", row).forEach(x => { x.disabled = true; if (x.dataset.v === it.a) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    const w = $(".why", row); w.hidden = false;
    w.textContent = (ok ? "✓ 答對了。" : `✗ 應該是「${label[it.a]}」。`) + it.why;
    done++; if (ok) right++;
    $(".tally strong", box).textContent = `已答 ${done}/${data.items.length}，答對 ${right} 題`;
  });
  $(".tally button", box).onclick = () => { buildSort(box, data); $("button", box).focus(); };
}
buildSort($("#sortDP"), SORT_DP);
buildSort($("#sortChain"), SORT_CHAIN);

/* 七步驟 */
$("#stepList").innerHTML = STEPS.map((s, i) => `<li><button type="button" class="st" data-i="${i}">${i + 1}. ${s.n}</button></li>`).join("");
let stepNow = 0;
function showStep(i) {
  stepNow = i;
  $$(".st").forEach((b, k) => k === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"));
  $("#stepText").innerHTML = `<h3>${i + 1}. ${STEPS[i].n}</h3><p class="en">${STEPS[i].en}</p>
    <p><strong>要回答：</strong>${STEPS[i].q}</p><p><strong>保溫瓶案例：</strong>${STEPS[i].c}</p>`;
  $("#prevStep").disabled = i === 0; $("#nextStep").disabled = i === STEPS.length - 1;
}
$("#stepPanel").removeAttribute("aria-live");
$("#stepPanel").innerHTML = `<div id="stepText" aria-live="polite"></div><div class="nav"><button type="button" class="btn ghost" id="prevStep">上一步</button><button type="button" class="btn ghost" id="nextStep">下一步</button></div>`;
$("#stepList").onclick = e => { const b = e.target.closest("button"); if (b) showStep(+b.dataset.i); };
$("#prevStep").onclick = () => showStep(stepNow - 1);
$("#nextStep").onclick = () => showStep(stepNow + 1);
showStep(0);

/* 評分說明 */
const SOD = [["s", "S 嚴重度"], ["o", "O 發生度"], ["d", "D 偵測度"]];
$("#scaleTable").innerHTML = SOD.map(([k, n]) => `<table><caption>${n}</caption><tbody>${SCALE[k].map(r => `<tr><th scope="row">${bandText(r.r)} 分</th><td>${r.t}</td></tr>`).join("")}</tbody></table>`).join("");

/* 試算 */
const val = { s: 9, o: 4, d: 3 };
$("#sliders").innerHTML = SOD.map(([k, n]) => `<label for="in-${k}">${n}<output id="v-${k}" for="in-${k}"></output></label>
  <input type="range" id="in-${k}" min="1" max="10" step="1" aria-describedby="t-${k}"><p id="t-${k}"></p>`).join("");
function drawCalc() {
  SOD.forEach(([k]) => {
    $("#in-" + k).value = val[k]; $("#v-" + k).textContent = val[k];
    $("#t-" + k).textContent = SCALE[k].find(r => val[k] >= r.r[0] && val[k] <= r.r[1]).t;
  });
  const { s, o, d } = val, ap = getAP(s, o, d);
  $("#outRPN").textContent = getRPN(s, o, d);
  $("#outAP").innerHTML = apTag(ap);
  $("#outTodo").textContent = AP_TEXT[ap].todo;
  const si = bandIndex(AP_TABLE.map(r => r.s), s), oi = bandIndex(AP_O_BANDS, o), di = bandIndex(AP_D_BANDS, d);
  $("#matrixCap").textContent = `AP 判定表：S 為 ${bandText(AP_TABLE[si].s)} 分時（粗框是目前的位置）`;
  $("#matrix").innerHTML = `<table><thead><tr><th scope="col">O \\ D</th>${AP_D_BANDS.map(b => `<th scope="col">D ${bandText(b)}</th>`).join("")}</tr></thead><tbody>` +
    AP_O_BANDS.map((b, r) => `<tr><th scope="row">O ${bandText(b)}</th>${AP_D_BANDS.map((_, c) => {
      const a = AP_TABLE[si].rows[r][c], star = AP_DISPUTED.some(x => x[0] === si && x[1] === r && x[2] === c);
      return `<td class="${a}${r === oi && c === di ? " now" : ""}">${AP_TEXT[a].name}${star ? "*" : ""}</td>`;
    }).join("")}</tr>`).join("") + "</tbody></table>";
}
$("#sliders").oninput = e => { val[e.target.id.slice(3)] = +e.target.value; drawCalc(); };
$$("[data-sod]").forEach(b => b.onclick = () => { [val.s, val.o, val.d] = b.dataset.sod.split(",").map(Number); drawCalc(); });
drawCalc();

/* 案例 */
const line = (s, o, d) => `S=${s}、O=${o}、D=${d}，RPN ${getRPN(s, o, d)}`;
$("#caseCards").innerHTML = CASE.map((c, i) => `<details class="sheet"${i ? "" : " open"}><summary><b>${c.id}</b><span>${c.mode}<small>${c.step}</small></span>${apTag(getAP(c.s, c.o, c.d))}</summary>
  <dl><dt>失效原因</dt><dd>${c.cause}</dd><dt>失效效應</dt><dd>${c.effect}</dd><dt>現行預防</dt><dd>${c.prevent}</dd><dt>現行偵測</dt><dd>${c.detect}</dd>
  <dt>改善前</dt><dd class="nums">${line(c.s, c.o, c.d)}，AP ${apTag(getAP(c.s, c.o, c.d))}</dd><dt>改善措施</dt><dd>${c.action}</dd>
  <dt>改善後</dt><dd class="nums">${line(c.s2, c.o2, c.d2)}，AP ${apTag(getAP(c.s2, c.o2, c.d2))}</dd></dl></details>`).join("");
function drawRank(mode) {
  const w = { H: 0, M: 1, L: 2 };
  const rows = CASE.map(c => ({ ...c, rpn: getRPN(c.s, c.o, c.d), ap: getAP(c.s, c.o, c.d) }));
  /* AP 同級時,依 S、O、D 的順序比大小(教學用排法) */
  rows.sort(mode === "rpn" ? (a, b) => b.rpn - a.rpn : (a, b) => w[a.ap] - w[b.ap] || b.s - a.s || b.o - a.o || b.d - a.d);
  $("#rank").innerHTML = rows.map(c => {
    const cut = mode === "rpn" ? c.rpn <= RPN_LIMIT : c.ap === "L";
    return `<li class="${cut ? "cut" : ""}"><b>${c.id}</b><span>${c.mode}${cut ? (mode === "rpn" ? "（未達門檻，不處理）" : "（不強制處理）") : ""}</span><span class="nums">RPN ${c.rpn}</span>${apTag(c.ap)}</li>`;
  }).join("");
  $("#rankMsg").textContent = mode === "rpn"
    ? "C「鎖合扭力不足」會燙傷人，RPN 只有 108，排在最後而且沒達門檻。D 只是刻字模糊，卻因為 168 分要先處理。"
    : "會燙傷人的 A 和 C 都排到前面，刻字模糊的 D 退到最後。同級的項目，這裡依 S、O、D 的順序比較。";
  $$("[data-rank]").forEach(b => b.setAttribute("aria-pressed", b.dataset.rank === mode));
}
$$("[data-rank]").forEach(b => b.onclick = () => drawRank(b.dataset.rank));
drawRank("rpn");

/* 改善模擬 */
$("#actions").insertAdjacentHTML("beforeend", IMPROVE.map(a => `<label class="act"><input type="checkbox" value="${a.id}"><span>${a.t}</span><small>${a.note}</small></label>`).join(""));
function drawImprove() {
  const v = { s: CASE[0].s, o: CASE[0].o, d: CASE[0].d };
  const on = $$("#actions input:checked").map(x => IMPROVE.find(a => a.id === x.value));
  on.forEach(a => Object.assign(v, a.set));
  const ap = getAP(v.s, v.o, v.d), changed = on.some(a => Object.keys(a.set).length);
  $("#impSOD").textContent = `${v.s}、${v.o}、${v.d}`;
  $("#impRPN").textContent = getRPN(v.s, v.o, v.d);
  $("#impAP").innerHTML = apTag(ap);
  $("#impMsg").textContent = !on.length ? "還沒採取措施。" : !changed ? "只靠提醒或多看一次，分數沒有理由下降。" :
    ap === "L" ? "達成目標。記得留下證據，並更新管制計畫。" :
    ap === "M" ? "有進步，但還可以再搭配其他措施。" : "AP 還是高，需要其他措施。";
}
$("#actions").onchange = drawImprove;
drawImprove();

/* 隨堂評量 */
let qi, answers;
const quizBox = $("#quizBox");
function startQuiz(focus) { qi = 0; answers = []; showQ(focus); }
function showQ(focus) {
  const q = QUIZ[qi];
  quizBox.innerHTML = `<div class="q"><p class="count">第 ${qi + 1} 題，共 ${QUIZ.length} 題</p><h3 id="qText" tabindex="-1">${q.q}</h3>
    <div class="opts" role="group" aria-labelledby="qText">${q.o.map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join("")}</div>
    <p class="why" aria-live="polite"></p><button type="button" class="btn" id="nextQ" hidden>${qi === QUIZ.length - 1 ? "看成績" : "下一題"}</button></div>`;
  if (focus) $("#qText").focus({ preventScroll: true });
  $(".opts", quizBox).onclick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    const pick = +b.dataset.i, ok = pick === q.a;
    answers[qi] = pick;
    $$(".opts button", quizBox).forEach((x, i) => { x.disabled = true; if (i === q.a) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    $(".why", quizBox).textContent = (ok ? "✓ 答對了。" : `✗ 正確答案是「${q.o[q.a]}」。`) + q.why;
    $("#nextQ").hidden = false; $("#nextQ").focus({ preventScroll: true });
  };
  $("#nextQ").onclick = () => { qi++; qi < QUIZ.length ? showQ(true) : showScore(); };
}
function showScore() {
  const bad = QUIZ.map((q, i) => i).filter(i => answers[i] !== QUIZ[i].a), n = QUIZ.length - bad.length;
  quizBox.innerHTML = `<div class="q"><h3 id="qText" tabindex="-1">答對 ${n} 題，共 ${QUIZ.length} 題</h3>
    <p>${bad.length ? "下面是答錯的題目，可以回頭複習。" : "全對，你已經掌握這個單元的重點。"}</p>
    ${bad.length ? `<ul class="review">${bad.map(i => `<li><strong>${QUIZ[i].q}</strong><br>正確答案：${QUIZ[i].o[QUIZ[i].a]}。${QUIZ[i].why}</li>`).join("")}</ul>` : ""}
    <button type="button" class="btn" id="again">重新作答</button></div>`;
  $("#qText").focus({ preventScroll: true });
  $("#quiz").scrollIntoView();
  $("#again").onclick = () => startQuiz(true);
}
startQuiz(false);
