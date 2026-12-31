/* DMAIC 五個階段共用的小工具 */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const press=(s,f)=>$$(s).forEach(b=>b.setAttribute('aria-pressed',!!f(b)));

/* 手機版表格：把欄名放到每一格前面 */
$$('.stack').forEach(t=>t.querySelectorAll('tbody tr').forEach(r=>[...r.children].forEach((c,i)=>c.dataset.l=t.rows[0].cells[i].textContent)));

/* 選擇題。Q 的每一題：[題目, 選項, 正解索引, 解說] */
const ask=(box,Q,done)=>{const a={};box.innerHTML=Q.map((q,i)=>`<fieldset><legend>${q[0]}</legend><div>${q[1].map((o,j)=>`<button class="opt" data-q="${i}" data-a="${j}">${o}</button>`).join('')}</div><p class="why" aria-live="polite"></p></fieldset>`).join('');
 box.onclick=e=>{const b=e.target.closest('.opt');if(!b||b.disabled)return;const q=+b.dataset.q,k=+b.dataset.a,f=b.closest('fieldset');a[q]=k;
  f.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(j===Q[q][2]){x.classList.add('ok');x.textContent='✓ '+x.textContent}else if(j===k){x.classList.add('no');x.textContent='✗ '+x.textContent}});
  f.querySelector('.why').textContent=(k===Q[q][2]?'判斷正確。':'再想想。')+Q[q][3];done&&done(a);turn(at)};
 /* 一次只顯示一題 */
 let at=0;const fs=[...box.querySelectorAll('fieldset')],nav=document.createElement('div');nav.className='pager';
 nav.innerHTML='<button class="btn" data-go="-1">上一題</button><button class="btn main" data-go="1">下一題</button><span aria-live="polite"></span>';box.append(nav);
 const [prev,next]=nav.querySelectorAll('button');
 const turn=i=>{at=i;fs.forEach((f,j)=>f.hidden=j!==i);prev.disabled=!i;next.disabled=i===fs.length-1;nav.querySelector('span').textContent=`第 ${i+1} / ${fs.length} 題，已作答 ${Object.keys(a).length} 題`};
 nav.onclick=e=>{const b=e.target.closest('button');if(b)turn(at+ +b.dataset.go)};turn(0)};

/* 找碴。D：[文件名稱, [[文字, 問題編號（0 表示沒問題）, 解說]…]]；HINT 依問題編號排列 */
const finder=(D,HINT)=>{const N=HINT.length;
let hit;
const fno=()=>$('#f-no').textContent=`已找到 ${hit.size} / ${N} 個`;
const freset=()=>{hit=new Set();$('#docs').innerHTML=D.map((d,i)=>`<div class="doc"><h3>${d[0]}</h3>${d[1].map((l,j)=>`<button data-i="${i}" data-j="${j}">${l[0]}</button>`).join('')}</div>`).join('');$('#f-fb').textContent='點任何一行，看它有沒有問題。';$('#f-hint').disabled=false;fno()};
$('#docs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=D[b.dataset.i][1][b.dataset.j],k=l[1];
 if(k){if(!hit.has(k)){hit.add(k);b.classList.add('hit');b.prepend('✗ ')}$('#f-fb').textContent='找到了！'+l[2]+(hit.size===N?' 全部都找到了，退回修改後再審查一次。':'');$('#f-hint').disabled=hit.size===N}
 else{b.classList.add('ok');$('#f-fb').textContent='這一行沒有問題。'+l[2]}fno()};
$('#f-hint').onclick=()=>{const k=HINT.map((_,i)=>i+1).find(x=>!hit.has(x));if(k)$('#f-fb').textContent='提示：'+HINT[k-1]};
$('#f-reset').onclick=freset;
freset();
};

/* ── 專案章程：[欄位, 名稱, 說明, 檢查（回傳提醒文字，空字串表示通過）] ── */
const num=v=>(v.match(/\d+(\.\d+)?/g)||[]).length, date=v=>/[月週周日季]|學期|\d\/\d/.test(v);
const F=[
 ['name','專案名稱','看到名稱就知道要改善什麼',v=>''],
 ['why','為什麼現在要做','不處理會損失什麼？',v=>''],
 ['prob','問題陳述','什麼問題、在哪裡、何時、多嚴重',v=>/因為|由於|原因是|都怪/.test(v)?'好像寫了原因。有證據了嗎？':/應該要|需要買|需要增加|必須|建議/.test(v)?'好像寫了解法。先只寫問題。':!num(v)?'還沒有數字：多常發生？多嚴重？':''],
 ['ctq','顧客與 CTQ','誰在意？怎麼量？多少才合格？',v=>num(v)?'':'還沒有合格的數字。'],
 ['scope','流程範圍','從哪一步開始，到哪一步結束',v=>/從[\s\S]*到|起點[\s\S]*終點/.test(v)?'':'寫成「從……到……」，說清楚起點和終點。'],
 ['out','不包含什麼','先說好這次不處理的部分',v=>''],
 ['goal','目標','從多少到多少，什麼時候完成',v=>num(v)<2?'要有現況和目標兩個數字。':!date(v)?'還沒有完成期限。':''],
 ['guard','不能變差的指標','改善時要一起注意什麼副作用',v=>''],
 ['team','團隊','支持者、負責人、流程負責人、成員',v=>v.split(/[、，,。;；\n]/).filter(x=>x.trim()).length<2?'只有一個人嗎？找現場的人一起做。':''],
 ['plan','時程','五個階段各在什麼時候完成',v=>date(v)?'':'還沒有日期。']
];
const charter=(KEY,FILE,DEMO)=>{
const demo=()=>({...DEMO}), blank=()=>Object.fromEntries(F.map(f=>[f[0],'']));
let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!st||!F.every(f=>typeof st[f[0]]==='string'))st=demo();
let undo=[],editing=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>30)undo.shift()};
const check=()=>{let ok=0,bad=0;F.forEach(f=>{const v=st[f[0]].trim(),m=v?f[3](v):'還沒填寫',c=$('#k-'+f[0]);c.textContent=m||'✓ 看起來可以';c.className='chk'+(v&&m?' bad':'');if(!m)ok++;else if(v)bad++});
 $('#w-sum').innerHTML=`<b>${ok===F.length?'可以送審了':bad?`有 ${bad} 項要再想想`:'繼續填寫'}</b>完成 ${ok} / ${F.length} 項。${ok===F.length?'請主管確認後，就能進入量測階段（Measure）。':''}`;$('#b-undo').disabled=!undo.length};
$('#rep').innerHTML=F.map(f=>`<div><label for="w-${f[0]}"><b>${f[1]}</b><span>${f[2]}</span></label><textarea id="w-${f[0]}" data-k="${f[0]}" aria-describedby="k-${f[0]}"></textarea><p class="chk" id="k-${f[0]}"></p></div>`).join('');
const draw=()=>{F.forEach(f=>$('#w-'+f[0]).value=st[f[0]]);check()};
const change=n=>{snap();st=n;editing=null;save();draw()};
$('#rep').addEventListener('focusin',()=>editing=null);
$('#rep').addEventListener('input',e=>{const k=e.target.dataset.k;if(editing!==k){snap();editing=k}st[k]=e.target.value;save();check()});
$('#b-undo').onclick=()=>{if(undo.length){st=JSON.parse(undo.pop());editing=null;save();draw()}};
$('#b-blank').onclick=()=>change(blank());
$('#b-demo').onclick=()=>change(demo());
$('#b-print').onclick=()=>print();
$('#b-csv').onclick=()=>{const q=v=>{if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const out=[['項目','內容'],...F.map(f=>[f[1],st[f[0]]])].map(l=>l.map(q).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out],{type:'text/csv'}));a.download=FILE;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
draw();
};

/* 測驗（計分） */
const exam=Q=>{
const score=a=>{const n=Object.keys(a).length,k=Object.entries(a).filter(([q,x])=>Q[q][2]===x).length;$('#q-score').textContent=n<Q.length?`已作答 ${n} / ${Q.length} 題`:`答對 ${k} / ${Q.length} 題。${k===Q.length?'全部正確！':'看看解說，再試一次。'}`};
const quiz=()=>{ask($('#qs'),Q,score);score({})};
$('#q-reset').onclick=()=>{quiz();$('#quiz').scrollIntoView()};
quiz();
};

/* 案例頁首屏：依序看六件事。每一項：[名稱, 要回答的問題, 怎麼做, 產出] */
const steps=(S,who)=>{$('#h-pick').innerHTML=S.map((x,i)=>`<button class="btn" data-i="${i}">${i+1} ${x[0]}</button>`).join('');
 const go=i=>{press('#h-pick button',b=>+b.dataset.i===i);$('#h-line').innerHTML=['要回答的問題',who,'完成後會有'].map((t,j)=>`<div><dt>${t}</dt><dd>${S[i][j+1]}</dd></div>`).join('')};
 $('#h-pick').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};go(0)};
