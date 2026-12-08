// Daftar seluruh lokasi (node) di kampus ITS Sukolilo dan area sekitar Surabaya Timur.

const daftarLokasi = [
  { id: "gerbangUtama", nama: "Bundaran Gerbang Utama ITS", lat: -7.274521068707533, lng: 112.79781463430038 },
  { id: "graha", nama: "Graha Sepuluh Nopember", lat: -7.276836433798195, lng: 112.79161915077606 },
  { id: "tamanAlumni", nama: "Taman Alumni", lat: -7.280552323233729, lng: 112.79207380224298 },
  { id: "masjid", nama: "Masjid Manarul Ilmi", lat: -7.282334817894277, lng: 112.79303947248789 },
  { id: "rektorat", nama: "Rektorat ITS", lat: -7.2812486694324665, lng: 112.79430649088295 },
  { id: "perpus", nama: "Lingkaran Perpustakaan", lat: -7.281440231119904, lng: 112.79567978187141 },
  { id: "kantin", nama: "Kantin Pusat", lat: -7.283874433785656, lng: 112.7939727229044 },
  { id: "elektro", nama: "Gedung Elektro", lat: -7.284968009255763, lng: 112.79602213444404 },
  { id: "tower1", nama: "Tower 1 (Menara Sains / MIPA Tower)", lat: -7.284934965839013, lng: 112.7939177025249 },
  { id: "tower2", nama: "Tower 2 ITS", lat: -7.285220427665712, lng: 112.7953026676953 },
  { id: "informatika", nama: "Departemen Teknik Informatika (TC)", lat: -7.2794893921859485, lng: 112.7974924029823 },
  { id: "galaxyMall", nama: "Galaxy Mall", lat: -7.2759235488214316, lng: 112.78022767300533 },
  { id: "educity", nama: "Apartemen Educity", lat: -7.272411535031761, lng: 112.80767704977963 },
  { id: "pakuwonCityMall", nama: "Pakuwon City Mall", lat: -7.275263119172397, lng: 112.80556214178989},
  { id: "sanAntonio", nama: "San Antonio", lat: -7.265399878432901, lng: 112.80425450925127}
];

// Daftar jalan penghubung (edge) antar lokasi.
// Setiap pasangan bersifat dua arah agar pengguna bisa pergi dan kembali lewat jalur yang sama.
// Tidak semua lokasi dihubungkan langsung supaya algoritma pencarian rute benar-benar terpakai.
const daftarJalan = [
  ["gerbangUtama", "tamanAlumni"],
  ["gerbangUtama", "tower1"],
  ["tamanAlumni", "masjid"],
  ["tamanAlumni", "graha"],
  ["graha", "elektro"],
  ["masjid", "rektorat"],
  ["masjid", "tower1"],
  ["masjid", "elektro"],
  ["rektorat", "perpus"],
  ["rektorat", "kantin"],
  ["rektorat", "tower2"],
  ["perpus", "elektro"],
  ["perpus", "kantin"],
  ["kantin", "informatika"],
  ["kantin", "educity"],
  ["elektro", "informatika"],
  ["elektro", "tower2"],
  ["tower1", "tower2"],
  ["galaxyMall", "gerbangUtama"],
  ["galaxyMall", "graha"],
  ["informatika", "educity"],
  ["informatika", "pakuwonCityMall"],
  ["educity", "pakuwonCityMall"],
  ["educity", "sanAntonio"],
  ["pakuwonCityMall", "sanAntonio"]
];
