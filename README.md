

https://github.com/user-attachments/assets/b0032a99-c55f-4c3d-a82d-8b6a0c031ee8



# Aplikasi Navigasi Multi Tujuan — Kampus ITS & Sekitarnya

Proyek 2 Mata Kuliah **Struktur Data dan Analisa Algoritma (EC234303)**  
Teknik Komputer — Institut Teknologi Sepuluh Nopember (ITS)

Aplikasi web sederhana untuk menentukan rute perjalanan ke beberapa tempat sekaligus (mirip fitur multi-tujuan di Grab/Gojek) di area kampus **ITS Sukolilo** dan sekitarnya. Semua perhitungan jalur dibuat sendiri dengan HTML, CSS, dan JavaScript biasa tanpa memakai layanan peta rute berbayar atau framework.

---

## Deskripsi Fitur

### 1. Pilih Titik Awal & Banyak Tujuan di Peta
- Tersedia **15 titik lokasi** (area kampus ITS Sukolilo serta Galaxy Mall, Apartemen Educity, Pakuwon City Mall, dan San Antonio) yang terhubung oleh **25 jalan dua arah**.
- Klik marker pertama untuk menjadikannya **Titik Awal (`S`)** berwarna sage gelap.
- Klik marker lain untuk menambah **Titik Tujuan (`1, 2, 3, ...`)** berwarna ungu gelap.
- Klik lagi tujuan yang sudah dipilih untuk membatalkannya, hapus satu per satu lewat tombol **`×`** di panel kiri, atau tekan **Reset** untuk mengosongkan semua pilihan.

### 2. Dua Mode Pencarian Rute + Perbandingan Otomatis
- **Sesuai Urutan:** Perjalanan mengunjungi semua tujuan persis mengikuti urutan yang kamu pilih.
- **Otomatis (Greedy):** Mengabaikan urutan klik; dari posisi terakhir, aplikasi selalu mencari tujuan berikutnya yang jarak jalannya paling dekat.
- Setiap kali menekan **Hitung Rute**, aplikasi menghitung kedua mode sekaligus sehingga langsung tampil perbandingan total jaraknya di panel hasil.

### 3. Bandingkan 2 atau Lebih Rute ke Titik yang Sama
- Jika kamu hanya memilih **1 tujuan** dan terdapat lebih dari satu jalur yang bisa dilewati di peta, muncul daftar **Rute 1 (Terpendek)**, **Rute 2**, dan **Rute 3** di panel hasil.
- Rute alternatif ditampilkan sebagai garis abu-abu putus-putus di peta, dan kamu bisa mengklik tiap kartu rute untuk menukar jalur aktifnya langsung di peta.

### 4. Tampilan Rute, Angka Jarak, & Animasi Motor
- Jalur utama digambar berwarna **hijau terang** dengan garis alas putih di bawahnya; ruas yang lebih awal dibuat lebih tebal agar ruas yang melewati jalan sama tetap terlihat keduanya, dan peta otomatis zoom ke seluruh rute.
- Jarak antar titik (dalam meter) langsung muncul di tengah garis jalan pada peta **dan** tertulis lengkap di rincian ruas pada panel samping, beserta kotak total jarak tempuh.
- Setelah rute dihitung, ikon motor (`🛵`) berjalan menyusuri seluruh rute secara perlahan agar mudah diamati, lengkap dengan tombol **Putar Ulang Animasi Kendaraan**.

### 5. Mode Belajar (BFS, DFS, & Tree)
- **Jalankan BFS & Jalankan DFS:** Menyalakan marker satu per satu berwarna ungu cerah bernomor (`1..15`) sesuai urutan penelusuran algoritma, sekaligus menampilkan daftar urutannya ke bawah seperti list.
- **Tampilkan Pohon:** Membentuk struktur **Tree** (akar, induk, dan anak) dari hasil penelusuran BFS dan menampilkannya secara berindentasi di panel.

### 6. Legenda Peta & Tampilan Responsif (Laptop & HP)
- Sudut kiri-bawah peta dilengkapi legenda warna marker (`Lokasi`, `Awal S`, `Tujuan 1`, dan `BFS/DFS`).
- Di layar laptop/desktop panel berada di kiri peta, sedangkan saat dibuka di HP panel otomatis pindah ke bawah peta agar tetap nyaman dipakai.

---

## Cara Menjalankan

1. Pastikan ada koneksi internet (untuk menampilkan peta OpenStreetMap dan Leaflet).
2. Buka file `index.html` dengan cara **klik dua kali** di File Explorer, atau lewat **Live Server** di VS Code.
3. Klik satu titik awal di peta, pilih tujuan, lalu tekan **Hitung Rute**.

*(Jika ada titik lokasi yang ingin digeser posisinya, cukup ubah angka `lat` dan `lng` di file `js/data.js`.)*

---

## Contoh Rute & Jaraknya

Berikut contoh perhitungan nyata langsung dari data lokasi di aplikasi:

### 1. Contoh Multi-Tujuan (Sesuai Urutan vs Greedy)
Misal pengguna memilih:
- **Titik Awal (`S`):** Bundaran Gerbang Utama ITS
- **Tujuan:** `1. Kantin Pusat`, `2. Taman Alumni`, `3. Pakuwon City Mall`

**Mode Sesuai Urutan** (`S → Kantin Pusat → Taman Alumni → Pakuwon City Mall`):
- **Ruas 1 (Gerbang Utama → Kantin Pusat):**  
  Gerbang Utama —(`239 m`)→ Taman Alumni —(`156 m`)→ Masjid Manarul Ilmi —(`220 m`)→ Rektorat ITS —(`282 m`)→ Kantin Pusat = **`897 m`**
- **Ruas 2 (Kantin Pusat → Taman Alumni):**  
  Kantin Pusat —(`282 m`)→ Rektorat ITS —(`220 m`)→ Masjid Manarul Ilmi —(`156 m`)→ Taman Alumni = **`658 m`**
- **Ruas 3 (Taman Alumni → Pakuwon City Mall):**  
  Taman Alumni —(`156 m`)→ Masjid Manarul Ilmi —(`220 m`)→ Rektorat ITS —(`282 m`)→ Kantin Pusat —(`160 m`)→ Teknik Informatika (TC) —(`985 m`)→ Pakuwon City Mall = **`1.803 m`**
- **Total Jarak:** **`3.358 m`**

**Mode Otomatis (Greedy)** (`S → Taman Alumni → Kantin Pusat → Pakuwon City Mall`):
- **Ruas 1 (Gerbang Utama → Taman Alumni):**  
  Gerbang Utama —(`239 m`)→ Taman Alumni = **`239 m`**
- **Ruas 2 (Taman Alumni → Kantin Pusat):**  
  Taman Alumni —(`156 m`)→ Masjid Manarul Ilmi —(`220 m`)→ Rektorat ITS —(`282 m`)→ Kantin Pusat = **`658 m`**
- **Ruas 3 (Kantin Pusat → Pakuwon City Mall):**  
  Kantin Pusat —(`160 m`)→ Teknik Informatika (TC) —(`985 m`)→ Pakuwon City Mall = **`1.145 m`**
- **Total Jarak:** **`2.042 m`** *(lebih hemat **`1.316 m`** dibanding mode Sesuai Urutan)*

### 2. Contoh Bandingkan 2 Rute ke Titik yang Sama
Misal hanya memilih 1 tujuan dari **Bundaran Gerbang Utama ITS** ke **Masjid Manarul Ilmi**:
- **Rute 1 (Terpendek):** Gerbang Utama —(`239 m`)→ Taman Alumni —(`156 m`)→ Masjid Manarul Ilmi = **`395 m`**
- **Rute 2 (+89 m):** Gerbang Utama —(`305 m`)→ Tower 1 (Menara Sains / MIPA Tower) —(`179 m`)→ Masjid Manarul Ilmi = **`484 m`**

---

## Penjelasan Singkat Algoritma (`js/algoritma.js`)

- **Haversine (`hitungJarakMeter`):** Menghitung jarak dua titik koordinat di permukaan bumi dalam satuan meter.
- **Graph (`buatGraph`):** Menyimpan daftar 15 lokasi dan 25 jalan dua arah agar mudah dicari tetangga terdekatnya.
- **BFS (`bfs` & `semuaTerhubung`):** Menelusuri lokasi melebar lapis demi lapis dari yang terdekat dulu. Dipakai juga untuk memastikan semua tujuan bisa dijangkau dari titik awal.
- **DFS (`dfs`):** Menelusuri lokasi sedalam mungkin ke satu jalur dulu sampai mentok, baru pindah ke jalur lain.
- **Tree (`buatPohon`):** Menyusun hubungan titik asal dan titik-titik yang dikunjungi (induk dan anak) dari hasil BFS, lalu menampilkannya sebagai daftar bertingkat.
- **Dijkstra (`dijkstra`):** Mencari jalur jalan terpendek dari satu tempat ke tempat lain.
- **Sesuai Urutan (`ruteSesuaiUrutan`):** Menggabungkan jalur Dijkstra satu per satu sesuai urutan yang kamu pilih.
- **Greedy (`ruteGreedy`):** Dari posisi terakhir, selalu mencari tujuan yang belum dikunjungi dengan jarak jalan paling dekat (*Nearest Neighbor*), lalu mengulanginya sampai semua tujuan selesai.
- **Alternatif Rute (`cariAlternatifRute`):** Mencoba memblokir jalan utama satu per satu untuk menemukan jalur lain menuju titik tujuan yang sama.

> **Catatan tentang Greedy:**  
> Mode **Otomatis (Greedy)** memang sering lebih singkat dibanding rute acak, tetapi **tidak selalu menghasilkan total jarak paling pendek**. Karena Greedy hanya memilih tujuan terdekat di langkah saat ini tanpa memikirkan tujuan-tujuan setelahnya, kadang rute di akhir perjalanan justru jadi memutar lebih jauh.

---

## Kaitan dengan Materi EAS

| Materi EAS | Dipakai Untuk Apa di Aplikasi Ini? | Nama Fungsi |
|---|---|---|
| **Graph** | Menyimpan titik lokasi dan jalan penghubungnya | `buatGraph` |
| **BFS** | Menelusuri titik lapis demi lapis & cek keterhubungan | `bfs`, `semuaTerhubung` |
| **DFS** | Menelusuri satu jalur sampai ujung sebelum balik | `dfs` |
| **Tree** | Menampilkan susunan cabang hasil penelusuran BFS | `buatPohon` |
| **Dijkstra** | Mencari jalan paling pendek antar dua titik | `dijkstra` |
| **Greedy** | Memilih tujuan terdekat berikutnya satu per satu | `ruteGreedy` |

---

## Struktur File

```text
.
├── index.html        # Kerangka tampilan halaman
├── css/style.css     # Warna tema, kartu panel, marker, dan tampilan HP
├── js/data.js        # Daftar 15 lokasi dan 25 jalan penghubung
├── js/algoritma.js   # Semua rumus dan algoritma pencarian rute
├── js/app.js         # Peta, tombol, animasi motor, dan interaksi klik
└── README.md         # Penjelasan proyek
```

---

## Screenshot

*(Tambahkan tangkapan layar aplikasi di sini sebelum dikumpulkan)*

- Tampilan Desktop: `![Desktop](screenshots/desktop.png)`
- Mode Belajar (BFS / DFS / Tree): `![Mode Belajar](screenshots/mode-belajar.png)`
- Tampilan HP: `![Mobile](screenshots/mobile.png)`
