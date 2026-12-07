/* hal-desk.js — Modul A: Desk KAK (checklist + lampu kesiapan langsung) dan Modul C: Pendampingan Romantik (penyaring, peta jalan mundur, checklist). */
'use strict';

function lampuKlien(c) {
  var items = K().kakItems || [], ok = 0, wajibOk = true;
  items.forEach(function (it) { if (c && c[it.kode]) ok++; else if (it.wajib) wajibOk = false; });
  var pct = items.length ? Math.round(ok / items.length * 100) : 0;
  return { lampu: wajibOk && pct >= 80 ? 'HIJAU' : (!wajibOk && pct < 50 ? 'MERAH' : 'KUNING'), skor: pct, ok: ok, total: items.length };
}
function templateCetak() {
  var s = (Sesi.boot && Sesi.boot.app.setelan) || {}, t = {};
  Object.keys(CC.SETTING_DEFAULT).forEach(function (k) { t[k] = s[k] !== undefined && s[k] !== '' ? s[k] : CC.SETTING_DEFAULT[k]; });
  return t;
}
function butuhOpd(lanjut) {
  if (Sesi.me.peran === 'OPD' || Sesi.opd !== 'SEMUA') return lanjut(Sesi.me.peran === 'OPD' ? Sesi.me.kode_opd : Sesi.opd);
  UI.toast('info', 'Pilih OPD dulu', 'Formulir dibuat untuk satu OPD.');
  Shell.pilihOpd();
}

/* =============== MODUL A: DESK KAK */
Router.daftar('kak', {
  judul: 'Desk KAK', sub: function () { return 'Kerangka Acuan Kerja sub kegiatan OPD' + Tip('Setiap sub kegiatan punya dua bagian: **dokumen KAK** (isian bertab sesuai format Perbup 12/2024, bisa dicetak lengkap dengan sampul) dan **evaluasi desk** (checklist lampu kesiapan).'); }, cari: 'Cari sub kegiatan atau OPD…', kerangka: 'daftar',
  muat: function () { return [['kak.list', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, f = st.f || 'SEMUA', q = String(st.cari || '').toLowerCase(), r = d.ringkas, tulis = Sesi.bisaTulis();
    st.draf = st.draf || {};
    var rows = d.rows.filter(function (x) { return (f === 'SEMUA' || x.lampu === f) && (!q || (x.nama_sub + ' ' + x.opd + ' ' + x.kode_sub).toLowerCase().indexOf(q) >= 0); });
    var stat = '<div class="grid g4 hp2">' + [['folder', 'lavender', 'Total Sub Kegiatan', r.total], ['checkCircle', 'mint', 'Siap', r.HIJAU], ['alert', 'peach', 'Perlu Perhatian', r.KUNING], ['alertCircle', 'rose', 'Belum Siap', r.MERAH]]
      .map(function (x) { return '<div class="kartu stat datar"><div class="chip-ikon ' + x[1] + '">' + I(x[0]) + '</div><div><div class="label">' + x[2] + '</div><div class="nilai">' + x[3] + '</div></div></div>'; }).join('') + '</div>';
    var chip = function (k, l) { return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f="' + k + '">' + l + (k === 'SEMUA' ? ' (' + r.total + ')' : '') + '</button>'; };
    var alat = '<div class="baris" style="margin:20px 0 16px"><div class="chips">' + chip('SEMUA', 'Semua') + chip('HIJAU', 'Siap') + chip('KUNING', 'Perlu Perhatian') + chip('MERAH', 'Belum Siap') + '</div><span class="spasi"></span>' +
      '<span class="redup">Menampilkan ' + rows.length + ' dari ' + r.total + ' sub kegiatan</span>' + (tulis ? '<button class="btn utama" data-aksi="baru">' + I('filePlus') + 'Buat Formulir KAK</button>' : '') + '</div>';
    var ikonSub = ['chart', 'database', 'clipboard', 'layers', 'target', 'users'];
    var daftar = rows.length ? rows.map(function (x, i) {
      var buka = st.buka === x.id, dr = st.draf[x.id] || {}, ceklis = dr.checklist || x.checklist, hasil = lampuKlien(ceklis), out = dr.output || x.output_kebijakan;
      var boleh = tulis && !(Sesi.me.peran === 'OPD' && x.status === 'SUBMIT');
      var kepala = '<div class="kepala-ak" data-buka="' + x.id + '"><div class="chip-ikon ' + PASTEL[i % 4] + '">' + I(ikonSub[i % ikonSub.length]) + '</div><div class="ak-judul"><h4>' + e(x.nama_sub) + '</h4><div class="sub">' + e(x.opd) + (x.kegiatan ? ' · ' + e(x.kegiatan) : x.kode_sub ? ' · ' + e(x.kode_sub) : '') + '</div></div>' +
        '<span class="pill k lengkap" data-tip="Kelengkapan isian wajib dokumen KAK"><i style="--p:' + (x.kelengkapan || 0) + '"></i>' + (x.kelengkapan || 0) + '%</span>' +
        '<span data-lampu-pill="' + x.id + '">' + Label.lampu(hasil.lampu) + '</span>' + (x.status === 'SUBMIT' ? '<span class="pill p-navy k">Submit</span>' : '<span class="pill k">Draf</span>') + '<span class="chev">' + I('chevD') + '</span></div>';
      if (!buka) return '<div class="kartu akordeon">' + kepala + '</div>';
      var aspek = Object.keys(K().kakAspek).map(function (a, j) {
        return '<div class="aspek"><h5 style="color:' + ['#7C6FD0', '#16A34A', '#D97706'][j] + '"><span style="color:var(--ink)">' + (j + 1) + '. ' + e(K().kakAspek[a]) + '</span></h5>' + K().kakItems.filter(function (it) { return it.aspek === a; }).map(function (it) {
          return '<label class="cek"><input type="checkbox" data-cek="' + it.kode + '" data-id="' + x.id + '"' + (ceklis[it.kode] ? ' checked' : '') + (boleh ? '' : ' disabled') + '><span>' + e(it.teks) + (it.wajib ? '<span class="wajib-tag">(wajib)</span>' : '') + '</span></label>';
        }).join('') + '</div>';
      }).join('');
      return '<div class="kartu akordeon buka">' + kepala + '<div class="badan"><div class="grid g3">' + aspek + '</div>' +
        '<div class="baris kecil" data-skor="' + x.id + '"><b>' + hasil.ok + ' dari ' + hasil.total + ' butir terpenuhi (' + hasil.skor + '%)</b><span class="redup">· Hijau: semua wajib & ≥80% · Merah: ada wajib kosong & &lt;50%</span></div>' +
        '<div class="panel-abu"><div style="flex:1;min-width:220px"><b style="font:700 15px var(--f-judul)">Jenis Output Kebijakan</b><div style="margin-top:6px"><span class="info-chip">' + I('info', 'kecil') + 'Indikasi awal - keputusan final di Bagian Hukum</span></div></div>' +
        '<select class="select" style="width:min(320px,100%);height:46px" data-output="' + x.id + '"' + (boleh ? '' : ' disabled') + '>' + K().output.map(function (o) { return '<option' + (o === out ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Catatan desk</label><textarea class="textarea" rows="2" data-catatan="' + x.id + '"' + (boleh ? '' : ' disabled') + ' placeholder="Catatan pendamping atau OPD (opsional)">' + e(dr.catatan !== undefined ? dr.catatan : x.catatan) + '</textarea></div>' +
        '<div class="aksi-bawah">' + (x.diperbarui ? '<span class="redup kecil" style="margin-right:auto">Diperbarui ' + e(waktuLalu(x.diperbarui)) + (x.oleh ? ' oleh ' + e(x.oleh) : '') + '</span>' : '') +
        (boleh ? '<button class="btn hantu k" data-hapus="' + x.id + '" style="color:#991B1B">' + I('trash') + 'Hapus</button><button class="btn hantu" data-simpan="' + x.id + '" data-status="DRAFT">Simpan Draft</button>' : '') +
        '<button class="btn" data-pdf="' + x.id + '">' + I('printer') + 'Cetak evaluasi</button><a class="btn" href="#/kakdok?id=' + x.id + '">' + I('fileText') + (boleh ? 'Isi dokumen KAK' : 'Lihat dokumen KAK') + '</a>' + (boleh ? '<button class="btn utama" data-simpan="' + x.id + '" data-status="SUBMIT">' + I('send') + 'Submit</button>' : '') + '</div></div></div>';
    }).join('') : '<div class="kartu">' + UI.kosong('kak', r.total ? 'Tidak ada yang cocok' : 'Belum ada formulir KAK', r.total ? 'Ubah filter atau kata pencarian.' : 'Buat formulir KAK untuk setiap sub kegiatan yang memanfaatkan atau menghasilkan data.', tulis && !r.total ? '<button class="btn utama" data-aksi="baru">' + I('filePlus') + 'Buat Formulir KAK</button>' : '') + '</div>';

    var cari = function (id) { return d.rows.filter(function (x) { return x.id === id; })[0]; };
    var ambilDraf = function (id) { var x = cari(id); st.draf[id] = st.draf[id] || { checklist: Object.assign({}, x.checklist) }; return st.draf[id]; };
    ctx.on('click', '[data-f]', function (ev, b) { st.f = b.dataset.f; Router.segarkanDiam(); });
    ctx.on('click', '[data-buka]', function (ev, b) { st.buka = st.buka === b.dataset.buka ? null : b.dataset.buka; Router.segarkanDiam(); });
    ctx.on('change', '[data-cek]', function (ev, x) {
      var dr = ambilDraf(x.dataset.id); dr.checklist[x.dataset.cek] = x.checked;
      var hs = lampuKlien(dr.checklist);
      $('[data-lampu-pill="' + x.dataset.id + '"]', ctx.el).innerHTML = Label.lampu(hs.lampu);
      $('[data-skor="' + x.dataset.id + '"] b', ctx.el).textContent = hs.ok + ' dari ' + hs.total + ' butir terpenuhi (' + hs.skor + '%)';
    });
    ctx.on('change', '[data-output]', function (ev, x) { ambilDraf(x.dataset.output).output = x.value; });
    ctx.on('input', '[data-catatan]', function (ev, x) { ambilDraf(x.dataset.catatan).catatan = x.value; });
    ctx.on('click', '[data-simpan]', function (ev, b) {
      var x = cari(b.dataset.simpan), dr = st.draf[x.id] || {}, status = b.dataset.status;
      var kirim = function () {
        simpan('kak.simpan', { id: x.id, opd: x.kode_opd, kode_sub: x.kode_sub, nama_sub: x.nama_sub, checklist: dr.checklist || x.checklist, output_kebijakan: dr.output || x.output_kebijakan,
          catatan: dr.catatan !== undefined ? dr.catatan : x.catatan, status: status },
        { popup: status === 'SUBMIT', sukses: status === 'SUBMIT' ? 'KAK berhasil disubmit' : 'Draf KAK tersimpan', teks: function (r2) { return 'Lampu kesiapan: ' + r2.lampu.lampu.toLowerCase() + ' (' + r2.lampu.skor + '%).'; } })
          .then(function () { delete st.draf[x.id]; });
      };
      if (status !== 'SUBMIT') return kirim();
      var hs = lampuKlien(dr.checklist || x.checklist);
      UI.konfirmasi({ judul: 'Submit KAK ini?', teks: '"' + x.nama_sub + '" akan disubmit dengan lampu ' + hs.lampu.toLowerCase() + ' (' + hs.skor + '%). PIC pendamping akan menerima pemberitahuan.', ya: 'Submit', jenis: hs.lampu === 'HIJAU' ? 'sukses' : 'peringatan', ikon: 'send' })
        .then(function (y) { if (y) kirim(); });
    });
    ctx.on('click', '[data-hapus]', function (ev, b) {
      var x = cari(b.dataset.hapus);
      UI.konfirmasi({ judul: 'Hapus formulir KAK?', teks: '"' + x.nama_sub + '" akan dihapus dari daftar desk.', ya: 'Hapus', bahaya: true, ikon: 'trash' }).then(function (y) {
        if (y) simpan('kak.hapus', { id: x.id }, { sukses: 'Formulir KAK dihapus' });
      });
    });
    ctx.on('click', '[data-pdf]', function (ev, b) {
      var x = cari(b.dataset.pdf), dr = st.draf[x.id] || {};
      Ekspor.logika().then(function () {
        var r2 = Object.assign({}, x, { checklist: dr.checklist || x.checklist, output_kebijakan: dr.output || x.output_kebijakan, catatan: dr.catatan !== undefined ? dr.catatan : x.catatan });
        Ekspor.pratinjau(CC.htmlKAK(r2, x.opd, templateCetak()), 'Formulir KAK — ' + x.nama_sub);
      });
    });
    ctx.aksi('baru', function () {
      butuhOpd(function (kode) {
        var o = Sesi.opdObj(kode);
        var m = UI.modal({ judul: 'Buat Formulir KAK', ikon: 'filePlus', warna: 'peach', isi: '<form class="form" id="f-kak"><div class="pill p-lavender" style="justify-self:start">' + I('building') + e(o ? o.nama : kode) + '</div>' +
          F.input('kegiatan', 'Nama kegiatan', '', { wajib: true, ph: 'mis. Pengelolaan Administrasi Kewilayahan', tip: 'Sesuai RKA/DPA. Nama ini menjadi judul sampul KAK.' }) +
          F.input('nama_sub', 'Nama sub kegiatan', '', { wajib: true, ph: 'mis. Penyelenggaraan Statistik Sektoral di Lingkup Daerah' }) + F.input('kode_sub', 'Kode sub kegiatan', '', { ph: 'mis. 2.21.02.1.01' }) + '</form>',
          kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-buat>' + I('plus') + 'Buat & isi dokumen</button>' });
        $('[data-buat]', m.el).onclick = function () {
          var fm = $('#f-kak', m.el), v = UI.bacaForm(fm);
          if (!v.kegiatan || !v.nama_sub) return UI.tandaiGalat(fm, !v.kegiatan ? { kegiatan: 'Nama kegiatan wajib diisi.' } : { nama_sub: 'Nama sub kegiatan wajib diisi.' });
          simpan('kak.simpan', { opd: kode, nama_sub: v.nama_sub, kode_sub: v.kode_sub, checklist: {}, status: 'DRAFT', isi: { kegiatan: v.kegiatan, sub_kegiatan: v.nama_sub, kode_sub: v.kode_sub } }, { form: fm, sukses: 'Formulir KAK dibuat', teks: 'Lengkapi dokumen per tab.', render: false })
            .then(function (r2) { m.tutup(); st.buka = r2.row.id; st.f = 'SEMUA'; Router.ke('#/kakdok?id=' + r2.row.id); });
        };
      });
    });
    return stat + alat + '<div style="display:grid;gap:16px">' + daftar + '</div>';
  }
});

/* =============== MODUL C: ROMANTIK */
function tahapRomantik(keg) {
  var c = keg.checklist || {}, hari = isoHari(), adaProses = false;
  return K().romTahap.map(function (t, i) {
    var tgl = keTgl(keg.tanggal_lapangan); tgl.setDate(tgl.getDate() + t.hari);
    var iso = isoHari(tgl), syaratOk = t.syarat.every(function (k) { return c[k] === 'SIAP'; });
    var status = i === 0 ? 'selesai' : (t.syarat.length ? syaratOk : iso < hari) ? 'selesai' : iso < hari ? 'telat' : (!adaProses ? 'proses' : 'mendatang');
    if (status === 'proses') adaProses = true;
    if (status === 'telat') adaProses = true;
    return { nama: t.nama, tgl: iso, status: status };
  });
}
function formKegiatan(keg) {
  keg = keg || {};
  return '<form class="form" id="f-rom">' + F.input('judul', 'Judul kegiatan pengumpulan data', keg.judul || '', { wajib: true, ph: 'mis. Survei Kepuasan Layanan Publik 2027' }) +
    '<div class="grid g2" style="gap:14px">' + F.select('cara', 'Cara pengumpulan', keg.cara || K().cara[0], K().cara) + F.input('tanggal_lapangan', 'Tanggal turun lapangan', keg.tanggal_lapangan || '', { tipe: 'date', wajib: true }) + '</div>' +
    F.area('catatan', 'Catatan (opsional)', keg.catatan || '', { baris: 2 }) + '</form>';
}
Router.daftar('romantik', {
  judul: 'Romantik (Modul C)', sub: 'Rekomendasi Kegiatan Statistik Sektoral ' + 2027, label: 'Pendampingan Romantik', opdWajib: true, tanpaCari: true,
  muat: function () { return [['rom.get', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, tulis = Sesi.bisaTulis(), th = Sesi.boot.app.tahun;
    st.ed = st.ed || {};
    var tanya = '<div class="kartu" style="text-align:center;padding:' + (d.ada ? '20px' : '34px 24px') + '"><span class="pill p-lavender">' + I('help') + 'Pertanyaan Penyaring Romantik ' + th + '</span>' +
      '<h2 style="font-size:' + (d.ada ? '20px' : 'clamp(22px,3vw,32px)') + ';font-weight:800;margin:14px auto 8px;max-width:760px;line-height:1.25">Apakah OPD memiliki kegiatan pengumpulan data sendiri pada ' + th + '?</h2>' +
      (d.ada ? '' : '<p class="redup" style="max-width:640px;margin:0 auto 18px">Pilih <b>Ya</b> jika OPD merencanakan survei, kompilasi produk administrasi, atau pengumpulan data primer mandiri yang memerlukan rekomendasi BPS (Romantik).</p>') +
      '<div class="baris" style="justify-content:center;gap:12px"><button class="btn l ' + (d.ada === 'YA' ? 'utama' : '') + '" data-jawab="YA"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('checkCircle') + 'Ya</button><button class="btn l ' + (d.ada === 'TIDAK' ? 'gelap' : '') + '" data-jawab="TIDAK"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('xCircle') + 'Tidak</button></div>' +
      (d.ada ? '<p class="redup kecil" style="margin:10px 0 0">Dijawab ' + e(d.dijawab_oleh || '') + (d.dijawab ? ' · ' + e(waktuLalu(d.dijawab)) : '') + '</p>' : '') + '</div>';
    var isi = '';
    if (d.ada === 'TIDAK') {
      isi = '<div class="kartu">' + UI.kosong('ok', 'Modul Romantik selesai untuk OPD ini', 'OPD tidak memiliki kegiatan pengumpulan data sendiri pada ' + th + '. Status ini dicatat di Berita Acara Desk.', '<a class="btn" href="#/ba">' + I('fileText') + 'Lihat Berita Acara</a>') + '</div>';
    } else if (d.ada === 'YA') {
      isi = (d.kegiatan.length ? d.kegiatan.map(function (keg) {
        var tahap = tahapRomantik(keg), ed = st.ed[keg.id] || keg.checklist, siap = K().romItems.filter(function (it) { return ed[it.kode] === 'SIAP'; }).length, nItem = K().romItems.length;
        var submit = tahap[2], hSubmit = hariMenuju(submit.tgl), hLap = hariMenuju(keg.tanggal_lapangan);
        var hitung = hSubmit >= 0 ? '<span class="pill p-hijau">' + I('clock') + 'H-' + hSubmit + ' menuju batas pengajuan</span>' : hLap >= 0 ? '<span class="pill p-kuning">' + I('clock') + 'H-' + hLap + ' menuju turun lapangan</span>' : '<span class="pill">' + I('check') + 'Lapangan dimulai</span>';
        var lini = '<div class="linimasa">' + tahap.map(function (t, i) {
          var lbl = { selesai: ['p-hijau', 'Selesai'], proses: ['p-kuning', 'Proses'], telat: ['p-merah', 'Terlambat'], mendatang: ['', 'Mendatang'] }[t.status];
          return '<div class="tahap ' + t.status + '"><div class="node">' + (t.status === 'selesai' ? I('check') : i + 1) + '</div><b>' + e(t.nama) + '</b><small>' + e(tglPendek(t.tgl)) + '</small><span class="pill k ' + lbl[0] + '">' + lbl[1] + '</span></div>';
        }).join('') + '</div>';
        var ikonR = ['fileText', 'clipCheck', 'chart', 'calendar', 'database', 'badge'];
        var cek = K().romItems.map(function (it, i) {
          var v = ed[it.kode] || 'BELUM';
          return '<div class="baris" style="flex-wrap:nowrap;padding:14px 0;border-top:1px solid var(--garis);align-items:flex-start"><div class="chip-ikon ' + PASTEL[i % 4] + '">' + I(ikonR[i]) + '</div><div style="flex:1;min-width:0"><b style="font:600 15px var(--f-judul)">' + e(it.teks) + '</b><div class="redup kecil">' + e(it.ket) + '</div></div>' +
            '<div class="segmen" style="flex:none">' + [['BELUM', 'Belum'], ['PROSES', 'Proses'], ['SIAP', 'Siap']].map(function (s) {
              var warna = v === s[0] ? (s[0] === 'SIAP' ? 'background:#DCFCE7;color:#16A34A' : s[0] === 'PROSES' ? 'background:#FEF9C3;color:#A16207' : 'background:#FEE2E2;color:#991B1B') : '';
              return '<button data-rom="' + keg.id + '" data-item="' + it.kode + '" data-v="' + s[0] + '" style="height:32px;padding:0 10px;font-size:12.5px;' + warna + '"' + (tulis ? '' : ' disabled') + '>' + s[1] + '</button>';
            }).join('') + '</div></div>';
        }).join('');
        return '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('target') + '</div><div style="flex:1;min-width:200px"><h3>' + e(keg.judul) + '</h3><div class="sub">' + e(keg.cara) + ' · turun lapangan ' + e(tglPanjang(keg.tanggal_lapangan)) + '</div></div><div class="kanan">' + hitung +
          (tulis ? '<button class="btn hantu ikon k" data-menu-keg="' + keg.id + '" aria-label="Menu kegiatan">' + I('more') + '</button>' : '') + '</div></div>' +
          '<h4 style="font-size:15px;margin:6px 0 4px">Timeline Hitung Mundur Pelaksanaan Lapangan</h4><div class="redup kecil" style="margin-bottom:10px">Estimasi jadwal pengajuan Romantik hingga turun lapangan (target: ' + e(tglPanjang(keg.tanggal_lapangan)) + ')</div>' + lini +
          '<div class="baris" style="margin:22px 0 4px"><div style="flex:1;min-width:220px"><h4 style="font-size:15px">Checklist Kesiapan Pengajuan Romantik</h4><div class="redup kecil">Lengkapi dokumen prasyarat sebelum mengajukan rekomendasi ke BPS Kabupaten Kediri.</div></div>' +
          '<div style="width:170px"><div class="kecil tebal" style="text-align:right">' + siap + ' dari ' + nItem + ' Siap</div><div class="bilah lime"><i style="width:' + persen(siap, nItem) + '%"></i></div></div>' + (tulis ? '<button class="btn utama k" data-simpan-rom="' + keg.id + '"' + (st.ed[keg.id] ? '' : ' disabled') + '>' + I('save') + 'Simpan Progres</button>' : '') + '</div>' + cek + '</div>';
      }).join('') : '<div class="kartu">' + UI.kosong('data', 'Belum ada kegiatan dicatat', 'Tambahkan judul kegiatan pengumpulan data agar peta jalan mundur dan checklist kesiapan muncul.', tulis ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + 'Tambah Judul Kegiatan</button>' : '') + '</div>') +
        (d.kegiatan.length && tulis ? '<button class="btn utama" data-aksi="tambah" style="justify-self:start">' + I('plus') + 'Tambah Judul Kegiatan</button>' : '') +
        '<a class="kartu klik baris" href="https://romantik.web.bps.go.id" target="_blank" rel="noopener" style="text-decoration:none"><div class="chip-ikon mint">' + I('external') + '</div><div style="flex:1"><b>Ajukan rekomendasi di aplikasi Romantik BPS</b><div class="redup kecil">Setelah checklist siap, unggah dokumen dan isi metadata di romantik.web.bps.go.id</div></div>' + I('arrowUR') + '</a>';
    }
    var cariKeg = function (id) { return d.kegiatan.filter(function (k) { return k.id === id; })[0]; };
    ctx.on('click', '[data-jawab]', function (ev, b) {
      var v = b.dataset.jawab; if (v === d.ada) return;
      var lanjut = function () { simpan('rom.jawab', { opd: d.opd, ada: v }, { popup: v === 'TIDAK', sukses: v === 'YA' ? 'Jawaban disimpan' : 'Modul Romantik selesai', teks: v === 'YA' ? 'Tambahkan judul kegiatan pengumpulan data.' : 'OPD tidak memiliki pengumpulan data sendiri.' }); };
      if (d.ada === 'YA' && v === 'TIDAK' && d.kegiatan.length) UI.konfirmasi({ judul: 'Ubah jawaban menjadi Tidak?', teks: 'Ada ' + d.kegiatan.length + ' kegiatan tercatat. Data kegiatan tetap tersimpan, tetapi tidak ditampilkan.', ya: 'Ubah' }).then(function (y) { if (y) lanjut(); });
      else lanjut();
    });
    ctx.on('click', '[data-rom]', function (ev, b) {
      var keg = cariKeg(b.dataset.rom); st.ed[keg.id] = st.ed[keg.id] || Object.assign({}, keg.checklist);
      st.ed[keg.id][b.dataset.item] = b.dataset.v; Router.segarkanDiam();
    });
    ctx.on('click', '[data-simpan-rom]', function (ev, b) {
      var keg = cariKeg(b.dataset.simpanRom);
      simpan('rom.simpan', Object.assign({}, keg, { opd: d.opd, checklist: st.ed[keg.id] || keg.checklist }), { sukses: 'Progres Romantik tersimpan' }).then(function () { delete st.ed[keg.id]; });
    });
    var bukaForm = function (keg) {
      var m = UI.modal({ judul: keg ? 'Ubah Kegiatan' : 'Tambah Judul Kegiatan', ikon: 'target', isi: formKegiatan(keg), kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
      $('[data-ok]', m.el).onclick = function () {
        var fm = $('#f-rom', m.el), v = UI.bacaForm(fm);
        simpan('rom.simpan', Object.assign({}, keg || {}, v, { opd: d.opd, checklist: keg ? (st.ed[keg.id] || keg.checklist) : {} }), { form: fm, sukses: keg ? 'Kegiatan diperbarui' : 'Kegiatan ditambahkan', teks: 'Peta jalan mundur dihitung dari tanggal lapangan.' })
          .then(function () { m.tutup(); });
      };
    };
    ctx.aksi('tambah', function () { bukaForm(null); });
    ctx.on('click', '[data-menu-keg]', function (ev, b) {
      var keg = cariKeg(b.dataset.menuKeg);
      UI.menu(b, [{ label: 'Ubah judul / tanggal', ikon: 'pencil', aksi: function () { bukaForm(keg); } },
        { label: 'Hapus kegiatan', ikon: 'trash', bahaya: true, aksi: function () { UI.konfirmasi({ judul: 'Hapus kegiatan?', teks: '"' + keg.judul + '" akan dihapus.', ya: 'Hapus', bahaya: true }).then(function (y) { if (y) simpan('rom.hapus', { id: keg.id }, { sukses: 'Kegiatan dihapus' }); }); } }]);
    });
    return '<div style="display:grid;gap:20px">' + tanya + isi + '</div>';
  }
});

/* =============== DOKUMEN KAK: isian bertab sesuai Format KAK Kegiatan Statistik Sektoral + keluaran sampul & isi */
var KakDok = {
  isian: function () {                                         // kunci → definisi isian (dari boot)
    if (KakDok._m) return KakDok._m;
    var m = {}; (K().kakFormat || []).forEach(function (t) { t.bagian.forEach(function (b) { b.isian.forEach(function (f) { m[f[0]] = { k: f[0], label: f[1], jenis: f[2], wajib: !!f[3], petunjuk: f[4], tab: t.id }; }); }); });
    return (KakDok._m = m);
  },
  terisi: function (v) { return Array.isArray(v) ? v.some(function (r) { return r && r[1] && r[1].length; }) : String(v == null ? '' : v).trim() !== ''; },
  awal: function (d) {                                         // isian bawaan untuk dokumen baru
    var b = K().kakBawaan || {}, isi = Object.assign({}, d.isi || {}), ID = ['kegiatan', 'sub_kegiatan', 'kode_sub', 'program', 'unit_kerja'];
    var kosong = !Object.keys(isi).some(function (k) { return ID.indexOf(k) < 0 && KakDok.terisi(isi[k]); });
    var isiBila = function (k, v) { if (!KakDok.terisi(isi[k]) && v) isi[k] = v; };
    if (kosong) Object.keys(b).forEach(function (k) { if (!KakDok.terisi(isi[k])) isi[k] = JSON.parse(JSON.stringify(b[k])); });
    isiBila('sub_kegiatan', d.nama_sub); isiBila('kode_sub', d.kode_sub); isiBila('tahun_anggaran', String(Sesi.boot.app.tahun || ''));
    isiBila('tahun_susun', String(new Date().getFullYear())); isiBila('kepala_jabatan', 'Kepala ' + (d.opd_nama || d.opd || '')); isiBila('tempat', 'Kediri');
    if (kosong) isiBila('tanggal', isoHari());
    return isi;
  },
  medan: function (f, v, boleh) {
    var mati = boleh ? '' : ' disabled', id = 'kk-' + f.k;
    if (f.jenis === 'area') return '<textarea class="textarea tumbuh" id="' + id + '" data-k="' + f.k + '" rows="' + (String(v || '').split('\n').length > 3 ? 6 : 3) + '"' + mati + '>' + e(v || '') + '</textarea>';
    if (f.jenis === 'tanggal') return '<input class="input" type="date" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + '>';
    if (f.jenis === 'angka') return '<input class="input" inputmode="numeric" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + (f.k === 'pagu' ? ' data-rupiah' : '') + '>' + (f.k === 'pagu' ? '<div class="kecil redup" data-rupiah-teks>' + (v ? 'Rp ' + angka(v) : '') + '</div>' : '');
    if (f.jenis.indexOf('pilih:') === 0) return '<div class="pilih-chip" data-pilih-k>' + f.jenis.slice(6).split('|').map(function (o) { return '<button type="button" class="' + (o === v ? 'aktif' : '') + '" data-v="' + e(o) + '"' + mati + '>' + e(o) + '</button>'; }).join('') + '<input type="hidden" data-k="' + f.k + '" value="' + e(v || '') + '"></div>';
    if (f.jenis === 'jadwal') {
      var rows = Array.isArray(v) && v.length ? v : [['', []]];
      return '<div class="jadwal-kak" data-jadwal="' + f.k + '"><div class="jdw-g"><div class="jdw-h"><span>Tahapan</span>' + BLN.map(function (b) { return '<span>' + b + '</span>'; }).join('') + '<span></span></div>' +
        rows.map(function (r) { return KakDok.barisJadwal(r, boleh); }).join('') + '</div>' + (boleh ? '<button type="button" class="btn hantu k" data-jdw-tambah>' + I('plus') + 'Tambah tahapan</button>' : '') + '</div>';
    }
    return '<input class="input" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + '>';
  },
  barisJadwal: function (r, boleh) {
    var mati = boleh ? '' : ' disabled';
    return '<div class="jdw-r"><input class="input" data-jdw-nama value="' + e(r[0] || '') + '" placeholder="Nama tahapan"' + mati + '>' +
      BLN.map(function (b, i) { var on = (r[1] || []).indexOf(i + 1) >= 0; return '<button type="button" class="jdw-c' + (on ? ' on' : '') + '" data-bln="' + (i + 1) + '" aria-pressed="' + on + '" aria-label="' + BULAN[i] + '"' + mati + '></button>'; }).join('') +
      (boleh ? '<button type="button" class="btn hantu ikon k" data-jdw-hapus aria-label="Hapus tahapan">' + I('x') + '</button>' : '<span></span>') + '</div>';
  },
  kumpul: function (el) {                                      // baca seluruh isian dari DOM
    var isi = {};
    $$('[data-k]', el).forEach(function (x) { isi[x.dataset.k] = x.value; });
    $$('[data-jadwal]', el).forEach(function (j) {
      isi[j.dataset.jadwal] = $$('.jdw-r', j).map(function (r) { return [$('[data-jdw-nama]', r).value.trim(), $$('.jdw-c.on', r).map(function (c) { return Number(c.dataset.bln); })]; }).filter(function (r) { return r[0]; });
    });
    return isi;
  },
  cetak: function (d, isi, word) {
    Ekspor.logika().then(function () {
      var html = CC.htmlKAKDok(d, isi, d.opd_nama || d.opd, templateCetak(), { lambang: new URL('img/lambang-kediri.png', location.href).href, tandaDraf: !word });
      var nama = 'KAK ' + (isi.kegiatan || d.nama_sub || '').replace(/[^\w\s-]/g, '').trim().slice(0, 80);
      if (!word) return Ekspor.pratinjau(html, nama);
      var blob = new Blob(['﻿', html.replace('<html>', '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">')], { type: 'application/msword' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama + '.doc'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      UI.toast('sukses', 'Dokumen Word diunduh', nama + '.doc');
    });
  }
};

Router.daftar('kakdok', {
  induk: 'kak', kerangka: 'daftar',
  judul: 'Dokumen KAK', sub: function () { return 'Format KAK Kegiatan Statistik Sektoral OPD' + Tip('Disusun mengikuti Perbup Kediri Nomor 12 Tahun 2024 dan Pedoman Penyusunan KAK Statistik Sektoral. Arahkan kursor ke ikon i di setiap isian untuk melihat petunjuk pengisian.'); },
  muat: function (q) { return q.id ? [['kak.get', { id: q.id }]] : []; },
  render: function (ctx, h) {
    if (!h[0]) { Router.ke('#/kak'); return ''; }
    var d = h[0], st = ctx.st, fmt = K().kakFormat || [], m = KakDok.isian();
    if (st.id !== d.id || st.ver !== d.diperbarui) { st.id = d.id; st.ver = d.diperbarui; st.isi = KakDok.awal(d); st.ubah = false; st.tab = st.tab || fmt[0].id; }
    var isi = st.isi, boleh = Sesi.bisaTulis() && !(Sesi.me.peran === 'OPD' && d.status === 'SUBMIT');
    var hitungTab = function (t) { var w = [], ok = 0; t.bagian.forEach(function (b) { b.isian.forEach(function (f) { if (f[3]) { w.push(f[0]); if (KakDok.terisi(isi[f[0]])) ok++; } }); }); return { ok: ok, n: w.length }; };
    var lengkap = function () { var w = Object.keys(m).filter(function (k) { return m[k].wajib; }); return Math.round(w.filter(function (k) { return KakDok.terisi(isi[k]); }).length / w.length * 100); };
    var pct = lengkap();
    var kepala = '<div class="kartu kak-kepala"><div class="cincin" style="--p:' + pct + '" data-cincin><b>' + pct + '%</b></div><div class="kak-judul"><div class="kecil redup">' + e(d.opd_nama || d.opd) + (d.kode_sub ? ' · ' + e(d.kode_sub) : '') + '</div>' +
      '<h2 data-judul-kak>' + e(isi.kegiatan || d.nama_sub) + '</h2><div class="baris kecil">' + (d.status === 'SUBMIT' ? '<span class="pill p-navy k">Submit</span>' : '<span class="pill k">Draf</span>') + '<span data-tip="Lampu evaluasi desk (checklist kesiapan) di halaman Desk KAK">' + Label.lampu(d.lampu) + '</span>' +
      '<span class="redup" data-status-simpan>' + (d.diperbarui ? 'Tersimpan ' + e(waktuLalu(d.diperbarui)) : 'Belum disimpan') + '</span></div></div>' +
      '<div class="kak-aksi"><a class="btn hantu" href="#/kak">' + I('chevL') + 'Daftar KAK</a><button class="btn" data-aksi="word">' + I('download') + 'Word</button><button class="btn" data-aksi="cetak">' + I('printer') + 'Pratinjau & PDF</button>' +
      (boleh ? '<button class="btn utama" data-aksi="simpan">' + I('save') + 'Simpan</button>' : '') + '</div></div>';
    var tabs = '<div class="kak-tab" role="tablist">' + fmt.map(function (t, i) {
      var c = hitungTab(t);
      return '<button role="tab" data-tab="' + t.id + '" class="' + (st.tab === t.id ? 'aktif' : '') + '" aria-selected="' + (st.tab === t.id) + '"><span class="no">' + (c.ok === c.n && c.n ? I('check', 'kecil') : i + 1) + '</span><span class="tl">' + e(t.label) + '<small data-hit="' + t.id + '">' + c.ok + '/' + c.n + ' wajib</small></span></button>';
    }).join('') + '</div>';
    var panel = fmt.map(function (t, i) {
      return '<section class="kak-panel" data-panel="' + t.id + '"' + (st.tab === t.id ? '' : ' hidden') + '>' + t.bagian.map(function (b) {
        return '<div class="kartu kak-bab"><h3 class="bab">' + e(b.bab) + '</h3>' +
          '<div class="kak-grid">' + (b.bab === 'IDENTITAS KEGIATAN' ? '<div class="field"><label>Perangkat Daerah</label><input class="input" value="' + e(d.opd_nama || d.opd) + '" disabled></div>' : '') + b.isian.map(function (f) {
            var df = m[f[0]], lebar = df.jenis === 'area' || df.jenis === 'jadwal' || df.jenis.indexOf('pilih:') === 0 || f[0] === 'kegiatan' || f[0] === 'program' || f[0] === 'sub_kegiatan';
            return '<div class="field' + (lebar ? ' penuh' : '') + '" data-field="' + f[0] + '"><label for="kk-' + f[0] + '">' + e(f[1]) + (f[3] ? ' <span class="wajib-b">*</span>' : '') + Tip(f[4], 'Petunjuk ' + f[1]) + '</label>' + KakDok.medan(df, isi[f[0]], boleh) + '</div>';
          }).join('') + '</div></div>';
      }).join('') + '<div class="kak-nav">' + (i ? '<button class="btn" data-ke-tab="' + fmt[i - 1].id + '">' + I('chevL') + e(fmt[i - 1].label) + '</button>' : '<span></span>') +
        (i < fmt.length - 1 ? '<button class="btn utama" data-ke-tab="' + fmt[i + 1].id + '">' + e(fmt[i + 1].label) + I('chevR') + '</button>' : '<button class="btn utama" data-aksi="cetak">' + I('printer') + 'Lihat hasil KAK</button>') + '</div></section>';
    }).join('');
    var segar = function () {                                   // perbarui indikator tanpa merender ulang (fokus tetap)
      st.isi = KakDok.kumpul(ctx.el); isi = st.isi; st.ubah = true;
      fmt.forEach(function (t) { var c = hitungTab(t), x = $('[data-hit="' + t.id + '"]', ctx.el); if (x) x.textContent = c.ok + '/' + c.n + ' wajib'; var no = $('[data-tab="' + t.id + '"] .no', ctx.el); if (no) no.innerHTML = c.ok === c.n && c.n ? I('check', 'kecil') : String(fmt.indexOf(t) + 1); });
      var p2 = lengkap(), cc = $('[data-cincin]', ctx.el); cc.style.setProperty('--p', p2); cc.querySelector('b').textContent = p2 + '%';
      $('[data-judul-kak]', ctx.el).textContent = isi.kegiatan || d.nama_sub;
      $('[data-status-simpan]', ctx.el).textContent = 'Ada perubahan belum disimpan';
      $('[data-status-simpan]', ctx.el).className = 'kuning-teks';
    };
    var gantiTab = function (id) {
      st.tab = id; $$('[data-panel]', ctx.el).forEach(function (p) { p.hidden = p.dataset.panel !== id; });
      $$('[data-tab]', ctx.el).forEach(function (b) { var on = b.dataset.tab === id; b.classList.toggle('aktif', on); b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
      var k = $('.kak-tab', ctx.el); if (k && k.getBoundingClientRect().top < 0) k.scrollIntoView({ block: 'start' });
    };
    ctx.on('click', '[data-tab]', function (ev, b) { gantiTab(b.dataset.tab); });
    ctx.on('click', '[data-ke-tab]', function (ev, b) { gantiTab(b.dataset.keTab); });
    ctx.on('input', '[data-k],[data-jdw-nama]', function (ev, x) {
      if (x.matches('textarea')) { x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; }
      if (x.hasAttribute('data-rupiah')) { x.value = x.value.replace(/\D/g, ''); $('[data-rupiah-teks]', x.parentNode).textContent = x.value ? 'Rp ' + angka(x.value) : ''; }
      segar();
    });
    ctx.on('click', '[data-pilih-k] button', function (ev, b) { var g = b.closest('[data-pilih-k]'); $$('button', g).forEach(function (x) { x.classList.toggle('aktif', x === b); }); $('[data-k]', g).value = b.dataset.v; segar(); });
    ctx.on('click', '.jdw-c', function (ev, b) { var on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); segar(); });
    ctx.on('click', '[data-jdw-tambah]', function (ev, b) { var g = $('.jdw-g', b.parentNode); g.insertAdjacentHTML('beforeend', KakDok.barisJadwal(['', []], true)); $('.jdw-r:last-child [data-jdw-nama]', g).focus(); });
    ctx.on('click', '[data-jdw-hapus]', function (ev, b) { b.closest('.jdw-r').remove(); segar(); });
    var simpanKak = function () {
      st.isi = KakDok.kumpul(ctx.el);
      var kurang = Object.keys(m).filter(function (k) { return m[k].wajib && !KakDok.terisi(st.isi[k]); });
      return simpan('kak.simpan', { id: d.id, opd: d.kode_opd, isi: st.isi }, { sukses: 'Dokumen KAK tersimpan', teks: kurang.length ? kurang.length + ' isian wajib belum terisi.' : 'Semua isian wajib sudah lengkap.', render: false })
        .then(function (r2) { st.ubah = false; st.ver = r2.row.diperbarui; var s2 = $('[data-status-simpan]', ctx.el); if (s2) { s2.textContent = 'Tersimpan baru saja'; s2.className = 'redup'; } return r2; });
    };
    ctx.aksi('simpan', simpanKak);
    ctx.aksi('cetak', function () { KakDok.cetak(d, KakDok.kumpul(ctx.el)); });
    ctx.aksi('word', function () { KakDok.cetak(d, KakDok.kumpul(ctx.el), true); });
    KakDok.simpanAktif = boleh ? simpanKak : null;
    ctx.nanti(function () { $$('textarea.tumbuh', ctx.el).forEach(function (x) { x.style.height = 'auto'; x.style.height = Math.max(x.scrollHeight, 76) + 'px'; }); });
    return '<div class="kak-dok">' + kepala + tabs + panel + '</div>';
  }
});

/* Ctrl+S menyimpan dokumen KAK yang sedang dibuka */
document.addEventListener('keydown', function (ev) {
  if ((ev.ctrlKey || ev.metaKey) && (ev.key === 's' || ev.key === 'S') && location.hash.indexOf('#/kakdok') === 0 && KakDok.simpanAktif) { ev.preventDefault(); KakDok.simpanAktif(); }
});
window.addEventListener('beforeunload', function (ev) { var st = HST.kakdok; if (st && st.ubah && location.hash.indexOf('#/kakdok') === 0) { ev.preventDefault(); ev.returnValue = ''; } });
