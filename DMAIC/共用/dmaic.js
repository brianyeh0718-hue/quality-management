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

/* 找碴。D：[段落名稱, [[句子, 問題編號（0 表示沒問題）, 解說]…]]；HINT 與 LINK（對應教學段落的 id）依問題編號排列 */
const finder=(D,HINT,LINK)=>{const N=HINT.length;let hit;
 const count=()=>{$('#f-no').textContent=`已找到 ${hit.size} / ${N} 句`;$('#f-hint').disabled=hit.size===N};
 const reset=()=>{hit=new Set();$('#f-fb').textContent='';
  $('#docs').innerHTML=`<h3>${$('#docs').dataset.title}</h3>`+D.map((d,i)=>{const L=d[1].map((l,j)=>`<li><p>${l[0]}</p><button class="btn" data-i="${i}" data-j="${j}" aria-label="這句有問題：${l[0]}">有問題</button><p class="ans" aria-live="polite"></p></li>`);return `<div class="part"><b>${d[0]}</b><ul>${(i%2?L.reverse():L).join('')}</ul></div>`}).join('');count()};
 $('#docs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=D[b.dataset.i][1][b.dataset.j],k=l[1],r=b.closest('li');b.disabled=true;r.className=k?'hit':'ok';
  r.querySelector('.ans').innerHTML=(k?'<b>找到了，這句有問題。</b>':'<b>這句沒有問題。</b>')+l[2]+(k?` <a class="in-text" href="#${LINK[k-1]}">複習：${$('#'+LINK[k-1]+' h2').textContent}</a>`:'');
  if(k)hit.add(k);count();$('#f-fb').textContent=hit.size===N?`${N} 句都找到了。這份報告要退回修改，改好再審查一次。`:''};
 $('#f-hint').onclick=()=>{const k=HINT.map((_,i)=>i+1).find(x=>!hit.has(x));if(k)$('#f-fb').textContent='提示：'+HINT[k-1]};
 $('#f-reset').onclick=reset;reset()};

/* ── 專案章程：[欄位, 名稱, 說明, 檢查（回傳提醒文字，空字串表示通過）] ── */
const num=v=>(v.match(/\d+(\.\d+)?/g)||[]).length, date=v=>/[月週周日季]|學期|\d\/\d/.test(v);
const CHARTER=[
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
/* 填寫表：預設是專案章程，也可以傳入其他欄位 */
const charter=(KEY,FILE,DEMO,F=CHARTER,DONE='請主管確認後，就能進入量測階段（Measure）。',OK='可以送審了')=>{
const demo=()=>({...DEMO}), blank=()=>Object.fromEntries(F.map(f=>[f[0],'']));
let st;try{st=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!st||!F.every(f=>typeof st[f[0]]==='string'))st=demo();
let undo=[],editing=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const snap=()=>{undo.push(JSON.stringify(st));if(undo.length>30)undo.shift()};
const check=()=>{let ok=0,bad=0;F.forEach(f=>{const v=st[f[0]].trim(),m=v?f[3](v):'還沒填寫',c=$('#k-'+f[0]);c.textContent=m||'✓ 看起來可以';c.className='chk'+(v&&m?' bad':'');if(!m)ok++;else if(v)bad++});
 $('#w-sum').innerHTML=`<b>${ok===F.length?OK:bad?`有 ${bad} 項要再想想`:'繼續填寫'}</b>完成 ${ok} / ${F.length} 項。${ok===F.length?DONE:''}`;$('#b-undo').disabled=!undo.length};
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

/* ══ Measure 階段加入 ══ */
/* 常態分布：cdf 為累積機率，inv 為反函數 */
const cdf=z=>{const t=1/(1+.2316419*Math.abs(z)),p=Math.exp(-z*z/2)/2.50662827463*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
const inv=p=>{let a=-6,b=6;for(let i=0;i<50;i++){const m=(a+b)/2;cdf(m)<p?a=m:b=m}return (a+b)/2};
/* 單選按鈕列：names 為按鈕文字，fn(i) 在選取時執行 */
const picks=(s,names,fn,first=0)=>{$(s).innerHTML=names.map((n,i)=>`<button class="btn" data-i="${i}">${n}</button>`).join('');
 const go=i=>{press(s+' button',b=>+b.dataset.i===i);fn(i)};$(s).onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};go(first)};
/* 橫條圖：每列 [名稱, 數值, 顯示文字, 是否強調] */
const bars=(s,R,max)=>$(s).innerHTML=R.map(r=>`<div class="${r[3]?'hot':''}"><dt>${r[0]}</dt><dd><i style="width:${r[1]/max*100}%"></i></dd><dd>${r[2]}</dd></div>`).join('');
/* 勾選表格列。R：[[各欄文字…], 是否應該選, 解說] */
const marker=(id,R,done)=>{const t=$('#'+id),H=[...t.tHead.rows[0].cells].map(c=>c.textContent),go=$('#'+id+'-go'),fb=$('#'+id+'-fb');let on;
 const reset=()=>{on=new Set();fb.textContent='';fb.className='fb';go.disabled=false;t.tBodies[0].innerHTML=R.map((r,i)=>`<tr>${r[0].map((c,j)=>j?`<td data-l="${H[j]}">${c}</td>`:`<th scope="row" data-l="${H[j]}">${c}</th>`).join('')}<td data-l="${H[r[0].length]}"><button class="btn" data-i="${i}" aria-pressed="false">選取</button></td></tr>`).join('')};
 t.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const i=+b.dataset.i;on.has(i)?on.delete(i):on.add(i);b.setAttribute('aria-pressed',on.has(i));b.textContent=on.has(i)?'已選':'選取'};
 go.onclick=()=>{let ok=0;R.forEach((r,i)=>{const right=on.has(i)===!!r[1];if(right)ok++;const b=t.querySelector(`[data-i="${i}"]`),w=right?(r[1]?'✓ 選對了':'✓ 答對了，這列不用選'):(r[1]?'✗ 漏選了，這列要選':'✗ 選錯了，這列不該選');b.closest('tr').className=right?'right':'wrong';b.outerHTML=`<b class="mk-tag">${w}</b><p class="mk">${r[2]}</p>`});
  const bad=R.length-ok;go.disabled=true;fb.className='fb '+(bad?'wrong':'right');fb.innerHTML=`<b>${bad?`✗ 答對 ${ok} 列，答錯 ${bad} 列`:`✓ 全部答對，共 ${ok} 列`}</b>${bad?'看看上面紅色的列，按「重新選擇」可以再試一次。<br>':''}${done}`};
 $('#'+id+'-reset').onclick=reset;reset()};
/* 數據收集計畫的欄位 */
const PLAN=[
 ['q','想回答的問題','收這些數據，是為了知道什麼？',v=>/[？?嗎]|多少|哪|是否/.test(v)?'':'寫成一個問題，會更清楚。'],
 ['y','主要指標','量什麼？單位是什麼？',v=>''],
 ['def','操作型定義','怎麼量，才會每個人都一樣？',v=>num(v)||/從[\s\S]*到/.test(v)?'':'還不夠清楚。寫出起點、終點或量測條件。'],
 ['strat','分層資料','同時記下什麼，之後才能分組比較？',v=>v.split(/[、，,。;；\n]/).filter(x=>x.trim()).length<2?'至少記下兩種，例如時間和地點。':''],
 ['src','來源和負責人','數據從哪裡來？由誰記錄？',v=>''],
 ['n','數量和期間','收多少？收多久？怎麼選？',v=>/客訴|挑選|方便|順手/.test(v)?'這樣選會有偏差。要全部收，或隨機抽。':num(v)?'':'還沒有數量或期間。'],
 ['msa','怎麼確認量得準','用什麼方法檢查量測系統？',v=>/應該沒|不用|沒問題|很準/.test(v)?'「覺得很準」不是證據。寫出檢查方法。':''],
 ['base','目前的基準','現況是多少？',v=>/因為|由於|原因是|造成/.test(v)?'這裡只寫現況。原因留到分析階段。':num(v)?'':'還沒有數字。'],
 ['upd','章程要更新什麼','新的事實和原本寫的一樣嗎？',v=>'']
];
const PLANDONE='可以帶著可信的基準，進入分析階段（Analyze）。';

/* ══ Analyze 階段加入 ══ */
/* 原因驗證表的欄位 */
const CAUSE=[
 ['prob','要解釋的問題','什麼問題？線索集中在哪裡？',v=>num(v)?'':'還沒有數字。把 Measure 的結果寫進來。'],
 ['list','可能的原因','團隊想到哪些？',v=>v.split(/[、，,。;；\n]/).filter(x=>x.trim()).length<3?'至少列出三個。只想到一個，容易太早下結論。':''],
 ['hyp','可驗證的假設','如果是真的，應該會看到什麼？',v=>/如果|若|假如/.test(v)?'':'還不能驗證。試試「如果……，那麼應該會看到……」。'],
 ['data','用什麼數據比較','比較哪幾組？結果如何？',v=>num(v)?'':'還沒有數字。'],
 ['out','排除了什麼','哪些原因沒有證據？為什麼？',v=>num(v)||/因為|（|\(|沒有|無法/.test(v)?'':'還沒寫為什麼可以排除。補上數據或理由。'],
 ['mix','怎麼排除其他影響','還有什麼會同時改變？怎麼分開看？',v=>''],
 ['root','根本原因','有證據，而且可以動手改',v=>/不小心|不用心|不認真|粗心|疏忽|偷懶|態度|忘記/.test(v)?'這是在責怪人。流程或規定缺了什麼？':/應該要|需要買|購買|建議/.test(v)?'好像寫了解法。這裡只寫原因。':''],
 ['conf','怎麼確認','改變原因，結果有跟著變嗎？',v=>/同意|經驗|覺得|應該沒/.test(v)&&!num(v)?'同意或經驗不是證據。寫出實驗或數據。':num(v)?'':'還沒有結果的數字。'],
 ['size','影響有多大','處理它，大約能改善多少？',v=>num(v)?'':'還沒有估計的數字。']
];
const CAUSEDONE='可以帶著確認過的原因，進入改善階段（Improve）。';
