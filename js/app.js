const KOORDINAT_TENGAH_ITS = [-7.2802, 112.7965];
const ZOOM_AWAL = 14;

const WARNA_RUAS = [
  "#22c55e",
  "#7c6fae",
  "#06b6d4",
  "#ec4899",
  "#3b82f6",
  "#84cc16",
  "#a855f7",
  "#14b8a6"
];

const peta = L.map("peta").setView(KOORDINAT_TENGAH_ITS, ZOOM_AWAL);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19
}).addTo(peta);

const graphKampus = buatGraph(daftarLokasi, daftarJalan);

const layerRute = L.layerGroup().addTo(peta);


let titikAwal = null;     
let daftarTujuan = [];   
const objekMarker = {};   
let timerAnimasiBelajar = null; 
let timerAnimasiKendaraan = null; 
let markerKendaraan = null;     
let hasilRuteTerakhir = null;   

function cariLokasiById(idLokasi) {
  for (let i = 0; i < daftarLokasi.length; i++) {
    if (daftarLokasi[i].id === idLokasi) {
      return daftarLokasi[i];
    }
  }
  return null;
}

function cariIndeksTujuan(idLokasi) {
  for (let i = 0; i < daftarTujuan.length; i++) {
    if (daftarTujuan[i] === idLokasi) {
      return i;
    }
  }
  return -1;
}

function formatJarak(meter) {
  return meter.toLocaleString("id-ID") + " m";
}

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

  hentikanAnimasiBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

function hapusTujuan(indeks) {
  daftarTujuan.splice(indeks, 1);
  hentikanAnimasiBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

function resetPilihan() {
  titikAwal = null;
  daftarTujuan = [];
  hentikanAnimasiBelajar();
  sembunyikanHasilBelajar();
  sembunyikanHasilRute();
  perbaruiTampilanPilihan();
}

function sembunyikanHasilRute() {
  hentikanAnimasiKendaraan();
  hasilRuteTerakhir = null;
  layerRute.clearLayers();
  document.getElementById("kartuHasilRute").hidden = true;
  document.getElementById("wadahAlternatifRute").hidden = true;
  document.getElementById("pesanPeringatan").hidden = true;
}

function tampilkanPeringatan(teks) {
  const elemenPesan = document.getElementById("pesanPeringatan");
  elemenPesan.textContent = teks;
  elemenPesan.hidden = false;
}

function perbaruiSemuaMarker(urutanKunjungan) {
  const urutanDipakai = urutanKunjungan || [titikAwal].concat(daftarTujuan);

  for (let i = 0; i < daftarLokasi.length; i++) {
    const idLokasi = daftarLokasi[i].id;
    const marker = objekMarker[idLokasi];

    if (idLokasi === titikAwal) {
      marker.setIcon(buatIkonTitikAwal());
    } else {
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

function gambarRuteDiPeta(hasilRute, daftarPembandingAlternatif) {
  layerRute.clearLayers();

  const daftarRuas = hasilRute.ruas;
  const jumlahRuas = daftarRuas.length;
  const ketebalanMaks = Math.min(12, 5 + (jumlahRuas - 1) * 2);
  const semuaKoordinat = [];

  if (daftarPembandingAlternatif && daftarPembandingAlternatif.length > 1) {
    for (let k = 0; k < daftarPembandingAlternatif.length; k++) {
      const alt = daftarPembandingAlternatif[k];
      if (alt.terpilih) {
        continue;
      }
      const koordinatAlt = ubahJalurKeKoordinat(alt.jalur);
      L.polyline(koordinatAlt, {
        color: "#6b7280",
        weight: 4,
        dashArray: "8, 8",
        opacity: 0.65
      }).addTo(layerRute);

      for (let j = 0; j < koordinatAlt.length; j++) {
        semuaKoordinat.push(koordinatAlt[j]);
      }
    }
  }

  for (let i = 0; i < jumlahRuas; i++) {
    const koordinatRuas = ubahJalurKeKoordinat(daftarRuas[i].jalur);
    const ketebalan = Math.max(5, ketebalanMaks - i * 2);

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

  for (let i = 0; i < jumlahRuas; i++) {
    const koordinatRuas = ubahJalurKeKoordinat(daftarRuas[i].jalur);
    const ketebalan = Math.max(5, ketebalanMaks - i * 2);
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];

    L.polyline(koordinatRuas, {
      color: warna,
      weight: ketebalan,
      opacity: 0.95,
      lineCap: "round",
      lineJoin: "round"
    }).addTo(layerRute);
  }

  const segmenSudahDilabel = {};
  for (let i = 0; i < jumlahRuas; i++) {
    const jalur = daftarRuas[i].jalur;
    for (let j = 0; j < jalur.length - 1; j++) {
      const idA = jalur[j];
      const idB = jalur[j + 1];
      
      const kunciSegmen = idA < idB ? idA + "-" + idB : idB + "-" + idA;
      if (segmenSudahDilabel[kunciSegmen]) {
        continue;
      }
      segmenSudahDilabel[kunciSegmen] = true;

      const lokasiA = cariLokasiById(idA);
      const lokasiB = cariLokasiById(idB);
      if (lokasiA !== null && lokasiB !== null) {
        const tengahLat = (lokasiA.lat + lokasiB.lat) / 2;
        const tengahLng = (lokasiA.lng + lokasiB.lng) / 2;
        const jarakSegmen = hitungJarakMeter(
          lokasiA.lat,
          lokasiA.lng,
          lokasiB.lat,
          lokasiB.lng
        );

        const ikonLabel = L.divIcon({
          className: "label-jarak-peta",
          html: '<span class="isi-label-jarak">' + formatJarak(jarakSegmen) + "</span>",
          iconSize: [0, 0]
        });

        L.marker([tengahLat, tengahLng], {
          icon: ikonLabel,
          interactive: false,
          zIndexOffset: 600
        }).addTo(layerRute);
      }
    }
  }

  if (semuaKoordinat.length > 0) {
    peta.fitBounds(L.latLngBounds(semuaKoordinat), { padding: [45, 45] });
  }
}

function ambilModeTerpilih() {
  const daftarRadio = document.getElementsByName("modeRute");
  for (let i = 0; i < daftarRadio.length; i++) {
    if (daftarRadio[i].checked) {
      return daftarRadio[i].value;
    }
  }
  return "urutan";
}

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

function tampilkanPanelHasilRute(hasilUtama, teksBanding) {
  const kartuHasil = document.getElementById("kartuHasilRute");
  const wadahChip = document.getElementById("wadahUrutanChip");
  const wadahRuas = document.getElementById("wadahDaftarRuas");
  const angkaTotal = document.getElementById("angkaTotalJarak");
  const teksPerbandingan = document.getElementById("teksPerbandingan");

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

  wadahRuas.innerHTML = "";
  for (let i = 0; i < hasilUtama.ruas.length; i++) {
    const ruas = hasilUtama.ruas[i];
    const warna = WARNA_RUAS[i % WARNA_RUAS.length];

    const lokasiDari = cariLokasiById(ruas.dari);
    const lokasiKe = cariLokasiById(ruas.ke);

    let teksSegmen = cariLokasiById(ruas.jalur[0]).nama;
    for (let j = 0; j < ruas.jalur.length - 1; j++) {
      const locA = cariLokasiById(ruas.jalur[j]);
      const locB = cariLokasiById(ruas.jalur[j + 1]);
      const jarakSegmen = hitungJarakMeter(locA.lat, locA.lng, locB.lat, locB.lng);
      teksSegmen = teksSegmen + " —(" + formatJarak(jarakSegmen) + ")→ " + locB.nama;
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
    jalurTeks.textContent = "Jarak tiap titik: " + teksSegmen;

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

  angkaTotal.textContent = formatJarak(hasilUtama.total);

  teksPerbandingan.textContent = teksBanding;
  kartuHasil.hidden = false;
}

function tampilkanAlternatifRute(asalId, tujuanId, daftarAlternatif, indeksAktif) {
  const wadah = document.getElementById("wadahAlternatifRute");
  const daftar = document.getElementById("daftarAlternatifRute");

  if (!daftarAlternatif || daftarAlternatif.length < 2) {
    wadah.hidden = true;
    daftar.innerHTML = "";
    return;
  }

  daftar.innerHTML = "";
  const jarakTerpendek = daftarAlternatif[0].jarak;

  for (let i = 0; i < daftarAlternatif.length; i++) {
    const alt = daftarAlternatif[i];
    const selisih = alt.jarak - jarakTerpendek;

    const namaTitikJalur = [];
    for (let j = 0; j < alt.jalur.length; j++) {
      namaTitikJalur.push(cariLokasiById(alt.jalur[j]).nama);
    }

    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = "kartu-alternatif" + (i === indeksAktif ? " aktif" : "");

    const kepala = document.createElement("div");
    kepala.className = "kepala-alternatif";

    const namaLabel = document.createElement("span");
    namaLabel.className = "nama-alternatif";
    if (i === 0) {
      namaLabel.textContent = "Rute 1 (Terpendek)";
    } else {
      namaLabel.textContent = "Rute " + (i + 1) + " (+" + formatJarak(selisih) + ")";
    }

    const jarakLabel = document.createElement("span");
    jarakLabel.className = "jarak-alternatif";
    jarakLabel.textContent = formatJarak(alt.jarak);

    kepala.appendChild(namaLabel);
    kepala.appendChild(jarakLabel);

    const jalurLabel = document.createElement("div");
    jalurLabel.className = "jalur-alternatif";
    jalurLabel.textContent = namaTitikJalur.join(" → ");

    tombol.appendChild(kepala);
    tombol.appendChild(jalurLabel);

    tombol.addEventListener("click", function () {
      const hasilDipilih = {
        urutan: [asalId, tujuanId],
        ruas: [
          {
            dari: asalId,
            ke: tujuanId,
            jarak: alt.jarak,
            jalur: alt.jalur
          }
        ],
        total: alt.jarak
      };

      const daftarUntukPeta = [];
      for (let k = 0; k < daftarAlternatif.length; k++) {
        daftarUntukPeta.push({
          jalur: daftarAlternatif[k].jalur,
          terpilih: k === i
        });
      }

      hasilRuteTerakhir = hasilDipilih;
      gambarRuteDiPeta(hasilDipilih, daftarUntukPeta);
      perbaruiSemuaMarker(hasilDipilih.urutan);

      const teksBanding =
        i === 0
          ? "Sedang menampilkan Rute 1 (terpendek) menuju " + cariLokasiById(tujuanId).nama + "."
          : "Sedang menampilkan Rute " +
            (i + 1) +
            " (lebih panjang " +
            formatJarak(selisih) +
            " dari Rute 1).";

      tampilkanPanelHasilRute(hasilDipilih, teksBanding);
      tampilkanAlternatifRute(asalId, tujuanId, daftarAlternatif, i);
      mulaiAnimasiKendaraan(hasilDipilih);
    });

    daftar.appendChild(tombol);
  }

  wadah.hidden = false;
}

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

  const hasilUrutan = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
  const hasilGreedy = ruteGreedy(graphKampus, titikAwal, daftarTujuan);
  const modeAktif = ambilModeTerpilih();

  let hasilUtama = hasilUrutan;
  let hasilPembanding = hasilGreedy;

  if (modeAktif === "greedy") {
    hasilUtama = hasilGreedy;
    hasilPembanding = hasilUrutan;
  }

  const namaModeLain =
    modeAktif === "greedy" ? "Sesuai Urutan" : "Otomatis (Greedy)";
  const selisih = Math.abs(hasilUtama.total - hasilPembanding.total);
  let teksBanding = "";

  if (hasilUtama.total < hasilPembanding.total) {
    teksBanding =
      "Rute mode ini lebih pendek " +
      formatJarak(selisih) +
      " dibandingkan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  } else if (hasilUtama.total > hasilPembanding.total) {
    teksBanding =
      "Rute mode ini lebih panjang " +
      formatJarak(selisih) +
      " dibandingkan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  } else {
    teksBanding =
      "Total jarak mode ini sama persis dengan mode " +
      namaModeLain +
      " (" +
      formatJarak(hasilPembanding.total) +
      ").";
  }

  let daftarAlt = [];
  let daftarAltPeta = null;
  if (daftarTujuan.length === 1) {
    daftarAlt = cariAlternatifRute(graphKampus, titikAwal, daftarTujuan[0], 3);
    if (daftarAlt.length > 1) {
      daftarAltPeta = [];
      for (let k = 0; k < daftarAlt.length; k++) {
        daftarAltPeta.push({
          jalur: daftarAlt[k].jalur,
          terpilih: k === 0
        });
      }
    }
  }

  hasilRuteTerakhir = hasilUtama;
  gambarRuteDiPeta(hasilUtama, daftarAltPeta);
  perbaruiSemuaMarker(hasilUtama.urutan);
  tampilkanPanelHasilRute(hasilUtama, teksBanding);

  if (daftarTujuan.length === 1) {
    tampilkanAlternatifRute(titikAwal, daftarTujuan[0], daftarAlt, 0);
  } else {
    document.getElementById("wadahAlternatifRute").hidden = true;
  }

  mulaiAnimasiKendaraan(hasilUtama);
}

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

function buatJalurHalusKendaraan(hasilRute) {
  const daftarTitikUtama = [];

  for (let i = 0; i < hasilRute.ruas.length; i++) {
    const jalurRuas = hasilRute.ruas[i].jalur;
    for (let j = 0; j < jalurRuas.length; j++) {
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

    const jarakSegmen = hitungJarakMeter(titikA[0], titikA[1], titikB[0], titikB[1]);
    const jumlahLangkah = Math.min(120, Math.max(24, Math.round(jarakSegmen / 4)));

    for (let langkah = 0; langkah < jumlahLangkah; langkah++) {
      const fraksi = langkah / jumlahLangkah;
      const lat = titikA[0] + (titikB[0] - titikA[0]) * fraksi;
      const lng = titikA[1] + (titikB[1] - titikA[1]) * fraksi;
      titikHalus.push([lat, lng]);
    }
  }

  if (daftarTitikUtama.length > 0) {
    titikHalus.push(daftarTitikUtama[daftarTitikUtama.length - 1]);
  }

  return titikHalus;
}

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

  markerKendaraan = L.marker(titikHalus[0], {
    icon: ikonKendaraan,
    zIndexOffset: 1000
  }).addTo(peta);

  let indeks = 0;
  timerAnimasiKendaraan = setInterval(function () {
    indeks = indeks + 1;
    if (indeks >= titikHalus.length) {
      
      clearInterval(timerAnimasiKendaraan);
      timerAnimasiKendaraan = null;
      return;
    }

    markerKendaraan.setLatLng(titikHalus[indeks]);
  }, 30);
}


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

function resetSemuaMarkerKeBiasa() {
  for (let i = 0; i < daftarLokasi.length; i++) {
    const idLokasi = daftarLokasi[i].id;
    objekMarker[idLokasi].setIcon(buatIkonBiasa());
  }
}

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

  // Susun daftar urutan ke bawah seperti list agar mudah dibaca langkah demi langkah
  const daftarUrutan = document.createElement("div");
  daftarUrutan.className = "daftar-urutan-belajar";

  wadah.appendChild(judul);
  wadah.appendChild(daftarUrutan);
  wadah.hidden = false;

  let langkah = 0;

  timerAnimasiBelajar = setInterval(function () {
    if (langkah >= urutanNode.length) {
      hentikanAnimasiBelajar();
      return;
    }

    const idSekarang = urutanNode[langkah];
    const lokasi = cariLokasiById(idSekarang);

    objekMarker[idSekarang].setIcon(buatIkonBelajar(langkah + 1));

    const baris = document.createElement("div");
    baris.className = "baris-urutan-belajar";

    const nomor = document.createElement("span");
    nomor.className = "nomor-urutan-belajar";
    nomor.textContent = langkah + 1;

    const nama = document.createElement("span");
    nama.textContent = lokasi.nama;

    baris.appendChild(nomor);
    baris.appendChild(nama);
    daftarUrutan.appendChild(baris);

    langkah = langkah + 1;
  }, 380);
}


// Menyusun teks pohon berindentasi murni dengan spasi (tanpa garis cabang maupun emoji)
function susunTeksPohon(pohon) {
  const barisTeks = [];

  function cetakSimpul(idSimpul, kedalaman) {
    const lokasi = cariLokasiById(idSimpul);
    const dataSimpul = pohon.simpul[idSimpul];

    let indentasi = "";
    for (let k = 0; k < kedalaman; k++) {
      indentasi = indentasi + "   ";
    }

    if (kedalaman === 0) {
      barisTeks.push(lokasi.nama + " (Akar)");
    } else {
      barisTeks.push(indentasi + lokasi.nama);
    }

    const daftarAnak = dataSimpul.anak;
    for (let i = 0; i < daftarAnak.length; i++) {
      cetakSimpul(daftarAnak[i], kedalaman + 1);
    }
  }

  cetakSimpul(pohon.akar, 0);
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

tampilkanJalan();
tampilkanMarker();
perbaruiTampilanPilihan();
perbaruiTampilanMode();

const daftarRadioMode = document.getElementsByName("modeRute");
for (let i = 0; i < daftarRadioMode.length; i++) {
  daftarRadioMode[i].addEventListener("change", function () {
    perbaruiTampilanMode();
    if (!document.getElementById("kartuHasilRute").hidden) {
      jalankanHitungRute();
    }
  });
}

document.getElementById("tombolHitung").addEventListener("click", jalankanHitungRute);
document.getElementById("tombolReset").addEventListener("click", resetPilihan);
document.getElementById("tombolUlangAnimasi").addEventListener("click", function () {
  if (hasilRuteTerakhir !== null) {
    mulaiAnimasiKendaraan(hasilRuteTerakhir);
  }
});

document.getElementById("tombolBfs").addEventListener("click", function () {
  const urutan = bfs(graphKampus, titikAwal);
  jalankanAnimasiPenelusuran("BFS", urutan, "tombolBfs");
});

document.getElementById("tombolDfs").addEventListener("click", function () {
  const urutan = dfs(graphKampus, titikAwal);
  jalankanAnimasiPenelusuran("DFS", urutan, "tombolDfs");
});

document.getElementById("tombolPohon").addEventListener("click", tampilkanPohonBfs);

window.addEventListener("resize", function () {
  peta.invalidateSize();
});
