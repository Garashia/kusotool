(()=>{
'use strict';
const E=window.KusoEngine,$=id=>document.getElementById(id),log=$('log'),input=$('command'),quick=$('quick'),storeKey='kusotool.v2';
let state=E.empty(),history=[],cursor=0,started=Date.now(),sound=false,audio,cwd='/evidence',collection={},slots=Object.create(null),commands=0,galleryPage=0;
const slotName=/^[a-zA-Z0-9_-]{1,20}$/,slotLimit=30;
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
function validRoute(route){
 return Array.isArray(route)&&route.length<E.stages.length&&
  route.every((n,i)=>Number.isInteger(n)&&n>=0&&n<E.stages[i].choices.length);
}
let storageReadable=true;
function storageRead(){
 try{
  const raw=localStorage.getItem(storeKey);
  if(raw===null)return;
  const data=JSON.parse(raw);
  if(!isRecord(data)){storageReadable=false;return}
  if(isRecord(data.collection))collection=data.collection;
  if(!isRecord(data.slots))return;
  // JSON.parse returns an ordinary object. Copy only valid pre-ending routes.
  let count=0;
  for(const [name,route] of Object.entries(data.slots)){
   if(!slotName.test(name)||!validRoute(route))continue;
   slots[name]=route;
   if(++count===slotLimit)break;
  }
 }catch{
  // Never replace an unreadable collection with an empty one.
  storageReadable=false;
 }
}
function storageWrite(){if(!storageReadable)return false;try{localStorage.setItem(storeKey,JSON.stringify({collection,slots}));return true}catch{return false}}
function print(text='',style=''){const e=document.createElement('div');e.className='line '+(text?style:'blank');e.textContent=text;log.append(e);while(log.childElementCount>500)log.firstChild.remove();log.scrollTop=log.scrollHeight}
const lines=(a,style='')=>a.forEach(v=>Array.isArray(v)?print(...v):print(v,style));
function beep(freq=340){if(!sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.1)}catch{}}
function stage(){return E.stages[state.choices.length]||null}
function setCwd(){cwd=stage()?.dir||'/';$('cwd').textContent=cwd;}
function updateMetric(id,v){$(id).textContent=v+'%';$(id+'-bar').style.width=v+'%';}
function sync(){
 const n=state.choices.length, current=stage(), ending=E.ending(state);
 $('progress').textContent=n+' / 4';$('session-state').textContent=ending?'◆ TIMELINE CLOSED':'● SESSION ACTIVE';
 $('objective').textContent=current?current.title:'END / #'+ending.id;
 $('objective-detail').textContent=current?current.intro:ending.tone+' / '+ending.title;
 $('route-code').textContent=state.choices.join('')+'·'.repeat(4-n);
 for(let i=0;i<4;i++){const step=$('step-'+i),done=i<n;step.classList.toggle('done',done);step.firstElementChild.textContent=done?'[✓]':i===n?'[>]':'[ ]';step.lastElementChild.textContent=done?E.stages[i].choices[state.choices[i]].label:E.stages[i].title.slice(5)}
 updateMetric('care',state.metrics[0]);updateMetric('entropy',state.metrics[1]);updateMetric('hope',state.metrics[2]);
 $('collected').textContent=Object.keys(collection).length.toLocaleString('ja-JP')+' / 10,000';
 $('choice-title').textContent=current?'OPTIONS / '+current.cmd.toUpperCase():'TIMELINE CLOSED';
 quick.replaceChildren();
 if(current){current.choices.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='option';b.title=c.lead;b.setAttribute('aria-label',current.cmd+' '+c.key+'：'+c.label);b.textContent=String(i).padStart(2,'0')+'  '+c.label;const sub=document.createElement('span');sub.textContent=current.cmd+' '+c.key;b.append(sub);b.addEventListener('click',()=>run(current.cmd+' '+c.key));quick.append(b)})}
 else for(const key of ['reboot','collection','route','status']){const b=document.createElement('button');b.type='button';b.className='option';b.textContent=key;b.addEventListener('click',()=>run(key));quick.append(b)}
}
function present(){
 let s=stage();
 if(s){print();print('══════ '+s.title+' ══════','ok');print(s.intro);if(state.choices.length){const previous=E.stages[state.choices.length-1].choices[state.choices.at(-1)];print('前の処理：'+previous.label+' / 続行可能な分岐：10','dim')}print('ls / options / cat <file>  または下の選択肢。','dim')}
 else finish()
}
function boot(){
 state=E.empty();history=[];cursor=0;commands=0;started=Date.now();input.value='';log.replaceChildren();setCwd();
 lines([['[ OK ] KUSO OS kernel v2.0.0','dim'],['[ OK ] 10,000通りの時空線をマウント','dim'],['[WARN] 冷蔵庫からプリンが消失。因果関係が破損しました。','warn'],'','【極秘】 OPERATION : PUDDING / 裂けた冷蔵庫','同じ事件に、10種類の真実がある。','4つの決定で世界が確定する。','help でコマンド、collection で回収した結末。']);present();sync()
}
function finish(){
 const end=E.ending(state);if(!end)return;
 const was=Boolean(collection[end.id]);collection[end.id]={at:collection[end.id]?.at||Date.now(),visits:(collection[end.id]?.visits||0)+1};
 const saved=storageWrite();
 lines(['',['══════════ TIMELINE CLOSED ══════════','ok'],['ENDING #'+end.id+'  /  '+end.tone,'ok'],end.title,'',...end.paragraphs,'',[(was?'REVISITED':'NEW ENDING')+'  //  '+Object.keys(collection).length+' / 10,000','ok'],[saved?'収集記録を保存しました。':'この環境では収集記録を永続保存できません。','dim'],'reboot で別の時空線へ。collection で収集記録。']);
 beep(640);
}
function choose(key){
 const s=stage();if(!s){print('既に確定した時空線です。reboot で再起動。','warn');return}
 const index=/^[0-9]$/.test(key)?Number(key):s.choices.findIndex(c=>c.key===key);const next=E.pick(state,index);
 if(!next){print('選択肢がありません。options で一覧を表示。','warn');return}
 const c=s.choices[index];state=next;lines([c.after,['COMMIT '+String(index).padStart(2,'0')+' :: '+c.key,'ok']]);setCwd();present();sync();
}
function options(){const s=stage();return s?s.choices.map((c,i)=>i+'  '+s.cmd+' '+c.key+'  // '+c.label+' — '+c.lead):['この時空線は終了しています。reboot で別の道へ。']}
function route(){return ['ROUTE / '+state.choices.join('')+'·'.repeat(4-state.choices.length),...state.choices.map((n,i)=>E.stages[i].cmd+' '+E.stages[i].choices[n].key+'  // '+E.stages[i].choices[n].label), '未選択：'+(4-state.choices.length)]}
function stat(){return ['時空線：'+state.choices.join('')+'·'.repeat(4-state.choices.length),'思いやり：'+state.metrics[0]+'%','因果の混沌：'+state.metrics[1]+'%','希望：'+state.metrics[2]+'%','結末回収：'+Object.keys(collection).length+'/10000','コマンド数：'+commands]}
const help=[
 'KUSO SHELL — READ / FILTER / COMMIT',
 'options          現在の10択',
 'trace / verdict / apply / exit  各段階の決定（例: trace self）',
 'choose <0-9|key>  現在の選択を実行',
 'ls [dir]         仮想ファイル一覧',
 'pwd / cd <dir>   仮想作業ディレクトリ',
 'cat <file>       記録を読む',
 'grep <text> <file>  記録の行検索',
 'tree             全仮想ディレクトリ',
 'PIPE: cat memo.txt | grep 署名 / ls | wc',
 'status / route / history  状態・選択・履歴',
 'bookmark <name>  分岐点を保存',
 'restore <name>   保存した分岐へ戻る',
 'slots            保存済み分岐点',
 'undo             直前の選択を取り消す（終了前）',
 'collection       エンディング図鑑',
 'clear / reboot   画面消去 / 新しい周回',
 '隠しコマンド：いくつかある。'
];
function resolvePath(path){const parts=(path.startsWith('/')?path:cwd+'/'+path).split('/'),out=[];for(const p of parts){if(!p||p==='.')continue;if(p==='..')out.pop();else out.push(p)}return '/'+out.join('/')}
function readFile(path){if(!path)return null;const full=resolvePath(path);const all=E.listFiles();return Object.hasOwn(all,full)?all[full]:null}
function existsDir(path){return path==='/'||E.ls(path,state.choices.length).length>0}
function parse(raw){return (raw.match(/"[^"]*"|'[^']*'|[^\s]+/g)||[]).map(v=>v.replace(/^(['"])(.*)\1$/,'$2'))}
function pipeParts(raw){let quote='',parts=[],buf='';for(const char of raw){if(quote){buf+=char;if(char===quote)quote=''}else if(char==='"'||char==="'"){quote=char;buf+=char}else if(char==='|'){parts.push(buf.trim());buf=''}else buf+=char}parts.push(buf.trim());return parts}
function readOnly(cmd,args,data){
 const arg=args.join(' ');
 if(cmd==='help'||cmd==='man')return help;
 if(cmd==='options')return options();
 if(cmd==='status')return stat();
 if(cmd==='route')return route();
 if(cmd==='history')return history.slice(-40).map((v,i)=>String(Math.max(1,history.length-39)+i)+' '+v);
 if(cmd==='pwd')return [cwd];
 if(cmd==='ls')return E.ls(arg?resolvePath(arg):cwd,state.choices.length);
 if(cmd==='tree')return Object.keys(E.listFiles()).sort();
 if(cmd==='cat'){const s=readFile(arg);if(s===null)return ['cat: ファイルが見つかりません。'];return s.split('\n')}
 if(cmd==='grep'){const pattern=args[0]||'';if(data===null){const s=readFile(args.slice(1).join(' '));if(s===null)return ['grep: ファイルが見つかりません。'];data=s.split('\n')}return data.filter(line=>line.includes(pattern))}
 if(cmd==='wc')return ['lines: '+(data?data.length:0)];
 if(cmd==='head')return (data||[]).slice(0,Math.max(0,Math.min(100,Number(args[0])||5)));
 if(cmd==='tail')return (data||[]).slice(-Math.max(1,Math.min(100,Number(args[0])||5)));
 if(cmd==='sort')return [...(data||[])].sort();
 if(cmd==='uniq')return [...new Set(data||[])];
 if(cmd==='echo')return [arg];
 return null
}
function run(raw){
 raw=raw.trim();if(!raw)return;input.value='';history.push(raw);cursor=history.length;commands++;print('kuso@local:'+cwd+'$ '+raw,'cmd');beep();
 const parts=pipeParts(raw),[cmd0,...args]=parse(parts[0]),cmd=(cmd0||'').toLowerCase(),arg=args.join(' ');
 if(parts.length>1){let data=null;for(const part of parts){const [c,...a]=parse(part);data=readOnly((c||'').toLowerCase(),a,data);if(data===null){print('pipe: 読み取り系コマンドだけを接続できます。','warn');return}}lines(data.length?data:['(出力なし)'],'dim');return}
 const out=readOnly(cmd,args,null);if(out!==null){lines(out.length?out:['(出力なし)']);return;}
 const s=stage();
 if(E.stages.some(x=>x.cmd===cmd)||cmd==='choose'){
  if(!s){print('この時空線は閉じています。reboot で新規実行。','warn');return}
  if(cmd!=='choose'&&cmd!==s.cmd){print('現在の処理は '+s.cmd+' です。options で確認。','warn');return}
  if(!arg){lines(options());return}
  choose(arg);return
 }
 switch(cmd){
 case 'cd':{const next=resolvePath(arg||'/');if(!existsDir(next)){print('cd: ディレクトリがありません。','warn');break}cwd=next;$('cwd').textContent=cwd;print(cwd);break}
 case 'scan':print('旧コマンド互換モード：10の記録を検出しました。trace または options を実行。');lines(options());break
 case 'bookmark':case 'save':{
  if(!slotName.test(arg)){print('bookmark <名前> （半角英数字・_・- の1〜20文字）','warn');break}
  if(state.choices.length===E.stages.length){print('終了前の分岐点を保存してください。','warn');break}
  if(!Object.hasOwn(slots,arg)&&Object.keys(slots).length>=slotLimit){
   print('分岐点は'+slotLimit+'個まで。既存の名前は上書きできます。','warn');break
  }
  slots[arg]=[...state.choices];
  print('分岐点 '+arg+' を '+(storageWrite()?'保存':'このセッションに保存')+'しました。','ok');
  break
 }
 case 'restore':case 'load':{
  if(!Object.hasOwn(slots,arg)){print('保存した分岐点がありません。','warn');break}
  try{state=E.replay(slots[arg])}catch{print('分岐点が破損しています。','warn');break}
  setCwd();print('復元：'+arg,'ok');present();sync();break
 }
 case 'slots':{
  const rows=Object.entries(slots).map(([k,v])=>k+' : '+v.join('')+'·'.repeat(E.stages.length-v.length));
  lines(rows.length?rows:['保存なし。bookmark <name>']);break
 }
 case 'undo':if(!s||!state.choices.length){print('取り消せる選択がありません。','warn');break}state=E.replay(state.choices.slice(0,-1));setCwd();print('直前の決定をロールバックしました。','ok');present();sync();break;
 case 'whoami':print('冷蔵庫の所有者。現実の所有権は確認不能。');break;
 case 'sudo':print('権限昇格に失敗：宇宙の管理者は退勤しました。','warn');break;
 case 'rm':print('削除拒否：黒歴史は読み取り専用です。','warn');break;
 case 'ping':print('PONG: 冷蔵庫は冷たいだけで、返事はありません。');break;
 case 'fortune':print(['明日、スプーンが見つかる。','大丈夫。少なくとも冷蔵庫は動いている。','諸行無常。プリンは有限。'][Math.floor(Math.random()*3)]);break;
 case 'hack':print('対象：日常。脆弱性：空腹。パッチ：未定。');break;
 case 'date':print(new Date().toLocaleString('ja-JP'));break;
 case 'clear':log.replaceChildren();break;
 case 'collection':case 'gallery':openGallery();break;
 case 'reboot':boot();break;
 default:print(cmd+': コマンドが見つかりません。help を実行。','warn');
 }}
function galleryData(){let filter=$('gallery-tone').value,query=$('gallery-search').value.trim().toLowerCase();return Object.keys(collection).filter(id=>/^\d{4}$/.test(id)).sort().map(id=>E.ending(E.replay(id.split('').map(Number)))).filter(e=>(!filter||filter===e.tone)&&(!query||('#'+e.id+' '+e.title+' '+e.tone).toLowerCase().includes(query)))}
function renderGallery(){
 const data=galleryData(),pages=Math.max(1,Math.ceil(data.length/12));galleryPage=Math.min(Math.max(0,galleryPage),pages-1);
 $('gallery-count').textContent=Object.keys(collection).length.toLocaleString()+' / 10,000 回収 · '+data.length+'件ヒット';
 const area=$('gallery-list');area.replaceChildren();
 if(!data.length){const e=document.createElement('p');e.className='note';e.textContent='まだ結末がありません。4つの選択を完了すると登録されます。';area.append(e)}
 for(const item of data.slice(galleryPage*12,galleryPage*12+12)){const el=document.createElement('button');el.className='ending-card';el.type='button';el.textContent='#'+item.id+' / '+item.tone;const label=document.createElement('span');label.textContent=item.title;el.append(label);el.addEventListener('click',()=>{$('ending-detail').textContent='ENDING #'+item.id+' / '+item.tone+'\n'+item.title+'\n\n'+item.paragraphs.join('\n\n')});area.append(el)}
 $('gallery-page').textContent=(galleryPage+1)+' / '+pages;$('gallery-prev').disabled=galleryPage===0;$('gallery-next').disabled=galleryPage+1>=pages
}
function openGallery(){galleryPage=0;$('gallery-search').value='';$('gallery-tone').value='';$('ending-detail').textContent='回収済みの結末を選ぶと本文を閲覧できます。';renderGallery();if(!$('gallery').open)$('gallery').showModal()}
$('gallery-open').addEventListener('click',openGallery);
$('gallery-close').addEventListener('click',()=>$('gallery').close());
$('gallery-search').addEventListener('input',()=>{galleryPage=0;renderGallery()});
$('gallery-tone').addEventListener('change',()=>{galleryPage=0;renderGallery()});
$('gallery-prev').addEventListener('click',()=>{galleryPage--;renderGallery()});
$('gallery-next').addEventListener('click',()=>{galleryPage++;renderGallery()});
$('command-form').addEventListener('submit',e=>{e.preventDefault();run(input.value)});
input.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();cursor=Math.max(0,cursor-1);input.value=history[cursor]||''}else if(e.key==='ArrowDown'){e.preventDefault();cursor=Math.min(history.length,cursor+1);input.value=history[cursor]||''}else if(e.key==='Tab'&&input.value.trim()){const s=stage(),matches=[...new Set([...help.map(l=>l.split(/\s/)[0]),...(s?s.choices.map(c=>s.cmd+' '+c.key):[])])].filter(v=>v.startsWith(input.value.toLowerCase()));if(matches.length===1){e.preventDefault();input.value=matches[0]}}});
$('restart').addEventListener('click',()=>{if(confirm('新しい周回を開始しますか？ 図鑑と分岐点は残ります。'))boot()});
$('sound').addEventListener('click',()=>{sound=!sound;$('sound').textContent='音：'+(sound?'ON':'OFF');$('sound').setAttribute('aria-pressed',String(sound));beep(520)});
function tick(){$('clock').textContent=new Date().toLocaleTimeString('ja-JP',{hour12:false});$('elapsed').textContent=Math.floor((Date.now()-started)/1000)+'s'}
storageRead();boot();tick();setInterval(tick,1000);
})();
