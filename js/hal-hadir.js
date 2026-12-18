/* hal-hadir.js — Daftar Hadir lewat QR.
   - #/hadir           : Super Admin membuat sesi & QR; Super Admin/PIC memantau dan menyetujui perwakilan.
   - #/isi-hadir/TOKEN : formulir publik (Nama, OPD, No WA) yang dibuka dari QR. */

function norm(v) { return String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); }
var Hadir = {
  STATUS: { HADIR: ['Hadir', 'p-hijau'], MENUNGGU: ['Menunggu', 'p-kuning'], DISETUJUI: ['Perwakilan aktif', 'p-lavender'], DITOLAK: ['Ditolak', 'p-merah'], BERAKHIR: ['Berakhir', ''] },
  tautan: function (s) { return location.href.split('#')[0].replace(/index\.html$/, '') + '#/isi-hadir/' + s.token; },
  qr: function (teks) { return muatSkrip('js/qr.js').then(function () { return window.QRBuat(teks); }); },
  pill: function (st) { var x = Hadir.STATUS[st] || [st, '']; return '<span class="pill k ' + x[1] + '">' + e(x[0]) + '</span>'; },
  jam: function (ms) { if (!ms) return ''; var d = new Date(Number(ms)); return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); },
  formSesi: function (s) {
    s = s || {}; var baru = !s.id;
    var m = UI.modal({ judul: baru ? 'Sesi daftar hadir baru' : 'Ubah sesi', ikon: 'clipCheck', warna: 'mint', isi:
      '<form class="form" id="f-sesi">' + F.input('nama', 'Nama kegiatan', s.nama || '', { wajib: true, ph: 'mis. Desk OPD Hari 1 – Pemutakhiran Data 2027' }) +
      '<div class="grid g2" style="gap:14px">' + F.input('tanggal', 'Tanggal', s.tanggal || isoHari(), { tipe: 'date', wajib: true }) + F.input('selesai', 'Kegiatan selesai pukul', s.selesai || (new Date().getHours() < 15 ? '16:00' : '23:59'), { tipe: 'time', tip: 'Akun perwakilan otomatis nonaktif saat kegiatan selesai, atau 24 jam setelah disetujui bila lebih dulu.' }) + '</div>' +
      F.input('maks_perwakilan', 'Maksimal perwakilan per OPD', s.maks == null ? 2 : s.maks, { tipe: 'number', min: 0, maks: 20, tip: 'Jumlah orang dengan nomor WA di luar akun terdaftar yang boleh mewakili satu OPD di sesi ini. Isi 0 bila tidak menerima perwakilan.' }) + '</form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + (baru ? 'Buat sesi & QR' : 'Simpan') + '</button>' });
    $('[data-ok]', m.el).onclick = function () {
      var fm = $('#f-sesi', m.el), v = UI.bacaForm(fm); v.id = s.id || '';
      simpan('hadir.sesiSimpan', v, { form: fm, sukses: baru ? 'Sesi dibuat' : 'Sesi disimpan', teks: baru ? 'QR siap dicetak atau ditampilkan.' : '', render: false })
        .then(function (r) { m.tutup(); HST.hadir.id = r.sesi.id; Router.tampilkan({ diam: true }); }, function () {});
    };
  },
  poster: function (s, svg) {
    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>QR Daftar Hadir</title><style>@page{size:A4;margin:16mm}body{font-family:Arial,sans-serif;text-align:center;color:#1E1B2E}' +
      'h1{font-size:30pt;margin:6mm 0 2mm}h2{font-size:16pt;font-weight:normal;margin:0 0 8mm}.qr{width:120mm;margin:0 auto;padding:6mm;border:2mm solid #1E1B2E;border-radius:8mm}.qr svg{width:100%;height:auto;display:block}' +
      'ol{text-align:left;width:140mm;margin:10mm auto 0;font-size:13pt;line-height:1.7}.kaki{margin-top:10mm;font-size:10pt;color:#555}</style></head><body>' +
      '<div style="font-size:12pt;letter-spacing:.2em">SIPANDU · ' + e(Sesi.boot.app.setelan && Sesi.boot.app.setelan.NAMA_INSTANSI || 'Diskominfo Kabupaten Kediri') + '</div><h1>DAFTAR HADIR</h1><h2>' + e(s.nama) + '<br>' + e(tglPanjang(s.tanggal)) + '</h2>' +
      '<div class="qr">' + svg + '</div><ol><li>Pindai QR dengan kamera HP.</li><li>Isi <b>nama lengkap</b>, <b>OPD/instansi</b>, dan <b>nomor WhatsApp aktif</b>.</li><li>Bila Anda mewakili pengelola data OPD, tunggu persetujuan panitia. Username dan cara masuk dikirim lewat WhatsApp.</li></ol>' +
      '<div class="kaki">Akun perwakilan berlaku sampai kegiatan selesai (paling lama 24 jam).</div></body></html>';
    Ekspor.pratinjau(html, 'QR ' + s.nama);
  },
  singkat: function (kode) { return String(kode || 'opd').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'opd'; },
  unamePerwakilan: function (r) { return Hadir.singkat(r.opd) + '.' + String(r.hp || '').replace(/\D/g, '').slice(-4); },
  sandiPerwakilan: function (r) { return Hadir.singkat(r.opd) + '@' + new Date().getFullYear(); },
  /* realtime: halaman admin memeriksa isian baru tiap 4 detik (hanya saat tab terlihat), lalu menyegarkan tanpa klik */
  pantau: function (id) {
    clearTimeout(Hadir._t); Hadir._id = id;
    var langkah = function () {
      if (!Router.r || Router.r.id !== 'hadir' || Hadir._id !== id || !Sesi.token) return;
      if (document.hidden || $('.tirai')) { Hadir._t = setTimeout(langkah, 4000); return; }
      var p = { id: id }, k = Data.kunci('hadir.daftar', p), lama = Data.c[k];
      API.panggil('hadir.daftar', p, { diam: true }).then(function (d) {
        var h = hashData(d);
        if (!lama || lama.h !== h) {
          var ada = {}; ((lama && lama.d.rows) || []).forEach(function (r) { ada[r.id] = 1; });
          var baru = lama ? d.rows.filter(function (r) { return !ada[r.id]; }) : [];
          Data.c[k] = { d: d, t: Date.now(), h: h };
          Data.c[Data.kunci('hadir.sesi', {})] && (Data.c[Data.kunci('hadir.sesi', {})].basi = true);
          if (baru.length) UI.toast('info', baru.length === 1 ? 'Peserta baru: ' + baru[0].nama : baru.length + ' peserta baru', baru.map(function (r) { return (r.jenis === 'PERWAKILAN' ? 'Perwakilan ' : 'Hadir ') + r.nama_opd; }).slice(0, 3).join(' · '));
          HST.hadir.baru = {}; baru.forEach(function (r) { HST.hadir.baru[r.id] = 1; });
          Router.segarkanOtomatis();
        }
      }).catch(function () { }).then(function () { Hadir._t = setTimeout(langkah, 4000); });
    };
    Hadir._t = setTimeout(langkah, 4000);
  },
  putus: function (r, setuju) {
    if (setuju) {
      UI.konfirmasi({ judul: 'Setujui ' + r.nama + '?', jenis: 'info', ikon: 'userPlus', ya: 'Setujui', teks: r.jenis === 'SENDIRI' ? 'Akun terdaftar yang sedang nonaktif akan diaktifkan kembali.' : 'Akun perwakilan ' + r.nama_opd + ' dibuat untuk nomor ' + r.hp + ': username ' + Hadir.unamePerwakilan(r) + ', sandi awal ' + Hadir.sandiPerwakilan(r) + ' (atau OTP WhatsApp). Username dikirim lewat WhatsApp dan akun berakhir otomatis saat kegiatan selesai (maks. 24 jam).' +
        (r.tanda.length ? '\n\nPerhatian: ' + r.tanda.map(function (t) { return (HST.hadir.tanda || {})[t] || t; }).join('; ') + '. Konfirmasi langsung ke orangnya sebelum menyetujui.' : '') })
        .then(function (ya) { if (ya) simpan('hadir.putus', { id: r.id, keputusan: 'SETUJU' }, { sukses: 'Disetujui', teks: r.jenis === 'SENDIRI' ? 'Akun diaktifkan kembali.' : 'Akun perwakilan aktif. Username & sandi awal dikirim ke WhatsApp.' }); });
    } else {
      var m = UI.modal({ judul: 'Tolak kehadiran', ikon: 'xCircle', warna: 'rose', sempit: true, isi: '<form class="form" id="f-tolak"><p style="margin:0"><b>' + e(r.nama) + '</b> · ' + e(r.nama_opd) + '</p>' +
        F.area('catatan', 'Alasan', '', { wajib: true, baris: 3, ph: 'mis. Bukan pegawai OPD terkait / sudah diwakili pengelola utama' }) + '</form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn bahaya" data-ok>' + I('xCircle') + 'Tolak</button>' });
      $('[data-ok]', m.el).onclick = function () { var fm = $('#f-tolak', m.el); simpan('hadir.putus', { id: r.id, keputusan: 'TOLAK', catatan: UI.bacaForm(fm).catatan }, { form: fm, sukses: 'Ditolak', teks: 'Alasan tampil di layar peserta.' }).then(function () { m.tutup(); }, function () {}); };
    }
  }
};

/* tab halaman Daftar Hadir: kehadiran per sesi + formulir tanda tangan (tab kedua hanya untuk Super Admin) */
function tabHadir(aktif) {
  if (!Sesi.me || Sesi.me.peran !== 'SUPER_ADMIN' || !Halaman['hadir-ttd']) return '';
  return '<nav class="chips ep-subnav hadir-tab" aria-label="Tab Daftar Hadir">' + [['hadir', 'Sesi & kehadiran', 'clipCheck'], ['hadir-ttd', 'Tanda tangan', 'pencil']].map(function (t) {
    return '<a class="chip' + (t[0] === aktif ? ' aktif' : '') + '" href="#/' + t[0] + '">' + I(t[2], 'kecil') + t[1] + '</a>'; }).join('') + '</nav>';
}
Router.daftar('hadir', {
  judul: 'Daftar Hadir', kerangka: 'daftar',
  sub: function () { return 'Registrasi peserta Desk lewat QR' + Tip('Nomor WA sama dengan akun OPD → **hadir sendiri**. Nomor berbeda → **perwakilan**: setelah disetujui, dibuatkan akun sementara (masuk lewat OTP WhatsApp) yang otomatis nonaktif saat kegiatan selesai atau 24 jam setelah disetujui. Akun asli tetap aktif bersamaan.'); },
  muat: function (q) { var st = HST.hadir = HST.hadir || {}; if (q.id) st.id = q.id; var b = [['hadir.sesi', {}]]; if (st.id) b.push(['hadir.daftar', { id: st.id }]); return b; },
  render: function (ctx, h) {
    var st = ctx.st, sesi = h[0], admin = Sesi.me.peran === 'SUPER_ADMIN';
    if (!st.id && sesi.length) { st.id = (sesi.filter(function (s) { return s.terbuka; })[0] || sesi[0]).id; Router.tampilkan({ diam: true }); return UI.kerangka('daftar'); }
    if (!sesi.length) return tabHadir('hadir') + '<div class="kartu">' + UI.kosong('data', 'Belum ada sesi daftar hadir', admin ? 'Buat sesi untuk mendapatkan QR registrasi.' : 'Super Admin belum membuat sesi.', admin ? '<button class="btn utama" data-aksi="baru">' + I('plus') + 'Buat sesi</button>' : '') + '</div>' + (ctx.aksi('baru', function () { Hadir.formSesi(); }) || '');
    var d = h[1]; if (!d || d.sesi.id !== st.id) { st.id = sesi[0].id; Router.tampilkan({ diam: true }); return UI.kerangka('daftar'); }
    st.tanda = d.tanda; var s = d.sesi, rk = d.rekap, f = st.f || 'SEMUA', cari = norm(st.cari || '');
    var pilih = '<div class="sesi-pilih">' + sesi.map(function (x) {
      return '<button class="sesi-kartu' + (x.id === s.id ? ' aktif' : '') + '" data-sesi="' + x.id + '"><b>' + e(x.nama) + '</b><span>' + e(tglPendek(x.tanggal)) + ' · s.d. ' + e(x.selesai) + '</span><span class="baris">' + (x.terbuka ? '<span class="pill k p-hijau">Terbuka</span>' : '<span class="pill k">Ditutup</span>') +
        (x.jumlah.menunggu ? '<span class="pill k p-kuning">' + x.jumlah.menunggu + ' menunggu</span>' : '') + '<span class="redup kecil">' + x.jumlah.total + ' hadir</span></span></button>';
    }).join('') + (admin ? '<button class="sesi-kartu baru" data-aksi="baru">' + I('plus') + '<b>Sesi baru</b></button>' : '') + '</div>';
    var tautan = Hadir.tautan(s);
    var qrKartu = '<div class="kartu qr-kartu"><div class="kartu-h"><div><h3>QR Registrasi' + Tip('Peserta memindai QR ini dengan kamera HP lalu mengisi nama, OPD, dan nomor WA. QR hanya berlaku selama sesi terbuka. Tekan QR baru bila QR lama tersebar di luar lokasi.') + '</h3></div>' + (s.terbuka ? '<span class="kanan pill k p-hijau">Terbuka s.d. ' + e(s.selesai) + '</span>' : '<span class="kanan pill k">Ditutup</span>') + '</div>' +
      '<div class="qr-gambar' + (s.terbuka ? '' : ' mati') + '" data-qr><div class="sk" style="height:100%;width:100%"></div></div>' +
      '<div class="qr-link"><code>' + e(tautan) + '</code><button class="btn hantu ikon k" data-aksi="salin" data-tip="Salin tautan">' + I('fileText') + '</button></div>' +
      '<div class="baris qr-aksi"><button class="btn utama" data-aksi="poster">' + I('printer') + 'Cetak poster</button><a class="btn" href="' + e(tautan) + '" target="_blank" rel="noopener">' + I('external') + 'Buka formulir</a></div>' +
      (admin ? '<div class="baris qr-aksi"><button class="btn hantu k" data-aksi="ubah">' + I('pencil') + 'Ubah</button><button class="btn hantu k" data-aksi="qrbaru">' + I('refresh') + 'QR baru</button>' +
        (s.status === 'BUKA' ? '<button class="btn hantu k" data-aksi="tutup" style="color:#991B1B">' + I('lock') + 'Tutup sesi</button>' : '<button class="btn hantu k" data-aksi="buka">' + I('key') + 'Buka lagi</button>') + '</div>' : '') +
      '<p class="kecil redup" style="margin:10px 0 0">Maks. ' + s.maks + ' perwakilan per OPD' + Tip('Diatur Super Admin lewat tombol Ubah.') + '</p></div>';
    var stat = '<div class="hadir-stat">' + [['Hadir sendiri', rk.sendiri, 'mint', 'userCheck'], ['Menunggu', rk.menunggu, 'peach', 'clock'], ['Perwakilan', rk.disetujui, 'lavender', 'users'], ['OPD hadir', rk.opd, 'sky', 'building']]
      .map(function (x) { return '<div class="kartu stat-mini"><div class="chip-ikon ' + x[2] + '">' + I(x[3] === 'userCheck' ? 'checkCircle' : x[3]) + '</div><div><b>' + x[1] + '</b><span>' + x[0] + '</span></div></div>'; }).join('') + '</div>';
    var FIL = [['SEMUA', 'Semua', rk.total], ['MENUNGGU', 'Menunggu', rk.menunggu], ['HADIR', 'Hadir sendiri', rk.sendiri], ['DISETUJUI', 'Perwakilan', rk.disetujui], ['DITOLAK', 'Ditolak', rk.ditolak]];
    var rows = d.rows.filter(function (r) {
      if (f === 'DISETUJUI' ? !(r.status === 'DISETUJUI' || r.status === 'BERAKHIR') : f !== 'SEMUA' && r.status !== f) return false;
      return !cari || norm(r.nama + ' ' + r.nama_opd + ' ' + r.hp + ' ' + r.username).indexOf(cari) >= 0;
    });
    var tabel = '<div class="kartu"><div class="kartu-h" style="flex-wrap:wrap;gap:10px"><div class="seg">' + FIL.map(function (x) { return '<button class="' + (f === x[0] ? 'aktif' : '') + '" data-f="' + x[0] + '">' + x[1] + ' <b>' + x[2] + '</b></button>'; }).join('') + '</div>' +
      '<div class="kanan baris"><span class="langsung" data-tip="Daftar ini diperbarui otomatis setiap beberapa detik tanpa perlu memuat ulang."><i></i>Langsung</span><input class="input k" type="search" placeholder="Cari nama, OPD, nomor" value="' + e(st.cari || '') + '" data-cari style="width:220px"><button class="btn k" data-aksi="excel">' + I('download') + 'Excel</button></div></div>' +
      (rows.length ? '<div class="tabel-wrap"><table class="tabel kartu-hp"><thead><tr><th>Waktu</th><th>Nama</th><th>OPD</th><th>WhatsApp</th><th>Jenis</th><th>Status</th><th></th></tr></thead><tbody>' + (st._hl = Hal.potong(rows, st)).rows.map(function (r) {
        var o = Sesi.opdObj(r.opd) || { kode: r.opd, singkatan: r.opd };
        return '<tr class="' + (r.status === 'MENUNGGU' ? 'baris-tunggu' : '') + ((st.baru || {})[r.id] ? ' baris-baru' : '') + '"><td data-l="Waktu" class="nowrap">' + e(String(r.waktu).slice(11, 16)) + '</td>' +
          '<td data-l="Nama"><b>' + e(r.nama) + '</b>' + (r.username ? '<div class="kecil redup">' + e(r.username) + (r.berlaku_sampai ? ' · s.d. ' + e(Hadir.jam(r.berlaku_sampai)) : '') + '</div>' : '') +
          r.tanda.map(function (t) { return '<span class="pill k p-kuning tanda" data-tip="' + e((d.tanda[t] || t) + (r.akun_cocok ? ' (' + r.akun_cocok + ')' : '') + '. Konfirmasi langsung ke orangnya.') + '">' + I('alert', 'kecil') + (t === 'NAMA_SAMA' ? 'Nama sama' : t === 'AKUN_NONAKTIF' ? 'Akun nonaktif' : 'Nomor OPD lain') + '</span>'; }).join('') + '</td>' +
          '<td data-l="OPD"><span class="baris" style="flex-wrap:nowrap">' + monogramOpd(o, 'kecil') + '<span>' + e(o.singkatan || r.opd) + '</span></span></td>' +
          '<td data-l="WhatsApp" class="nowrap"><a href="https://wa.me/' + e(String(r.hp).replace(/^0/, '62')) + '" target="_blank" rel="noopener" data-tip="Hubungi lewat WhatsApp">' + e(r.hp) + '</a></td>' +
          '<td data-l="Jenis">' + (r.jenis === 'SENDIRI' ? '<span class="pill k">Sendiri</span>' : '<span class="pill k p-lavender">Perwakilan</span>') + '</td>' +
          '<td data-l="Status">' + Hadir.pill(r.status) + (r.status === 'DITOLAK' && r.catatan ? '<div class="kecil redup">' + e(r.catatan) + '</div>' : '') + '</td>' +
          '<td class="aksi-sel">' + (r.status === 'MENUNGGU' ? '<button class="btn k utama" data-setuju="' + r.id + '">' + I('check') + 'Setujui</button><button class="btn k hantu" data-tolak="' + r.id + '" style="color:#991B1B">Tolak</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + Hal.kaki(st._hl, 'pengisi') : UI.kosong('data', st.cari || f !== 'SEMUA' ? 'Tidak ada yang cocok' : 'Belum ada yang mengisi', st.cari || f !== 'SEMUA' ? '' : 'Tampilkan QR di meja registrasi.', '')) + '</div>';
    var cariR = function (id) { return d.rows.filter(function (r) { return r.id === id; })[0]; };
    ctx.on('click', '[data-sesi]', function (ev, b) { st.id = b.dataset.sesi; st.f = 'SEMUA'; Router.tampilkan({ diam: true }); });
    Hal.pasang(ctx, st);
    ctx.on('click', '[data-f]', function (ev, b) { st.f = b.dataset.f; st.hal = 1; Router.tampilkan({ diam: true, tetapGulir: true }); });
    ctx.on('input', '[data-cari]', debounce(function (ev, x) { st.cari = x.value; Router.tampilkan({ diam: true, tetapGulir: true }); var c = $('[data-cari]'); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } }, 250));
    ctx.on('click', '[data-setuju]', function (ev, b) { Hadir.putus(cariR(b.dataset.setuju), true); });
    ctx.on('click', '[data-tolak]', function (ev, b) { Hadir.putus(cariR(b.dataset.tolak), false); });
    ctx.aksi('baru', function () { Hadir.formSesi(); });
    ctx.aksi('ubah', function () { Hadir.formSesi(s); });
    ctx.aksi('salin', function () { try { navigator.clipboard.writeText(tautan).then(function () { UI.toast('sukses', 'Tautan disalin', ''); }); } catch (x) { UI.toast('info', 'Salin manual', tautan); } });
    ctx.aksi('poster', function () { Hadir.qr(tautan).then(function (svg) { Hadir.poster(s, svg); }); });
    var status = function (aksi, judul, teks) { UI.konfirmasi({ judul: judul, teks: teks, jenis: 'peringatan', ya: 'Lanjutkan' }).then(function (ya) { if (ya) simpan('hadir.sesiStatus', { id: s.id, aksi: aksi }, { sukses: 'Sesi diperbarui', teks: '' }); }); };
    ctx.aksi('qrbaru', function () { status('QR_BARU', 'Ganti QR?', 'QR dan tautan lama langsung tidak berlaku. Cetak ulang poster setelah ini.'); });
    ctx.aksi('tutup', function () { status('TUTUP', 'Tutup sesi?', 'Formulir tidak menerima isian lagi dan semua akun perwakilan sesi ini langsung nonaktif.'); });
    ctx.aksi('buka', function () { status('BUKA', 'Buka sesi lagi?', 'Formulir kembali menerima isian sampai pukul ' + s.selesai + '. Akun perwakilan yang sudah berakhir tidak aktif kembali.'); });
    ctx.aksi('excel', function () {
      Ekspor.excel('Daftar Hadir ' + s.nama, [{ nama: 'Daftar Hadir', kolom: ['Waktu', 'Nama', 'OPD', 'No WhatsApp', 'Jenis', 'Status', 'Username', 'Berlaku sampai', 'Tanda', 'Diputus oleh', 'Catatan'],
        baris: d.rows.map(function (r) { return [r.waktu, r.nama, r.nama_opd, r.hp, r.jenis === 'SENDIRI' ? 'Hadir sendiri' : 'Perwakilan', (Hadir.STATUS[r.status] || [r.status])[0], r.username, Hadir.jam(r.berlaku_sampai), r.tanda.map(function (t) { return d.tanda[t] || t; }).join('; '), r.diputus_oleh, r.catatan]; }) }]);
    });
    ctx.nanti(function () { Hadir.pantau(s.id); setTimeout(function () { st.baru = {}; }, 3000); });
    ctx.nanti(function (el) { var w = $('[data-qr]', el); Hadir.qr(tautan).then(function (svg) { if (w) w.innerHTML = svg; }, function () { if (w) w.innerHTML = '<p class="redup kecil">QR gagal dibuat. Gunakan tautan di bawah.</p>'; }); });
    return tabHadir('hadir') + '<div class="hadir">' + pilih + '<div class="hadir-grid">' + qrKartu + '<div class="kolom">' + stat + tabel + '</div></div></div>';
  }
});

/* ---------- formulir publik dari QR */
Router.daftar('isi-hadir', {
  publik: true, judul: 'Daftar Hadir',
  muat: function (q, r) { return [['hadir.form', { t: r.args[0] || '' }]]; },
  render: function (ctx, h) {
    var d = h[0], t = ctx.args[0] || '', s = d.sesi, KUNCI = 'sipandu_hadir_' + s.id, simpanan = bacaLokal(KUNCI);
    var kepala = '<div class="logo-l">' + I('clipCheck') + '</div><h1 style="font-size:24px">Daftar Hadir</h1><p class="tagline"><b>' + e(s.nama) + '</b><br>' + e(tglPanjang(s.tanggal)) + ' · ' + e(d.instansi || '') + '</p>';
    var bungkus = function (isi) { return '<div class="layar-login"><div class="login-tengah"><div class="kartu-login hadir-publik">' + kepala + isi + '</div></div><footer class="kaki-login">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU</footer></div>'; };
    if (simpanan && simpanan.ref) {
      ctx.nanti(function (el) { Hadir.lacak(el, t, simpanan, d.kontak, KUNCI); });
      return bungkus('<div data-hasil><div class="status-kirim"><span class="titik"></span><span>Memeriksa status kehadiran…</span></div></div>');
    }
    if (!s.terbuka) return bungkus('<div class="usul-peringatan">' + I('lock') + '<span>Daftar hadir sudah ditutup. Hubungi panitia di meja registrasi.</span></div>');
    var opsi = d.opd.slice().sort(function (a, b) { return a.nama.localeCompare(b.nama); }).map(function (o) { return { v: o.kode, l: o.nama, sub: o.singkatan && o.singkatan !== o.nama ? o.singkatan : '', cari: (o.singkatan || '') + ' ' + o.kode }; });
    ctx.nanti(function (el) {
      var fm = $('#f-hadir', el);
      fm.onsubmit = function (ev) {
        ev.preventDefault(); var v = UI.bacaForm(fm), b = $('[data-kirim]', fm); b.disabled = true;
        API.panggil('hadir.isi', { t: t, nama: v.nama, opd: v.opd, hp: v.hp }).then(function (r) {
          var x = { ref: r.ref, nama: v.nama }; simpanLokal(KUNCI, x);
          $('.hadir-form', el).outerHTML = '<div data-hasil></div>'; Hadir.lacak(el, t, x, d.kontak, KUNCI, r);
        }, function (er) { b.disabled = false; if (er.fields) UI.tandaiGalat(fm, er.fields); UI.galat(er); });
      };
    });
    return bungkus('<form class="form hadir-form" id="f-hadir" novalidate>' +
      F.input('nama', 'Nama lengkap', '', { wajib: true, ph: 'Nama sesuai identitas', auto: 'name' }) +
      F.cari('opd', 'OPD / Instansi', '', opsi, { wajib: true, ph: 'Ketik nama atau singkatan, mis. dkpp' }) +
      F.input('hp', 'No WhatsApp aktif', '', { wajib: true, tipe: 'tel', ph: '08xxxxxxxxxx', auto: 'tel', tip: 'Bila nomor ini sama dengan akun pengelola data OPD, Anda tercatat hadir langsung. Bila berbeda, Anda tercatat sebagai perwakilan dan menunggu persetujuan panitia.' }) +
      '<button class="btn utama l blok" data-kirim type="submit">' + I('send') + 'Kirim kehadiran</button></form>');
  }
});

/* status setelah mengisi: hadir / menunggu (dipantau tiap 5 dtk) / disetujui (username + tombol masuk) / ditolak */
Hadir.lacak = function (el, t, x, kontak, KUNCI, awal) {
  var w = $('[data-hasil]', el), coba = 0, henti = false;
  var tampil = function (r) {
    if (!w || !document.body.contains(w)) { henti = true; return; }
    var masuk = r.username ? '<div class="hadir-akun"><div class="kecil redup">Username untuk masuk</div><b>' + e(r.username) + '</b>' +
      (r.sandi ? '<div class="hadir-sandi"><span class="kecil redup">Sandi awal</span><code>' + e(r.sandi) + '</code></div>' : '') +
      (r.berlaku_sampai ? '<div class="kecil redup">Berlaku sampai ' + e(Hadir.jam(r.berlaku_sampai)) + '</div>' : '') +
      '<button class="btn utama blok" data-masuk style="margin-top:10px">' + I('chat') + 'Masuk dengan OTP WhatsApp</button>' +
      (r.sandi ? '<button class="btn blok" data-masuk-sandi style="margin-top:8px">' + I('lock') + 'Masuk dengan sandi awal</button>' : '') + '</div>' : '';
    var isi = r.status === 'HADIR' ? '<div class="hadir-ok">' + I('checkCircle') + '<div><b>Terima kasih, ' + e(r.nama) + '</b><span>Kehadiran Anda untuk ' + e(r.nama_opd) + ' tercatat.</span></div></div>' + masuk
      : r.status === 'DISETUJUI' ? '<div class="hadir-ok">' + I('checkCircle') + '<div><b>Disetujui sebagai perwakilan</b><span>' + e(r.nama_opd) + '</span></div></div>' + masuk
        : r.status === 'MENUNGGU' ? '<div class="hadir-tunggu"><span class="titik"></span><div><b>Menunggu persetujuan panitia</b><span>Anda tercatat sebagai perwakilan ' + e(r.nama_opd) + '. Halaman ini diperbarui otomatis; username juga dikirim lewat WhatsApp.</span></div></div>'
          : r.status === 'DITOLAK' ? '<div class="usul-peringatan">' + I('xCircle') + '<span><b>Kehadiran tidak disetujui.</b> ' + e(r.catatan || '') + ' Hubungi panitia di meja registrasi.</span></div>'
            : '<div class="usul-peringatan">' + I('clock') + '<span>Akses perwakilan Anda sudah berakhir.</span></div>';
    w.innerHTML = isi + '<div data-kontak-hadir></div><button type="button" class="btn hantu k blok" data-isi-lagi style="margin-top:8px">Isi untuk orang lain</button>';
    if (kontak && kontak.ada) KontakWA.pasang($('[data-kontak-hadir]', w), kontak);
    var bm = $('[data-masuk]', w); if (bm) bm.onclick = function () { simpanLokal('sipandu_uname', r.username); Login.tab = 'otp'; location.href = './#/dashboard'; };
    var bs = $('[data-masuk-sandi]', w); if (bs) bs.onclick = function () { simpanLokal('sipandu_uname', r.username); Login.tab = 'sandi'; location.href = './#/dashboard'; };
    $('[data-isi-lagi]', w).onclick = function () { try { localStorage.removeItem(KUNCI); } catch (z) { } henti = true; Router.tampilkan(); };
    if (r.status === 'MENUNGGU' && !henti) setTimeout(cek, coba++ < 12 ? 5000 : 15000);
  };
  var cek = function () { if (henti) return; API.panggil('hadir.status', { t: t, ref: x.ref }, { diam: true }).then(tampil, function (er) { if (er.code === 'NOT_FOUND') { try { localStorage.removeItem(KUNCI); } catch (z) { } Router.tampilkan(); } else setTimeout(cek, 8000); }); };
  if (awal) tampil({ status: awal.status, nama: x.nama, nama_opd: '', username: '' });
  cek();
};
