// Buat/ubah akun admin: npm run create-admin
const rl=require('readline').createInterface({input:process.stdin,output:process.stdout}),bcrypt=require('bcryptjs'),{db}=require('./db');
const q=t=>new Promise(r=>rl.question(t,r));
(async()=>{const u=(await q('Username: ')).trim(),p=await q('Password (min 12 karakter): ');
if(!u||p.length<12){console.log('Username kosong atau password < 12 karakter.');process.exit(1)}
db.prepare('delete from admin').run();db.prepare('insert into admin(username,hash) values(?,?)').run(u.toLowerCase(),bcrypt.hashSync(p,12));
console.log('Admin disimpan (hash bcrypt).');rl.close()})();
