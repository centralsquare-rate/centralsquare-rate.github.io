// ===== TETAPAN =====
const HQ='https://docs.google.com/spreadsheets/d/e/2PACX-1vQz9iqU5Q8pcCIL5QeqIZnzU_YYOEJe-gy9DWcV1k3pz0h39rcrktMSF5sGNeneRieGiphq6MjQkFip/pubhtml/sheet?headless=true&gid=0';
const SEMAK_SAAT=60;            // semak rate HQ setiap 60 saat
// nama, kod, unit, bendera, padanan nama dalam sheet HQ, nota tetap, unit untuk kira nota auto (unit / WE SELL)
const FX=[
['USD DOLLAR','USD','1','usd',/^USD? DOLLAR/,'100,50,20,10'],
['USD DOLLAR SMALL','USD','1','usd',/^USD? .*SMALL/,'1,2,5'],
['USD DOLLAR','USD','1','usd',/^USD? .*OLD/,'100 Old Notes'],
['STERLING POUND','GBP','1','gbp',/STERLING/],
['EURO','EUR','1','eur',/^EURO/],
['AUSTRALIAN DOLLAR','AUD','1','aud',/AUSTRALIA/],
['CANADIAN DOLLAR','CAD','1','cad',/CANAD/],
['NEW ZEALAND','NZD','1','nzd',/NEW ZEALAND/],
['SWISS FRANC','CHF','1','chf',/SWISS/],
['SINGAPORE DOLLAR','SGD','1','sgd',/SINGAPORE/],
['CHINESE RENMINBI','CNY','100','cny',/CHINESE|CHINA/],
['HONG KONG DOLLAR','HKD','100','hkd',/HONG KONG/],
['TAIWAN DOLLAR','TWD','100','twd',/TAIWAN/,0,100],
['INDIAN RUPEE','INR','100','inr',/^INDIA/,0,100],
['SAUDI RIYAL','SAR','100','sar',/SAUDI/],
['UAE DIRHAM','AED','100','aed',/AED|EMIRATES|UAE/],
['QATAR RIYAL','QAR','100','qar',/QATAR/],
['PHILIPPINE PESO','PHP','100','php',/PESO|PHILIPPINE/],
['THAI BAHT','THB','100','thb',/THAI/,0,100],
['TURKISH LIRA','TRY','100','try',/TURK/],
['JAPANESE YEN','JPY','10,000','jpy',/JAPAN/],
['KOREAN WON','KRW','1000','krw',/KOREA/],
['INDONESIA RUPIAH','IDR','1 JUTA','idr',/INDONESIA/,0,1e6],
['VIETNAMESE DONG','VND','1 JUTA','vnd',/VIETNAM/,0,1e6]];
const RM=[['INDONESIA','idr','(RM 241) 4332'],['BANGLADESH','bdt','ACCOUNT : 29.86\nPIN NO     : 29.74'],['NEPAL','npr','35.28'],['INDIA','inr','21.87'],['MYANMAR','mmk','ACCOUNT / MOBILE WALLET: 1072'],['THAILAND','thb','8.05'],['PHILIPPINES','php','15.23'],['SRI LANKA','lkr','79.05'],['PAKISTAN','pkr','65.59']];

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t};

function fit(){const k=Math.min(innerWidth/1080,innerHeight/1920);$('#stage').style.transform=`translate(${(innerWidth-1080*k)/2}px,${(innerHeight-1920*k)/2}px) scale(${k})`}
addEventListener('resize',fit);fit();
$$('[data-img]').forEach(e=>e.src=IMG[e.dataset.img]);$('#stage').style.backgroundImage=`url(${IMG.bg})`;

$('#fx tbody').innerHTML=FX.map(r=>`<tr><td class="c">${r[0]} <i>${r[5]?`(${r[5]})`:''}</i><img src="${IMG[r[3]]}" alt=""><td>${r[1]}<td>${r[2]}<td>-<td>-`).join('');
$('#rm tbody').innerHTML=RM.map(r=>`<tr><td class="c">${r[0]}<img class="${r[1]}" src="${IMG[r[1]]}" alt=""><td><pre></pre>`).join('');

// ===== REMITTANCE (ubah sendiri) =====
let remit=load('remit',{});
const rmVal=r=>remit[r[0]]??r[2];
function drawRm(){
  $$('#rm pre').forEach((p,i)=>setText(p,rmVal(RM[i])));
  const t=$('#rm');let z=1;t.style.setProperty('--z',1);
  while(t.offsetHeight>485&&z>.4){z-=.03;t.style.setProperty('--z',z)} // muatkan jika ada baris tambahan
}
function openEdit(){
  if($('#ed').open)return;
  $('#ed .rows').innerHTML=RM.map((r,i)=>`<label for="r${i}">${r[0]}</label><textarea id="r${i}" rows="1"></textarea>`).join('');
  RM.forEach((r,i)=>{const a=$('#r'+i);a.value=rmVal(r);a.rows=a.value.split('\n').length;a.oninput=()=>a.rows=a.value.split('\n').length});
  $('#msg').textContent='';$('#ed').showModal();
}
$('#ed form').onsubmit=e=>{e.preventDefault();
  const n={};RM.forEach((r,i)=>n[r[0]]=$('#r'+i).value.trim()||'-');
  if(!save('remit',n)){$('#msg').textContent='Browser tidak benarkan simpan. Jangan guna mod Incognito/InPrivate.';return}
  remit=n;drawRm();$('#ed').close()};
$('#batal').onclick=()=>$('#ed').close();
$('#rm').onclick=openEdit;
addEventListener('keydown',e=>{if(!$('#ed').open&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.toLowerCase()=='e'){e.preventDefault();openEdit()}});
drawRm();

// ===== MONEY EXCHANGE (ikut HQ) =====
const isNum=s=>/^[\d,]*\.?\d+$/.test(s), num=s=>+s.replace(/,/g,'');
function clean(s){if(/^N\/?A$/i.test(s))return'0.00';return !s||s[0]=='#'||/^loading/i.test(s)?'-':s}
function note(u,sell){ // sama kaedah seperti slide: unit / WE SELL, potong tanpa bundar
  if(!isNum(sell)||!num(sell))return'';
  const v=u/num(sell);return u>=1e6?`(${Math.floor(v+1e-9)})`:`(${(Math.floor(v*100+1e-7)/100).toFixed(2)})`}
function parse(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const rows=[...doc.querySelectorAll('tr')].map(tr=>{const o=[];for(const td of tr.querySelectorAll('td')){o.push(td.textContent.trim().replace(/\s+/g,' '));for(let i=1;i<td.colSpan;i++)o.push('')}return o});
  let h=-1,b=-1;rows.some((r,i)=>{const j=r.findIndex((c,k)=>/^BUY$/i.test(c)&&/^SELL$/i.test(r[k+1]||''));if(j>0){h=i;b=j;return true}});
  if(h<0)throw Error('Format sheet HQ berubah');
  const body=rows.slice(h+1);
  const out=FX.map(f=>{const r=body.find(r=>f[4].test((r[b-1]||'').toUpperCase()));return r?[clean(r[b]),clean(r[b+1]||'')]:['-','-']});
  if(out.filter(o=>isNum(o[0])&&num(o[0])>0).length<FX.length*.75)throw Error('Rate HQ tidak lengkap');
  return out}
function drawFx(v){$$('#fx tbody tr').forEach((tr,i)=>{const c=tr.children;setText(c[3],v[i][0]);setText(c[4],v[i][1]);if(FX[i][6])setText(c[0].querySelector('i'),note(FX[i][6],v[i][1]))})}
let last=load('fx',null),stampAt=last?last.at:0,okAt=0,busy=false; // guna rate terakhir yang disimpan sementara menunggu HQ
if(last&&last.v.length==FX.length)drawFx(last.v);else last=null;
function drawStamp(){
  const bad=Date.now()-okAt>5*60e3&&booted, el=$('#upd');
  const at=bad?(last?.at||0):stampAt;let s='';
  if(at){const d=new Date(at),p=n=>String(n).padStart(2,'0');s=`${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours()%12||12)}:${p(d.getMinutes())} ${d.getHours()<12?'AM':'PM'}`}
  el.classList.toggle('bad',bad);setText(el,bad?`HQ OFFLINE${s?' - RATE '+s:''}`:s&&`UPDATED: ${s}`)}
let booted=false;
async function ambil(){ // jalan 1: melalui server.ps1 di PC ini. jalan 2: browser terus ke Google
  const err=[];
  for(const u of location.hostname=='localhost'?['/hq',HQ]:[HQ]){
    try{const r=await fetch(u,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(25000)});
      if(!r.ok)throw Error('HTTP '+r.status+' '+(u=='/hq'?(await r.text()).slice(0,160):''));
      return parse(await r.text())}
    catch(e){err.push((u=='/hq'?'PC: ':'Browser: ')+e.message)}
  }
  throw Error(err.join(' | '))}
function amaran(tajuk,isi){$('#warn').hidden=!tajuk;setText($('#warn b'),tajuk||'');setText($('#warn span'),isi||'')}
async function tick(){
  if(busy)return;busy=true;
  try{
    const v=await ambil(),now=Date.now();
    const changed=!last||JSON.stringify(v)!=JSON.stringify(last.v);
    // masa & tarikh dikemas kini bila rate berubah, bila board dibuka, dan setiap 1 jam
    if(changed||!okAt||Math.floor(now/36e5)!=Math.floor(stampAt/36e5))stampAt=now;
    drawFx(v);okAt=now;last={v,at:now};save('fx',last);amaran();
  }catch(e){console.warn('HQ:',e.message);if(!last)amaran('RATE HQ BELUM DAPAT DIBACA','Semak internet PC ini. Board cuba semula setiap 1 minit. Sebab: '+e.message)}
  finally{busy=false;booted=true;drawStamp()}
}
if(location.protocol=='file:'){
  amaran('SALAH FAIL DIBUKA','Tutup halaman ini, kemudian buka link web rate board.');
  // jika server sudah berjalan, terus pindah ke board yang betul
  fetch('http://localhost:8073/',{mode:'no-cors'}).then(()=>location.replace('http://localhost:8073/')).catch(()=>{})}
else{tick();setInterval(tick,SEMAK_SAAT*1000);addEventListener('online',tick)}
// elak skrin tidur (jika browser menyokong)
const wake=()=>{if(document.visibilityState=='visible')navigator.wakeLock?.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',wake);wake();
