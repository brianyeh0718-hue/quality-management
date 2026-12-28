/* IC 設計與封裝測試案例共用的程式。各案例的內容寫在自己的 index.html 裡的 CASE。 */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ── AP 判定表：列為 O 8-10,6-7,4-5,2-3,1；字母依序為 D 7-10,5-6,2-4,1 ── */
const AP=[['9–10',9,['HHHH','HHHH','HHHM','HMLL','LLLL']],['7–8',7,['HHHH','HHHM','HMMM','MMLL','LLLL']],['4–6',4,['HHMM','MMML','MLLL','LLLL','LLLL']],['2–3',2,['MMLL','LLLL','LLLL','LLLL','LLLL']],['1',1,['LLLL','LLLL','LLLL','LLLL','LLLL']]];
const OB=[['8–10',8],['6–7',6],['4–5',4],['2–3',2],['1',1]], DB=[['7–10',7],['5–6',5],['2–4',2],['1',1]];
const band=(a,v)=>a.findIndex(b=>v>=b[1]);
const ap=(s,o,d)=>s&&o&&d?AP[band(AP,s)][2][band(OB,o)][band(DB,d)]:'';
const badge=a=>a?`<span class="ap ${a}">${a}</span>`:'–';

const F=['step','mode','eff','cause','ctl','s','o','d','act','s2','o2','d2'];
const demo=()=>CASE.rows.map(r=>Object.fromEntries(F.map((k,i)=>[k,r[i]])));
const empty=()=>Object.fromEntries(F.map(k=>[k,'']));

/* ── 首屏圖：[標籤, 第幾個案例, 標籤 x, y, 指向 x, y]，座標同 SVG（470 × 470）── */
const D0=demo();
const pick=i=>{const r=D0[i];$('#h-mode').textContent=r.mode;$('#h-eff').textContent=r.eff;$('#h-cause').textContent=r.cause;$('#h-act').textContent=r.act;$$('.cup button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i))};
$('#leads').innerHTML=CASE.spots.filter(s=>s.length>4).map(s=>`<path d="M${s[2]} ${s[3]}L${s[4]} ${s[5]}"/><circle cx="${s[4]}" cy="${s[5]}" r="6"/>`).join('');
$('.cup').insertAdjacentHTML('beforeend',CASE.spots.map(s=>`<button data-i="${s[1]}" style="left:${s[2]/4.7}%;top:${s[3]/4.7}%">${s[0]}</button>`).join(''));
$('.cup').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.i)};
pick(CASE.first);

/* ── 評分 ── */
const SC={s:["S 嚴重度（Severity）","後果有多嚴重？",CASE.s],o:["O 發生度（Occurrence）","原因多常發生？",CASE.o],d:["D 偵測度（Detection）",CASE.dAsk,CASE.d]};
const cur={...CASE.start};
$('#sliders').innerHTML=Object.entries(SC).map(([k,v])=>`<label for="r-${k}">${v[0]}<output id="o-${k}" for="r-${k}"></output></label><input type="range" id="r-${k}" min="1" max="10" value="${cur[k]}"><p class="desc" id="t-${k}"></p>`).join('');
$('#scales').innerHTML=Object.values(SC).map(v=>`<h3 style="margin-top:16px">${v[0]}：${v[1]}</h3><table><tbody>${v[2].map(b=>`<tr><th style="width:5em">${b[1]}</th><td>${b[2]}</td></tr>`).join('')}</tbody></table>`).join('');
const TXT={H:'高：必須採取改善措施，或寫明現行管制為何已足夠。',M:'中：應該採取改善措施，或說明理由。',L:'低：可以改善，但不強制。'};
const calc=()=>{for(const k in SC){cur[k]=+$('#r-'+k).value;$('#o-'+k).textContent=cur[k];$('#t-'+k).textContent=SC[k][2].find(b=>cur[k]>=b[0])[2]}
 const a=ap(cur.s,cur.o,cur.d);$('#r-rpn').textContent=cur.s*cur.o*cur.d;$('#r-eq').textContent=`${cur.s} × ${cur.o} × ${cur.d}，滿分 1000`;$('#r-ap').textContent=a;$('#r-ap').className='ap '+a;$('#r-txt').textContent=TXT[a]};
$('#sliders').oninput=calc;calc();
$$('[data-set]').forEach(b=>b.onclick=()=>{const v=b.dataset.set.split(',');['s','o','d'].forEach((k,i)=>$('#r-'+k).value=v[i]);calc();$('.calc').scrollIntoView({block:'center'})});
$('#aptable').innerHTML=`<table><thead><tr><th>S</th><th>O</th>${DB.map(d=>`<th>D ${d[0]}</th>`).join('')}</tr></thead><tbody>${AP.map(s=>s[2].map((r,i)=>`<tr>${i?'':`<th rowspan="5">${s[0]}</th>`}<td>${OB[i][0]}</td>${[...r].map(c=>`<td>${badge(c)}</td>`).join('')}</tr>`).join('')).join('')}</tbody></table>`;

/* ── 分析表 ── */
const KEY=CASE.key, HEAD=[CASE.stepName,'失效模式','失效影響','失效原因','現行管制','S','O','D','RPN','AP','改善措施','改後 S','改後 O','改後 D','改後 RPN','改後 AP'];
let rows; try{rows=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!Array.isArray(rows)||!rows.length)rows=demo();
let undo=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(rows))}catch{}};
const snap=()=>{undo.push(JSON.stringify(rows));if(undo.length>30)undo.shift()};
const rpn=(a,b,c)=>a&&b&&c?a*b*c:'';
const res=r=>({r1:rpn(r.s,r.o,r.d),a1:ap(r.s,r.o,r.d),r2:rpn(r.s2,r.o2,r.d2),a2:ap(r.s2,r.o2,r.d2)});
const LAB=Object.fromEntries(F.map((k,i)=>[k,[CASE.stepName,'失效模式','失效影響','失效原因','現行管制','S','O','D','改善措施','改後 S','改後 O','改後 D'][i]]));
const ta=(r,i,k)=>`<td><textarea id="c-${i}-${k}" data-i="${i}" data-k="${k}" aria-label="第 ${i+1} 列 ${LAB[k]}">${esc(r[k])}</textarea></td>`;
const se=(r,i,k,c='')=>`<td class="${c}"><select id="c-${i}-${k}" data-i="${i}" data-k="${k}" aria-label="第 ${i+1} 列 ${LAB[k]}"><option value="">–</option>${Array.from({length:10},(_,n)=>`<option${+r[k]===n+1?' selected':''}>${n+1}</option>`).join('')}</select></td>`;
$('#sheet thead').innerHTML=`<tr>${HEAD.map(h=>`<th scope="col">${h}</th>`).join('')}<th class="x">刪除</th></tr>`;
const totals=()=>{rows.forEach((r,i)=>{const v=res(r);$(`#n-${i}-r1`).textContent=v.r1||'–';$(`#n-${i}-a1`).innerHTML=badge(v.a1);$(`#n-${i}-r2`).textContent=v.r2||'–';$(`#n-${i}-a2`).innerHTML=badge(v.a2)});
 const c=(k,l)=>rows.filter(r=>res(r)[k]===l).length;
 $('#sum').innerHTML=`共 ${rows.length} 列。改善前 ${badge('H')} ${c('a1','H')} 項、${badge('M')} ${c('a1','M')} 項、${badge('L')} ${c('a1','L')} 項；改善後 ${badge('H')} ${c('a2','H')} 項、${badge('M')} ${c('a2','M')} 項、${badge('L')} ${c('a2','L')} 項。`;
 $('#b-undo').disabled=!undo.length};
const draw=()=>{$('#sheet tbody').innerHTML=rows.map((r,i)=>`<tr>${['step','mode','eff','cause','ctl'].map(k=>ta(r,i,k)).join('')}${['s','o','d'].map(k=>se(r,i,k)).join('')}<td class="n" id="n-${i}-r1"></td><td class="n" id="n-${i}-a1"></td>${ta(r,i,'act')}${['s2','o2','d2'].map(k=>se(r,i,k,'after')).join('')}<td class="n after" id="n-${i}-r2"></td><td class="n after" id="n-${i}-a2"></td><td class="x"><button class="btn" data-del="${i}" aria-label="刪除第 ${i+1} 列">刪除</button></td></tr>`).join('');totals()};
const change=f=>{snap();f();save();draw()};
let editing=null;
$('#sheet').addEventListener('focusin',()=>editing=null);
$('#sheet').addEventListener('input',e=>{const {i,k}=e.target.dataset;if(!k)return;if(editing!==e.target.id){snap();editing=e.target.id}
 rows[i][k]=e.target.tagName==='SELECT'?(+e.target.value||''):e.target.value;save();totals()});
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b)change(()=>{rows.splice(+b.dataset.del,1);if(!rows.length)rows=[empty()]})});
$('#b-add').onclick=()=>{change(()=>rows.push(empty()));$(`#c-${rows.length-1}-step`).focus()};
$('#b-sort').onclick=()=>change(()=>rows.sort((a,b)=>{const x=res(a),y=res(b),w={H:3,M:2,L:1,'':0};return w[y.a1]-w[x.a1]||(y.s||0)-(x.s||0)||(y.o||0)-(x.o||0)||(y.d||0)-(x.d||0)}));
$('#b-undo').onclick=()=>{if(undo.length){rows=JSON.parse(undo.pop());editing=null;save();draw()}};
$('#b-blank').onclick=()=>change(()=>rows=[empty(),empty(),empty()]);
$('#b-demo').onclick=()=>change(()=>rows=demo());
$('#b-print').onclick=()=>print();
$('#b-csv').onclick=()=>{const q=v=>{v=String(v);if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const out=[HEAD,...rows.map(r=>{const v=res(r);return [r.step,r.mode,r.eff,r.cause,r.ctl,r.s,r.o,r.d,v.r1,v.a1,r.act,r.s2,r.o2,r.d2,v.r2,v.a2]})].map(l=>l.map(q).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out],{type:'text/csv'}));a.download=CASE.key+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
draw();

/* ── 測驗 ── */
const Q=CASE.quiz;
let ans;
const score=()=>{const n=Object.keys(ans).length,k=Object.entries(ans).filter(([q,a])=>Q[q][2]===a).length;$('#q-score').textContent=n<Q.length?`已作答 ${n} / ${Q.length} 題`:`答對 ${k} / ${Q.length} 題。${k===Q.length?'全部正確！':'看看解說，再試一次。'}`};
const quiz=()=>{ans={};$('#qs').innerHTML=Q.map((q,i)=>`<fieldset><legend>${i+1}. ${q[0]}</legend><div>${q[1].map((o,j)=>`<button class="opt" data-q="${i}" data-a="${j}">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p></fieldset>`).join('');score()};
$('#qs').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const q=+b.dataset.q,a=+b.dataset.a,f=b.closest('fieldset');ans[q]=a;
 f.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(j===Q[q][2]){x.classList.add('ok');x.textContent='✓ '+x.textContent}else if(j===a){x.classList.add('no');x.textContent='✗ '+x.textContent}});
 f.querySelector('.why').textContent=(a===Q[q][2]?'答對了。':'不對。')+Q[q][3];score()};
$('#q-reset').onclick=()=>{quiz();$('#quiz').scrollIntoView()};
quiz();
}
