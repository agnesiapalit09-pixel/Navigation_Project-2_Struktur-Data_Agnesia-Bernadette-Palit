
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
  const RADIUS_BUMI_METER = 6371000;

  const radLat1 = (lat1 * Math.PI) / 180;
  const radLat2 = (lat2 * Math.PI) / 180;
  const selisihLat = ((lat2 - lat1) * Math.PI) / 180;
  const selisihLng = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(selisihLat / 2) * Math.sin(selisihLat / 2) +
    Math.cos(radLat1) *
      Math.cos(radLat2) *
      Math.sin(selisihLng / 2) *
      Math.sin(selisihLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(RADIUS_BUMI_METER * c);
}

function buatGraph(daftarLokasi, daftarJalan) {
  const graph = {};
  const petaLokasi = {};

  for (let i = 0; i < daftarLokasi.length; i++) {
    const lokasi = daftarLokasi[i];
    graph[lokasi.id] = [];
    petaLokasi[lokasi.id] = lokasi;
  }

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

function bfs(graph, idAwal) {
  if (!graph[idAwal]) {
    return [];
  }

  const antrian = [];
  const sudahDikunjungi = {};
  const urutanKunjungan = [];

  sudahDikunjungi[idAwal] = true;
  antrian.push(idAwal);

  while (antrian.length > 0) {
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

function dfs(graph, idAwal) {
  if (!graph[idAwal]) {
    return [];
  }

  const sudahDikunjungi = {};
  const urutanKunjungan = [];

  function telusuri(idSekarang) {
    sudahDikunjungi[idSekarang] = true;
    urutanKunjungan.push(idSekarang);

    const daftarTetangga = graph[idSekarang];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const idTetangga = daftarTetangga[i].ke;

      if (!sudahDikunjungi[idTetangga]) {
        telusuri(idTetangga);
      }
    }
  }

  telusuri(idAwal);
  return urutanKunjungan;
}

function semuaTerhubung(graph, idAwal, daftarTujuan) {
  const nodeTerjangkau = bfs(graph, idAwal);

  let targetCek = daftarTujuan;
  if (!targetCek) {
    targetCek = Object.keys(graph);
  }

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

function dijkstra(graph, asal, tujuan, edgeDiblokir) {
  if (!graph[asal] || !graph[tujuan]) {
    return { jarak: Infinity, jalur: [] };
  }

  const daftarNode = Object.keys(graph);
  const jarak = {};
  const sudahDiproses = {};
  const sebelumnya = {};

  for (let i = 0; i < daftarNode.length; i++) {
    const idNode = daftarNode[i];
    jarak[idNode] = Infinity;
    sudahDiproses[idNode] = false;
    sebelumnya[idNode] = null;
  }

  jarak[asal] = 0;

  for (let langkah = 0; langkah < daftarNode.length; langkah++) {
    let nodeTerkecil = null;
    let jarakTerkecil = Infinity;

    for (let i = 0; i < daftarNode.length; i++) {
      const idNode = daftarNode[i];
      if (!sudahDiproses[idNode] && jarak[idNode] < jarakTerkecil) {
        jarakTerkecil = jarak[idNode];
        nodeTerkecil = idNode;
      }
    }

    if (nodeTerkecil === null) {
      break;
    }

    if (nodeTerkecil === tujuan) {
      break;
    }

    sudahDiproses[nodeTerkecil] = true;

    const daftarTetangga = graph[nodeTerkecil];
    for (let i = 0; i < daftarTetangga.length; i++) {
      const tetangga = daftarTetangga[i];

      if (edgeDiblokir) {
        const samaMaju =
          nodeTerkecil === edgeDiblokir.dari && tetangga.ke === edgeDiblokir.ke;
        const samaMundur =
          nodeTerkecil === edgeDiblokir.ke && tetangga.ke === edgeDiblokir.dari;
        if (samaMaju || samaMundur) {
          continue;
        }
      }

      if (!sudahDiproses[tetangga.ke]) {
        const jarakBaru = jarak[nodeTerkecil] + tetangga.jarak;

        if (jarakBaru < jarak[tetangga.ke]) {
          jarak[tetangga.ke] = jarakBaru;
          sebelumnya[tetangga.ke] = nodeTerkecil;
        }
      }
    }
  }

  if (jarak[tujuan] === Infinity) {
    return { jarak: Infinity, jalur: [] };
  }

  const jalurTerbalik = [];
  let nodeSekarang = tujuan;

  while (nodeSekarang !== null) {
    jalurTerbalik.push(nodeSekarang);
    nodeSekarang = sebelumnya[nodeSekarang];
  }

  const jalur = [];
  for (let i = jalurTerbalik.length - 1; i >= 0; i--) {
    jalur.push(jalurTerbalik[i]);
  }

  return {
    jarak: jarak[tujuan],
    jalur: jalur
  };
}

function buatPohon(graph, idAwal) {
  if (!graph[idAwal]) {
    return null;
  }

  const simpul = {};
  const antrian = [];
  const sudahDikunjungi = {};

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

    posisiSekarang = tujuanBerikutnya;
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

function ruteGreedy(graph, titikAwal, daftarTujuan) {
  const sisaTujuan = [];
  for (let i = 0; i < daftarTujuan.length; i++) {
    sisaTujuan.push(daftarTujuan[i]);
  }

  const urutan = [titikAwal];
  const ruas = [];
  let total = 0;
  let posisiSekarang = titikAwal;

  while (sisaTujuan.length > 0) {
    let indeksTerdekat = -1;
    let hasilTerdekat = null;

    for (let i = 0; i < sisaTujuan.length; i++) {
      const kandidat = sisaTujuan[i];
      const hasil = dijkstra(graph, posisiSekarang, kandidat);

      if (hasilTerdekat === null || hasil.jarak < hasilTerdekat.jarak) {
        hasilTerdekat = hasil;
        indeksTerdekat = i;
      }
    }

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

    sisaTujuan.splice(indeksTerdekat, 1);
  }

  return {
    urutan: urutan,
    ruas: ruas,
    total: total
  };
}

function ruteTercepatOptimal(graph, titikAwal, daftarTujuan) {
  if (daftarTujuan.length > 7) {
    return ruteGreedy(graph, titikAwal, daftarTujuan);
  }

  const semuaTitik = [titikAwal];
  for (let i = 0; i < daftarTujuan.length; i++) {
    semuaTitik.push(daftarTujuan[i]);
  }

  const kamusDijkstra = {};
  for (let i = 0; i < semuaTitik.length; i++) {
    const dari = semuaTitik[i];
    kamusDijkstra[dari] = {};
    for (let j = 0; j < semuaTitik.length; j++) {
      const ke = semuaTitik[j];
      if (dari !== ke) {
        kamusDijkstra[dari][ke] = dijkstra(graph, dari, ke);
      }
    }
  }

  let totalTerbaik = Infinity;
  let urutanTerbaik = null;
  const sudahDipilih = {};

  function cariPermutasi(posisiSekarang, urutanSementara, jarakSementara) {
    if (jarakSementara >= totalTerbaik) {
      return;
    }

    if (urutanSementara.length === semuaTitik.length) {
      totalTerbaik = jarakSementara;
      urutanTerbaik = [];
      for (let i = 0; i < urutanSementara.length; i++) {
        urutanTerbaik.push(urutanSementara[i]);
      }
      return;
    }

    for (let i = 0; i < daftarTujuan.length; i++) {
      const kandidat = daftarTujuan[i];
      if (!sudahDipilih[kandidat]) {
        sudahDipilih[kandidat] = true;
        urutanSementara.push(kandidat);

        const jarakLangkah = kamusDijkstra[posisiSekarang][kandidat].jarak;
        cariPermutasi(kandidat, urutanSementara, jarakSementara + jarakLangkah);

        urutanSementara.pop();
        sudahDipilih[kandidat] = false;
      }
    }
  }

  cariPermutasi(titikAwal, [titikAwal], 0);

  if (urutanTerbaik === null) {
    return { urutan: [titikAwal], ruas: [], total: 0 };
  }

  const ruas = [];
  for (let i = 0; i < urutanTerbaik.length - 1; i++) {
    const dari = urutanTerbaik[i];
    const ke = urutanTerbaik[i + 1];
    const hasil = kamusDijkstra[dari][ke];
    ruas.push({
      dari: dari,
      ke: ke,
      jarak: hasil.jarak,
      jalur: hasil.jalur
    });
  }

  return {
    urutan: urutanTerbaik,
    ruas: ruas,
    total: totalTerbaik
  };
}

function cariAlternatifRute(graph, asal, tujuan, batasJumlah) {
  const maksimal = batasJumlah || 3;
  const ruteUtama = dijkstra(graph, asal, tujuan);

  if (ruteUtama.jarak === Infinity) {
    return [];
  }

  const daftarAlternatif = [ruteUtama];

  function jalurSudahAda(jalurBaru) {
    for (let i = 0; i < daftarAlternatif.length; i++) {
      const jalurLama = daftarAlternatif[i].jalur;
      if (jalurLama.length === jalurBaru.length) {
        let samaSemua = true;
        for (let j = 0; j < jalurLama.length; j++) {
          if (jalurLama[j] !== jalurBaru[j]) {
            samaSemua = false;
            break;
          }
        }
        if (samaSemua) {
          return true;
        }
      }
    }
    return false;
  }

  for (let i = 0; i < ruteUtama.jalur.length - 1; i++) {
    const edgeBlokir = {
      dari: ruteUtama.jalur[i],
      ke: ruteUtama.jalur[i + 1]
    };

    const kandidat = dijkstra(graph, asal, tujuan, edgeBlokir);
    if (kandidat.jarak !== Infinity && !jalurSudahAda(kandidat.jalur)) {
      daftarAlternatif.push(kandidat);
    }
  }

  for (let i = 0; i < daftarAlternatif.length - 1; i++) {
    for (let j = i + 1; j < daftarAlternatif.length; j++) {
      if (daftarAlternatif[j].jarak < daftarAlternatif[i].jarak) {
        const sementara = daftarAlternatif[i];
        daftarAlternatif[i] = daftarAlternatif[j];
        daftarAlternatif[j] = sementara;
      }
    }
  }

  const hasilAkhir = [];
  for (let i = 0; i < daftarAlternatif.length && i < maksimal; i++) {
    hasilAkhir.push(daftarAlternatif[i]);
  }
  return hasilAkhir;
}
