// =====================================================================
// FILE APP.JS (Tahap 5: Interaksi + Hitung & Gambar Rute Sesuai Urutan)
// =====================================================================

// Koordinat tengah area ITS Sukolilo - Surabaya Timur agar 19 titik langsung terlihat
const KOORDINAT_TENGAH_ITS = [-7.2802, 112.7965];
const ZOOM_AWAL = 14;

// Warna berbeda untuk setiap ruas perjalanan di peta dan strip di panel hasil
const WARNA_RUAS = [
  "#7c6fae",
  "#e67e22",
  "#2f9e62",
  "#d63031",
  "#0984e3",
  "#e84393",
  "#00a896",
  "#6c5ce7"
];

// Membuat objek peta Leaflet dan menempelkannya ke elemen HTML ber-id "peta"
const peta = L.map("peta").setView(KOORDINAT_TENGAH_ITS, ZOOM_AWAL);

// Menambahkan gambar peta jalan dari OpenStreetMap (gratis, tanpa API key)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19
}).addTo(peta);

// Bangun struktur graph Adjacency List sekali saja saat aplikasi dimulai
const graphKampus = buatGraph(daftarLokasi, daftarJalan);

// Wadah layer khusus untuk menampung garis rute berwarna agar mudah dihapus saat hitung ulang/reset
const layerRute = L.layerGroup().addTo(peta);

// Variabel status pilihan pengguna
let titikAwal = null;     // Menyimpan id lokasi awal, contoh: "masjid"
let daftarTujuan = [];    // Menyimpan array id tujuan sesuai urutan klik
const objekMarker = {};   // Kamus idLokasi -> objek L.marker agar mudah ubah ikon
let timerAnimasiBelajar = null; // Menyimpan id interval animasi BFS/DFS agar bisa dihentikan
let timerAnimasiKendaraan = null; // Menyimpan id interval animasi kendaraan
let markerKendaraan = null;       // Marker ikon kendaraan di peta
let hasilRuteTerakhir = null;     // Menyimpan hasil rute aktif untuk fitur putar ulang animasi

// Fungsi pembantu untuk mencari data satu lokasi berdasarkan id-nya
function cariLokasiById(idLokasi) {
  for (let i = 0; i < daftarLokasi.length; i++) {
    if (daftarLokasi[i].id === idLokasi) {
      return daftarLokasi[i];
    }
  }
  return null;
}

// Fungsi pembantu untuk mencari posisi (indeks) sebuah id di dalam daftarTujuan
function cariIndeksTujuan(idLokasi) {
  for (let i = 0; i < daftarTujuan.length; i++) {
    if (daftarTujuan[i] === idLokasi) {
      return i;
    }
  }
  return -1;
}

// Fungsi pembantu memformat angka jarak (misalnya 1250 -> "1.250 m")
function formatJarak(meter) {
  return meter.toLocaleString("id-ID") + " m";
}

// Pembuat ikon marker sesuai perannya di peta
function buatIkonBiasa() {
  return L.divIcon({
    className: "marker-lokasi",
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
}

function buatIkonTitikAwal() {
  return L.divIcon({
    className: "marker-awal",
    html: "S",
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
}

function buatIkonTujuan(nomorUrut) {
  return L.divIcon({
    className: "marker-tujuan",
    html: String(nomorUrut),
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  });
}

function buatIkonBelajar(nomorUrut) {
  return L.divIcon({
    className: "marker-belajar",
    html: String(nomorUrut),
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  });
}

// Menggambar semua garis jalan abu-abu putus-putus sebelum marker digambar
function tampilkanJalan() {
  for (let i = 0; i < daftarJalan.length; i++) {
    const idAsal = daftarJalan[i][0];
    const idTujuan = daftarJalan[i][1];

    const lokasiAsal = cariLokasiById(idAsal);
    const lokasiTujuan = cariLokasiById(idTujuan);

    if (lokasiAsal !== null && lokasiTujuan !== null) {
      const titikGaris = [
        [lokasiAsal.lat, lokasiAsal.lng],
        [lokasiTujuan.lat, lokasiTujuan.lng]
      ];

      L.polyline(titikGaris, {
        color: "#8f9993",
        weight: 3,
        dashArray: "6, 6",
        opacity: 0.75
      }).addTo(peta);
    }
  }
}

// Menampilkan seluruh marker lokasi dan memasang aksi klik pada masing-masing marker
function tampilkanMarker() {
  for (let i = 0; i < daftarLokasi.length; i++) {
    const lokasi = daftarLokasi[i];

    const marker = L.marker([lokasi.lat, lokasi.lng], {
      icon: buatIkonBiasa()
    }).addTo(peta);

    marker.bindTooltip(lokasi.nama, {
      direction: "top",
      offset: [0, -10]
    });

    marker.on("click", function () {
      tanganiKlikMarker(lokasi.id);
    });

    objekMarker[lokasi.id] = marker;
  }
}

// Mengatur logika klik marker:
// klik pertama -> titik awal; klik berikutnya -> tambah tujuan; klik tujuan lagi -> batal
function tanganiKlikMarker(idLokasi) {
  if (titikAwal === null) {
    titikAwal = idLokasi;
  } else if (idLokasi === titikAwal) {
    return;
  } else {
    const indeks = cariIndeksTujuan(idLokasi);
    if (indeks !== -1) {
      daftarTujuan.splice(indeks, 1);
    } else {
      daftarTujuan.push(idLokasi);
    }
  }

  // Jika sebelumnya sudah ada rute atau animasi belajar tampil, bersihkan dulu
  hentikanAnimasiBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

// Menghapus satu tujuan dari daftar berdasarkan indeksnya (saat tombol × diklik)
function hapusTujuan(indeks) {
  daftarTujuan.splice(indeks, 1);
  hentikanAnimasiBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

// Mengosongkan kembali seluruh titik awal, tujuan, garis rute, dan panel hasil
function resetPilihan() {
  titikAwal = null;
  daftarTujuan = [];
  hentikanAnimasiBelajar();
  sembunyikanHasilBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

// Menghapus garis rute di peta dan menyembunyikan Kartu 3 serta pesan peringatan
function sembunyikanHasilRute() {
  hentikanAnimasiKendaraan();
  hasilRuteTerakhir = null;
  layerRute.clearLayers();
  document.getElementById("kartuHasilRute").hidden = true;
  document.getElementById("pesanPeringatan").hidden = true;
}

// Menampilkan pesan peringatan singkat di Kartu 1 jika pilihan belum lengkap
function tampilkanPeringatan(teks) {
  const elemenPesan = document.getElementById("pesanPeringatan");
  elemenPesan.textContent = teks;
  elemenPesan.hidden = false;
}

// Memperbarui warna/angka seluruh marker di peta.
// Jika urutanKunjungan diberikan (setelah rute dihitung), nomor tujuan mengikuti urutan kunjungan.
function perbaruiSemuaMarker(urutanKunjungan) {
  const urutanDipakai = urutanKunjungan || [titikAwal].concat(daftarTujuan);

  for (let i = 0; i < daftarLokasi.length; i++) {
    const idLokasi = daftarLokasi[i].id;
    const marker = objekMarker[idLokasi];

    if (idLokasi === titikAwal) {
      marker.setIcon(buatIkonTitikAwal());
    } else {
      // Cari nomor urut kunjungan (dimulai dari indeks 1 karena indeks 0 adalah titik awal)
      let nomorTujuan = -1;
      for (let j = 1; j < urutanDipakai.length; j++) {
        if (urutanDipakai[j] === idLokasi) {
          nomorTujuan = j;
          break;
        }
      }

      if (nomorTujuan !== -1) {
        marker.setIcon(buatIkonTujuan(nomorTujuan));
      } else {
        marker.setIcon(buatIkonBiasa());
      }
    }
  }
}

// Memperbarui daftar titik awal dan daftar tujuan pada panel kiri
function perbaruiPanelTitik() {
  const wadahAwal = document.getElementById("wadahTitikAwal");
  const wadahTujuan = document.getElementById("wadahDaftarTujuan");

  if (titikAwal === null) {
    wadahAwal.className = "item-titik kosong";
    wadahAwal.innerHTML =
      '<span class="teks-kosong">Belum dipilih — klik satu titik di peta</span>';
  } else {
    const lokasiAwal = cariLokasiById(titikAwal);
    wadahAwal.className = "item-titik";
    wadahAwal.innerHTML = "";

    const lencanaAwal = document.createElement("span");
    lencanaAwal.className = "lencana lencana-awal";
    lencanaAwal.textContent = "S";

    const namaAwal = document.createElement("span");
    namaAwal.className = "nama-titik";
    namaAwal.textContent = lokasiAwal.nama;

    wadahAwal.appendChild(lencanaAwal);
    wadahAwal.appendChild(namaAwal);
  }

  wadahTujuan.innerHTML = "";

  if (daftarTujuan.length === 0) {
    const kosong = document.createElement("div");
    kosong.className = "item-titik kosong";
    kosong.innerHTML =
      '<span class="teks-kosong">Belum ada tujuan — klik titik berikutnya di peta</span>';
    wadahTujuan.appendChild(kosong);
    return;
  }

  for (let i = 0; i < daftarTujuan.length; i++) {
    const lokasiTujuan = cariLokasiById(daftarTujuan[i]);

    const baris = document.createElement("div");
    baris.className = "item-titik";

    const lencana = document.createElement("span");
    lencana.className = "lencana lencana-tujuan";
    lencana.textContent = i + 1;

    const nama = document.createElement("span");
    nama.className = "nama-titik";
    nama.textContent = lokasiTujuan.nama;

    const tombolHapus = document.createElement("button");
    tombolHapus.className = "tombol-hapus";
    tombolHapus.type = "button";
    tombolHapus.title = "Hapus tujuan";
    tombolHapus.textContent = "×";

    tombolHapus.addEventListener("click", function () {
      hapusTujuan(i);
    });

    baris.appendChild(lencana);
    baris.appendChild(nama);
    baris.appendChild(tombolHapus);
    wadahTujuan.appendChild(baris);
  }
}

function perbaruiTampilanPilihan() {
  perbaruiSemuaMarker();
  perbaruiPanelTitik();
}

// Mengubah array id jalur (["a", "b", ...]) menjadi array koordinat [[lat, lng], ...]
function ubahJalurKeKoordinat(jalurId) {
  const hasil = [];
  for (let i = 0; i < jalurId.length; i++) {
    const lokasi = cariLokasiById(jalurId[i]);
    if (lokasi !== null) {
      hasil.push([lokasi.lat, lokasi.lng]);
    }
  }
  return hasil;
}

// Menggambar semua ruas rute di peta.
// Garis putih digambar lebih dulu sebagai alas, baru garis berwarna di atasnya.
// Ruas awal dibuat lebih tebal agar jika dua ruas melewati jalan sama, keduanya tetap terlihat.
function gambarRuteDiPeta(hasilRute) {
  layerRute.clearLayers();

  const daftarRuas = hasilRute.ruas;
  const jumlahRuas = daftarRuas.length;
  const ketebalanMaks = Math.min(12, 4 + (jumlahRuas - 1) * 2);
  const semuaKoordinat = [];

  // Tahap 1: Gambar semua garis putih di bawah terlebih dahulu
  for (let i = 0; i < jumlahRuas; i++) {
    const koordinatRuas = ubahJalurKeKoordinat(daftarRuas[i].jalur);
    const ketebalan = Math.max(4, ketebalanMaks - i * 2);

    L.polyline(koordinatRuas, {
      color: "#ffffff",
      weight: ketebalan + 4,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(layerRute);

    for (let j = 0; j < koordinatRuas.length; j++) {
      semuaKoordinat.push(koordinatRuas[j]);
    }
  }

  // Tahap 2: Gambar semua garis berwarna di atas garis putih
  for (let i = 0; i < jumlahRuas; i++) {
    const koordinatRuas = ubahJalurKeKoordinat(daftarRuas[i].jalur);
    const ketebalan = Math.max(4, ketebalanMaks - i * 2);
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];

    L.polyline(koordinatRuas, {
      color: warna,
      weight: ketebalan,
      opacity: 0.92,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(layerRute);
  }

  // Arahkan dan zoom peta otomatis agar seluruh rute terlihat pas di layar
  if (semuaKoordinat.length > 0) {
    peta.fitBounds(L.latLngBounds(semuaKoordinat), { padding: [45, 45] });
  }
}

// Mengambil mode rute yang sedang dipilih pengguna ("urutan" atau "greedy")
function ambilModeTerpilih() {
  const daftarRadio = document.getElementsByName("modeRute");
  for (let i = 0; i < daftarRadio.length; i++) {
    if (daftarRadio[i].checked) {
      return daftarRadio[i].value;
    }
  }
  return "urutan";
}

// Memperbarui border warna tema pada kartu pilihan mode yang sedang aktif
function perbaruiTampilanMode() {
  const mode = ambilModeTerpilih();
  const labelUrutan = document.getElementById("labelModeUrutan");
  const labelGreedy = document.getElementById("labelModeGreedy");

  if (mode === "urutan") {
    labelUrutan.classList.add("aktif");
    labelGreedy.classList.remove("aktif");
  } else {
    labelUrutan.classList.remove("aktif");
    labelGreedy.classList.add("aktif");
  }
}

// Mengisi Kartu "3. Hasil rute" dengan urutan chip, rincian per ruas, total jarak, dan perbandingan
function tampilkanPanelHasilRute(hasilUtama, hasilPembanding, modeAktif) {
  const kartuHasil = document.getElementById("kartuHasilRute");
  const wadahChip = document.getElementById("wadahUrutanChip");
  const wadahRuas = document.getElementById("wadahDaftarRuas");
  const angkaTotal = document.getElementById("angkaTotalJarak");
  const teksPerbandingan = document.getElementById("teksPerbandingan");

  // 1. Tampilkan urutan kunjungan sebagai chip
  wadahChip.innerHTML = "";
  for (let i = 0; i < hasilUtama.urutan.length; i++) {
    const lokasi = cariLokasiById(hasilUtama.urutan[i]);

    const chip = document.createElement("span");
    chip.className = "chip-titik";

    const lencana = document.createElement("span");
    if (i === 0) {
      lencana.className = "lencana lencana-awal";
      lencana.textContent = "S";
    } else {
      lencana.className = "lencana lencana-tujuan";
      lencana.textContent = i;
    }

    const teks = document.createElement("span");
    teks.textContent = lokasi.nama;

    chip.appendChild(lencana);
    chip.appendChild(teks);
    wadahChip.appendChild(chip);

    if (i < hasilUtama.urutan.length - 1) {
      const panah = document.createElement("span");
      panah.className = "panah-chip";
      panah.textContent = "→";
      wadahChip.appendChild(panah);
    }
  }

  // 2. Tampilkan rincian jarak tiap ruas lengkap dengan strip warna yang sesuai peta
  wadahRuas.innerHTML = "";
  for (let i = 0; i < hasilUtama.ruas.length; i++) {
    const ruas = hasilUtama.ruas[i];
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];

    const lokasiDari = cariLokasiById(ruas.dari);
    const lokasiKe = cariLokasiById(ruas.ke);

    const namaNodeJalur = [];
    for (let j = 0; j < ruas.jalur.length; j++) {
      const infoNode = cariLokasiById(ruas.jalur[j]);
      namaNodeJalur.push(infoNode.nama);
    }

    const item = document.createElement("div");
    item.className = "item-ruas";

    const strip = document.createElement("div");
    strip.className = "strip-ruas";
    strip.style.backgroundColor = warna;

    const info = document.createElement("div");
    info.className = "info-ruas";

    const judul = document.createElement("div");
    judul.className = "judul-ruas";
    judul.textContent = lokasiDari.nama + " → " + lokasiKe.nama;

    const jalurTeks = document.createElement("div");
    jalurTeks.className = "jalur-ruas";
    jalurTeks.textContent = "Lewat: " + namaNodeJalur.join(" → ");

    info.appendChild(judul);
    info.appendChild(jalurTeks);

    const jarakTeks = document.createElement("div");
    jarakTeks.className = "jarak-ruas";
    jarakTeks.textContent = formatJarak(ruas.jarak);

    item.appendChild(strip);
    item.appendChild(info);
    item.appendChild(jarakTeks);
    wadahRuas.appendChild(item);
  }

  // 3. Tampilkan total jarak di kotak gelap
  angkaTotal.textContent = formatJarak(hasilUtama.total);

  // 4. Tampilkan satu kalimat perbandingan dengan mode lainnya
  const namaModeLain =
    modeAktif === "greedy" ? "Sesuai Urutan" : "Otomatis (Greedy)";
  const selisih = Math.abs(hasilUtama.total - hasilPembanding.total);

  if (hasilUtama.total < hasilPembanding.total) {
    teksPerbandingan.textContent =
      "Rute mode ini lebih pendek " +
      formatJarak(selisih) +
      " dibandingkan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  } else if (hasilUtama.total > hasilPembanding.total) {
    teksPerbandingan.textContent =
      "Rute mode ini lebih panjang " +
      formatJarak(selisih) +
      " dibandingkan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  } else {
    teksPerbandingan.textContent =
      "Total jarak mode ini sama persis dengan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  }

  kartuHasil.hidden = false;
}

// Menangani klik tombol "Hitung Rute"
function jalankanHitungRute() {
  hentikanAnimasiBelajar();
  document.getElementById("pesanPeringatan").hidden = true;

  if (titikAwal === null) {
    tampilkanPeringatan("Pilih titik awal dulu dengan mengklik satu marker di peta.");
    return;
  }

  if (daftarTujuan.length === 0) {
    tampilkanPeringatan("Tambahkan minimal satu titik tujuan di peta.");
    return;
  }

  if (!semuaTerhubung(graphKampus, titikAwal, daftarTujuan)) {
    tampilkanPeringatan("Ada tujuan yang tidak terhubung dengan titik awal.");
    return;
  }

  // Hitung kedua mode di belakang layar agar perbandingan total jaraknya langsung tersedia
  const hasilUrutan = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
  const hasilGreedy = ruteGreedy(graphKampus, titikAwal, daftarTujuan);
  const modeAktif = ambilModeTerpilih();

  let hasilUtama = hasilUrutan;
  let hasilPembanding = hasilGreedy;

  if (modeAktif === "greedy") {
    hasilUtama = hasilGreedy;
    hasilPembanding = hasilUrutan;
  }

  hasilRuteTerakhir = hasilUtama;
  gambarRuteDiPeta(hasilUtama);
  // Perbarui angka marker tujuan di peta sesuai urutan kunjungan sebenarnya
  perbaruiSemuaMarker(hasilUtama.urutan);
  tampilkanPanelHasilRute(hasilUtama, hasilPembanding, modeAktif);
  mulaiAnimasiKendaraan(hasilUtama);
}

// =====================================================================
// FITUR TAMBAHAN: ANIMASI KENDARAAN BERGERAK DI SEPANJANG RUTE
// =====================================================================

// Menghentikan timer gerak kendaraan dan menghapus ikonnya dari peta
function hentikanAnimasiKendaraan() {
  if (timerAnimasiKendaraan !== null) {
    clearInterval(timerAnimasiKendaraan);
    timerAnimasiKendaraan = null;
  }
  if (markerKendaraan !== null) {
    peta.removeLayer(markerKendaraan);
    markerKendaraan = null;
  }
}

// Menyusun daftar titik halus (interpolasi linear) dari seluruh ruas rute
// agar kendaraan melaju mulus, bukan melompat dari satu node ke node berikutnya.
function buatJalurHalusKendaraan(hasilRute) {
  const daftarTitikUtama = [];

  for (let i = 0; i < hasilRute.ruas.length; i++) {
    const jalurRuas = hasilRute.ruas[i].jalur;
    for (let j = 0; j < jalurRuas.length; j++) {
      // Hindari duplikasi titik sambungan antara akhir ruas i dan awal ruas i+1
      if (i > 0 && j === 0) {
        continue;
      }
      const lokasi = cariLokasiById(jalurRuas[j]);
      if (lokasi !== null) {
        daftarTitikUtama.push([lokasi.lat, lokasi.lng]);
      }
    }
  }

  const titikHalus = [];
  for (let i = 0; i < daftarTitikUtama.length - 1; i++) {
    const titikA = daftarTitikUtama[i];
    const titikB = daftarTitikUtama[i + 1];

    // Hitung jumlah langkah lebih banyak (~2x lebih lambat) agar gerakan motor mudah diamati
    const jarakSegmen = hitungJarakMeter(titikA[0], titikA[1], titikB[0], titikB[1]);
    const jumlahLangkah = Math.min(120, Math.max(24, Math.round(jarakSegmen / 4)));

    for (let langkah = 0; langkah < jumlahLangkah; langkah++) {
      const fraksi = langkah / jumlahLangkah;
      const lat = titikA[0] + (titikB[0] - titikA[0]) * fraksi;
      const lng = titikA[1] + (titikB[1] - titikA[1]) * fraksi;
      titikHalus.push([lat, lng]);
    }
  }

  // Pastikan titik tujuan paling akhir ikut masuk
  if (daftarTitikUtama.length > 0) {
    titikHalus.push(daftarTitikUtama[daftarTitikUtama.length - 1]);
  }

  return titikHalus;
}

// Memulai gerakan ikon kendaraan dari titik awal sampai tujuan terakhir
function mulaiAnimasiKendaraan(hasilRute) {
  hentikanAnimasiKendaraan();

  const titikHalus = buatJalurHalusKendaraan(hasilRute);
  if (titikHalus.length === 0) {
    return;
  }

  const ikonKendaraan = L.divIcon({
    className: "marker-kendaraan",
    html: "🛵",
    iconSize: [32, 32],
    iconAnchor: [16, 16]
  });

  // zIndexOffset besar memastikan ikon kendaraan selalu berada di atas marker & garis rute
  markerKendaraan = L.marker(titikHalus[0], {
    icon: ikonKendaraan,
    zIndexOffset: 1000
  }).addTo(peta);

  let indeks = 0;
  timerAnimasiKendaraan = setInterval(function () {
    indeks = indeks + 1;
    if (indeks >= titikHalus.length) {
      // Berhenti setelah sampai di tujuan terakhir (ikon tetap terparkir di tujuan akhir)
      clearInterval(timerAnimasiKendaraan);
      timerAnimasiKendaraan = null;
      return;
    }

    markerKendaraan.setLatLng(titikHalus[indeks]);
  }, 30);
}

// =====================================================================
// MODE BELAJAR: ANIMASI BFS, DFS, DAN POHON (TREE)
// =====================================================================

function hentikanAnimasiBelajar() {
  if (timerAnimasiBelajar !== null) {
    clearInterval(timerAnimasiBelajar);
    timerAnimasiBelajar = null;
  }
}

function sembunyikanHasilBelajar() {
  document.getElementById("peringatanBelajar").hidden = true;
  document.getElementById("wadahHasilBelajar").hidden = true;
  aturTombolBelajarAktif(null);
}

function aturTombolBelajarAktif(idTombol) {
  const daftarId = ["tombolBfs", "tombolDfs", "tombolPohon"];
  for (let i = 0; i < daftarId.length; i++) {
    const tombol = document.getElementById(daftarId[i]);
    if (daftarId[i] === idTombol) {
      tombol.classList.add("aktif");
    } else {
      tombol.classList.remove("aktif");
    }
  }
}

function tampilkanPeringatanBelajar(teks) {
  const elemen = document.getElementById("peringatanBelajar");
  elemen.textContent = teks;
  elemen.hidden = false;
}

// Mereset seluruh marker menjadi lingkaran biasa sebelum animasi penelusuran dimulai
function resetSemuaMarkerKeBiasa() {
  for (let i = 0; i < daftarLokasi.length; i++) {
    const idLokasi = daftarLokasi[i].id;
    objekMarker[idLokasi].setIcon(buatIkonBiasa());
  }
}

// Menyalakan marker berwarna ungu satu per satu secara bertahap sesuai urutan BFS/DFS
function jalankanAnimasiPenelusuran(namaAlgoritma, urutanNode, idTombolAktif) {
  hentikanAnimasiKendaraan();
  hentikanAnimasiBelajar();
  document.getElementById("peringatanBelajar").hidden = true;

  if (titikAwal === null) {
    tampilkanPeringatanBelajar("Pilih titik awal (S) dulu di peta untuk memulai.");
    return;
  }

  aturTombolBelajarAktif(idTombolAktif);
  resetSemuaMarkerKeBiasa();

  const wadah = document.getElementById("wadahHasilBelajar");
  wadah.innerHTML = "";

  const judul = document.createElement("div");
  judul.className = "judul-belajar";
  judul.textContent = "Urutan " + namaAlgoritma + " (mulai dari " + cariLokasiById(titikAwal).nama + "):";

  const teksUrutan = document.createElement("div");
  teksUrutan.className = "teks-urutan-belajar";

  wadah.appendChild(judul);
  wadah.appendChild(teksUrutan);
  wadah.hidden = false;

  const namaSudahDikunjungi = [];
  let langkah = 0;

  // Nyalakan satu marker baru setiap 380 milidetik
  timerAnimasiBelajar = setInterval(function () {
    if (langkah >= urutanNode.length) {
      hentikanAnimasiBelajar();
      return;
    }

    const idSekarang = urutanNode[langkah];
    const lokasi = cariLokasiById(idSekarang);

    objekMarker[idSekarang].setIcon(buatIkonBelajar(langkah + 1));
    namaSudahDikunjungi.push((langkah + 1) + ". " + lokasi.nama);
    teksUrutan.textContent = namaSudahDikunjungi.join(" → ");

    langkah = langkah + 1;
  }, 380);
}

// Menyusun teks pohon berindentasi dari struktur hasil buatPohon() secara rekursif
function susunTeksPohon(pohon) {
  const barisTeks = [];

  function cetakSimpul(idSimpul, awalan, apakahTerakhir, apakahAkar) {
    const lokasi = cariLokasiById(idSimpul);
    const dataSimpul = pohon.simpul[idSimpul];

    if (apakahAkar) {
      barisTeks.push("🌳 " + lokasi.nama + " (Akar)");
    } else {
      const cabang = apakahTerakhir ? "└── " : "├── ";
      barisTeks.push(awalan + cabang + lokasi.nama);
    }

    const daftarAnak = dataSimpul.anak;
    for (let i = 0; i < daftarAnak.length; i++) {
      const anakTerakhir = i === daftarAnak.length - 1;
      let awalanBaru = awalan;
      if (!apakahAkar) {
        awalanBaru = awalan + (apakahTerakhir ? "    " : "│   ");
      }
      cetakSimpul(daftarAnak[i], awalanBaru, anakTerakhir, false);
    }
  }

  cetakSimpul(pohon.akar, "", true, true);
  return barisTeks.join("\n");
}

function tampilkanPohonBfs() {
  hentikanAnimasiKendaraan();
  hentikanAnimasiBelajar();
  document.getElementById("peringatanBelajar").hidden = true;

  if (titikAwal === null) {
    tampilkanPeringatanBelajar("Pilih titik awal (S) dulu di peta untuk membangun pohon.");
    return;
  }

  aturTombolBelajarAktif("tombolPohon");
  // Kembalikan warna marker pilihan (hijau S dan oranye tujuan) agar jelas posisi akarnya
  perbaruiSemuaMarker();

  const pohon = buatPohon(graphKampus, titikAwal);
  const wadah = document.getElementById("wadahHasilBelajar");
  wadah.innerHTML = "";

  const judul = document.createElement("div");
  judul.className = "judul-belajar";
  judul.textContent = "Pohon Penelusuran BFS (Spanning Tree):";

  const pre = document.createElement("pre");
  pre.className = "pohon-berindentasi";
  pre.textContent = susunTeksPohon(pohon);

  wadah.appendChild(judul);
  wadah.appendChild(pre);
  wadah.hidden = false;
}

// Menjalankan inisialisasi awal halaman
tampilkanJalan();
tampilkanMarker();
perbaruiTampilanPilihan();
perbaruiTampilanMode();

// Menghubungkan perubahan pilihan mode radio
const daftarRadioMode = document.getElementsByName("modeRute");
for (let i = 0; i < daftarRadioMode.length; i++) {
  daftarRadioMode[i].addEventListener("change", function () {
    perbaruiTampilanMode();
    if (!document.getElementById("kartuHasilRute").hidden) {
      jalankanHitungRute();
    }
  });
}

// Menghubungkan tombol Hitung Rute, Reset, dan Putar Ulang Animasi
document.getElementById("tombolHitung").addEventListener("click", jalankanHitungRute);
document.getElementById("tombolReset").addEventListener("click", resetPilihan);
document.getElementById("tombolUlangAnimasi").addEventListener("click", function () {
  if (hasilRuteTerakhir !== null) {
    mulaiAnimasiKendaraan(hasilRuteTerakhir);
  }
});

// Menghubungkan tombol-tombol Mode Belajar
document.getElementById("tombolBfs").addEventListener("click", function () {
  const urutan = bfs(graphKampus, titikAwal);
  jalankanAnimasiPenelusuran("BFS", urutan, "tombolBfs");
});

document.getElementById("tombolDfs").addEventListener("click", function () {
  const urutan = dfs(graphKampus, titikAwal);
  jalankanAnimasiPenelusuran("DFS", urutan, "tombolDfs");
});

document.getElementById("tombolPohon").addEventListener("click", tampilkanPohonBfs);

// Pastikan ukuran peta Leaflet menyesuaikan ulang jika jendela browser atau orientasi HP berubah
window.addEventListener("resize", function () {
  peta.invalidateSize();
});
