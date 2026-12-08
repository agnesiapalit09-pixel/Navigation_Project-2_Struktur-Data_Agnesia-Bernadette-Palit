// Daftar seluruh lokasi (node) di kampus ITS Sukolilo.
// Koordinat di bawah adalah perkiraan awal dan perlu diverifikasi manual di peta.
const daftarLokasi = [
  { id: "gerbangUtama", nama: "Bundaran Gerbang Utama ITS", lat: -7.2856, lng: 112.7912 },
  { id: "graha", nama: "Graha Sepuluh Nopember", lat: -7.2852, lng: 112.7932 },
  { id: "tamanAlumni", nama: "Taman Alumni", lat: -7.2836, lng: 112.7920 },
  { id: "masjid", nama: "Masjid Manarul Ilmi", lat: -7.2834, lng: 112.7934 },
  { id: "rektorat", nama: "Rektorat ITS", lat: -7.2821, lng: 112.7949 },
  { id: "dkv", nama: "Gedung DKV", lat: -7.2839, lng: 112.7963 },
  { id: "perpus", nama: "Lingkaran Perpustakaan", lat: -7.2810, lng: 112.7954 },
  { id: "kantin", nama: "Kantin Pusat", lat: -7.2804, lng: 112.7968 },
  { id: "rc", nama: "Gedung Research Center (RC)", lat: -7.2816, lng: 112.7979 },
  { id: "elektro", nama: "Gedung Elektro", lat: -7.2800, lng: 112.7942 },
  { id: "tower1", nama: "Tower 1 (ITS Tower 1)", lat: -7.2789, lng: 112.7935 },
  { id: "tower2", nama: "Tower 2 (ITS Tower 2)", lat: -7.2787, lng: 112.7947 },
  { id: "tamanInfinits", nama: "Taman INFINITS", lat: -7.2794, lng: 112.7951 },
  { id: "informatika", nama: "Departemen Teknik Informatika (TC)", lat: -7.2792, lng: 112.7976 },
  { id: "gor", nama: "GOR Pertamina ITS", lat: -7.2775, lng: 112.7958 }
];

// Daftar jalan penghubung (edge) antar lokasi.
// Setiap pasangan bersifat dua arah agar pengguna bisa pergi dan kembali lewat jalur yang sama.
// Tidak semua lokasi dihubungkan langsung supaya algoritma pencarian rute benar-benar terpakai.
const daftarJalan = [
  ["gerbangUtama", "tamanAlumni"],
  ["gerbangUtama", "graha"],
  ["tamanAlumni", "masjid"],
  ["graha", "masjid"],
  ["graha", "dkv"],
  ["masjid", "rektorat"],
  ["masjid", "elektro"],
  ["rektorat", "dkv"],
  ["rektorat", "perpus"],
  ["dkv", "rc"],
  ["perpus", "elektro"],
  ["perpus", "kantin"],
  ["perpus", "tamanInfinits"],
  ["kantin", "rc"],
  ["kantin", "informatika"],
  ["rc", "informatika"],
  ["elektro", "tower1"],
  ["elektro", "tamanInfinits"],
  ["tower1", "tower2"],
  ["tower2", "tamanInfinits"],
  ["tower2", "gor"],
  ["informatika", "gor"]
];
