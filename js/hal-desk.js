/* hal-desk.js — Modul A: Desk KAK (tab Usulan/Proses/Selesai, kemajuan, jadwal, hapus/usul hapus, Ingatkan OPD) dan Modul C: Romantik (pertanyaan awal, tahap persiapan dokumen, jadwal dari KAK). */
'use strict';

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
function petugasKah() { return Sesi.me && (Sesi.me.peran === 'SUPER_ADMIN' || Sesi.me.peran === 'PIC'); }

/* =============== Hapus / usul hapus (dipakai Desk KAK & Romantik).
   Admin & Super Admin: konfirmasi lalu terhapus. Pengelola Data OPD: tulis alasan → diajukan ke admin. */
var HapusUsul = {
  klik: function (o) {                                       // o: { pre: 'kak'|'rom', id, judul, label, usul, oleh, ts }
    if (petugasKah()) {
      if (o.usul) return HapusUsul.putuskan(o);
      return UI.konfirmasi({ judul: 'Hapus ' + o.label + '?', teks: '"' + o.judul + '" akan dihapus dari daftar.' + (o.tambah || ''), ya: 'Hapus', bahaya: true, ikon: 'trash' })
        .then(function (y) { if (y) simpan(o.pre + '.hapus', { id: o.id }, { sukses: o.label.charAt(0).toUpperCase() + o.label.slice(1) + ' dihapus' }); });
    }
    if (o.usul) return UI.alert({ jenis: 'info', judul: 'Usul hapus sedang ditinjau', teks: 'Anda sudah mengusulkan penghapusan "' + o.judul + '". Admin akan menyetujui atau menolaknya.' });
    var m = UI.modal({ judul: 'Usulkan penghapusan', ikon: 'trash', warna: 'peach', isi: '<form class="form" id="f-usul-hapus"><p class="redup" style="margin:0">Pengelola Data tidak menghapus langsung. Usulan Anda dikirim ke Admin/Super Admin untuk disetujui.</p>' +
      '<div class="pill p-lavender" style="justify-self:start;max-width:100%;white-space:normal">' + I(o.pre === 'kak' ? 'clipboard' : 'badge') + e(o.judul) + '</div>' +
      F.area('alasan', 'Alasan penghapusan', '', { wajib: true, baris: 3, ph: 'mis. Kegiatan dibatalkan / tergabung dengan kegiatan lain / salah input' }) + '</form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn bahaya" data-ok>' + I('send') + 'Ajukan usul hapus</button>' });
    var kirim = function () {
      var fm = $('#f-usul-hapus', m.el), v = UI.bacaForm(fm);
      if (String(v.alasan || '').trim().length < 5) return UI.tandaiGalat(fm, { alasan: 'Tulis alasan penghapusan (minimal 5 karakter).' });
      simpan(o.pre + '.usulHapus', { id: o.id, alasan: v.alasan.trim() }, { form: fm, popup: true, sukses: 'Usul hapus terkirim', teks: 'Admin akan meninjau usulan Anda.' }).then(function () { m.tutup(); }, function () { });
    };
    $('[data-ok]', m.el).onclick = kirim;
  },
  putuskan: function (o) {
    var m = UI.modal({ judul: 'Usul hapus dari OPD', ikon: 'trash', warna: 'peach', isi: '<div class="usul-hapus-box"><b>' + e(o.judul) + '</b><p>' + e(o.usul) + '</p><small>' + e(o.oleh || 'Pengelola Data') + (o.ts ? ' · ' + e(waktuLalu(o.ts)) : '') + '</small></div>' +
      '<form class="form" id="f-putus" style="margin-top:14px">' + F.input('catatan', 'Catatan bila ditolak (opsional)', '', { ph: 'mis. Kegiatan masih tercantum di DPA' }) + '</form>',
      kaki: '<button class="btn" data-tutup>Nanti</button><button class="btn" data-tolak>' + I('x') + 'Tolak</button><button class="btn bahaya" data-setuju>' + I('trash') + 'Setujui & hapus</button>' });
    $('[data-tolak]', m.el).onclick = function () { simpan(o.pre + '.tolakHapus', { id: o.id, catatan: UI.bacaForm($('#f-putus', m.el)).catatan }, { sukses: 'Usul hapus ditolak', teks: 'OPD menerima pemberitahuan.' }).then(function () { m.tutup(); }, function () { }); };
    $('[data-setuju]', m.el).onclick = function () { simpan(o.pre + '.hapus', { id: o.id }, { sukses: 'Usul hapus disetujui', teks: '"' + o.judul + '" dihapus.' }).then(function () { m.tutup(); }, function () { }); };
  },
  pita: function (o, pre) {                                   // pemberitahuan usul hapus di dalam kartu
    if (!o.usul_hapus) return '';
    return '<div class="usul-hapus-pita">' + I('trash') + '<div style="flex:1;min-width:0"><b>Diusulkan dihapus</b> oleh ' + e(o.usul_hapus_oleh || 'OPD') + (o.usul_hapus_ts ? ' · ' + e(waktuLalu(o.usul_hapus_ts)) : '') + '<div class="kecil">Alasan: ' + e(o.usul_hapus) + '</div></div>' +
      (petugasKah() ? '<button class="btn k" data-putus-hapus="' + e(o.id) + '" data-pre="' + pre + '">Tinjau</button>' : '<span class="pill k p-kuning">Menunggu admin</span>') + '</div>';
  }
};

/* =============== Desk KAK: tab Usulan · Proses · Selesai, kemajuan, jadwal, pengingat WhatsApp */
var DeskKAK = {
  UKURAN: [5, 10, 25, 50, 100],
  WARNA: ['#8B7FE8', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'],
  dasar: function () {
    return '<div class="kak-dasar">' + I('landmark') + '<span>Formulir KAK di SIPANDU merupakan <b>integrasi format KAK</b> sesuai petunjuk <b>Peraturan Bupati Kediri Nomor 12 Tahun 2024</b> dan <b>Buku Pedoman Penyusunan KAK Statistik Sektoral</b>. Isian dan cetak mengikuti kedua acuan tersebut.</span></div>';
  },
  progres: function (x) { return Math.max(0, Math.min(100, Number(x.kelengkapan) || 0)); },
  statusTeks: function (x) { return x.status === 'SUBMIT' ? 'sudah dikirim' : 'masih draf'; },
  progresBlok: function (x) {
    var p = DeskKAK.progres(x), kirim = x.status === 'SUBMIT';
    var langkah = [['Formulir dibuat', true], ['Isian ≥ 50%', p >= 50], ['Isian wajib lengkap', p >= 100], ['Dikirim ke walidata', kirim]];
    var n = langkah.filter(function (l) { return l[1]; }).length;
    return '<div class="kak-prog"><div class="kak-prog-h"><div><b>Kemajuan penyusunan KAK</b><div class="redup kecil">' + n + ' dari 4 tahap · kelengkapan isian wajib dokumen ' + p + '%</div></div><span class="kak-prog-n' + (kirim ? ' ok' : '') + '">' + (kirim ? I('check', 'kecil') : '') + p + '%</span></div>' +
      '<div class="kak-prog-bar" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100" aria-label="Kemajuan penyusunan KAK"><i style="width:' + p + '%"' + (kirim ? ' class="ok"' : '') + '></i></div>' +
      '<ol class="kak-prog-langkah">' + langkah.map(function (l) { return '<li class="' + (l[1] ? 'sudah' : '') + '"><span>' + (l[1] ? I('check', 'kecil') : '') + '</span>' + e(l[0]) + '</li>'; }).join('') + '</ol></div>';
  },
  jadwalBlok: function (x) {
    var rows = x.jadwal && x.jadwal.length ? x.jadwal : KakDok.JADWAL.map(function (n) { return [n, '', '']; }), ada = rows.some(function (r) { return r[1] && r[2]; });
    var isi = rows.map(function (r, i) {
      var st = KakDok.statusTahap(r[1], r[2]), dur = KakDok.durasi(r[1], r[2]);
      return '<div class="kjr-r" style="--w:' + DeskKAK.WARNA[i] + '"><span class="kjr-huruf">' + 'ABCDE'.charAt(i) + '</span><span class="kjr-n">' + e(r[0]) + '</span>' +
        '<span class="kjr-t">' + (r[1] ? e(KakDok.tglTeks(r[1])) + (r[2] ? ' – ' + e(KakDok.tglTeks(r[2])) : '') : '<i class="redup">belum dijadwalkan</i>') + '</span>' +
        '<span class="kjr-d">' + (dur ? dur + ' hari' : '') + '</span>' + (st[1] ? '<span class="pill k ' + st[0] + '">' + st[1] + '</span>' : '<span></span>') + '</div>';
    }).join('');
    KakDok._tahun = Sesi.boot.app.tahun;
    return '<div class="kak-jdw"><div class="kak-jdw-h"><div class="chip-ikon k lavender">' + I('calendar') + '</div><div style="flex:1"><b>Jadwal kegiatan</b><div class="redup kecil">Diambil dari bagian G. Jangka Waktu Pelaksanaan di dokumen KAK</div></div>' +
      '<a class="btn hantu k" href="#/kakdok?id=' + e(x.id) + '">' + I('pencil') + 'Ubah jadwal</a></div>' +
      (ada ? '<div class="kjr">' + isi + '</div><div class="kak-jdw-gantt">' + KakDok.gantt(rows.map(function (r) { return [r[0], [], r[1], r[2]]; })) + '</div>'
        : '<div class="kak-jdw-kosong">' + I('calendar') + '<span>Jadwal belum diisi. Buka dokumen KAK → tab <b>Waktu &amp; Volume</b>, lalu pilih tanggal tiap tahapan di kalender.</span></div>') + '</div>';
  },
  cekJeda: function (rows) {                                  // sama dengan CC.cekJedaJadwal di server
    var n = Number(K().kakJeda); if (!(n >= 0)) n = 5; if (!rows || !rows[0] || !rows[0][2] || !n) return '';
    var min = isoHari((function () { var d = keTgl(rows[0][2]); d.setDate(d.getDate() + n); return d; })());
    var salah = rows.slice(1).filter(function (r) { return r[1] && r[1] < min; });
    return salah.length ? 'Tahap ' + salah.map(function (r) { return r[0]; }).join(', ') + ' harus dimulai paling cepat ' + n + ' hari kalender setelah Perencanaan/Persiapan selesai (mulai ' + tglPanjang(min) + ' atau sesudahnya).' : '';
  },
  /* ---------- Ingatkan OPD: komponen seragam Ingatkan (inti.js) */
  ingatkan: function (o) {
    Ingatkan.buka({ jenis: 'KAK', opd: o.opd, id: o.id, judul: o.judul, ringkas: o.belumKak ? 'KAK belum dibuat' : 'kemajuan ' + o.progres + '% · ' + o.status, tplAwal: o.belumKak ? /belum/i : null,
      vars: { kegiatan: o.judul, progres: String(o.progres), status: o.status } });
  },
  isiPesan: function (t, v) { return Ingatkan.isiPesan(t, v); }
};

/* =============== MODUL A: DESK KAK */
Router.daftar('kak', {
  judul: 'Desk KAK', sub: function () { return 'Kerangka Acuan Kerja kegiatan statistik sektoral OPD' + Tip('**Usulan**: kegiatan dari Romantik yang belum punya KAK. **Proses**: KAK sedang disusun (draf). **Selesai**: KAK sudah dikirim ke walidata. Dokumen KAK disusun mengikuti Perbup Kediri 12/2024 dan Pedoman Penyusunan KAK Statistik Sektoral.'); }, cari: 'Cari kegiatan atau OPD…', kerangka: 'daftar',
  muat: function () { return [['kak.list', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, q = String(st.cari || '').toLowerCase(), r = d.ringkas, tulis = Sesi.bisaTulis(), petugas = petugasKah(), semua = Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD';
    st.draf = st.draf || {};
    if (ctx.q && ctx.q.tab && st.tabQ !== ctx.q.tab + (ctx.q.buka || '')) { st.tab = ctx.q.tab; st.tabQ = ctx.q.tab + (ctx.q.buka || ''); st.f = 'SEMUA'; if (ctx.q.buka) { st.buka = ctx.q.buka; st.halProses = st.halSelesai = 1; Router.sorot(ctx.q.buka); } }
    var cocok = function (t) { return !q || String(t).toLowerCase().indexOf(q) >= 0; };
    var usulan = (d.romantik || []).filter(function (x) { return cocok(x.judul + ' ' + x.opd); });
    var semuaRows = d.rows.filter(function (x) { return cocok(x.judul + ' ' + x.nama_sub + ' ' + x.opd + ' ' + x.kode_sub); });
    var URUT_KAK = { bawaan: ['Urutan bawaan', null], rendah: ['Kemajuan terendah', function (a, b) { return DeskKAK.progres(a) - DeskKAK.progres(b); }], tinggi: ['Kemajuan tertinggi', function (a, b) { return DeskKAK.progres(b) - DeskKAK.progres(a); }],
      baru: ['Terakhir diperbarui', function (a, b) { return String(b.diperbarui || '').localeCompare(String(a.diperbarui || '')); }], judul: ['Judul A–Z', function (a, b) { return String(a.judul || a.nama_sub || '').localeCompare(String(b.judul || b.nama_sub || '')); }] };
    var uKak = URUT_KAK[st.uKak] ? st.uKak : 'bawaan', urutkan = function (l) { return URUT_KAK[uKak][1] ? l.slice().sort(URUT_KAK[uKak][1]) : l; };
    var proses = urutkan(semuaRows.filter(function (x) { return x.status !== 'SUBMIT'; })), selesai = urutkan(semuaRows.filter(function (x) { return x.status === 'SUBMIT'; }));
    ctx.on('change', '[data-u-kak]', function (ev, x) { st.uKak = x.value; st.halProses = 1; st.halSelesai = 1; Router.segarkanDiam(); });
    var tab = st.tab || ((d.romantik || []).length ? 'usulan' : 'proses'); st.tab = tab;
    var f = st.f || 'SEMUA';
    var FILTER = { SEMUA: ['Semua', function () { return true; }], AWAL: ['Baru dimulai', function (x) { return DeskKAK.progres(x) < 50; }], SEBAGIAN: ['Sedang dilengkapi', function (x) { var p = DeskKAK.progres(x); return p >= 50 && p < 100; }],
      SIAP: ['Siap dikirim', function (x) { return DeskKAK.progres(x) >= 100; }], USUL: ['Usul hapus', function (x) { return !!x.usul_hapus; }] };
    if (!FILTER[f]) f = 'SEMUA';
    var stat = '<div class="grid g4 hp2">' + [['badge', 'lavender', 'Usulan Romantik', r.usulan || 0, 'usulan'], ['clipClock', 'peach', 'Dalam proses', r.proses || 0, 'proses'], ['checkCircle', 'mint', 'Selesai dikirim', r.submit || 0, 'selesai'], ['activity', 'sky', 'Rata-rata kemajuan', (r.rata || 0) + '%', '']]
      .map(function (x) { return '<' + (x[4] ? 'button data-ke-tab="' + x[4] + '"' : 'div') + ' class="kartu stat datar' + (x[4] ? ' klik' : '') + '"><div class="chip-ikon ' + x[1] + '">' + I(x[0]) + '</div><div><div class="label">' + x[2] + '</div><div class="nilai">' + x[3] + '</div></div></' + (x[4] ? 'button' : 'div') + '>'; }).join('') + '</div>';
    var tabs = '<div class="kak-tabs" role="tablist" aria-label="Tahap KAK">' + [['usulan', 'Usulan', 'badge', r.usulan || 0], ['proses', 'Proses', 'clipClock', r.proses || 0], ['selesai', 'Selesai', 'checkCircle', r.submit || 0]].map(function (t) {
      return '<button role="tab" aria-selected="' + (tab === t[0]) + '" class="' + (tab === t[0] ? 'aktif' : '') + '" data-tab-kak="' + t[0] + '">' + I(t[2]) + '<span>' + t[1] + '</span><span class="balon' + (t[3] ? '' : ' nol') + ' b-' + t[0] + '">' + t[3] + '</span></button>';
    }).join('') + '</div>';
    var tombolBaru = tulis ? '<button class="btn utama" data-aksi="baru">' + I('filePlus') + 'Buat Formulir KAK</button>' : '';
    var chip = function (k) { var n = proses.filter(FILTER[k][1]).length; return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f="' + k + '">' + FILTER[k][0] + ' <span class="n">(' + n + ')</span></button>'; };
    var alat = '<div class="baris kak-alat">' + (tab === 'proses' ? '<div class="chips">' + chip('SEMUA') + chip('AWAL') + chip('SEBAGIAN') + chip('SIAP') + (petugas && r.usulHapus ? chip('USUL') : '') + '</div>' :
      '<span class="redup kecil">' + (tab === 'usulan' ? 'Kegiatan yang sudah diusulkan di Romantik. Kegiatan lain di luar Romantik? Klik <b>Buat Formulir KAK</b>.' : 'KAK yang sudah dikirim ke walidata. Pengelola Data hanya dapat melihat; perubahan dilakukan Admin.') + '</span>') +
      '<span class="spasi"></span>' + (tab !== 'usulan' ? '<select class="select k" data-u-kak aria-label="Urutkan KAK">' + Object.keys(URUT_KAK).map(function (k) { return '<option value="' + k + '"' + (uKak === k ? ' selected' : '') + '>' + URUT_KAK[k][0] + '</option>'; }).join('') + '</select>' : '') + tombolBaru + '</div>';
    var hlOpsi = { ukuran: DeskKAK.UKURAN, simpan: 'sipandu_per_kak', bawaan: 10 };
    var ikonSub = ['chart', 'database', 'clipboard', 'layers', 'target', 'users'], daftar = '';
    if (tab === 'usulan') {
      var hu = Hal.potong(usulan, st, 'halUsulan', hlOpsi);
      daftar = usulan.length ? '<div class="kartu kak-rom"><div class="kak-rom-daftar">' + hu.rows.map(function (x) {
        return '<div class="kak-rom-it"><div class="chip-ikon k lavender">' + I('badge') + '</div><div style="flex:1;min-width:0"><b>' + e(x.judul) + '</b><div class="redup kecil">' + (semua ? e(x.opd) + ' · ' : '') + e(x.cara || '-') + (x.tanggal_rencana ? ' · perencanaan ' + e(tglPanjang(x.tanggal_rencana)) : x.tanggal_lapangan ? ' · turun lapangan ' + e(tglPanjang(x.tanggal_lapangan)) : '') + '</div></div>' +
          (petugas ? Ingatkan.tombol('data-ingat-rom="' + e(x.id) + '" data-tip="Kirim pengingat WhatsApp ke pengelola data OPD"', 'Ingatkan', true) : '') +
          (tulis ? '<button class="btn utama k" data-kak-rom="' + e(x.id) + '">' + I('plus') + 'Tambah KAK</button>' : '') + '</div>';
      }).join('') + '</div>' + Hal.kaki(hu, 'usulan') + '</div>'
        : '<div class="kartu">' + UI.kosong('ok', (d.romantik || []).length ? 'Tidak ada yang cocok' : 'Semua usulan Romantik sudah ber-KAK', (d.romantik || []).length ? 'Ubah kata pencarian.' : 'Kegiatan Romantik yang belum memiliki KAK akan muncul di sini. Untuk kegiatan lain di luar Romantik, klik Buat Formulir KAK.', tombolBaru) + '</div>';
    } else {
      var sumber = tab === 'proses' ? proses.filter(FILTER[f][1]) : selesai, hk = Hal.potong(sumber, st, tab === 'proses' ? 'halProses' : 'halSelesai', hlOpsi);
      daftar = sumber.length ? hk.rows.map(function (x, i) {
        var buka = st.buka === x.id, dr = st.draf[x.id] || {}, p = DeskKAK.progres(x), boleh = tulis && !(Sesi.me.peran === 'OPD' && x.status === 'SUBMIT');
        var kepala = '<div class="kepala-ak" data-buka="' + x.id + '"><div class="chip-ikon ' + PASTEL[i % 4] + '">' + I(ikonSub[i % ikonSub.length]) + '</div><div class="ak-judul"><h4>' + e(x.judul || x.nama_sub || 'Tanpa judul') + (x.id_romantik ? ' <span class="pill k p-lavender" title="Dibuat dari usulan Romantik">Romantik</span>' : '') + (x.usul_hapus ? ' <span class="pill k p-merah" title="' + e('Alasan: ' + x.usul_hapus) + '">' + I('trash', 'kecil') + 'Usul hapus</span>' : '') + '</h4><div class="sub">' + e(x.opd) + (x.subs && x.subs.length ? ' · Sub: ' + e(x.subs[0].nama || x.subs[0].kode) + (x.subs.length > 1 ? ' +' + (x.subs.length - 1) : '') : ' · <i>subkegiatan SIPD belum diisi</i>') + '</div></div>' +
          '<span class="kak-mini" data-tip="Kemajuan penyusunan KAK: ' + p + '%"><i><b style="width:' + p + '%' + (x.status === 'SUBMIT' ? ';background:#16A34A' : '') + '"></b></i>' + p + '%</span>' +
          (x.status === 'SUBMIT' ? '<span class="pill p-hijau k">' + I('check', 'kecil') + 'Terkirim</span>' : '<span class="pill k">Draf</span>') +
          (tulis ? '<button class="btn hantu ikon k kak-trash" data-hapus="' + x.id + '" aria-label="' + (petugas ? 'Hapus KAK' : 'Usulkan hapus KAK') + '" data-tip="' + (petugas ? (x.usul_hapus ? 'Tinjau usul hapus' : 'Hapus KAK') : 'Usulkan penghapusan ke admin') + '">' + I('trash') + '</button>' : '') + '<span class="chev">' + I('chevD') + '</span></div>';
        if (!buka) return '<div class="kartu akordeon" data-sorot="' + x.id + '">' + kepala + '</div>';
        return '<div class="kartu akordeon buka" data-sorot="' + x.id + '">' + kepala + '<div class="badan">' + HapusUsul.pita(x, 'kak') + DeskKAK.progresBlok(x) + DeskKAK.jadwalBlok(x) +
          '<div class="field"><label>Catatan desk</label><textarea class="textarea" rows="2" data-catatan="' + x.id + '"' + (boleh ? '' : ' disabled') + ' placeholder="Catatan pendamping atau OPD (opsional)">' + e(dr.catatan !== undefined ? dr.catatan : x.catatan) + '</textarea></div>' +
          '<div class="aksi-bawah">' + (x.diperbarui ? '<span class="redup kecil" style="margin-right:auto">Diperbarui ' + e(waktuLalu(x.diperbarui)) + (x.oleh ? ' oleh ' + e(x.oleh) : '') + '</span>' : '') +
          (petugas ? (x.status === 'SUBMIT' ? Ingatkan.tombol('data-apresiasi="' + x.id + '" data-tip="Kirim ucapan terima kasih lewat WhatsApp"', 'Kirim apresiasi') : Ingatkan.tombol('data-ingat="' + x.id + '"', 'Ingatkan OPD')) : '') +
          (boleh ? '<button class="btn hantu" data-simpan="' + x.id + '" data-status="">Simpan catatan</button>' : '') +
          '<a class="btn" href="#/kakdok?id=' + x.id + '">' + I('fileText') + (boleh ? 'Isi dokumen KAK' : 'Lihat dokumen KAK') + '</a>' + (boleh && x.status !== 'SUBMIT' ? '<button class="btn utama" data-simpan="' + x.id + '" data-status="SUBMIT">' + I('send') + 'Kirim KAK</button>' : '') + '</div></div></div>';
      }).join('') + '<div class="kartu" style="padding:4px 16px">' + Hal.kaki(hk, 'KAK') + '</div>'
        : '<div class="kartu">' + UI.kosong('kak', semuaRows.length || q ? 'Tidak ada yang cocok' : tab === 'proses' ? 'Belum ada KAK dalam proses' : 'Belum ada KAK yang dikirim', tab === 'proses' ? 'Buat formulir dari tab Usulan atau klik Buat Formulir KAK.' : 'KAK yang sudah dikirim ke walidata tampil di sini.', tab === 'proses' && tulis && !r.total ? tombolBaru : '') + '</div>';
    }

    var cari = function (id) { return d.rows.filter(function (x) { return x.id === id; })[0]; };
    Hal.pasang(ctx, st);
    ctx.on('click', '[data-tab-kak],[data-ke-tab]', function (ev, b) { st.tab = b.dataset.tabKak || b.dataset.keTab; st.buka = null; Router.segarkanDiam(); });
    ctx.on('click', '[data-f]', function (ev, b) { st.f = b.dataset.f; st.halProses = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-buka]', function (ev, b) { if (ev.target.closest('[data-hapus]')) return; st.buka = st.buka === b.dataset.buka ? null : b.dataset.buka; Router.segarkanDiam(); });
    ctx.on('input', '[data-catatan]', function (ev, x) { (st.draf[x.dataset.catatan] = st.draf[x.dataset.catatan] || {}).catatan = x.value; });
    ctx.on('click', '[data-simpan]', function (ev, b) {
      var x = cari(b.dataset.simpan), dr = st.draf[x.id] || {}, kirimKak = b.dataset.status === 'SUBMIT';
      var kirim = function () {
        simpan('kak.simpan', Object.assign({ id: x.id, opd: x.kode_opd, checklist: x.checklist, output_kebijakan: x.output_kebijakan, catatan: dr.catatan !== undefined ? dr.catatan : x.catatan }, kirimKak ? { status: 'SUBMIT' } : {}),
          { popup: kirimKak, sukses: kirimKak ? 'KAK terkirim ke walidata' : 'Catatan tersimpan', teks: kirimKak ? function (r2) { return 'Kelengkapan dokumen ' + r2.kelengkapan + '%. Walidata menerima pemberitahuan.'; } : '' })
          .then(function () { delete st.draf[x.id]; if (kirimKak) st.tab = 'selesai'; });
      };
      if (!kirimKak) return kirim();
      var jeda = DeskKAK.cekJeda(x.jadwal);
      if (jeda) return UI.alert({ jenis: 'peringatan', judul: 'Jadwal belum sesuai', teks: jeda + ' Perbaiki di dokumen KAK → tab Waktu & Volume.' });
      var p = DeskKAK.progres(x);
      UI.konfirmasi({ judul: 'Kirim KAK ini?', teks: '"' + (x.judul || x.nama_sub) + '" akan dikirim ke walidata dengan kelengkapan dokumen ' + p + '%.' + (p < 100 ? ' Masih ada isian wajib yang kosong.' : '') + ' Setelah dikirim, Pengelola Data tidak dapat mengubahnya.', ya: 'Kirim', jenis: p >= 100 ? 'sukses' : 'peringatan', ikon: 'send' })
        .then(function (y) { if (y) kirim(); });
    });
    ctx.on('click', '[data-hapus]', function (ev, b) {
      ev.stopPropagation();
      var x = cari(b.dataset.hapus);
      HapusUsul.klik({ pre: 'kak', id: x.id, judul: x.judul || x.nama_sub, label: 'KAK', usul: x.usul_hapus, oleh: x.usul_hapus_oleh, ts: x.usul_hapus_ts, tambah: x.id_romantik ? ' Kegiatan Romantik-nya akan muncul lagi di tab Usulan.' : '' });
    });
    ctx.on('click', '[data-putus-hapus]', function (ev, b) { var x = cari(b.dataset.putusHapus); HapusUsul.putuskan({ pre: 'kak', id: x.id, judul: x.judul || x.nama_sub, label: 'KAK', usul: x.usul_hapus, oleh: x.usul_hapus_oleh, ts: x.usul_hapus_ts }); });
    ctx.on('click', '[data-ingat]', function (ev, b) { var x = cari(b.dataset.ingat); DeskKAK.ingatkan({ opd: x.kode_opd, id: x.id, judul: x.judul || x.nama_sub, progres: DeskKAK.progres(x), status: DeskKAK.statusTeks(x) }); });
    ctx.on('click', '[data-apresiasi]', function (ev, b) { var x = cari(b.dataset.apresiasi); Ingatkan.buka({ jenis: 'KAK', opd: x.kode_opd, id: x.id, judul: x.judul || x.nama_sub, ringkas: 'KAK terkonfirmasi diterima · ' + DeskKAK.progres(x) + '%', tplAwal: /apresiasi/i, vars: { kegiatan: x.judul || x.nama_sub, progres: String(DeskKAK.progres(x)), status: 'sudah dikirim' } }); });
    ctx.on('click', '[data-ingat-rom]', function (ev, b) { var x = (d.romantik || []).filter(function (y) { return y.id === b.dataset.ingatRom; })[0]; if (x) DeskKAK.ingatkan({ opd: x.kode_opd, id: x.id, judul: x.judul, progres: 0, status: 'KAK belum dibuat', belumKak: true }); });
    var buatKAK = function (kode, data, fm) {
      return simpan('kak.simpan', Object.assign({ opd: kode, checklist: {}, status: 'DRAFT' }, data), { form: fm, sukses: 'Formulir KAK dibuat', teks: 'Lengkapi dokumen per tab, termasuk nomenklatur SIPD dan jadwal.', render: false })
        .then(function (r2) { st.tab = 'proses'; st.f = 'SEMUA'; Router.ke('#/kakdok?id=' + r2.row.id); return r2; });
    };
    ctx.aksi('baru', function () {
      butuhOpd(function (kode) {
        var o = Sesi.opdObj(kode);
        var m = UI.modal({ judul: 'Buat Formulir KAK', ikon: 'filePlus', warna: 'peach', isi: '<form class="form" id="f-kak"><div class="pill p-lavender" style="justify-self:start">' + I('building') + e(o ? o.nama : kode) + '</div>' +
          F.input('aksi', 'Judul kegiatan statistik sektoral', '', { wajib: true, ph: 'mis. Kompilasi Data Kejadian Bencana Kabupaten Kediri 2027', tip: 'Nama aksi/kegiatan statistik sektoral yang dilaksanakan OPD. Menjadi judul KAK dan sampul. Program, kegiatan, dan subkegiatan SIPD diisi kemudian di dokumen.' }) +
          '<p class="redup kecil" style="margin:0">Untuk kegiatan yang sudah diusulkan di Romantik, gunakan tombol <b>Tambah KAK</b> di tab Usulan. Nomenklatur SIPD diisi di tab <b>Identitas</b> setelah formulir dibuat.</p></form>',
          kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-buat>' + I('plus') + 'Buat & isi dokumen</button>' });
        var kirim = function () {
          var fm = $('#f-kak', m.el), v = UI.bacaForm(fm);
          if (!String(v.aksi || '').trim()) return UI.tandaiGalat(fm, { aksi: 'Judul kegiatan statistik sektoral wajib diisi.' });
          buatKAK(kode, { aksi: v.aksi.trim() }, fm).then(function () { m.tutup(); }, function () { });
        };
        $('[data-buat]', m.el).onclick = kirim;
        $('#f-kak', m.el).addEventListener('submit', function (ev) { ev.preventDefault(); kirim(); });
      });
    });
    ctx.on('click', '[data-kak-rom]', function (ev, b) {
      var rm = (d.romantik || []).filter(function (x) { return x.id === b.dataset.kakRom; })[0]; if (!rm) return;
      b.disabled = true; buatKAK(rm.kode_opd, { id_romantik: rm.id }).catch(function () { b.disabled = false; });
    });
    ctx.aksi('contoh-kak', function () { BerkasKAK.lihat(); });
    return DeskKAK.dasar() + stat + BerkasKAK.kartu() + tabs + alat + '<div style="display:grid;gap:14px">' + daftar + '</div>';
  }
});

/* =============== MODUL C: ROMANTIK (rencana tahun data) */
/* Tahap persiapan dokumen (dulu "label proses"): daftar dibuat Super Admin; Admin/Super Admin mengganti status dengan sekali klik; OPD melihat saja */
var RomLabel = {
  URUT: ['BELUM', 'PROSES', 'SIAP'],
  items: function (d) { return (d && d.items) || K().romItems || []; },
  html: function (keg, items, bisa) {
    var c = keg.checklist || {}, n = items.length, siap = items.filter(function (it) { return c[it.kode] === 'SIAP'; }).length, proses = items.filter(function (it) { return c[it.kode] === 'PROSES'; }).length;
    var nama = K().romStatus || { BELUM: 'Belum Ada', PROSES: 'Dalam Proses', SIAP: 'Siap' };
    return '<div class="rom-label"><span class="rom-cincin" style="--p:' + (n ? Math.round(siap / n * 100) : 0) + '" data-tip="' + e(siap + ' siap · ' + proses + ' dalam proses · ' + (n - siap - proses) + ' belum') + '"><b>' + siap + '</b><small>/' + n + '</small></span>' +
      '<div class="rom-label-isi"><div class="rom-label-h">Kesiapan dokumen' + (bisa ? ' <span class="redup">· klik nama dokumen untuk mengganti statusnya (Belum ada → Dalam proses → Siap)</span>' : ' <span class="redup">· diperbarui Admin</span>') + '</div><div class="rom-lbls">' + items.map(function (it) {
        var v = c[it.kode] || 'BELUM', tag = bisa ? 'button' : 'span';
        return '<' + tag + (bisa ? ' type="button" data-rom-lbl="' + e(keg.id) + '" data-kode="' + e(it.kode) + '"' : '') + ' class="rom-lbl s-' + v + '" data-tip="' + e(it.teks + ': ' + nama[v] + (it.ket ? '. ' + it.ket : '')) + '"><i>' + (v === 'SIAP' ? I('check', 'kecil') : v === 'PROSES' ? I('clock', 'kecil') : '') + '</i>' + e(it.teks) + '</' + tag + '>';
      }).join('') + '</div></div></div>';
  }
};
var RomJadwal = {
  html: function (keg, tulis) {
    if (keg.jadwal && keg.jadwal.length) {
      return '<div class="rom-jdw-wrap"><div class="rom-jdw-h">' + I('calendar', 'kecil') + '<b>Jadwal kegiatan</b><span class="redup kecil">mengikuti draf KAK</span>' + (keg.kak ? '<a class="kanan kecil" href="#/kakdok?id=' + e(keg.kak.id) + '">Ubah di KAK' + I('arrowR', 'kecil') + '</a>' : '') + '</div><div class="rom-jdw">' +
        keg.jadwal.map(function (r, i) {
          var st = KakDok.statusTahap(r[1], r[2]);
          return '<div class="rom-jdw-s' + (st[1] === 'Selesai' ? ' lewat' : st[1] === 'Berjalan' ? ' kini' : '') + '" style="--w:' + DeskKAK.WARNA[i] + '"><span class="rom-jdw-hr">' + 'ABCDE'.charAt(i) + '</span><b>' + e(r[0]) + '</b><small>' + (r[1] ? e(tglPendek(r[1])) + (r[2] ? ' – ' + e(tglPendek(r[2])) : '') : 'belum dijadwalkan') + '</small>' + (st[1] ? '<em>' + st[1] + '</em>' : '') + '</div>';
        }).join('') + '</div></div>';
    }
    var tombol = keg.kak ? '<a class="btn k" href="#/kakdok?id=' + e(keg.kak.id) + '">' + I('calendar') + 'Isi jadwal di KAK</a>' : tulis ? '<a class="btn utama k" href="#/kak?tab=usulan">' + I('plus') + 'Buat KAK</a>' : '';
    return '<div class="rom-jdw-kosong">' + I('calendar') + '<span>' + (keg.kak ? 'Jadwal tampil otomatis setelah tanggal tiap tahapan diisi di draf KAK (bagian G. Jangka Waktu Pelaksanaan).' : 'Jadwal kegiatan tampil otomatis setelah KAK dibuat dan jadwalnya diisi di Desk KAK.') + '</span>' + tombol + '</div>';
  },
  kakPill: function (keg) {
    if (!keg.kak) return '<span class="pill k p-kuning">' + I('clipboard', 'kecil') + 'Belum ada KAK</span>';
    if (keg.kak.status === 'SUBMIT') return '<a class="pill k p-hijau" href="#/kakdok?id=' + e(keg.kak.id) + '">' + I('check', 'kecil') + 'KAK terkirim</a>';
    return '<a class="pill k p-lavender" href="#/kakdok?id=' + e(keg.kak.id) + '">' + I('clipboard', 'kecil') + 'KAK ' + keg.kak.kelengkapan + '%</a>';
  }
};
function formKegiatan(keg) {
  keg = keg || {};
  var lama = keg.tanggal_lapangan && !keg.tanggal_rencana;
  return '<form class="form" id="f-rom">' + F.input('judul', 'Judul Kegiatan Statistik Sektoral', keg.judul || '', { wajib: true, ph: 'mis. Survei Kepuasan Layanan Publik 2027' }) +
    '<div class="grid g2" style="gap:14px">' + F.select('cara', 'Cara pengumpulan', keg.cara || K().cara[0], K().cara) +
    F.input('tanggal_rencana', 'Tanggal perencanaan', keg.tanggal_rencana || '', { tipe: 'date', wajib: !lama, tip: 'Tanggal mulai tahap Perencanaan/Persiapan. Jadwal lengkap (sampai Penyajian) diisi di draf KAK dan otomatis tampil di sini.' }) + '</div>' +
    (keg.tanggal_lapangan ? '<p class="bantu" style="margin:-4px 0 0">' + I('info', 'kecil') + ' Tanggal turun lapangan yang sudah diisi sebelumnya (<b>' + e(tglPanjang(keg.tanggal_lapangan)) + '</b>) tetap tersimpan dan dipakai sebagai tanggal mulai Pelaksanaan Lapangan saat KAK dibuat.</p>' : '') +
    F.area('catatan', 'Catatan (opsional)', keg.catatan || '', { baris: 2 }) + '</form>';
}
function romRencana(ctx, d) {
  var st = ctx.st, tulis = Sesi.bisaTulis(), th = Sesi.boot.app.tahun, petugas = petugasKah(), items = RomLabel.items(d);
  var tanya = '<div class="kartu" style="text-align:center;padding:' + (d.ada ? '20px' : '34px 24px') + '"><span class="pill p-lavender">' + I('help') + 'Pertanyaan awal Romantik ' + th + '</span>' +
    '<h2 style="font-size:' + (d.ada ? '20px' : 'clamp(22px,3vw,32px)') + ';font-weight:800;margin:14px auto 8px;max-width:760px;line-height:1.25">Apakah OPD memiliki Kegiatan Statistik Sektoral pada ' + th + '?</h2>' +
    (d.ada ? '' : '<p class="redup" style="max-width:640px;margin:0 auto 18px">Pilih <b>Ya, ada kegiatan</b> jika OPD merencanakan Kegiatan Statistik Sektoral (survei, sensus, atau kompilasi produk administrasi) yang perlu rekomendasi BPS (Romantik). Pilih <b>Tidak ada</b> jika tidak ada rencana tersebut.</p>') +
    '<div class="baris" style="justify-content:center;gap:12px"><button class="btn l ' + (d.ada === 'YA' ? 'utama' : '') + '" data-jawab="YA"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('checkCircle') + 'Ya, ada kegiatan</button><button class="btn l ' + (d.ada === 'TIDAK' ? 'gelap' : '') + '" data-jawab="TIDAK"' + (tulis ? '' : ' disabled') + ' style="min-width:130px">' + I('xCircle') + 'Tidak ada</button></div>' +
    (d.ada ? '<p class="redup kecil" style="margin:10px 0 0">Diisi ' + e(d.dijawab_oleh || '') + (d.dijawab ? ' · ' + e(waktuLalu(d.dijawab)) : '') + '</p>' : '') + '</div>';
  var isi = '';
  if (d.ada === 'TIDAK') {
    isi = '<div class="kartu">' + UI.kosong('ok', 'Romantik selesai untuk OPD ini', 'OPD tidak memiliki Kegiatan Statistik Sektoral pada ' + th + '. Status ini dicatat di Berita Acara Desk.', '<a class="btn" href="#/ba">' + I('fileText') + 'Lihat Berita Acara</a>') + '</div>';
  } else if (d.ada === 'YA') {
    var kartu = d.kegiatan.slice().reverse().map(function (keg) {
      var sub = e(keg.cara) + (keg.tanggal_rencana ? ' · perencanaan ' + e(tglPanjang(keg.tanggal_rencana)) : '') + (!keg.jadwal.length && keg.tanggal_lapangan ? ' · turun lapangan ' + e(tglPanjang(keg.tanggal_lapangan)) + ' <span class="redup">(isian awal)</span>' : '');
      return '<div class="kartu rom-keg" data-sorot="' + keg.id + '"><div class="kartu-h"><div class="chip-ikon lavender">' + I('target') + '</div><div style="flex:1;min-width:200px"><h3>' + e(keg.judul) + '</h3><div class="sub">' + sub + '</div></div><div class="kanan baris">' + RomJadwal.kakPill(keg) +
        (tulis ? '<button class="btn hantu ikon k kak-trash" data-hapus-rom="' + keg.id + '" aria-label="' + (petugas ? 'Hapus kegiatan' : 'Usulkan hapus kegiatan') + '" data-tip="' + (petugas ? (keg.usul_hapus ? 'Tinjau usul hapus' : 'Hapus kegiatan') : 'Usulkan penghapusan ke admin') + '">' + I('trash') + '</button><button class="btn hantu ikon k" data-ubah-keg="' + keg.id + '" aria-label="Ubah kegiatan" data-tip="Ubah judul / tanggal perencanaan">' + I('pencil') + '</button>' : '') + '</div></div>' +
        HapusUsul.pita(keg, 'rom') + RomJadwal.html(keg, tulis) + RomLabel.html(keg, items, petugas) + '</div>';
    }).join('');
    isi = (d.kegiatan.length ? RomStat.ringkasOpd(d) + '<div class="kartu baris" style="padding:14px 18px"><div class="chip-ikon lavender k">' + I('target') + '</div><div style="flex:1;min-width:180px"><b>' + d.kegiatan.length + ' Kegiatan Statistik Sektoral</b><div class="redup kecil">Kegiatan terbaru tampil paling atas. Jadwal mengikuti draf KAK masing-masing.</div></div>' +
      (tulis ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + 'Tambah Judul Kegiatan</button>' : '') + '</div>' + kartu
      : '<div class="kartu">' + UI.kosong('data', 'Belum ada kegiatan dicatat', 'Tambahkan judul kegiatan dan tanggal perencanaannya. Jadwal lengkap muncul setelah KAK-nya diisi di Desk KAK.', tulis ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + 'Tambah Judul Kegiatan</button>' : '') + '</div>') +
      '<a class="kartu klik baris" href="https://romantik.web.bps.go.id" target="_blank" rel="noopener" style="text-decoration:none"><div class="chip-ikon mint">' + I('external') + '</div><div style="flex:1"><b>Ajukan rekomendasi di aplikasi Romantik BPS</b><div class="redup kecil">Unggah dokumen dan isi metadata di romantik.web.bps.go.id</div></div>' + I('arrowUR') + '</a>';
  }
  var cariKeg = function (id) { return d.kegiatan.filter(function (k) { return k.id === id; })[0]; };
  ctx.on('click', '[data-jawab]', function (ev, b) {
    var v = b.dataset.jawab; if (v === d.ada) return;
    var lanjut = function () { simpan('rom.jawab', { opd: d.opd, ada: v }, { popup: v === 'TIDAK', sukses: v === 'YA' ? 'Jawaban disimpan' : 'Romantik selesai', teks: v === 'YA' ? 'Tambahkan judul Kegiatan Statistik Sektoral.' : 'OPD tidak memiliki Kegiatan Statistik Sektoral.' }); };
    if (d.ada === 'YA' && v === 'TIDAK' && d.kegiatan.length) UI.konfirmasi({ judul: 'Ubah jawaban menjadi Tidak?', teks: 'Ada ' + d.kegiatan.length + ' kegiatan tercatat. Data kegiatan tetap tersimpan, tetapi tidak ditampilkan.', ya: 'Ubah' }).then(function (y) { if (y) lanjut(); });
    else lanjut();
  });
  ctx.on('click', '[data-rom-lbl]', function (ev, b) {                    // ganti status label: Belum → Proses → Siap → Belum
    var keg = cariKeg(b.dataset.romLbl), kode = b.dataset.kode, lama = (keg.checklist || {})[kode] || 'BELUM', baru = RomLabel.URUT[(RomLabel.URUT.indexOf(lama) + 1) % 3];
    keg.checklist = Object.assign({}, keg.checklist); keg.checklist[kode] = baru;
    var w = b.closest('.rom-keg'); w.querySelector('.rom-label').outerHTML = RomLabel.html(keg, items, true);
    T('rom.ceklis', { id: keg.id, kode: kode, v: baru }).then(function () { Data.hapusSemua && Data.hapusSemua(); }, function (er) { keg.checklist[kode] = lama; UI.galat(er); Router.segarkanDiam(); });
  });
  var bukaForm = function (keg) {
    var m = UI.modal({ judul: keg ? 'Ubah Kegiatan' : 'Tambah Judul Kegiatan', ikon: 'target', isi: formKegiatan(keg), kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
    $('[data-ok]', m.el).onclick = function () {
      var fm = $('#f-rom', m.el), v = UI.bacaForm(fm);
      if (!v.tanggal_rencana && !(keg && keg.tanggal_lapangan)) return UI.tandaiGalat(fm, { tanggal_rencana: 'Tanggal perencanaan wajib diisi.' });
      simpan('rom.simpan', { id: keg ? keg.id : '', opd: d.opd, judul: v.judul, cara: v.cara, tanggal_rencana: v.tanggal_rencana, catatan: v.catatan }, { form: fm, sukses: keg ? 'Kegiatan diperbarui' : 'Kegiatan ditambahkan', teks: keg ? '' : 'Lanjutkan dengan membuat KAK-nya di Desk KAK agar jadwal tampil.' })
        .then(function () { m.tutup(); }, function () { });
    };
  };
  ctx.aksi('tambah', function () { bukaForm(null); });
  ctx.on('click', '[data-ubah-keg]', function (ev, b) { bukaForm(cariKeg(b.dataset.ubahKeg)); });
  ctx.on('click', '[data-hapus-rom]', function (ev, b) { var keg = cariKeg(b.dataset.hapusRom); HapusUsul.klik({ pre: 'rom', id: keg.id, judul: keg.judul, label: 'kegiatan Romantik', usul: keg.usul_hapus, oleh: keg.usul_hapus_oleh, ts: keg.usul_hapus_ts }); });
  ctx.on('click', '[data-putus-hapus]', function (ev, b) { var keg = cariKeg(b.dataset.putusHapus); if (keg) HapusUsul.putuskan({ pre: 'rom', id: keg.id, judul: keg.judul, label: 'kegiatan Romantik', usul: keg.usul_hapus, oleh: keg.usul_hapus_oleh, ts: keg.usul_hapus_ts }); });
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
    var stM = ctx.st, uM = stM.uMx || 'tinggi', fM = stM.fMx || 'SEMUA';
    var URUT_MX = { tinggi: ['Capaian tertinggi', function (a, b) { return b.p - a.p || String(a.o.singkatan).localeCompare(b.o.singkatan); }], rendah: ['Capaian terendah', function (a, b) { return a.p - b.p || String(a.o.singkatan).localeCompare(b.o.singkatan); }], keg: ['Kegiatan terbanyak', function (a, b) { return b.o.k.length - a.o.k.length || b.p - a.p; }], nama: ['Nama A–Z', function (a, b) { return String(a.o.singkatan).localeCompare(b.o.singkatan); }] };
    var semuaBaris = adaK.map(function (o) { var n = o.k.length, tot = 0; o.k.forEach(function (k) { tot += Monev.selesai(k); }); return { o: o, p: tot / (n * 9) }; });
    var katMx = function (r) { return r.p >= 1 ? 'TUNTAS' : r.p > 0 ? 'JALAN' : 'BELUM'; }, nMx = { SEMUA: semuaBaris.length, TUNTAS: 0, JALAN: 0, BELUM: 0 }; semuaBaris.forEach(function (r) { nMx[katMx(r)]++; });
    var baris = semuaBaris.filter(function (r) { return fM === 'SEMUA' || katMx(r) === fM; }).sort((URUT_MX[uM] || URUT_MX.tinggi)[1]);
    ctx.on('click', '[data-f-mx]', function (ev, b) { stM.fMx = b.dataset.fMx; Router.segarkanDiam(); });
    ctx.on('change', '[data-u-mx]', function (ev, x) { stM.uMx = x.value; Router.segarkanDiam(); });
    var kolomH = ['Pengajuan', 'Rekomendasi', 'Komitmen', 'Kegiatan', 'Variabel', 'Indikator', 'Kegiatan', 'Variabel', 'Indikator'];
    var matriks = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon sky">' + I('grid') + '</div><div style="flex:1;min-width:200px"><h3>Matriks Tahapan per OPD</h3><div class="sub">' + e((URUT_MX[uM] || URUT_MX.tinggi)[0]) + ' · klik OPD untuk memperbarui</div></div>' +
      '<div class="baris" style="gap:8px;flex-wrap:wrap"><div class="chips">' + [['SEMUA', 'Semua'], ['TUNTAS', 'Tuntas 100%'], ['JALAN', 'Berjalan'], ['BELUM', 'Belum mulai']].map(function (x) { return '<button class="chip' + (fM === x[0] ? ' aktif' : '') + '" data-f-mx="' + x[0] + '">' + x[1] + ' <span class="n">' + nMx[x[0]] + '</span></button>'; }).join('') + '</div>' +
      '<select class="select k" data-u-mx aria-label="Urutkan matriks">' + Object.keys(URUT_MX).map(function (k) { return '<option value="' + k + '"' + (uM === k ? ' selected' : '') + '>' + URUT_MX[k][0] + '</option>'; }).join('') + '</select></div></div>' +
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
      KemajuanPop.buka({ judul: k === 'adaK' ? 'OPD memiliki kegiatan' : 'Seluruh OPD yang dimonitor', ikon: 'building', sub: 'Persentase = capaian 9 tahap Monev Romantik · klik OPD untuk memperbarui', urut: 'tinggi',
        grup: [['ADA', 'Memiliki kegiatan', '#2A78D6'], ['TANPA', 'Belum memiliki kegiatan', '#B9B4C7']], grupAwal: k === 'adaK' ? 'ADA' : '',
        rows: d.opd.map(function (o) { var n = o.k.length, tot = 0; o.k.forEach(function (x) { tot += Monev.selesai(x); }); return { kode: o.kode, singkatan: o.singkatan || o.kode, nama: o.nama, persen: n ? Math.round(tot / (n * 9) * 100) : 0, grup: n ? 'ADA' : 'TANPA', ket: n ? n + ' kegiatan · ' + o.k.filter(function (x) { return Monev.selesai(x) === 9; }).length + ' tuntas 9 tahap' : 'Belum memiliki kegiatan' }; }),
        klik: function (kode) { Monev.keOpd(kode); } });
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
    var st = ctx.st, f = st.fRom || 'SEMUA', K2 = K(), items = d.items || K2.romItems || [], BLN2 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BULAN2 = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var belum = d.opd - d.jawabYa - d.jawabTidak, pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
    var JAWAB = { YA: ['Ada kegiatan', 'p-hijau', '#16A34A'], TIDAK: ['Tidak ada kegiatan', '', '#9A97A3'], '': ['Belum mengisi', 'p-kuning', '#E9B949'] };
    var jw = function (r) { return JAWAB[r.jawab === 'YA' || r.jawab === 'TIDAK' ? r.jawab : '']; };
    var kpi = [['Usulan kegiatan ' + d.tahun, d.total, '', d.opdKegiatan + ' OPD mengusulkan', 'lavender', 'fileText', 'keg'],
      ['OPD memiliki Kegiatan Statistik Sektoral', d.jawabYa, '/' + d.opd, belum + ' OPD belum mengisi · ' + d.jawabTidak + ' menyatakan tidak ada', 'mint', 'checkCircle', 'jawab'],
      ['Kesiapan dokumen', d.persenSiap + '%', '', 'rata-rata ' + items.length + ' dokumen persiapan · ' + (d.adaKak || 0) + ' kegiatan sudah punya KAK', 'sky', 'target', 'siap'],
      ['Kegiatan siap diajukan', d.siapPenuh, '/' + d.total, pct(d.siapPenuh, d.total) + '% kegiatan, semua dokumen siap', 'peach', 'badge', 'penuh']];
    var kpiHtml = '<div class="monev-kpi">' + kpi.map(function (x) { return '<button type="button" class="kartu monev-k" data-rkpi="' + x[6] + '" data-tip="Klik untuk melihat OPD-nya"><div class="chip-ikon ' + x[4] + '">' + I(x[5]) + '</div><div><b>' + x[1] + '<small>' + x[2] + '</small></b><span>' + e(x[0]) + '</span><em>' + e(x[3]) + '</em></div></button>'; }).join('') + '</div>';
    var maks = Math.max.apply(null, d.perBulan.concat([1]));
    var bulan = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lime">' + I('calendar') + '</div><div><h3>Jadwal turun lapangan</h3><div class="sub">Per bulan mulai Pelaksanaan Lapangan (dari jadwal KAK) · klik batang</div></div></div><div class="rom-bulan">' +
      d.perBulan.map(function (n, i) { return '<div' + (n ? ' class="klik" data-rbulan="' + i + '" role="button" tabindex="0"' : '') + ' title="' + BLN2[i] + ': ' + n + ' kegiatan"><i style="height:' + Math.round(n / maks * 100) + '%"></i><b>' + (n || '') + '</b><span>' + BLN2[i] + '</span></div>'; }).join('') + '</div></div>';
    var cara = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('layers') + '</div><div><h3>Cara pengumpulan data</h3><div class="sub">Klik untuk melihat OPD-nya</div></div></div><div style="display:grid;gap:6px">' +
      Object.keys(d.perCara).map(function (c) { var n = d.perCara[c]; return '<button type="button" class="rom-baris-klik" data-rcara="' + e(c) + '"' + (n ? '' : ' disabled') + '><div class="baris kecil" style="justify-content:space-between"><span>' + e(c) + '</span><b>' + n + '</b></div><div class="bar-tipis"><i style="width:' + pct(n, d.total) + '%"></i></div></button>'; }).join('') + '</div></div>';
    var butir = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('checkCheck') + '</div><div><h3>Kesiapan dokumen persiapan</h3><div class="sub">Siap · Dalam proses · Belum ada · klik untuk melihat OPD-nya</div></div></div><div style="display:grid;gap:6px">' +
      items.map(function (it) { var x = d.perItem[it.kode] || { SIAP: 0, PROSES: 0, BELUM: 0 }; return '<button type="button" class="rom-baris-klik" data-ritem="' + e(it.kode) + '"><div class="baris kecil" style="justify-content:space-between"><span>' + e(it.teks) + '</span><span class="redup" data-tip="Siap / Dalam proses / Belum ada">' + x.SIAP + ' / ' + x.PROSES + ' / ' + x.BELUM + '</span></div><div class="bar-tiga"><i class="s" style="width:' + pct(x.SIAP, d.total) + '%"></i><i class="p" style="width:' + pct(x.PROSES, d.total) + '%"></i></div></button>'; }).join('') + '</div></div>';
    var URUT = { n: ['Kegiatan terbanyak', function (a, b) { return b.n - a.n || String(a.nama).localeCompare(b.nama); }], tinggi: ['Kesiapan tertinggi', function (a, b) { return b.persen - a.persen || b.n - a.n; }], rendah: ['Kesiapan terendah', function (a, b) { return (b.n ? 1 : 0) - (a.n ? 1 : 0) || a.persen - b.persen; }], baru: ['Terakhir diperbarui', function (a, b) { return String(b.terakhir).localeCompare(String(a.terakhir)); }], nama: ['Nama A–Z', function (a, b) { return String(a.singkatan || a.kode).localeCompare(String(b.singkatan || b.kode)); }] };
    var u = URUT[st.uRom] ? st.uRom : 'n';
    var rows = d.rows.filter(function (r) { return f === 'SEMUA' || (f === 'ADA' ? r.n > 0 : f === 'TIDAK' ? r.jawab === 'TIDAK' : f === 'SIAP' ? r.n > 0 && r.persen >= 100 : f === 'PROSES' ? r.n > 0 && r.persen < 100 : !r.jawab); }).sort(URUT[u][1]);
    var hl = Hal.potong(rows, st), chip = function (k, l, n) { return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f-rom="' + k + '">' + l + ' <span class="n">(' + n + ')</span></button>'; };
    var nSiap = d.rows.filter(function (r) { return r.n > 0 && r.persen >= 100; }).length;
    var tabel = '<div class="kartu" style="padding:0;overflow:hidden"><div class="baris" style="padding:16px 18px;flex-wrap:wrap;gap:10px"><h3 style="margin:0;flex:1;min-width:160px">Usulan per OPD</h3><div class="chips">' + chip('SEMUA', 'Semua', d.rows.length) + chip('ADA', 'Mengusulkan', d.opdKegiatan) + chip('PROSES', 'Dokumen belum lengkap', d.opdKegiatan - nSiap) + chip('SIAP', 'Dokumen lengkap', nSiap) + chip('BELUM', 'Belum mengisi', belum) + chip('TIDAK', 'Tidak ada kegiatan', d.jawabTidak) + '</div>' +
      '<select class="select k" data-u-rom aria-label="Urutkan">' + Object.keys(URUT).map(function (k) { return '<option value="' + k + '"' + (u === k ? ' selected' : '') + '>' + URUT[k][0] + '</option>'; }).join('') + '</select></div>' +
      '<div class="tabel-wrap"><table class="tabel kartu-hp"><thead><tr><th>OPD</th><th>Kegiatan Statistik Sektoral?</th><th style="text-align:right">Kegiatan</th><th>Kesiapan dokumen</th><th>Diperbarui</th><th></th></tr></thead><tbody>' +
      hl.rows.map(function (r) { var j = jw(r); return '<tr><td><b>' + e(r.singkatan || r.kode) + '</b><div class="redup kecil">' + e(r.nama) + '</div></td><td data-l="Kegiatan Statistik Sektoral?"><span class="pill k ' + j[1] + '">' + j[0] + '</span></td>' +
        '<td data-l="Kegiatan" style="text-align:right" class="tnum"><b>' + r.n + '</b>' + (r.penuh ? ' <span class="redup kecil">(' + r.penuh + ' siap)</span>' : '') + '</td><td data-l="Kesiapan dokumen">' + (r.n ? '<div class="bar-tipis" style="min-width:90px"><i style="width:' + r.persen + '%;background:' + KartuOpd.warna(r.persen) + '"></i></div><span class="kecil">' + r.persen + '%</span>' : '<span class="redup">-</span>') + '</td>' +
        '<td data-l="Diperbarui" class="redup kecil">' + (r.terakhir ? e(waktuLalu(r.terakhir)) : '-') + '</td><td class="aksi-sel" style="text-align:right"><button class="btn k hantu" data-buka-opd="' + e(r.kode) + '">Buka' + I('arrowR', 'kecil') + '</button></td></tr>'; }).join('') +
      '</tbody></table></div><div style="padding:0 16px">' + Hal.kaki(hl, 'OPD') + '</div></div>';
    Hal.pasang(ctx, st);
    var bukaOpd = function (kode) { Sesi.setOpd(kode); Shell.terpasang = false; HST.romantik = { tab: 'rencana' }; Router.tampilkan(); };
    var pop = function (judul, sub, daftar, opsi) {
      KemajuanPop.buka(Object.assign({ judul: judul, sub: sub, ikon: 'badge', rows: daftar.map(function (r) { var j = jw(r); return Object.assign({ kode: r.kode, singkatan: r.singkatan || r.kode, nama: r.nama, persen: r.persen, grup: r.jawab || 'BELUM', ket: r.n ? r.n + ' kegiatan · ' + r.kak + ' punya KAK · dokumen ' + r.persen + '% siap' : j[0] }, opsi && opsi.baris ? opsi.baris(r) : {}); }), klik: bukaOpd }, opsi || {}));
    };
    var punya = d.rows.filter(function (r) { return r.n > 0; });
    ctx.on('click', '[data-rkpi]', function (ev, b) {
      var k = b.dataset.rkpi;
      if (k === 'keg') return pop('Usulan kegiatan ' + d.tahun + ' per OPD', d.total + ' kegiatan dari ' + punya.length + ' OPD · klik OPD untuk membuka', punya, { urut: 'tinggi', labelTinggi: 'Terbanyak', labelRendah: 'Tersedikit', tanpaRata: true, lebarBar: function (x) { return Math.round(x.n0 / Math.max.apply(null, punya.map(function (r) { return r.n; })) * 100); }, baris: function (r) { return { persen: r.n, n0: r.n, nilai: r.n + ' keg', ket: r.kak + ' punya KAK · dokumen ' + r.persen + '% siap' }; } });
      if (k === 'jawab') return pop('Apakah OPD memiliki Kegiatan Statistik Sektoral?', d.jawabYa + ' ada · ' + d.jawabTidak + ' tidak ada · ' + belum + ' belum mengisi', d.rows, { tanpaBar: true, tanpaRata: true, grupAwal: 'YA', grup: [['YA', 'Ada kegiatan', '#16A34A'], ['TIDAK', 'Tidak ada', '#9A97A3'], ['BELUM', 'Belum mengisi', '#E9B949']], urut: 'nama', baris: function (r) { var j = jw(r); return { persen: r.jawab === 'YA' ? 100 : r.jawab === 'TIDAK' ? 50 : 0, nilai: j[0], warna: j[2] }; } });
      if (k === 'siap') return pop('Kesiapan dokumen per OPD', 'Rata-rata ' + items.length + ' dokumen persiapan tiap kegiatan', punya, { urut: 'rendah' });
      if (k === 'penuh') return pop('Kegiatan siap diajukan per OPD', d.siapPenuh + ' dari ' + d.total + ' kegiatan sudah lengkap semua dokumennya', punya, { urut: 'tinggi', baris: function (r) { return { persen: pct(r.penuh, r.n), nilai: r.penuh + '/' + r.n + ' siap' }; } });
    });
    var popBulan = function (i) { var l = punya.filter(function (r) { return (r.bulan || [])[i]; }); pop('Turun lapangan ' + BULAN2[i], l.length + ' OPD · ' + d.perBulan[i] + ' kegiatan mulai pelaksanaan lapangan', l, { urut: 'tinggi', tanpaRata: true, labelTinggi: 'Terbanyak', labelRendah: 'Tersedikit', baris: function (r) { return { persen: Math.round(r.bulan[i] / d.perBulan[i] * 100), nilai: r.bulan[i] + ' keg' }; } }); };
    ctx.on('click', '[data-rbulan]', function (ev, b) { popBulan(+b.dataset.rbulan); });
    ctx.on('keydown', '[data-rbulan]', function (ev, b) { if (ev.key === 'Enter') popBulan(+b.dataset.rbulan); });
    ctx.on('click', '[data-rcara]', function (ev, b) { var c = b.dataset.rcara, l = punya.filter(function (r) { return (r.cara || {})[c]; }); pop(c, l.length + ' OPD · ' + d.perCara[c] + ' kegiatan', l, { urut: 'tinggi', tanpaRata: true, labelTinggi: 'Terbanyak', labelRendah: 'Tersedikit', baris: function (r) { return { persen: Math.round(r.cara[c] / r.n * 100), nilai: r.cara[c] + ' dari ' + r.n + ' keg' }; } }); });
    ctx.on('click', '[data-ritem]', function (ev, b) {
      var kd = b.dataset.ritem, it = items.filter(function (x) { return x.kode === kd; })[0] || { teks: kd };
      pop(it.teks, 'Status dokumen ini di tiap OPD (Siap / Dalam proses / Belum ada)', punya, { urut: 'rendah', grup: [['SIAP', 'Semua siap', '#16A34A'], ['PROSES', 'Ada yang dalam proses', '#2A78D6'], ['BELUM', 'Ada yang belum', '#E8743B']],
        baris: function (r) { var x = (r.item || {})[kd] || { SIAP: 0, PROSES: 0, BELUM: r.n }; return { persen: pct(x.SIAP, r.n), nilai: x.SIAP + ' siap · ' + x.PROSES + ' proses · ' + x.BELUM + ' belum', grup: x.SIAP === r.n ? 'SIAP' : x.BELUM ? 'BELUM' : 'PROSES' }; } });
    });
    ctx.on('click', '[data-f-rom]', function (ev, b) { st.fRom = b.dataset.fRom; st.hal = 1; Router.segarkanDiam(); });
    ctx.on('change', '[data-u-rom]', function (ev, x) { st.uRom = x.value; st.hal = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-buka-opd]', function (ev, b) { bukaOpd(b.dataset.bukaOpd); });
    return '<div class="kartu monev-kepala"><div class="chip-ikon lavender">' + I('badge') + '</div><div style="flex:1;min-width:220px"><h3>Usulan Romantik ' + e(d.tahun) + '</h3><div class="sub">Kegiatan statistik yang direncanakan OPD dan kesiapan dokumen rekomendasi BPS · data langsung dari isian OPD · klik kartu untuk melihat OPD-nya</div></div></div>' +
      kpiHtml + '<div class="grid g3 rom-stat">' + bulan + cara + butir + '</div>' + tabel;
  },
  ringkasOpd: function (d) {                                 // baris statistik di tab Rencana (satu OPD)
    var n = d.kegiatan.length, it = RomLabel.items(d), items = it.length, siap = 0, penuh = 0, adaKak = d.kegiatan.filter(function (k) { return k.kak; }).length;
    d.kegiatan.forEach(function (k) { var x = it.filter(function (i) { return (k.checklist || {})[i.kode] === 'SIAP'; }).length; siap += x; if (x === items) penuh++; });
    var t = [['Usulan kegiatan ' + Sesi.boot.app.tahun, n, 'lavender', 'fileText'], ['Sudah punya KAK', adaKak + '/' + n, 'peach', 'clipboard'], ['Kesiapan dokumen', (n && items ? Math.round(siap / (n * items) * 100) : 0) + '%', 'sky', 'target']];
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
    if (ctx.q && ctx.q.sorot && ctx.st.sorotQ !== ctx.q.sorot) { ctx.st.tab = 'rencana'; ctx.st.sorotQ = ctx.q.sorot; }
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
  terisi: function (v) { return Array.isArray(v) ? v.some(function (r) { return r && ((r[1] && r[1].length) || (r[2] && r[3])); }) : String(v == null ? '' : v).trim() !== ''; },
  JADWAL: ['Perencanaan/Persiapan', 'Pelaksanaan Lapangan', 'Pengolahan', 'Analisis', 'Penyajian'],
  WARNA: ['#8B7FE8', '#3B82F6', '#10B981', '#F59E0B', '#EC4899'],
  POLA: [[4, /saji|nyaji|laporan|publikasi|diseminasi|metadata|rilis/i], [1, /lapang|umpul|pendataan|kompilasi|survei|cacah|sensus/i], [2, /olah|riksa|validasi|editing|entri|bersih/i], [3, /analis|tabulasi/i], [0, /rencana|persiapan|identifikasi|instrumen|metodolog|konsep|sosialisasi|formulir|kuesioner|koordinasi/i]],
  baku: function (rows) {                                      // sama dengan CC.jadwalBaku di server: selalu 5 tahapan A–E
    var out = KakDok.JADWAL.map(function (n) { return { n: n, b: [], a: '', z: '' }; });
    (Array.isArray(rows) ? rows : []).forEach(function (r, i) {
      var nama = String((r && r[0]) || ''), idx = KakDok.JADWAL.indexOf(nama);
      if (idx < 0) for (var j = 0; j < KakDok.POLA.length; j++) if (KakDok.POLA[j][1].test(nama)) { idx = KakDok.POLA[j][0]; break; }
      if (idx < 0 && rows.length === 5) idx = i;
      if (idx < 0) return;
      var o = out[idx]; (r[1] || []).forEach(function (b) { if (o.b.indexOf(b) < 0) o.b.push(b); });
      if (r[2] && (!o.a || r[2] < o.a)) o.a = r[2]; if (r[3] && (!o.z || r[3] > o.z)) o.z = r[3];
    });
    return out.map(function (o) { var x = [o.n, o.b.sort(function (p, q) { return p - q; })]; if (o.a || o.z) x.push(o.a, o.z); return x; });
  },
  subsDari: function (isi) {                                   // [{kode, nama}] dari isian (atau teks per baris hasil impor)
    if (Array.isArray(isi.subs) && isi.subs.length) return isi.subs;
    var n = String(isi.sub_kegiatan || '').split(/\n+/), k = String(isi.kode_sub || '').split(/\n+/), out = [];
    for (var i = 0; i < Math.max(n.length, k.length); i++) if ((n[i] || '').trim() || (k[i] || '').trim()) out.push({ nama: (n[i] || '').trim(), kode: (k[i] || '').trim() });
    return out;
  },
  awal: function (d) {                                         // isian bawaan untuk dokumen baru
    var b = K().kakBawaan || {}, isi = Object.assign({}, d.isi || {}), ID = ['aksi', 'subs', 'kegiatan', 'sub_kegiatan', 'kode_sub', 'program', 'unit_kerja', 'tahun_anggaran', 'metode_jenis', 'jadwal_tabel'];
    var kosong = !Object.keys(isi).some(function (k) { return ID.indexOf(k) < 0 && KakDok.terisi(isi[k]); });
    var isiBila = function (k, v) { if (!KakDok.terisi(isi[k]) && v) isi[k] = v; };
    if (kosong) Object.keys(b).forEach(function (k) { if (!KakDok.terisi(isi[k]) && !(k === 'jadwal_tabel' && Array.isArray(isi[k]) && isi[k].some(function (r) { return r[2] || r[3]; }))) isi[k] = JSON.parse(JSON.stringify(b[k])); });
    isiBila('aksi', d.aksi); if (!KakDok.subsDari(isi).length && d.subs && d.subs.length) isi.subs = d.subs;
    isi.jadwal_tabel = KakDok.baku(isi.jadwal_tabel); isiBila('tahun_anggaran', String(Sesi.boot.app.tahun || ''));
    isiBila('tahun_susun', String(new Date().getFullYear())); isiBila('kepala_jabatan', 'Kepala ' + (d.opd_nama || d.opd || '')); isiBila('tempat', 'Kediri');
    if (kosong) isiBila('tanggal', isoHari());
    return isi;
  },
  medan: function (f, v, boleh, isi) {
    var mati = boleh ? '' : ' disabled', id = 'kk-' + f.k;
    if (f.k === 'sub_kegiatan') return KakDok.subsEditor(KakDok.subsDari(isi || {}), boleh);
    if (f.jenis === 'area') return '<textarea class="textarea tumbuh" id="' + id + '" data-k="' + f.k + '" rows="' + (String(v || '').split('\n').length > 3 ? 6 : 3) + '"' + mati + '>' + e(v || '') + '</textarea>';
    if (f.jenis === 'tanggal') return '<input class="input" type="date" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + '>';
    if (f.jenis === 'angka') return '<input class="input" inputmode="numeric" id="' + id + '" data-k="' + f.k + '" value="' + e(v || '') + '"' + mati + (f.k === 'pagu' ? ' data-rupiah' : '') + '>' + (f.k === 'pagu' ? '<div class="kecil redup" data-rupiah-teks>' + (v ? 'Rp ' + angka(v) : '') + '</div>' : '');
    if (f.jenis.indexOf('pilih:') === 0) return '<div class="pilih-chip" data-pilih-k>' + f.jenis.slice(6).split('|').map(function (o) { return '<button type="button" class="' + (o === v ? 'aktif' : '') + '" data-v="' + e(o) + '"' + mati + '>' + e(o) + '</button>'; }).join('') + '<input type="hidden" data-k="' + f.k + '" value="' + e(v || '') + '"></div>';
    if (f.jenis === 'jadwal') return KakDok.jadwalEditor(KakDok.baku(v), boleh, f.k);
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
  subsEditor: function (subs, boleh) {
    var mati = boleh ? '' : ' disabled', rows = subs.length ? subs : [{ kode: '', nama: '' }];
    var baris = function (x, i) { return '<div class="subs-r"><span class="no-bulat">' + (i + 1) + '</span><input class="input mono" data-sub-kode value="' + e(x.kode || '') + '" placeholder="Kode, mis. 2.21.02.1.01" aria-label="Kode subkegiatan ' + (i + 1) + '"' + mati + '>' +
      '<input class="input" data-sub-nama value="' + e(x.nama || '') + '" placeholder="Nama subkegiatan persis seperti di SIPD" aria-label="Nama subkegiatan ' + (i + 1) + '"' + mati + '>' + (boleh ? '<button type="button" class="btn hantu ikon k" data-sub-hapus aria-label="Hapus subkegiatan">' + I('x') + '</button>' : '') + '</div>'; };
    KakDok._barisSub = baris;
    return '<div class="subs-ed" data-subs><div class="subs-h"><span></span><span>Kode subkegiatan</span><span>Nama subkegiatan</span></div><div data-subs-daftar>' + rows.map(baris).join('') + '</div>' +
      (boleh ? '<button type="button" class="btn hantu k" data-sub-tambah>' + I('plus') + 'Tambah subkegiatan</button>' : '') + '</div>';
  },
  /* jadwal baku 5 tahapan: Kegiatan | Tanggal Mulai | Tanggal Selesai + kalender pilih rentang + linimasa */
  jadwalEditor: function (rows, boleh, k) {
    return '<div class="jadwal-kak" data-jadwal="' + k + '">' + (boleh ? '<div class="jdw-alat"><button type="button" class="btn k" data-jdw-susun>' + I('calCheck') + 'Susun otomatis</button><button type="button" class="btn hantu k" data-jdw-lama>' + I('clock') + 'Hitung lama pelaksanaan</button><span class="redup kecil">Klik tanggal untuk membuka kalender.</span></div>' : '') +
      '<div class="jdw-jeda" data-jdw-jeda>' + KakDok.teksJeda(rows.map(function (r) { return [r[0], r[2] || '', r[3] || '']; })) + '</div>' +
      '<div class="jdw-tabel" role="table" aria-label="Jadwal pelaksanaan"><div class="jdw-th" role="row"><span role="columnheader">Kegiatan</span><span role="columnheader">Tanggal Mulai</span><span role="columnheader">Tanggal Selesai</span></div>' +
      rows.map(function (r, i) { return KakDok.barisJadwal(r, i, boleh); }).join('') + '</div><div class="jdw-gantt" data-jdw-gantt>' + KakDok.gantt(rows) + '</div></div>';
  },
  jeda: function () { var n = Number(K().kakJeda); return n >= 0 ? n : 5; },
  minSetelahA: function (rows) { var n = KakDok.jeda(); if (!n || !rows[0] || !rows[0][2]) return ''; var d = keTgl(rows[0][2]); d.setDate(d.getDate() + n); return isoHari(d); },
  teksJeda: function (rows) {                                  // rows: [nama, mulai, selesai]
    var n = KakDok.jeda(), salah = DeskKAK.cekJeda(rows);
    if (salah) return '<div class="jdw-jeda-x">' + I('alert', 'kecil') + '<span>' + e(salah) + '</span></div>';
    return n ? '<span class="redup kecil">' + I('info', 'kecil') + ' Tahap B–E dimulai paling cepat <b>' + n + ' hari kalender</b> setelah Perencanaan/Persiapan selesai' + (KakDok.minSetelahA(rows) ? ' (mulai ' + e(tglPanjang(KakDok.minSetelahA(rows))) + ')' : '') + '.</span>' : '';
  },
  tglTeks: function (t) { if (!t) return ''; var d = keTgl(t); return ('0' + d.getDate()).slice(-2) + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); },
  durasi: function (a, z) { return a && z && z >= a ? Math.round((keTgl(z) - keTgl(a)) / 864e5) + 1 : 0; },
  barisJadwal: function (r, i, boleh) {
    var mulai = r[2] || '', selesai = r[3] || '', st = KakDok.statusTahap(mulai, selesai), dur = KakDok.durasi(mulai, selesai), mati = boleh ? '' : ' disabled';
    var tombol = function (jenis, nilai) { return '<button type="button" class="jdw-tgl' + (nilai ? '' : ' kosong') + '" data-jdw-buka="' + jenis + '"' + mati + ' aria-label="' + (jenis === 'mulai' ? 'Tanggal mulai ' : 'Tanggal selesai ') + e(r[0]) + '">' + I('calendar', 'kecil') + '<span>' + (nilai ? KakDok.tglTeks(nilai) : 'Pilih tanggal') + '</span></button>'; };
    return '<div class="jdw-b" role="row" data-i="' + i + '" style="--w:' + KakDok.WARNA[i] + '"><div class="jdw-keg" role="cell"><b class="jdw-huruf">' + 'ABCDE'.charAt(i) + '.</b><span class="jdw-nama-t">' + e(r[0]) + '</span>' +
      '<span class="jdw-meta"><em data-jdw-dur>' + (dur ? dur + ' hari' : '') + '</em><span class="pill k ' + st[0] + '" data-jdw-st' + (st[1] ? '' : ' hidden') + '>' + st[1] + '</span></span></div>' +
      '<div role="cell">' + tombol('mulai', mulai) + '</div><div role="cell">' + tombol('selesai', selesai) + '</div>' +
      '<input type="hidden" data-jdw-nama value="' + e(r[0]) + '"><input type="hidden" data-jdw-mulai value="' + e(mulai) + '"><input type="hidden" data-jdw-selesai value="' + e(selesai) + '"></div>';
  },
  bacaJadwal: function (wadah) { return $$('.jdw-b', wadah).map(function (r) { return [$('[data-jdw-nama]', r).value, $('[data-jdw-mulai]', r).value, $('[data-jdw-selesai]', r).value]; }); },
  tulisBaris: function (r, mulai, selesai) {                   // setelah kalender/susun: perbarui tampilan satu baris
    $('[data-jdw-mulai]', r).value = mulai || ''; $('[data-jdw-selesai]', r).value = selesai || '';
    [['mulai', mulai], ['selesai', selesai]].forEach(function (x) { var b = $('[data-jdw-buka="' + x[0] + '"]', r); b.classList.toggle('kosong', !x[1]); $('span', b).textContent = x[1] ? KakDok.tglTeks(x[1]) : 'Pilih tanggal'; });
    var dur = KakDok.durasi(mulai, selesai), st = KakDok.statusTahap(mulai, selesai), p = $('[data-jdw-st]', r);
    $('[data-jdw-dur]', r).textContent = dur ? dur + ' hari' : ''; p.hidden = !st[1]; p.className = 'pill k ' + st[0]; p.textContent = st[1];
  },
  segarGantt: function (wadah) {
    var rows = KakDok.bacaJadwal(wadah), g = $('[data-jdw-gantt]', wadah), j = $('[data-jdw-jeda]', wadah);
    if (g) g.innerHTML = KakDok.gantt(rows.map(function (r) { return [r[0], [], r[1], r[2]]; }));
    if (j) j.innerHTML = KakDok.teksJeda(rows);
  },
  gantt: function (rows) {                                     // linimasa setahun anggaran: batang berwarna per tahapan + garis hari ini
    var th = Number(KakDok._tahun) || Sesi.boot.app.tahun, awal = new Date(th, 0, 1), akhir = new Date(th + 1, 0, 1), total = (akhir - awal) / 864e5;
    var pos = function (t) { return Math.max(0, Math.min(100, (keTgl(t) - awal) / 864e5 / total * 100)); };
    var ada = rows.some(function (r) { return r[2] && r[3]; }), kini = new Date(), xKini = kini >= awal && kini < akhir ? (kini - awal) / 864e5 / total * 100 : -1;
    return '<div class="gantt-k"><div class="gantt-bln"><span></span><div>' + BLN.map(function (b) { return '<span>' + b + '</span>'; }).join('') + '</div></div>' +
      rows.map(function (r, i) {
        var ok = r[2] && r[3], kiri = ok ? pos(r[2]) : 0, lebar = ok ? Math.max(1.2, pos(r[3]) + 100 / total - kiri) : 0;
        return '<div class="gantt-r"><span class="gantt-l"><b style="color:' + KakDok.WARNA[i] + '">' + 'ABCDE'.charAt(i) + '</b> ' + e(r[0]) + '</span><div class="gantt-jalur">' +
          (ok ? '<i class="gantt-bar" style="left:' + kiri + '%;width:' + lebar + '%;background:' + KakDok.WARNA[i] + '" title="' + e(r[0] + ': ' + KakDok.tglTeks(r[2]) + ' – ' + KakDok.tglTeks(r[3])) + '"></i>' : '<span class="gantt-kosong">belum dijadwalkan</span>') +
          (xKini >= 0 ? '<i class="gantt-kini" style="left:' + xKini + '%"></i>' : '') + '</div></div>';
      }).join('') + (ada ? '' : '<p class="redup kecil" style="margin:8px 0 0">Linimasa tampil setelah tanggal diisi. Gunakan <b>Susun otomatis</b> untuk mengisi kelima tahapan sekaligus.</p>') + '</div>';
  },
  /* susun jadwal berurutan dari satu tanggal mulai + lama tiap tahapan (hari) */
  susun: function (wadah, segar) {
    var rows = KakDok.bacaJadwal(wadah), th = Number(KakDok._tahun) || Sesi.boot.app.tahun;
    var awal = rows[0][1] || (isoHari() > th + '-01-04' ? isoHari() : th + '-01-04'), BAWAAN = [26, 26, 26, 19, 12];
    var lama = function (r, i) { return KakDok.durasi(r[1], r[2]) || BAWAAN[i]; };
    var m = UI.modal({ judul: 'Susun Jadwal Otomatis', ikon: 'calendar', warna: 'lavender', lebar: true,
      isi: '<form class="form" id="f-susun">' + F.input('mulai', 'Tanggal mulai tahap A (Perencanaan/Persiapan)', awal, { tipe: 'date' }) +
        '<div class="field"><label>Lama tiap tahapan (hari kalender)</label><div class="susun-daftar">' + rows.map(function (r, i) { return '<div class="baris" style="flex-wrap:nowrap"><span class="no-bulat" style="background:' + KakDok.WARNA[i] + ';color:#fff">' + 'ABCDE'.charAt(i) + '</span><span style="flex:1;min-width:0">' + e(r[0]) + '</span><input class="input" style="width:90px" type="number" min="1" max="366" name="d' + i + '" value="' + lama(r, i) + '" aria-label="Lama ' + e(r[0]) + ' (hari)"><span class="redup kecil">hari</span></div>'; }).join('') + '</div>' +
        '<div class="bantu">Tahapan berikutnya dimulai pada hari kerja setelah tahapan sebelumnya selesai (Sabtu/Minggu dilewati)' + (KakDok.jeda() ? '; tahap B dimulai paling cepat ' + KakDok.jeda() + ' hari kalender setelah tahap A selesai' : '') + '. Tanggal tetap bisa diubah satu per satu di kalender.</div></div></form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('check') + 'Terapkan jadwal</button>' });
    $('[data-ok]', m.el).onclick = function () {
      var v = UI.bacaForm($('#f-susun', m.el)); if (!v.mulai) return UI.toast('peringatan', 'Tanggal mulai kosong', 'Pilih tanggal mulai tahap A.');
      var geser = function (t, n) { var d = keTgl(t); d.setDate(d.getDate() + n); return isoHari(d); };
      var kerja = function (t) { var d = keTgl(t); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return isoHari(d); };
      var kursor = kerja(v.mulai), hasil = [];
      rows.forEach(function (r, i) { var n = Math.max(1, Math.min(366, Number(v['d' + i]) || BAWAAN[i])), selesai = geser(kursor, n - 1); hasil.push([kursor, selesai]); kursor = kerja(geser(selesai, i === 0 ? Math.max(1, KakDok.jeda()) : 1)); });
      $$('.jdw-b', wadah).forEach(function (r, i) { KakDok.tulisBaris(r, hasil[i][0], hasil[i][1]); });
      KakDok.segarGantt(wadah); m.tutup(); segar();
      var akhir = hasil[4][1]; if (akhir.slice(0, 4) > String(th)) UI.toast('peringatan', 'Melewati tahun anggaran', 'Tahap E selesai ' + tglPanjang(akhir) + '. Perpendek lama tahapan.');
      else UI.toast('sukses', 'Jadwal disusun', tglPanjang(hasil[0][0]) + ' s.d. ' + tglPanjang(akhir) + '. Jangan lupa Simpan.');
    };
  },
  kumpul: function (el) {                                      // baca seluruh isian dari DOM
    var isi = {};
    $$('[data-k]', el).forEach(function (x) { isi[x.dataset.k] = x.value; });
    $$('[data-jadwal]', el).forEach(function (j) {
      isi[j.dataset.jadwal] = KakDok.bacaJadwal(j).map(function (r) {
        var baris = [r[0], KakDok.bulanRentang(r[1], r[2], KakDok._tahun)]; if (r[1] || r[2]) baris.push(r[1], r[2]); return baris;
      });
    });
    $$('[data-subs]', el).forEach(function (w) {
      var subs = $$('.subs-r', w).map(function (r) { return { kode: $('[data-sub-kode]', r).value.trim(), nama: $('[data-sub-nama]', r).value.trim() }; }).filter(function (x) { return x.kode || x.nama; });
      isi.subs = subs; isi.sub_kegiatan = subs.map(function (x) { return x.nama; }).join('\n'); isi.kode_sub = subs.map(function (x) { return x.kode; }).join('\n').replace(/\n+$/, '');
    });
    return isi;
  },
  cetak: function (d, isi, word) {
    Ekspor.logika().then(function () {
      var html = CC.htmlKAKDok(d, isi, d.opd_nama || d.opd, templateCetak(), { lambang: new URL('img/lambang-kediri.png', location.href).href, tandaDraf: !word });
      var nama = 'KAK ' + (isi.aksi || isi.kegiatan || d.nama_sub || '').replace(/[^\w\s-]/g, '').trim().slice(0, 80);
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
  PETUNJUK: ["namaopdpenyelenggarakegiatanstatistiksektoral", "bidangatauunitkerjayangbertanggungjawabterhadapp", "namakegiatanstatistiksektoralyangdilaksanakanopd", "namaprogrammengikutinomenklatursipdsamadenganrka", "namakegiatanpersissepertidisipdrkadpaopd", "kodedannamasubkegiatanpersissepertidisipdbilaleb", "memuatindikatordantargetkinerjasasaranprogramkeg", "menguraikangambaranumumkondisidanpermasalahanyan", "memuatperaturanperundangundanganyangmenjadilanda", "menjelaskanmaksuddiselenggarakannyakegiatanstati", "menguraikanhasilspesifikyangingindicapaisecarate", "menjelaskansasaranyangingindicapaimelaluipenyele", "menjelaskanprodukkonkretyangdihasilkansepertiada", "menjelaskanmanfaatdanpemanfaatandatayangdihasilk", "memuatindikatordantargetoutputkegiatanstatistiks", "menjelaskanpihakyangmemperolehmanfaatdarihasilke", "menjelaskansumberpendanaannilaipaguanggarankompo", "menguraikanpersonelyangterlibatpembagiantugastan", "menjelaskankebutuhansaranapendukungsepertikuesio", "menjelaskanlokasipelaksanaankegiatancakupanwilay", "mengidentifikasiopdinstansiataupihaklainyangterl", "menjelaskanbatasansubstansikegiatanjenisdatayang", "menguraikandatadasaryangtelahtersediasumberdatai", "menjelaskanpendekatanteknispenyelenggaraanstatis", "menjelaskantahapansecarasistematisaidentifikasik", "menjelaskanmetodepemeriksaanvalidasipengolahanta", "menjelaskanlangkahpenjaminankualitasdatatermasuk", "menjelaskanpenyusunanmetadatastatistikdokumentas", "tabellimatahapanbakudengantanggalmulaidanselesai", "menjelaskanjangkawaktuyangdibutuhkanuntukmenyele", "menjelaskanspesifikasiteknispelaksanaankegiatans", "menjelaskantargetvolumekegiatansecarakuantitatif", "memuatpernyataanbahwakakdisusunsebagaipedomanope", "mencantumkannamaopdkepalaperangkatdaerahjabatann", "memuattempatdantanggalpenyusunantandatangankepal"],            // awal teks petunjuk pada format resmi (bukan isi, diabaikan)
  ALIAS: { unit_kerja: ['bidang unit kerja', 'unit kerja', 'bidang'], aksi: ['judul kegiatan statistik sektoral aksi', 'judul kegiatan statistik sektoral', 'aksi kegiatan', 'aksi'], program: ['nama program', 'program'], kegiatan: ['nama kegiatan', 'kegiatan'],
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

/* =============== Kalender pilih rentang tanggal (jadwal KAK): 2 bulan berdampingan, tahapan lain tampil sebagai garis warna */
var KakKal = {
  HARI: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
  tutup: function () { if (KakKal.el) { KakKal.el.remove(); KakKal.el = null; document.removeEventListener('keydown', KakKal._esc); document.removeEventListener('mousedown', KakKal._luar, true); window.removeEventListener('resize', KakKal._posisi); } },
  buka: function (baris, pilih, tombol, segar) {
    KakKal.tutup();
    var wadah = baris.closest('[data-jadwal]'), i = +baris.dataset.i, semua = KakDok.bacaJadwal(wadah);
    var s = { a: semua[i][1], z: semua[i][2], pilih: pilih, hover: '' }, th = Number(KakDok._tahun) || Sesi.boot.app.tahun;
    var acuan = (pilih === 'selesai' ? s.z || s.a : s.a) || (i > 0 && semua[i - 1][2]) || (isoHari().slice(0, 4) === String(th) ? isoHari() : th + '-01-01');
    var lihat = keTgl(acuan); lihat = new Date(lihat.getFullYear(), lihat.getMonth(), 1);
    var hp = window.innerWidth < 640, el = document.createElement('div');
    el.className = 'kal-pop' + (hp ? ' kal-hp' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pilih tanggal ' + semua[i][0]);
    document.body.appendChild(el); KakKal.el = el;
    var minT = i > 0 ? KakDok.minSetelahA(semua) : '';
    var lain = semua.map(function (r, j) { return j !== i && r[1] && r[2] ? { a: r[1], z: r[2], w: KakDok.WARNA[j], h: 'ABCDE'.charAt(j), n: r[0] } : null; }).filter(Boolean);
    var bulan = function (d0) {
      var y = d0.getFullYear(), mo = d0.getMonth(), awalM = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), sel = [], hari = isoHari();
      for (var k = 0; k < awalM; k++) sel.push('<span class="kal-k"></span>');
      for (var t = 1; t <= n; t++) {
        var iso = y + '-' + ('0' + (mo + 1)).slice(-2) + '-' + ('0' + t).slice(-2), dw = (awalM + t - 1) % 7;
        var ujung = s.pilih === 'selesai' && s.a && !s.z && s.hover && s.hover >= s.a ? s.hover : s.z;
        var dalam = s.a && ujung && iso > s.a && iso < ujung, cls = 'kal-h' + (dw >= 5 ? ' libur' : '') + (iso === hari ? ' kini' : '') + (dalam ? ' dalam' : '') + (iso === s.a ? ' awal' : '') + (iso === ujung && ujung ? ' akhir' : '') + (iso.slice(0, 4) !== String(th) ? ' luar-th' : '') + (minT && iso < minT ? ' mati' : '');
        var tanda = lain.filter(function (x) { return iso >= x.a && iso <= x.z; }).slice(0, 3).map(function (x) { return '<i style="background:' + x.w + '"></i>'; }).join('');
        sel.push('<button type="button" class="' + cls + '" data-tgl="' + iso + '"' + (minT && iso < minT ? ' disabled title="Paling cepat ' + KakDok.jeda() + ' hari setelah Perencanaan/Persiapan selesai"' : '') + ' aria-label="' + t + ' ' + BULAN[mo] + ' ' + y + '"' + (iso === s.a || iso === s.z ? ' aria-pressed="true"' : '') + '><span>' + t + '</span>' + (tanda ? '<em>' + tanda + '</em>' : '') + '</button>');
      }
      return '<div class="kal-bln"><div class="kal-judul">' + BULAN[mo] + ' ' + y + '</div><div class="kal-grid">' + KakKal.HARI.map(function (h, k) { return '<b' + (k >= 5 ? ' class="libur"' : '') + '>' + h + '</b>'; }).join('') + sel.join('') + '</div></div>';
    };
    var gambar = function () {
      var d2 = new Date(lihat.getFullYear(), lihat.getMonth() + 1, 1), dur = KakDok.durasi(s.a, s.z);
      el.innerHTML = '<div class="kal-kepala"><span class="kal-titik" style="background:' + KakDok.WARNA[i] + '">' + 'ABCDE'.charAt(i) + '</span><div style="flex:1;min-width:0"><b>' + e(semua[i][0]) + '</b><div class="redup kecil">' + (s.pilih === 'mulai' ? 'Klik tanggal mulai' : 'Klik tanggal selesai') + (minT ? ' · paling cepat ' + e(KakDok.tglTeks(minT)) : '') + '</div></div><button type="button" class="btn hantu ikon k" data-kal-tutup aria-label="Tutup">' + I('x') + '</button></div>' +
        '<div class="kal-langkah"><button type="button" data-kal-pilih="mulai" class="' + (s.pilih === 'mulai' ? 'aktif' : '') + '"><small>Mulai</small><b>' + (s.a ? KakDok.tglTeks(s.a) : '—') + '</b></button><span class="kal-panah">' + I('chevR', 'kecil') + '</span>' +
        '<button type="button" data-kal-pilih="selesai" class="' + (s.pilih === 'selesai' ? 'aktif' : '') + '"><small>Selesai</small><b>' + (s.z ? KakDok.tglTeks(s.z) : '—') + '</b></button></div>' +
        '<div class="kal-nav"><button type="button" class="btn hantu ikon k" data-kal-geser="-1" aria-label="Bulan sebelumnya">' + I('chevL') + '</button><span class="spasi"></span><button type="button" class="btn hantu k" data-kal-kini>Hari ini</button><button type="button" class="btn hantu ikon k" data-kal-geser="1" aria-label="Bulan berikutnya">' + I('chevR') + '</button></div>' +
        '<div class="kal-dua">' + bulan(lihat) + (hp ? '' : bulan(d2)) + '</div>' +
        (lain.length ? '<div class="kal-legenda">' + lain.map(function (x) { return '<span><i style="background:' + x.w + '"></i>' + x.h + '. ' + e(x.n) + '</span>'; }).join('') + '</div>' : '') +
        '<div class="kal-kaki">' + (s.a ? '<span class="kal-cepat">' + [7, 14, 30].map(function (n) { return '<button type="button" class="chip k" data-kal-tambah="' + n + '">' + n + ' hari</button>'; }).join('') + '</span>' : '') +
        '<span class="spasi"></span><span class="redup kecil">' + (dur ? dur + ' hari kalender' : '') + '</span><button type="button" class="btn hantu k" data-kal-hapus>Kosongkan</button><button type="button" class="btn utama k" data-kal-ok>' + I('check') + 'Selesai</button></div>';
      KakKal._posisi();
    };
    var terap = function () { KakDok.tulisBaris(baris, s.a, s.z); KakDok.segarGantt(wadah); segar(); };
    var geser = function (t, n) { var d = keTgl(t); d.setDate(d.getDate() + n); return isoHari(d); };
    KakKal._posisi = function () {
      if (hp || !KakKal.el) return; var r = tombol.getBoundingClientRect(), w = el.offsetWidth, hgt = el.offsetHeight;
      var kiri = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12), atas = r.bottom + 8;
      if (atas + hgt > window.innerHeight - 12 && r.top - hgt - 8 > 12) atas = r.top - hgt - 8;
      el.style.left = kiri + window.scrollX + 'px'; el.style.top = Math.max(12, atas) + window.scrollY + 'px';
    };
    el.addEventListener('mouseover', function (ev) { var b = ev.target.closest('[data-tgl]'); if (b && s.pilih === 'selesai' && s.a && !s.z && s.hover !== b.dataset.tgl) { s.hover = b.dataset.tgl; gambar(); } });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.tgl) {
        var t = b.dataset.tgl;
        if (s.pilih === 'mulai' || (s.a && t < s.a)) { s.a = t; if (s.z && s.z < t) s.z = ''; s.pilih = 'selesai'; s.hover = ''; terap(); gambar(); }
        else { s.z = t; terap(); gambar(); setTimeout(KakKal.tutup, 260); }
        return;
      }
      if (b.dataset.kalPilih) { s.pilih = b.dataset.kalPilih; if (s.pilih === 'selesai' && !s.a) s.pilih = 'mulai'; gambar(); return; }
      if (b.dataset.kalGeser) { lihat = new Date(lihat.getFullYear(), lihat.getMonth() + Number(b.dataset.kalGeser), 1); gambar(); return; }
      if (b.hasAttribute('data-kal-kini')) { var k0 = new Date(); lihat = new Date(k0.getFullYear(), k0.getMonth(), 1); gambar(); return; }
      if (b.dataset.kalTambah) { s.z = geser(s.a, Number(b.dataset.kalTambah) - 1); terap(); gambar(); return; }
      if (b.hasAttribute('data-kal-hapus')) { s.a = ''; s.z = ''; s.pilih = 'mulai'; terap(); gambar(); return; }
      if (b.hasAttribute('data-kal-ok') || b.hasAttribute('data-kal-tutup')) KakKal.tutup();
    });
    KakKal._esc = function (ev) { if (ev.key === 'Escape') { KakKal.tutup(); tombol.focus(); } };
    KakKal._luar = function (ev) { if (KakKal.el && !KakKal.el.contains(ev.target) && !ev.target.closest('[data-jdw-buka]')) KakKal.tutup(); };
    document.addEventListener('keydown', KakKal._esc); document.addEventListener('mousedown', KakKal._luar, true); window.addEventListener('resize', KakKal._posisi);
    gambar(); var f0 = $('.kal-h.awal, .kal-h.kini, .kal-h', el); if (f0 && !hp) f0.focus({ preventScroll: true });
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
    var kepala = '<div class="kartu kak-kepala"><div class="cincin" style="--p:' + pct + '" data-cincin><b>' + pct + '%</b></div><div class="kak-judul"><div class="kecil redup">' + e(d.opd_nama || d.opd) + ' · Kegiatan Statistik Sektoral' + (d.id_romantik ? ' · dari usulan Romantik' : '') + '</div>' +
      '<h2 data-judul-kak>' + e(isi.aksi || d.judul || 'Judul kegiatan belum diisi') + '</h2><div class="baris kecil">' + (d.status === 'SUBMIT' ? '<span class="pill p-navy k">Submit</span>' : '<span class="pill k">Draf</span>') + 
      '<span class="redup" data-status-simpan>' + (d.diperbarui ? 'Tersimpan ' + e(waktuLalu(d.diperbarui)) : 'Belum disimpan') + '</span></div></div>' +
      '<div class="kak-aksi"><a class="btn hantu" href="#/kak">' + I('chevL') + 'Daftar KAK</a><button class="btn hantu" data-aksi="contoh-kak" data-tip="Contoh KAK terisi: Kompilasi Data Kejadian Bencana 2027 (BPBD)">' + I('eye') + 'Contoh</button><button class="btn" data-aksi="word">' + I('download') + 'Word</button><button class="btn" data-aksi="cetak">' + I('printer') + 'Pratinjau & PDF</button>' +
      (boleh ? '<button class="btn" data-aksi="impor-word" data-tip="Isi formulir dari berkas Word (Template Isian KAK atau Format KAK yang sudah diisi). Hasilnya ditinjau dulu sebelum dipakai.">' + I('import') + 'Impor Word</button><button class="btn utama" data-aksi="simpan">' + I('save') + 'Simpan</button>' : '') + '</div></div>';
    var tabs = '<div class="kak-tab" role="tablist">' + fmt.map(function (t, i) {
      var c = hitungTab(t);
      return '<button role="tab" data-tab="' + t.id + '" class="' + (st.tab === t.id ? 'aktif' : '') + '" aria-selected="' + (st.tab === t.id) + '"><span class="no">' + (c.ok === c.n && c.n ? I('check', 'kecil') : i + 1) + '</span><span class="tl">' + e(t.label) + '<small data-hit="' + t.id + '">' + c.ok + '/' + c.n + ' wajib</small></span></button>';
    }).join('') + '</div>';
    var panel = fmt.map(function (t, i) {
      return '<section class="kak-panel" data-panel="' + t.id + '"' + (st.tab === t.id ? '' : ' hidden') + '>' + t.bagian.map(function (b) {
        var kelas = /KEPALA/.test(b.bab) ? ' pengesahan-kepala' : /PPTK/.test(b.bab) ? ' pengesahan-pptk' : /^JUDUL KEGIATAN/.test(b.bab) ? ' bab-aksi' : /SIPD/.test(b.bab) ? ' bab-sipd' : '';
        var ket = /KEPALA/.test(b.bab) ? 'Pejabat yang menandatangani kolom "Mengesahkan".' : /PPTK/.test(b.bab) ? 'Pejabat Pelaksana Teknis Kegiatan yang menandatangani kolom "Disusun oleh".' :
          /^JUDUL KEGIATAN/.test(b.bab) ? 'Nama kegiatan statistik sektoral yang Anda laksanakan. Menjadi judul KAK di Desk KAK dan di sampul.' : /SIPD/.test(b.bab) ? 'Salin persis dari SIPD (RKA/DPA OPD). Satu kegiatan statistik boleh dibiayai lebih dari satu subkegiatan.' : '';
        return '<div class="kartu kak-bab' + kelas + '"><h3 class="bab">' + (/SIPD/.test(b.bab) ? '<span class="lencana-sipd">SIPD</span>' : /^JUDUL KEGIATAN/.test(b.bab) ? '<span class="lencana-aksi">AKSI</span>' : '') + e(b.bab.replace(/^PENGESAHAN · /, 'PENGESAHAN — ')) + (ket ? '<small>' + ket + '</small>' : '') + '</h3>' +
          '<div class="kak-grid">' + (/^JUDUL KEGIATAN/.test(b.bab) ? '<div class="field"><label>Perangkat Daerah</label><input class="input" value="' + e(d.opd_nama || d.opd) + '" disabled></div>' : '') + b.isian.map(function (f) {
            if (f[0] === 'kode_sub') return '';                                    // kode ikut di daftar subkegiatan
            if (f[0] === 'sub_kegiatan') return '<div class="field penuh" data-field="sub_kegiatan"><label>Subkegiatan <span class="wajib-b">*</span>' + Tip('Kode dan nama subkegiatan persis seperti di SIPD. Klik Tambah subkegiatan bila kegiatan statistik ini dibiayai lebih dari satu subkegiatan.', 'Petunjuk subkegiatan') + '</label>' + KakDok.medan(m.sub_kegiatan, '', boleh, isi) + '</div>';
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
      $('[data-judul-kak]', ctx.el).textContent = isi.aksi || 'Judul kegiatan belum diisi';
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
    ctx.on('input', '[data-k]', function (ev, x) {
      if (x.matches('textarea')) { x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; }
      if (x.hasAttribute('data-rupiah')) { x.value = x.value.replace(/\D/g, ''); $('[data-rupiah-teks]', x.parentNode).textContent = x.value ? 'Rp ' + angka(x.value) : ''; }
      segar();
    });
    ctx.on('click', '[data-pilih-k] button', function (ev, b) { var g = b.closest('[data-pilih-k]'); $$('button', g).forEach(function (x) { x.classList.toggle('aktif', x === b); }); $('[data-k]', g).value = b.dataset.v; segar(); });
    ctx.on('input', '[data-sub-kode],[data-sub-nama]', function () { segar(); });
    ctx.on('click', '[data-sub-tambah]', function (ev, b) { var w = $('[data-subs-daftar]', b.closest('[data-subs]')), n = $$('.subs-r', w).length; if (n >= 15) return UI.toast('peringatan', 'Maksimal 15 subkegiatan', ''); w.insertAdjacentHTML('beforeend', KakDok._barisSub({ kode: '', nama: '' }, n)); $('.subs-r:last-child [data-sub-kode]', w).focus(); segar(); });
    ctx.on('click', '[data-sub-hapus]', function (ev, b) { var w = b.closest('[data-subs-daftar]'), r = b.closest('.subs-r'); if ($$('.subs-r', w).length === 1) { $$('input', r).forEach(function (x) { x.value = ''; }); } else r.remove(); $$('.subs-r .no-bulat', w).forEach(function (x, i) { x.textContent = i + 1; }); segar(); });
    ctx.on('click', '[data-jdw-buka]', function (ev, b) { KakKal.buka(b.closest('.jdw-b'), b.dataset.jdwBuka, b, segar); });
    ctx.on('click', '[data-jdw-susun]', function (ev, b) { KakDok.susun(b.closest('[data-jadwal]'), segar); });
    ctx.on('click', '[data-jdw-lama]', function () {
      var t = KakDok.teksLama(KakDok.kumpul(ctx.el).jadwal_tabel || []), x = $('[data-k="lama"]', ctx.el);
      if (!t) return UI.toast('peringatan', 'Tanggal belum diisi', 'Isi tanggal mulai dan selesai tahapan terlebih dahulu.');
      if (x) { x.value = t; segar(); } UI.toast('sukses', 'Lama pelaksanaan diisi', t);
    });
    var simpanKak = function () {
      st.isi = KakDok.kumpul(ctx.el);
      var kurang = Object.keys(m).filter(function (k) { return m[k].wajib && !KakDok.terisi(st.isi[k]); });
      var jeda = DeskKAK.cekJeda(KakDok.baku(st.isi.jadwal_tabel).map(function (r) { return [r[0], r[2] || '', r[3] || '']; }));
      return simpan('kak.simpan', { id: d.id, opd: d.kode_opd, isi: st.isi }, { sukses: 'Dokumen KAK tersimpan', teks: jeda ? 'Perhatian: ' + jeda : kurang.length ? kurang.length + ' isian wajib belum terisi.' : 'Semua isian wajib sudah lengkap.', render: false })
        .then(function (r2) { st.ubah = false; st.ver = r2.row.diperbarui; var s2 = $('[data-status-simpan]', ctx.el); if (s2) { s2.textContent = 'Tersimpan baru saja'; s2.className = 'redup'; } return r2; });
    };
    ctx.aksi('simpan', simpanKak);
    ctx.aksi('cetak', function () { KakDok.cetak(d, KakDok.kumpul(ctx.el)); });
    ctx.aksi('impor-word', function () {
      KakImpor.mulai(KakDok.kumpul(ctx.el), function (baru) {
        st.isi = Object.assign(KakDok.kumpul(ctx.el), baru); st.ubah = true; st.impor = Object.keys(baru).length;
        if (baru.sub_kegiatan !== undefined || baru.kode_sub !== undefined) delete st.isi.subs;
        if (baru.jadwal_tabel) st.isi.jadwal_tabel = KakDok.baku(baru.jadwal_tabel);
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
window.addEventListener('hashchange', function () { KakKal.tutup(); });
