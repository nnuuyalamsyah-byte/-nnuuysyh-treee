# NNUUYSYH TREE
Linktree bertema liquid glass biru dengan dashboard admin. Backend Node.js (Express + SQLite).

## Instalasi lokal
1. Install Node.js 18+.
2. `npm install`
3. `npm run create-admin` (buat username & password, disimpan sebagai hash bcrypt)
4. `npm start` → situs di http://localhost:3000, admin di http://localhost:3000/admin

## Hosting (disarankan: satu server untuk semuanya)
Gunakan VPS, Railway, Render, atau Fly.io yang punya penyimpanan permanen (volume) untuk folder `database/` dan `uploads/`.
- Set `NODE_ENV=production` (mengaktifkan cookie Secure) dan pasang HTTPS (mis. Caddy/nginx + Let's Encrypt, atau HTTPS bawaan platform).
- Jalankan `npm run create-admin` di server sekali.
- Backup: tombol **Backup** di admin mengunduh database; salin juga folder `uploads/`.

## Keamanan yang sudah ada
bcrypt (cost 12) · sesi cookie HttpOnly+SameSite=Strict+Secure · habis 15 menit tidak aktif · 5 gagal login = kunci 15 menit · token CSRF di semua API edit · semua API edit wajib login · unggahan dicek isi file, maks 3 MB, nama acak · validasi URL (anti `javascript:`) · header Helmet/CSP.

## GitHub Pages
GitHub Pages hanya hosting statis, jadi backend harus di server lain. Cookie lintas-domain memerlukan perubahan (SameSite=None, CORS, alamat API di script) yang belum disertakan. Cara paling mudah: hosting seluruh proyek di satu domain.

## Catatan
Reset password: jalankan lagi `npm run create-admin`.
