# Integrasi Supabase — Portal Tugas Perkuliahan

## Apa yang berubah
- Backend tetap Express dan frontend tetap React + Vite.
- Data akun, sesi login, mata kuliah, tugas, dan materi disimpan di Supabase PostgreSQL.
- Lampiran disimpan di Supabase Storage dalam bucket privat `course-files`.
- API tetap memakai endpoint lama sehingga komponen frontend tidak perlu ditulis ulang.
- Data tiap akun dipisahkan berdasarkan `user_id`.

## Langkah setup Supabase
1. Buat project di https://supabase.com/ dan simpan password database dengan aman.
2. Buka **SQL Editor** pada dashboard Supabase.
3. Salin seluruh isi `supabase/schema.sql`, jalankan sekali, dan pastikan berhasil.
4. Buka **Project Settings → API**. Salin Project URL dan `service_role` key. Jangan pernah memasukkan service role key ke kode frontend, GitHub, atau membagikannya.
5. Di folder `server`, salin `.env.example` menjadi `.env`, lalu isi:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `PORT=5000`

## Menjalankan lokal untuk pengujian
Dari folder project utama:
```bash
cd server
npm install
npm start
```
Di terminal lain:
```bash
cd client
npm install
npm run dev
```
Jika Vite menggunakan proxy `/api` ke Express seperti konfigurasi project awal, akses URL Vite yang ditampilkan terminal. Jika belum, tambahkan proxy berikut ke `client/vite.config.js` pada bagian `server`:
```js
server: { proxy: { '/api': 'http://localhost:5000' } }
```

## Deploy agar bisa online lintas perangkat
Deploy backend + hasil build frontend pada satu layanan Node.js yang mendukung persistent environment variables (misalnya Render atau Railway). Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan `NODE_ENV=production` di dashboard hosting. Build frontend dengan `cd client && npm ci && npm run build`; install backend dengan `cd server && npm ci`; start command `cd server && npm start` (sesuaikan root directory/build command dengan platform).

Aplikasi harus diakses melalui domain backend yang sama agar cookie sesi HttpOnly berjalan same-origin. Gunakan HTTPS. Jangan deploy hanya folder `client` ke static hosting karena API Express dibutuhkan.

## Migrasi data lama (jika ada)
Versi ZIP yang diperiksa tidak menyertakan `server/data/db.json`, `users.json`, atau folder `server/uploads` berisi file. Karena itu tidak ada data lama yang bisa dimigrasikan dari arsip ini. Jika data masih ada di laptop, jangan hapus folder lama. Ekspor backup dari aplikasi lama atau kirim `db.json` dan file upload agar dapat dibuatkan proses migrasi terkontrol.

## Catatan keamanan dan operasional
- `service_role` hanya berada di backend `.env`.
- Bucket Storage privat; endpoint `/api/files/...` memeriksa sesi dan kepemilikan sebelum membuat signed URL 60 detik.
- Pendaftaran akun hanya diizinkan untuk akun pertama pada project ini. Untuk penggunaan banyak mahasiswa, sistem registrasi/invitasi perlu dirancang ulang.
- Backup JSON tidak menyertakan bytes file di Storage; backup file perlu dilakukan terpisah dari dashboard Supabase atau mekanisme backup Storage.
- Penghapusan mata kuliah menghapus tugas dan materi terkait pada database, tetapi file Storage lama perlu dibersihkan dengan proses retensi tersendiri.
- Sebelum digunakan untuk data penting, aktifkan backup database pada paket Supabase yang sesuai dan uji restore.
