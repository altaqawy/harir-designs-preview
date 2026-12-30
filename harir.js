(()=>{
'use strict';
const goods=[
['بوكس صباح العروس',790,'bride','قناع نوم حريري، سكرانشي وشال ساتان بلون العاج، مع وردة وكارت إهداء.','كلاسيك|واسع','none'],
['شمعة الفاوانيا',95,'favors','شمعة وردة صغيرة لكل ضيفة. اختاري لون الشريطة واكتبي تاريخ الحنّة وأسماء العروسين للكارت.','صغيرة|متوسطة','third'],
['حقيبة اللؤلؤ',450,'bride','حقيبة ساتان ناعمة مزينة بحبّات اللؤلؤ، ومعها يد قصيرة تناسب ليلة الفرح.','صغيرة|متوسطة','second'],
['توزيعة اللوز',65,'favors','كيس أورجانزا باللوز المغلّف وورد مجفّف. أضيفي لمستك بلون الشريط وعبارة صغيرة للضيوف.','٣ حبّات|٥ حبّات','third'],
['طبق الدبل',320,'bride','طبق خزفي بحافة ذهبية لتفاصيل الشبكة وكتب الكتاب. الخواتم للتصوير فقط.','١٠ سم|١٤ سم','none'],
['عطر المسك',260,'favors','زجاجة عطر صغيرة مزينة بفيونكة ساتان، هديّة للوصيفات أو تذكار لليلة الحنّة.','١٥ مل|٣٠ مل','second']
];
const cities=['القاهرة','الجيزة','الإسكندرية','الدقهلية','الشرقية','القليوبية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','مطروح','الوادي الجديد','شمال سيناء','جنوب سيناء'];
const phases=['بانتظار مراجعة حرير','بانتظار العربون','مراجعة إثبات التحويل','قيد التجهيز','خرج للشحن','تم الاستلام','ملغي'];
const choices=['نبيتي','وردي','عاجي','ذهبي'];
const seed=()=>({products:goods.map(([name,price,cat,desc,sizes,deal],id)=>({id,name,price,cat,desc,sizes:sizes.split('|'),colors:[...choices],deal,stock:100})),rules:{free:1500,rate:25,base:110,fee:cities.map((c,i)=>i<2?60:i<14?80:i<22?105:125)},city:0,cart:[],likes:[],orders:[],reviews:[],seq:100});
const money=n=>Math.round((Number(n)+Number.EPSILON)*100)/100;
function promotion(item,q,rules){
if(item.deal==='third')return money(Math.floor(q/3)*item.price);
if(item.deal==='second')return money(Math.floor(q/2)*item.price*rules.rate/100);
return 0
}
function units(l){return l.id===-1?l.parts.map(id=>[id,l.qty]):[[l.id,l.qty]]}
function required(lines){const needs={};for(const line of lines)for(const [id,q] of units(line))needs[id]=(needs[id]||0)+q;return needs}
function enough(s,lines){return Object.entries(required(lines)).every(([i,n])=>s.products[i]?.stock>=n)}
function quote(s){
const {rules,products,cart,city}=s;
let gross=0,disc=0;
const lines=cart.map(t=>{
const unit=t.id===-1?money(rules.base+t.parts.reduce((v,i)=>v+products[i].price,0)):products[t.id].price;
const sum=money(unit*t.qty),saving=t.id===-1?0:promotion(products[t.id],t.qty,rules);
gross+=sum;disc+=saving;return {...t,unit,sum,saving,name:t.id===-1?'بوكس من اختيارك':products[t.id].name,contents:t.id===-1?t.parts.map(i=>products[i].name).join('، '):''};
});
gross=money(gross);disc=money(disc);
const net=money(gross-disc),gap=money(Math.max(0,rules.free-net)),ship=gap>0&&lines.length?rules.fee[city]:0,total=money(net+ship),deposit=money(total*.5);
return {lines,gross,disc,net,gap,ship,total,deposit,rest:money(total-deposit)}
}
function makeOrder(s,buyer,time){
if(!s.cart.length||!enough(s,s.cart))throw Error('راجعي الكمية المتاحة أولًا.');
const price=quote(s);const o={...price,buyer,city:cities[s.city],no:++s.seq,time,stage:0,method:'',proof:'',reason:''};
s.orders.unshift(o);s.cart=[];return o
}
function transition(s,o,action,opts={}){
const move={approve:[0,1],cancel:[0,6],submit:[1,2],decline:[2,1],verify:[2,3],ship:[3,4],deliver:[4,5]};
if(!Object.hasOwn(move,action)||o.stage!==move[action][0])throw Error('راجعي حالة الطلب الحالية.');
if(action==='approve'){
if(!enough(s,o.lines))throw Error('المخزون غير كافٍ. عدّلي الكميات المتاحة قبل التأكيد.');
for(const [id,q] of Object.entries(required(o.lines)))s.products[id].stock-=q
}
if(action==='submit'){
if(!opts.proof||!['إنستا باي','فودافون كاش'].includes(opts.method))throw Error('اختاري وسيلة التحويل والإثبات.');
o.proof=opts.proof;o.method=opts.method;o.reason=''
}
if(action==='decline'){o.proof='';o.reason='الإثبات غير واضح. ارفعي صورة أخرى للمراجعة.'}
if(action==='verify'){o.proof=''}
o.stage=move[action][1]
}
;
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],panel=$('#panel');
const esc=v=>String(v??'').replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&#39;','"':'&quot;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2})+' ج.م';
const key='harir.designs.demo.v2';
let s=seed(),filter='all',edit=-1,parts=[],card={to:'',note:'',tone:'نبيتي'},opened=false;
try{const old=JSON.parse(localStorage.getItem(key));if(old?.products?.length===6&&old?.orders)s=old}catch{}
function save(){
try{localStorage.setItem(key,JSON.stringify(s))}catch{$('#notice').textContent='الحفظ على الجهاز غير متاح. تظل التجربة مفتوحة هنا.'}
$('#count').textContent=s.cart.reduce((a,x)=>a+x.qty,0)||'';
$('#shipping').innerHTML=ic('truck')+'شحن مجاني من '+fmt(s.rules.free);
$('.fav').classList.toggle('on',!!s.likes.length)
}
const ic=n=>`<svg aria-hidden="true" class="${n==='bow'?'bow':''}"><use href="#${n}"/></svg>`;
const act=(a,v,t,c='',more='')=>`<button type="button" data-a="${a}" data-v="${esc(v)}" class="${c}" ${more}>${t}</button>`;
const btn=(a,v,t,c='main full')=>act(a,v,t,c);
const opt=(data,selected,ids=false)=>data.map((v,i)=>`<option value="${esc(ids?i:v)}" ${(ids?i:v)==selected?'selected':''}>${esc(v)}</option>`).join('');
const field=(t,name,opts='',type="text")=>`<label>${t}<input type="${type}" name="${name}" ${opts}></label>`;
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo'}).format(new Date());
const pic=i=>i===-1?'wrapping.webp':`p${i}.webp`;
const benefit=p=>p.deal==='third'?'الثالثة هدية':p.deal==='second'?`خصم ${s.rules.rate}٪ على الثانية`:'';
const step=(a,i,n)=>`<div class="stepper">${act(a,i+'/-1','−','','aria-label="تقليل الكمية"')}<b>${n}</b>${act(a,i+'/1','+','','aria-label="زيادة الكمية"')}</div>`;
const optionLine=l=>[l.contents,l.color,l.size,l.date,l.to?('إلى '+l.to):'',l.note].filter(Boolean).map(esc).join(' · ');
function show(title,html,keep=false){
const top=panel.scrollTop;
panel.innerHTML=`<div class="ptop row"><h2 id="ptitle">${esc(title)}</h2>${act('close','',ic('close'),'x','aria-label="إغلاق"')}</div><div class="inner">${html}<p id="error" role="alert"></p></div>`;
if(!panel.open)panel.showModal();panel.scrollTop=keep?top:0;
}
function error(t){const el=$('#error');if(el&&panel.open){el.textContent=t;el.className='frame';el.scrollIntoView({block:'nearest'})}else{const n=$('#notice');n.textContent=t;setTimeout(()=>n.textContent='',2800)}}
function empty(t,a='filter',v='all',label='تسوّقي الهدايا'){return `<div class="empty">${ic('bow')}<p>${t}</p>${btn(a,v,label,'main')}</div>`}
function paint(){
save();$$('.tabs [data-a=filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===filter));
$('#products').innerHTML=[0,1,2,5,4,3].map(j=>s.products[j]).filter(p=>filter==='all'||filter===p.cat).map((p,i)=>{
const t=p.stock?benefit(p):'نفدت الكمية';
return `<article class="item rise" style="--delay:${i%3*.07}s"><div class="photo">
${act('detail',p.id,`<img src="${pic(p.id)}" alt="${esc(p.name)}" loading="lazy">`,'picture')}
${t?`<span class="tag">${t}</span>`:''}
${act('like',p.id,ic('heart'),'circle '+(s.likes.includes(p.id)?'on':''),`aria-label="حفظ ${esc(p.name)}" aria-pressed="${s.likes.includes(p.id)}"`)}</div><div class="row"><div>${act("detail",p.id,esc(p.name),'title')}<p class="price">${fmt(p.price)}</p></div>${act('detail',p.id,ic('plus'),'more',`aria-label="تخصيص ${esc(p.name)}"`)}</div></article>`}).join('');
$('#help').innerHTML=[
['إزاي أطلب توزيعات الحنّة؟','اختاري التوزيعة، حددي الكمية ولون الشريطة وتاريخ المناسبة، واكتبي الأسماء أو أي تفاصيل خاصة في الملاحظات.'],
['إمتى أدفع العربون؟','بعد تأكيد الطلب من حرير يظهر عربون ٥٠٪ من إجمالي الطلب، شامل الشحن بعد الخصومات. اختاري إنستا باي أو فودافون كاش. بعد مراجعة الإثبات يظهر المتبقي عند الاستلام. التجربة لا تحصّل مدفوعات حقيقية.'],
['العروض والشحن المجاني بيتحسبوا إزاي؟',`العرض يطبق على القطع المتطابقة من نفس الاختيارات في سطر واحد. لكل منتج عرضه، ومحتويات البوكس المخصص تُحسب بسعرها الأصلي. الشحن مجانًا من ${fmt(s.rules.free)} بعد خصم العروض.`],
['هل دي طلبات حقيقية؟','دي معاينة للمتجر. الطلبات والتعديلات محفوظة في المتصفح ده فقط. جرّبي ببيانات وهمية من غير ما تحوّلي أي فلوس.']
].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
setGallery();setFavor();observeItems()
}
function listRows(products){
return products.map(p=>`<div class="line"><img src="${pic(p.id)}" alt=""><div class="grow"><b>${esc(p.name)}</b><small>${fmt(p.price)}</small></div>${btn('detail',p.id,'اختاري','soft mini')}</div>`).join('')||'<p>مفيش منتجات مطابقة لحد دلوقتي.</p>'
}
function product(id){
const p=s.products[id],isF=p.cat==='favors';
show(p.name,`<img class="bigpic" src="${pic(id)}" alt="${esc(p.name)}"><div class="row"><b class="bigprice">${fmt(p.price)}</b>${btn('film','','فيديو المجموعة','link small')}</div><p>${esc(p.desc)}</p>${benefit(p)?`<div class="frame">${ic('box')} ${benefit(p)} عند تكرار نفس الاختيارات.</div>`:''}
<form id="add" data-id="${id}" class="stack"><div class="split"><label>لون الشريطة<select name="color">${opt(p.colors)}</select></label><label>المقاس<select name="size">${opt(p.sizes)}</select></label></div>
<div class="split">${field('الكمية المتاحة · '+p.stock,'qty',`min="1" value="${p.stock?1:0}" max="${p.stock}" required`,'number')}${isF?field('تاريخ المناسبة','date',`min="${today()}" required`,'date'):''}</div>
<label>${isF?'الأسماء وتفاصيل المناسبة':'رسالة الإهداء أو ملاحظات'}<textarea rows="2" maxlength="150" name="note" placeholder="${isF?'مثلاً حنّة مريم، شريطة لكل قطعة':'اختياري'}"></textarea></label>
<button class="main full" id="addprice" ${!p.stock?'disabled':''}>${p.stock?'أضيفي للسلة · '+fmt(p.price):'نفدت الكمية'}</button></form>
${reviews(id)}`);
$('#add [name=qty]').oninput=e=>{const q=Math.min(p.stock,Math.max(0,Math.floor(+e.target.value)));$('#addprice').textContent='أضيفي للسلة · '+fmt(p.price*q-promotion(p,q,s.rules))}
}
function addLine(line){
const draft=structuredClone(s.cart);
const target=draft.find(l=>['id','color','size','note','date','to'].every(k=>l[k]===line[k])&&JSON.stringify(l.parts)===JSON.stringify(line.parts));
if(target)target.qty+=line.qty;else draft.push(line);
if(!enough(s,draft))return error('الكمية المطلوبة مع اللي في السلة أكبر من المخزون.');
s.cart=draft;save();cart()
}
function box(start=false){
if(start){parts=[];card={to:'',note:'',tone:'نبيتي'};opened=false}
show('كوّني بوكسك',`<div class="boxstage"><div id="picked"></div><div class="tinybrand">HARIR</div></div>
<div class="row"><b>اختاري محتويات البوكس</b><span class="note">حتى ٥ قطع</span></div>
<p class="note">علبة وتغليف وكارت بـ ${fmt(s.rules.base)}، والقطع بالمقاس الأول لكل منتج. عروض الكمية للقطع المنفردة فقط.</p>
<div id="boxlist"></div>
<label>لون شريط البوكس<select id="tone">${opt(choices,card.tone)}</select></label>
<div class="split"><label>إلى مين؟<input id="recipient" maxlength="25" placeholder="اسم صاحبة الهدية" value="${esc(card.to)}"></label></div>
<label>اكتبي رسالة الكارت<textarea maxlength="82" rows="2" id="wish" placeholder="مبروك يا أجمل عروسة">${esc(card.note)}</textarea></label>
${envelope()}
<div class="boxbottom"><b id="boxprice"></b>${btn('addbox','','أضيفي البوكس للسلة','main mini')}</div>`);
$('#tone').onchange=e=>{card.tone=e.target.value;drawBox()};
$('#recipient').oninput=e=>{card.to=e.target.value;writeCard(true)};
$('#wish').oninput=e=>{card.note=e.target.value;writeCard(true)};
drawBox();writeCard(opened)
}
function drawBox(){
const show=$('#picked');show.innerHTML=parts.length?parts.map((id,i)=>act('unpick',i,`<img src="${pic(id)}" alt="${esc(s.products[id].name)}"><span>×</span>`,'picked',`aria-label="إزالة ${esc(s.products[id].name)}"`)).join(''):`<p>${ic('box')} بوكسك لسه فاضي</p>`;
$('.boxstage').style.setProperty('--tape',['#741029','#d98796','#ebc9ab','#ac7b39'][choices.indexOf(card.tone)]);
$('#boxlist').innerHTML=[1,5,2,4,3].map(i=>{const p=s.products[i];return `<div class="line"><img src="${pic(i)}" alt=""><div class="grow"><b>${esc(p.name)}</b><small>${fmt(p.price)}</small></div>${step('part',i,parts.filter(id=>i===id).length)}</div>`}).join('');
$('#boxprice').textContent=fmt(s.rules.base+parts.reduce((v,i)=>v+s.products[i].price,0));$('[data-a=addbox]').disabled=!parts.length;
}
function envelope(){return `<button class="envwrap" data-a="flip" aria-label="افتحي أو اقفلي كارت الإهداء"><span class="envelope"><span class="flap"></span><span class="letter"><b id="dear"></b><span id="msg"></span><i>Harir</i></span><span class="front"></span><span class="seal">H</span></span><span id="openword"></span></button>`}
function writeCard(open){
opened=open;$('#dear').textContent=card.to.trim()?'إلى '+card.to.trim():'إلى أجمل عروسة';$('#msg').textContent=card.note.trim()||'فرحتك بالدنيا كلها';$('#panel .envwrap').classList.toggle('opened',open);$('#openword').textContent=open?'اقفلي الظرف':'افتحي كارت الإهداء';$('#panel .envwrap').setAttribute('aria-expanded',open)
}
function recap(q,stage=0){
const pair=(k,v,c='')=>`<div class="row ${c}"><span>${k}</span><b>${v}</b></div>`;
return `<div class="recap">${pair('المنتجات',fmt(q.gross))}${q.disc?pair('وفّرتِ مع العروض','− '+fmt(q.disc),'green'):''}${pair('الشحن',q.ship?fmt(q.ship):'مجاني')}${pair('الإجمالي',fmt(q.total),'total')}${stage===1||stage===2?pair(stage===1?'العربون المطلوب · ٥٠٪':'قيد المراجعة · ٥٠٪',fmt(q.deposit)):''}${stage>=3&&stage<=5?pair('العربون المعتمد',fmt(q.deposit),'green')+pair(stage===5?'قيمة دفعة الاستلام':'المتبقي عند الاستلام',fmt(q.rest),'total'):''}</div>`
}
function cartLine(l,i,modify=false){
return `<div class="line"><img src="${pic(l.id)}" alt=""><div class="grow"><b>${esc(l.name)}</b><small>${optionLine(l)}</small><div class="row">${modify?step('qty',i,l.qty):`<small>${l.qty} × ${fmt(l.unit)}</small>`}<b>${fmt(l.sum-l.saving)}</b></div>${l.saving?`<small class="green">خصم ${fmt(l.saving)}</small>`:''}</div>${modify?act('del',i,ic('close'),'','aria-label="حذف من السلة"'):''}</div>`
}
function cart(keep=false){
const q=quote(s);
if(!q.lines.length)return show('سلة الهدايا',empty('اختاري أول هديّة للسلة.'));
show('سلة الهدايا',`<div class="frame">${ic('truck')}<div style="flex:1">${q.gap?'باقي '+fmt(q.gap)+' للشحن المجاني':'وصلتِ للشحن المجاني'}<div class="bar"><span style="width:${Math.min(100,100*q.net/s.rules.free)}%"></span></div></div></div>
<div>${q.lines.map((x,i)=>cartLine(x,i,true)).join('')}</div>
<label>محافظة التوصيل<select id="city">${opt(cities,s.city,true)}</select></label>
${recap(q)}<p class="note">بنراجع طلبك الأول. بعد التأكيد يظهر خيار دفع ٥٠٪ عربون.</p>
${btn('checkout','','راجعي الطلب')}${btn('filter','all','كمّلي التسوّق','soft full')}`,keep);
$('#city').onchange=e=>{s.city=+e.target.value;save();cart(true)}
}
function checkout(){
if(!s.cart.length)return cart();
show('مراجعة الطلب',`<div class="frame">طلب تجريبي على جهازك. استخدمي بيانات افتراضية فقط.</div>
<form class="stack" id="checkout">${field('اسم المستلمة','name','value="عميلة تجريبية" required maxlength="50" ')}
${field('منطقة التوصيل في '+cities[s.city],'area','value="عنوان تجريبي" required maxlength="70"')}
${recap(quote(s))}<p>مفيش دفع دلوقتي. حرير بتراجع طلبك قبل ظهور خطوة العربون.</p>
<button class="main full">إرسال الطلب التجريبي للمراجعة</button>${btn('cart','','تعديل السلة','soft full')}</form>`)
}
const orders=(admin=false)=>s.orders.length?s.orders.map(o=>`<div class="panelcard"><div class="row"><b dir="ltr">H-${o.no}</b><span class="status">${phases[o.stage]}</span></div><small>${esc(o.buyer.name)} · ${o.city} · ${fmt(o.total)}</small>${btn(admin?'manage':'track',o.no,admin?'مراجعة الطلب':'تفاصيل الطلب','link')}</div>`).join(''):empty('لسه مفيش طلبات على الجهاز ده.');
function order(no,admin=false){
const o=s.orders.find(x=>x.no===no);if(!o)return;
let op='',alt=btn(admin?'track':'manage',no,admin?'شوفي الطلب كعميلة':'افتحي الطلب كصاحبة المتجر','soft full');
const go=(k,label,style)=>btn('move',no+'/'+k,label,style);
if(admin){
if(o.stage===0)op=`<p>راجعي الاختيارات وتاريخ المناسبة. التأكيد يحجز الكمية ويظهر للعميلة خطوة العربون.</p>${go('approve','تأكيد الطلب وإظهار العربون')}${go('cancel','إلغاء الطلب التجريبي','link small')}`;
if(o.stage===1)op='<p>بانتظار إثبات تحويل العميلة. بدّلي لوضع العميلة لتجربة الإرسال.</p>';
if(o.stage===2)op=`<h3>مراجعة التحويل · ${esc(o.method)}</h3>${o.proof==='demo'?`<div class="panelcard center">إثبات تجريبي<br><strong>${fmt(o.deposit)}</strong><br>لا يمثل تحويلًا حقيقيًا</div>`:`<img class="proof" src="${esc(o.proof)}" alt="صورة إثبات تجريبية">`}${go('verify','اعتماد استلام العربون')}${go('decline','طلب صورة أوضح','soft full')}`;
if(o.stage===3)op=go('ship','تحديث الحالة إلى خرج للشحن');
if(o.stage===4)op=go('deliver','تأكيد التسليم وتحصيل الباقي');
}else{
if(o.stage===0)op='<p>وصل طلبك التجريبي للمراجعة. جرّبي تأكيده كصاحبة المتجر عشان تفتح خطوة العربون.</p>';
if(o.stage===1)op=`<div class="frame">${o.reason||'اتأكد طلبك. جرّبي إثبات العربون من غير تحويل فلوس أو رفع بيانات حقيقية.'}</div>
<form id="receipt" class="stack" data-id="${o.no}"><label>وسيلة التحويل<select name="method">${opt(['إنستا باي','فودافون كاش'],o.method)}</select></label>
<label>صورة تجريبية من الجهاز (اختياري)<input type="file" accept="image/png,image/jpeg,image/webp" name="proof"></label><p class="note">لو ما اخترتيش صورة هنستخدم إثباتًا تجريبيًا. الصورة المختارة بتفضل في المتصفح فقط. امتنعي عن استخدام أي إيصال حقيقي.</p><button class="main full">إرسال إثبات تجريبي · ${fmt(o.deposit)}</button></form>`;
if(o.stage===2)op=`<p>إثبات ${esc(o.method)} وصل للمراجعة. المبلغ هيتخصم بعد اعتماده.</p>`;
if(o.stage===3||o.stage===4)op=`<p class="green">تم اعتماد العربون، والباقي عند الاستلام.</p>`;
}
if(o.stage===5)op=admin?'<p>اكتمل الطلب التجريبي.</p>':rateForm(o);
show(`${admin?'إدارة':'طلب'} H-${no}`,`<div class="row"><b>${phases[o.stage]}</b><span class="note">${esc(o.time)}</span></div>
${o.stage!==6?`<div class="route">${[0,1,2,3,4,5].map(i=>`<i class="${i<=o.stage?'complete':''}"></i>`).join('')}</div>`:''}
<small>${esc(o.buyer.name)} · ${o.city} · ${esc(o.buyer.area)}</small>
${recap(o,o.stage)}${op}${alt}
<h3>تفاصيل الهدية</h3><div>${o.lines.map((l,i)=>cartLine(l,i)).join('')}</div>
${btn(admin?'admin':'orders','','كل الطلبات','link')}`)
}
function reviews(id){
const arr=s.reviews.filter(r=>r.id===id);
return `<div><h3>آراء العميلات ${arr.length?'· '+(arr.reduce((t,r)=>t+r.stars,0)/arr.length).toFixed(1)+' / 5':''}</h3>${arr.map(r=>`<p class="panelcard">${'★'.repeat(r.stars)}<br>${esc(r.note)}</p>`).join('')||'<small>لسه مفيش تقييم. التقييم متاح بعد استلام طلب تجريبي.</small>'}</div>`
}
function rateForm(o){
const ids=[...new Set(o.lines.flatMap(l=>l.id===-1?l.parts:[l.id]))].filter(id=>!s.reviews.some(r=>r.no===o.no&&r.id===id));
if(!ids.length)return '<p>شكرًا لتقييمك.</p>';
return `<form id="review" data-id="${o.no}" class="stack"><h3>قيّمي تجربتك</h3><select name="product" aria-label="المنتج">${ids.map(i=>`<option value="${i}">${esc(s.products[i].name)}</option>`).join('')}</select><select aria-label="عدد النجوم" name="stars">${opt([5,4,3,2,1])}</select><textarea name="note" required maxlength="160" placeholder="اكتبي رأيك في القطعة"></textarea><button class="main full">حفظ التقييم</button></form>`
}
async function proofFile(f){
if(!f?.size)return 'demo';
if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024)throw Error('اختاري صورة JPG أو PNG أو WebP لحد ٥ ميجا.');
const im=await createImageBitmap(f).catch(()=>null);if(!im)throw Error('تعذّر قراءة الصورة. اختاري صورة سليمة.');
const canvas=document.createElement('canvas'),ratio=Math.min(1,720/Math.max(im.width,im.height));
canvas.width=Math.max(1,Math.round(im.width*ratio));canvas.height=Math.max(1,Math.round(im.height*ratio));canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);im.close();return canvas.toDataURL('image/jpeg',.72)
}
function manage(view='orders',msg=''){
let main='';
const sales=s.orders.filter(o=>o.stage>=3&&o.stage<=5),sum=sales.reduce((v,o)=>v+(o.stage===5?o.total:o.deposit),0);
if(view==='orders')main=`<div class="split"><div class="panelcard"><small>طلبات تحتاج مراجعة</small><b>${s.orders.filter(o=>[0,2].includes(o.stage)).length}</b></div><div class="panelcard"><small>المحصّل تجريبيًا</small><b>${fmt(sum)}</b></div></div>${orders(true)}`;
if(view==='products')main=`<p class="note">اضغطي على اسم المنتج لتغيير خياراته. تعديل الأسعار ينعكس على السلة ويترك الطلبات السابقة بسعرها.</p>`+s.products.map(p=>`<details class="panelcard"><summary>${esc(p.name)} · ${fmt(p.price)} <small>متاح ${p.stock} · ${benefit(p)||'دون عرض'}</small></summary><form data-id="${p.id}" class="itemform stack">
${field('الاسم','name',`value="${esc(p.name)}" required maxlength="42"`)}
<div class="split">${field('سعر القطعة','price',`min="1" max="100000" required value="${p.price}"`,'number')}${field('المخزون','stock',`min="0" max="9999" required value="${p.stock}"`,'number')}</div>
${field('ألوان الشرائط مفصولة بفواصل','colors',`value="${esc(p.colors.join('، '))}" maxlength="90" required`)}
${field('المقاسات مفصولة بفواصل','sizes',`value="${esc(p.sizes.join('، '))}" maxlength="90" required`)}
<label>العرض الآلي<select name="deal">${['none','second','third'].map((k,i)=>`<option value="${k}" ${p.deal===k?'selected':''}>${['بدون عرض','خصم على القطعة الثانية','قطعتين والثالثة مجانًا'][i]}</option>`).join('')}</select></label>
<button class="main full">حفظ المنتج</button></form></details>`).join('');
if(view==='rules')main=`<form id="rules" class="stack"><div class="frame">العربون ٥٠٪ من إجمالي كل طلب بعد مراجعة حرير.</div>${field('خصم القطعة الثانية بالنسبة المئوية','rate',`value="${s.rules.rate}" min="1" max="100" required`,'number')}${field('الشحن مجاني ابتداءً من','free',`value="${s.rules.free}" min="1" max="1000000" required`,'number')}${field('تغليف البوكس المخصص','base',`value="${s.rules.base}" min="0" max="10000" required`,'number')}<details class="panelcard"><summary>رسوم المحافظات</summary>${cities.map((c,i)=>field(c,'f'+i,`value="${s.rules.fee[i]}" min="0" max="10000" required`,'number')).join('')}</details><button class="main full">تطبيق الإعدادات</button></form>`;
show('لوحة حرير',`<div class="admhead">${['orders','products','rules'].map((k,i)=>btn('admin',k,['الطلبات','المنتجات','العروض والشحن'][i],k===view?'active':'')).join('')}</div>
${msg?`<div class="frame">${esc(msg)}</div>`:''}<p class="note">معاينة محلية. التغييرات تخص المتصفح ده فقط.</p>${main}${btn("info","","دليل التجربة وإعادة الضبط","link small")}`)
}
function guide(){
show('تجربة حرير',`<p>دي نسخة تجريبية بمنتجات وأسعار توضيحية. كل خطوة بتتم على الجهاز، من غير أي مدفوعات حقيقية أو إرسال بيانات لرونق أو حرير.</p>
<div class="panelcard"><b>جرّبي الطلب في دقيقة</b><p>أضيفي ٣ شمعات وشوفي خصم الثالثة. راجعي السلة وقدّمي طلبًا بالبيانات التجريبية. من شاشة المتابعة بدّلي لدور صاحبة المتجر لتأكيده. ارجعي لوضع العميلة لاختيار التحويل، ثم اعتمدي الإثبات من لوحة الإدارة.</p></div>
${btn('detail',1,'جرّبي شمعة الفاوانيا')}${btn('admin','','افتحي لوحة الإدارة','soft full')}
<p>لحذف الطلبات والتقييمات وإعادة الأسعار والمنتجات للوضع الأول على المتصفح ده، استخدمي إعادة الضبط.</p>${btn('reset','','إعادة ضبط التجربة','link')}`)
}
function reviewsFor(id){return s.reviews.filter(r=>r.id===id)}
document.addEventListener('submit',async e=>{
e.preventDefault();const f=e.target,form=new FormData(f),d=Object.fromEntries(form),id=Number(f.dataset.id);
try{
if(f.id==='add'){if(d.date&&d.date<today())throw Error('اختاري تاريخًا من اليوم فما بعد.');return addLine({id,...d,qty:+d.qty,date:d.date||'',note:d.note.trim()})}
if(f.id==='checkout'){
if(!d.name.trim()||!d.area.trim())throw Error('اكتبي بيانات تجريبية للطلب.');
if(s.cart.some(x=>x.date&&x.date<today()))throw Error('تاريخ المناسبة فات. أعيدي اختيار التوزيعات بموعد جديد.');
const o=makeOrder(s,d,new Date().toLocaleDateString('ar-EG'));save();order(o.no);return}
if(f.id==='receipt'){
const o=s.orders.find(x=>x.no===id);f.querySelector('button').disabled=true;
try{transition(s,o,'submit',{method:d.method,proof:await proofFile(d.proof)});save();order(id)}finally{f.querySelector('button').disabled=false}return}
if(f.id==='review'){if(!d.note.trim())throw Error('اكتبي رأيك الأول.');s.reviews.push({no:id,id:+d.product,stars:+d.stars,note:d.note.trim()});save();product(+d.product);return}
if(f.classList.contains('itemform')){
const parse=t=>[...new Set(t.split(/[،,]/).map(x=>x.trim()).filter(Boolean))];
const sizes=parse(d.sizes),colors=parse(d.colors);
if(!d.name.trim()||!sizes.length||!colors.length)throw Error('أكملي الاسم والألوان والمقاسات.');
const p=s.products[id];Object.assign(p,{name:d.name.trim(),price:+d.price,stock:+d.stock,deal:d.deal,sizes,colors});
s.cart=s.cart.filter(x=>x.id!==id||(sizes.includes(x.size)&&colors.includes(x.color)));
paint();manage('products','تم حفظ '+p.name);return
}
if(f.id==='rules'){s.rules={rate:+d.rate,base:+d.base,free:+d.free,fee:cities.map((c,i)=>+d['f'+i])};paint();manage('rules','تم تحديث العروض والشحن.')}
}catch(ex){error(ex.message)}
})
document.addEventListener('click',e=>{
const b=e.target.closest('button[data-a]');if(!b)return;
const {a,v=''}=b.dataset,id=+v,[ix,delta]=v.split('/').map(Number);
try{
switch(a){
case 'close':panel.close();break;
case 'menu':show('حَرير',[['filter','all','تسوّقي الهدايا'],['occasion','','توزيعات المناسبات'],['box','','كوّني بوكسك'],['orders','','تتبّعي طلبك'],['find','','ابحثي عن هدية'],['admin','','لوحة الإدارة'],['info','','دليل التجربة']].map(([a,v,t])=>btn(a,v,t,'menuitem')).join(''));break;
case "occasion":if(panel.open)panel.close();$("#favors").scrollIntoView();break;
case 'filter':if(panel.open)panel.close();filter=v;paint();$('#collection').scrollIntoView();break;
case 'film':show('مجموعة حرير','<video controls playsinline autoplay muted loop poster="wrapping.webp" src="collection.mp4"></video>'+btn('filter','all','اختاري من المجموعة'));break;
case 'likes':show('مفضّلاتك',s.likes.length?listRows(s.likes.map(i=>s.products[i])):empty('اضغطي على القلب عند أي هدية عشان تلاقيها هنا.'));break;
case 'like':s.likes=s.likes.includes(id)?s.likes.filter(i=>i!==id):[...s.likes,id];b.classList.toggle('on',s.likes.includes(id));b.setAttribute('aria-pressed',s.likes.includes(id));save();break;
case 'find':show('بتدوري على إيه؟','<input id="query" type="search" placeholder="اسم الهدية أو المناسبة" aria-label="بحث"><div id="found"></div>');$('#query').oninput=()=>{const txt=$('#query').value.trim().replace(/[أإآ]/g,'ا');$('#found').innerHTML=listRows(s.products.filter(p=>(p.name+p.desc).replace(/[أإآ]/g,'ا').includes(txt)))};$('#query').oninput();$('#query').focus();break;
case 'detail':product(id);break;
case 'box':box(true);break;
case 'giftset':parts=[1,5];card={to:'',note:'',tone:'نبيتي'};opened=false;box();break;
case 'unpick':parts.splice(id,1);drawBox();break;
case 'part':if(delta>0){
if(parts.length>=5)return error('البوكس بياخد ٥ قطع. شيلي قطعة لو حابة تبدّلي.');
if(!enough(s,[...s.cart,{id:-1,parts:[...parts,ix],qty:1}]))return error('الكمية دي مش متاحة حاليًا.');
parts.push(ix)}else if(parts.includes(ix))parts.splice(parts.lastIndexOf(ix),1);drawBox();break;
case 'addbox':if(parts.length)addLine({id:-1,qty:1,parts:parts.slice(),to:card.to.trim(),color:card.tone,note:card.note.trim()});break;
case 'flip':writeCard(!opened);break;
case 'cart':cart();break;
case 'qty':{const l=s.cart[ix];l.qty+=delta;if(delta>0&&!enough(s,s.cart)){l.qty--;return error('وصلتي لأقصى كمية متاحة.')}if(l.qty<=0)s.cart.splice(ix,1);save();cart(true);break}
case 'del':s.cart.splice(id,1);save();cart(true);break;
case 'checkout':checkout();break;
case 'orders':show('متابعة الطلبات',orders());break;
case 'admin':manage(v||'orders');break;
case 'manage':case 'track':order(id,a==='manage');break;
case 'move':{const k=v.split('/')[1];transition(s,s.orders.find(o=>o.no===ix),k);paint();order(ix,true);break}
case 'info':guide();break;
case 'reset':show('مسح بيانات التجربة',`<p>هل تحبي تمسحي كل الطلبات والتعديلات التجريبية المحفوظة في المتصفح ده؟</p>${btn('confirmreset','','مسح التجربة')}${btn('info','','رجوع','soft full')}`);break;
case 'confirmreset':s=seed();filter='all';paint();panel.close();break;
}
}catch(ex){error(ex.message)}
});
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
panel.addEventListener('close',()=>{const movie=panel.querySelector('video');if(movie)movie.pause()});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}),{threshold:.035});
function observeItems(){$$('.rise').forEach(el=>observer.observe(el))}
function atelier(){
const feature=$('.feature'),image=feature.querySelector('img'),wrap=document.createElement('div');wrap.className='styledpic';image.replaceWith(wrap);wrap.append(image);
wrap.insertAdjacentHTML('beforeend',act('detail',1,'<i>+</i><span>شمعة الفاوانيا</span>','spot wax')+act('detail',5,'<i>+</i><span>عطر المسك</span>','spot scent'));
const section=feature.querySelector('h2').parentNode;
section.querySelector('p').textContent='لمسة عطر ووردة من الشمع ورسالة ليها لوحدها. اضغطي على أي قطعة في الصورة عشان تشوفي تفاصيلها، أو ابدئي بالاتنين وكمّلي الهدية بذوقك.';
section.querySelector('.main').dataset.a='giftset';section.querySelector('.main').textContent='خصّصي البوكس ده';
const intro=document.createElement('section');intro.className='paperstory rise';intro.id='letter';
intro.innerHTML=`<div><svg class="flourish" viewBox="0 0 350 85" aria-hidden="true"><path pathLength="1" d="M1 66C79 86 87 4 127 31S72 76 91 43C111 7 158 61 177 30C163 44 148 12 161 10C172 8 180 41 180 41C180 41 200 2 205 16S188 38 182 34C217 34 250 88 293 54S285 7 274 31S326 58 349 23"/></svg><h2>كلمتين من القلب</h2><p>اكتبي اسمها ورسالتك، وافتحي الظرف عشان تشوفي الكارت قبل ما يتحط في الهدية.</p>
${field('اسم صاحبة الهدية','person','id="introTo" placeholder="مثلاً، مريم" maxlength="25"')}
<label>رسالتك<textarea id="introNote" placeholder="مبروك يا أجمل عروسة" maxlength="82" rows="2"></textarea></label>${btn('carry','','كمّلي هديّتك بالكارت ده','main')}</div>
<div class="samplebox">${envelope().replace('data-a="flip"','data-a="sample"').replaceAll('id="','data-s="')}</div>`;
feature.after(intro);
const env=intro.querySelector('.envwrap');
const update=open=>{env.classList.toggle('opened',open);env.setAttribute('aria-expanded',open);$('[data-s=dear]').textContent='إلى '+($('#introTo').value.trim()||'مريم');$('[data-s=msg]').textContent=$('#introNote').value.trim()||'كل مرة بشوفك مبسوطة بفرح كأن الفرح ليا. مبروك يا أجمل عروسة';$('[data-s=openword]').textContent=open?'اقفلي الظرف':'افتحي رسالتك'};
update(false);
$('#introNote').oninput=$('#introTo').oninput=()=>update(true);
env.onclick=()=>update(!env.classList.contains('opened'));
$('[data-a=carry]').onclick=()=>{card={to:$('#introTo').value.trim(),note:$('#introNote').value.trim(),tone:'نبيتي'};parts=[];opened=true;box()};
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){update(true);reveal.disconnect()}}),{threshold:.57});reveal.observe(env);
}
;
'use strict';
const theatre=$('.theatre'),unveil=$('#unwrap'),direct=$('#unlabel'),design=$('#design');
function unwrap(open){
theatre.classList.toggle('unwrapped',open);
unveil.setAttribute('aria-label',open?'اقفلي الهدية':'افتحي الهدية');
unveil.setAttribute('aria-expanded',open);
$('.pins').inert=!open;
direct.querySelector('span').textContent=open?'خصّصي البوكس ده':'افتحي الهدية';
design.querySelector('span').textContent=open?'اختاري القطع':'كوّني بوكسك';
design.dataset.a=open?'giftset':'box';
}
unveil.onclick=()=>unwrap(!theatre.classList.contains('unwrapped'));
$('.undo').onclick=()=>{unwrap(false);unveil.focus({preventScroll:true})};
direct.onclick=()=>theatre.classList.contains('unwrapped')?design.click():unwrap(true);
if(!reduced.matches){
const motion=(x=0,y=0)=>{
theatre.style.setProperty('--shift',(-x*10)+'px');theatre.style.setProperty('--offset',(-y*8)+'px');
theatre.style.setProperty('--ry',(x*9)+'deg');theatre.style.setProperty('--rx',(-y*8)+'deg')
};
theatre.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=theatre.getBoundingClientRect();motion((e.clientX/r.width-.5),((e.clientY-r.top)/r.height-.5))};
theatre.onpointerleave=()=>motion();
let waiting=false;
addEventListener('scroll',()=>{if(!waiting){waiting=true;requestAnimationFrame(()=>{theatre.style.setProperty('--roll',Math.min(1,scrollY/theatre.offsetHeight));waiting=false})}},{passive:true});
}
const gallery=$('.gallery'),track=$('#products'),dots=$('.indicators');
let index=0,drag=null,cards=[],stopClick=false;
function arrange(shift=0){
const width=cards[0]?.offsetWidth;
if(!width)return;
const gap=window.innerWidth<=800?innerWidth*.054:Math.min(innerWidth*.022,35);
const unit=width+gap;
const count=cards.length;
cards.forEach((el,i)=>{
let offset=i-index;
if(offset>count/2)offset-=count;
if(offset<-count/2)offset+=count;
const x=-offset+shift/unit,dist=Math.abs(x),edge=dist>2.51;
const old=Number(el.dataset.offset);
const wrap=Math.abs(old-x)>count/2;
if(wrap&&!drag){el.style.transition='none';el.style.opacity=0;el.style.transform='translateX(calc(-50% + '+x*unit+'px))';el.getBoundingClientRect();el.style.transition=''}
el.dataset.offset=x;
el.style.transform='translateX(calc(-50% + '+x*unit+'px)) translateY('+Math.min(72,dist*dist*width*.055)+'px) rotate('+x*5+'deg) scale('+(1-Math.min(dist,3)*.032)+')';
el.style.zIndex=String(20-Math.round(dist*4));
el.style.opacity=edge?'0':'1';
el.inert=edge||Math.abs(x*unit)>innerWidth/2+width*.12;
});
[...dots.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
function select(i){if(!cards.length)return;index=(i%cards.length+cards.length)%cards.length;arrange()}
function setGallery(){
cards=[...track.children];index=0;dots.replaceChildren();
cards.forEach((el,i)=>{
el.classList.remove('rise');el.querySelector('img').draggable=false;
const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','عرض '+el.querySelector('.title').textContent);
b.onclick=()=>select(i);dots.append(b)
});
select(0)
}
$('#next').onclick=()=>select(index+1);$('#prev').onclick=()=>select(index-1);
gallery.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(index+(e.key==='ArrowLeft'?1:-1))}};
gallery.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;stopClick=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId,delta:0,t:performance.now()}};
gallery.onpointermove=e=>{
if(!drag||drag.id!==e.pointerId)return;
const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
if(!stopClick&&Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>7){drag=null;return}
if(!stopClick&&Math.abs(dx)<7)return;
if(!stopClick){gallery.setPointerCapture(e.pointerId);gallery.classList.add('dragging');stopClick=true}
drag.delta=dx;arrange(Math.sign(dx)*Math.min(Math.abs(dx),cards[0].offsetWidth*.85))
};
function finishDrag(e){
if(!drag||e.pointerId!==drag.id)return;
const shift=drag.delta,ms=performance.now()-drag.t;drag=null;
gallery.classList.remove('dragging');
if(stopClick)select(index+((e.type!=='pointercancel'&&(Math.abs(shift)>cards[0].offsetWidth*.18||Math.abs(shift)/Math.max(1,ms)>.34))?Math.sign(shift):0));
}
gallery.onpointercancel=gallery.onpointerup=finishDrag;
gallery.addEventListener('click',e=>{if(stopClick&&e.detail!==0){e.preventDefault();e.stopPropagation();stopClick=false}},true);
addEventListener('resize',()=>arrange(),{passive:true});
const formF=$('#occasion'),fields=formF.elements;
let currentFavor=3;
fields.day.min=today();
function renderFavor(){
const p=s.products[currentFavor],q=+fields.guests.value;
const v=Number.isInteger(q)&&q>0&&q<=p.stock?q:0;
const discount=promotion(p,v,s.rules);
$('#saving').textContent=!v?'المتاح '+p.stock+' قطعة':discount?'وفّرتِ '+fmt(discount)+' على '+v+(v>=3&&v<=10?' قطع':' قطعة'):v+' قطعة × '+fmt(p.price);
$('#occasionprice').textContent=v?fmt(p.price*v-discount):'';
$('#favor-add').disabled=!v;
$('#couple').textContent=fields.message.value.trim()||'فرحتنا أحلى بيكم';
$('#partyday').textContent=fields.day.value?fields.day.value.split('-').reverse().join('  ·  '):'مع الحب';
$('.souvenir').style.setProperty('--color',({'نبيتي':'#6b1029','وردي':'#ad5365','عاجي':'#8b6954','ذهبي':'#997137'})[fields.ribbon.value]||'#6b1029');
$('.stock-note').textContent='المقاس '+p.sizes[0]+' · '+(benefit(p)?benefit(p)+' · ':'')+'الشحن بيتحسب في السلة';
}
function setFavor(i=currentFavor){
currentFavor=i;
const p=s.products[i],shot=$('#favshot');
if(!shot.src.endsWith(pic(i))){shot.src=pic(i);if(!reduced.matches)shot.animate([{opacity:.35,scale:1.08},{opacity:1,scale:1}],{duration:610,easing:'ease-out'})}
shot.alt=p.name;
fields.guests.max=p.stock;
fields.ribbon.innerHTML=opt(p.colors,fields.ribbon.value);
$('.favs').innerHTML=[3,1,5].map(j=>'<button type="button" data-p="'+j+'" aria-pressed="'+(i===j)+'">'+esc(s.products[j].name)+'</button>').join('');
renderFavor()
}
$('.favs').onclick=e=>{const b=e.target.closest('[data-p]');if(b)setFavor(+b.dataset.p)};
formF.addEventListener('input',renderFavor);
formF.addEventListener('submit',e=>{
e.preventDefault();e.stopPropagation();
const p=s.products[currentFavor];
if(!formF.checkValidity()||fields.day.value<today())return;
addLine({id:currentFavor,qty:+fields.guests.value,color:fields.ribbon.value,size:p.sizes[0],date:fields.day.value,note:fields.message.value.trim()||'فرحتنا أحلى بيكم'});
});
atelier();paint();
})();