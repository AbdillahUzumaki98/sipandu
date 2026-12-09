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
    ctx.aksi('contoh-kak', function () { BerkasKAK.lihat(); });
    return stat + BerkasKAK.kartu() + alat + '<div style="display:grid;gap:16px">' + daftar + '</div>';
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
function romRencana(ctx, d) {
    var st = ctx.st, tulis = Sesi.bisaTulis(), th = Sesi.boot.app.tahun;
    st.ed = st.ed || {};
    var tanya = '<div class="kartu" style="text-align:center;padding:' + (d.ada ? '20px' : '34px 24px') + '"><span class="pill p-lavender">' + I('help') + 'Pertanyaan Penyaring Romantik ' + th + '</span>' +
      '<h2 style="font-size:' + (d.ada ? '20px' : 'clamp(22px,3vw,32px)') + ';font-weight:800;margin:14px auto 8px;max-width:760px;line-height:1.25">Apakah OPD memiliki kegiatan pengumpulan data sendiri pada ' + th + '?</h2>' +
      (d.ada ? '' : '<p class="redup" style="max-width:640px;margin:0 auto 18px">Pilih <b>Ya</b> jika OPD merencanakan survei, kompilasi produk administrasi, atau pengumpulan data primer mandiri yang memerlukan rekomendasi BPS (Romantik).</p>') +
      '<div class="baris" style="justify-content:center;gap:12px"><button class="btn l ' + (d.ada === 'YA' ? 'utama' : '') + '" data-jawab="YA"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('checkCircle') + 'Ya</button><button class="btn l ' + (d.ada === 'TIDAK' ? 'gelap' : '') + '" data-jawab="TIDAK"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('xCircle') + 'Tidak</button></div>' +
      (d.ada ? '<p class="redup kecil" style="margin:10px 0 0">Dijawab ' + e(d.dijawab_oleh || '') + (d.dijawab ? ' · ' + e(waktuLalu(d.dijawab)) : '') + '</p>' : '') + '</div>';
    var isi = '';
    if (d.ada === 'TIDAK') {
      isi = '<div class="kartu">' + UI.kosong('ok', 'Romantik selesai untuk OPD ini', 'OPD tidak memiliki kegiatan pengumpulan data sendiri pada ' + th + '. Status ini dicatat di Berita Acara Desk.', '<a class="btn" href="#/ba">' + I('fileText') + 'Lihat Berita Acara</a>') + '</div>';
    } else if (d.ada === 'YA') {
      isi = (d.kegiatan.length ? RomStat.ringkasOpd(d) : '') + (d.kegiatan.length ? '<div class="kartu baris" style="padding:14px 18px"><div class="chip-ikon lavender k">' + I('target') + '</div><div style="flex:1;min-width:180px"><b>' + d.kegiatan.length + ' kegiatan pengumpulan data</b><div class="redup kecil">Kegiatan terbaru tampil paling atas.</div></div>' +
        (tulis ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + 'Tambah Judul Kegiatan</button>' : '') + '</div>' : '') +
        (d.kegiatan.length ? d.kegiatan.slice().reverse().map(function (keg) {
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
        '<a class="kartu klik baris" href="https://romantik.web.bps.go.id" target="_blank" rel="noopener" style="text-decoration:none"><div class="chip-ikon mint">' + I('external') + '</div><div style="flex:1"><b>Ajukan rekomendasi di aplikasi Romantik BPS</b><div class="redup kecil">Setelah checklist siap, unggah dokumen dan isi metadata di romantik.web.bps.go.id</div></div>' + I('arrowUR') + '</a>';
    }
    var cariKeg = function (id) { return d.kegiatan.filter(function (k) { return k.id === id; })[0]; };
    ctx.on('click', '[data-jawab]', function (ev, b) {
      var v = b.dataset.jawab; if (v === d.ada) return;
      var lanjut = function () { simpan('rom.jawab', { opd: d.opd, ada: v }, { popup: v === 'TIDAK', sukses: v === 'YA' ? 'Jawaban disimpan' : 'Romantik selesai', teks: v === 'YA' ? 'Tambahkan judul kegiatan pengumpulan data.' : 'OPD tidak memiliki pengumpulan data sendiri.' }); };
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

/* =============== berkas pendukung KAK: template Word dan contoh KAK (dummy) */
var BerkasKAK = {
  TEMPLATE: 'berkas/Format_KAK_Kegiatan_Statistik_Sektoral_OPD.docx', ISIAN: 'berkas/Template_Isian_KAK_SIPANDU.docx',
  CONTOH: 'berkas/Contoh_KAK_Kompilasi_Data_Bencana_2027.pdf', CONTOH_DOCX: 'berkas/Contoh_KAK_Terisi_Kompilasi_Data_Bencana_2027.docx',
  JUDUL: 'Kompilasi Data Kejadian Bencana 2027 (BPBD)',
  kartu: function () {
    return '<div class="kartu berkas-kak"><div class="chip-ikon peach">' + I('fileDown') + '</div><div style="flex:1;min-width:220px"><h3>Template &amp; contoh KAK</h3><div class="sub">Isi <b>Template Isian</b> di Word lalu gunakan <b>Impor Word</b> di Dokumen KAK, atau isi langsung di formulir. Contoh: ' + BerkasKAK.JUDUL + '.</div></div>' +
      '<div class="kanan baris"><a class="btn" href="' + BerkasKAK.ISIAN + '" download="Template_Isian_KAK_SIPANDU.docx" data-tip="Tabel isian yang dapat diimpor otomatis ke formulir KAK">' + I('download') + 'Template isian (.docx)</a>' +
      '<a class="btn hantu" href="' + BerkasKAK.TEMPLATE + '" download="Format_KAK_Kegiatan_Statistik_Sektoral_OPD.docx" data-tip="Format KAK resmi beserta petunjuk pengisian">' + I('fileText') + 'Format KAK resmi</a>' +
      '<button class="btn utama" data-aksi="contoh-kak">' + I('eye') + 'Lihat contoh KAK</button></div></div>';
  },
  lihat: function () {
    if (window.innerWidth < 768) { window.open(BerkasKAK.CONTOH, '_blank', 'noopener'); return; }     // HP: buka penampil PDF bawaan
    UI.modal({ judul: 'Contoh KAK · ' + BerkasKAK.JUDUL, ikon: 'fileText', warna: 'peach', lebar: true,
      isi: '<iframe class="pdf-contoh" src="' + BerkasKAK.CONTOH + '#view=FitH" title="Contoh KAK"></iframe>',
      kaki: '<span class="redup kecil">Contoh dummy untuk acuan. Versi Word-nya dapat langsung dicoba dengan Impor Word.</span><span class="spasi"></span><a class="btn" href="' + BerkasKAK.CONTOH_DOCX + '" download>' + I('download') + 'Contoh (.docx)</a><a class="btn" href="' + BerkasKAK.CONTOH + '" target="_blank" rel="noopener">' + I('external') + 'Buka PDF</a><a class="btn utama" href="' + BerkasKAK.ISIAN + '" download>' + I('download') + 'Template isian</a>' });
  }
};

/* =============== ROMANTIK: monev usulan tahun berjalan (9 tahapan) + pendampingan rencana tahun data */
var Monev = {
  W: { 1: ['Sudah', '#2A78D6'], 2: ['Belum', '#EB6834'], 0: ['Belum diajukan', '#CFD4DE'] },
  kegSemua: function (d) { var a = []; d.opd.forEach(function (o) { o.k.forEach(function (k) { a.push(Object.assign({ kode: o.kode, opdNama: o.nama, sh: o.singkatan || o.kode }, k)); }); }); return a; },
  selesai: function (k) { return k.s.filter(function (x) { return x === 1; }).length; },
  pct: function (a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; },
  fmt: function (n) { return String(n).replace('.', ','); },
  per: function (d) { return d.per ? tglPanjang(d.per) : '-'; },
  laciDaftar: function (judul, sub, list, d) {
    var isi = '<p class="redup kecil" style="margin:0 0 10px">' + e(sub) + '</p>' + (list.length ? '<div class="monev-daftar">' + list.map(function (k, i) {
      return '<button class="monev-item" data-ke-opd="' + e(k.kode) + '"><span class="no">' + (i + 1) + '</span><span><b>' + e(k.opdNama) + '</b><span class="kecil">' + e(k.t) + '</span></span><span class="pill k">' + Monev.selesai(k) + '/9</span></button>';
    }).join('') + '</div>' : UI.kosong('ok', 'Tidak ada kegiatan', ''));
    var l = UI.laci({ judul: judul, isi: isi });
    $$('[data-ke-opd]', l.el).forEach(function (b) { b.onclick = function () { l.tutup(); Monev.keOpd(b.dataset.keOpd); }; });
  },
  keOpd: function (kode) { HST.romantik = HST.romantik || {}; HST.romantik.tab = 'usulan'; Sesi.setOpd(kode); Shell.terpasang = false; Router.ke('#/romantik'); Router.tampilkan(); },
  excel: function (d) {
    Ekspor.excel('Monev Romantik ' + d.tahun, [{ nama: 'Monev Romantik ' + d.tahun, kolom: ['OPD', 'Kegiatan', 'Jenis'].concat(d.tahap.map(function (t) { return t.k; })).concat(['Tahap selesai']),
      baris: Monev.kegSemua(d).map(function (k) { return [k.opdNama, k.t, k.jenis].concat(k.s.map(function (x) { return Monev.W[x][0]; })).concat([Monev.selesai(k) + '/9']); })
        .concat(d.opd.filter(function (o) { return !o.k.length; }).map(function (o) { return [o.nama, '(belum memiliki kegiatan)', ''].concat(d.tahap.map(function () { return ''; })).concat(['']); })) }]);
  },
  ubahPer: function (d) {
    var m = UI.modal({ judul: 'Tanggal data monev', ikon: 'calendar', sempit: true, isi: '<form class="form" id="f-per">' + F.input('per', 'Data per tanggal', d.per || isoHari(), { tipe: 'date', wajib: true, bantu: 'Tampil di kepala halaman Romantik dan berkas Excel.' }) + '</form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
    $('[data-ok]', m.el).onclick = function () { var fm = $('#f-per', m.el); simpan('monev.per', UI.bacaForm(fm), { form: fm, sukses: 'Tanggal data diperbarui', teks: '' }).then(function () { m.tutup(); }, function () { }); };
  },
  /* ---------- dasbor semua OPD (Super Admin, PIC, Pimpinan) */
  dasbor: function (ctx, d) {
    var KEG = Monev.kegSemua(d), NK = KEG.length, T = d.tahap, adaK = d.opd.filter(function (o) { return o.k.length; }), tanpa = d.opd.filter(function (o) { return !o.k.length; });
    var tuntas = KEG.filter(function (k) { return Monev.selesai(k) === 9; }), tulis = Sesi.bisaTulis() && Sesi.me.peran !== 'PIMPINAN';
    var hit = function (j, v) { return KEG.filter(function (k) { return k.s[j] === v; }); };
    var kepala = '<div class="kartu monev-kepala"><div class="chip-ikon lavender">' + I('badge') + '</div><div style="flex:1;min-width:220px"><h3>Romantik Usulan ' + e(d.tahun) + '</h3><div class="sub">Monitoring rekomendasi statistik &amp; metadata statistik OPD · data per <b>' + e(Monev.per(d)) + '</b></div></div>' +
      '<div class="kanan baris">' + (tulis ? '<button class="btn k" data-aksi="per">' + I('calendar') + 'Ubah tanggal data</button>' : '') + '<button class="btn k" data-aksi="excel">' + I('download') + 'Excel</button></div></div>';
    var kpi = [['OPD dimonitor', d.opd.length, '', 'Perangkat daerah Pemkab Kediri', 'sky', 'building', 'opd'],
      ['OPD memiliki kegiatan', adaK.length, '/' + d.opd.length, Monev.fmt(Monev.pct(adaK.length, d.opd.length)) + '% cakupan', 'mint', 'checkCircle', 'adaK'],
      ['Kegiatan statistik sektoral', NK, '', KEG.length ? Monev.fmt(Monev.pct(hit(0, 1).length, NK)) + '% sudah mengajukan Romantik' : '', 'lavender', 'fileText', 'keg'],
      ['Tuntas 9 tahap', tuntas.length, '/' + NK, Monev.fmt(Monev.pct(tuntas.length, NK)) + '% dari total kegiatan', 'peach', 'badge', 'tuntas']];
    var kpiHtml = '<div class="monev-kpi">' + kpi.map(function (x) { return '<button class="kartu monev-k" data-kpi="' + x[6] + '"><div class="chip-ikon ' + x[4] + '">' + I(x[5]) + '</div><div><b>' + x[1] + '<small>' + x[2] + '</small></b><span>' + e(x[0]) + '</span><em>' + e(x[3]) + '</em></div></button>'; }).join('') + '</div>';
    var grup = '', alur = T.map(function (t, j) {
      var ok = hit(j, 1).length, no = hit(j, 2).length, na = NK - ok - no, g = '';
      if (t.g !== grup) { grup = t.g; g = '<div class="monev-grup">' + e(t.g === 'Romantik' ? 'Rekomendasi Statistik (Romantik)' : t.g === 'Pengajuan Metadata' ? 'Pengajuan Metadata Statistik' : 'Input Metadata Statistik') + '</div>'; }
      var seg = function (v, n) { return n ? '<i data-seg="' + j + '-' + v + '" style="width:' + (n / NK * 100) + '%;background:' + Monev.W[v][1] + '" data-tip="' + e(t.k + ' · ' + Monev.W[v][0] + ': ' + n + ' kegiatan (' + Monev.fmt(Monev.pct(n, NK)) + '%). Klik untuk daftar.') + '"></i>' : ''; };
      return g + '<div class="monev-baris"><span class="no">' + (j + 1) + '</span><span class="lb">' + e(t.k) + '</span><span class="bar">' + seg(1, ok) + seg(2, no) + seg(0, na) + '</span><span class="v"><b>' + Monev.fmt(Monev.pct(ok, NK)) + '%</b><small>' + ok + ' dari ' + NK + '</small></span></div>';
    }).join('');
    var legenda = '<div class="monev-legenda">' + [1, 2, 0].map(function (v) { return '<span><i style="background:' + Monev.W[v][1] + '"></i>' + Monev.W[v][0] + '</span>'; }).join('') + '</div>';
    var kartuAlur = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('activity') + '</div><div><h3>Alur Tahapan Kepatuhan</h3><div class="sub">% kegiatan yang sudah menyelesaikan tiap tahap (n = ' + NK + ' kegiatan)</div></div></div>' + alur + legenda + '</div>';
    var baris = adaK.map(function (o) { var n = o.k.length, tot = 0; o.k.forEach(function (k) { tot += Monev.selesai(k); }); return { o: o, p: tot / (n * 9) }; }).sort(function (a, b) { return b.p - a.p || String(a.o.singkatan).localeCompare(b.o.singkatan); });
    var kolomH = ['Pengajuan', 'Rekomendasi', 'Komitmen', 'Kegiatan', 'Variabel', 'Indikator', 'Kegiatan', 'Variabel', 'Indikator'];
    var matriks = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon sky">' + I('grid') + '</div><div><h3>Matriks Tahapan per OPD</h3><div class="sub">Diurutkan dari capaian tertinggi · klik OPD untuk memperbarui</div></div></div>' +
      '<div class="tabel-wrap"><table class="tabel monev-mx"><thead><tr><th rowspan="2">OPD</th><th colspan="3" class="g">Romantik</th><th colspan="3" class="g">Pengajuan Metadata</th><th colspan="3" class="g">Input Metadata</th><th rowspan="2">Capaian</th></tr><tr>' + kolomH.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      baris.map(function (r) {
        var o = r.o, n = o.k.length;
        return '<tr data-ke-opd="' + e(o.kode) + '"><td class="nm">' + monogramOpd(o, 'kecil') + '<span>' + e(o.singkatan || o.kode) + (n > 1 ? ' <em>' + n + ' keg</em>' : '') + '</span></td>' + T.map(function (t, j) {
          var ok = o.k.filter(function (k) { return k.s[j] === 1; }).length, no = o.k.filter(function (k) { return k.s[j] === 2; }).length, c, tx;
          if (ok === n) { c = 'c-ok'; tx = '✓'; } else if (ok) { c = 'c-sb'; tx = ok + '/' + n; } else if (no) { c = 'c-no'; tx = '✕'; } else { c = 'c-na'; tx = '–'; }
          return '<td><span class="sel ' + c + '" data-tip="' + e(o.nama + ' · ' + t.k + ': ' + (ok === n ? 'sudah (semua kegiatan)' : ok ? 'sebagian, ' + ok + ' dari ' + n : no ? 'belum' : 'belum diajukan')) + '">' + tx + '</span></td>';
        }).join('') + '<td><span class="cap"><i><b style="width:' + Math.round(r.p * 100) + '%;' + (r.p === 1 ? 'background:#1BAF7A' : '') + '"></b></i>' + Math.round(r.p * 100) + '%</span></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="monev-legenda"><span><i style="background:#2A78D6"></i>Semua kegiatan sudah</span><span><i style="background:#9CC1EC"></i>Sebagian sudah</span><span><i style="background:#F6B597"></i>Belum</span><span><i style="background:#F1F3F7;border:1px solid #E5E7EB"></i>Belum diajukan</span></div></div>';
    var prioritas = [['Surat komitmen belum diserahkan', 'Tahap 3 · Romantik', 2, 2, 'fileText'], ['Metadata variabel & indikator belum diajukan', 'Tahap 5–6 · pengajuan metadata', 4, 2, 'database'], ['Metadata variabel & indikator belum diinput', 'Tahap 8–9 · sudah diajukan, belum diinput', 7, 2, 'upload']];
    var kartuPrio = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('alert') + '</div><div><h3>Prioritas Tindak Lanjut</h3><div class="sub">Tahap yang masih tertinggal</div></div></div>' + prioritas.map(function (a, i) {
      var l = hit(a[2], a[3]); return '<button class="monev-prio" data-prio="' + i + '"><div class="chip-ikon k ' + PASTEL[i % 4] + '">' + I(a[4] === 'upload' ? 'download' : a[4]) + '</div><span><b>' + e(a[0]) + '</b><small>' + e(a[1]) + '</small></span><span class="n">' + l.length + '<small>keg · ' + Object.keys(l.reduce(function (m, k) { m[k.kode] = 1; return m; }, {})).length + ' OPD</small></span></button>';
    }).join('') + '</div>';
    var jenis = [['Kompilasi Produk Administrasi', KEG.filter(function (k) { return !/surve/i.test(k.jenis); }), 'mint'], ['Survei', KEG.filter(function (k) { return /surve/i.test(k.jenis); }), 'lavender']];
    var kartuJenis = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('fileText') + '</div><div><h3>Jenis Kegiatan</h3><div class="sub">Cara pengumpulan data</div></div></div>' + jenis.map(function (x, i) {
      return '<button class="monev-jenis ' + x[2] + '" data-jenis="' + i + '"><span><b>' + e(x[0]) + '</b><small>' + Monev.fmt(Monev.pct(x[1].length, NK)) + '% dari ' + NK + ' kegiatan</small></span><span class="n">' + x[1].length + '</span><i><b style="width:' + (NK ? x[1].length / NK * 100 : 0) + '%"></b></i></button>';
    }).join('') + '</div>';
    var kartuTanpa = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon">' + I('building') + '</div><div><h3>OPD Belum Memiliki Kegiatan</h3><div class="sub">' + tanpa.length + ' OPD belum tercatat mengajukan kegiatan</div></div></div><div class="chips">' +
      tanpa.map(function (o) { return '<button class="chip" data-ke-opd="' + e(o.kode) + '" data-tip="' + e(o.nama + (tulis ? '. Klik untuk menambah kegiatan.' : '')) + '"><i class="titik-o"></i>' + e(o.singkatan || o.kode) + '</button>'; }).join('') + '</div></div>';
    ctx.aksi('per', function () { Monev.ubahPer(d); });
    ctx.aksi('excel', function () { Monev.excel(d); });
    ctx.on('click', '[data-ke-opd]', function (ev, b) { Monev.keOpd(b.dataset.keOpd); });
    ctx.on('click', '[data-seg]', function (ev, b) { var x = b.dataset.seg.split('-'), j = +x[0], v = +x[1]; Monev.laciDaftar(T[j].k + ' · ' + Monev.W[v][0], 'Tahap ' + (j + 1) + ' dari 9 · klik kegiatan untuk memperbarui', hit(j, v), d); });
    ctx.on('click', '[data-prio]', function (ev, b) { var a = prioritas[+b.dataset.prio]; Monev.laciDaftar(a[0], a[1], hit(a[2], a[3]), d); });
    ctx.on('click', '[data-jenis]', function (ev, b) { var x = jenis[+b.dataset.jenis]; Monev.laciDaftar('Kegiatan ' + x[0], x[1].length + ' kegiatan', x[1], d); });
    ctx.on('click', '[data-kpi]', function (ev, b) {
      var k = b.dataset.kpi;
      if (k === 'tuntas') return Monev.laciDaftar('Kegiatan tuntas 9 tahap', 'Romantik, surat rekomendasi & komitmen, serta pengajuan dan input metadata K/V/I selesai', tuntas, d);
      if (k === 'keg') return Monev.laciDaftar('Seluruh kegiatan statistik sektoral', 'Diurutkan dari progres tertinggi', KEG.slice().sort(function (a, b2) { return Monev.selesai(b2) - Monev.selesai(a); }), d);
      var l = UI.laci({ judul: k === 'adaK' ? 'OPD memiliki kegiatan' : 'Seluruh OPD yang dimonitor', isi: '<div class="monev-daftar">' + (k === 'adaK' ? adaK : d.opd).map(function (o, i) { return '<button class="monev-item" data-ke-opd="' + e(o.kode) + '"><span class="no">' + (i + 1) + '</span><span><b>' + e(o.nama) + '</b><span class="kecil">' + (o.k.length ? o.k.length + ' kegiatan' : 'Belum memiliki kegiatan') + '</span></span></button>'; }).join('') + '</div>' });
      $$('[data-ke-opd]', l.el).forEach(function (x) { x.onclick = function () { l.tutup(); Monev.keOpd(x.dataset.keOpd); }; });
    });
    return '<div class="monev">' + kepala + kpiHtml + '<div class="monev-grid">' + kartuAlur + '<div class="kolom">' + kartuJenis + kartuPrio + '</div></div>' + matriks + kartuTanpa + '</div>';
  },
  /* ---------- per OPD: kartu tiap kegiatan dengan 9 tahapan yang bisa diperbarui (OPD untuk dirinya, Admin/PIC untuk semua) */
  opd: function (ctx, d) {
    var st = ctx.st, o = d.opd[0] || { kode: Sesi.p(), nama: '', k: [] }, T = d.tahap, tulis = Sesi.bisaTulis();
    st.edM = st.edM || {};
    var grupNama = { 'Romantik': 'Rekomendasi Statistik', 'Pengajuan Metadata': 'Pengajuan Metadata', 'Input Metadata': 'Input Metadata' };
    var kartu = o.k.map(function (k) {
      var s = st.edM[k.id] || k.s, n = s.filter(function (x) { return x === 1; }).length, ubah = !!st.edM[k.id];
      var grup = ['Romantik', 'Pengajuan Metadata', 'Input Metadata'].map(function (g) {
        return '<div class="monev-tg"><div class="monev-tg-h">' + e(grupNama[g]) + '</div>' + T.map(function (t, j) {
          if (t.g !== g) return '';
          return '<div class="monev-tr"><span>' + e(t.k) + '</span><div class="segmen tahap-seg">' + [[1, 'Sudah'], [2, 'Belum'], [0, 'Belum diajukan']].map(function (x) {
            return '<button class="' + (s[j] === x[0] ? 'aktif v' + x[0] : '') + '" data-mv="' + k.id + '" data-j="' + j + '" data-v="' + x[0] + '"' + (tulis ? '' : ' disabled') + '>' + x[1] + '</button>';
          }).join('') + '</div></div>';
        }).join('') + '</div>';
      }).join('');
      return '<div class="kartu monev-keg' + (ubah ? ' diubah' : '') + '"><div class="kartu-h"><div class="chip-ikon ' + (n === 9 ? 'mint' : 'lavender') + '">' + I(n === 9 ? 'checkCircle' : 'target') + '</div><div style="flex:1;min-width:200px"><h3>' + e(k.t) + '</h3><div class="sub">' + e(k.jenis) + (k.diperbarui ? ' · diperbarui ' + e(waktuLalu(k.diperbarui)) + (k.oleh ? ' oleh ' + e(k.oleh) : '') : '') + '</div></div>' +
        '<div class="kanan baris"><span class="pill ' + (n === 9 ? 'p-hijau' : n >= 7 ? 'p-lavender' : 'p-kuning') + '">' + n + '/9 tahap</span>' + (tulis ? '<button class="btn hantu ikon k" data-menu-mk="' + k.id + '" aria-label="Menu kegiatan">' + I('more') + '</button>' : '') + '</div></div>' +
        '<div class="bilah lime" style="margin:-4px 0 12px"><i style="width:' + Math.round(n / 9 * 100) + '%"></i></div><div class="monev-tgs">' + grup + '</div>' +
        (tulis ? '<div class="baris" style="margin-top:12px"><span class="redup kecil">' + (ubah ? 'Ada perubahan yang belum disimpan.' : 'Pilih status tiap tahap, lalu simpan.') + '</span><span class="spasi"></span>' + (ubah ? '<button class="btn hantu k" data-batal-mk="' + k.id + '">Batal</button>' : '') + '<button class="btn utama k" data-simpan-mk="' + k.id + '"' + (ubah ? '' : ' disabled') + '>' + I('save') + 'Simpan tahapan</button></div>' : '') + '</div>';
    }).join('');
    var kosong = !o.k.length ? '<div class="kartu">' + UI.kosong('data', 'Belum ada kegiatan usulan ' + d.tahun, 'Tambahkan kegiatan statistik sektoral yang diajukan rekomendasinya (Romantik) tahun ' + d.tahun + '.', tulis ? '<button class="btn utama" data-aksi="tambah-mk">' + I('plus') + 'Tambah kegiatan</button>' : '') + '</div>' : '';
    var cari = function (id) { return o.k.filter(function (k) { return k.id === id; })[0]; };
    var form = function (k) {
      var m = UI.modal({ judul: k ? 'Ubah kegiatan' : 'Tambah kegiatan usulan ' + d.tahun, ikon: 'target', isi: '<form class="form" id="f-mk">' + F.input('kegiatan', 'Nama kegiatan statistik sektoral', k ? k.t : '', { wajib: true, ph: 'mis. Kompilasi Data Kesehatan Kabupaten Kediri' }) + F.select('jenis', 'Cara pengumpulan data', k ? k.jenis : 'Kompilasi Produk Administrasi', d.jenis) + '</form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
      $('[data-ok]', m.el).onclick = function () { var fm = $('#f-mk', m.el), v = UI.bacaForm(fm); simpan('monev.simpan', { opd: o.kode, id: k ? k.id : '', kegiatan: v.kegiatan, jenis: v.jenis, tahap: k ? (st.edM[k.id] || k.s) : [2, 0, 0, 0, 0, 0, 0, 0, 0] }, { form: fm, sukses: k ? 'Kegiatan diperbarui' : 'Kegiatan ditambahkan', teks: k ? '' : 'Perbarui status tiap tahap di kartunya.' }).then(function () { m.tutup(); }, function () { }); };
    };
    ctx.on('click', '[data-mv]', function (ev, b) { var k = cari(b.dataset.mv), a = (st.edM[k.id] || k.s).slice(); a[+b.dataset.j] = +b.dataset.v; st.edM[k.id] = a.join('') === k.s.join('') ? null : a; if (!st.edM[k.id]) delete st.edM[k.id]; Router.segarkanDiam(); });
    ctx.on('click', '[data-batal-mk]', function (ev, b) { delete st.edM[b.dataset.batalMk]; Router.segarkanDiam(); });
    ctx.on('click', '[data-simpan-mk]', function (ev, b) { var k = cari(b.dataset.simpanMk); simpan('monev.simpan', { opd: o.kode, id: k.id, kegiatan: k.t, jenis: k.jenis, tahap: st.edM[k.id] || k.s }, { sukses: 'Tahapan disimpan', teks: k.t }).then(function () { delete st.edM[k.id]; }, function () { }); });
    ctx.on('click', '[data-menu-mk]', function (ev, b) {
      var k = cari(b.dataset.menuMk);
      UI.menu(b, [{ label: 'Ubah nama / jenis', ikon: 'pencil', aksi: function () { form(k); } },
        { label: 'Hapus kegiatan', ikon: 'trash', bahaya: true, aksi: function () { UI.konfirmasi({ judul: 'Hapus kegiatan?', teks: '"' + k.t + '" dihapus dari monev Romantik ' + d.tahun + '.', ya: 'Hapus', bahaya: true }).then(function (y) { if (y) simpan('monev.hapus', { id: k.id }, { sukses: 'Kegiatan dihapus' }); }); } }]);
    });
    ctx.aksi('tambah-mk', function () { form(null); });
    var info = '<div class="kartu monev-kepala"><div class="chip-ikon lavender">' + I('badge') + '</div><div style="flex:1;min-width:220px"><h3>Romantik Usulan ' + e(d.tahun) + '</h3><div class="sub">' + e(o.nama) + ' · ' + o.k.length + ' kegiatan · data per ' + e(Monev.per(d)) + Tip('Sembilan tahap: pengajuan Romantik, surat rekomendasi, surat komitmen, pengajuan metadata (kegiatan, variabel, indikator), dan input metadata (kegiatan, variabel, indikator). **Belum diajukan** dipakai bila tahap sebelumnya belum selesai.') + '</div></div>' +
      '<div class="kanan baris">' + (Sesi.me.peran !== 'OPD' ? '<button class="btn hantu k" data-aksi="semua-opd">' + I('chevL') + 'Semua OPD</button>' : '') + (tulis && o.k.length ? '<button class="btn utama k" data-aksi="tambah-mk">' + I('plus') + 'Tambah kegiatan</button>' : '') + '</div></div>';
    ctx.aksi('semua-opd', function () { Sesi.setOpd('SEMUA'); Shell.terpasang = false; Router.tampilkan(); });
    return '<div style="display:grid;gap:20px">' + info + kosong + kartu + '</div>';
  }
};

/* Statistik usulan Romantik tahun berjalan (seluruh OPD) */
var RomStat = {
  html: function (ctx, d) {
    var st = ctx.st, f = st.fRom || 'SEMUA', K2 = K(), items = K2.romItems || [], BLN2 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var belum = d.opd - d.jawabYa - d.jawabTidak, pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
    var kpi = [['Usulan kegiatan ' + d.tahun, d.total, '', d.opdKegiatan + ' OPD mengusulkan', 'lavender', 'fileText'],
      ['OPD menjawab "Ya"', d.jawabYa, '/' + d.opd, belum + ' OPD belum menjawab · ' + d.jawabTidak + ' tidak', 'mint', 'checkCircle'],
      ['Kesiapan dokumen', d.persenSiap + '%', '', 'rata-rata ' + items.length + ' butir persyaratan', 'sky', 'target'],
      ['Siap diajukan ke BPS', d.siapPenuh, '/' + d.total, pct(d.siapPenuh, d.total) + '% semua butir siap', 'peach', 'badge']];
    var kpiHtml = '<div class="monev-kpi">' + kpi.map(function (x) { return '<div class="kartu monev-k" style="cursor:default"><div class="chip-ikon ' + x[4] + '">' + I(x[5]) + '</div><div><b>' + x[1] + '<small>' + x[2] + '</small></b><span>' + e(x[0]) + '</span><em>' + e(x[3]) + '</em></div></div>'; }).join('') + '</div>';
    var maks = Math.max.apply(null, d.perBulan.concat([1]));
    var bulan = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lime">' + I('calendar') + '</div><div><h3>Jadwal turun lapangan</h3><div class="sub">Jumlah kegiatan per bulan pelaksanaan</div></div></div><div class="rom-bulan">' +
      d.perBulan.map(function (n, i) { return '<div title="' + BLN2[i] + ': ' + n + ' kegiatan"><i style="height:' + Math.round(n / maks * 100) + '%"></i><b>' + (n || '') + '</b><span>' + BLN2[i] + '</span></div>'; }).join('') + '</div></div>';
    var cara = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('layers') + '</div><h3>Cara pengumpulan data</h3></div><div style="display:grid;gap:10px">' +
      Object.keys(d.perCara).map(function (c) { var n = d.perCara[c]; return '<div><div class="baris kecil" style="justify-content:space-between"><span>' + e(c) + '</span><b>' + n + '</b></div><div class="bar-tipis"><i style="width:' + pct(n, d.total) + '%"></i></div></div>'; }).join('') + '</div></div>';
    var butir = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('checkCheck') + '</div><div><h3>Kesiapan per persyaratan</h3><div class="sub">Siap · Dalam proses · Belum ada</div></div></div><div style="display:grid;gap:10px">' +
      items.map(function (it) { var x = d.perItem[it.kode] || { SIAP: 0, PROSES: 0, BELUM: 0 }; return '<div><div class="baris kecil" style="justify-content:space-between"><span>' + e(it.teks) + '</span><span class="redup">' + x.SIAP + ' / ' + x.PROSES + ' / ' + x.BELUM + '</span></div><div class="bar-tiga"><i class="s" style="width:' + pct(x.SIAP, d.total) + '%"></i><i class="p" style="width:' + pct(x.PROSES, d.total) + '%"></i></div></div>'; }).join('') + '</div></div>';
    var rows = d.rows.filter(function (r) { return f === 'SEMUA' || (f === 'ADA' ? r.n > 0 : f === 'TIDAK' ? r.jawab === 'TIDAK' : !r.jawab); }).sort(function (a, b) { return b.n - a.n || String(a.nama).localeCompare(b.nama); });
    var hl = Hal.potong(rows, st), chip = function (k, l, n) { return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f-rom="' + k + '">' + l + ' <span class="n">(' + n + ')</span></button>'; };
    var tabel = '<div class="kartu" style="padding:0;overflow:hidden"><div class="baris" style="padding:16px 18px"><h3 style="margin:0;flex:1">Usulan per OPD</h3><div class="chips">' + chip('SEMUA', 'Semua', d.rows.length) + chip('ADA', 'Mengusulkan', d.opdKegiatan) + chip('BELUM', 'Belum menjawab', belum) + chip('TIDAK', 'Tidak ada kegiatan', d.jawabTidak) + '</div></div>' +
      '<div class="tabel-wrap"><table class="tabel kartu-hp"><thead><tr><th>OPD</th><th>Jawaban</th><th style="text-align:right">Kegiatan</th><th>Kesiapan</th><th>Diperbarui</th><th></th></tr></thead><tbody>' +
      hl.rows.map(function (r) { return '<tr><td><b>' + e(r.singkatan || r.kode) + '</b><div class="redup kecil">' + e(r.nama) + '</div></td><td data-l="Jawaban">' + (r.jawab === 'YA' ? '<span class="pill k p-hijau">Ya</span>' : r.jawab === 'TIDAK' ? '<span class="pill k">Tidak</span>' : '<span class="pill k p-kuning">Belum</span>') + '</td>' +
        '<td data-l="Kegiatan" style="text-align:right" class="tnum"><b>' + r.n + '</b>' + (r.penuh ? ' <span class="redup kecil">(' + r.penuh + ' siap)</span>' : '') + '</td><td data-l="Kesiapan">' + (r.n ? '<div class="bar-tipis" style="min-width:90px"><i style="width:' + r.persen + '%"></i></div><span class="kecil">' + r.persen + '%</span>' : '<span class="redup">-</span>') + '</td>' +
        '<td data-l="Diperbarui" class="redup kecil">' + (r.terakhir ? e(waktuLalu(r.terakhir)) : '-') + '</td><td class="aksi-sel" style="text-align:right"><button class="btn k hantu" data-buka-opd="' + e(r.kode) + '">Buka' + I('arrowR', 'kecil') + '</button></td></tr>'; }).join('') +
      '</tbody></table></div><div style="padding:0 16px">' + Hal.kaki(hl, 'OPD') + '</div></div>';
    Hal.pasang(ctx, st);
    ctx.on('click', '[data-f-rom]', function (ev, b) { st.fRom = b.dataset.fRom; st.hal = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-buka-opd]', function (ev, b) { Sesi.setOpd(b.dataset.bukaOpd); Shell.terpasang = false; HST.romantik = { tab: 'rencana' }; Router.tampilkan(); });
    return '<div class="kartu monev-kepala"><div class="chip-ikon lavender">' + I('badge') + '</div><div style="flex:1;min-width:220px"><h3>Usulan Romantik ' + e(d.tahun) + '</h3><div class="sub">Kegiatan statistik yang direncanakan OPD dan kesiapan dokumen rekomendasi BPS · data langsung dari isian OPD</div></div></div>' +
      kpiHtml + '<div class="grid g3 rom-stat">' + bulan + cara + butir + '</div>' + tabel;
  },
  ringkasOpd: function (d) {                                 // baris statistik di tab Rencana (satu OPD)
    var n = d.kegiatan.length, items = (K().romItems || []).length, siap = 0, penuh = 0;
    d.kegiatan.forEach(function (k) { var x = 0; Object.keys(k.checklist || {}).forEach(function (c) { if (k.checklist[c] === 'SIAP') x++; }); siap += x; if (x === items) penuh++; });
    var t = [['Usulan kegiatan ' + Sesi.boot.app.tahun, n, 'lavender', 'fileText'], ['Siap diajukan ke BPS', penuh + '/' + n, 'peach', 'badge'], ['Kesiapan dokumen', (n ? Math.round(siap / (n * items) * 100) : 0) + '%', 'sky', 'target']];
    return '<div class="grid g3" style="gap:12px">' + t.map(function (x) { return '<div class="kartu baris" style="padding:14px 16px;flex-wrap:nowrap"><div class="chip-ikon ' + x[2] + ' k">' + I(x[3]) + '</div><div><b style="font:800 22px var(--f-judul)">' + x[1] + '</b><div class="redup kecil">' + e(x[0]) + '</div></div></div>'; }).join('') + '</div>';
  }
};

Router.daftar('romantik', {
  judul: 'Romantik', sub: function () { return Sesi.me.peran !== 'OPD' && Sesi.opd === 'SEMUA' ? 'Monitoring rekomendasi statistik semua OPD' : 'Usulan tahun berjalan dan pendampingan rencana ' + Sesi.boot.app.tahun; },
  label: 'Romantik', tanpaCari: true,
  muat: function () { var semua = Sesi.me.peran !== 'OPD' && Sesi.opd === 'SEMUA'; return semua ? [['monev.get', {}], ['rom.ringkas', {}]] : [['monev.get', { opd: Sesi.p() }], ['rom.get', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    if (Sesi.me.peran !== 'OPD' && Sesi.opd === 'SEMUA') {
      var st0 = ctx.st, tab0 = st0.tabS || 'monev';
      var tabs0 = '<div class="segmen" role="tablist" style="justify-self:start">' + [['monev', 'Monev Usulan ' + h[0].tahun], ['usulan', 'Usulan Romantik ' + h[1].tahun + ' <span class="pill k" style="margin-left:4px">' + h[1].total + '</span>']].map(function (x) { return '<button role="tab" aria-selected="' + (tab0 === x[0]) + '" class="' + (tab0 === x[0] ? 'aktif' : '') + '" data-tab-roms="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      ctx.on('click', '[data-tab-roms]', function (ev, b) { st0.tabS = b.dataset.tabRoms; st0.hal = 1; Router.segarkanDiam(); });
      return '<div style="display:grid;gap:16px">' + tabs0 + (tab0 === 'monev' ? Monev.dasbor(ctx, h[0]) : RomStat.html(ctx, h[1])) + '</div>';
    }
    var st = ctx.st, tab = st.tab || 'usulan', th = Sesi.boot.app.tahun, m = h[0];
    var tabs = '<div class="segmen" role="tablist" style="justify-self:start">' + [['usulan', 'Usulan ' + m.tahun], ['rencana', 'Rencana ' + th]].map(function (x) { return '<button role="tab" aria-selected="' + (tab === x[0]) + '" class="' + (tab === x[0] ? 'aktif' : '') + '" data-tab-rom="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    ctx.on('click', '[data-tab-rom]', function (ev, b) { st.tab = b.dataset.tabRom; Router.segarkanDiam(); });
    return '<div style="display:grid;gap:16px">' + tabs + (tab === 'usulan' ? Monev.opd(ctx, m) : romRencana(ctx, h[1])) + '</div>';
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
      return '<div class="jadwal-kak" data-jadwal="' + f.k + '">' + (boleh ? '<div class="jdw-alat"><button type="button" class="btn k" data-jdw-susun>' + I('calendar') + 'Susun otomatis</button><button type="button" class="btn hantu k" data-jdw-lama>' + I('clock') + 'Hitung lama pelaksanaan</button><span class="redup kecil">Isi tanggal mulai &amp; selesai; kolom bulan terisi sendiri.</span></div>' : '') +
        '<div class="jdw-g"><div class="jdw-h"><span>Tahapan</span><span>Mulai</span><span>Selesai</span>' + BLN.map(function (b) { return '<span class="jdw-hb">' + b + '</span>'; }).join('') + '<span></span></div>' +
        rows.map(function (r) { return KakDok.barisJadwal(r, boleh); }).join('') + '</div>' + (boleh ? '<button type="button" class="btn hantu k" data-jdw-tambah>' + I('plus') + 'Tambah tahapan</button>' : '') + '</div>';
    }
    return '<input class="input" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + '>';
  },
  /* bulan (1..12) yang tersentuh rentang tanggal, dalam tahun anggaran (sama dengan CC.bulanDariRentang di server) */
  bulanRentang: function (mulai, selesai, tahun) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(mulai || '') || !/^\d{4}-\d{2}-\d{2}$/.test(selesai || '') || selesai < mulai) return [];
    var th = Number(tahun) || Number(mulai.slice(0, 4)), out = [];
    for (var b = 1; b <= 12; b++) { var p = th + '-' + ('0' + b).slice(-2); if (mulai <= p + '-31' && selesai >= p + '-01') out.push(b); }
    return out;
  },
  statusTahap: function (mulai, selesai) {                     // seperti linimasa Romantik
    if (!mulai || !selesai) return ['', ''];
    var h = isoHari(); return selesai < h ? ['p-hijau', 'Selesai'] : mulai <= h ? ['p-kuning', 'Berjalan'] : ['', 'Mendatang'];
  },
  barisJadwal: function (r, boleh) {
    var mati = boleh ? '' : ' disabled', mulai = r[2] || '', selesai = r[3] || '', tgl = mulai && selesai, st = KakDok.statusTahap(mulai, selesai);
    var bln = tgl ? KakDok.bulanRentang(mulai, selesai, KakDok._tahun) : (r[1] || []);
    return '<div class="jdw-r' + (tgl ? ' bertanggal' : '') + '"><div class="jdw-nama"><input class="input" data-jdw-nama value="' + e(r[0] || '') + '" placeholder="Nama tahapan"' + mati + '><span class="pill k ' + st[0] + '" data-jdw-st' + (st[1] ? '' : ' hidden') + '>' + st[1] + '</span></div>' +
      '<input class="input" type="date" data-jdw-mulai value="' + e(mulai) + '" aria-label="Tanggal mulai"' + mati + '><input class="input" type="date" data-jdw-selesai value="' + e(selesai) + '" min="' + e(mulai) + '" aria-label="Tanggal selesai"' + mati + '>' +
      BLN.map(function (b, i) { var on = bln.indexOf(i + 1) >= 0; return '<button type="button" class="jdw-c' + (on ? ' on' : '') + '" data-bln="' + (i + 1) + '" aria-pressed="' + on + '" aria-label="' + BULAN[i] + '"' + (tgl ? ' tabindex="-1" title="Mengikuti tanggal mulai dan selesai"' : '') + mati + '></button>'; }).join('') +
      (boleh ? '<button type="button" class="btn hantu ikon k" data-jdw-hapus aria-label="Hapus tahapan">' + I('x') + '</button>' : '<span></span>') + '</div>';
  },
  segarBaris: function (r) {                                   // setelah tanggal diubah: kolom bulan & status
    var mulai = $('[data-jdw-mulai]', r).value, sel = $('[data-jdw-selesai]', r), selesai = sel.value, tgl = mulai && selesai && selesai >= mulai;
    sel.min = mulai || ''; r.classList.toggle('bertanggal', !!tgl);
    if (tgl) { var bln = KakDok.bulanRentang(mulai, selesai, KakDok._tahun); $$('.jdw-c', r).forEach(function (c) { var on = bln.indexOf(+c.dataset.bln) >= 0; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); }
    var st = KakDok.statusTahap(tgl ? mulai : '', tgl ? selesai : ''), p = $('[data-jdw-st]', r); p.hidden = !st[1]; p.className = 'pill k ' + st[0]; p.textContent = st[1];
  },
  /* lama pelaksanaan dari tanggal paling awal s.d. paling akhir, mis. "6 (enam) bulan, Juni s.d. November 2027" */
  teksLama: function (rows) {
    var m = rows.filter(function (r) { return r[2] && r[3]; }); if (!m.length) return '';
    var a = m.map(function (r) { return r[2]; }).sort()[0], z = m.map(function (r) { return r[3]; }).sort().pop();
    var da = keTgl(a), dz = keTgl(z), n = (dz.getFullYear() - da.getFullYear()) * 12 + dz.getMonth() - da.getMonth() + 1;
    var TB = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
    var hari = Math.round((dz - da) / 864e5) + 1;
    if (hari < 31) return hari + ' hari kalender, ' + tglPanjang(a) + ' s.d. ' + tglPanjang(z);
    return n + (TB[n] ? ' (' + TB[n] + ')' : '') + ' bulan, ' + BULAN[da.getMonth()] + (da.getFullYear() !== dz.getFullYear() ? ' ' + da.getFullYear() : '') + ' s.d. ' + BULAN[dz.getMonth()] + ' ' + dz.getFullYear();
  },
  /* susun jadwal berurutan dari satu tanggal mulai + lama tiap tahapan (hari) */
  susun: function (wadah, segar) {
    var rows = $$('.jdw-r', wadah).map(function (r) { return [$('[data-jdw-nama]', r).value.trim(), $('[data-jdw-mulai]', r).value, $('[data-jdw-selesai]', r).value]; }).filter(function (r) { return r[0]; });
    if (!rows.length) rows = (K().kakBawaan.jadwal_tabel || []).map(function (r) { return [r[0], '', '']; });
    var th = Number(KakDok._tahun) || Sesi.boot.app.tahun, awal = rows[0][1] || (isoHari() > th + '-01-02' ? isoHari() : th + '-01-02');
    var DUR = [[/rencana|identifikasi|persiapan/i, 14], [/instrumen|metodolog|kuesioner/i, 21], [/kumpul|lapang|pendataan|kompilasi/i, 45], [/periksa|validasi|editing/i, 21], [/olah|analisis|tabulasi/i, 30], [/susun|laporan|publikasi|diseminasi|penyajian/i, 21]];
    var lama = function (r) { if (r[1] && r[2] && r[2] >= r[1]) return Math.round((keTgl(r[2]) - keTgl(r[1])) / 864e5) + 1; for (var i = 0; i < DUR.length; i++) if (DUR[i][0].test(r[0])) return DUR[i][1]; return 14; };
    var m = UI.modal({ judul: 'Susun Jadwal Otomatis', ikon: 'calendar', warna: 'lavender', lebar: true,
      isi: '<form class="form" id="f-susun">' + F.input('mulai', 'Tanggal mulai tahapan pertama', awal, { tipe: 'date' }) +
        '<div class="field"><label>Lama tiap tahapan (hari kalender)</label><div class="susun-daftar">' + rows.map(function (r, i) { return '<div class="baris" style="flex-wrap:nowrap"><span class="no-bulat">' + (i + 1) + '</span><span style="flex:1;min-width:0">' + e(r[0]) + '</span><input class="input" style="width:90px" type="number" min="1" max="366" name="d' + i + '" value="' + lama(r) + '" aria-label="Lama ' + e(r[0]) + ' (hari)"><span class="redup kecil">hari</span></div>'; }).join('') + '</div>' +
        '<div class="bantu">Tahapan disusun berurutan: tahapan berikutnya dimulai sehari setelah tahapan sebelumnya selesai. Tanggal dapat disesuaikan lagi setelahnya.</div></div>' +
        '<label class="cek"><input type="checkbox" name="tumpang" checked> <span>Pemeriksaan/validasi berjalan bersamaan dengan pengumpulan data (mulai di pertengahan pengumpulan)</span></label></form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('check') + 'Terapkan jadwal</button>' });
    $('[data-ok]', m.el).onclick = function () {
      var v = UI.bacaForm($('#f-susun', m.el)); if (!v.mulai) return UI.toast('peringatan', 'Tanggal mulai kosong', 'Pilih tanggal mulai tahapan pertama.');
      var geser = function (t, n) { var d = keTgl(t); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
      var kursor = v.mulai, hasil = [], ikut = null;
      rows.forEach(function (r, i) {
        var n = Math.max(1, Math.min(366, Number(v['d' + i]) || 14)), mulai = kursor;
        if (v.tumpang && ikut && /periksa|validasi/i.test(r[0])) mulai = geser(ikut[0], Math.floor(ikut[1] / 2));
        var selesai = geser(mulai, n - 1); hasil.push([r[0], [], mulai, selesai]);
        if (/kumpul|lapang|pendataan|kompilasi/i.test(r[0])) ikut = [mulai, n];
        var berikut = geser(selesai, 1); if (berikut > kursor) kursor = berikut;
      });
      $('.jdw-g', wadah).querySelectorAll('.jdw-r').forEach(function (x) { x.remove(); });
      $('.jdw-g', wadah).insertAdjacentHTML('beforeend', hasil.map(function (r) { return KakDok.barisJadwal(r, true); }).join(''));
      m.tutup(); segar();
      var akhir = hasil[hasil.length - 1][3]; if (akhir.slice(0, 4) > String(Number(KakDok._tahun) || th)) UI.toast('peringatan', 'Melewati tahun anggaran', 'Tahapan terakhir selesai ' + tglPanjang(akhir) + '. Perpendek lama tahapan.');
      else UI.toast('sukses', 'Jadwal disusun', hasil.length + ' tahapan, ' + tglPanjang(hasil[0][2]) + ' s.d. ' + tglPanjang(akhir) + '. Jangan lupa Simpan.');
    };
  },
  kumpul: function (el) {                                      // baca seluruh isian dari DOM
    var isi = {};
    $$('[data-k]', el).forEach(function (x) { isi[x.dataset.k] = x.value; });
    $$('[data-jadwal]', el).forEach(function (j) {
      isi[j.dataset.jadwal] = $$('.jdw-r', j).map(function (r) {
        var mulai = $('[data-jdw-mulai]', r).value, selesai = $('[data-jdw-selesai]', r).value, baris = [$('[data-jdw-nama]', r).value.trim(), $$('.jdw-c.on', r).map(function (c) { return Number(c.dataset.bln); })];
        if (mulai || selesai) baris.push(mulai, selesai); return baris;
      }).filter(function (r) { return r[0]; });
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

/* =============== Impor Word: baca tabel .docx (template isian SIPANDU atau format KAK resmi yang sudah diisi), petakan ke isian, tinjau dulu sebelum dipakai */
var KakImpor = {
  W: 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  PETUNJUK: ["namaopdpenyelenggarakegiatanstatistiksektoral", "bidangatauunitkerjayangbertanggungjawabterhadapp", "namarealisasikegiatanstatistiksektoralyangdilaks", "namaprogrammengikutinomenklatursipdsamadenganrka", "namakegiatansebagaimanatercantumdalamrkadpaopd", "namasubkegiatansebagaimanatercantumdalamrkadpaop", "memuatindikatordantargetkinerjasasaranprogramkeg", "menguraikangambaranumumkondisidanpermasalahanyan", "memuatperaturanperundangundanganyangmenjadilanda", "menjelaskanmaksuddiselenggarakannyakegiatanstati", "menguraikanhasilspesifikyangingindicapaisecarate", "menjelaskansasaranyangingindicapaimelaluipenyele", "menjelaskanprodukkonkretyangdihasilkansepertiada", "menjelaskanmanfaatdanpemanfaatandatayangdihasilk", "memuatindikatordantargetoutputkegiatanstatistiks", "menjelaskanpihakyangmemperolehmanfaatdarihasilke", "menjelaskansumberpendanaannilaipaguanggarankompo", "menguraikanpersonelyangterlibatpembagiantugastan", "menjelaskankebutuhansaranapendukungsepertikuesio", "menjelaskanlokasipelaksanaankegiatancakupanwilay", "mengidentifikasiopdinstansiataupihaklainyangterl", "menjelaskanbatasansubstansikegiatanjenisdatayang", "menguraikandatadasaryangtelahtersediasumberdatai", "menjelaskanpendekatanteknispenyelenggaraanstatis", "menjelaskantahapansecarasistematisaidentifikasik", "menjelaskanmetodepemeriksaanvalidasipengolahanta", "menjelaskanlangkahpenjaminankualitasdatatermasuk", "menjelaskanpenyusunanmetadatastatistikdokumentas", "menyusunjadwalberdasarkantahapankegiatanstatisti", "menjelaskanjangkawaktuyangdibutuhkanuntukmenyele", "menjelaskanspesifikasiteknispelaksanaankegiatans", "menjelaskantargetvolumekegiatansecarakuantitatif", "memuatpernyataanbahwakakdisusunsebagaipedomanope", "mencantumkannamaopdkepalaperangkatdaerahjabatann", "memuattempatdantanggalpenyusunantandatangankepal"],            // awal teks petunjuk pada format resmi (bukan isi, diabaikan)
  ALIAS: { unit_kerja: ['bidang unit kerja', 'unit kerja', 'bidang'], aksi: ['aksi kegiatan', 'aksi'], program: ['nama program', 'program'], kegiatan: ['nama kegiatan', 'kegiatan'],
    sub_kegiatan: ['nama subkegiatan', 'nama sub kegiatan', 'subkegiatan', 'sub kegiatan'], kode_sub: ['kode subkegiatan', 'kode sub kegiatan', 'kode rekening subkegiatan'],
    tahun_anggaran: ['tahun anggaran'], tahun_susun: ['tahun penyusunan'], latar_belakang: ['latar belakang'], dasar_hukum: ['dasar hukum'], maksud: ['maksud'], tujuan: ['tujuan'],
    sasaran: ['sasaran kegiatan', 'sasaran'], output: ['output keluaran', 'output'], outcome: ['outcome hasil manfaat', 'outcome'], penerima_manfaat: ['penerima manfaat'],
    sumber_dana: ['sumber dana'], pagu: ['pagu anggaran rp', 'pagu anggaran', 'pagu'], anggaran: ['rincian rasionalisasi anggaran', 'anggaran'], sdm: ['sumber daya manusia', 'sdm'],
    peralatan: ['peralatan material dan instrumen', 'peralatan'], lokasi: ['lokasi lokus kegiatan', 'lokasi kegiatan', 'lokasi'], pihak_terkait: ['perangkat daerah pihak terkait', 'pihak terkait'],
    ruang_lingkup: ['ruang lingkup kegiatan', 'ruang lingkup'], ketersediaan_data: ['ketersediaan dan sumber data'], metode_jenis: ['jenis metode'], metode: ['uraian metode alasan pemilihan', 'metode pelaksanaan', 'uraian metode'],
    tahapan: ['tahapan pelaksanaan kegiatan', 'tahapan pelaksanaan'], pengolahan: ['pengolahan dan analisis data'], kualitas: ['pengendalian kualitas data'], metadata: ['pengelolaan metadata dan diseminasi'],
    lama: ['lama pelaksanaan'], spesifikasi: ['spesifikasi teknis'], volume: ['volume pekerjaan'], penutup: ['penutup'], tempat: ['tempat penyusunan'], tanggal: ['tanggal penyusunan'],
    kepala_jabatan: ['jabatan kepala perangkat daerah'], kepala_nama: ['nama kepala perangkat daerah'], kepala_pangkat: ['pangkat golongan kepala'], kepala_nip: ['nip kepala perangkat daerah'],
    pptk_nama: ['nama pptk penanggung jawab', 'nama pptk'], pptk_pangkat: ['pangkat golongan pptk'], pptk_nip: ['nip pptk'] },
  norm: function (x) { return String(x || '').toLowerCase().replace(/\*/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); },
  rapat: function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9]/g, ''); },
  /* ambil satu berkas dari arsip zip (docx) tanpa pustaka: direktori pusat → data lokal → inflate */
  bukaZip: function (buf, nama) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), i = u8.length - 22, td = new TextDecoder();
    for (; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) break;
    if (i < 0 || dv.getUint32(i, true) !== 0x06054b50) return Promise.reject(new Error('Berkas bukan dokumen Word (.docx). Bila berformat .doc lama, buka di Word lalu Simpan Sebagai .docx.'));
    var n = dv.getUint16(i + 10, true), off = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) {
      var met = dv.getUint16(off + 10, true), cs = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), xl = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
      if (td.decode(u8.subarray(off + 46, off + 46 + nl)) === nama) {
        var mulai = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), data = u8.subarray(mulai, mulai + cs);
        if (met === 0) return Promise.resolve(td.decode(data));
        if (met !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Peramban ini belum mendukung pembacaan .docx. Gunakan Chrome, Edge, atau Firefox versi terbaru.'));
        return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      }
      off += 46 + nl + xl + cl;
    }
    return Promise.reject(new Error('Isi dokumen Word tidak ditemukan. Pastikan berkas .docx tidak rusak.'));
  },
  anak: function (el, nama) { var out = []; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === nama) out.push(c); return out; },
  teksSel: function (tc) {                                     // teks sel; paragraf = baris; penomoran Word diberi "1." agar daftar tetap rapi
    var baris = [], nomor = {};
    KakImpor.anak(tc, 'p').forEach(function (p) {
      var t = '', it = document.createTreeWalker(p, NodeFilter.SHOW_ELEMENT), x;
      while ((x = it.nextNode())) { if (x.localName === 't') t += x.textContent; else if (x.localName === 'tab') t += ' '; else if (x.localName === 'br' || x.localName === 'cr') t += '\n'; }
      var np = p.getElementsByTagNameNS(KakImpor.W, 'numPr')[0];
      if (np && t.trim() && !/^\s*([0-9]+|[a-z])[.)]\s/i.test(t)) {
        var idEl = np.getElementsByTagNameNS(KakImpor.W, 'numId')[0], lvEl = np.getElementsByTagNameNS(KakImpor.W, 'ilvl')[0];
        var kunci = (idEl ? idEl.getAttributeNS(KakImpor.W, 'val') : '') + ':' + (lvEl ? lvEl.getAttributeNS(KakImpor.W, 'val') : '0');
        nomor[kunci] = (nomor[kunci] || 0) + 1; t = nomor[kunci] + '. ' + t.trim();
      }
      baris.push(t.replace(/[  ]+$/g, ''));
    });
    return baris.join('\n').replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n');
  },
  tabel: function (xml) {                                      // semua tabel (termasuk tabel di dalam sel) → [[sel, …], …]
    var doc = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.prototype.map.call(doc.getElementsByTagNameNS(KakImpor.W, 'tbl'), function (tb) {
      return KakImpor.anak(tb, 'tr').map(function (tr) { return KakImpor.anak(tr, 'tc').map(KakImpor.teksSel); });
    });
  },
  tanggal: function (x) {                                      // 31/01/2027 · 2027-01-31 · 31 Januari 2027 · 31 Jan 2027 → yyyy-mm-dd
    x = String(x || '').trim(); var m, pad = function (n) { return ('0' + n).slice(-2); };
    if ((m = x.match(/(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + '-' + pad(m[2]) + '-' + pad(m[3]);
    if ((m = x.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/))) return m[3] + '-' + pad(m[2]) + '-' + pad(m[1]);
    if ((m = x.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/))) { var b = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'].indexOf(m[2].slice(0, 3).replace('may', 'mei').replace('aug', 'agu').replace('oct', 'okt').replace('dec', 'des')); if (b >= 0) return m[3] + '-' + pad(b + 1) + '-' + pad(m[1]); }
    return '';
  },
  bukanIsi: function (v) {                                     // petunjuk bawaan format resmi, sel kosong, atau titik-titik
    var r = KakImpor.rapat(v); if (!r || /^[.…_\-]+$/.test(String(v).trim())) return true;
    return KakImpor.PETUNJUK.some(function (p) { return p && r.indexOf(p.slice(0, 40)) === 0; });
  },
  buangPetunjuk: function (v) {                                // petunjuk resmi diikuti isi pengguna → ambil isinya saja
    var baris = String(v).split('\n');
    if (baris.length > 1 && KakImpor.bukanIsi(baris[0])) return baris.slice(1).join('\n').trim();
    return KakImpor.bukanIsi(v) ? '' : String(v).trim();
  },
  nilai: function (f, v) {                                     // sesuaikan dengan jenis isian
    v = String(v || '').trim(); if (!v) return '';
    if (f.jenis === 'angka') { var a = v.replace(/,\d{1,2}$/, '').replace(/[^\d]/g, ''); return f.k === 'tahun_anggaran' || f.k === 'tahun_susun' ? (v.match(/\b(20\d\d)\b/) || [])[1] || '' : a; }
    if (f.jenis === 'tanggal') return KakImpor.tanggal(v);
    if (f.jenis.indexOf('pilih:') === 0) { var o = f.jenis.slice(6).split('|'), r = KakImpor.rapat(v); return o.filter(function (x) { return r.indexOf(KakImpor.rapat(x)) >= 0; })[0] || o.filter(function (x) { return r.indexOf(KakImpor.rapat(x.split(' ')[0])) >= 0; })[0] || ''; }
    if (f.jenis === 'teks') return v.replace(/\s*\n\s*/g, ' ');
    return v;
  },
  jadwal: function (rows) {                                    // tabel Tahapan | Mulai | Selesai, atau Tahapan | Jan … Des (tanda X)
    var kepala = rows[0].map(KakImpor.norm), iT = kepala.findIndex(function (h) { return /tahap|kegiatan|uraian/.test(h); });
    if (iT < 0) return null;
    var iM = kepala.findIndex(function (h) { return /mulai|awal/.test(h); }), iS = kepala.findIndex(function (h) { return /selesai|akhir/.test(h); });
    var BL = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'], iB = BL.map(function (b) { return kepala.findIndex(function (h) { return h.slice(0, 3) === b || (b === 'agu' && h.slice(0, 3) === 'agt'); }); });
    var adaBln = iB.filter(function (x) { return x >= 0; }).length >= 6;
    if (iM < 0 && iS < 0 && !adaBln) return null;
    var out = rows.slice(1).map(function (r) {
      var nama = String(r[iT] || '').replace(/\s*\n\s*/g, ' ').trim(); if (!nama || /^\d+$/.test(nama)) return null;
      var mulai = iM >= 0 ? KakImpor.tanggal(r[iM]) : '', selesai = iS >= 0 ? KakImpor.tanggal(r[iS]) : '';
      if (mulai && selesai) return [nama, KakDok.bulanRentang(mulai, selesai, KakDok._tahun), mulai, selesai];
      return [nama, adaBln ? iB.map(function (x, b) { return x >= 0 && String(r[x] || '').trim() ? b + 1 : 0; }).filter(Boolean) : []];
    }).filter(Boolean);
    return out.length ? out : null;
  },
  /* baca berkas → { hasil: {kunci: nilai}, sumber: {kunci: label di Word}, jenis } */
  baca: function (file) {
    return file.arrayBuffer().then(function (buf) { return KakImpor.bukaZip(buf, 'word/document.xml'); }).then(function (xml) {
      var m = KakDok.isian(), daftarAlias = [], hasil = {}, sumber = {}, jenis = 'Format KAK (cocok berdasarkan nama isian)';
      Object.keys(KakImpor.ALIAS).forEach(function (k) { KakImpor.ALIAS[k].forEach(function (a) { daftarAlias.push([a, k]); }); });
      daftarAlias.sort(function (a, b) { return b[0].length - a[0].length; });
      var cocokLabel = function (lbl, bab) {
        var n = KakImpor.norm(String(lbl).split('\n')[0]); if (!n) return '';
        if (n === 'indikator dan target kinerja') return /identitas/i.test(bab) ? 'indikator_kinerja' : 'indikator_output';
        var x = daftarAlias.filter(function (a) { return n === a[0]; })[0] || daftarAlias.filter(function (a) { return a[0].length > 5 && n.indexOf(a[0]) === 0; })[0];
        return x ? x[1] : '';
      };
      var pasang = function (k, v, lbl) { if (!m[k] || hasil[k] !== undefined) return; var val = KakImpor.nilai(m[k], v); if (val) { hasil[k] = val; sumber[k] = lbl; } };
      KakImpor.tabel(xml).forEach(function (rows) {
        if (!rows.length) return;
        var jd = KakImpor.jadwal(rows); if (jd) { if (!hasil.jadwal_tabel) { hasil.jadwal_tabel = jd; sumber.jadwal_tabel = 'Tabel jadwal (' + jd.length + ' tahapan)'; } return; }
        var bab = '';
        rows.forEach(function (c) {
          if (c.length < 2) { bab = c[0] || bab; return; }
          if (c.every(function (x) { return x === c[0]; })) { bab = c[0]; return; }           // baris judul bab (sel digabung)
          var kunciKode = KakImpor.norm(c[0]).replace(/ /g, '_');
          if (m[kunciKode] && c.length >= 3) { pasang(kunciKode, KakImpor.buangPetunjuk(c[c.length - 1]), String(c[1]).split('\n')[0].replace(/\s*\*$/, '')); jenis = 'Template isian SIPANDU (kode isian)'; return; }
          var lbl = c.length >= 3 ? c[1] : c[0], v = c[c.length - 1], k = cocokLabel(lbl, bab);
          if (!k && c.length >= 3) { k = cocokLabel(c[0], bab); }
          if (!k) return;
          var isiV = KakImpor.buangPetunjuk(v);
          if (k === 'anggaran' && isiV) {                                                     // format resmi: satu sel anggaran memuat sumber dana & pagu
            var sd = isiV.match(/sumber\s*dana\s*[:\-]\s*([^\n;]+)/i), pg = isiV.match(/pagu[^\n:]*[:\-]\s*(?:rp\.?\s*)?([\d.,]+)/i);
            if (sd) pasang('sumber_dana', sd[1], lbl); if (pg) pasang('pagu', pg[1], lbl);
          }
          if (k === 'metode' && isiV) pasang('metode_jenis', isiV, lbl);
          pasang(k, isiV, String(lbl).split('\n')[0]);
        });
      });
      return { hasil: hasil, sumber: sumber, jenis: jenis };
    });
  },
  /* tampilkan hasil pemetaan; hanya yang dicentang dimasukkan ke formulir (belum disimpan) */
  tinjau: function (r, isiLama, pakai) {
    var m = KakDok.isian(), kunci = Object.keys(m).filter(function (k) { return r.hasil[k] !== undefined; });
    if (!kunci.length) return UI.alert({ jenis: 'peringatan', judul: 'Tidak ada isian yang terbaca', teks: 'Pastikan berkas memakai Template Isian KAK SIPANDU atau tabel Format KAK, dan kolom isi sudah diketik.' });
    var pratinjau = function (k) { var v = r.hasil[k]; if (Array.isArray(v)) return v.map(function (x) { return '• ' + x[0] + (x[2] ? ' (' + tglPendek(x[2]) + ' – ' + tglPendek(x[3]) + ')' : x[1].length ? ' (' + x[1].map(function (b) { return BLN[b - 1]; }).join(', ') + ')' : ''); }).join('\n');
      return m[k].jenis === 'tanggal' ? tglPanjang(v) : m[k].k === 'pagu' ? 'Rp ' + angka(v) : String(v).length > 260 ? String(v).slice(0, 260) + '…' : v; };
    var wajibKosong = Object.keys(m).filter(function (k) { return m[k].wajib && r.hasil[k] === undefined && !KakDok.terisi(isiLama[k]); });
    var m2 = UI.modal({ judul: 'Tinjau Hasil Impor Word', ikon: 'import', warna: 'mint', lebar: true,
      isi: '<div class="impor-kak"><div class="baris" style="margin-bottom:10px"><span class="pill p-hijau">' + kunci.length + ' isian terbaca</span><span class="pill k">' + e(r.jenis) + '</span>' + (wajibKosong.length ? '<span class="pill p-kuning">' + wajibKosong.length + ' isian wajib belum ada di berkas</span>' : '') + '</div>' +
        '<p class="redup kecil" style="margin:0 0 10px">Periksa setiap nilai. Hilangkan centang pada isian yang tidak ingin dipakai. Isian bertanda <b class="kuning-teks">menimpa</b> akan menggantikan isi yang sudah ada.</p>' +
        '<div class="wadah"><table><thead><tr><th style="width:30px"><input type="checkbox" data-imp-semua checked aria-label="Pilih semua"></th><th style="width:30%">Isian SIPANDU</th><th>Nilai dari Word</th></tr></thead><tbody>' +
        kunci.map(function (k) { var ada = KakDok.terisi(isiLama[k]) && JSON.stringify(isiLama[k]) !== JSON.stringify(r.hasil[k]);
          return '<tr><td><input type="checkbox" data-imp="' + k + '" checked aria-label="Pakai ' + e(m[k].label) + '"></td><td><b>' + e(m[k].label) + '</b><div class="redup kecil">' + e(r.sumber[k] || '') + '</div>' + (ada ? '<div class="beda">menimpa isi lama</div>' : '') + '</td><td class="nilai">' + e(pratinjau(k)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (wajibKosong.length ? '<p class="kecil" style="margin:10px 0 0"><b>Belum ada di berkas:</b> ' + wajibKosong.map(function (k) { return e(m[k].label); }).join(', ') + '. Lengkapi langsung di formulir.</p>' : '') + '</div>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('check') + 'Masukkan ke formulir</button>' });
    $('[data-imp-semua]', m2.el).onchange = function () { var on = this.checked; $$('[data-imp]', m2.el).forEach(function (x) { x.checked = on; }); };
    $('[data-ok]', m2.el).onclick = function () {
      var dipakai = {}; $$('[data-imp]:checked', m2.el).forEach(function (x) { dipakai[x.dataset.imp] = r.hasil[x.dataset.imp]; });
      if (!Object.keys(dipakai).length) return UI.toast('peringatan', 'Tidak ada yang dipilih', 'Centang minimal satu isian.');
      m2.tutup(); pakai(dipakai);
    };
  },
  mulai: function (isiLama, pakai) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      if (f.size > 15 * 1024 * 1024) return UI.toast('peringatan', 'Berkas terlalu besar', 'Maksimal 15 MB.');
      var ov = UI.memuat('Membaca ' + f.name + '…');
      KakImpor.baca(f).then(function (r) { ov.selesai(); KakImpor.tinjau(r, isiLama, pakai); }, function (er) { ov.selesai(); UI.alert({ jenis: 'galat', judul: 'Berkas tidak dapat dibaca', teks: er.message || String(er) }); });
    };
    inp.click();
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
    KakDok._tahun = isi.tahun_anggaran || Sesi.boot.app.tahun;
    var hitungTab = function (t) { var w = [], ok = 0; t.bagian.forEach(function (b) { b.isian.forEach(function (f) { if (f[3]) { w.push(f[0]); if (KakDok.terisi(isi[f[0]])) ok++; } }); }); return { ok: ok, n: w.length }; };
    var lengkap = function () { var w = Object.keys(m).filter(function (k) { return m[k].wajib; }); return Math.round(w.filter(function (k) { return KakDok.terisi(isi[k]); }).length / w.length * 100); };
    var pct = lengkap();
    var kepala = '<div class="kartu kak-kepala"><div class="cincin" style="--p:' + pct + '" data-cincin><b>' + pct + '%</b></div><div class="kak-judul"><div class="kecil redup">' + e(d.opd_nama || d.opd) + (d.kode_sub ? ' · ' + e(d.kode_sub) : '') + '</div>' +
      '<h2 data-judul-kak>' + e(isi.kegiatan || d.nama_sub) + '</h2><div class="baris kecil">' + (d.status === 'SUBMIT' ? '<span class="pill p-navy k">Submit</span>' : '<span class="pill k">Draf</span>') + '<span data-tip="Lampu evaluasi desk (checklist kesiapan) di halaman Desk KAK">' + Label.lampu(d.lampu) + '</span>' +
      '<span class="redup" data-status-simpan>' + (d.diperbarui ? 'Tersimpan ' + e(waktuLalu(d.diperbarui)) : 'Belum disimpan') + '</span></div></div>' +
      '<div class="kak-aksi"><a class="btn hantu" href="#/kak">' + I('chevL') + 'Daftar KAK</a><button class="btn hantu" data-aksi="contoh-kak" data-tip="Contoh KAK terisi: Kompilasi Data Kejadian Bencana 2027 (BPBD)">' + I('eye') + 'Contoh</button><button class="btn" data-aksi="word">' + I('download') + 'Word</button><button class="btn" data-aksi="cetak">' + I('printer') + 'Pratinjau & PDF</button>' +
      (boleh ? '<button class="btn" data-aksi="impor-word" data-tip="Isi formulir dari berkas Word (Template Isian KAK atau Format KAK yang sudah diisi). Hasilnya ditinjau dulu sebelum dipakai.">' + I('import') + 'Impor Word</button><button class="btn utama" data-aksi="simpan">' + I('save') + 'Simpan</button>' : '') + '</div></div>';
    var tabs = '<div class="kak-tab" role="tablist">' + fmt.map(function (t, i) {
      var c = hitungTab(t);
      return '<button role="tab" data-tab="' + t.id + '" class="' + (st.tab === t.id ? 'aktif' : '') + '" aria-selected="' + (st.tab === t.id) + '"><span class="no">' + (c.ok === c.n && c.n ? I('check', 'kecil') : i + 1) + '</span><span class="tl">' + e(t.label) + '<small data-hit="' + t.id + '">' + c.ok + '/' + c.n + ' wajib</small></span></button>';
    }).join('') + '</div>';
    var panel = fmt.map(function (t, i) {
      return '<section class="kak-panel" data-panel="' + t.id + '"' + (st.tab === t.id ? '' : ' hidden') + '>' + t.bagian.map(function (b) {
        var kelas = /KEPALA/.test(b.bab) ? ' pengesahan-kepala' : /PPTK/.test(b.bab) ? ' pengesahan-pptk' : '';
        var ket = /KEPALA/.test(b.bab) ? 'Pejabat yang menandatangani kolom "Mengesahkan".' : /PPTK/.test(b.bab) ? 'Pejabat Pelaksana Teknis Kegiatan yang menandatangani kolom "Disusun oleh".' : '';
        return '<div class="kartu kak-bab' + kelas + '"><h3 class="bab">' + e(b.bab.replace(/^PENGESAHAN · /, 'PENGESAHAN — ')) + (ket ? '<small>' + ket + '</small>' : '') + '</h3>' +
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
    ctx.on('input', '[data-jdw-mulai],[data-jdw-selesai]', function (ev, x) { KakDok.segarBaris(x.closest('.jdw-r')); segar(); });
    ctx.on('click', '[data-jdw-susun]', function (ev, b) { KakDok.susun(b.closest('[data-jadwal]'), segar); });
    ctx.on('click', '[data-jdw-lama]', function () {
      var t = KakDok.teksLama(KakDok.kumpul(ctx.el).jadwal_tabel || []), x = $('[data-k="lama"]', ctx.el);
      if (!t) return UI.toast('peringatan', 'Tanggal belum diisi', 'Isi tanggal mulai dan selesai tahapan terlebih dahulu.');
      if (x) { x.value = t; segar(); } UI.toast('sukses', 'Lama pelaksanaan diisi', t);
    });
    ctx.on('click', '.jdw-c', function (ev, b) { if (b.closest('.jdw-r.bertanggal')) return; var on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); segar(); });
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
    ctx.aksi('impor-word', function () {
      KakImpor.mulai(KakDok.kumpul(ctx.el), function (baru) {
        st.isi = Object.assign(KakDok.kumpul(ctx.el), baru); st.ubah = true; st.impor = Object.keys(baru).length;
        Router.tampilkan({ diam: true, tetapGulir: true });
      });
    });
    ctx.aksi('contoh-kak', function () { BerkasKAK.lihat(); });
    ctx.aksi('word', function () { KakDok.cetak(d, KakDok.kumpul(ctx.el), true); });
    KakDok.simpanAktif = boleh ? simpanKak : null;
    ctx.nanti(function () {
      if (!st.ubah) return; var s2 = $('[data-status-simpan]', ctx.el); if (s2) { s2.textContent = 'Ada perubahan belum disimpan'; s2.className = 'kuning-teks'; }
      if (st.impor) { UI.toast('sukses', st.impor + ' isian dimasukkan dari Word', 'Periksa setiap tab, lalu klik Simpan.'); st.impor = 0; }
    });
    ctx.nanti(function () { $$('textarea.tumbuh', ctx.el).forEach(function (x) { x.style.height = 'auto'; x.style.height = Math.max(x.scrollHeight, 76) + 'px'; }); });
    return '<div class="kak-dok">' + kepala + tabs + panel + '</div>';
  }
});

/* Ctrl+S menyimpan dokumen KAK yang sedang dibuka */
document.addEventListener('keydown', function (ev) {
  if ((ev.ctrlKey || ev.metaKey) && (ev.key === 's' || ev.key === 'S') && location.hash.indexOf('#/kakdok') === 0 && KakDok.simpanAktif) { ev.preventDefault(); KakDok.simpanAktif(); }
});
window.addEventListener('beforeunload', function (ev) { var st = HST.kakdok; if (st && st.ubah && location.hash.indexOf('#/kakdok') === 0) { ev.preventDefault(); ev.returnValue = ''; } });
