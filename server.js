const express=require('express'),helmet=require('helmet'),multer=require('multer'),bcrypt=require('bcryptjs'),crypto=require('crypto'),path=require('path'),fs=require('fs');
const {db,ROOT}=require('./db');
const PROD=process.env.NODE_ENV==='production',IDLE=15*60e3,LOCK=15*60e3,UP=path.join(ROOT,'uploads');
const DEF={profile:{name:'NNUUYSYH TREE',desc:'Semua tautanku di satu tempat',bio:'Halo! Selamat datang.',photo:'',size:120,shape:'circle',x:50,y:50,nameSize:28,nameColor:'#ffffff',textColor:'#dbeafe'},
bg:{image:'',zoom:100,x:50,y:50,blur:0,bright:100,opacity:100},
links:[['Instagram','IG','#e1306c'],['TikTok','TT','#111827'],['WhatsApp','WA','#25d366'],['YouTube','YT','#ff0033'],['Telegram','TG','#2aabee'],['GitHub','GH','#24292f']].map((a,i)=>({id:'l'+i,name:a[0],abbr:a[1],url:'https://example.com',icon:'',iconSize:40,btnSize:60,color:a[2],opacity:18}))};
const getCfg=()=>{const r=db.prepare("select v from kv where k='site'").get();return r?JSON.parse(r.v):DEF};
const app=express();if(PROD)app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],imgSrc:["'self'","data:","blob:"],styleSrc:["'self'","'unsafe-inline'"],scriptSrc:["'self'"],frameAncestors:["'self'"]}}}));
app.use(express.json({limit:'200kb'}));
const cookie=r=>Object.fromEntries((r.headers.cookie||'').split(';').map(s=>s.trim().split('=')).filter(a=>a[0]));
const sameStr=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&crypto.timingSafeEqual(a,b)};
function auth(req,res,next){const t=cookie(req).sid,s=t&&db.prepare('select * from sessions where token=?').get(t);
 if(!s||Date.now()-s.last>IDLE){if(s)db.prepare('delete from sessions where token=?').run(t);return res.status(401).json({error:'Sesi berakhir. Silakan login lagi.'})}
 if(req.method!=='GET'&&!sameStr(req.get('x-csrf-token')||'',s.csrf))return res.status(403).json({error:'Token CSRF tidak valid.'});
 db.prepare('update sessions set last=? where token=?').run(Date.now(),t);req.s=s;next()}
const setCookie=(res,v,age)=>res.setHeader('Set-Cookie',`sid=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${PROD?'; Secure':''}`);
// --- login dengan pembatasan 5 percobaan / kunci 15 menit
app.post('/api/login',(req,res)=>{const u=String(req.body.username||'').toLowerCase().slice(0,60),p=String(req.body.password||'').slice(0,200),now=Date.now();
 const keys=['ip:'+req.ip,'u:'+u];
 for(const k of keys){const a=db.prepare('select * from attempts where key=?').get(k);if(a&&a.until>now)return res.status(429).json({error:`Terkunci. Coba lagi dalam ${Math.ceil((a.until-now)/60000)} menit.`})}
 const row=db.prepare('select * from admin where username=?').get(u);
 const ok=bcrypt.compareSync(p,row?row.hash:'$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalid.');
 if(!row||!ok){for(const k of keys){const a=db.prepare('select * from attempts where key=?').get(k),n=(a?a.n:0)+1;
  db.prepare('insert or replace into attempts values(?,?,?)').run(k,n>=5?0:n,n>=5?now+LOCK:0)}
  return res.status(401).json({error:'Username atau password salah.'})}
 keys.forEach(k=>db.prepare('delete from attempts where key=?').run(k));
 db.prepare('delete from sessions where last<?').run(now-IDLE);
 const token=crypto.randomBytes(32).toString('hex'),csrf=crypto.randomBytes(24).toString('hex');
 db.prepare('insert into sessions values(?,?,?)').run(token,csrf,now);setCookie(res,token,900);res.json({csrf})});
app.post('/api/admin/logout',auth,(req,res)=>{db.prepare('delete from sessions where token=?').run(req.s.token);setCookie(res,'',0);res.json({ok:1})});
app.get('/api/admin/me',auth,(req,res)=>res.json({csrf:req.s.csrf}));
app.get('/api/site',(req,res)=>res.json(getCfg()));
// --- simpan (validasi URL & ikon agar tidak ada javascript:)
const okUrl=u=>u===''||/^(https?:\/\/|mailto:|tel:)/i.test(u),okImg=u=>u===''||/^\/uploads\/[a-f0-9]{32}\.(png|jpg|webp|gif)$/.test(u);
app.put('/api/admin/site',auth,(req,res)=>{const c=req.body,p=c&&c.profile,b=c&&c.bg;
 if(!p||!b||!Array.isArray(c.links)||c.links.length>40||!okImg(p.photo)||!okImg(b.image)||c.links.some(l=>!okUrl(String(l.url))||!okImg(l.icon)))return res.status(400).json({error:'Data tidak valid (cek URL tautan, harus diawali http/https).'});
 db.prepare("insert or replace into kv values('site',?)").run(JSON.stringify(c));res.json({ok:1})});
// --- unggah foto: batas 3 MB, cek tanda file asli (bukan sekadar ekstensi)
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:3*1024*1024,files:1}});
const sniff=b=>b.slice(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))?'png':b.slice(0,3).equals(Buffer.from('ffd8ff','hex'))?'jpg':b.slice(0,4).toString()==='RIFF'&&b.slice(8,12).toString()==='WEBP'?'webp':/^GIF8[79]a/.test(b.slice(0,6).toString())?'gif':null;
app.post('/api/admin/upload',auth,(req,res)=>upload.single('file')(req,res,e=>{
 const t=!e&&req.file&&sniff(req.file.buffer);if(!t)return res.status(400).json({error:e&&e.code==='LIMIT_FILE_SIZE'?'Maksimal 3 MB.':'File harus PNG, JPG, WEBP, atau GIF.'});
 const n=crypto.randomBytes(16).toString('hex')+'.'+t;fs.writeFileSync(path.join(UP,n),req.file.buffer);res.json({url:'/uploads/'+n})}));
app.get('/api/admin/backup',auth,async(req,res)=>{const f=path.join(ROOT,'database','backup.db');await db.backup(f);res.download(f,`nnuuysyh-backup-${new Date().toISOString().slice(0,10)}.db`)});
// --- file statis (hanya daftar putih; backend/ & database/ tidak pernah disajikan)
app.use('/uploads',express.static(UP,{index:false,setHeaders:r=>r.setHeader('X-Content-Type-Options','nosniff')}));
app.use('/assets',express.static(path.join(ROOT,'assets')));
['index.html','style.css','script.js','admin.html','admin.css','admin.js'].forEach(f=>app.get(f==='index.html'?'/':'/'+f,(q,r)=>r.sendFile(path.join(ROOT,f))));
app.get('/admin',(q,r)=>r.sendFile(path.join(ROOT,'admin.html')));
app.listen(process.env.PORT||3000,()=>console.log('NNUUYSYH TREE jalan di port '+(process.env.PORT||3000)));
