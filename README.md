# Lughati Kids

PWA React dan TypeScript untuk belajar bahasa Arab bersama pendamping. Tanpa akun, iklan, analitik, musik, atau permintaan mikrofon.

## Menjalankan aplikasi

Gunakan Node 24. Jalankan `npm ci`, lalu `npm run dev`. Untuk menguji PWA jalankan `npm run build` dan `npm run preview -- --host 127.0.0.1`. Buka http://127.0.0.1:4173/ saat terhubung sebelum memakai mode offline. Gunakan HTTPS untuk hosting statis folder dist. Setelah pembaruan, tutup semua tab lama lalu buka kembali agar service worker baru aktif.

Untuk pengujian browser instal Playwright Python dengan `pip install playwright` dan `python -m playwright install chromium`. Jalankan `python test.py` saat preview aktif. CHROME opsional menunjuk ke executable Chromium. Tes memeriksa dua alur lengkap pilot, pencarian kamus, akses 20 level dan interaksi awal setiap permainan dalam mode offline.

## Materi

- 520 entri Arab–Indonesia dalam 17 kategori di words.txt. Build memeriksa jumlah per kategori, format dan duplikasi Arab setelah normalisasi Unicode. Daftar ini disusun mengikuti kuota CCDD. Perlu telaah pengajar untuk arti, harakat, bentuk kata, dan transliterasi sebelum penggunaan resmi. Kata kerja memakai bentuk lampau orang ketiga tunggal laki-laki.
- Pilih dunia dan kelompok lima kata. Sepuluh level tersedia per kelompok. Final mengambil sampel dari seluruh dunia. Tebak Gambar memakai kartu visual yang tersedia. Kelompok tanpa ilustrasi berlatih memasangkan arti. Ilustrasi profesi berupa alat atau benda terkait. Kategori makhluk hidup memakai teks.
- Tujuh kelompok huruf, huruf mirip, suara, evaluasi, fathah, kasrah, dhammah, tanwin, sukun, tasydid, mad dasar, bentuk sambung, kata pendek dan final. Latihan pola bunyi memakai contoh suku kata. Papan tulis memerlukan pemeriksaan pendamping.
- Menu Permainan membuka 12 mode bebas. Time Attack memakai batas 10–45 detik per soal. Mode lain tanpa timer. Pilot lama tetap tersedia dari Beranda atau lewat #buah.
- Progres tersimpan di localStorage per perangkat setelah ronde selesai. Pilot memiliki penyimpanan terpisah. Jawaban tepat memberi 5 XP, bintang memakai hasil terbaik. Latihan ulang menjadwalkan kata hari ini, lalu 1, 3, 7, 14 dan 30 hari. Memory Card menghitung pasangan yang tidak pernah salah dan tidak mengubah jadwal.

## Rekaman dan aset

Tanpa rekaman yang disetujui, pendamping membuka kartu Tebak Suara, membacakan lalu menutup petunjuk. Tempatkan rekaman di public/audio/Ustadz atau public/audio/Ustadzah. Gunakan nama key dari lessons.tsx diikuti .mp3. Tambahkan path seperti "Ustadz/apel.mp3" ke array approved.json lalu build ulang. Jangan mengubah posisi entri tanpa migrasi key progres dan audio. Tidak ada rekaman bawaan atau TTS.

Ikon Microsoft Fluent Emoji melalui @lobehub/fluent-emoji-3d dibundel dari kode gambar di words.txt. Warna dan angka digambar langsung. Font Nunito dan Noto Naskh Arabic melalui Fontsource. Lisensi di public.

## Visual, gerak, dan produksi suara

Kamus dan kartu menggunakan 520 visual berbeda. Sembilan lembar WebP masing-masing memuat 16 objek baru. Ada juga 129 ikon 3D, 201 pasangan simbol, 15 contoh warna, 30 angka dan sebuah cangkir berbasis CSS. Simbol membantu diskusi bersama pendamping dan tidak menjadi pilihan Tebak Gambar. Ikon bersumber dari paket Fluent Emoji yang terkunci di package-lock.json. Pemetaan di art.tsx dan symbols.txt menggunakan urutan words.txt. Jalankan npm run build untuk memeriksa duplikasi pemetaan dan kelengkapan berkas. Pemeriksaan otomatis tidak menilai makna visual dan pelafalan.

Setiap mini-game mempunyai animasi yang mengikuti preferensi pengurangan gerak perangkat. Saat preview berjalan, jalankan python test.py untuk alur offline dan python test-motion.py untuk gerak normal.

Lihat studio/BACA-DULU.txt untuk rekaman. npm run studio membuat ulang CSV dan teks dari materi. Simpan hasil penilaian guru terpisah agar tidak tertimpa. Hanya masukkan rekaman yang sudah disetujui dan diizinkan untuk distribusi publik ke public/audio dan approved.json. Saat ada audio, ffprobe wajib tersedia untuk pemeriksaan MP3, durasi dan duplikasi. Pemeriksaan berkas tidak menggantikan persetujuan guru. Sampai klip tersedia, pendamping membacakan dengan membuka petunjuk.
