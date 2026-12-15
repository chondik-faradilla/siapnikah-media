/* siapnikah.id — mode kartu geser untuk jelajah member (HP) */
(function(){
var root=document.getElementById('sn-sw');if(!root)return;
var grid=document.querySelector('.sn-member-grid');
var src=[].slice.call(document.querySelectorAll('.sn-member-card[data-sw-id]'));
if(!grid||!src.length)return;
var css='.sn-sw-tog{display:none;gap:6px;padding:5px;margin:4px 0 16px;background:#F1EEE2;border-radius:999px;width:max-content}'
+'.sn-sw-tog button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;font:700 14px Inter,system-ui,sans-serif;color:#3d4a44}'
+'.sn-sw-tog button[aria-pressed=true]{background:#fff;color:#105C43;box-shadow:0 2px 0 rgba(16,92,67,.12),0 6px 14px -8px rgba(16,92,67,.4)}'
+'.sn-sw-tog button:focus-visible{outline:2px solid #2D6A4F;outline-offset:2px}'
+'@media(max-width:768px){.sn-sw-tog{display:inline-flex}}'
+'.sn-sw{position:relative;margin:0 auto 24px;max-width:420px}'
+'.sn-sw-deck{position:relative;height:min(64vh,520px);touch-action:pan-y;user-select:none;-webkit-user-select:none}'
+'.sn-sw-card{position:absolute;inset:0;border-radius:26px;overflow:hidden;background:#F8F4E3;box-shadow:0 4px 0 rgba(16,92,67,.08),0 22px 40px -18px rgba(16,92,67,.45);transform-origin:50% 90%;will-change:transform;cursor:grab}'
+'.sn-sw-card.is-drag{cursor:grabbing}'
+'.sn-sw-card.is-anim{transition:transform .35s cubic-bezier(.2,.8,.2,1),opacity .35s ease}'
+'.sn-sw-ph{position:absolute;inset:0;background:linear-gradient(160deg,#95D5B2,#2D6A4F);background-size:cover;background-position:center 25%}'
+'.sn-sw-ph.is-blur{filter:blur(14px) saturate(.9);transform:scale(1.15)}'
+'.sn-sw-ini{position:absolute;inset:0;display:grid;place-items:center;font:800 120px/1 "Plus Jakarta Sans",system-ui,sans-serif;color:rgba(255,255,255,.9);text-shadow:0 10px 30px rgba(0,0,0,.2)}'
+'.sn-sw-lock{position:absolute;top:16px;left:16px;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.92);font:700 12.5px Inter,sans-serif;color:#105C43}'
+'.sn-sw-info{position:absolute;left:0;right:0;bottom:0;padding:70px 20px 20px;background:linear-gradient(0deg,rgba(11,40,30,.92) 0%,rgba(11,40,30,.55) 55%,transparent 100%);color:#fff}'
+'.sn-sw-info h3{margin:0 0 6px;font:800 26px/1.15 "Plus Jakarta Sans",system-ui,sans-serif;letter-spacing:-.02em;color:#fff}'
+'.sn-sw-info p{margin:4px 0 0;display:flex;align-items:center;gap:7px;font:500 15px Inter,sans-serif;color:rgba(255,255,255,.88)}'
+'.sn-sw-prem{display:inline-block;vertical-align:middle;margin-left:6px;padding:3px 9px;border-radius:999px;font:700 11.5px Inter,sans-serif;background:linear-gradient(170deg,#F08A6E,#E76F51);color:#fff}'
+'.sn-sw-st{position:absolute;top:28px;padding:6px 14px;border:3px solid;border-radius:12px;font:800 22px "Plus Jakarta Sans",sans-serif;letter-spacing:.02em;opacity:0;background:rgba(255,255,255,.85)}'
+'.sn-sw-st--yes{left:22px;color:#2D6A4F;transform:rotate(-12deg)}'
+'.sn-sw-st--no{right:22px;color:#E76F51;transform:rotate(12deg)}'
+'.sn-sw-btns{display:flex;justify-content:center;align-items:center;gap:22px;margin-top:18px}'
+'.sn-sw-btns button{all:unset;cursor:pointer;display:grid;place-items:center;border-radius:50%;transition:transform .15s ease}'
+'.sn-sw-btns button:active{transform:scale(.92)}'
+'.sn-sw-btns button:focus-visible{outline:2px solid #2D6A4F;outline-offset:3px}'
+'.sn-sw-btns .sn-sw-no{width:62px;height:62px;background:#fff;color:#E76F51;font-size:28px;box-shadow:0 4px 0 rgba(16,92,67,.12),0 12px 22px -12px rgba(16,92,67,.5)}'
+'.sn-sw-btns .sn-sw-info-btn{width:46px;height:46px;background:#fff;color:#2D6A4F;font-size:21px;box-shadow:0 3px 0 rgba(16,92,67,.12),0 10px 18px -12px rgba(16,92,67,.5)}'
+'.sn-sw-btns .sn-sw-yes .ti{font-size:32px}.sn-sw-btns .sn-sw-no .ti{font-size:28px}.sn-sw-btns .sn-sw-info-btn .ti{font-size:21px}'
+'.sn-sw-btns .sn-sw-yes{width:72px;height:72px;background:linear-gradient(160deg,#52B788,#2D6A4F);color:#fff;font-size:32px;box-shadow:0 5px 0 #1a4a38,0 16px 26px -12px rgba(16,92,67,.7)}'
+'.sn-sw-hint{text-align:center;margin:10px 0 0;font:500 13px Inter,sans-serif;color:#6b7a73}'
+'.sn-sw-end{position:absolute;inset:0;border-radius:26px;border:2px dashed rgba(16,92,67,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;font:500 15px/1.5 Inter,sans-serif;color:#3d4a44;background:#fff}'
+'.sn-sw-end b{font:800 20px "Plus Jakarta Sans",sans-serif;color:#1B1B2F}'
+'.sn-sw-end a,.sn-sw-end button{all:unset;cursor:pointer;padding:11px 18px;border-radius:14px;font:700 14.5px Inter,sans-serif;background:#2D6A4F;color:#fff;box-shadow:0 3px 0 #1a4a38}'
+'.sn-sw-end .alt{background:#fff;color:#105C43;border:1px solid rgba(16,92,67,.25);box-shadow:none}'
+'.sn-sw-toast{position:fixed;left:50%;bottom:24px;z-index:9999;transform:translate(-50%,20px);opacity:0;max-width:calc(100vw - 32px);padding:12px 16px;border-radius:16px;background:#1B1B2F;color:#fff;font:600 14px/1.4 Inter,sans-serif;box-shadow:0 14px 30px rgba(0,0,0,.3);transition:opacity .25s ease,transform .25s ease;pointer-events:none}'
+'.sn-sw-toast.is-on{opacity:1;transform:translate(-50%,0);pointer-events:auto}'
+'.sn-sw-toast a{color:#95D5B2;font-weight:800;margin-left:6px}'
+'@media(prefers-reduced-motion:reduce){.sn-sw-card.is-anim,.sn-sw-toast,.sn-sw-btns button{transition:none}}';
css+='.sn-sw-about{margin:10px 0 0;font:500 14px/1.45 Inter,system-ui,sans-serif;color:rgba(255,255,255,.93);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
+'.sn-sw-ready{margin:12px 0 2px;display:flex;align-items:center;gap:9px}'
+'.sn-sw-ready .lab{display:inline-flex;align-items:center;gap:5px;font:700 12px Inter,system-ui,sans-serif;color:#fff;white-space:nowrap}'
+'.sn-sw-ready .lab .ti{font-size:15px}'
+'.sn-sw-ready .bar{flex:1;height:7px;border-radius:999px;background:rgba(255,255,255,.28);overflow:hidden}'
+'.sn-sw-ready .fill{height:100%;border-radius:999px;background:linear-gradient(90deg,#95D5B2,#52B788)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var D=root.dataset,guest=D.guest==='1',still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var items=src.map(function(c){var d=c.dataset;return{id:d.swId,name:d.swName,age:d.swAge,city:d.swCity,edu:d.swEdu,photo:d.swPhoto,blur:d.swBlur==='1',prem:d.swPrem==='1',url:d.swUrl}});
var idx=0,mq=matchMedia('(max-width: 768px)'),KEY='sn_jelajah_view';
var META={};
function loadMeta(){
 if(!window.SN_SWIPE_META||!items.length)return;
 var ids=items.map(function(m){return m.id}).filter(Boolean);
 if(!ids.length)return;
 var qp='action=sn_swipe_meta&n='+encodeURIComponent(SN_SWIPE_META.nonce)+ids.map(function(i){return '&ids%5B%5D='+encodeURIComponent(i)}).join('');
 fetch(SN_SWIPE_META.url,{method:'POST',credentials:'include',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:qp})
  .then(function(r){return r.json()}).then(function(j){if(j&&j.success&&j.data){META=j.data;render()}}).catch(function(){});
}
function pref(v){try{if(v){localStorage.setItem(KEY,v)}else{return localStorage.getItem(KEY)}}catch(e){return null}}
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
function ic(n){var i=el('i','ti '+n);i.setAttribute('aria-hidden','true');return i}
/* tombol pilihan tampilan */
var tog=el('div','sn-sw-tog');tog.setAttribute('role','group');tog.setAttribute('aria-label','Pilih tampilan');
var bSw=el('button');bSw.type='button';bSw.appendChild(ic('ti-cards'));bSw.appendChild(document.createTextNode('Geser kartu'));
var bLi=el('button');bLi.type='button';bLi.appendChild(ic('ti-layout-grid'));bLi.appendChild(document.createTextNode('Daftar'));
tog.appendChild(bSw);tog.appendChild(bLi);grid.parentNode.insertBefore(tog,grid);
bSw.addEventListener('click',function(){pref('swipe');mode()});bLi.addEventListener('click',function(){pref('list');mode()});
/* kerangka dek */
var deck=el('div','sn-sw-deck');deck.tabIndex=0;deck.setAttribute('aria-label','Kartu member. Panah kanan untuk kirim minat, panah kiri untuk lewati, Enter untuk buka profil.');
var btns=el('div','sn-sw-btns');
var bNo=el('button','sn-sw-no');bNo.type='button';bNo.setAttribute('aria-label','Lewati');bNo.appendChild(ic('ti-x'));
var bInfo=el('button','sn-sw-info-btn');bInfo.type='button';bInfo.setAttribute('aria-label','Lihat profil lengkap');bInfo.appendChild(ic('ti-user'));
var bYes=el('button','sn-sw-yes');bYes.type='button';bYes.setAttribute('aria-label','Kirim minat');bYes.appendChild(ic('ti-heart'));
btns.appendChild(bNo);btns.appendChild(bInfo);btns.appendChild(bYes);
var hint=el('p','sn-sw-hint','Geser ke kanan untuk kirim minat, ke kiri untuk lewati. Ketuk kartu untuk melihat profil.');
root.appendChild(deck);root.appendChild(btns);root.appendChild(hint);
var toast=el('div','sn-sw-toast');toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);var tt;
function say(msg,link,label){toast.textContent=msg;if(link){var a=el('a',null,label);a.href=link;toast.appendChild(a)}toast.classList.add('is-on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('is-on')},link?5200:2600)}
function card(m){var c=el('div','sn-sw-card');var ph=el('div','sn-sw-ph'+(m.photo&&m.blur?' is-blur':''));if(m.photo){ph.style.backgroundImage='url("'+m.photo.replace(/"/g,'%22')+'")'}c.appendChild(ph);
if(!m.photo){c.appendChild(el('div','sn-sw-ini',(m.name||'?').charAt(0).toUpperCase()))}
if(m.photo&&m.blur){var l=el('span','sn-sw-lock');l.appendChild(ic('ti-lock'));l.appendChild(document.createTextNode('Foto terbuka setelah saling minat'));c.appendChild(l)}
var info=el('div','sn-sw-info');var h=el('h3',null,m.name+(m.age?', '+m.age:''));if(m.prem){h.appendChild(el('span','sn-sw-prem','Premium'))}info.appendChild(h);
if(m.city){var p=el('p');p.appendChild(ic('ti-map-pin'));p.appendChild(document.createTextNode(m.city));info.appendChild(p)}
if(m.edu){var q=el('p');q.appendChild(ic('ti-school'));q.appendChild(document.createTextNode(m.edu));info.appendChild(q)}
var _mt=META[m.id];
if(_mt&&_mt.about){info.appendChild(el('div','sn-sw-about',_mt.about))}
if(_mt&&_mt.pct){var rd=el('div','sn-sw-ready');var lab=el('span','lab');lab.appendChild(ic('ti-rosette-discount-check'));lab.appendChild(document.createTextNode('Profil '+_mt.pct+'%'));var bar=el('span','bar');var fl=el('span','fill');fl.style.width=_mt.pct+'%';bar.appendChild(fl);rd.appendChild(lab);rd.appendChild(bar);info.appendChild(rd)}
c.appendChild(info);c.appendChild(el('span','sn-sw-st sn-sw-st--yes','MINAT'));c.appendChild(el('span','sn-sw-st sn-sw-st--no','LEWATI'));return c}
function render(){deck.innerHTML='';if(idx>=items.length){var e=el('div','sn-sw-end');e.appendChild(el('b',null,'Semua sudah kamu lihat'));e.appendChild(el('span',null,'Ubah filter untuk menemukan member lain, atau lihat lagi dalam bentuk daftar.'));
var f=el('button',null,'Ubah filter');f.type='button';f.addEventListener('click',function(){var fb=document.querySelector('.sn-filter-bar');if(fb){fb.scrollIntoView({behavior:still?'auto':'smooth',block:'start'})}});
var r=el('button','alt','Ulangi dari awal');r.type='button';r.addEventListener('click',function(){idx=0;render()});e.appendChild(f);e.appendChild(r);deck.appendChild(e);btns.style.visibility='hidden';return}
btns.style.visibility='';for(var k=Math.min(items.length,idx+3)-1;k>=idx;k--){var c=card(items[k]);var depth=k-idx;c.style.transform='translateY('+(depth*10)+'px) scale('+(1-depth*.04)+')';c.style.zIndex=10-depth;if(depth===0){bind(c,items[k])}deck.appendChild(c)}}
function top(){return deck.querySelector('.sn-sw-card:last-child')}
function fly(dir,cb){var c=top();if(!c){cb&&cb();return}c.classList.add('is-anim');c.style.transform='translate('+(dir*window.innerWidth*1.2)+'px,-30px) rotate('+(dir*24)+'deg)';c.style.opacity='0';setTimeout(function(){idx++;render();cb&&cb()},still?0:300)}
function send(m){if(guest){say('Daftar gratis dulu untuk mengirim minat.',D.join,'Daftar');return false}
var body=new URLSearchParams();body.append('action','sn_send_interest');body.append('nonce',D.nonce);body.append('target_id',m.id);
fetch(D.ajax,{method:'POST',credentials:'same-origin',body:body}).then(function(r){return r.json().catch(function(){return{success:false}})}).then(function(j){
var d=j&&j.data||{};if(j&&j.success){var mutual=/mutual|saling/i.test(JSON.stringify(d));say(mutual?'Kalian saling minat! Sekarang kalian bisa mulai bercakap.':'Minat terkirim ke '+m.name+'.')}
else{var msg=(d&&d.message)||'Minat belum terkirim. Coba lagi.';if(/kuota|batas|limit|habis/i.test(msg)){say(msg,D.harga,'Lihat Premium')}else{say(msg)}}}).catch(function(){say('Koneksi bermasalah. Coba lagi.')});return true}
function like(){var m=items[idx];if(!m)return;if(send(m)===false){snap(top());return}fly(1)}
function pass(){if(!items[idx])return;fly(-1)}
function snap(c){if(!c)return;c.classList.add('is-anim');c.style.transform='';var s=c.querySelectorAll('.sn-sw-st');s[0].style.opacity=0;s[1].style.opacity=0;setTimeout(function(){c.classList.remove('is-anim')},350)}
function bind(c,m){var x0=0,y0=0,dx=0,dy=0,on=false,id=null;var yes=c.querySelector('.sn-sw-st--yes'),no=c.querySelector('.sn-sw-st--no');
c.addEventListener('pointerdown',function(e){on=true;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=dy=0;c.classList.add('is-drag');c.classList.remove('is-anim');try{c.setPointerCapture(id)}catch(_){} });
c.addEventListener('pointermove',function(e){if(!on)return;dx=e.clientX-x0;dy=e.clientY-y0;if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dx)<10)return;c.style.transform='translate('+dx+'px,'+(dy*.25)+'px) rotate('+(dx/18)+'deg)';yes.style.opacity=Math.max(0,Math.min(1,dx/100));no.style.opacity=Math.max(0,Math.min(1,-dx/100))});
function end(){if(!on)return;on=false;c.classList.remove('is-drag');if(dx>100){like()}else if(dx<-100){pass()}else if(Math.abs(dx)<6&&Math.abs(dy)<6){location.href=m.url}else{snap(c)}}
c.addEventListener('pointerup',end);c.addEventListener('pointercancel',function(){on=false;snap(c)})}
bNo.addEventListener('click',pass);bYes.addEventListener('click',like);bInfo.addEventListener('click',function(){var m=items[idx];if(m)location.href=m.url});
deck.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();like()}else if(e.key==='ArrowLeft'){e.preventDefault();pass()}else if(e.key==='Enter'){var m=items[idx];if(m)location.href=m.url}});
function mode(){var v=pref()||'swipe';var sw=mq.matches&&v==='swipe';root.hidden=!sw;grid.style.display=sw?'none':'';bSw.setAttribute('aria-pressed',sw?'true':'false');bLi.setAttribute('aria-pressed',sw?'false':'true')}
if(mq.addEventListener){mq.addEventListener('change',mode)}
render();mode();loadMeta();
})();
