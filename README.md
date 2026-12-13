# Lughati Kids — Kebun Buah

Pilot level 1 untuk anak usia 4–12 tahun. Belajar bersama pendamping bagi anak yang belum bisa membaca. Delapan kartu dalam dua kelompok, kuis acak dan latihan ulang. Skor terbaik hanya untuk kuis lengkap. Progres tersimpan di localStorage pada peramban yang sama.

Gunakan Node 24, jalankan `npm ci` lalu `npm run dev`. Untuk PWA jalankan `npm run build` dan `npm run preview`. Buka http://localhost:4173 saat online pertama kali. Hosting statis memerlukan HTTPS di luar localhost. Folder dist berisi hasil build.

Untuk uji, instal Playwright Python dan Chromium dengan `pip install playwright` dan `python -m playwright install chromium`. Saat preview aktif jalankan `python test.py`. Variabel CHROME opsional menunjuk ke executable Chromium.

## Produksi konten

Materi dan transliterasi waqaf masih perlu diperiksa pengajar Arab. Simpan rekaman Arab tanpa musik yang sudah disetujui di public/audio/Ustadz/apel.mp3 dan public/audio/Ustadzah/apel.mp3 mengikuti nama dasar WebP tiap buah. Tambahkan path relatif seperti "Ustadz/apel.mp3" ke array approved.json lalu build kembali. Belum ada rekaman yang disertakan. Tanpa TTS, akun, iklan, atau analitik.

Ilustrasi Microsoft Fluent Emoji melalui @lobehub/fluent-emoji-3d. Font Nunito dan Noto Naskh Arabic melalui Fontsource. Lisensi di public.
