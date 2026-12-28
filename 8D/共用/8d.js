/* 8D 各案例共用的程式。各案例的內容寫在自己的 index.html 裡的 CASE。 */
const EightD=(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$$('.stack').forEach(t=>t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>c.dataset.l=t.rows[0].cells[i].textContent)));
const picker=(box,names,show,first)=>{const b=$(box),go=i=>{[...b.children].forEach((x,j)=>x.setAttribute('aria-pressed',i===j));show(i)};
 b.innerHTML=names.map((n,i)=>`<button class="btn" data-i="${i}">${n}</button>`).join('');b.onclick=e=>{const x=e.target.closest('button');if(x)go(+x.dataset.i)};go(first)};

/* ── 選擇題共用 ── */
const ask=(box,Q,done)=>{const a={};box.innerHTML=Q.map((q,i)=>`<fieldset><legend>${i+1}. ${q[0]}</legend><div>${q[1].map((o,j)=>`<button class="opt" data-q="${i}" data-a="${j}">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p></fieldset>`).join('');
 box.onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const q=+b.dataset.q,k=+b.dataset.a,f=b.closest('fieldset');a[q]=k;f.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(j===Q[q][2]){x.classList.add('ok');x.textContent='✓ '+x.textContent}else if(j===k){x.classList.add('no');x.textContent='✗ '+x.textContent}});f.querySelector('.why').textContent=(k===Q[q][2]?'答對了。':'再想想。')+Q[q][3];done&&done(a)}};

/* ── 首屏：案例走過九個步驟 ── */
const HL=['這一步要回答',CASE.team,'留下的證據'];
picker('#h-pick',CASE.steps.map(s=>s[0]),i=>$('#h-line').innerHTML=HL.map((l,j)=>`<div><dt>${l}</dt><dd>${CASE.steps[i][1][j]}</dd></div>`).join(''),0);

/* ── 線索比對 ── */
picker('#c-pick',CASE.suspects.map(s=>s[0]),i=>{const f=CASE.suspects[i][1],n=f.filter(x=>x[0]).length;
 $('#c-out').innerHTML=`<h3>${n===4?'四條線索都說得通，最值得優先驗證':`只符合 ${n} 條線索，先往後排`}</h3><ul class="facts">${f.map((x,j)=>`<li class="${x[0]?'':'bad'}"><b>${x[0]?'✓ 符合':'✗ 不合'}</b><b>${CASE.facts[j]}</b><span>${x[1]}</span></li>`).join('')}</ul>${n===4?'<p><strong>但是，說得通還不等於證實。</strong>'+CASE.confirm+'</p>':''}`},0);

/* ── 追問 5 Why ── */
const WHY=CASE.why;
let yt=0,ys=0;
const ydraw=()=>{const W=WHY[yt],end=ys===W.length;
 $('#y-list').innerHTML=W.slice(0,ys).map((w,i)=>`<li${i===W.length-1?' class="root"':''}><span>${i===0?'':'再問：'}${w[0]}</span><strong>${w[1][w[2]]}</strong>${i===W.length-1?'（根本原因）':''}</li>`).join('');
 $('#y-ask').innerHTML=end?'':`<h3>第 ${ys+1} 個為什麼：${W[ys][0]}</h3>${W[ys][1].map((o,j)=>`<button class="opt" data-j="${j}">${o}</button>`).join('')}`};
const ystart=i=>{yt=i;ys=0;ydraw();$('#y-fb').textContent='選出最有事實根據、可以繼續追下去的答案。'};
$('#y-ask').onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const w=WHY[yt][ys],j=+b.dataset.j;
 if(j===w[2]){ys++;ydraw();$('#y-fb').textContent='沒錯。'+w[3][j]+(ys===WHY[yt].length?(yt?' 兩條線都要有對策，才算完整。':' 別忘了再看另一條線。'):'');const n=$('#y-ask .opt');(n||$('#y-reset')).focus({preventScroll:true})}
 else{b.disabled=true;b.classList.add('no');b.textContent='✗ '+b.textContent;$('#y-fb').textContent='再想想。'+w[3][j]}};
picker('#y-pick',['為什麼會發生？','為什麼沒擋下來？'],ystart,0);
$('#y-reset').onclick=()=>ystart(yt);

/* ── 找問題（有這一節的案例才需要） ── */
if(CASE.docs){const D=CASE.docs,HINT=CASE.hint;
let hit;
const fno=()=>$('#f-no').textContent=`已找到 ${hit.size} / 5 個`;
const freset=()=>{hit=new Set();$('#docs').innerHTML=D.map((d,i)=>`<div class="doc"><h3>${d[0]}</h3>${d[1].map((l,j)=>`<button data-i="${i}" data-j="${j}">${l[0]}</button>`).join('')}</div>`).join('');$('#f-fb').textContent='點任何一行，看它有沒有問題。';$('#f-hint').disabled=false;fno()};
$('#docs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=D[b.dataset.i][1][b.dataset.j],k=l[1];
 if(k){const fresh=!hit.has(k);hit.add(k);if(fresh){b.classList.add('hit');b.prepend('✗ ')}
  $('#f-fb').textContent=(fresh?'找到了！':'')+l[2]+(hit.size===5?' 五個問題都找到了。':'');$('#f-hint').disabled=hit.size===5}
 else{b.classList.add('ok');$('#f-fb').textContent='這一行沒有問題。'+l[2]}fno()};
$('#f-hint').onclick=()=>{const k=[1,2,3,4,5].find(x=>!hit.has(x));if(k)$('#f-fb').textContent='提示：'+HINT[k-1]};
$('#f-reset').onclick=freset;freset();
}

/* ── 8D 報告：[欄位, 名稱, 提示, 是否要有數字] ── */
const KEY=CASE.key, demo=CASE.demo;
const F=[
 ['d0','D0 準備與緊急應變','有沒有立即危險？為什麼要開 8D？',0],
 ['d1','D1 團隊','負責人和成員的職稱、各自的任務',0],
 ['d2','D2 問題描述','什麼東西、什麼毛病、在哪裡、何時、多少',1],
 ['d3','D3 暫時圍堵','庫存、運送中、客戶端各有多少？怎麼處理？',1],
 ['d4a','D4 發生原因','為什麼會發生？怎麼驗證的？',0],
 ['d4b','D4 流出原因','為什麼沒有被擋下來？',0],
 ['d5','D5 永久對策','兩種原因各用什麼對策？試做結果如何？',0],
 ['d6','D6 執行與效果確認','何時實施？改善前後的數據是多少？',1],
 ['d7','D7 預防再發','更新哪些文件？推廣到哪些產品或產線？',0],
 ['d8','D8 肯定團隊與結案','怎麼分享經驗？客戶同意結案了嗎？',0]
];
const H=['part','cust','date'];
const VAGUE=/加強(注意|宣導|教育|管理)|(多加|請|小心)注意|小心作業|盡量|儘量|視情況|適當|隨時/, BLAME=/疏忽|疏失|粗心|不小心|不認真|人為(因素|錯誤|失誤)/;
const empty=()=>({part:'',cust:'',date:'',...Object.fromEntries(F.map(f=>[f[0],'']))});
const valid=s=>s&&H.every(k=>typeof s[k]==='string')&&F.every(f=>typeof s[f[0]]==='string');
let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!valid(st))st=demo();
let undo=[],editing=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>30)undo.shift()};
const check=f=>{const v=st[f[0]].trim(),out=[];if(!v)return ['還沒有填'];
 if(f[3]&&!/[0-9０-９]/.test(v))out.push('沒有數字，請補上數量、日期或量測結果');
 const m=v.match(VAGUE);if(m)out.push(`「${m[0]}」太模糊，請寫出具體做法`);
 const b=f[0].startsWith('d4')&&v.match(BLAME);if(b)out.push(`原因停在「${b[0]}」，請繼續追問制度的漏洞`);return out};
const totals=()=>{const c=F.map(check),bad=c.filter(x=>x.length).length,none=F.every(f=>!st[f[0]].trim());
 $('#sum').innerHTML=none?'<b>還沒有內容</b>先從 D2 問題描述開始寫，通常最容易。':bad?`<b>有 ${bad} 格需要修改</b>共 ${F.length} 格。看每一格的檢查說明。`:'<b>基本檢查全部通過</b>接著請團隊以外的人讀一遍，看他能不能看懂。';
 F.forEach((f,i)=>{const el=$('#k-'+f[0]);el.textContent=none?'':c[i].length?'檢查：'+c[i].join('；'):'✓ 通過';el.className='chk'+(!none&&c[i].length?' bad':'')});$('#b-undo').disabled=!undo.length};
$('#rep').innerHTML=F.map(f=>`<div><label for="c-${f[0]}"><b>${f[1]}</b><span>${f[2]}</span></label><textarea id="c-${f[0]}" data-k="${f[0]}" aria-describedby="k-${f[0]}"></textarea><p class="chk" id="k-${f[0]}"></p></div>`).join('');
const draw=()=>{H.forEach(k=>$('#w-'+k).value=st[k]);F.forEach(f=>$('#c-'+f[0]).value=st[f[0]]);totals()};
const change=f=>{snap();f();editing=null;save();draw()};
const edit=(t,k)=>{if(editing!==t.id){snap();editing=t.id}st[k]=t.value;save();totals()};
$('#work').addEventListener('focusin',()=>editing=null);
$('#rep').addEventListener('input',e=>edit(e.target,e.target.dataset.k));
H.forEach(k=>$('#w-'+k).addEventListener('input',e=>edit(e.target,k)));
$('#b-undo').onclick=()=>{if(undo.length){st=JSON.parse(undo.pop());editing=null;save();draw()}};
$('#b-blank').onclick=()=>change(()=>st=empty());
$('#b-demo').onclick=()=>change(()=>st=demo());
$('#b-print').onclick=()=>print();
$('#b-csv').onclick=()=>{const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const out=[['產品名稱',st.part],['客戶',st.cust],['發生日期',st.date],[],['步驟','內容','檢查'],...F.map(f=>[f[1],st[f[0]],check(f).join('；')||'通過'])].map(l=>l.map(q).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out],{type:'text/csv'}));a.download='8D報告.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
draw();

/* ── 測驗 ── */
const Q=CASE.quiz;
const score=a=>{const n=Object.keys(a).length,k=Object.entries(a).filter(([q,x])=>Q[q][2]===x).length;$('#q-score').textContent=n<Q.length?`已作答 ${n} / ${Q.length} 題`:`答對 ${k} / ${Q.length} 題。${k===Q.length?'全部正確！':'看看解說，再試一次。'}`};
const quiz=()=>{ask($('#qs'),Q,score);score({})};
$('#q-reset').onclick=()=>{quiz();$('#quiz').scrollIntoView()};
quiz();
return {$,ask,picker};
})();
