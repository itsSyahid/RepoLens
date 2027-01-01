# RepoLens
**See beyond the code.** Analisis repositori GitHub publik untuk pengembang dan pembaca portofolio.

![RepoLens demo dashboard](preview.png)

## Mulai di komputer ini
Klik dua kali **Jalankan RepoLens.cmd** dan biarkan terminal terbuka. Buka http://127.0.0.1:8174 atau http://127.0.0.1:8174/?repo=demo. Jika server sudah berjalan, langsung buka tautannya. Tekan Ctrl+C untuk berhenti.

Masukkan URL GitHub atau owner/repository. Explore Demo memuat studio/orbit dari frontend/demo.ts. Seluruh data demo merupakan simulasi lokal. Ctrl+K membuka navigasi. Di Recruiter View gunakan Export report to PDF lalu pilih Save as PDF pada dialog cetak. Copy link membagikan analisis utama berdasarkan nama repositori. Hasil dapat berubah saat repositori diperbarui.

## Instalasi baru
Gunakan PHP 8.3 dengan cURL, OpenSSL dan mbstring, Composer 2, Node.js 24+ dan npm. Dari direktori proyek jalankan perintah PowerShell berikut. Salin .env hanya saat instalasi awal.

```powershell
Set-Location backend
composer install
Copy-Item .env.example .env
php artisan key:generate
Set-Location ../frontend
npm.cmd ci
npm.cmd run build
Set-Location ../backend
php artisan serve --host=127.0.0.1 --port=8174
```

Untuk pengembangan dengan HMR jalankan Laravel pada port 8000 dan npm.cmd run dev dari frontend di terminal kedua. Gunakan URL /ui/ yang dicetak Vite. Build produksi menulis ulang backend/public/ui. Riwayat enam analisis dan tema tersimpan di localStorage. Tidak diperlukan MySQL.

## Arsitektur
```mermaid
flowchart LR
  A[React + TypeScript] --> B[model.ts]
  B --> C[Laravel routes/web.php]
  C --> D[app/Github.php]
  D --> E[File cache]
  D --> F[GitHub REST]
  B --> G[review]
  G --> H[views.tsx]
  I[demo.ts] --> H
```

frontend/main.tsx mengelola navigasi dan progres. frontend/style.css memuat Tailwind dan tema. Laravel menyajikan aplikasi pada root. GITHUB_TOKEN opsional hanya di backend/.env. Gunakan token baca dengan akses terbatas pada data publik. Jangan masukkan token ke frontend. README ditampilkan sebagai teks dan kode repositori tidak dijalankan.

## API
Semua permintaan menggunakan GET dengan Accept application/json. Awalan /api/{owner}/{repo}/. Contoh GET /api/octocat/Hello-World/info. Batas lokal 90 permintaan per menit per IP. Respons GitHub disimpan hingga 300 detik. Kuota GitHub terpisah.

| Jalur | Hasil JSON |
| --- | --- |
| info | Metadata, size dalam KB, contributors termasuk anonim, issues tanpa PR atau null bila pencarian tidak tersedia |
| languages | Objek bahasa ke byte |
| tree | paths dan partial, maksimal 20.000 entri sebelum penyaringan |
| readme | exists dan text |
| file?path=src%2Findex.ts | exists dan text, null untuk biner atau lebih dari 150.000 byte |
| commits?from=2026-01-01&to=2026-01-31&page=1 | items berisi sha, author, message dan date. more menunjukkan halaman lanjutan. Tanggal UTC inklusif |

Kesalahan menggunakan message. 403 akses ditolak, 404 tidak ditemukan, 409 kosong, 422 parameter salah, 429 pembatasan permintaan, 502 gangguan upstream. Repositori privat bisa dilaporkan GitHub sebagai 404.

## Membaca hasil
Ringkasan dan perbandingan menggunakan cabang default selama 90 hari UTC hingga 100 commit terbaru per repositori. Tanda + menunjukkan batas bawah. Gunakan Load more di Commit Activity untuk memperluas sampel. Grafik dan peringkat hanya menghitung data yang dimuat. Minggu dimulai Senin. Bahasa berasal dari distribusi byte GitHub. Configuration map menunjukkan lokasi manifest, tanpa menebak relasi.

Project Health memerinci dokumentasi 30, struktur 20, pemeliharaan 20, pengujian dan CI 20, lisensi dan kontribusi 10. Pemeriksaan dokumentasi yang tidak dapat diverifikasi dikeluarkan dari penyebut. Pohon terpotong bisa mengurangi poin indikator file. Kata kunci dapat menghasilkan kecocokan keliru. Skor tidak membuktikan kualitas kode, keamanan atau kelayakan kandidat.

## Pengujian
- frontend — npm.cmd test untuk validasi dan skor, npm.cmd run build untuk pemeriksaan TypeScript dan bundling.
- backend — php artisan test untuk HTTP dengan GitHub tiruan.
- frontend — node smoke.mjs dengan Edge, server aktif di port 8174 dan internet. Menguji navigasi, pratinjau, lebar desktop dan seluler serta octocat/Hello-World. Variabel URL dapat mengganti alamat lokal.

## Deployment
Jalankan npm ci dan npm run build di frontend. Sertakan hasil backend/public/ui pada artefak deploy. Jalankan composer install --no-dev --optimize-autoloader di backend. Atur APP_ENV=production, APP_DEBUG=false, APP_URL sesuai domain HTTPS, APP_KEY unik yang persisten, SESSION_DRIVER=array dan CACHE_STORE=file. Arahkan document root Nginx atau Apache ke backend/public dengan fallback index.php. Beri PHP akses tulis ke storage dan bootstrap/cache. Jalankan php artisan config:cache setelah mengatur environment. Uji /up, /?repo=demo dan satu repositori publik. Jangan gunakan server artisan untuk produksi.

RepoLens — Built for curious developers.  
Designed and developed by [Syahid Abdurrahman](https://github.com/itsSyahid).