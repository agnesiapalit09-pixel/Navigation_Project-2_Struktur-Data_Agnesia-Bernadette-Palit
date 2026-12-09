# Aplikasi Navigasi Multi Tujuan — Kampus ITS Sukolilo

Proyek 2 Mata Kuliah **Struktur Data dan Analisa Algoritma (EC234303)**  
Departemen Teknik Komputer, Institut Teknologi Sepuluh Nopember (ITS)

Aplikasi web interaktif mirip fitur *multi-stop* pada layanan ojek/taksi online, khusus untuk area kampus **ITS Sukolilo, Surabaya**. Pengguna dapat memilih satu titik awal dan beberapa titik tujuan langsung di peta, membandingkan mode rute **Sesuai Urutan** vs **Otomatis (Greedy)**, serta mempelajari cara kerja algoritma **BFS, DFS, Tree, dan Dijkstra** secara visual tanpa menggunakan API routing eksternal maupun framework.

---

## Fitur Utama

1. **Pemilihan Multi-Titik Langsung di Peta**
   - Klik marker pertama untuk menentukan **Titik Awal (`S`)**, klik marker berikutnya untuk menambah **Tujuan (`1, 2, 3, ...`)**, klik lagi tujuan untuk membatalkan, atau hapus lewat tombol `×` di panel.
   - Mencakup **15 lokasi** di kampus ITS Sukolilo dan area Surabaya Timur (Galaxy Mall, Apartemen Educity, Pakuwon City Mall, dan San Antonio).
2. **Tiga Mode Perhitungan Rute & Perbandingan Alternatif**
   - **Sesuai Urutan:** Mengunjungi seluruh tujuan persis mengikuti urutan input pengguna.
   - **Otomatis (Greedy):** Mengunjungi tujuan belum terlewati yang paling dekat **lewat jalan** dari posisi terakhir (*Nearest Neighbor*).
   - **Rute Tercepat (Optimal):** Membandingkan seluruh kemungkinan urutan kunjungan (permutasi) untuk menemukan total jarak & estimasi waktu motor paling singkat.
   - **Bandingkan 2+ Rute ke Titik yang Sama:** Jika tujuan tunggal punya beberapa jalur berbeda di graph, aplikasi menampilkan hingga 3 alternatif rute yang bisa diklik dan dibandingkan langsung di peta.
3. **Visualisasi Rute Berwarna di Peta**
   - Setiap ruas rute digambar dengan warna berbeda di atas alas garis putih.
   - Ruas yang lebih awal digambar lebih tebal agar ruas yang melewati jalan yang sama tetap terlihat keduanya.
   - Angka marker tujuan otomatis menyesuaikan urutan kunjungan sebenarnya dan peta otomatis zoom ke seluruh rute.
4. **Mode Belajar (Visualisasi Struktur Data & Algoritma)**
   - **Animasi BFS & DFS:** Menyalakan marker satu per satu berwarna ungu bernomor (`1..15`) beserta daftar urutan penelusurannya.
   - **Tampilan Tree:** Membangun *Spanning Tree* dari BFS dan menampilkannya sebagai diagram pohon berindentasi (`induk → anak`).
5. **Animasi Kendaraan**
   - Ikon kendaraan (`🛵`) bergerak mulus menyusuri rute setelah perhitungan selesai, lengkap dengan tombol **Putar Ulang Animasi**.
6. **Tampilan Responsif (Desktop & HP)**
   - Menggunakan tema gradasi **Sage ke Lavender**, panel kontrol di kiri untuk layar lebar dan pindah ke bawah peta pada layar HP.

---

## Cara Menjalankan

Aplikasi ini dibangun hanya dengan **HTML, CSS, dan JavaScript murni** tanpa `npm` atau *build tool*:

1. Pastikan komputer terhubung ke internet (dibutuhkan untuk memuat library **Leaflet 1.9.4** dari CDN jsDelivr dan tile peta **OpenStreetMap**).
2. Buka file `index.html` dengan **double-click** langsung di File Explorer, atau gunakan ekstensi **Live Server** di VS Code (klik kanan `index.html` → *Open with Live Server*).
3. *(Opsional)* Jika ingin menyesuaikan koordinat gedung di kampus ITS agar lebih presisi dengan kondisi lapangan terbaru, ubah nilai `lat` dan `lng` pada `js/data.js` berdasarkan titik dari Google Maps atau OpenStreetMap.

---

## Struktur File

```text
.
├── index.html          # Kerangka halaman utama dan urutan pemuatan script
├── css/
│   └── style.css       # Tata letak desktop/HP, kartu panel, marker, tema Sage–Lavender
├── js/
│   ├── data.js         # Data 15 lokasi (node) dan 25 jalan dua arah (edge)
│   ├── algoritma.js    # Seluruh algoritma (Haversine, Graph, BFS, DFS, Tree, Dijkstra, Greedy)
│   └── app.js          # Inisialisasi peta Leaflet, interaksi klik, gambar rute, animasi
└── README.md           # Dokumentasi proyek
```

Urutan pemuatan `<script>` di `index.html`:
`Leaflet JS` → `js/data.js` → `js/algoritma.js` → `js/app.js`.

---

## Penjelasan Tiap Algoritma (`js/algoritma.js`)

### 1. Rumus Haversine — `hitungJarakMeter(lat1, lng1, lat2, lng2)`
Karena bumi berbentuk mendekati bola, jarak antara dua koordinat GPS tidak dihitung dengan rumus jarak bidang datar biasa, melainkan memakai rumus **Haversine**. Sudut lintang dan bujur diubah ke radian terlebih dahulu, lalu dikalikan radius bumi (`6.371.000 m`) dan dibulatkan ke meter terdekat.

### 2. Representasi Graph — `buatGraph(daftarLokasi, daftarJalan)`
Mengubah array lokasi dan pasangan jalan menjadi struktur **Adjacency List**, misalnya:
```js
{
  perpus: [
    { ke: "rektorat", jarak: 134 },
    { ke: "elektro", jarak: 173 }
  ]
}
```
Setiap jalan dimasukkan dua arah (`A → B` dan `B → A`) dengan bobot jarak otomatis dari `hitungJarakMeter()` (total 15 simpul dan 25 jalan dua arah).

### 3. Breadth-First Search — `bfs(graph, idAwal)` & `semuaTerhubung(graph, idAwal, daftarTujuan)`
Menelusuri graph **melebar lapis demi lapis** memakai struktur data **Queue (FIFO)** dengan `.push()` dan `.shift()`. Fungsi `semuaTerhubung()` memanfaatkan hasil BFS untuk memastikan setiap tujuan bisa dijangkau dari titik awal sebelum perhitungan rute dijalankan.

### 4. Depth-First Search — `dfs(graph, idAwal)`
Menelusuri graph **sedalam mungkin** mengikuti satu cabang sampai ujung sebelum mundur (*backtrack*) ke cabang lain, ditulis menggunakan **rekursi**.

### 5. Struktur Data Tree — `buatPohon(graph, idAwal)`
Membangun **Spanning Tree** dari hasil penelusuran BFS mulai dari `idAwal`. Titik awal menjadi akar (`induk: null`), dan setiap simpul baru yang ditemukan mencatat siapa `induk`-nya sekaligus masuk ke daftar `anak` milik induk tersebut. Di panel **Mode Belajar**, tree ditampilkan secara rekursif dalam bentuk pohon berindentasi.

### 6. Algoritma Dijkstra — `dijkstra(graph, asal, tujuan)`
Mencari jalur terpendek dari `asal` ke `tujuan` pada graph berbobot non-negatif (versi sederhana tanpa *heap*):
1. Set jarak semua simpul ke `Infinity`, kecuali `asal = 0`.
2. Di setiap langkah, cari satu simpul yang belum diproses dengan jarak terkecil memakai perulangan `for` biasa.
3. Lakukan **relaksasi** ke seluruh tetangganya: jika jarak lewat simpul sekarang lebih kecil, perbarui jarak dan simpan catatan `sebelumnya`.
4. Susun jalur secara mundur dari `tujuan` ke `asal` mengikuti catatan `sebelumnya`, lalu balikkan urutannya.

### 7. Rute Sesuai Urutan — `ruteSesuaiUrutan(graph, titikAwal, daftarTujuan)`
Mengunjungi tujuan persis mengikuti urutan yang dipilih pengguna (`S → 1 → 2 → ...`). Setiap ruas antar dua titik dicari jalur terpendeknya lewat jalan menggunakan `dijkstra()`.

### 8. Rute Otomatis (Greedy) — `ruteGreedy(graph, titikAwal, daftarTujuan)`
Mengabaikan urutan klik pengguna dan menerapkan strategi **Nearest Neighbor**: dari posisi sekarang, hitung jarak **lewat jalan (memakai `dijkstra()`)** ke seluruh tujuan yang tersisa, lalu pilih tujuan dengan jarak paling kecil. Ulangi hingga seluruh tujuan habis dikunjungi.

### 9. Rute Tercepat (Optimal) & Alternatif Rute — `ruteTercepatOptimal(...)` & `cariAlternatifRute(...)`
- `ruteTercepatOptimal`: menguji seluruh permutasi urutan tujuan dengan rekursi + pemangkasan (*pruning*) sehingga menemukan rute total paling pendek (dibandingkan dengan Sesuai Urutan & Greedy).
- `cariAlternatifRute`: mencari hingga 3 jalur berbeda menuju titik tujuan yang sama dengan cara memblokir sementara setiap ruas jalan pada rute Dijkstra pertama satu per satu, lalu mengurutkannya dari jarak terpendek.

---

## Kaitan dengan Materi EAS (EC234303)

| Materi EAS | Implementasi pada Proyek | Fungsi Terkait |
|---|---|---|
| **Graph (Adjacency List)** | Pemodelan 15 lokasi & 25 jalan dua arah berbobot jarak Haversine | `buatGraph`, `hitungJarakMeter` |
| **BFS & Konektivitas** | Penelusuran melebar berbasis Queue, cek keterhubungan tujuan, animasi Mode Belajar | `bfs`, `semuaTerhubung` |
| **DFS (Rekursi)** | Penelusuran mendalam berbasis rekursi dan visualisasi animasi cabang | `dfs` |
| **Tree (Spanning Tree)** | Pembentukan relasi `induk` dan `anak` dari BFS serta cetak pohon berindentasi | `buatPohon` |
| **Shortest Path (Dijkstra)** | Penentuan rute jalan terpendek antar dua simpul tanpa heap dengan backtracking | `dijkstra` |
| **Algoritma Greedy** | Pemilihan tujuan terdekat berikutnya secara lokal (*Nearest Neighbor*) | `ruteGreedy` |

> **Catatan Penting tentang Greedy:**  
> Mode **Otomatis (Greedy)** memang sering menghasilkan jarak lebih pendek dibanding urutan acak, **tetapi Greedy TIDAK selalu menghasilkan rute total terpendek (optimal global)**. Karena Greedy hanya memilih tujuan yang paling dekat pada langkah saat ini tanpa memperhitungkan posisi tujuan-tujuan berikutnya, keputusan yang terlihat hemat di awal bisa memaksa perjalanan memutar lebih jauh di akhir perjalanan (ciri khas pendekatan heuristik pada masalah *Traveling Salesman Problem*).

---

## Screenshot

> *Tambahkan hasil tangkapan layar aplikasi saat dijalankan di browser pada bagian ini sebelum pengumpulan/presentasi:*

- **Tampilan Desktop (Perhitungan Rute & Panel Hasil):**  
  `![Tampilan Desktop](screenshots/desktop-rute.png)` *(ganti dengan path file screenshot milikmu)*
- **Tampilan Mode Belajar (BFS / DFS / Tree):**  
  `![Mode Belajar](screenshots/mode-belajar.png)` *(ganti dengan path file screenshot milikmu)*
- **Tampilan Responsif HP:**  
  `![Tampilan Mobile](screenshots/mobile-view.png)` *(ganti dengan path file screenshot milikmu)*
