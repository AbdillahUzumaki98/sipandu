/* hal-admin.js — Pengaturan Super Admin: Akun & Peran, Nomor HP (CRM kontak WA), Template BA, Integrasi WhatsApp (token, matriks, blast, antrean),
   Migrasi Data dari spreadsheet daftar data, dan Log perubahan. */
'use strict';

var TAB_ADMIN = [['akun', 'Akun & Peran', 'users'], ['pic', 'PIC Pengampu', 'userPlus'], ['hp', 'Nomor HP', 'phone'], ['template', 'Template BA', 'fileText'], ['fonnte', 'Integrasi WhatsApp', 'chat'], ['migrasi', 'Migrasi Data', 'import'], ['pengumuman', 'Pengumuman', 'bell'], ['desk', 'Desk & Romantik', 'clipboard'], ['cadangan', 'Cadangan Data', 'shield'], ['log', 'Log', 'history'], ['qr', 'QR Aplikasi', 'grid']];
function tabBoleh() { return Sesi.me && Sesi.me.peran === 'SUPER_ADMIN' ? TAB_ADMIN : TAB_ADMIN.filter(function (t) { return t[0] === 'qr' || t[0] === 'desk'; }); }
function tabAdmin(q) { var t = (q && q.tab) || (HST.pengaturan && HST.pengaturan.tab) || 'akun', ok = tabBoleh(); return ok.some(function (x) { return x[0] === t; }) ? t : ok[0][0]; }
var ADMIN_MUAT = { akun: [['admin.users', {}], ['admin.pengaturan', {}]], hp: [['admin.users', {}]], template: [['admin.pengaturan', {}]], fonnte: [['admin.pengaturan', {}], ['admin.blastList', {}]], migrasi: [], log: [['admin.log', {}]], qr: [], pengumuman: [['admin.pengaturan', {}]], cadangan: [['admin.cadangan', {}]], desk: [['admin.deskSetelan', {}]], pic: [['admin.picData', {}], ['admin.laporanPic', {}]] };

function modalAkun(u) {
  u = u || { peran: 'OPD', aktif: true, opd_diampu: [] };
  var k = K(), opd = Sesi.boot.opd;
  var isi = '<form class="form" id="f-akun"><div class="grid g2" style="gap:14px">' + F.input('username', 'Username', u.username || '', { wajib: true, ph: 'mis. diskominfo.rina', auto: 'off' }) + F.input('nama', 'Nama lengkap', u.nama || '', { wajib: true }) +
    F.input('jabatan', 'Jabatan', u.jabatan || '') + F.input('email', 'Email (opsional)', u.email || '', { tipe: 'email' }) +
    F.input('no_hp', 'Nomor WhatsApp', u.no_hp || '', { tipe: 'tel', ph: '08…', tip: 'Dipakai untuk OTP login & notifikasi.' }) + F.select('peran', 'Peran', u.peran, k.peran.map(function (p) { return { v: p.kode, l: p.label }; })) + '</div>' +
    '<div data-blok="OPD">' + F.select('kode_opd', 'OPD', u.kode_opd || '', [{ v: '', l: '— pilih OPD —' }].concat(opd.map(function (o) { return { v: o.kode, l: o.nama }; }))) + '</div>' +
    '<div data-blok="PIC" class="field"><div class="lbl">OPD yang didampingi <span class="redup kecil">(kosong = semua OPD; PIC tetap bisa membuka OPD mana pun)</span></div><div style="max-height:200px;overflow:auto;border:1px solid var(--garis);border-radius:10px;padding:6px 10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">' +
    opd.map(function (o) { return '<label class="cek kecil"><input type="checkbox" name="opd_diampu" data-grup="1" value="' + o.kode + '"' + ((u.opd_diampu || []).indexOf(o.kode) >= 0 ? ' checked' : '') + '><span>' + e(o.singkatan) + '</span></label>'; }).join('') + '</div></div>' +
    '<div class="grid g2" style="gap:14px;align-items:end">' + F.input('password', u.id ? 'Sandi baru (opsional)' : 'Sandi (opsional)', '', { tipe: 'password', auto: 'new-password', tip: 'Kosongkan bila pengguna masuk dengan OTP WhatsApp.' }) +
    '<label class="baris" style="padding-bottom:22px">' + F.saklar('aktif', u.aktif !== false) + '<b>Akun aktif</b></label></div></form>';
  var m = UI.modal({ judul: u.id ? 'Ubah Akun' : 'Tambah Akun', ikon: u.id ? 'user' : 'userPlus', isi: isi, lebar: true,
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan akun</button>' });
  var atur = function () { var p = $('[name=peran]', m.el).value; $$('[data-blok]', m.el).forEach(function (b) { b.hidden = b.dataset.blok !== p; }); };
  $('[name=peran]', m.el).onchange = atur; atur();
  $('[data-ok]', m.el).onclick = function () {
    var fm = $('#f-akun', m.el), v = UI.bacaForm(fm); v.id = u.id;
    simpan('admin.userSimpan', v, { form: fm, sukses: u.id ? 'Akun diperbarui' : 'Akun ditambahkan', teks: v.username + ' · ' + (k.peran.filter(function (p) { return p.kode === v.peran; })[0] || {}).label }).then(function () { m.tutup(); });
  };
}

Router.daftar('pengaturan', {
  judul: 'Pengaturan', sub: function () { return Sesi.me.peran === 'SUPER_ADMIN' ? 'Kelola akun pengguna, hak akses OPD, dan integrasi WhatsApp' : 'Template pengingat KAK dan QR alamat aplikasi'; }, cari: 'Cari akun atau OPD…', kerangka: 'tabel',
  muat: function (q) { return ADMIN_MUAT[tabAdmin(q)] || []; },
  render: function (ctx, h) {
    var st = ctx.st, tab = tabAdmin(ctx.q); st.tab = tab;
    var tabs = '<div class="chips" style="margin-bottom:20px">' + tabBoleh().map(function (t) { return '<a class="chip' + (t[0] === tab ? ' aktif' : '') + '" href="#/pengaturan?tab=' + t[0] + '" style="text-decoration:none;' + (t[0] === tab ? 'background:var(--lime);border-color:var(--lime);color:var(--ink)' : '') + '">' + I(t[1 + 1], 'kecil') + t[1] + '</a>'; }).join('') + '</div>';
    var isi = (Admin[tab] || function () { return ''; })(ctx, h, st);
    return tabs + isi;
  }
});

var Admin = {
  /* ---------- PIC pengampu: tunjuk PIC (tim Ali, Diesta, Safril) dan OPD yang diampu masing-masing */
  pic: function (ctx, h, st) {
    var d = h[0], WARNA = ['#7C6FD0', '#16A34A', '#D97706', '#2A78D6', '#EC4899', '#0891B2'], q = String(st.cariPic || '').toLowerCase();
    var cocokTim = function (nama) { return d.pic.filter(function (u) { var n = String(u.nama || '').toLowerCase(); return n === nama.toLowerCase() || n.indexOf(nama.toLowerCase() + ' ') === 0 || n.split(/\s+/).indexOf(nama.toLowerCase()) >= 0; })[0]; };
    var urutPic = []; d.tim.forEach(function (n) { var u = cocokTim(n); if (u && urutPic.indexOf(u) < 0) urutPic.push(u); });
    d.pic.forEach(function (u) { if (urutPic.indexOf(u) < 0) urutPic.push(u); });
    var warna = function (u) { return WARNA[urutPic.indexOf(u) % WARNA.length]; };
    var asal = JSON.stringify(d.pic.map(function (u) { return [u.id, u.opd_diampu]; }));
    if (st.picAsal !== asal) { st.picAsal = asal; st.peta = {}; d.opd.forEach(function (o) { var u = urutPic.filter(function (p) { return (p.opd_diampu || []).indexOf(o.kode) >= 0; })[0]; st.peta[o.kode] = u ? u.id : ''; }); st.picUbah = false; }
    var hitung = function (id) { return Object.keys(st.peta).filter(function (k) { return st.peta[k] === id; }).length; };
    var kosong = d.opd.filter(function (o) { return !st.peta[o.kode]; }).length;
    var kartu = d.tim.map(function (n) {
      var u = cocokTim(n);
      if (!u) return '<div class="pic-kartu belum"><span class="pic-av" style="background:#EEE">' + e(n.slice(0, 2).toUpperCase()) + '</span><div><b>' + e(n) + '</b><div class="redup kecil">Akun PIC belum ada</div></div><button class="btn utama k" data-buat-pic="' + e(n) + '">' + I('userPlus') + 'Buat akun</button></div>';
      return '<div class="pic-kartu" style="--w:' + warna(u) + '"><span class="pic-av">' + e(u.inisial || n.slice(0, 2)) + '</span><div style="flex:1;min-width:0"><b>' + e(u.nama) + '</b><div class="redup kecil">@' + e(u.username) + (u.aktif ? '' : ' · nonaktif') + '</div></div><span class="pic-n" data-pic-n="' + u.id + '">' + hitung(u.id) + '<small>OPD</small></span></div>';
    }).join('') + urutPic.filter(function (u) { return !d.tim.some(function (n) { return cocokTim(n) === u; }); }).map(function (u) {
      return '<div class="pic-kartu" style="--w:' + warna(u) + '"><span class="pic-av">' + e(u.inisial) + '</span><div style="flex:1;min-width:0"><b>' + e(u.nama) + '</b><div class="redup kecil">PIC lain · @' + e(u.username) + '</div></div><span class="pic-n" data-pic-n="' + u.id + '">' + hitung(u.id) + '<small>OPD</small></span></div>';
    }).join('');
    var opd = d.opd.filter(function (o) { return !q || (o.nama + ' ' + o.singkatan + ' ' + o.kode).toLowerCase().indexOf(q) >= 0; });
    var baris = opd.map(function (o, i) {
      var v = st.peta[o.kode] || '';
      return '<div class="pic-baris' + (v ? '' : ' kosong') + '"><span class="no-bulat">' + (d.opd.indexOf(o) + 1) + '</span><div class="pic-opd">' + monogramOpd(o, 'kecil') + '<div style="min-width:0"><b>' + e(o.singkatan || o.kode) + '</b><small>' + e(o.nama) + '</small></div></div>' +
        '<div class="pic-pilih" role="radiogroup" aria-label="PIC untuk ' + e(o.nama) + '">' + urutPic.map(function (u) { return '<button type="button" role="radio" aria-checked="' + (v === u.id) + '" class="' + (v === u.id ? 'aktif' : '') + '" style="--w:' + warna(u) + '" data-peta="' + o.kode + '" data-pic="' + u.id + '">' + e(String(u.nama).split(/\s+/)[0]) + '</button>'; }).join('') +
        '<button type="button" class="' + (v ? '' : 'aktif nol') + '" data-peta="' + o.kode + '" data-pic="" aria-label="Tanpa PIC">—</button></div></div>';
    }).join('');
    /* laporan WhatsApp Super Admin → PIC: kemajuan Pemutakhiran Data & KAK OPD dampingan + komponen yang perlu segera ditindaklanjuti */
    var lp = h[1] || { pic: [], tpl: [] }, bar = function (v, w) { return v === null || v === undefined ? '<span class="redup kecil">-</span>' : '<span class="lap-bar"><i style="width:' + v + '%;background:' + w + '"></i></span><b class="tnum">' + v + '%</b>'; };
    var kartuLap = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('wa') + '</div><div style="flex:1"><h3>Laporan WhatsApp ke PIC</h3><div class="sub">Rekap kemajuan Pemutakhiran Data dan penyusunan KAK tiap OPD dampingan, lengkap dengan komponen yang perlu segera ditindaklanjuti. Pesan dibuka di WhatsApp Anda; template diatur di Pengaturan → Desk &amp; Romantik.</div></div></div>' +
      (lp.pic.length ? '<div class="lap-pic">' + lp.pic.map(function (u) {
        var w = warna(urutPic.filter(function (x) { return x.id === u.id; })[0]) || '#16A34A';
        return '<div class="lap-pic-kartu" style="--w:' + w + '"><div class="lap-pic-h"><span class="pic-av">' + e(u.inisial) + '</span><div style="flex:1;min-width:0"><b>' + e(u.nama) + '</b><div class="redup kecil">' + (u.semua ? 'Semua OPD' : u.opd.length + ' OPD dampingan') + ' · ' + (u.hp ? e(u.hp) : '<span style="color:#B45309">nomor WA belum ada</span>') + '</div></div>' +
          Ingatkan.tombol('data-lap="' + u.id + '"' + (u.intl ? '' : ' data-tip="Lengkapi nomor WhatsApp PIC di tab Nomor HP"'), 'Kirim laporan', true) + '</div>' +
          '<div class="lap-angka"><div><small>Pemutakhiran data</small>' + bar(u.data_persen, '#2A78D6') + '</div><div><small>Penyusunan KAK</small>' + bar(u.kak_persen, '#16A34A') + '</div><div><small>Perlu tindak lanjut</small><b class="tnum">' + u.perlu + '</b><span class="redup kecil"> OPD</span></div></div>' +
          (u.opd.length ? '<details class="lap-rinci"><summary>Rincian per OPD</summary><div style="overflow-x:auto"><table class="tabel k"><thead><tr><th>OPD</th><th>Data</th><th>KAK</th><th>Segera ditindaklanjuti</th></tr></thead><tbody>' +
            u.opd.map(function (o) { return '<tr><td><b>' + e(o.singkatan) + '</b></td><td>' + bar(o.data, '#2A78D6') + '</td><td>' + bar(o.kak, '#16A34A') + '</td><td class="kecil">' + (o.tindak.length ? e(o.tindak.join('; ')) : '<span style="color:#166534">' + I('check', 'kecil') + ' lengkap</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></details>' : '') + '</div>';
      }).join('') + '</div>' : UI.kosong('users', 'Belum ada PIC aktif', 'Buat akun PIC dan bagi OPD dampingannya terlebih dahulu.')) + '</div>';
    ctx.on('click', '[data-lap]', function (ev, b) {
      var u = lp.pic.filter(function (x) { return x.id === b.dataset.lap; })[0]; if (!u) return;
      Ingatkan.modal({ jenis: 'LAPORAN', judulModal: 'Kirim laporan ke PIC lewat WhatsApp', labelKirim: 'Kirim ke PIC', ikon: 'activity', baris: 12, judul: 'Laporan kemajuan OPD dampingan',
        ringkas: (u.semua ? 'semua OPD' : u.opd.length + ' OPD') + ' · data ' + u.data_persen + '% · KAK ' + u.kak_persen + '%',
        kosongTeks: 'Nomor WhatsApp ' + e(u.nama) + ' belum ada atau tidak valid. Lengkapi di <a href="#/pengaturan?tab=hp">Pengaturan → Nomor HP</a>.',
        vars: u.vars,
        catat: function () { return T('admin.laporanCatat', { id: u.id, judul: 'kemajuan ' + u.opd.length + ' OPD' }); } },
      { opd_nama: u.nama, kontak: u.intl ? [{ id: u.id, nama: u.nama, jabatan: u.jabatan, hp: u.hp, intl: u.intl }] : [], tpl: lp.tpl, batas: lp.batas, sisa: lp.sisa, link: lp.link, instansi: lp.instansi, vars: lp.vars });
    });
    var isi = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('users') + '</div><div style="flex:1"><h3>Tim PIC pendamping</h3><div class="sub">Setiap OPD didampingi satu PIC. PIC menerima notifikasi WhatsApp usulan dan KAK dari OPD yang diampunya.</div></div></div><div class="pic-tim">' + kartu + '</div></div>' +
      '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('building') + '</div><div style="flex:1"><h3>Pembagian OPD</h3><div class="sub">' + d.opd.length + ' OPD · <span data-pic-kosong>' + kosong + '</span> belum punya PIC. PIC tanpa OPD sama sekali dianggap mendampingi semua OPD.</div></div></div>' +
      '<div class="baris" style="margin-bottom:12px"><div class="cari-mini">' + I('search', 'kecil') + '<input class="input k" placeholder="Cari OPD…" data-cari-pic value="' + e(st.cariPic || '') + '"></div><span class="spasi"></span>' +
      (urutPic.length ? '<button class="btn k" data-aksi="pic-rata">' + I('refresh') + 'Bagi rata otomatis</button>' : '') + '<button class="btn hantu k" data-aksi="pic-kosong">Kosongkan</button><button class="btn utama" data-aksi="pic-simpan">' + I('save') + 'Simpan pembagian</button></div>' +
      (urutPic.length ? '<div class="pic-daftar">' + baris + '</div>' : UI.kosong('users', 'Belum ada akun PIC', 'Buat akun PIC Ali, Diesta, dan Safril terlebih dahulu.')) + '</div>';
    var segarAngka = function () { urutPic.forEach(function (u) { var x = $('[data-pic-n="' + u.id + '"]', ctx.el); if (x) x.firstChild.nodeValue = hitung(u.id); }); var k = $('[data-pic-kosong]', ctx.el); if (k) k.textContent = d.opd.filter(function (o) { return !st.peta[o.kode]; }).length; };
    ctx.on('click', '[data-peta]', function (ev, b) {
      st.peta[b.dataset.peta] = b.dataset.pic; st.picUbah = true;
      $$('[data-peta="' + b.dataset.peta + '"]', ctx.el).forEach(function (x) { var on = x === b; x.classList.toggle('aktif', on); x.classList.toggle('nol', on && !x.dataset.pic); x.setAttribute('aria-checked', on); });
      b.closest('.pic-baris').classList.toggle('kosong', !b.dataset.pic); segarAngka();
    });
    ctx.on('input', '[data-cari-pic]', function (ev, x) { st.cariPic = x.value; clearTimeout(st._tc); st._tc = setTimeout(function () { Router.tampilkan({ diam: true, tetapGulir: true }); setTimeout(function () { var i = $('[data-cari-pic]', ctx.el); if (i) { i.focus(); i.selectionStart = i.selectionEnd = i.value.length; } }, 20); }, 250); });
    ctx.on('click', '[data-buat-pic]', function (ev, b) { modalAkun({ peran: 'PIC', nama: b.dataset.buatPic, username: b.dataset.buatPic.toLowerCase(), aktif: true, opd_diampu: [] }); });
    ctx.aksi('pic-rata', function () {
      var tim = urutPic.filter(function (u) { return u.aktif; }); if (!tim.length) return;
      d.opd.forEach(function (o, i) { st.peta[o.kode] = tim[i % tim.length].id; }); st.picUbah = true; Router.segarkanDiam();
      UI.toast('info', 'OPD dibagi rata', tim.map(function (u) { return u.nama + ' ' + hitung(u.id); }).join(' · ') + '. Tekan Simpan pembagian.');
    });
    ctx.aksi('pic-kosong', function () { d.opd.forEach(function (o) { st.peta[o.kode] = ''; }); st.picUbah = true; Router.segarkanDiam(); });
    ctx.aksi('pic-simpan', function () {
      simpan('admin.picAtur', { peta: st.peta }, { popup: true, sukses: 'Pembagian PIC disimpan', teks: function (r) { return r.pic.map(function (p) { return p.nama + ': ' + p.opd.length + ' OPD'; }).join(' · '); } })
        .then(function () { st.picAsal = null; }, function () { });
    });
    return '<div style="display:grid;gap:18px">' + kartuLap + isi + '</div>';
  },
  /* ---------- Desk KAK & Romantik: isian variabel & template pesan (Admin & Super Admin), jeda jadwal dan dokumen persiapan Romantik (Super Admin) */
  desk: function (ctx, h, st) {
    var d = h[0], sup = Sesi.me.peran === 'SUPER_ADMIN';
    var asal = JSON.stringify([d.tpl, d.tplData, d.tplPic, d.items, d.jeda, d.tplVar]);
    if (st.deskAsal !== asal) { st.deskAsal = asal; st.tvF = null; st.tv = JSON.parse(JSON.stringify((d.tplVar || {}).tambahan || [])); st.tpl = JSON.parse(JSON.stringify(d.tpl)); st.tplData = JSON.parse(JSON.stringify(d.tplData || [])); st.tplPic = JSON.parse(JSON.stringify(d.tplPic || [])); st.items = JSON.parse(JSON.stringify(d.items)); }
    var setelan = Sesi.boot.app.setelan || {};
    /* dua jenis template pengingat (seragam): Desk KAK & Pemutakhiran Data */
    var JENIS = {
      tpl: { judul: 'Template pengingat Desk KAK', sub: 'Dipakai tombol <b>Ingatkan OPD</b> di Desk KAK (tab Usulan dan Proses).', bawaan: d.tplBawaan,
        VAR: [['nama', 'nama penerima'], ['opd', 'nama OPD'], ['kegiatan', 'judul kegiatan'], ['progres', 'kemajuan KAK (%)'], ['status', 'draf / sudah dikirim'], ['batas', 'batas desk'], ['sisa', 'sisa hari'], ['link', 'alamat SIPANDU'], ['instansi', 'nama instansi']],
        contoh: { nama: 'Rina Wijaya', opd: 'Dinas Pendidikan', kegiatan: 'Kompilasi Data Kependidikan Kabupaten Kediri', progres: '64', status: 'masih draf' } },
      tplData: { judul: 'Template pengingat Pemutakhiran Data', sub: 'Dipakai tombol <b>Ingatkan OPD</b> di Pemutakhiran Data. <code>{capaian}</code> dan <code>{kurang}</code> otomatis berisi rincian kemajuan OPD tersebut.', bawaan: d.tplDataBawaan || [],
        VAR: [['nama', 'nama penerima'], ['opd', 'nama OPD'], ['progres', 'kemajuan (%)'], ['total', 'jumlah data'], ['capaian', 'daftar capaian per komponen'], ['kurang', 'daftar kekurangan'], ['kurang_singkat', 'kekurangan satu baris'], ['batas', 'batas desk'], ['sisa', 'sisa hari'], ['link', 'alamat SIPANDU'], ['instansi', 'nama instansi']],
        contoh: { nama: 'Rina Wijaya', opd: 'Dinas Pendidikan', progres: '53', total: '33', capaian: '✅ Status dikonfirmasi: 6% (2/33)\n✅ Jadwal rilis terisi: 6% (2/33)\n✅ Klasifikasi terisi: 100% (33/33)', kurang: '• 31 data belum dikonfirmasi\n• 31 data tanpa jadwal rilis', kurang_singkat: '31 belum dikonfirmasi, 31 tanpa jadwal rilis' } },
      tplPic: { judul: 'Template laporan ke PIC', sub: 'Khusus Super Admin. Dipakai tombol <b>Kirim laporan</b> di Pengaturan → PIC Pengampu. <code>{rincian}</code> dan <code>{prioritas}</code> otomatis berisi kemajuan tiap OPD dampingan PIC tersebut.', bawaan: d.tplPicBawaan || [], hanyaSuper: true,
        VAR: [['nama', 'nama PIC'], ['tanggal', 'tanggal hari ini'], ['jumlah_opd', 'jumlah OPD dampingan'], ['data_persen', 'rata-rata pemutakhiran data (%)'], ['kak_persen', 'rata-rata penyusunan KAK (%)'], ['rincian', 'rincian per OPD (data + KAK)'], ['rincian_data', 'rincian data per OPD'], ['rincian_kak', 'rincian KAK per OPD'], ['prioritas', 'OPD yang perlu segera ditindaklanjuti'], ['batas', 'batas desk'], ['sisa', 'sisa hari'], ['link', 'alamat SIPANDU'], ['instansi', 'nama instansi']],
        contoh: { nama: 'Ali', tanggal: tglPanjang(isoHari()), jumlah_opd: '2', data_persen: '68', kak_persen: '45',
          rincian: '*1. BKAD*\n📊 Data *52%* — 12 belum dikonfirmasi, 9 tanpa jadwal rilis\n📝 KAK *30%* (0/2 terkirim) — 1 kegiatan belum dibuat KAK, 1 KAK draf belum lengkap\n\n*2. Diskominfo*\n📊 Data *88%* — 5 tanpa jadwal rilis\n📝 KAK *60%* (1/3 terkirim) — 2 KAK draf belum lengkap',
          rincian_data: '1. *BKAD* — *52%* — 12 belum dikonfirmasi, 9 tanpa jadwal rilis\n2. *Diskominfo* — *88%* — 5 tanpa jadwal rilis', rincian_kak: '1. *BKAD* — *30%* (0/2 terkirim) — 1 kegiatan belum dibuat KAK\n2. *Diskominfo* — *60%* (1/3 terkirim) — 2 KAK draf belum lengkap',
          prioritas: '• *BKAD*: 12 data belum dikonfirmasi; 9 data tanpa jadwal rilis; 1 kegiatan belum dibuat KAK\n• *Diskominfo*: 5 data tanpa jadwal rilis; 2 KAK draf belum lengkap' } }
    };
    var TV = d.tplVar || { vars: {}, atur: {}, umum: {}, tambahan: [] }, vb = Ingatkan.varBersama({ vars: TV, batas: setelan.BATAS_DESK, instansi: setelan.NAMA_INSTANSI });
    Object.keys(JENIS).forEach(function (j) {
      Object.assign(JENIS[j].contoh, vb);
      var ada = {}; JENIS[j].VAR.forEach(function (x) { ada[x[0]] = 1; });
      if (!ada.tanggal) JENIS[j].VAR.splice(JENIS[j].VAR.length - 4, 0, ['tanggal', 'tanggal hari ini']);
      (TV.tambahan || []).forEach(function (x) { if (x.kode && !ada[x.kode]) JENIS[j].VAR.push([x.kode, (x.ket || 'variabel buatan sendiri') + ': ' + x.nilai]); });
    });
    /* isian variabel bersama: {tanggal} {batas} {sisa} {link} {instansi} + variabel buatan sendiri */
    var A = st.tvF || TV.atur || {}, U = TV.umum || {};
    var barisVar = function (kode, ket, isian) { return '<div class="tv-baris"><div class="tv-kode"><code>{' + kode + '}</code><small>' + ket + '</small></div><div class="tv-isi">' + isian + '</div></div>'; };
    var kartuVar = '<div class="kartu" id="k-tplvar"><div class="kartu-h"><div class="chip-ikon sky">' + I('sliders') + '</div><div style="flex:1"><h3>Isian variabel pesan</h3><div class="sub">Nilai yang mengisi <code>{tanggal}</code> <code>{batas}</code> <code>{sisa}</code> <code>{link}</code> <code>{instansi}</code> di semua template WhatsApp (Desk KAK, Pemutakhiran Data, laporan PIC). Kosongkan untuk mengikuti pengaturan umum. Anda juga bisa membuat variabel sendiri, mis. <code>{narahubung}</code>. Saat mengirim, setiap isian masih bisa diubah untuk pesan itu saja.</div></div></div>' +
      '<form class="form" id="f-tplvar">' +
      barisVar('instansi', 'nama instansi pengirim', '<input class="input" name="instansi" value="' + e(A.instansi || '') + '" placeholder="' + e(U.instansi || 'Nama instansi') + '"><div class="bantu">Kosong = ' + e(U.instansi || '-') + '</div>') +
      barisVar('link', 'tautan di akhir pesan', '<input class="input" name="link" value="' + e(A.link || '') + '" placeholder="' + e(U.link || 'https://sipandu-black.vercel.app') + '"><div class="bantu">Kosong = alamat aplikasi' + (U.link ? ' (' + e(U.link) + ')' : '') + '. Contoh lain: tautan formulir, Google Drive, atau grup WhatsApp.</div>') +
      barisVar('batas', 'batas waktu yang disebut di pesan', '<input class="input" type="date" name="batas" value="' + e(A.batas || '') + '" style="max-width:220px"><div class="bantu">Kosong = batas akhir desk' + (U.batas ? ' (' + e(tglPanjang(U.batas)) + ')' : '') + '. Saat ini tertulis <b>' + e(vb.batas) + '</b>.</div>') +
      barisVar('sisa', 'sisa hari menuju {batas}', '<div class="baris" style="gap:10px;flex-wrap:wrap"><span class="pill k p-lavender">' + e(TV.sisa !== '' && TV.sisa !== undefined ? TV.sisa + ' hari lagi' : 'batas belum diisi') + '</span><span class="redup kecil">dihitung otomatis dari {batas}</span></div><input class="input" name="sisaLewat" value="' + e(A.sisaLewat || '') + '" placeholder="0" style="max-width:320px;margin-top:8px"><div class="bantu">Teks pengganti bila batas sudah lewat (mis. <i>sudah lewat batas</i>). Kosong = 0.</div>') +
      barisVar('tanggal', 'tanggal saat pesan dibuat', '<div class="tv-format">' + Object.keys(Ingatkan.FORMAT_TGL).map(function (f) { return '<label class="tv-opsi"><input type="radio" name="formatTanggal" value="' + f + '"' + ((A.formatTanggal || 'panjang') === f ? ' checked' : '') + '><span>' + e(Ingatkan.tgl(isoHari(), f)) + '</span></label>'; }).join('') + '</div><div class="bantu">Format ini juga dipakai untuk {batas}.</div>') +
      '<div class="tv-sendiri"><div class="tv-sendiri-h"><b>Variabel buatan sendiri</b><span class="redup kecil">Nama huruf kecil tanpa spasi; pakai di template sebagai <code>{nama_variabel}</code></span></div>' +
      (st.tv.length ? st.tv.map(function (x, i) { return '<div class="tv-it" data-tv-i="' + i + '"><span class="tv-kurung">{</span><input class="input k" data-tv-kode value="' + e(x.kode) + '" placeholder="narahubung" aria-label="Nama variabel ' + (i + 1) + '"><span class="tv-kurung">}</span><input class="input k" data-tv-nilai value="' + e(x.nilai) + '" placeholder="mis. Diesta (0812 3456 7890)" aria-label="Isi variabel ' + (i + 1) + '"><input class="input k" data-tv-ket value="' + e(x.ket || '') + '" placeholder="keterangan (opsional)" aria-label="Keterangan variabel ' + (i + 1) + '"><button type="button" class="btn hantu ikon k" data-tv-hapus="' + i + '" aria-label="Hapus variabel">' + I('trash') + '</button></div>'; }).join('')
        : '<p class="redup kecil" style="margin:6px 0">Belum ada. Contoh: <code>{narahubung}</code> = <i>Diesta (0812 3456 7890)</i>, <code>{zoom}</code> = tautan rapat daring.</p>') +
      '</div><div class="baris" style="margin-top:12px"><button type="button" class="btn k" data-aksi="tv-tambah"' + (st.tv.length >= 20 ? ' disabled' : '') + '>' + I('plus') + 'Tambah variabel</button><span class="spasi"></span><button type="button" class="btn utama" data-aksi="tv-simpan">' + I('save') + 'Simpan isian</button></div></form></div>';
    var bacaTv = function () { return $$('[data-tv-i]', ctx.el).map(function (w) { return { kode: $('[data-tv-kode]', w).value.trim().replace(/^\{|\}$/g, ''), nilai: $('[data-tv-nilai]', w).value, ket: $('[data-tv-ket]', w).value }; }); };
    var simpanF = function () { var fm = $('#f-tplvar', ctx.el), v = UI.bacaForm(fm); st.tvF = { instansi: v.instansi, link: v.link, batas: v.batas, sisaLewat: v.sisaLewat, formatTanggal: (fm.querySelector('[name=formatTanggal]:checked') || {}).value }; };
    ctx.aksi('tv-tambah', function () { simpanF(); st.tv = bacaTv(); st.tv.push({ kode: '', nilai: '', ket: '' }); Router.segarkanDiam(); });
    ctx.on('click', '[data-tv-hapus]', function (ev, b) { simpanF(); st.tv = bacaTv(); st.tv.splice(+b.dataset.tvHapus, 1); Router.segarkanDiam(); });
    ctx.aksi('tv-simpan', function () {
      var fm = $('#f-tplvar', ctx.el), v = UI.bacaForm(fm), tv = bacaTv().filter(function (x) { return x.kode || x.nilai; }); st.tv = tv;
      simpan('admin.deskSimpan', { tplVar: { instansi: v.instansi, link: v.link, batas: v.batas, sisaLewat: v.sisaLewat, formatTanggal: (fm.querySelector('[name=formatTanggal]:checked') || {}).value, tambahan: tv } },
        { form: fm, sukses: 'Isian variabel disimpan', teks: 'Berlaku untuk semua template WhatsApp mulai pesan berikutnya.' }).then(function () { Data.hapusSemua(); st.deskAsal = null; }, function () { });
    });
    var pratinjau = function (j, isi) { return e(Ingatkan.isiPesan(isi, JENIS[j].contoh)).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); };
    var bacaTpl = function (j) { return $$('[data-tpl-jenis="' + j + '"] [data-tpl-i]', ctx.el).map(function (w) { return { judul: $('[data-tpl-judul]', w).value, isi: $('[data-tpl-isi]', w).value }; }); };
    var bacaItems = function () { return $$('[data-lbl-i]', ctx.el).map(function (w) { return { kode: w.dataset.kode, teks: $('[data-lbl-teks]', w).value, ket: $('[data-lbl-ket]', w).value }; }); };
    var kartuJenis = function (j) {
      var J = JENIS[j], daftar = st[j];
      return '<div class="kartu" data-tpl-jenis="' + j + '"><div class="kartu-h"><div class="chip-ikon mint">' + I('wa') + '</div><div style="flex:1"><h3>' + J.judul + '</h3><div class="sub">' + J.sub + (J.hanyaSuper ? '' : ' Admin dan Super Admin dapat mengubahnya.') + '</div></div></div>' +
        '<div class="var-chips"><span class="redup kecil">Sisipkan variabel ke kotak isi yang terakhir diklik:</span>' + J.VAR.map(function (v) { return '<button type="button" class="chip k" data-sisip="{' + v[0] + '}" data-tip="' + e(v[1]) + '"><code>{' + v[0] + '}</code></button>'; }).join('') + '</div>' +
        '<div class="tpl-daftar">' + daftar.map(function (t, i) {
          return '<div class="tpl-ed" data-tpl-i="' + i + '"><div class="tpl-ed-h"><span class="no-bulat">' + (i + 1) + '</span><input class="input" data-tpl-judul value="' + e(t.judul) + '" aria-label="Nama template ' + (i + 1) + '" placeholder="Nama template"><button type="button" class="btn hantu ikon k" data-tpl-hapus="' + i + '" aria-label="Hapus template">' + I('trash') + '</button></div>' +
            '<div class="tpl-ed-b"><textarea class="textarea" rows="' + (j === 'tpl' ? 5 : 8) + '" data-tpl-isi aria-label="Isi template ' + (i + 1) + '">' + e(t.isi) + '</textarea><div class="tpl-pratinjau"><small>Pratinjau WhatsApp</small><div data-tpl-pra>' + pratinjau(j, t.isi) + '</div></div></div></div>';
        }).join('') + '</div>' +
        '<div class="baris" style="margin-top:12px"><button type="button" class="btn k" data-tpl-tambah' + (daftar.length >= 8 ? ' disabled' : '') + '>' + I('plus') + 'Tambah template</button><button type="button" class="btn hantu k" data-tpl-bawaan>' + I('refresh') + 'Kembalikan bawaan</button><span class="spasi"></span><button class="btn utama" data-tpl-simpan>' + I('save') + 'Simpan template</button></div></div>';
    };
    var kartuTpl = kartuJenis('tpl') + kartuJenis('tplData') + (sup && d.tplPic ? kartuJenis('tplPic') : '');
    var kartuJeda = sup ? '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('calendar') + '</div><div style="flex:1"><h3>Jeda jadwal KAK</h3><div class="sub">Tahap B–E (Pelaksanaan Lapangan s.d. Penyajian) baru boleh dimulai sekian hari kalender setelah tahap A (Perencanaan/Persiapan) selesai. Tanggal yang lebih awal tidak bisa dipilih di kalender, dan KAK tidak bisa dikirim.</div></div></div>' +
      '<form class="form" id="f-jeda"><div class="baris" style="align-items:flex-end;gap:14px"><div style="width:180px">' + F.input('jeda', 'Jeda minimal (hari)', String(d.jeda), { tipe: 'number', wajib: true }) + '</div>' +
      '<p class="redup kecil" style="flex:1;min-width:220px;margin:0 0 12px">Contoh: perencanaan selesai 10 Februari dan jeda ' + d.jeda + ' hari → pelaksanaan lapangan paling cepat ' + tglPanjang(isoHari(new Date(new Date().getFullYear(), 1, 10 + Number(d.jeda)))).replace(/\d{4}$/, '').trim() + '. Isi 0 untuk mematikan aturan ini.</p>' +
      '<button class="btn utama" type="button" data-aksi="jeda-simpan" style="margin-bottom:12px">' + I('save') + 'Simpan</button></div></form></div>' : '';
    var kartuLabel = sup ? '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('badge') + '</div><div style="flex:1"><h3>Dokumen persiapan Romantik</h3><div class="sub">Daftar dokumen yang harus disiapkan untuk setiap kegiatan Romantik (mis. KAK, kuesioner, metodologi). Admin/Super Admin menandai statusnya (Belum ada → Dalam proses → Siap) dengan sekali klik; Pengelola Data hanya melihat.</div></div></div>' +
      '<div class="lbl-pratinjau">' + st.items.map(function (it, i) { return '<span class="rom-lbl s-' + ['SIAP', 'PROSES', 'BELUM'][i % 3] + '"><i>' + (i % 3 === 0 ? I('check', 'kecil') : i % 3 === 1 ? I('clock', 'kecil') : '') + '</i>' + e(it.teks || 'Dokumen ' + (i + 1)) + '</span>'; }).join('') + '<span class="redup kecil">· pratinjau</span></div>' +
      '<div class="lbl-daftar">' + st.items.map(function (it, i) {
        return '<div class="lbl-ed" data-lbl-i="' + i + '" data-kode="' + e(it.kode) + '"><span class="no-bulat">' + (i + 1) + '</span><input class="input" data-lbl-teks value="' + e(it.teks) + '" placeholder="Nama dokumen, mis. Surat rekomendasi terbit" aria-label="Nama dokumen ' + (i + 1) + '"><input class="input" data-lbl-ket value="' + e(it.ket || '') + '" placeholder="Keterangan singkat (opsional)" aria-label="Keterangan dokumen ' + (i + 1) + '">' +
          '<span class="lbl-alat"><button type="button" class="btn hantu ikon k" data-lbl-geser="' + i + ':-1"' + (i ? '' : ' disabled') + ' aria-label="Naikkan">' + I('chevU') + '</button><button type="button" class="btn hantu ikon k" data-lbl-geser="' + i + ':1"' + (i < st.items.length - 1 ? '' : ' disabled') + ' aria-label="Turunkan">' + I('chevD') + '</button><button type="button" class="btn hantu ikon k" data-lbl-hapus="' + i + '" aria-label="Hapus dokumen">' + I('trash') + '</button></span></div>';
      }).join('') + '</div>' +
      '<div class="baris" style="margin-top:12px"><button type="button" class="btn k" data-aksi="lbl-tambah"' + (st.items.length >= 15 ? ' disabled' : '') + '>' + I('plus') + 'Tambah dokumen</button><button type="button" class="btn hantu k" data-aksi="lbl-bawaan">' + I('refresh') + 'Kembalikan bawaan</button><span class="spasi"></span><button class="btn utama" data-aksi="lbl-simpan">' + I('save') + 'Simpan daftar dokumen</button></div></div>' : '';
    var terap = function (r) { Sesi.boot.k.kakJeda = r.jeda; Sesi.boot.k.romItems = r.items; Data.hapusSemua(); st.deskAsal = null; };
    var sisipTerakhir = null, jenisDari = function (el) { return el.closest('[data-tpl-jenis]').dataset.tplJenis; };
    ctx.on('focusin', '[data-tpl-isi]', function (ev, x) { sisipTerakhir = x; });
    ctx.on('click', '[data-sisip]', function (ev, b) {
      var kartu = b.closest('[data-tpl-jenis]'), x = sisipTerakhir && kartu.contains(sisipTerakhir) ? sisipTerakhir : $('[data-tpl-isi]', kartu); if (!x) return;
      var a = x.selectionStart || x.value.length, z = x.selectionEnd || a; x.value = x.value.slice(0, a) + b.dataset.sisip + x.value.slice(z); x.focus(); x.selectionStart = x.selectionEnd = a + b.dataset.sisip.length; x.dispatchEvent(new Event('input', { bubbles: true }));
    });
    ctx.on('input', '[data-tpl-isi]', function (ev, x) { $('[data-tpl-pra]', x.closest('[data-tpl-i]')).innerHTML = pratinjau(jenisDari(x), x.value); });
    ctx.on('click', '[data-tpl-hapus]', function (ev, b) { var j = jenisDari(b); st[j] = bacaTpl(j); if (st[j].length <= 1) return UI.toast('peringatan', 'Sisakan satu template', ''); st[j].splice(+b.dataset.tplHapus, 1); Router.segarkanDiam(); });
    ctx.on('click', '[data-tpl-tambah]', function (ev, b) { var j = jenisDari(b); st[j] = bacaTpl(j); st[j].push({ judul: 'Template ' + (st[j].length + 1), isi: 'Yth. {nama},\n' }); Router.segarkanDiam(); });
    ctx.on('click', '[data-tpl-bawaan]', function (ev, b) { var j = jenisDari(b); UI.konfirmasi({ judul: 'Kembalikan template bawaan?', teks: 'Isian template saat ini diganti ' + JENIS[j].bawaan.length + ' template bawaan. Belum tersimpan sampai Anda menekan Simpan.', ya: 'Kembalikan' }).then(function (y) { if (y) { st[j] = JSON.parse(JSON.stringify(JENIS[j].bawaan)); Router.segarkanDiam(); } }); });
    ctx.on('click', '[data-tpl-simpan]', function (ev, b) { var j = jenisDari(b), t = bacaTpl(j), kirim = {}; st[j] = t; kirim[j] = t; simpan('admin.deskSimpan', kirim, { sukses: j === 'tplPic' ? 'Template laporan disimpan' : 'Template pengingat disimpan', teks: t.length + ' template tersedia di tombol ' + (j === 'tplPic' ? 'Kirim laporan (PIC Pengampu).' : 'Ingatkan OPD.') }).then(terap, function () { }); });
    ctx.aksi('jeda-simpan', function () { var fm = $('#f-jeda', ctx.el), v = UI.bacaForm(fm); simpan('admin.deskSimpan', { jeda: v.jeda }, { form: fm, sukses: 'Jeda jadwal disimpan', teks: Number(v.jeda) ? 'Tahap B–E paling cepat ' + v.jeda + ' hari setelah tahap A selesai.' : 'Aturan jeda dimatikan.' }).then(terap, function () { }); });
    ctx.on('click', '[data-lbl-geser]', function (ev, b) { st.items = bacaItems(); var x = b.dataset.lblGeser.split(':'), i = +x[0], j = i + Number(x[1]), t = st.items[i]; st.items[i] = st.items[j]; st.items[j] = t; Router.segarkanDiam(); });
    ctx.on('click', '[data-lbl-hapus]', function (ev, b) { st.items = bacaItems(); if (st.items.length <= 1) return UI.toast('peringatan', 'Sisakan satu dokumen', ''); st.items.splice(+b.dataset.lblHapus, 1); Router.segarkanDiam(); });
    ctx.aksi('lbl-tambah', function () { st.items = bacaItems(); var n = 1; while (st.items.some(function (x) { return x.kode === 'L' + n; })) n++; st.items.push({ kode: 'L' + n, teks: '', ket: '' }); Router.segarkanDiam(); });
    ctx.aksi('lbl-bawaan', function () { st.items = JSON.parse(JSON.stringify(d.itemsBawaan)); Router.segarkanDiam(); UI.toast('info', 'Daftar bawaan dipasang', 'Tekan Simpan daftar dokumen untuk menerapkan.'); });
    ctx.aksi('lbl-simpan', function () {
      var it = bacaItems().filter(function (x) { return x.teks.trim(); }); if (!it.length) return UI.toast('peringatan', 'Daftar kosong', 'Isi minimal satu nama dokumen.');
      UI.konfirmasi({ judul: 'Simpan daftar dokumen persiapan?', teks: 'Status dokumen pada kegiatan yang sudah ada tetap tersimpan. Dokumen baru dimulai dari "Belum ada".', ya: 'Simpan', jenis: 'info', ikon: 'save' })
        .then(function (y) { if (y) simpan('admin.deskSimpan', { items: it }, { sukses: 'Daftar dokumen disimpan', teks: it.length + ' dokumen persiapan tampil di setiap kegiatan Romantik.' }).then(terap, function () { }); });
    });
    return '<div style="display:grid;gap:18px">' + kartuVar + kartuTpl + kartuJeda + kartuLabel + '</div>';
  },
  /* QR alamat aplikasi: dipindai peserta rapat agar tidak mengetik alamat di perangkat masing-masing (Super Admin & PIC) */
  qr: function (ctx, h, st) {
    var bawaan = ((Sesi.boot.app.setelan || {}).APP_URL || '') || (location.origin + location.pathname.replace(/index\.html$/, ''));
    var alamat = st.qrUrl || bawaan;
    var kartu = '<div class="qr-app"><div class="kartu qr-app-kiri"><div class="kartu-h"><div class="chip-ikon mint">' + I('grid') + '</div><div><h3>QR Alamat Aplikasi</h3><div class="sub">Tampilkan di layar rapat atau cetak, peserta cukup memindai dengan kamera HP.</div></div></div>' +
      '<div class="qr-app-gambar" data-qr-app><div class="sk" style="width:100%;height:100%"></div></div><div class="qr-app-url">' + e(alamat) + '</div>' +
      '<div class="baris" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn utama" data-aksi="qr-layar">' + I('external') + 'Tampilkan layar penuh</button><button class="btn" data-aksi="qr-cetak">' + I('printer') + 'Cetak poster</button><button class="btn" data-aksi="qr-png">' + I('download') + 'Unduh PNG</button><button class="btn hantu" data-aksi="qr-salin">' + I('fileText') + 'Salin alamat</button></div></div>' +
      '<div class="kartu"><h3 style="font-size:16px;margin-bottom:10px">Pengaturan QR</h3><form class="form" id="f-qr">' + F.input('url', 'Alamat yang dibuka saat QR dipindai', alamat, { tipe: 'url', tip: 'Bawaan: alamat aplikasi (Pengaturan → Template BA → Alamat aplikasi) atau alamat yang sedang dibuka. Bisa diganti sementara, mis. ke halaman tertentu.' }) +
      F.input('judul', 'Judul pada poster', st.qrJudul || 'SIPANDU · Pemkab Kediri') + F.input('ajakan', 'Ajakan pada poster', st.qrAjakan || 'Pindai untuk membuka aplikasi di HP Anda') + '</form>' +
      '<div class="baris" style="margin-top:12px"><button class="btn hantu k" data-aksi="qr-ulang">' + I('refresh') + 'Kembali ke bawaan</button><span class="spasi"></span><button class="btn utama k" data-aksi="qr-terap">' + I('check') + 'Terapkan</button></div>' +
      '<ol class="redup kecil" style="margin:16px 0 0;padding-left:18px;display:grid;gap:4px"><li>Buka kamera HP, arahkan ke QR.</li><li>Ketuk tautan yang muncul. SIPANDU terbuka di browser.</li><li>Untuk akses cepat berikutnya: menu browser → <b>Tambahkan ke layar utama</b>.</li></ol></div></div>';
    var buatSvg = function () { return muatSkrip('js/qr.js').then(function () { return window.QRBuat(alamat, { tepi: 2 }); }); };
    var poster = function (svg, layar) {
      var html = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>QR ' + e(st.qrJudul || 'SIPANDU') + '</title><style>@page{size:A4;margin:16mm}body{font-family:Arial,sans-serif;text-align:center;color:#1A1A2E;margin:0;' + (layar ? 'min-height:100vh;display:grid;place-content:center;background:#fff;' : '') + '}h1{font-size:' + (layar ? '44px' : '30px') + ';margin:0 0 6px}p{font-size:' + (layar ? '24px' : '17px') + ';margin:0 0 22px;color:#48464C}.qr{width:' + (layar ? 'min(62vh,62vw)' : '120mm') + ';margin:0 auto}.qr svg{width:100%;height:auto}.url{margin-top:18px;font:600 ' + (layar ? '22px' : '15px') + ' monospace;word-break:break-all}</style></head><body>' +
        '<h1>' + e(st.qrJudul || 'SIPANDU · Pemkab Kediri') + '</h1><p>' + e(st.qrAjakan || 'Pindai untuk membuka aplikasi di HP Anda') + '</p><div class="qr">' + svg + '</div><div class="url">' + e(alamat) + '</div></body></html>';
      if (!layar) return Ekspor.pratinjau(html, 'QR ' + (st.qrJudul || 'SIPANDU'));
      var w = window.open('', '_blank'); if (!w) return UI.toast('peringatan', 'Jendela diblokir', 'Izinkan pop-up untuk menampilkan layar penuh.');
      w.document.open(); w.document.write(html); w.document.close();
    };
    ctx.nanti(function (el) { var w = $('[data-qr-app]', el); buatSvg().then(function (svg) { if (w) w.innerHTML = svg; }, function () { if (w) w.innerHTML = '<p class="redup kecil">QR gagal dibuat.</p>'; }); });
    ctx.aksi('qr-terap', function () { var v = UI.bacaForm($('#f-qr', ctx.el)); if (v.url && !/^https?:\/\//i.test(v.url)) return UI.tandaiGalat($('#f-qr', ctx.el), { url: 'Alamat harus diawali https://' }); st.qrUrl = v.url || ''; st.qrJudul = v.judul; st.qrAjakan = v.ajakan; Router.segarkanDiam(); });
    ctx.aksi('qr-ulang', function () { st.qrUrl = ''; st.qrJudul = ''; st.qrAjakan = ''; Router.segarkanDiam(); });
    ctx.aksi('qr-cetak', function () { buatSvg().then(function (svg) { poster(svg, false); }); });
    ctx.aksi('qr-layar', function () { buatSvg().then(function (svg) { poster(svg, true); }); });
    ctx.aksi('qr-salin', function () { try { navigator.clipboard.writeText(alamat).then(function () { UI.toast('sukses', 'Alamat disalin', alamat); }); } catch (x) { UI.toast('info', 'Salin manual', alamat); } });
    ctx.aksi('qr-png', function () {
      buatSvg().then(function (svg) {
        var img = new Image(), url = URL.createObjectURL(new Blob([svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"').replace('xmlns="http://www.w3.org/2000/svg" xmlns="http://www.w3.org/2000/svg"', 'xmlns="http://www.w3.org/2000/svg"')], { type: 'image/svg+xml' }));
        img.onload = function () {
          var c = document.createElement('canvas'), n = 1200; c.width = n; c.height = n; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, n, n); URL.revokeObjectURL(url);
          var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'QR-SIPANDU.png'; document.body.appendChild(a); a.click(); a.remove(); UI.toast('sukses', 'QR diunduh', 'QR-SIPANDU.png (1200 × 1200)');
        };
        img.src = url;
      });
    });
    return kartu;
  },
  akun: function (ctx, h, st) {
    var d = h[0], set = h[1], q = String(st.cari || '').toLowerCase(), fp = st.fp || 'SEMUA';
    var rows = d.rows.filter(function (u) { return (fp === 'SEMUA' || u.peran === fp) && (!q || (u.nama + ' ' + u.username + ' ' + u.nama_opd + ' ' + u.email).toLowerCase().indexOf(q) >= 0); });
    var hl = Hal.potong(rows, st, 'halAkun'), tampil = hl.rows; Hal.pasang(ctx, st);
    var warnaPeran = { SUPER_ADMIN: 'p-navy', PIMPINAN: 'p-lavender', PIC: 'p-lime', OPD: '' };
    var kunci = d.terkunci || [], kunciDari = function (uname) { return kunci.filter(function (k) { return k.username === uname; }); };
    var kiri = '<div class="kartu" style="padding:0;overflow:hidden"><div class="kartu-h" style="padding:20px 20px 0"><div><h3>Daftar Akun & Peran</h3><div class="sub">Atur peran pengguna, penugasan OPD, dan status aktif akses sistem.</div></div>' +
      '<div class="kanan baris"><button class="btn" data-aksi="akun-kec" data-tip="Buat akun untuk 26 kecamatan: username namakecamatan.kedirikab, sandi awal namakecamatan@2026.">' + I('landmark') + 'Akun kecamatan</button><button class="btn utama" data-aksi="tambah">' + I('userPlus') + 'Tambah Akun</button></div></div>' +
      '<div class="chips" style="padding:0 20px 14px">' + [['SEMUA', 'Semua']].concat(K().peran.map(function (p) { return [p.kode, p.label]; })).map(function (x) { var n = x[0] === 'SEMUA' ? d.rows.length : d.rows.filter(function (u) { return u.peran === x[0]; }).length; return '<button class="chip' + (fp === x[0] ? ' aktif' : '') + '" data-fp="' + x[0] + '">' + e(x[1]) + ' <span class="n">' + n + '</span></button>'; }).join('') + '</div>' +
      '<div style="overflow-x:auto"><table class="tabel kartu-hp"><thead><tr><th>Pengguna</th><th>Peran</th><th>Penugasan OPD</th><th>Status Aktif</th><th style="text-align:right">Aksi</th></tr></thead><tbody>' +
      (tampil.length ? tampil.map(function (u, i) {
        var tugas = u.peran === 'OPD' ? e(u.nama_opd) : u.peran === 'PIC' ? (u.opd_diampu.length ? e(u.opd_diampu.join(', ')) : 'Semua OPD') : '<span class="baris" style="gap:6px"><i style="width:7px;height:7px;border-radius:50%;background:#16A34A"></i>Semua OPD (Pemkab)</span>';
        return '<tr><td><div class="baris" style="flex-wrap:nowrap"><div class="avatar kecil" style="background:var(--' + PASTEL[i % 4] + ')">' + e(u.inisial) + '</div><div><b>' + e(u.nama) + '</b>' + (kunciDari(u.username).length ? ' <span class="pill k p-merah" title="Terlalu banyak percobaan gagal">' + I('lock', 'kecil') + 'Terkunci ' + kunciDari(u.username)[0].sisaMenit + ' mnt</span>' : '') + '<div class="redup kecil">' + e(u.username) + (u.email ? ' · ' + e(u.email) : '') + (u.sumber === 'IMPOR' ? ' · impor' : '') + (u.jenis === 'PERWAKILAN' ? ' <span class="pill p-kuning k" title="Akun perwakilan dari daftar hadir. Nonaktif otomatis.">Perwakilan s.d. ' + e(window.Hadir ? Hadir.jam(u.berlaku_sampai) : '') + '</span>' : '') + '</div></div></div></td>' +
          '<td data-l="Peran"><span class="pill ' + warnaPeran[u.peran] + '">' + e(u.peranLabel) + '</span></td><td data-l="OPD" class="kecil" style="max-width:260px">' + tugas + '</td>' +
          '<td data-l="Aktif">' + F.saklar('aktif', u.aktif, { data: 'data-aktif="' + u.id + '"', gelap: true, judul: u.aktif ? 'Aktif' : 'Nonaktif' }) + '</td>' +
          '<td class="aksi-sel" style="text-align:right"><button class="btn hantu ikon k" data-menu-u="' + u.id + '" aria-label="Aksi">' + I('more') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="5">' + UI.kosong('data', 'Tidak ada akun yang cocok') + '</td></tr>') + '</tbody></table></div>' +
      '<div style="padding:0 16px">' + Hal.kaki(hl, 'akun') + '</div></div>';
    var f = set.fonnte, r = d.ringkas, ss = set.setting;
    var keamanan = '<form class="kartu form" id="f-kunci"><div class="kartu-h" style="margin:0"><div class="chip-ikon peach">' + I('lock') + '</div><div><h3>Keamanan masuk</h3><div class="sub">Kunci sementara setelah percobaan gagal berulang</div></div></div>' +
      '<div class="grid g2" style="gap:12px">' + F.input('LOGIN_MAKS_GAGAL', 'Batas gagal', ss.LOGIN_MAKS_GAGAL || '5', { tipe: 'number', bantu: 'kali (3–20)' }) + F.input('LOGIN_KUNCI_MENIT', 'Lama dikunci', ss.LOGIN_KUNCI_MENIT || '15', { tipe: 'number', bantu: 'menit (1–360)' }) + '</div>' +
      '<button type="button" class="btn utama blok" data-aksi="simpan-kunci">' + I('save') + 'Simpan</button>' +
      '<div class="lbl" style="margin-top:4px">Sedang terkunci (' + kunci.length + ')</div>' +
      (kunci.length ? '<div style="display:grid;gap:8px">' + kunci.map(function (k) { return '<div class="baris" style="flex-wrap:nowrap;gap:8px"><div style="flex:1;min-width:0"><b class="kecil">' + e(k.username) + '</b><div class="redup kecil">' + k.jenis + ' · ' + k.gagal + '× gagal · sisa ' + k.sisaMenit + ' menit</div></div><button type="button" class="btn k" data-buka-kunci="' + e(k.username) + '">' + I('unlock', 'kecil') + 'Buka</button></div>'; }).join('') + '</div>'
        : '<p class="redup kecil" style="margin:0">Tidak ada akun yang terkunci.</p>') + '</form>';
    var kanan = '<div class="kolom kolom-kanan">' + keamanan + '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('chat') + '</div><div><h3>Integrasi WhatsApp</h3><div class="sub">WhatsApp Gateway API</div></div><span class="kanan pill ' + (f.ada ? 'p-hijau' : 'p-kuning') + ' k">' + (f.ada ? 'Terhubung' : 'Belum diatur') + '</span></div>' +
      '<div class="field"><div class="lbl">Token API WhatsApp Gateway</div><div class="input" style="display:flex;align-items:center;background:#F7F7F5">' + (f.ada ? e(f.samar) : '<span class="redup">belum diisi</span>') + '</div></div>' +
      (f.device ? '<div class="baris kecil" style="margin-top:10px"><i style="width:8px;height:8px;border-radius:50%;background:#16A34A"></i>Device: ' + e(f.device) + '</div>' : '') +
      '<a class="btn blok" style="margin-top:12px" href="#/pengaturan?tab=fonnte">' + I('settings') + 'Kelola integrasi</a></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Ringkasan Akses</h3></div><div class="grid g2" style="gap:10px">' +
      [['Akun Aktif', r.aktif], ['OPD Terdaftar', r.opd], ['Nomor WA Valid', r.hpValid], ['WA Terverifikasi', r.waTerdaftar]].map(function (x) { return '<div class="tile abu" style="text-align:left;justify-items:start"><span class="kecil redup">' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div></div></div>';
    var cari = function (id) { return d.rows.filter(function (u) { return u.id === id; })[0]; };
    var bukaKunci = function (uname) { simpan('admin.bukaKunci', { username: uname }, { sukses: 'Kunci dibuka', teks: uname + ' dapat langsung masuk kembali.' }).catch(function () { }); };
    ctx.on('click', '[data-buka-kunci]', function (ev, b) { bukaKunci(b.dataset.bukaKunci); });
    ctx.aksi('simpan-kunci', function () { var v = UI.bacaForm($('#f-kunci', ctx.el)); simpan('admin.pengaturanSimpan', { nilai: v }, { form: $('#f-kunci', ctx.el), sukses: 'Keamanan masuk disimpan', teks: 'Dikunci ' + v.LOGIN_KUNCI_MENIT + ' menit setelah ' + v.LOGIN_MAKS_GAGAL + ' kali gagal.' }).catch(function () { }); });
    ctx.on('click', '[data-fp]', function (ev, b) { st.fp = b.dataset.fp; st.halAkun = 1; Router.segarkanDiam(); });
    ctx.aksi('tambah', function () { modalAkun(null); });
    ctx.aksi('akun-kec', function () {
      var ada = d.rows.filter(function (u) { return u.sumber === 'KECAMATAN'; }).length;
      UI.konfirmasi({ judul: 'Akun 26 kecamatan', ikon: 'landmark', jenis: 'info', ya: ada ? 'Lengkapi akun' : 'Buat akun',
        teks: 'Username namakecamatan.kedirikab (mis. tarokan.kedirikab) dengan sandi awal namakecamatan@2026 (mis. tarokan@2026), peran Pengelola Data untuk kecamatan masing-masing. ' + (ada ? ada + ' akun kecamatan sudah ada dan sandinya tidak diubah.' : 'Unit kecamatan yang belum ada ikut dibuat.'),
        tambahan: ada ? '<label class="baris" style="text-align:left;width:100%">' + F.saklar('reset', false, { data: 'data-reset' }) + '<span class="kecil">Kembalikan sandi semua akun kecamatan ke sandi awal</span></label>' : '',
        ambil: function (el) { var r0 = $('[data-reset]', el); return { reset: r0 ? r0.checked : false }; } })
        .then(function (pil) {
          if (!pil) return;
          simpan('admin.akunKecamatan', { reset: !!pil.reset }, { sukses: false }).then(function (r) {
            UI.modal({ judul: 'Akun kecamatan siap', ikon: 'landmark', warna: 'mint', lebar: true, isi:
              '<p style="margin:0 0 10px">' + r.akunBaru + ' akun baru' + (r.direset ? ' · ' + r.direset + ' sandi dikembalikan' : '') + (r.akunAda ? ' · ' + r.akunAda + ' sudah ada (sandi tidak diubah)' : '') + '. Sampaikan ke kecamatan dan minta mereka mengganti sandi setelah masuk pertama.</p>' +
              '<div class="tabel-wrap" style="max-height:52vh;overflow:auto"><table class="tabel"><thead><tr><th>Kecamatan</th><th>Username</th><th>Sandi awal</th><th>Status</th></tr></thead><tbody>' +
              r.daftar.map(function (x) { return '<tr><td>' + e(x.kecamatan) + '</td><td><code>' + e(x.username) + '</code></td><td>' + '<code>' + e(x.sandi) + '</code>' + (x.status === 'ADA' ? ' <span class="redup kecil">bila belum diganti</span>' : '') + '</td><td>' + (x.status === 'BARU' ? '<span class="pill k p-hijau">Baru</span>' : x.status === 'RESET' ? '<span class="pill k p-kuning">Direset</span>' : '<span class="pill k">Sudah ada</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>',
              kaki: '<button class="btn" data-xls>' + I('download') + 'Excel</button><button class="btn utama" data-tutup>Selesai</button>',
              saatBuka: function (m) { $('[data-xls]', m.el).onclick = function () { Ekspor.excel('Akun Kecamatan SIPANDU', [{ nama: 'Akun Kecamatan', kolom: ['Kecamatan', 'Username', 'Sandi awal', 'Status'], baris: r.daftar.map(function (x) { return [x.kecamatan, x.username, x.status === 'ADA' ? x.sandi + ' (bila belum diganti)' : x.sandi, x.status]; }) }]); }; } });
          }, function () { });
        });
    });
    ctx.on('change', '[data-aktif]', function (ev, x) {
      var u = cari(x.dataset.aktif);
      simpan('admin.userAktif', { id: u.id, aktif: x.checked }, { overlay: false, sukses: x.checked ? 'Akun diaktifkan' : 'Akun dinonaktifkan', teks: u.nama + (x.checked ? '' : ' — sesinya diakhiri.') }).catch(function () { x.checked = !x.checked; });
    });
    ctx.on('click', '[data-menu-u]', function (ev, b) {
      var u = cari(b.dataset.menuU);
      UI.menu(b, [{ label: 'Ubah akun & peran', ikon: 'pencil', aksi: function () { modalAkun(u); } },
        kunciDari(u.username).length ? { label: 'Buka kunci login', ikon: 'unlock', aksi: function () { bukaKunci(u.username); } } : null,
        { label: 'Reset sandi', ikon: 'key', aksi: function () {
          UI.konfirmasi({ judul: 'Reset sandi ' + u.nama + '?', teks: 'Sandi sementara dibuat dan semua sesi akun ini diakhiri.', ya: 'Reset sandi', ikon: 'key',
            tambahan: u.hpValid ? '<label class="baris" style="text-align:left;width:100%">' + F.saklar('kirim', true, { data: 'data-kirim' }) + '<span class="kecil">Kirim sandi ke WhatsApp ' + e(u.no_hp) + '</span></label>' : '',
            ambil: function (el) { var k2 = $('[data-kirim]', el); return { kirim: k2 ? k2.checked : false }; } })
            .then(function (r2) { if (!r2) return; T('admin.resetSandi', { id: u.id, kirim_wa: r2.kirim }).then(function (x) { UI.alert({ jenis: 'sukses', judul: 'Sandi sementara', html: true, teks: 'Sandi baru untuk <b>' + e(u.username) + '</b>:<br><code style="font-size:20px;background:#F4F4F2;padding:4px 10px;border-radius:8px;display:inline-block;margin-top:8px">' + e(x.sandi) + '</code><br><span class="kecil">' + (x.terkirim ? 'Juga dikirim ke WhatsApp.' : 'Sampaikan secara langsung; hanya tampil sekali.') + '</span>' }); }, UI.galat); });
        } }]);
    });
    return '<div class="dash">' + kiri + kanan + '</div>';
  },

  hp: function (ctx, h, st) {
    var d = h[0], q = String(st.cari || '').toLowerCase(), fh = st.fh || 'SEMUA';
    var rows = d.rows.filter(function (u) {
      var ok = fh === 'SEMUA' || (fh === 'KOSONG' ? !u.hpValid : fh === 'BELUM' ? u.hpValid && !u.status_wa : fh === 'TIDAK' ? u.status_wa === 'Tidak Terdaftar' : u.optout_wa);
      return ok && (!q || (u.nama + ' ' + u.username + ' ' + u.nama_opd + ' ' + u.no_hp).toLowerCase().indexOf(q) >= 0);
    });
    var hit = function (f) { return d.rows.filter(function (u) { return f === 'KOSONG' ? !u.hpValid : f === 'BELUM' ? u.hpValid && !u.status_wa : f === 'TIDAK' ? u.status_wa === 'Tidak Terdaftar' : u.optout_wa; }).length; };
    var chip = function (k, l) { return '<button class="chip' + (fh === k ? ' aktif' : '') + '" data-fh="' + k + '">' + l + (k !== 'SEMUA' ? ' <span class="n">' + hit(k) + '</span>' : '') + '</button>'; };
    var lbl = function (u) { return !u.hpValid ? '<span class="pill p-garis k">Tanpa nomor</span>' : u.status_wa === 'Terdaftar' ? '<span class="pill p-hijau k">' + I('check') + 'Terdaftar</span>' : u.status_wa === 'Tidak Terdaftar' ? '<span class="pill p-merah k">Tidak terdaftar</span>' : '<span class="pill k">Belum dicek</span>'; };
    var tabel = '<div class="kartu" style="padding:0;overflow:hidden"><div class="kartu-h" style="padding:20px 20px 0"><div><h3>Kontak WhatsApp (CRM)</h3><div class="sub">Nomor yang hadir saat desk bisa berbeda — perbarui di sini. Nomor disimpan 08…, dikirim 62….</div></div>' +
      '<button class="kanan btn utama k" data-aksi="cek">' + I('checkCheck') + 'Cek nomor via WhatsApp Gateway</button></div><div class="chips" style="padding:0 20px 14px">' + chip('SEMUA', 'Semua') + chip('KOSONG', 'Tanpa nomor') + chip('BELUM', 'Belum dicek') + chip('TIDAK', 'Tidak terdaftar WA') + chip('OPTOUT', 'Opt-out') + '</div>' +
      '<div style="overflow-x:auto"><table class="tabel kartu-hp"><thead><tr><th>Pengguna</th><th>OPD</th><th style="min-width:220px">Nomor WhatsApp</th><th>Status WA</th><th title="Tidak menerima pesan massal/pengingat">Opt-out</th></tr></thead><tbody>' +
      (function () { var hl = Hal.potong(rows, st, 'halHp'); Hal.pasang(ctx, st); st._klHp = hl; return hl.rows; })().map(function (u) {
        return '<tr><td><b>' + e(u.nama) + '</b><div class="redup kecil">' + e(u.peranLabel) + (u.jabatan ? ' · ' + e(u.jabatan) : '') + '</div></td><td data-l="OPD" class="kecil">' + e(u.nama_opd || '-') + '</td>' +
          '<td><div class="baris" style="flex-wrap:nowrap;gap:6px"><input class="input" style="height:36px" value="' + e(u.no_hp) + '" data-hp="' + u.id + '" inputmode="tel" placeholder="08…" aria-label="Nomor WA ' + e(u.nama) + '"><button class="btn k ikon" data-simpan-hp="' + u.id + '" title="Simpan" aria-label="Simpan nomor">' + I('save') + '</button></div></td>' +
          '<td data-l="Status">' + lbl(u) + (u.cek_wa ? '<div class="redup kecil">' + e(waktuLalu(u.cek_wa)) + '</div>' : '') + '</td><td data-l="Opt-out">' + F.saklar('optout', u.optout_wa, { data: 'data-optout="' + u.id + '"', judul: 'Opt-out pesan massal' }) + '</td></tr>';
      }).join('') + '</tbody></table></div><div style="padding:0 16px">' + Hal.kaki(st._klHp, 'kontak') + '</div></div>';
    var cari = function (id) { return d.rows.filter(function (u) { return u.id === id; })[0]; };
    var simpanHp = function (id, optout) { var u = cari(id), x = $('[data-hp="' + id + '"]', ctx.el); simpan('admin.hpSimpan', { id: id, no_hp: x.value, optout: optout === undefined ? u.optout_wa : optout }, { overlay: false, sukses: 'Kontak diperbarui', teks: u.nama }); };
    ctx.on('click', '[data-fh]', function (ev, b) { st.fh = b.dataset.fh; Router.segarkanDiam(); });
    ctx.on('click', '[data-simpan-hp]', function (ev, b) { simpanHp(b.dataset.simpanHp); });
    ctx.on('keydown', '[data-hp]', function (ev, x) { if (ev.key === 'Enter') simpanHp(x.dataset.hp); });
    ctx.on('change', '[data-optout]', function (ev, x) { simpanHp(x.dataset.optout, x.checked); });
    ctx.aksi('cek', function () {
      var ov = UI.memuat('Memeriksa nomor ke WhatsApp Gateway…');
      T('admin.cekWA', {}).then(function (r) { ov.selesai(); UI.alert({ jenis: 'sukses', judul: 'Pemeriksaan selesai', teks: r.dicek + ' nomor dicek: ' + r.terdaftar + ' terdaftar WhatsApp, ' + r.tidak + ' tidak terdaftar.' }); Router.muatUlang(); }, function (er) { ov.selesai(); UI.galat(er); });
    });
    return tabel;
  },

  template: function (ctx, h) {
    var s = h[0].setting;
    var isi = '<div class="dash"><form class="kartu form" id="f-tpl"><div class="kartu-h" style="margin:0"><h3>Identitas & Template Berita Acara</h3><button type="button" class="kanan btn utama k" data-aksi="simpan">' + I('save') + 'Simpan</button></div>' +
      '<div class="grid g2" style="gap:14px">' + F.input('NAMA_INSTANSI', 'Nama instansi penyelenggara', s.NAMA_INSTANSI) + F.input('NAMA_PEMDA', 'Nama pemerintah daerah', s.NAMA_PEMDA) +
      F.input('KOTA', 'Kota (tempat tanda tangan)', s.KOTA) + F.input('BATAS_DESK', 'Batas akhir desk', s.BATAS_DESK, { tipe: 'date' }) + '</div>' +
      F.input('APP_URL', 'Alamat aplikasi (GitHub Pages)', s.APP_URL, { ph: 'https://username.github.io/sipandu', tip: 'Dipakai untuk tautan di WhatsApp dan QR verifikasi PDF.' }) +
      '<h4 style="font-size:15px;margin-top:6px">Kop surat</h4>' + F.input('BA_KOP_1', 'Baris 1', s.BA_KOP_1) + F.input('BA_KOP_2', 'Baris 2', s.BA_KOP_2) + F.input('BA_KOP_3', 'Baris 3 (alamat)', s.BA_KOP_3) +
      '<h4 style="font-size:15px;margin-top:6px">Isi</h4>' + F.area('BA_JUDUL', 'Judul', s.BA_JUDUL, { baris: 2 }) + F.input('BA_TEMPAT', 'Tempat desk', s.BA_TEMPAT) +
      F.area('BA_PEMBUKA', 'Paragraf pembuka', s.BA_PEMBUKA, { baris: 4, tip: 'Variabel: {hari} {tanggal} {tempat} {opd}' }) + F.area('BA_PENUTUP', 'Pernyataan penutup', s.BA_PENUTUP, { baris: 2 }) +
      F.area('BA_CATATAN_HUKUM', 'Catatan indikasi kebijakan', s.BA_CATATAN_HUKUM, { baris: 2 }) + '<div class="grid g2" style="gap:14px;align-items:end">' + F.input('BA_JABATAN_PIC', 'Label jabatan PIC', s.BA_JABATAN_PIC) +
      '<label class="baris" style="padding-bottom:10px">' + F.saklar('BA_TTD_KEPALA', s.BA_TTD_KEPALA === 'YA') + '<span><b>Tambahkan kolom Kepala OPD</b><br><span class="redup kecil">"Mengetahui" di bawah tanda tangan</span></span></label></div></form>' +
      '<div class="kolom kolom-kanan"><div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('eye') + '</div><h3>Pratinjau</h3></div><p class="redup kecil" style="margin-top:0">Lihat hasil template dengan contoh data sebelum menyimpan.</p><button class="btn blok" data-aksi="contoh">' + I('printer') + 'Pratinjau contoh BA</button></div></div></div>';
    var baca = function () { var v = UI.bacaForm($('#f-tpl', ctx.el)); v.BA_TTD_KEPALA = v.BA_TTD_KEPALA ? 'YA' : 'TIDAK'; return v; };
    ctx.aksi('simpan', function () { simpan('admin.pengaturanSimpan', { nilai: baca() }, { form: $('#f-tpl', ctx.el), sukses: 'Template disimpan', teks: 'Berlaku untuk BA berikutnya.' }).then(function () { Object.assign(Sesi.boot.app.setelan, baca()); Shell.kartuSidebar(); }); });
    ctx.aksi('contoh', function () {
      Ekspor.logika().then(function () {
        var t = Object.assign({}, CC.SETTING_DEFAULT, baca());
        var isiC = { data: { total: 42, TETAP: 35, BARU: 3, DIUBAH: 2, DIHAPUS: 2, BELUM: 0, aktif: 40, tanpaRilis: 0 }, usulan: { DISETUJUI: 6, DITOLAK: 1, MENUNGGU: 0 }, kak: { total: 3, HIJAU: 2, KUNING: 1, MERAH: 0 }, romantikAda: 'YA',
          rincian: [{ no: '7', nama: 'Indeks Pemerintah Digital', status: 'DIUBAH', nama_usulan: 'Indeks SPBE Kabupaten', alasan: 'Penyesuaian nomenklatur', verifikasi: 'DISETUJUI', rilis: '2027-06-30' }],
          kakList: [{ nama_sub: 'Penyelenggaraan Statistik Sektoral', lampu: 'HIJAU', skor: 91, output: 'Perbup' }], romList: [{ judul: 'Survei Kepuasan Layanan', cara: 'Survei', tanggal_lapangan: '2027-05-15', siap: 4, total: 6 }] };
        Ekspor.pratinjau(CC.htmlBA({ status: 'FINAL', nomor: 'BA/DISKOMINFO/XII/2026/001', tanggal_desk: isoHari(), pic_nama: Sesi.me.nama, pic_jabatan: t.BA_JABATAN_PIC, perwakilan_nama: 'Nama Perwakilan', perwakilan_jabatan: 'Pengelola Data', perwakilan_hp: '081234567890',
          tindak_lanjut: [{ aksi: 'Unggah metadata ke portal Satu Data', pj: 'Pengelola Data OPD', tenggat: '2027-01-31' }], catatan: '', difinalkan: isoHari() }, isiC, t, { nama: 'Dinas Komunikasi dan Informatika' }, { pengelola: ['Contoh Pengelola (Pengelola Data)'] }), 'Contoh Berita Acara');
      });
    });
    return isi;
  },

  fonnte: function (ctx, h, st) {
    var p = h[0], f = p.fonnte, blast = h[1].rows, s = p.setting, m = p.matriks;
    var kiri = '<div class="kolom"><div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('chat') + '</div><div><h3>Integrasi WhatsApp</h3><div class="sub">WhatsApp Gateway API · token disimpan di Script Properties</div></div><span class="kanan pill ' + (f.ada ? 'p-hijau' : 'p-kuning') + '">' + (f.ada ? 'Terhubung' : 'Belum diatur') + '</span></div>' +
      '<form class="form" id="f-token">' + F.input('token', 'Token API WhatsApp Gateway', '', { tipe: 'password', auto: 'off', ph: f.ada ? f.samar + ' (biarkan kosong bila tidak berubah)' : 'Tempel token dari dashboard penyedia gateway → Device → Token', tip: 'Token tidak pernah ditampilkan utuh atau dikirim ke peramban.' }) + '</form>' +
      (f.device ? '<div class="baris kecil" style="margin:10px 0"><i style="width:8px;height:8px;border-radius:50%;background:#16A34A"></i>Device aktif: ' + e(f.device) + '</div>' : '') + (f.cek ? '<div class="redup kecil">Cek terakhir: ' + e(f.cek) + '</div>' : '') +
      '<div class="baris" style="margin-top:14px"><button class="btn utama" data-aksi="token">' + I('save') + 'Simpan token</button><button class="btn" data-aksi="tes"' + (f.ada ? '' : ' disabled') + '>' + I('activity') + 'Test Koneksi</button>' +
      (f.ada ? '<button class="btn hantu" data-aksi="hapus-token" style="color:#991B1B">' + I('trash') + 'Hapus</button>' : '') + '</div></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Kontak Pengirim' + Tip('Pengguna diajak menyimpan nomor ini dan membalas satu kata: di layar masuk OTP, Profil, Dashboard, dan di bawah setiap pesan WhatsApp. Setelah penerima menyimpan dan membalas, WhatsApp tidak menahan pesan OTP dan Berita Acara sebagai spam.') + '</h3></div>' +
      '<form class="form" id="f-kontak"><div class="grid g2" style="gap:14px">' + F.input('WA_PENGIRIM', 'Nomor WhatsApp pengirim', s.WA_PENGIRIM || '', { tipe: 'tel', ph: (Sesi.boot.k.kontakWA && Sesi.boot.k.kontakWA.nomor) || 'otomatis dari perangkat WhatsApp Gateway', tip: 'Kosongkan untuk memakai nomor perangkat gateway yang terbaca saat Test Koneksi.' }) +
      F.input('WA_NAMA_KONTAK', 'Simpan sebagai', s.WA_NAMA_KONTAK || 'Admin Statistik Kominfo') + '</div>' + F.input('WA_KATA_BALAS', 'Kata balasan', s.WA_KATA_BALAS || 'Oke', { tip: 'Satu kata yang dikirim pengguna ke nomor pengirim, mis. Oke.' }) +
        '<label class="baris" style="gap:10px;margin-top:4px">' + F.saklar('WA_AJAKAN_AKTIF', s.WA_AJAKAN_AKTIF !== 'TIDAK') + '<b>Tambahkan ajakan di bawah setiap pesan WhatsApp</b>' + Tip('Berlaku untuk semua pesan otomatis: kode OTP, Berita Acara, usulan, daftar hadir, dan blast. {kontak} dan {kata} diganti otomatis dengan isian di atas.') + '</label>' +
        F.area('WA_AJAKAN_TEKS', 'Teks ajakan', s.WA_AJAKAN_TEKS || '', { baris: 2 }) +
        '<div class="field"><div class="lbl">Contoh pesan OTP yang diterima</div><div class="wa-pratinjau" data-wa-pratinjau></div></div></form>' +
      '<div class="baris" style="margin-top:14px"><span class="spasi"></span><button class="btn utama" data-aksi="kontak">' + I('save') + 'Simpan kontak pengirim</button></div></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Notifikasi WhatsApp</h3><label class="kanan baris">' + F.saklar('NOTIF_WA_AKTIF', s.NOTIF_WA_AKTIF === 'YA', { data: 'data-master' }) + '<b>Saklar utama</b></label></div>' +
      '<p class="redup kecil" style="margin-top:0">Matriks kejadian: pilih kejadian yang mengirim WhatsApp. Kejadian wajib (OTP, sandi) selalu dikirim.</p><div style="display:grid;gap:2px">' +
      p.events.map(function (ev) { return '<label class="baris" style="padding:10px 0;border-top:1px solid var(--garis);flex-wrap:nowrap"><span style="flex:1"><b>' + e(ev.label) + '</b>' + (ev.wajib ? ' <span class="pill k p-lavender">wajib</span>' : '') + '</span>' + F.saklar('m_' + ev.kode, ev.wajib || m[ev.kode], { data: 'data-m="' + ev.kode + '"', mati: ev.wajib }) + '</label>'; }).join('') +
      '</div><div class="grid g2" style="gap:14px;margin-top:12px">' + F.input('BLAST_BATCH', 'Ukuran batch blast per menit', s.BLAST_BATCH, { tipe: 'number', min: 1, maks: 50 }) + F.input('BLAST_JEDA', 'Jeda antar pesan (detik)', s.BLAST_JEDA, { tipe: 'number', min: 2, maks: 30 }) + '</div>' +
      '<div class="baris" style="margin-top:14px"><span class="spasi"></span><button class="btn utama" data-aksi="matriks">' + I('save') + 'Simpan pengaturan notifikasi</button></div></div></div>';
    var kanan = '<div class="kolom kolom-kanan"><div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('megaphone') + '</div><div><h3>Blast WhatsApp</h3><div class="sub">Dikirim ber-batch lewat antrean · opt-out dihormati</div></div></div>' +
      '<form class="form" id="f-blast">' + F.input('judul', 'Judul (untuk riwayat)', '', { ph: 'mis. Pengingat batas desk' }) + F.area('pesan', 'Isi pesan', '', { baris: 4, ph: 'Yth. {nama} ({opd}), mohon lengkapi konfirmasi daftar data 2027 sebelum …', tip: 'Variabel: {nama} {opd} {instansi} {link}' }) +
      '<div class="field"><label>Sasaran</label><select class="select" name="sasaran" data-sasaran><option value="SEMUA">Semua akun aktif</option><option value="PERAN:OPD">Semua Pengelola Data OPD</option><option value="PERAN:PIC">Semua PIC / Petugas</option><option value="BA_BELUM">OPD yang BA-nya belum final</option><option value="DATA_BELUM">OPD yang masih punya data belum dikonfirmasi</option></select><div class="bantu" data-jml>Menghitung penerima…</div></div></form>' +
      '<button class="btn utama blok" data-aksi="blast" style="margin-top:12px">' + I('send') + 'Kirim blast</button></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Antrean & Riwayat</h3><button class="kanan btn k" data-aksi="proses">' + I('refresh') + 'Proses sekarang</button></div><div data-antrean class="redup kecil">Memuat status antrean…</div>' +
      (blast.length ? '<div style="display:grid;gap:8px;margin-top:12px">' + blast.slice(0, 6).map(function (b) { return '<div class="baris" style="border-top:1px solid var(--garis);padding-top:8px;flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>' + e(b.judul) + '</b><div class="redup kecil">' + e(tglPendek(b.dibuat)) + ' · ' + b.total + ' penerima · ' + e(b.oleh) + '</div></div><span class="pill k" data-blast="' + b.id + '">' + e(b.status) + '</span></div>'; }).join('') + '</div>' : '') + '</div></div>';
    var hitungPenerima = function () {
      var el = $('[data-jml]', ctx.el); if (!el) return;
      Q('admin.blastPratinjau', { sasaran: $('[data-sasaran]', ctx.el).value }).then(function (x) { el.innerHTML = '<b>' + x.total + '</b> penerima dengan nomor WA valid' + (x.contoh.length ? ': ' + e(x.contoh.slice(0, 3).map(function (c) { return c.nama; }).join(', ')) + (x.total > 3 ? ', …' : '') : ''); }, function () { el.textContent = ''; });
    };
    ctx.nanti(function () {
      hitungPenerima();
      T('admin.antrean', {}, { diam: true }).then(function (a) {
        var el = $('[data-antrean]', ctx.el); if (!el) return;
        el.innerHTML = '<div class="grid g4 hp2" style="gap:8px">' + [['Antri', 'peach'], ['Kirim', 'sky'], ['Terkirim', 'mint'], ['Gagal', 'rose']].map(function (x) { return '<div class="tile ' + x[1] + '"><b>' + (a.ringkas[x[0]] || 0) + '</b><span class="kecil">' + x[0] + '</span></div>'; }).join('') + '</div>' +
          (a.pemicu === false ? '<p style="color:#991B1B;margin:8px 0 0">' + I('alert', 'kecil') + ' Pemicu tiap menit belum terpasang. Jalankan <code>pasangPemicu</code> di editor.</p>' : '') +
          (a.rows.length ? '<div style="max-height:220px;overflow:auto;margin-top:10px">' + a.rows.slice(0, 20).map(function (r) { return '<div class="baris kecil" style="padding:5px 0;border-top:1px solid var(--garis-2);flex-wrap:nowrap"><span class="pill k ' + (r.status === 'Terkirim' ? 'p-hijau' : r.status === 'Gagal' ? 'p-merah' : 'p-kuning') + '">' + e(r.status) + '</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + e(r.event) + ' · ' + e(r.nama || r.tujuan || r.kanal) + '</span><span class="redup">' + e(waktuLalu(r.dibuat)) + '</span></div>'; }).join('') + '</div>' : '');
        Object.keys(a.blast || {}).forEach(function (id) { var b = a.blast[id], x = $('[data-blast="' + id + '"]', ctx.el); if (x) x.textContent = b.Terkirim + ' terkirim' + (b.Antri ? ' · ' + b.Antri + ' antre' : '') + (b.Gagal ? ' · ' + b.Gagal + ' gagal' : ''); });
      }, function () { var el = $('[data-antrean]', ctx.el); if (el) el.textContent = 'Status antrean tidak tersedia.'; });
    });
    ctx.on('change', '[data-sasaran]', hitungPenerima);
    var simpanToken = function (token, pesan) {
      var ov = UI.memuat('Menghubungi WhatsApp Gateway…');
      T('admin.fonnteSimpan', { token: token }).then(function (x) { ov.selesai(); UI.alert({ jenis: x.ada ? 'sukses' : 'info', judul: pesan, teks: x.ada ? 'Token tersimpan: ' + x.samar + (x.device ? ' · device ' + x.device : '') : 'Token dihapus.', otomatis: 2400 }); Router.muatUlang(); }, function (er) { ov.selesai(); UI.galat(er); });
    };
    ctx.aksi('token', function () { var v = UI.bacaForm($('#f-token', ctx.el)); if (!v.token) return UI.toast('peringatan', 'Isi token terlebih dahulu'); simpanToken(v.token, 'Token WhatsApp Gateway disimpan'); });
    ctx.aksi('hapus-token', function () { UI.konfirmasi({ judul: 'Hapus token WhatsApp Gateway?', teks: 'Notifikasi WhatsApp & OTP berhenti sampai token diisi lagi.', ya: 'Hapus', bahaya: true }).then(function (y) { if (y) simpanToken('__HAPUS__', 'Token dihapus'); }); });
    ctx.aksi('tes', function () {
      UI.konfirmasi({ judul: 'Test koneksi WhatsApp Gateway', jenis: 'info', ikon: 'activity', teks: 'Memeriksa status perangkat dan mengirim pesan uji.',
        tambahan: '<div class="form" style="text-align:left;width:100%"><label class="baris">' + F.saklar('k', true, { data: 'data-kirim' }) + '<span class="kecil">Kirim pesan uji</span></label>' +
          F.input('tujuan', 'Nomor WhatsApp tujuan', '', { ph: 'Kosongkan = nomor akun saya', tipe: 'tel' }) +
          '<p class="kecil redup" style="margin:0">Gunakan nomor yang <b>berbeda</b> dari nomor perangkat gateway.</p></div>', ya: 'Test',
        ambil: function (el) { return { kirim: $('[data-kirim]', el).checked, tujuan: ($('[name=tujuan]', el) || {}).value || '' }; } }).then(function (r) {
        if (!r) return; var ov = UI.memuat('Menghubungi WhatsApp Gateway…');
        T('admin.fonnteTes', { kirim: r.kirim, tujuan: r.tujuan }).then(function (x) { ov.selesai(); var dv = x.device, k = x.kirim;
          var baris = ['Perangkat: ' + (dv.device ? dv.device + ' · ' + (dv.status || '-') : (dv.pesan || 'tidak terbaca'))];
          if (dv.kuota) baris.push('Kuota: ' + dv.kuota);
          if (k) baris.push('Pesan uji ke ' + k.ke + ': ' + (k.ok ? 'diterima gateway' : 'ditolak') + (k.pesan ? ' (' + k.pesan + ')' : ''));
          if (!dv.ok) baris.push('Perangkat belum terhubung: buka dashboard penyedia WhatsApp Gateway → Device → Connect, lalu pindai QR dari WhatsApp di HP.');
          UI.alert({ jenis: dv.ok && (!k || k.ok) ? 'sukses' : 'galat', judul: dv.ok ? (k && !k.ok ? 'Pesan uji ditolak' : 'WhatsApp Gateway terhubung') : 'Perangkat tidak terhubung', html: true, teks: '<div style="text-align:left">' + baris.map(e).join('<br>') + (k && k.mentah ? '<details class="kecil" style="margin-top:8px"><summary>Respons gateway</summary><code style="word-break:break-all">' + e(k.mentah) + '</code></details>' : '') + '</div>' });
          Router.muatUlang(); }, function (er) { ov.selesai(); UI.galat(er); });
      });
    });
    var pratinjauWA = function () {
      var fm = $('#f-kontak', ctx.el), w = fm && $('[data-wa-pratinjau]', fm); if (!w) return; var v = UI.bacaForm(fm);
      var aj = v.WA_AJAKAN_AKTIF ? String(v.WA_AJAKAN_TEKS || '').replace(/\{kontak\}/g, v.WA_NAMA_KONTAK || 'Admin Statistik Kominfo').replace(/\{kata\}/g, v.WA_KATA_BALAS || 'Oke').trim() : '';
      var tebal = function (t) { return e(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); };
      w.innerHTML = tebal('*209817* adalah kode masuk SIPANDU Anda. Berlaku 5 menit dan hanya sekali pakai.' + (aj ? '\n\n' + aj : ''));
    };
    ctx.nanti(pratinjauWA);
    ctx.on('input', '#f-kontak', pratinjauWA); ctx.on('change', '#f-kontak', pratinjauWA);
    ctx.aksi('kontak', function () {
      var fm = $('#f-kontak', ctx.el), v = UI.bacaForm(fm); v.WA_AJAKAN_AKTIF = v.WA_AJAKAN_AKTIF ? 'YA' : 'TIDAK';
      simpan('admin.pengaturanSimpan', { nilai: v }, { form: fm, sukses: 'Kontak pengirim disimpan', teks: 'Ajakan simpan kontak memakai data ini.' }).then(function () { try { localStorage.removeItem('sipandu_kontak_info'); } catch (x) { } Data.hapusSemua(); });
    });
    ctx.aksi('matriks', function () {
      var mtx = {}; $$('[data-m]', ctx.el).forEach(function (x) { mtx[x.dataset.m] = x.checked; });
      simpan('admin.pengaturanSimpan', { nilai: { NOTIF_WA_AKTIF: $('[data-master]', ctx.el).checked ? 'YA' : 'TIDAK', BLAST_BATCH: $('[name=BLAST_BATCH]', ctx.el).value, BLAST_JEDA: $('[name=BLAST_JEDA]', ctx.el).value }, matriks: mtx }, { sukses: 'Pengaturan notifikasi disimpan' });
    });
    ctx.aksi('blast', function () {
      var fm = $('#f-blast', ctx.el), v = UI.bacaForm(fm);
      if (!v.judul || !v.pesan) return UI.tandaiGalat(fm, !v.judul ? { judul: 'Judul wajib diisi.' } : { pesan: 'Isi pesan wajib diisi.' });
      UI.konfirmasi({ judul: 'Kirim blast WhatsApp?', jenis: 'info', ikon: 'megaphone', teks: ($('[data-jml]', ctx.el).textContent || '') + '. Dikirim ' + s.BLAST_BATCH + ' pesan per menit dengan jeda ' + s.BLAST_JEDA + ' detik.', ya: 'Kirim' })
        .then(function (y) { if (y) simpan('admin.blast', v, { popup: true, sukses: 'Blast masuk antrean', teks: function (r) { return r.total + ' pesan akan dikirim bertahap (' + r.batch + ' per menit).'; } }); });
    });
    ctx.aksi('proses', function () { var ov = UI.memuat('Memproses antrean…'); T('admin.antreanProses', {}).then(function (r) { ov.selesai(); UI.toast('sukses', 'Antrean diproses', r.diproses + ' item.'); Router.muatUlang(); }, function (er) { ov.selesai(); UI.galat(er); }); });
    return '<div class="dash dash-fonnte">' + kiri + kanan + '</div>';
  },

  migrasi: function (ctx, h, st) {
    var lap = st.lap;
    var form = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('import') + '</div><div><h3>Migrasi dari spreadsheet daftar data</h3><div class="sub">Sumber hanya dibaca. Header dikenali dari namanya. Aman diulang (upsert).</div></div></div>' +
      '<form class="form" id="f-mig"><div class="grid g2" style="gap:14px">' + F.input('sumber', 'ID atau URL spreadsheet sumber', st.sumber || '', { ph: 'Kosongkan = "2027 DAFTAR DATA" bawaan' }) +
      F.select('bagian', 'Yang diimpor', st.bagian || 'semua', [{ v: 'semua', l: 'Daftar data + akun Pengelola Data' }, { v: 'data', l: 'Daftar data per OPD saja' }, { v: 'pengguna', l: 'Akun dari tab "Pengelola Data" saja' }]) + '</div></form>' +
      '<ul class="redup kecil" style="margin:12px 0;padding-left:18px;display:grid;gap:4px"><li>Hanya tab OPD (bukan kecamatan, Rekap, atau tab yang tidak jelas) yang dibaca.</li><li>Baris yang sudah dikonfirmasi saat desk <b>tidak ditimpa</b>; baris baru ditambahkan dengan status <i>Belum</i>.</li><li>Akun dibuat dengan peran Pengelola Data OPD dan masuk lewat OTP WhatsApp.</li></ul>' +
      '<div class="baris"><button class="btn" data-aksi="pindai">' + I('search') + 'Pindai (uji, tidak menulis)</button><button class="btn utama" data-aksi="jalan">' + I('import') + 'Jalankan impor</button><span class="spasi"></span><button class="btn hantu" data-aksi="cache">' + I('refresh') + 'Bersihkan cache server</button></div></div>';
    var hasil = '';
    if (lap) {
      var perOpd = lap.data.perOpd || [];
      hasil = '<div class="kartu"><div class="kartu-h"><h3>' + (lap.dryRun ? 'Hasil pindai (belum ditulis)' : 'Hasil impor') + '</h3><span class="kanan pill ' + (lap.dryRun ? 'p-kuning' : 'p-hijau') + '">' + e(lap.sumber.nama) + '</span></div>' +
        '<div class="grid g4 hp2" style="gap:10px;margin-bottom:14px">' + [['Data baru', lap.data.baru, 'mint'], ['Diperbarui', lap.data.diperbarui, 'sky'], ['Dilewati', lap.data.dilewati, 'abu'], ['Akun baru', lap.pengguna.baru, 'lavender']].map(function (x) { return '<div class="tile ' + x[2] + '"><b>' + x[1] + '</b><span class="kecil">' + x[0] + '</span></div>'; }).join('') + '</div>' +
        (lap.pengguna.tidakCocok && lap.pengguna.tidakCocok.length ? '<p class="kecil" style="color:#A16207">' + I('alert', 'kecil') + ' Instansi di tab Pengelola Data yang tidak dikenali: ' + e(lap.pengguna.tidakCocok.join('; ')) + '</p>' : '') +
        (lap.pengguna.tanpaHp ? '<p class="kecil redup">' + lap.pengguna.tanpaHp + ' akun tanpa nomor WA valid — lengkapi di tab Nomor HP.</p>' : '') +
        (perOpd.length ? '<div style="overflow-x:auto"><table class="tabel"><thead><tr><th>OPD</th><th>Tab sumber</th><th>Header</th><th>Baris</th><th>Baru</th><th>Diperbarui</th><th>Dilewati</th><th>Catatan</th></tr></thead><tbody>' +
          perOpd.map(function (o) { return '<tr><td><b>' + e(o.kode) + '</b></td><td class="kecil">' + e(o.sheet) + '</td><td>' + (o.ada ? 'baris ' + o.header : '-') + '</td><td>' + o.baris + '</td><td>' + o.baru + '</td><td>' + o.diperbarui + '</td><td>' + o.dilewati + '</td><td class="kecil">' + (!o.ada ? '<span style="color:#991B1B">Tab tidak ditemukan</span>' : o.pesan ? '<span style="color:#A16207">' + e(o.pesan) + '</span>' : !o.baris ? '<span style="color:#A16207">Tidak ada baris</span>' : e((o.kolom || []).join(', '))) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</div>';
    }
    var jalan = function (aksi) {
      var fm = $('#f-mig', ctx.el), v = UI.bacaForm(fm); st.sumber = v.sumber; st.bagian = v.bagian;
      var ov = UI.memuat(aksi === 'admin.migrasiPindai' ? 'Memindai spreadsheet sumber…' : 'Mengimpor data (bisa 1–2 menit)…');
      T(aksi, { sumber: v.sumber, bagian: v.bagian }, { batasMs: 330000 }).then(function (r) {
        ov.selesai(); st.lap = r;
        UI.alert({ jenis: 'sukses', judul: r.dryRun ? 'Pindai selesai' : 'Impor selesai', teks: 'Data: ' + r.data.baru + ' baru, ' + r.data.diperbarui + ' diperbarui. Akun: ' + r.pengguna.baru + ' baru.', otomatis: 2400 });
        Router.tampilkan({ diam: true });
      }, function (er) { ov.selesai(); UI.galat(er); });
    };
    ctx.aksi('pindai', function () { jalan('admin.migrasiPindai'); });
    ctx.aksi('jalan', function () { UI.konfirmasi({ judul: 'Jalankan impor?', teks: 'Data baru ditambahkan ke database SIPANDU. Spreadsheet sumber tidak diubah. Keputusan desk yang sudah ada tidak ditimpa.', ya: 'Impor sekarang', jenis: 'info', ikon: 'import' }).then(function (y) { if (y) jalan('admin.migrasiJalankan'); }); });
    ctx.aksi('cache', function () { T('admin.cacheBersih', {}).then(function () { Data.hapusSemua(); UI.toast('sukses', 'Cache server dibersihkan', 'Data dibaca ulang dari Google Sheets.'); }, UI.galat); });
    var rg = st.rapi, rapi = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('layers') + '</div><div><h3>Rapikan data ganda hasil impor</h3><div class="sub">Membuang baris yang ikut terimpor dari tabel lain di bawah daftar utama (mis. tabel "usul dihapus" atau "hasil uji konsekuensi"), sehingga daftar data tampil dobel.</div></div></div>' +
      '<div class="baris"><button class="btn" data-aksi="rapi-pindai">' + I('search') + 'Periksa (tidak mengubah data)</button>' + (rg && rg.total && !rg.selesai ? '<button class="btn utama" data-aksi="rapi-jalan">' + I('check') + 'Bersihkan ' + rg.total + ' baris</button>' : '') + '</div>' +
      (rg ? (rg.perOpd.length ? '<div style="overflow-x:auto;margin-top:14px"><table class="tabel"><thead><tr><th>OPD</th><th>Daftar utama</th><th>Mulai baris sumber</th><th>' + (rg.selesai ? 'Dibersihkan' : 'Akan dibersihkan') + '</th><th>Dilewati</th><th>Contoh</th></tr></thead><tbody>' +
        rg.perOpd.map(function (o) { return '<tr><td><b>' + e(o.kode) + '</b><div class="redup kecil">' + e(o.nama) + '</div></td><td>' + o.utama + ' data</td><td>' + e(o.mulai) + '</td><td><b>' + o.buang + '</b></td><td>' + (o.dilewati ? '<span title="Sudah disentuh desk/usulan, tidak diubah">' + o.dilewati + '</span>' : '0') + '</td><td class="kecil redup">' + e(o.contoh.join('; ')).slice(0, 160) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        (rg.selesai ? '<p class="kecil" style="margin:10px 0 0;color:#166534">' + I('check', 'kecil') + ' Selesai. Baris ditandai terhapus (kolom <code>dihapus</code> = YA) dan masih bisa dipulihkan dari spreadsheet atau cadangan.</p>' : '<p class="kecil redup" style="margin:10px 0 0">Baris yang sudah dikonfirmasi atau punya usulan tidak diubah. Buat cadangan dulu di tab Cadangan Data.</p>')
        : '<p class="kecil" style="margin:12px 0 0;color:#166534">' + I('check', 'kecil') + ' Tidak ada data ganda hasil impor.</p>') : '') + '</div>';
    ctx.aksi('rapi-pindai', function () { var ov = UI.memuat('Memeriksa data impor…'); T('admin.rapikanImpor', { _fresh: true }).then(function (r) { ov.selesai(); st.rapi = r; Router.tampilkan({ diam: true }); }, function (er) { ov.selesai(); UI.galat(er); }); });
    ctx.aksi('rapi-jalan', function () {
      UI.konfirmasi({ judul: 'Bersihkan ' + rg.total + ' baris?', teks: 'Baris ditandai terhapus dan tidak tampil lagi di Pemutakhiran Data. Baris yang sudah disentuh desk tidak diubah.', ya: 'Bersihkan', jenis: 'peringatan', ikon: 'layers' }).then(function (y) {
        if (!y) return; var ov = UI.memuat('Membersihkan…');
        T('admin.rapikanImporJalankan', {}).then(function (r) { ov.selesai(); r.selesai = true; st.rapi = r; Data.hapusSemua(); UI.toast('sukses', 'Data ganda dibersihkan', r.total + ' baris ditandai terhapus.'); Router.tampilkan({ diam: true }); }, function (er) { ov.selesai(); UI.galat(er); });
      });
    });
    /* ---------- Impor Monev Romantik (tahun berjalan) + usulan Romantik tahun depan dari Excel: Periksa → Terapkan */
    var mi = st.mimpor || {}, rc = mi.hasil, LBL9 = ['Pengajuan Romantik', 'Terbit Surat Rekomendasi', 'Surat Komitmen', 'Pengajuan MS Kegiatan', 'Pengajuan MS Variabel', 'Pengajuan MS Indikator', 'Input MS Kegiatan', 'Input MS Variabel', 'Input MS Indikator'];
    var tile = function (n, l, w, tip) { return '<div class="tile ' + w + '"' + (tip ? ' data-tip="' + e(tip) + '"' : '') + '><b>' + n + '</b><span class="kecil">' + l + '</span></div>'; };
    var tabel = function (judul, kepala, baris, ikon, warnaJ) { return baris.length ? '<details class="imp-blok"' + (baris.length <= 8 ? ' open' : '') + '><summary>' + I(ikon, 'kecil') + '<b' + (warnaJ ? ' style="color:' + warnaJ + '"' : '') + '>' + judul + '</b> <span class="pill k">' + baris.length + '</span></summary><div style="overflow-x:auto"><table class="tabel k"><thead><tr>' + kepala.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' + baris.join('') + '</tbody></table></div></details>' : ''; };
    var titik = function (t) { return '<span class="imp-9">' + String(t).split('').map(function (c, i) { return '<i class="v' + c + '" title="' + e(LBL9[i]) + ': ' + (c === '1' ? 'Sudah' : c === '2' ? 'Belum' : 'kosong') + '"></i>'; }).join('') + '</span>'; };
    var hasilImpor = '';
    if (rc) {
      var M = rc.monev, U = rc.usulan, thU = U.tahun || rc.tahun + 1, ikut = mi.ikut || {};
      hasilImpor = '<div class="imp-hasil"><div class="baris" style="margin-bottom:10px"><b>' + (rc.selesai ? I('check', 'kecil') + ' Impor selesai' : 'Hasil pemeriksaan (belum ditulis)') + '</b><span class="pill ' + (rc.selesai ? 'p-hijau' : 'p-kuning') + '">' + e(mi.nama || '') + '</span>' +
        rc.sheet.map(function (x) { return '<span class="pill k ' + (x.jenis === 'tidak dikenali' ? '' : 'p-garis') + '">' + e(x.nama) + ': ' + (x.jenis === 'monev' ? 'Monev ' + x.tahun + ' · ' + x.baris + ' kegiatan' : x.jenis === 'usulan' ? 'Usulan ' + x.tahun + ' · ' + x.baris + ' kegiatan' : 'tidak dikenali') + '</span>'; }).join('') + '</div>' +
        '<div class="imp-sub">' + I('clipboard', 'kecil') + ' Monev Romantik ' + rc.tahun + '</div><div class="grid g4 hp2" style="gap:10px;margin-bottom:12px">' + tile(M.tambah.length, 'Kegiatan baru', 'mint') + tile(M.ubah.length, 'Status naik', 'sky') + tile(M.sama, 'Sudah sama', 'abu') + tile(M.ditahan.length, 'Ditahan (tidak diturunkan)', 'peach', 'Database sudah Sudah, berkas masih Belum. Status di database dipertahankan.') + '</div>' +
        '<div class="imp-sub">' + I('calendar', 'kecil') + ' Usulan Romantik ' + thU + '</div><div class="grid g4 hp2" style="gap:10px;margin-bottom:12px">' + tile(U.tambah.length, 'Usulan baru', 'mint') + tile(U.ada, 'Sudah ada (dilewati)', 'abu') + tile(U.mirip.length, 'Nama mirip (ditahan)', 'lavender', 'Kemungkinan sama dengan usulan yang sudah ada. Centang bila tetap ingin ditambahkan.') + tile(M.mirip.length, 'Kegiatan monev mirip', 'lavender') + '</div>' +
        (rc.opdTakDikenal.length ? '<p class="kecil" style="color:#991B1B;margin:0 0 10px">' + I('alert', 'kecil') + ' OPD tidak dikenali (baris dilewati): ' + rc.opdTakDikenal.map(function (o) { return '<b>' + e(o.teks) + '</b> (' + e(o.baris.slice(0, 3).join(', ')) + (o.baris.length > 3 ? ', …' : '') + ')'; }).join('; ') + '. Tulis kode OPD seperti di sheet "Daftar Kode OPD" pada template.</p>' : '') +
        (rc.nLewat ? '<p class="kecil redup" style="margin:0 0 10px">' + rc.nLewat + ' baris dilewati: ' + e(rc.lewat.slice(0, 4).map(function (x) { return x.sheet + ' baris ' + x.baris + ' (' + x.alasan + ')'; }).join('; ')) + (rc.nLewat > 4 ? '; …' : '') + '</p>' : '') +
        tabel('Monev: status yang naik', ['OPD', 'Kegiatan', 'Database → hasil', 'Perubahan'], M.ubah.map(function (x) { return '<tr><td><b>' + e(x.opd) + '</b></td><td>' + e(x.kegiatan) + '</td><td>' + titik(x.dari) + ' → ' + titik(x.ke) + '</td><td class="kecil">' + (x.naik.length ? '<span style="color:#166534">Sudah: ' + e(x.naik.join(', ')) + '</span>' : '') + (x.isi.length ? (x.naik.length ? '<br>' : '') + '<span class="redup">Diisi Belum: ' + e(x.isi.join(', ')) + '</span>' : '') + '</td></tr>'; }), 'trendUp', '#1D4ED8') +
        tabel('Monev: kegiatan baru', ['OPD', 'Kegiatan', 'Jenis', 'Tahapan'], M.tambah.map(function (x) { return '<tr><td><b>' + e(x.opd) + '</b></td><td>' + e(x.kegiatan) + '</td><td class="kecil">' + e(x.jenis) + '</td><td>' + titik(x.tahap) + ' <span class="kecil redup">' + x.sudah + '/9</span></td></tr>'; }), 'plusCircle', '#166534') +
        tabel('Monev: ditahan karena aturan Aman', ['OPD', 'Kegiatan', 'Database', 'Berkas', 'Kolom yang tidak diturunkan'], M.ditahan.map(function (x) { return '<tr><td><b>' + e(x.opd) + '</b></td><td>' + e(x.kegiatan) + '<div class="redup kecil">terakhir oleh ' + e(x.oleh || '-') + '</div></td><td>' + titik(x.db) + '</td><td>' + titik(x.berkas) + '</td><td class="kecil">' + e(x.kolom.join(', ')) + '</td></tr>'; }), 'shield', '#B45309') +
        tabel('Usulan ' + thU + ' yang akan ditambahkan', ['OPD', 'Kegiatan', 'Cara', 'Tanggal rencana'], U.tambah.map(function (x) { return '<tr><td><b>' + e(x.opd) + '</b></td><td>' + e(x.judul) + '</td><td class="kecil">' + e(x.cara) + '</td><td class="kecil">' + (x.tanggal ? tglPanjang(x.tanggal) : '<span class="redup">diisi kemudian</span>') + '</td></tr>'; }), 'plusCircle', '#166534') +
        tabel('Nama mirip dengan yang sudah ada (ditahan)', ['Tambahkan?', 'OPD', 'Di berkas', 'Sudah ada di SIPANDU'], M.mirip.map(function (x) { return [x, x.kegiatan]; }).concat(U.mirip.map(function (x) { return [x, x.judul]; })).map(function (a) { var x = a[0]; return '<tr><td><label class="cek kecil" style="margin:0"><input type="checkbox" data-ikut="' + e(x.kunci) + '"' + (ikut[x.kunci] ? ' checked' : '') + (rc.selesai ? ' disabled' : '') + '><span>Ya</span></label></td><td><b>' + e(x.opd) + '</b></td><td>' + e(a[1]) + '</td><td class="redup">' + e(x.mirip) + '</td></tr>'; }), 'layers', '#6D28D9') +
        (rc.selesai ? '<p class="kecil" style="margin:10px 0 0;color:#166534">' + I('check', 'kecil') + ' Tersimpan. Menjalankan ulang berkas yang sama tidak membuat baris ganda.</p>' : '') + '</div>';
    }
    var adaUbah = rc && !rc.selesai && (rc.monev.tambah.length + rc.monev.ubah.length + rc.usulan.tambah.length + Object.keys(mi.ikut || {}).length) > 0;
    var kartuImpor = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('clipboard') + '</div><div style="flex:1"><h3>Impor Monev Romantik &amp; usulan dari Excel</h3><div class="sub">Memperbarui 9 tahapan Monev Romantik tahun berjalan dan menambah usulan Romantik tahun depan yang belum ada. Aturan <b>Aman</b>: status tidak pernah diturunkan, kegiatan yang tidak ada di berkas tidak disentuh, dan aman diulang.</div></div></div>' +
      '<div class="baris" style="gap:10px;flex-wrap:wrap"><button class="btn" data-aksi="mimp-tpl">' + I('download') + 'Unduh format / template</button><label class="btn utama" style="cursor:pointer">' + I('upload') + 'Pilih berkas Excel (.xlsx)<input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" data-mimp-berkas hidden></label>' +
      '<div class="field" style="margin:0;min-width:180px"><label for="mimp-per" class="kecil">Tanggal data monev</label><input class="input k" type="date" id="mimp-per" value="' + e(mi.per || isoHari()) + '"></div>' +
      (rc && !rc.selesai ? '<span class="spasi"></span><button class="btn hantu" data-aksi="mimp-periksa">' + I('refresh') + 'Periksa ulang</button><button class="btn utama" data-aksi="mimp-terap"' + (adaUbah ? '' : ' disabled') + '>' + I('check') + 'Terapkan ke database</button>' : '') + '</div>' +
      '<ul class="redup kecil" style="margin:12px 0 0;padding-left:18px;display:grid;gap:4px"><li>Format yang dikenali: berkas <i>Monev Romantik dan Metadata Statistik</i> (sheet monev 9 tahapan + sheet 2026 vs 2027), atau template dari tombol di atas. Isi <b>1</b> = Sudah, <b>2</b> = Belum.</li><li>Nama OPD dicocokkan ke kode SIPANDU (mis. BAPPENDA → BAPENDA, PERIKANAN → DISKAN). Nama kegiatan yang mirip ditahan sampai Anda pilih.</li><li>Sebelum diterapkan, salinan cadangan database dibuat otomatis.</li></ul>' + hasilImpor + '</div>';
    var periksa = function () {
      var ov = UI.memuat('Memeriksa berkas terhadap database…');
      return T('admin.monevImporPindai', { sheets: mi.sheets, ikut: Object.keys(mi.ikut || {}), _fresh: true }, { batasMs: 120000 }).then(function (r) { ov.selesai(); mi.hasil = r; st.mimpor = mi; Router.tampilkan({ diam: true, tetapGulir: true }); }, function (er) { ov.selesai(); UI.galat(er); });
    };
    ctx.on('change', '[data-mimp-berkas]', function (ev, inp) {
      var f = inp.files && inp.files[0]; if (!f) return;
      if (!/\.xlsx$/i.test(f.name)) return UI.toast('peringatan', 'Format belum didukung', 'Simpan berkas sebagai Excel .xlsx lalu pilih lagi.');
      var ov = UI.memuat('Membaca ' + f.name + '…');
      muatSkrip('js/xlsx.js').then(function () { return f.arrayBuffer(); }).then(function (buf) { return XlsxMini.baca(buf); }).then(function (sh) {
        ov.selesai();
        mi = { nama: f.name, sheets: sh.map(function (x) { return { nama: x.nama, sel: x.sel }; }), ikut: {}, per: ($('#mimp-per', ctx.el) || {}).value || isoHari() }; st.mimpor = mi;
        periksa();
      }).catch(function (er) { ov.selesai(); UI.galat({ message: er.message || String(er) }); });
      inp.value = '';
    });
    ctx.on('change', '[data-ikut]', function (ev, c) { mi.ikut = mi.ikut || {}; if (c.checked) mi.ikut[c.dataset.ikut] = 1; else delete mi.ikut[c.dataset.ikut]; periksa(); });
    ctx.on('change', '#mimp-per', function (ev, x) { mi.per = x.value; st.mimpor = mi; });
    ctx.aksi('mimp-periksa', periksa);
    ctx.aksi('mimp-terap', function () {
      var M = rc.monev, U = rc.usulan;
      UI.konfirmasi({ judul: 'Terapkan impor ke database?', teks: 'Monev ' + rc.tahun + ': ' + M.tambah.length + ' kegiatan baru, ' + M.ubah.length + ' status naik' + (M.ditahan.length ? ' (' + M.ditahan.length + ' ditahan, tidak diturunkan)' : '') + '. Usulan ' + (U.tahun || rc.tahun + 1) + ': ' + U.tambah.length + ' ditambahkan. Cadangan database dibuat dulu.', ya: 'Terapkan', jenis: 'info', ikon: 'import' }).then(function (y) {
        if (!y) return;
        var ov = UI.memuat('Membuat cadangan database…');
        T('admin.cadangkan', {}, { batasMs: 120000 }).then(function (r) { return r; }, function (er) { if (er && er.code === 'VALIDATION') return null; throw er; }).then(function (cad) {
          ov.selesai(); ov = UI.memuat('Menerapkan impor…');
          return T('admin.monevImporJalankan', { sheets: mi.sheets, ikut: Object.keys(mi.ikut || {}), per: mi.per || isoHari() }, { batasMs: 300000 }).then(function (r) {
            ov.selesai(); mi.hasil = r; st.mimpor = mi; Data.hapusSemua();
            UI.alert({ jenis: 'sukses', judul: 'Impor diterapkan', teks: 'Monev: ' + r.monev.tambah.length + ' baru, ' + r.monev.ubah.length + ' diperbarui. Usulan: ' + r.usulan.tambah.length + ' ditambahkan.' + (cad && cad.nama ? ' Cadangan: ' + cad.nama + '.' : '') });
            Router.tampilkan({ diam: true, tetapGulir: true });
          });
        }).catch(function (er) { ov.selesai(); UI.galat(er); });
      });
    });
    ctx.aksi('mimp-tpl', function () {
      var ov = UI.memuat('Menyiapkan template…');
      Promise.all([T('monev.get', { opd: 'SEMUA' }), muatSkrip('js/xlsx.js')]).then(function (a) {
        var d = a[0], lbl = (d.tahap || []).map(function (t) { return t.k; }); if (lbl.length !== 9) lbl = LBL9;
        var monev = []; d.opd.forEach(function (o) { o.k.forEach(function (k) { monev.push([Number(d.tahun), o.kode, o.singkatan || o.nama, k.t, k.jenis || ''].concat(k.s.map(function (v) { return v === 1 ? 1 : v === 2 ? 2 : ''; }))); }); });
        var thU = Number(d.tahun) + 1;
        var petunjuk = [['Sheet "Monev Romantik" berisi data monev ' + d.tahun + ' saat ini. Ubah angka tahapan atau tambah baris kegiatan baru di bawahnya.'], ['Isi tahapan: 1 = Sudah, 2 = Belum, kosong = belum diajukan. Status yang sudah Sudah di SIPANDU tidak akan diturunkan.'],
          ['Sheet "Usulan Romantik" untuk menambah usulan kegiatan tahun ' + thU + '. Usulan yang sudah ada di SIPANDU dilewati.'], ['Kolom Kode OPD diisi kode dari sheet "Daftar Kode OPD". Nama OPD boleh diisi singkatan.'],
          ['Jenis/Cara: Survei, Sensus, Kompilasi Produk Administrasi, atau Cara lain sesuai perkembangan TI. Tanggal rencana ditulis TTTT-BB-HH (mis. ' + thU + '-02-15), boleh dikosongkan.'],
          ['Unggah kembali lewat Pengaturan → Migrasi Data → Pilih berkas Excel, periksa hasilnya, lalu Terapkan ke database.'], ['Jangan ubah nama kolom di baris pertama.']];
        var blob = XlsxMini.buat([
          { nama: 'Monev Romantik', kolom: ['Tahun', 'Kode OPD', 'Nama OPD', 'Nama Kegiatan', 'Jenis Kegiatan'].concat(lbl), baris: monev },
          { nama: 'Usulan Romantik', kolom: ['Tahun Usulan', 'Kode OPD', 'Nama OPD', 'Nama Kegiatan', 'Cara Pengumpulan', 'Tanggal Rencana', 'Catatan'], baris: [] },
          { nama: 'Petunjuk', kolom: ['Petunjuk pengisian'], baris: petunjuk },
          { nama: 'Daftar Kode OPD', kolom: ['Kode OPD', 'Nama OPD', 'Singkatan'], baris: d.opd.map(function (o) { return [o.kode, o.nama, o.singkatan || '']; }) }
        ]);
        Ekspor.unduh(blob, 'Template Monev dan Usulan Romantik ' + d.tahun + '-' + thU + '.xlsx');
        ov.selesai(); UI.toast('sukses', 'Template diunduh', monev.length + ' kegiatan monev ' + d.tahun + ' sudah terisi sebagai contoh dan untuk pembaruan massal.');
      }).catch(function (er) { ov.selesai(); UI.galat(er && er.message ? er : { message: String(er) }); });
    });
    return '<div style="display:grid;gap:20px">' + kartuImpor + rapi + form + hasil + '</div>';
  },

  /* Kartu pengumuman lengket (pojok kiri bawah) + popup setelah masuk. Khusus Super Admin. */
  pengumuman: function (ctx, h, st) {
    var s = h[0].setting, WARNA = [['lime', 'Hijau lime'], ['lavender', 'Lavender'], ['peach', 'Peach'], ['mint', 'Mint'], ['sky', 'Biru langit']], thData = String(Sesi.boot.app.tahun);
    var chipVar = function (tgt) { return '<div class="var-chips" data-var-target="' + tgt + '"><span class="redup kecil">Sisipkan:</span>' + [['{tahun}', 'Tahun'], ['{batas}', 'Tanggal batas'], ['{sisa}', 'Sisa hari'], ['**teks**', 'Tebal']].map(function (v) { return '<button type="button" class="chip k" data-sisip="' + e(v[0]) + '">' + e(v[1]) + ' <code>' + e(v[0]) + '</code></button>'; }).join('') + '</div>'; };
    var nilaiVar = '<form class="kartu form" id="f-var"><div class="kartu-h" style="margin:0"><div class="chip-ikon sky">' + I('sliders') + '</div><div><h3>Nilai variabel</h3><div class="sub">Dipakai kartu sidebar dan popup. Kosongkan untuk mengikuti nilai otomatis.</div></div></div>' +
      '<div class="grid g3" style="gap:14px">' + F.input('SB_TAHUN', 'Nilai {tahun}', s.SB_TAHUN, { ph: thData + ' (otomatis: tahun data)', bantu: 'Otomatis: ' + thData }) +
      F.input('SB_BATAS', 'Nilai {batas}', s.SB_BATAS, { tipe: 'date', bantu: 'Otomatis: batas desk ' + (s.BATAS_DESK ? tglPendek(s.BATAS_DESK) : '-') }) +
      '<div class="field"><label>Nilai {sisa}</label><div class="input" data-sisa-tampil style="display:flex;align-items:center;background:#F7F7F5"></div><div class="bantu">Dihitung otomatis dari tanggal {batas} sampai hari ini.</div></div></div>' +
      '<div class="baris"><button type="button" class="btn hantu k" data-aksi="var-otomatis">' + I('refresh') + 'Kembalikan ke otomatis</button><span class="spasi"></span><button type="button" class="btn utama" data-aksi="simpan-var">' + I('save') + 'Simpan nilai</button></div></form>';
    var kartuSb = '<form class="kartu form" id="f-sb"><div class="kartu-h" style="margin:0"><div class="chip-ikon lime">' + I('bell') + '</div><div><h3>Kartu pengumuman sidebar</h3><div class="sub">Kartu kecil di pojok kiri bawah menu, tampil untuk semua pengguna.</div></div></div>' +
      '<label class="baris">' + F.saklar('SB_AKTIF', s.SB_AKTIF !== 'TIDAK') + '<b>Tampilkan kartu</b></label>' +
      F.input('SB_JUDUL', 'Judul', s.SB_JUDUL, { ph: 'Desk Data {tahun}' }) + chipVar('SB_JUDUL') + F.area('SB_ISI', 'Isi', s.SB_ISI, { baris: 3 }) + chipVar('SB_ISI') +
      '<div class="grid g2" style="gap:14px">' + F.input('SB_TAUTAN', 'Tautan saat diklik', s.SB_TAUTAN, { ph: '#/data atau https://…', tip: 'Awali #/ untuk halaman SIPANDU (mis. #/kak), atau https:// untuk situs lain.' }) +
      F.select('SB_WARNA', 'Warna kartu', s.SB_WARNA || 'lime', WARNA.map(function (w) { return { v: w[0], l: w[1] }; })) + '</div>' +
      '<div class="baris"><span class="spasi"></span><button type="button" class="btn utama" data-aksi="simpan-sb">' + I('save') + 'Simpan kartu</button></div></form>';
    var popup = '<form class="kartu form" id="f-popup"><div class="kartu-h" style="margin:0"><div class="chip-ikon lavender">' + I('chat') + '</div><div><h3>Popup pengumuman setelah masuk</h3><div class="sub">Muncul sekali setiap kali pengguna masuk, sampai tanggal berakhir.</div></div></div>' +
      '<label class="baris">' + F.saklar('POPUP_AKTIF', s.POPUP_AKTIF === 'YA') + '<b>Aktifkan popup</b></label>' +
      '<div class="grid g2" style="gap:14px">' + F.input('POPUP_JUDUL', 'Judul', s.POPUP_JUDUL, { ph: 'Pengumuman' }) +
      F.select('POPUP_PERAN', 'Ditampilkan untuk', s.POPUP_PERAN || 'SEMUA', [{ v: 'SEMUA', l: 'Semua pengguna' }, { v: 'OPD', l: 'Akun OPD saja' }, { v: 'PETUGAS', l: 'Petugas (Admin, PIC, Pimpinan)' }]) + '</div>' + chipVar('POPUP_JUDUL') +
      F.area('POPUP_ISI', 'Isi pengumuman', s.POPUP_ISI, { baris: 5, ph: 'mis. Desk data {tahun} dibuka sampai {batas}. Siapkan KAK dan daftar data.' }) + chipVar('POPUP_ISI') +
      '<div class="grid g3" style="gap:14px">' + F.input('POPUP_TOMBOL', 'Teks tombol (opsional)', s.POPUP_TOMBOL, { ph: 'Buka' }) + F.input('POPUP_TAUTAN', 'Tautan tombol (opsional)', s.POPUP_TAUTAN, { ph: '#/kak' }) + F.input('POPUP_SAMPAI', 'Tampil sampai', s.POPUP_SAMPAI, { tipe: 'date', tip: 'Kosongkan bila tidak ada batas.' }) + '</div>' +
      '<label class="cek"><input type="checkbox" name="popupBaru"> <span>Tampilkan lagi ke semua pengguna (termasuk yang sudah melihat)</span></label>' +
      '<div class="baris"><button type="button" class="btn" data-aksi="pratinjau-popup">' + I('eye') + 'Coba tampilkan popup</button><span class="spasi"></span><button type="button" class="btn utama" data-aksi="simpan-popup">' + I('save') + 'Simpan popup</button></div></form>';
    var pratinjau = '<div class="peng-pratinjau"><div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('eye') + '</div><div><h3>Pratinjau</h3><div class="sub">Berubah saat Anda mengetik</div></div></div>' +
      '<div class="isi-pratinjau"><div><div class="redup kecil tebal" style="margin-bottom:6px">Kartu sidebar</div><div class="pratinjau-sb" data-pratinjau-sb></div></div>' +
      '<div><div class="redup kecil tebal" style="margin-bottom:6px">Popup setelah masuk</div><div class="pratinjau-popup" data-pratinjau-pp></div></div></div></div></div>';
    var bacaVar = function () { return UI.bacaForm($('#f-var', ctx.el)); };
    var bacaSb = function () { var v = UI.bacaForm($('#f-sb', ctx.el)); v.SB_AKTIF = v.SB_AKTIF ? 'YA' : 'TIDAK'; return v; };
    var bacaPp = function () { var v = UI.bacaForm($('#f-popup', ctx.el)), baru = !!v.popupBaru; delete v.popupBaru; v.POPUP_AKTIF = v.POPUP_AKTIF ? 'YA' : 'TIDAK'; return { v: v, baru: baru }; };
    var gabung = function () { return Object.assign({}, s, bacaVar(), bacaSb(), bacaPp().v); };
    var segar = function () {
      var g = gabung(), n = Pengumuman.nilai(g), w = $('[data-pratinjau-sb]', ctx.el), pp = $('[data-pratinjau-pp]', ctx.el), sx = $('[data-sisa-tampil]', ctx.el);
      if (sx) sx.innerHTML = n.sisa === null ? '<span class="redup">-</span>' : n.sisa < 0 ? '0 <span class="redup kecil" style="margin-left:6px">(batas sudah lewat ' + Math.abs(n.sisa) + ' hari)</span>' : '<b>' + n.sisa + '</b>&nbsp;hari';
      if (w) w.innerHTML = g.SB_AKTIF === 'TIDAK' ? '<div class="pratinjau-mati">Kartu disembunyikan</div>' : Pengumuman.kartu(g, true);
      if (pp) pp.innerHTML = '<div class="popup-mini' + (g.POPUP_AKTIF === 'YA' ? '' : ' mati') + '"><div class="ikon-besar info">' + I('megaphone') + '</div><b>' + Pengumuman.isi(g.POPUP_JUDUL || 'Pengumuman', g) + '</b><p>' + (g.POPUP_ISI ? Pengumuman.isi(g.POPUP_ISI, g) : '<span class="redup">Isi pengumuman masih kosong.</span>') + '</p>' +
        '<div class="baris" style="justify-content:center">' + (g.POPUP_TAUTAN ? '<span class="btn utama k">' + e(g.POPUP_TOMBOL || 'Buka') + '</span><span class="btn k">Tutup</span>' : '<span class="btn utama k">Mengerti</span>') + '</div>' +
        (g.POPUP_AKTIF === 'YA' ? '' : '<div class="pratinjau-mati" style="margin-top:8px">Popup belum aktif</div>') + '</div>';
    };
    ctx.nanti(segar);
    ['#f-var', '#f-sb', '#f-popup'].forEach(function (f) { ctx.on('input', f, segar); ctx.on('change', f, segar); });
    ctx.on('focusin', '#f-sb [name], #f-popup [name]', function (ev, x) { st.fokus = x.name; });
    ctx.on('click', '[data-sisip]', function (ev, b) {
      var nama = b.closest('[data-var-target]').dataset.varTarget, x = $('[name="' + nama + '"]', ctx.el); if (!x) return;
      var t = b.dataset.sisip, a = x.selectionStart == null ? x.value.length : x.selectionStart, z = x.selectionEnd == null ? a : x.selectionEnd;
      if (t === '**teks**') { var pilih = x.value.slice(a, z) || 'teks'; t = '**' + pilih + '**'; }
      x.value = x.value.slice(0, a) + t + x.value.slice(z); x.focus(); try { x.setSelectionRange(a + t.length, a + t.length); } catch (er) { } segar();
    });
    var simpanSetelan = function (v, form, judul, teks) {
      return simpan('admin.pengaturanSimpan', { nilai: v.nilai || v, popupBaru: v.popupBaru }, { form: form, sukses: judul, teks: teks })
        .then(function () { Object.assign(Sesi.boot.app.setelan, v.nilai || v); Shell.kartuSidebar(); }, function () { });
    };
    ctx.aksi('var-otomatis', function () { $('#f-var [name=SB_TAHUN]', ctx.el).value = ''; $('#f-var [name=SB_BATAS]', ctx.el).value = ''; segar(); });
    ctx.aksi('simpan-var', function () { var v = bacaVar(); simpanSetelan(v, $('#f-var', ctx.el), 'Nilai variabel disimpan', '{tahun} = ' + (v.SB_TAHUN || thData + ' (otomatis)') + ' · {batas} = ' + (v.SB_BATAS ? tglPanjang(v.SB_BATAS) : 'otomatis')); });
    ctx.aksi('simpan-sb', function () { var v = bacaSb(); simpanSetelan(v, $('#f-sb', ctx.el), 'Kartu pengumuman disimpan', v.SB_AKTIF === 'YA' ? 'Tampil untuk semua pengguna.' : 'Kartu disembunyikan.'); });
    ctx.aksi('pratinjau-popup', function () { var g = gabung(); if (!g.POPUP_ISI) return UI.toast('peringatan', 'Isi pengumuman kosong', 'Tulis isi pengumuman terlebih dahulu.'); Pengumuman.popup(true, g); });
    ctx.aksi('simpan-popup', function () {
      var x = bacaPp(); if (x.v.POPUP_AKTIF === 'YA' && !x.v.POPUP_ISI) return UI.toast('peringatan', 'Isi pengumuman kosong', 'Popup aktif memerlukan isi pengumuman.');
      simpanSetelan({ nilai: x.v, popupBaru: x.baru }, $('#f-popup', ctx.el), 'Popup disimpan', x.v.POPUP_AKTIF === 'YA' ? 'Tampil saat pengguna masuk berikutnya.' : 'Popup nonaktif.');
    });
    return '<div class="peng-grid"><div class="peng-form">' + nilaiVar + kartuSb + popup + '</div>' + pratinjau + '</div>';
  },

  /* Cadangan database: salinan spreadsheet di Drive, manual atau otomatis */
  cadangan: function (ctx, h, st) {
    var d = h[0], rows = d.rows || [];
    var kiri = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('shield') + '</div><div><h3>Cadangan Database</h3><div class="sub">Salinan utuh spreadsheet di folder Drive "Cadangan Database". Data asli tidak diubah.</div></div>' +
      '<button class="kanan btn utama" data-aksi="cadangkan">' + I('save') + 'Cadangkan sekarang</button></div>' +
      '<div class="usul-peringatan" style="background:#F4F8E3;color:#3F4A00;margin-bottom:14px">' + I('info') + '<span>Buat cadangan <b>sebelum memasang pembaruan</b> SIPANDU. Bila terjadi masalah, buka salinan lalu salin isi tab yang diperlukan kembali ke spreadsheet utama.</span></div>' +
      (rows.length ? '<div style="overflow-x:auto"><table class="tabel kartu-hp"><thead><tr><th>Nama salinan</th><th>Dibuat</th><th>Jenis</th><th></th></tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><td><b>' + e(r.nama) + '</b></td><td data-l="Dibuat" class="redup">' + e(r.dibuat) + '</td><td data-l="Jenis">' + (r.otomatis ? '<span class="pill k">Otomatis</span>' : '<span class="pill k p-lavender">Manual</span>') + '</td><td class="aksi-sel" style="text-align:right"><a class="btn k" href="' + e(r.url) + '" target="_blank" rel="noopener">' + I('external', 'kecil') + 'Buka</a></td></tr>';
      }).join('') + '</tbody></table></div>' : UI.kosong('data', 'Belum ada cadangan', DEMO ? 'Mode demo tidak membuat salinan Drive.' : 'Klik "Cadangkan sekarang" untuk membuat salinan pertama.')) +
      (d.folder ? '<p class="kecil" style="margin:12px 0 0"><a href="' + e(d.folder) + '" target="_blank" rel="noopener">' + I('folder', 'kecil') + ' Buka folder cadangan di Drive</a></p>' : '') + '</div>';
    var kanan = '<div class="kolom kolom-kanan"><form class="kartu form" id="f-cad"><div class="kartu-h" style="margin:0"><div class="chip-ikon lavender">' + I('clock') + '</div><h3>Cadangan otomatis</h3></div>' +
      F.select('CADANGAN_OTOMATIS', 'Jadwal', d.mode || 'MINGGUAN', [{ v: 'MINGGUAN', l: 'Mingguan (disarankan)' }, { v: 'HARIAN', l: 'Harian' }, { v: 'TIDAK', l: 'Tidak otomatis' }], { bantu: 'Berjalan dini hari (01.00–05.00 WIB). Disimpan 8 salinan otomatis terakhir; salinan manual tidak dihapus.' }) +
      '<button type="button" class="btn utama blok" data-aksi="simpan-cad">' + I('save') + 'Simpan jadwal</button>' +
      (d.terakhir ? '<p class="redup kecil" style="margin:0">Cadangan terakhir: ' + e(waktuLalu(new Date(d.terakhir).toISOString())) + '</p>' : '') + '</form></div>';
    ctx.aksi('cadangkan', function () {
      var ov = UI.memuat('Menyalin spreadsheet ke Drive…');
      T('admin.cadangkan', {}).then(function (r) { ov.selesai(); UI.alert({ jenis: 'sukses', judul: 'Cadangan dibuat', teks: r.nama }); Router.muatUlang(); }, function (er) { ov.selesai(); UI.galat(er); });
    });
    ctx.aksi('simpan-cad', function () { var v = UI.bacaForm($('#f-cad', ctx.el)); simpan('admin.pengaturanSimpan', { nilai: v }, { form: $('#f-cad', ctx.el), sukses: 'Jadwal cadangan disimpan' }); });
    return '<div class="dash">' + kiri + kanan + '</div>';
  },

  log: function (ctx, h, st) {
    var q = String(st.cari || '').toLowerCase();
    var rows = h[0].rows.filter(function (l) { return !q || (l.user_nama + ' ' + l.aksi + ' ' + l.ringkasan + ' ' + l.kode_opd).toLowerCase().indexOf(q) >= 0; });
    var hl = Hal.potong(rows, st, 'halLog'); Hal.pasang(ctx, st);
    return '<div class="tabel-wrap"><div class="kartu-h" style="padding:20px 20px 0"><div><h3>Log Perubahan</h3><div class="sub">300 catatan terakhir · rahasia tidak pernah dicatat</div></div></div><table class="tabel kartu-hp"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>OPD</th><th>Ringkasan</th></tr></thead><tbody>' +
      (rows.length ? hl.rows.map(function (l) { return '<tr><td class="redup kecil" data-l="Waktu" style="white-space:nowrap">' + e(l.waktu) + '</td><td data-l="Oleh"><b>' + e(l.user_nama || '-') + '</b></td><td data-l="Aksi"><code class="kecil">' + e(l.aksi) + '</code></td><td data-l="OPD" class="kecil">' + e(l.kode_opd || '-') + '</td><td class="kecil">' + e(l.ringkasan) + '</td></tr>'; }).join('')
        : '<tr><td colspan="5">' + UI.kosong('data', 'Belum ada log') + '</td></tr>') + '</tbody></table><div style="padding:0 16px">' + Hal.kaki(hl, 'catatan') + '</div></div>';
  }
};
