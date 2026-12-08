// =====================================================================
// FILE ALGORITMA (Tahap 2: Fungsi Dasar Graph & Penelusuran)
// Tidak ada kode tampilan (HTML/Leaflet) di dalam file ini.
// =====================================================================

// 1. Menghitung jarak antara dua titik koordinat di permukaan bumi (meter)
// memakai rumus Haversine karena bumi berbentuk bulat, bukan bidang datar.
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
  const RADIUS_BUMI_METER = 6371000;

  // Rumus trigonometri (sin, cos) di JavaScript memakai satuan radian, bukan derajat
  const radLat1 = (lat1 * Math.PI) / 180;
  const radLat2 = (lat2 * Math.PI) / 180;
  const selisihLat = ((lat2 - lat1) * Math.PI) / 180;
  const selisihLng = ((lng2 - lng1) * Math.PI) / 180;

  // Bagian inti rumus Haversine untuk menghitung jarak sudut di permukaan bola bumi
  const a =
    Math.sin(selisihLat / 2) * Math.sin(selisihLat / 2) +
    Math.cos(radLat1) *
      Math.cos(radLat2) *
      Math.sin(selisihLng / 2) *
      Math.sin(selisihLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Dibulatkan ke meter terdekat agar angkanya rapi dibaca pengguna
  return Math.round(RADIUS_BUMI_METER * c);
}

// 2. Mengubah daftar lokasi dan daftar jalan menjadi struktur Adjacency List.
// Contoh bentuk hasilnya: { perpus: [{ ke: "rektorat", jarak: 134 }, ...] }
function buatGraph(daftarLokasi, daftarJalan) {
  const graph = {};
  const petaLokasi = {};

  // Siapkan wadah kosong untuk setiap lokasi dan simpan kamus id -> objek lokasi
  // agar pencarian koordinat nanti cepat tanpa perlu loop berulang-ulang.
  for (let i = 0; i < daftarLokasi.length; i++) {
    const lokasi = daftarLokasi[i];
    graph[lokasi.id] = [];
    petaLokasi[lokasi.id] = lokasi;
  }

  // Hitung panjang setiap jalan otomatis lalu masukkan ke kedua arah
  // karena seluruh jalan kampus di aplikasi ini bisa dilewati bolak-balik.
  for (let i = 0; i < daftarJalan.length; i++) {
    const idAsal = daftarJalan[i][0];
    const idTujuan = daftarJalan[i][1];

    const lokasiAsal = petaLokasi[idAsal];
    const lokasiTujuan = petaLokasi[idTujuan];

    if (lokasiAsal && lokasiTujuan) {
      const jarak = hitungJarakMeter(
        lokasiAsal.lat,
        lokasiAsal.lng,
        lokasiTujuan.lat,
        lokasiTujuan.lng
      );

      graph[idAsal].push({ ke: idTujuan, jarak: jarak });
      graph[idTujuan].push({ ke: idAsal, jarak: jarak });
    }
  }

  return graph;
}

// 3. Breadth-First Search (BFS): menelusuri graph melebar lapis demi lapis
// memakai struktur data QUEUE (antrian FIFO: masuk lewat belakang, keluar lewat depan).
function bfs(graph, idAwal) {
  if (!graph[idAwal]) {
    return [];
  }

  const antrian = [];
  const sudahDikunjungi = {};
  const urutanKunjungan = [];

  // Tandai titik awal sudah dikunjungi SEBELUM masuk antrian agar node yang sama
  // tidak dimasukkan berkali-kali oleh tetangga yang berbeda.
  sudahDikunjungi[idAwal] = true;
  antrian.push(idAwal);

  while (antrian.length > 0) {
    // shift() mengambil elemen paling depan dari array (seperti pop_front di queue)
    const idSekarang = antrian.shift();
    urutanKunjungan.push(idSekarang);

    const daftarTetangga = graph[idSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idTetangga]) {
        sudahDikunjungi[idTetangga] = true;
        antrian.push(idTetangga);
      }
    }
  }

  return urutanKunjungan;
}

// 4. Depth-First Search (DFS): menelusuri graph sedalam mungkin ke satu cabang
// sebelum mundur (backtrack), diimplementasikan menggunakan REKURSI.
function dfs(graph, idAwal) {
  if (!graph[idAwal]) {
    return [];
  }

  const sudahDikunjungi = {};
  const urutanKunjungan = [];

  // Fungsi rekursif di dalam dfs agar pemanggil luar cukup memberi (graph, idAwal)
  function telusuri(idSekarang) {
    sudahDikunjungi[idSekarang] = true;
    urutanKunjungan.push(idSekarang);

    const daftarTetangga = graph[idSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      // Jika tetangga belum pernah dikunjungi, langsung masuk lebih dalam ke cabang itu
      if (!sudahDikunjungi[idTetangga]) {
        telusuri(idTetangga);
      }
    }
  }

  telusuri(idAwal);
  return urutanKunjungan;
}

// 5. Mengecek apakah seluruh node tujuan bisa dijangkau dari titik awal.
// Memanfaatkan BFS karena BFS mengunjungi semua node yang terhubung dalam satu komponen.
function semuaTerhubung(graph, idAwal, daftarTujuan) {
  const nodeTerjangkau = bfs(graph, idAwal);

  // Jika daftarTujuan tidak diisi, otomatis cek seluruh node yang ada di dalam graph
  let targetCek = daftarTujuan;
  if (!targetCek) {
    targetCek = Object.keys(graph);
  }

  // Pastikan setiap id di targetCek ditemukan di hasil BFS
  for (let i = 0; i < targetCek.length; i++) {
    const idTujuan = targetCek[i];
    let ketemu = false;

    for (let j = 0; j < nodeTerjangkau.length; j++) {
      if (nodeTerjangkau[j] === idTujuan) {
        ketemu = true;
        break;
      }
    }

    if (!ketemu) {
      return false;
    }
  }

  return true;
}

// 6. Algoritma Dijkstra (versi sederhana tanpa heap/priority queue).
// Mencari jalur dengan total jarak terpendek dari node "asal" ke node "tujuan".
// Mengembalikan objek { jarak, jalur }.
function dijkstra(graph, asal, tujuan) {
  if (!graph[asal] || !graph[tujuan]) {
    return { jarak: Infinity, jalur: [] };
  }

  const daftarNode = Object.keys(graph);
  const jarak = {};
  const sudahDiproses = {};
  const sebelumnya = {};

  // Langkah 1: Inisialisasi semua node dengan jarak tak hingga (Infinity),
  // belum diproses, dan belum punya catatan node sebelumnya.
  for (let i = 0; i < daftarNode.length; i++) {
    const idNode = daftarNode[i];
    jarak[idNode] = Infinity;
    sudahDiproses[idNode] = false;
    sebelumnya[idNode] = null;
  }

  // Jarak dari titik asal ke dirinya sendiri pasti 0 meter
  jarak[asal] = 0;

  // Langkah 2: Ulangi pencarian sebanyak maksimal jumlah node
  for (let langkah = 0; langkah < daftarNode.length; langkah++) {
    // Cari satu node yang BELUM diproses dengan nilai jarak paling kecil
    let nodeTerkecil = null;
    let jarakTerkecil = Infinity;

    for (let i = 0; i < daftarNode.length; i++) {
      const idNode = daftarNode[i];
      if (!sudahDiproses[idNode] && jarak[idNode] < jarakTerkecil) {
        jarakTerkecil = jarak[idNode];
        nodeTerkecil = idNode;
      }
    }

    // Jika tidak ada lagi node yang bisa dijangkau, hentikan pencarian
    if (nodeTerkecil === null) {
      break;
    }

    // Jika node tujuan sudah terpilih sebagai jarak terkecil, rute terbaiknya sudah final
    if (nodeTerkecil === tujuan) {
      break;
    }

    // Tandai node ini selesai diproses agar tidak dipilih lagi pada iterasi berikutnya
    sudahDiproses[nodeTerkecil] = true;

    // Langkah 3 (Relaksasi): Periksa semua tetangga dari nodeTerkecil.
    // Jika lewat nodeTerkecil menghasilkan jarak lebih pendek, perbarui catatannya.
    const daftarTetangga = graph[nodeTerkecil];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const tetangga = daftarTetangga[i];

      if (!sudahDiproses[tetangga.ke]) {
        const jarakBaru = jarak[nodeTerkecil] + tetangga.jarak;

        if (jarakBaru < jarak[tetangga.ke]) {
          jarak[tetangga.ke] = jarakBaru;
          sebelumnya[tetangga.ke] = nodeTerkecil;
        }
      }
    }
  }

  // Jika jarak ke tujuan masih Infinity, berarti tujuan tidak bisa dicapai dari asal
  if (jarak[tujuan] === Infinity) {
    return { jarak: Infinity, jalur: [] };
  }

  // Langkah 4: Susun jalur secara mundur dari tujuan ke asal lewat catatan "sebelumnya"
  const jalurTerbalik = [];
  let nodeSekarang = tujuan;

  while (nodeSekarang !== null) {
    jalurTerbalik.push(nodeSekarang);
    nodeSekarang = sebelumnya[nodeSekarang];
  }

  // Balikkan urutannya agar menjadi dari asal -> ... -> tujuan
  const jalur = [];
  for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
    jalur.push(jalurTerbalik[i]);
  }

  return {
    jarak: jarak[tujuan],
    jalur: jalur
  };
}

// 7. Membangun struktur TREE (pohon) dari hasil penelusuran BFS mulai dari idAwal.
// Setiap simpul menyimpan { id, induk, anak: [...] } untuk materi struktur data Tree.
function buatPohon(graph, idAwal) {
  if (!graph[idAwal]) {
    return null;
  }

  const simpul = {};
  const antrian = [];
  const sudahDikunjungi = {};

  // Titik awal menjadi akar (root) pohon sehingga tidak memiliki induk (null)
  simpul[idAwal] = {
    id: idAwal,
    induk: null,
    anak: []
  };
  sudahDikunjungi[idAwal] = true;
  antrian.push(idAwal);

  while (antrian.length > 0) {
    const idSekarang = antrian.shift();
    const daftarTetangga = graph[idSekarang];

    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idTetangga]) {
        sudahDikunjungi[idTetangga] = true;

        // Tetapkan idSekarang sebagai induk, dan masukkan idTetangga ke daftar anak
        simpul[idTetangga] = {
          id: idTetangga,
          induk: idSekarang,
          anak: []
        };
        simpul[idSekarang].anak.push(idTetangga);

        antrian.push(idTetangga);
      }
    }
  }

  return {
    akar: idAwal,
    simpul: simpul
  };
}

// 8. Fitur Wajib 1: Rute Sesuai Urutan.
// Tujuan dikunjungi persis mengikuti urutan yang dipilih pengguna.
// Setiap perpindahan dari satu titik ke titik berikutnya dicari jalurnya dengan Dijkstra.
function ruteSesuaiUrutan(graph, titikAwal, daftarTujuan) {
  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;

  let posisiSekarang = titikAwal;

  for (let i = 0; i < daftarTujuan.length; i++) {
    const tujuanBerikutnya = daftarTujuan[i];
    const hasil = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

    ruas.push({
      dari: posisiSekarang,
      ke: tujuanBerikutnya,
      jarak: hasil.jarak,
      jalur: hasil.jalur
    });

    total = total + hasil.jarak;
    urutan.push(tujuanBerikutnya);

    // Setelah sampai di tujuan ini, ia menjadi titik awal untuk ruas berikutnya
    posisiSekarang = tujuanBerikutnya;
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

// 9. Fitur Wajib 2: Rute Otomatis (Greedy / Nearest Neighbor).
// Urutan input pengguna diabaikan. Dari posisi sekarang, algoritma selalu memilih
// tujuan BELUM dikunjungi yang PALING DEKAT lewat jalan (memakai Dijkstra).
function ruteGreedy(graph, titikAwal, daftarTujuan) {
  // Salin daftarTujuan ke array baru agar array asli milik pengguna tidak ikut berubah
  const sisaTujuan = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    sisaTujuan.push(daftarTujuan[i]);
  }

  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  // Ulangi selama masih ada tujuan yang belum dikunjungi
  while (sisaTujuan.length > 0) {
    let indeksTerdekat = -1;
    let hasilTerdekat = null;

    // Cek jarak lewat jalan (Dijkstra) ke semua tujuan yang masih tersisa
    for (let i = 0; i < sisaTujuan.length; i++) {
      const kandidat = sisaTujuan[i];
      const hasil = dijkstra(graph, posisiSekarang, kandidat);

      if (hasilTerdekat === null || hasil.jarak < hasilTerdekat.jarak) {
        hasilTerdekat = hasil;
        indeksTerdekat = i;
      }
    }

    // Pengaman jika tidak ada tujuan tersisa yang bisa dijangkau
    if (indeksTerdekat === -1 || hasilTerdekat.jarak === Infinity) {
      break;
    }

    const tujuanTerpilih = sisaTujuan[indeksTerdekat];

    ruas.push({
      dari: posisiSekarang,
      ke: tujuanTerpilih,
      jarak: hasilTerdekat.jarak,
      jalur: hasilTerdekat.jalur
    });

    total = total + hasilTerdekat.jarak;
    urutan.push(tujuanTerpilih);
    posisiSekarang = tujuanTerpilih;

    // Hapus tujuan yang barusan dikunjungi dari daftar sisa
    sisaTujuan.splice(indeksTerdekat, 1);
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}
