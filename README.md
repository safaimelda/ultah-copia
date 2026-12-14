# A Little Surprise — Birthday Wishes

Website ucapan ulang tahun dengan latar dinding payet (sequin) merah muda terang, kilau cahaya
putih, dan kristal segi banyak warna-warni. Semua teks antarmuka menggunakan bahasa Inggris yang
sederhana. Website berjalan langsung di browser tanpa server — cukup buka `index.html`.

## Alur

1. **Halaman kata sandi** — pengunjung harus memasukkan kata sandi untuk membuka kejutan.
   - Kata sandi: **`sayang`** (huruf besar/kecil sama saja)
   - Petunjuk di layar: *Hint: "sweetheart" in Indonesian*
   - Ada tombol mata untuk menampilkan/menyembunyikan kata sandi.
2. **Animasi kue ulang tahun** — setelah kata sandi benar, muncul transisi lalu kue krem dengan
   tiga lilin menyala, kristal warna-warni, dan percikan cahaya.
3. **Tiup lilin** — pengunjung menekan **"Blow the Candles"**, lilin padam, asap mengepul,
   konfeti dan kristal beterbangan.
4. **Happy Birthday** — tulisan *Happy Birthday* muncul dengan animasi, diikuti nama, pesan,
   tombol **"Send a Hug"** (hati & kristal terbang + pesan) dan **"Relight Candles"** untuk
   mengulang.

## Fitur lain

- Latar sequin merah muda (`assets/sequins.svg`) dengan kilau cahaya dan vignette.
- Kristal/batu permata vektor dengan facet terang-gelap: hati, bintang, bunga, oval, tetes air,
  bulat, berlian, dan persegi (`index.html`, bagian `svg-sprite`).
- Musik latar *Happy Birthday* bergaya kotak musik (disintesis di browser, tanpa file audio)
  dengan tombol nyala/mati di pojok kanan atas.
- Tanggal hari ini tampil otomatis dalam format Inggris (contoh: *December 14, 2026*).
- Responsif untuk ponsel (mulai 360px), tablet, dan desktop.
- Font lokal di `assets/fonts/` — tetap rapi tanpa koneksi internet.

## Mengubah kata sandi / nama

Buka `script.js` dan ubah bagian paling atas:

```js
const CONFIG = {
  password: 'sayang',   // ganti kata sandi di sini
  name: 'Sayang'        // ganti nama penerima di sini
};
```

Jika kata sandi diganti, sesuaikan juga teks petunjuk di `index.html` pada elemen `#hintText`.

## Struktur file

```
index.html              halaman, teks, dan ilustrasi (kristal + kue, SVG)
styles.css              tampilan, animasi, dan layout responsif
script.js               logika kata sandi, alur kejutan, efek, dan musik
favicon.svg             ikon tab browser
assets/sequins.svg      tile latar sequin merah muda
assets/fonts/           font lokal (Cormorant Garamond, Great Vibes, Outfit)
```
