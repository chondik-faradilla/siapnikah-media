/* siapnikah.id — tampilan khusus aplikasi: bilah atas, menu bawah 3D, Hub, layar Temukan. */
(function(){
var H=document.documentElement;
if(!H.classList.contains('sn-app'))return;
var B=document.body,path=location.pathname.replace(/\/+$/,'')+'/';
var logged=B.classList.contains('logged-in');
var IMG='/wp-content/plugins/siapnikah-platform/public/images/';
var NAV=[
 {p:'/jelajah/',t:'Temukan',k:'temukan'},
 {p:'/pengagum/',t:'Tertarik',k:'tertarik'},
 {menu:true,t:'Menu',k:'menu'},
 {p:'/pesan/',t:'Pesan',k:'pesan'},
 {p:'/dashboard/',t:'Saya',k:'saya'}
];
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ic(n){var i=el('i','ti '+n);i.setAttribute('aria-hidden','true');return i}
function img3d(k,cls){var m=el('img',cls||'sna-ic');m.src=IMG+'sn-ic-'+k+'.png';m.alt='';m.setAttribute('aria-hidden','true');m.loading='lazy';return m}
var tab=null;NAV.forEach(function(x){if(x.p&&x.p===path)tab=x});

/* Navigasi mulus: selama di mode aplikasi, bawa tanda ?snapp=1 ke link internal
   agar halaman berikutnya tetap tampil sebagai aplikasi (juga di browser biasa). */
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
 var raw=a.getAttribute('href');if(!raw||raw.charAt(0)==='#')return;
 if(/^(mailto:|tel:|javascript:)/i.test(raw))return;
 if(a.hasAttribute('download'))return;
 if(a.target&&a.target!=='_self')return;
 var u;try{u=new URL(a.href,location.href)}catch(_){return}
 if(u.origin!==location.origin)return;
 if(u.searchParams.get('snapp')==='1')return;
 u.searchParams.set('snapp','1');a.href=u.toString();
},true);

/* Belum masuk: layar utama aplikasi dimulai dari halaman Masuk. */
if(!logged){
 if(tab||path==='/'){location.replace('/masuk/?redirect='+encodeURIComponent(location.origin+'/jelajah/'))}
 return;
}
if(path==='/'){location.replace('/jelajah/');return}

/* Bilah atas */
var isTemukan=tab&&tab.p==='/jelajah/';
var top=el('div','sna-top');
if(!tab){var bk=el('button');bk.type='button';bk.setAttribute('aria-label','Kembali');bk.appendChild(ic('ti-arrow-left'));
 bk.addEventListener('click',function(){if(history.length>1){history.back()}else{location.href='/jelajah/?snapp=1'}});top.appendChild(bk)}
if(isTemukan){
 H.classList.add('sn-app-temukan');
 var lg=el('img','sna-top__logo');lg.src=IMG+'sn-logo-mark.svg';lg.alt='siapnikah.id';lg.width=26;lg.height=48;top.appendChild(lg);
 top.appendChild(el('p','sna-top__brand','siapnikah.id'));
 top.appendChild(el('span','sna-top__sp'));
 var fb=el('button');fb.type='button';fb.setAttribute('aria-label','Atur pencarian');fb.setAttribute('aria-expanded','false');fb.appendChild(ic('ti-adjustments-horizontal'));
 fb.addEventListener('click',function(){var on=H.classList.toggle('sn-app-filter');fb.setAttribute('aria-expanded',on?'true':'false')});
 top.appendChild(fb);
}else{
 var title=tab?tab.t:((document.title||'').split(/\s[–—|-]\s/)[0]);
 top.appendChild(el('p','sna-top__t',title));
}
var bell=el('a');bell.href='/notifikasi/';bell.setAttribute('aria-label','Notifikasi');bell.appendChild(ic('ti-bell'));top.appendChild(bell);
B.insertBefore(top,B.firstChild);

if(tab){H.classList.add('sn-app-'+tab.t.toLowerCase())}

/* Hub (Menu) — panel fasilitas member, data dari halaman web yang sudah ada */
var hub=buildHub();B.appendChild(hub);
function openHub(){hub.classList.add('is-on');H.classList.add('sn-app-hub')}
function closeHub(){hub.classList.remove('is-on');H.classList.remove('sn-app-hub')}

/* Menu bawah 3D */
var nav=el('nav','sna-nav');nav.setAttribute('aria-label','Menu aplikasi');
NAV.forEach(function(x){
 if(x.menu){
  var mb=el('button','sna-nav__item sna-nav__menu');mb.type='button';mb.setAttribute('aria-label','Menu fasilitas');
  var chip=el('span','sna-menu-chip');chip.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  mb.appendChild(chip);mb.appendChild(el('span','sna-nav__t',x.t));
  mb.addEventListener('click',function(){hub.classList.contains('is-on')?closeHub():openHub()});
  nav.appendChild(mb);return;
 }
 var a=el('a','sna-nav__item'+(x===tab?' is-on':''));a.href=x.p;if(x===tab)a.setAttribute('aria-current','page');
 a.appendChild(img3d(x.k));a.appendChild(el('span','sna-nav__t',x.t));nav.appendChild(a);
});
B.appendChild(nav);

function buildHub(){
 var groups=[
  {h:'Perkenalan',items:[
   {k:'tertarik',t:'Tertarik',p:'/pengagum/'},
   {k:'pesan',t:'Pesan',p:'/pesan/'},
   {k:'cerita',t:'Cerita',p:'/cerita/'},
   {k:'ajak',t:'Ajak Teman',soon:1}
  ]},
  {h:'Siapkan diri',items:[
   {k:'kenali',t:'Cermin Diri',p:'/cermin-diri/'},
   {k:'kecocokan',t:'Tes Kecocokan',p:'/tes-kecocokan/'},
   {k:'ruang',t:'Ruang Bicara',p:'/ruang-bicara/'},
   {k:'progres',t:'Progres',soon:1}
  ]},
  {h:'Layanan & akun',items:[
   {k:'artikel',t:'Artikel',p:'/blog/'},
   {k:'ring',t:'Premium',p:'/upgrade/'},
   {k:'agenda',t:'Agenda',soon:1},
   {k:'saya',t:'Profil / CV',p:'/profil/'},
   {k:'pengaturan',t:'Pengaturan',soon:1}
  ]}
 ];
 var ov=el('div','sna-hub');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Fasilitas member');
 var hd=el('div','sna-hub__hd');
 hd.appendChild(el('p','sna-hub__h','Fasilitas member'));
 var xb=el('button','sna-hub__x');xb.type='button';xb.setAttribute('aria-label','Tutup');xb.appendChild(ic('ti-x'));
 xb.addEventListener('click',function(){closeHub()});hd.appendChild(xb);ov.appendChild(hd);
 var sc=el('div','sna-hub__sc');
 groups.forEach(function(g){
  sc.appendChild(el('p','sna-hub__gh',g.h));
  var grid=el('div','sna-hub__grid');
  g.items.forEach(function(it){
   var tile=it.soon?el('div','sna-tile is-soon'):el('a','sna-tile');
   if(!it.soon){tile.href=it.p}
   var ib=el('span','sna-tile__ic');ib.appendChild(img3d(it.k,'sna-tile__img'));tile.appendChild(ib);
   tile.appendChild(el('span','sna-tile__t',it.t));
   if(it.soon){tile.appendChild(el('span','sna-tile__soon','Segera'))}
   grid.appendChild(tile);
  });
  sc.appendChild(grid);
 });
 ov.appendChild(sc);
 return ov;
}

/* Layar "Saling tertarik": muncul saat kirim minat ternyata berbalas. */
if(H.classList.contains('sn-app-temukan')){
 var toast=document.querySelector('.sn-sw-toast');
 if(toast&&window.MutationObserver){
  var m=el('div','sna-match');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Saling tertarik');
  var c=el('div','sna-match__ic');c.appendChild(ic('ti-heart-handshake'));m.appendChild(c);
  m.appendChild(el('p','sna-match__h','Saling tertarik'));
  m.appendChild(el('p','sna-match__p','Kalian sama-sama berminat. Mulai dengan salam dan satu pertanyaan yang tulus.'));
  var go=el('a',null,'Kirim pesan');go.href='/pesan/';m.appendChild(go);
  var cl=el('button',null,'Lanjut melihat profil');cl.type='button';cl.addEventListener('click',function(){m.classList.remove('is-on')});m.appendChild(cl);
  B.appendChild(m);
  new MutationObserver(function(){if(toast.classList.contains('is-on')&&/saling minat/i.test(toast.textContent||'')){m.classList.add('is-on');go.focus()}})
   .observe(toast,{attributes:true,childList:true,characterData:true,subtree:true});
 }
}
})();
