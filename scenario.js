/* KUSO OS 2 — deterministic, composable narrative kernel. */
(function(root){
'use strict';
const opt=(key,label,lead,after,ending,delta)=>({key,label,lead,after,ending,delta});
const stages=[
 {cmd:'trace',title:'01 / 犯人の追跡',dir:'/evidence',intro:'冷蔵庫OSから10通の矛盾した記録が復元された。どの時空線を追跡する？',choices:[
 opt('self','昨日の自分','指紋が自分と一致する。','監視ログには、昨日のあなたがプリンを飲み込む姿。今日のあなたはなぜか被害者ヅラだ。','犯人は昨日の自分だった。', [0,0,2]),
 opt('cat','猫の足跡','足跡の鑑定結果：肉球。','猫は黙秘権を行使し、あなたのキーボードに寝転んだ。尻尾にカラメル。','猫がすべてを見ていた。', [2,-1,0]),
 opt('bot','冷蔵庫OS','庫内温度の履歴に異常な感情値。','冷蔵庫が「初めて甘さを知った」と告白。冷却装置に消化器はない。','冷蔵庫が空腹を覚えた。', [1,2,0]),
 opt('shadow','別世界のあなた','鏡の中で、誰かがスプーンを持つ。','隣の世界から届いた領収書。差出人の名前はあなたと同じ。','別世界の自分がこちらの日常を盗んだ。', [0,4,1]),
 opt('agency','プリン庁','分類：国家指定おやつ。','プリンは秘密行政機関により押収。返還申請書は全256ページ。','プリン庁が甘味を国有化した。', [-1,1,1]),
 opt('future','未来の自分','記録のタイムスタンプが2047年。','未来からの伝言には、プリンより先に失うものがあるとだけ記されていた。','未来の自分は、最後の甘い記憶を取りに来た。', [1,3,-2]),
 opt('void','空白の記録','削除済み行が何度も出現する。','そもそもプリンを買った記録がない。なのに、確かに楽しみにしていた。','存在しなかったプリンを、ずっと待っていた。', [-3,4,-2]),
 opt('neighbor','隣室の誰か','古いメモに「ごめん」の文字。','訪ねた隣室には空の皿と、長い間返事のなかった手紙が残っていた。','誰かが寂しさをしのぐためプリンを食べた。', [2,0,-2]),
 opt('cult','大匙教団','謎の会員証：スプーンは一つである。','地下の集会はプリンを「宇宙の原液」と呼んでいた。会報がものすごく薄い。','大匙教団がプリンを神に捧げた。', [0,3,1]),
 opt('mother','古い留守番電話','再生されない音声ファイル。','冷蔵庫に残っていたのは、ずっと前に誰かが書いた「食べていいよ」のメモ。','プリンは、もう戻らない誰かが残した記憶だった。', [2,1,-4])
 ]},
 {cmd:'verdict',title:'02 / 判決の実行',dir:'/judgement',intro:'矛盾は確定した。システムはあなたに判決権限を渡す。誰に、何を、返す？',choices:[
 opt('forgive','赦す','損失を帳消しにする。','判決：不問。謝罪の代わりに、一杯のお茶を置いた。','責任を追及せず、赦すことを選んだ。',[4,-1,2]),
 opt('fine','罰金１円','極めて厳格な経済制裁。','請求書が発行された。徴収コストは1,280円。','一円の正義に莫大な経費を費やした。',[-1,0,1]),
 opt('trial','公開裁判','真相を全員の前に出す。','傍聴席に冷蔵庫が並んだ。誰も都合の悪い質問には答えなかった。','真相は公開されたが、誰も納得しなかった。',[-2,2,0]),
 opt('share','分け合う','残った甘味を共有財産にする。','皿が二枚置かれた。片方は空でも、席は空けておく。','残されたものを分ける約束をした。',[4,0,2]),
 opt('erase','記録を消す','事件の証拠を論理削除。','証拠は消えた。消去履歴だけが、何かを失った証拠になった。','事件を消去した代償に、証明する方法を失った。',[-3,2,-3]),
 opt('trade','取引する','真実と新しいプリンを交換。','合意成立。交換品には「味は保証しない」と小さく印字されている。','真実を手放して、代わりの甘さを手にした。',[-1,1,0]),
 opt('archive','永久保存','どの証拠も捨てない。','記憶は冷凍された。期限切れの思い出にも有効期限は設定できなかった。','すべての記録を永久保存した。',[1,1,-1]),
 opt('scapegoat','責任を押し付ける','無関係な未開封の豆腐を起訴。','豆腐は無言だった。裁判所はその沈黙を自白として処理した。','無関係な豆腐が身代わりになった。',[-4,2,0]),
 opt('confess','自分が引き受ける','判決書に自分の名前を書く。','あなたは責任の所在を自分に変更した。端末の向こうは静かだった。','責任を引き受け、代償を自分の名義にした。',[2,0,-2]),
 opt('nothing','何もしない','判決を保留したままにする。','画面には「保留中」。時計だけが判決を追い越していった。','答えを出さなかった。時間だけが進んだ。',[-1,0,-3])
 ]},
 {cmd:'apply',title:'03 / 世界へのパッチ',dir:'/patches',intro:'冷蔵庫は現実の一部を書き換えられる。修復・改悪・しょうもない更新、いずれも可能。',choices:[
 opt('duplicate','無限プリン複製','在庫数を上書きする。','複製成功。冷蔵庫の背後に、冷蔵庫がまた出現した。','プリンは無限になり、希少だった喜びは薄れていった。',[1,4,0]),
 opt('restore','昨日を復元','バックアップから戻す。','昨日の食卓が再生成された。ただし復元できなかった椅子が一つある。','昨日は帰ってきたが、完全には戻らなかった。',[2,2,-1]),
 opt('silence','通知を止める','すべての警告を無音にする。','警告灯が消えた。続いて、冷蔵庫の音も、誰かの声も消えた。','世界は静かになった。静かすぎるほどに。',[-2,1,-3]),
 opt('monument','プリン記念碑','損失を文化財に登録。','高さ3mのカラメル色の記念碑が完成した。説明板のほうが高かった。','街には無意味に立派な記念碑が建った。',[0,1,2]),
 opt('truth','真実を普及','ネットワークに記録を配布。','全世帯の端末にログが届いた。話題は明日には別のものに置き換わる。','誰もが真実を知ったが、それだけでは何も戻らなかった。',[0,2,-2]),
 opt('heal','修復を試みる','温度と会話の回線を修理。','冷蔵庫の灯りが戻った。いつかのように、誰かに席を勧める余裕ができた。','傷跡を残したまま、小さな修復を始めた。',[4,-2,4]),
 opt('loop','時間をループ','不都合な朝を繰り返す。','周期は24時間。初めの100回は新鮮だった。102回目から曜日を数えなくなった。','同じ朝が繰り返され、季節だけが記憶から消えた。',[-1,4,-3]),
 opt('delete','プリン概念を削除','辞書から項目を取り除く。','誰もプリンを欲しがらなくなった。黄色いデザートを見ると、なぜか胸が痛んだ。','喪失の対象だけが世界から消えた。',[-3,3,-4]),
 opt('tax','甘味税を導入','甘味の存在に課税。','砂糖一粒あたり申請書一枚。経済は回り、菓子店は閉店した。','世界は甘さを計量し、課税するようになった。',[-2,0,-2]),
 opt('migrate','別の冷蔵庫へ移住','データと記憶を新天地へ。','新品の冷蔵庫はピカピカだった。古い磁石だけは玄関に残った。','別の場所で暮らし始めた。思い出の一部は置いてきた。',[2,0,1])
 ]},
 {cmd:'exit',title:'04 / 最後の選択',dir:'/exits',intro:'処理は終了に近い。世界は変わった。あなた自身は、最後に何をする？',choices:[
 opt('tea','温かいお茶を飲む','もう一つのカップを用意する。','湯気がゆっくり上がった。','明日の分のお茶も淹れることにした。',[3,-1,3]),
 opt('pudding','新しいプリンを買う','コンビニまで歩く。','レシートには、今日の日付と税込138円。','値札の付いた小さな希望を持ち帰った。',[1,-1,3]),
 opt('sleep','何も考えず眠る','端末を閉じる。','アラームを7時に設定した。','明日は違う朝かもしれないと思い、眠った。',[1,-1,1]),
 opt('wait','冷蔵庫の前で待つ','扉が開くのを待つ。','冬が来た。冷蔵庫は、ずっとそこにあった。','返事のない冷蔵庫の前で、待つことだけが日課になった。',[0,0,-4]),
 opt('memo','手紙を残す','宛先を指定せず書き始める。','封筒には名前を書かなかった。机の角をそっと揃えた。','誰かが受け取ってくれるかもしれない手紙を残した。',[3,0,0]),
 opt('bureau','プリン対策室に就職','永久に書類を書く。','配属先は第七冷蔵庫対策課・匙係。','仕様も目的も曖昧なまま、公務員になった。',[0,1,0]),
 opt('archive','最後のログを保管','記録を読み返すため残す。','保存先には、最初のログと最後のログしかなかった。','忘れないために、記録を開き続けた。',[0,1,-2]),
 opt('forget','何も覚えていないふり','名前も日付も入力しない。','端末は正常終了。名前欄だけが空白だった。','いつから悲しくなったのか思い出せなくなった。',[-3,0,-4]),
 opt('party','無関係な祝賀会','カラメル色の紙吹雪を飛ばす。','参加者はあなたと冷蔵庫。乾杯の音だけは立派だった。','二人にも満たない祝賀会を開催した。',[1,3,2]),
 opt('leave','食卓を離れる','椅子をしまい、灯りを消す。','最後に冷蔵庫の取っ手に触れた。','もう返事のない部屋を出た。戻るとは約束しなかった。',[-1,0,-4])
 ]}
];
const toneNames=['虚無','鬱','ほろ苦い','シュール','奇妙な希望','小さな幸福'];
const toneText={
 '虚無':'システム終了。回復可能な項目はありません。空欄だけが、最後まで残りました。',
 '鬱':'冷蔵庫の灯りはついたまま。救われなかったものはログの外に残った。',
 'ほろ苦い':'損失は取り消せない。それでも、次の一日を始める余地は残っている。',
 'シュール':'事後報告：世界は正常です。正常の定義は改訂されました。',
 '奇妙な希望':'世界は少し壊れたままだったが、誰かのために椅子を一脚用意した。',
 '小さな幸福':'世界は救われなかった。でも、誰かと分ける明日の甘味は残った。'
};
const files={
 '/README':'PUDDING INCIDENT / 2.0\nこの端末のコマンドは架空。4つの決定を順に行えば、必ずエンディングに辿り着く。\nls で現在のディレクトリ、options で選択肢。cat で各証拠を読む。grep は行抽出。\nログは | grep でフィルターできる。',
 '/var/log/boot':'[OK] kernel 2.0\n[OK] 魂のチェックサム: 正常（仕様上）\n[WARN] 冷蔵庫に10個の矛盾したタイムライン\n[WARN] キッチンの物理法則に軽微な異常',
 '/var/log/messages':'03:19 幸福度が未定義\n03:20 カラメル係から不在着信\n03:21 メモリ使用量：思い出が多数\n03:24 NOTICE: 宇宙のスプーン数が奇数',
 '/home/you/memo.txt':'「プリンを楽しみにしている自分へ。未来のことはよくわからない。でもお皿は洗っておいて」',
 '/home/you/old-letter.txt':'便箋だけが残っている。誰が書いたかは不明。\n「帰ってきたら、お茶でも飲もう」',
 '/etc/fridge.conf':'THERMOSTAT=4\nMORAL_AUTHORITY=false\nALLOW_PARADOX=true\nPUDDING_IS_PROPERTY=undefined\nMAX_ENDINGS=10000',
 '/dev/null':'',
 '/proc/meaning':'meaning: 未実装\n代替処理：明日まで待機',
 '/secret/spoon.txt':'実績「匙の真理」：スプーンは大抵、引き出しにある。'
};
function empty(){return {choices:[],metrics:[50,10,50]};}
function pick(state,key){
 const index=state.choices.length;if(index>=4)return null;const stage=stages[index];
 const n=typeof key==='number'?key:stage.choices.findIndex(c=>c.key===key);
 if(n<0||n>9||!Number.isInteger(n))return null;
 const choice=stage.choices[n];
 return {choices:[...state.choices,n],metrics:state.metrics.map((v,i)=>Math.max(0,Math.min(100,v+choice.delta[i]*6)))};
}
function replay(digits){let state=empty();for(const d of digits){const next=pick(state,d);if(!next)throw new Error('Invalid route');state=next;}return state;}
function ending(state){
 if(state.choices.length!==4)return null;
 const route=state.choices.map((n,i)=>stages[i].choices[n]);
 const [care,entropy,hope]=state.metrics;
 let tone=hope<=12?'虚無':hope<=29?'鬱':entropy>=60&&hope<51?'シュール':hope>=76&&care>=62?'小さな幸福':entropy>=48?'奇妙な希望':'ほろ苦い';
 if(route[3].key==='party'&&hope>29)tone='シュール';
 if(route[2].key==='monument'&&hope>=30&&hope<76)tone='シュール';
 const id=state.choices.join('');
 const title=route[0].label+' × '+route[1].label+' × '+route[2].label+' × '+route[3].label;
 const coupling=hope<30?'最後に残ったのは、決めたことの重さだった。':entropy>55?'判決とパッチが干渉し、因果関係まで妙にねじれた。':care>65?'判決が変えたのは世界だけではなく、誰かへの接し方だった。':'決定は不可逆だった。画面にはもう、選ばなかった世界は表示されない。';
 return {id,title,tone,paragraphs:[route[0].ending,route[1].ending,route[2].ending,route[3].ending,coupling,toneText[tone]],metrics:[...state.metrics]};
}
function listFiles(){const out={...files};for(const stage of stages)for(const c of stage.choices)out[stage.dir+'/'+c.key+'.txt']=c.label+'\n'+c.lead;return out;}
function file(path,currentStage){const all=listFiles();if(path in all)return all[path];const prefix=stages[Math.min(3,currentStage)].dir;const p=prefix+'/'+path.replace(/^\.\//,'');return p in all?all[p]:null;}
function ls(path,currentStage){const all=listFiles();const dir=(path||stages[Math.min(3,currentStage)].dir).replace(/\/$/,'')||'';const out=new Set();for(const name of Object.keys(all))if(name.startsWith(dir+'/')){const rest=name.slice(dir.length+1);out.add(rest.includes('/')?rest.split('/')[0]+'/':rest)}return [...out].sort();}
root.KusoEngine={stages,toneNames,empty,pick,replay,ending,file,ls,listFiles};
if(typeof module!=='undefined'&&module.exports)module.exports=root.KusoEngine;
})(typeof globalThis!=='undefined'?globalThis:this);
