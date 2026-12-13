let cfg,csrf;const $=s=>document.querySelector(s),pv=$('#pv');
const get=(o,k)=>k.split('.').reduce((a,b)=>a&&a[b],o),set=(o,k,v)=>{const p=k.split('.'),l=p.pop();p.reduce((a,b)=>a[b],o)[l]=v};
const push=()=>pv.contentWindow&&pv.contentWindow.postMessage({cfg},location.origin);
const say=t=>$('#msg').textContent=t;
async function api(u,o={}){o.headers={...(o.headers||{}),'X-CSRF-Token':csrf||''};const r=await fetch(u,o);
 if(r.status===401&&u!=='/api/login'){show(false);throw new Error('Sesi berakhir')}return r}
function show(on){$('#login').hidden=on;$('#editor').hidden=!on}
function fld(host,label,key,type='text',a={}){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type=type;Object.assign(i,a);
 i.value=get(cfg,key);i.oninput=()=>{set(cfg,key,type==='range'?+i.value:i.value);push()};l.append(i);host.append(l)}
function sel(host,label,key,opts){const l=document.createElement('label');l.textContent=label;const s=document.createElement('select');
 opts.forEach(([v,t])=>s.add(new Option(t,v)));s.value=get(cfg,key);s.onchange=()=>{set(cfg,key,s.value);push()};l.append(s);host.append(l)}
function up(host,label,key){const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp,image/gif';
 i.onchange=async()=>{const f=new FormData();f.append('file',i.files[0]);try{const r=await api('/api/admin/upload',{method:'POST',body:f}),j=await r.json();
  if(!r.ok)return say(j.error);set(cfg,key,j.url);push();say('Foto terunggah. Klik Simpan perubahan.')}catch(e){say(e.message)}};
 const c=document.createElement('button');c.className='s';c.textContent='Hapus foto';c.onclick=()=>{set(cfg,key,'');push()};l.append(i,c);host.append(l)}
const grp=t=>{const f=document.createElement('fieldset'),g=document.createElement('legend');g.textContent=t;f.append(g);$('#form').append(f);return f};
const R=(min,max)=>({min,max});
function build(){$('#form').replaceChildren();
 let g=grp('Profil');fld(g,'Nama','profile.name');fld(g,'Deskripsi','profile.desc');fld(g,'Bio','profile.bio');up(g,'Foto profil','profile.photo');
 sel(g,'Bentuk foto','profile.shape',[['circle','Lingkaran'],['rounded','Kotak membulat']]);fld(g,'Ukuran foto','profile.size','range',R(60,260));fld(g,'Posisi foto horizontal','profile.x','range',R(0,100));fld(g,'Posisi foto vertikal','profile.y','range',R(0,100));
 fld(g,'Ukuran nama','profile.nameSize','range',R(16,56));fld(g,'Warna nama','profile.nameColor','color');fld(g,'Warna teks','profile.textColor','color');
 g=grp('Background');up(g,'Foto background','bg.image');fld(g,'Ukuran (zoom %)','bg.zoom','range',R(100,250));fld(g,'Posisi horizontal','bg.x','range',R(0,100));fld(g,'Posisi vertikal','bg.y','range',R(0,100));
 fld(g,'Blur','bg.blur','range',R(0,30));fld(g,'Kecerahan %','bg.bright','range',R(30,150));fld(g,'Transparansi %','bg.opacity','range',R(10,100));
 cfg.links.forEach((l,i)=>{const k='links.'+i+'.';g=grp('Tautan: '+l.name);fld(g,'Nama',k+'name');fld(g,'URL (https://...)',k+'url','url');fld(g,'Singkatan ikon',k+'abbr','text',{maxLength:3});up(g,'Ikon / foto',k+'icon');
  fld(g,'Ukuran ikon',k+'iconSize','range',R(24,72));fld(g,'Tinggi tombol',k+'btnSize','range',R(44,100));fld(g,'Warna',k+'color','color');fld(g,'Transparansi',k+'opacity','range',R(5,60));
  [['↑',-1],['↓',1]].forEach(([t,d])=>{const b=document.createElement('button');b.className='s';b.textContent=t;b.onclick=()=>{const j=i+d;if(j<0||j>=cfg.links.length)return;[cfg.links[i],cfg.links[j]]=[cfg.links[j],cfg.links[i]];build();push()};g.append(b)});
  const x=document.createElement('button');x.className='s';x.textContent='Hapus';x.onclick=()=>{if(confirm('Hapus tautan ini?')){cfg.links.splice(i,1);build();push()}};g.append(x)});
 const add=document.createElement('button');add.textContent='+ Tambah tautan';add.onclick=()=>{cfg.links.push({id:'l'+Date.now(),name:'Baru',abbr:'+',url:'https://',icon:'',iconSize:40,btnSize:60,color:'#2b7bff',opacity:18});build();push()};$('#form').append(add)}
async function load(){const r=await api('/api/admin/me');csrf=(await r.json()).csrf;cfg=await (await fetch('/api/site')).json();show(true);build();pv.onload=push;push()}
$('#go').onclick=async()=>{$('#err').textContent='';const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:$('#u').value,password:$('#pw').value})}),j=await r.json();
 if(!r.ok)return $('#err').textContent=j.error;$('#pw').value='';csrf=j.csrf;load()};
$('#save').onclick=async()=>{const r=await api('/api/admin/site',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(cfg)});say(r.ok?'Tersimpan.':(await r.json()).error)};
$('#out').onclick=async()=>{await api('/api/admin/logout',{method:'POST'});location.reload()};
load().catch(()=>show(false));
