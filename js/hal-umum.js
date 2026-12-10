/* hal-umum.js — Layar masuk (password / OTP WhatsApp), Dashboard, Notifikasi, dan verifikasi BA publik. */
'use strict';

/* =============== LOGIN */
var Login = {
  tab: 'sandi', otpTimer: null,
  tampil: function (pesan) {
    Shell.terpasang = false; document.body.classList.remove('masuk');
    var app = document.getElementById('app'), uname = bacaLokal('sipandu_uname') || '';
    app.className = '';
    app.innerHTML = '<div class="layar-login"><div class="login-tengah"><div class="kartu-login">' +
      '<div class="logo-l">' + I('landmark') + '</div><h1>SIPANDU</h1><p class="tagline">Pemkab Kediri • Sistem Pendampingan<br>dan Pemutakhiran Data Sektoral</p>' +
      (pesan ? '<div class="pill p-kuning" style="height:auto;padding:8px 12px;white-space:normal;margin-bottom:14px;width:100%">' + I('info') + e(pesan) + '</div>' : '') +
      '<div class="segmen gelap" style="width:100%;margin-bottom:18px"><button type="button" data-tab="sandi" style="flex:1">Password</button><button type="button" data-tab="otp" style="flex:1">OTP WhatsApp</button></div>' +
      '<form class="form" id="f-login" autocomplete="on">' +
      '<div class="field"><label for="l-user">Username</label><div class="input-ikon">' + I('user') + '<input class="input" id="l-user" name="username" autocomplete="username" placeholder="Masukkan username OPD / PIC" value="' + e(uname) + '" autocapitalize="off" spellcheck="false" required></div></div>' +
      '<div data-panel="sandi" class="form"><div class="field"><label for="l-pass" style="display:flex">Password<span class="spasi"></span><a href="#" data-lupa style="color:#526600;font-weight:500;text-decoration:none">Lupa password?</a></label><div class="input-ikon">' + I('lock') + '<input class="input" id="l-pass" name="password" type="password" autocomplete="current-password" placeholder="Masukkan password"><button type="button" class="mata" data-mata aria-label="Tampilkan password">' + I('eye') + '</button></div></div>' +
      '<button class="btn utama l blok" type="submit" data-kirim>Masuk ' + I('arrowR') + '</button></div>' +
      '<div data-panel="otp" class="form" hidden><div data-kontak-wadah></div><div data-otp-1><p class="redup kecil" style="margin:0">Kode 6 digit akan dikirim ke nomor WhatsApp yang terdaftar pada akun Anda.</p><button class="btn utama l blok" type="button" data-minta style="margin-top:12px">' + I('chat') + 'Kirim Kode ke WhatsApp</button></div>' +
      '<div data-otp-2 hidden class="form"><div class="redup kecil" data-info-otp></div><div class="kotak-otp">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<input inputmode="numeric" maxlength="1" aria-label="Digit ' + (i + 1) + '" data-d="' + i + '" autocomplete="' + (i ? 'off' : 'one-time-code') + '">'; }).join('') + '</div>' +
      '<div class="baris kecil"><span class="redup" data-hitung></span><span class="spasi"></span><button type="button" class="btn hantu k" data-ulang disabled>Kirim ulang</button></div>' +
      '<button class="btn utama l blok" type="button" data-verif>Verifikasi & Masuk ' + I('arrowR') + '</button></div></div></form>' +
      (DEMO ? '<div class="akun-demo"><div class="kecil tebal">Mode demo — pilih akun untuk mencoba:</div>' + Demo.akun.map(function (a) { return '<button type="button" data-demo="' + a.username + '">' + I(a.ikon) + '<span><b>' + e(a.label) + '</b> · ' + e(a.username) + ' / ' + e(a.password) + '</span></button>'; }).join('') + '</div>' : '') +
      '<button class="btn hantu k blok" id="btn-pasang" hidden style="margin-top:10px">' + I('install') + 'Pasang aplikasi</button></div></div><footer class="kaki-login">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU v' + VERSI + '</footer></div>' +
      (DEMO ? '<div class="pita-demo di-login">' + I('info', 'kecil') + 'Mode demo · data di peramban ini <button onclick="Demo.reset()">Reset</button></div>' : '');
    var f = $('#f-login');
    var setTab = function (t) {
      Login.tab = t;
      $$('[data-tab]').forEach(function (b) { b.classList.toggle('aktif', b.dataset.tab === t); });
      $$('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== t; });
    };
    var kontakDipasang = false, pasangKontak = function () { if (kontakDipasang) return; kontakDipasang = true; KontakWA.ambil().then(function (k) { KontakWA.pasang($('[data-kontak-wadah]'), k); }, function () { }); };
    var setTab0 = setTab; setTab = function (t) { setTab0(t); if (t === 'otp') pasangKontak(); };
    setTab(Login.tab);
    $$('[data-tab]').forEach(function (b) { b.onclick = function () { setTab(b.dataset.tab); }; });
    $('[data-mata]').onclick = function () { var p = $('#l-pass'); p.type = p.type === 'password' ? 'text' : 'password'; this.innerHTML = I(p.type === 'password' ? 'eye' : 'eyeOff'); };
    $('[data-lupa]').onclick = function (ev) { ev.preventDefault(); setTab('otp'); UI.toast('info', 'Masuk tanpa password', 'Gunakan kode OTP WhatsApp, lalu buat sandi baru di menu Profil.'); };
    f.onsubmit = function (ev) {
      ev.preventDefault();
      if (Login.tab === 'otp') return;
      var d = UI.bacaForm(f);
      if (!d.username || !d.password) return UI.toast('peringatan', 'Lengkapi isian', 'Isi username dan password.');
      Login.masuk('auth.login', { username: d.username, password: d.password }, $('[data-kirim]'));
    };
    $('[data-minta]').onclick = function () { Login.mintaOtp(this); };
    $('[data-ulang]').onclick = function () { Login.mintaOtp(this); };
    $('[data-verif]').onclick = function () { Login.verifOtp(this); };
    var kotak = $$('.kotak-otp input');
    kotak.forEach(function (x, i) {
      x.addEventListener('input', function () {
        var v = x.value.replace(/\D/g, '');
        if (v.length > 1) { v.split('').slice(0, 6 - i).forEach(function (c, j) { kotak[i + j].value = c; }); kotak[Math.min(5, i + v.length - 1)].focus(); }
        else { x.value = v; if (v && i < 5) kotak[i + 1].focus(); }
        if (kotak.every(function (k) { return k.value; })) Login.verifOtp($('[data-verif]'));
      });
      x.addEventListener('keydown', function (ev) { if (ev.key === 'Backspace' && !x.value && i) kotak[i - 1].focus(); });
    });
    if (DEMO) $$('[data-demo]').forEach(function (b) { b.onclick = function () { var a = Demo.akun.filter(function (x) { return x.username === b.dataset.demo; })[0]; setTab('sandi'); $('#l-user').value = a.username; $('#l-pass').value = a.password; Login.masuk('auth.login', { username: a.username, password: a.password }, $('[data-kirim]')); }; });
    if (Shell.pasangPrompt) $('#btn-pasang').hidden = false;
    $('#btn-pasang').onclick = Shell.pasangPwa;
    setTimeout(function () { (uname ? $('#l-pass') : $('#l-user')).focus(); }, 60);
  },
  sibuk: function (btn, ya, teks) {
    if (!btn) return;
    if (ya) { btn.dataset.asal = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="putar" style="width:18px;height:18px;border-width:2px"></span>' + e(teks || 'Memproses…'); }
    else { btn.disabled = false; if (btn.dataset.asal) btn.innerHTML = btn.dataset.asal; }
  },
  /* turbo2: login + boot + data halaman awal dalam SATU panggilan (_sesudah) */
  masuk: function (aksi, payload, btn) {
    Data.hapusSemua();
    var uname = String(payload.username).toLowerCase().trim();
    var simpanan = bacaLokal('sipandu_opd_' + uname);
    Sesi.me = { peran: '?', username: uname }; Sesi.opd = simpanan || 'SEMUA';
    var r = Router.parse(), def = Halaman[r.id] && !Halaman[r.id].publik ? Halaman[r.id] : Halaman.dashboard;
    var muat = def.muat ? def.muat(r.q, r) : [];
    Login.sibuk(btn, true, 'Masuk…');
    return T(aksi, payload, { lengkap: true, sesudah: [['auth.boot', {}]].concat(muat).concat([['notif.ringkas', {}]]).slice(0, 6) }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      var lanjut = function (b) {
        Sesi.terapkanBoot(b); Shell.terpasang = false;
        if (location.hash === '' || location.hash === '#' || location.hash === '#/') location.replace('#/dashboard');
        Router.tampilkan(); pascaMasuk();
        UI.toast('sukses', 'Selamat datang, ' + b.me.nama.split(/[ ,]/)[0] + '!', b.me.peranLabel + (b.me.nama_opd ? ' · ' + b.me.nama_opd : ''));
      };
      if (boot && boot.ok) lanjut(boot.data); else API.panggil('auth.boot', {}).then(lanjut);
    }, function (er) { Sesi.me = null; Login.sibuk(btn, false); UI.galat(er); if (er.code === 'AUTH_FAILED') { var p = $('#l-pass'); if (p) { p.value = ''; p.focus(); } } });
  },
  mintaOtp: function (btn) {
    var u = $('#l-user').value.trim();
    if (!u) { UI.toast('peringatan', 'Isi username dulu'); return $('#l-user').focus(); }
    Login.sibuk(btn, true, 'Mengirim…');
    T('auth.otpMinta', { username: u }).then(function (d) {
      Login.sibuk(btn, false);
      $('[data-otp-1]').hidden = true; $('[data-otp-2]').hidden = false;
      $('[data-info-otp]').innerHTML = 'Kode dikirim ke WhatsApp <b>' + e(d.hp) + '</b>' + Tip('Kode berlaku 5 menit dan hanya sekali pakai. Meminta kode baru membuat kode lama tidak berlaku.', 'Tentang kode OTP') +
        '<div class="status-kirim" data-status-kirim><span class="titik"></span><span>Mengirim ke WhatsApp…</span></div>';
      $$('.kotak-otp input').forEach(function (k) { k.value = ''; }); $('.kotak-otp input').focus();
      if (!d.demoKode) Login.lacakOtp(d.ref, d.hp);
      if (d.demoKode) UI.alert({ jenis: 'info', judul: 'Kode OTP (mode demo)', teks: 'Di mode demo kode tidak dikirim ke WhatsApp. Kode Anda: ' + d.demoKode });
      var sisa = 30, ul = $('[data-ulang]'); ul.disabled = true; clearInterval(Login.otpTimer);
      Login.otpTimer = setInterval(function () {
        sisa--; var h = $('[data-hitung]'); if (!h) return clearInterval(Login.otpTimer);
        h.textContent = sisa > 0 ? 'Kirim ulang dalam ' + sisa + ' detik' : ''; if (sisa <= 0) { ul.disabled = false; clearInterval(Login.otpTimer); }
      }, 1000);
    }, function (er) { Login.sibuk(btn, false); UI.galat(er); });
  },
  /* status kirim nyata dari antrean: Terkirim / Gagal + alasan dari gateway */
  lacakOtp: function (ref, hp) {
    var no = ++Login.lacakKe, el = function () { return $('[data-status-kirim]'); };
    var tulis = function (kelas, teks, tip) { var x = el(); if (!x || no !== Login.lacakKe) return; x.className = 'status-kirim ' + kelas; x.innerHTML = '<span class="titik"></span><span>' + teks + '</span>' + (tip ? Tip(tip, 'Penjelasan status') : ''); };
    if (!ref) return tulis('gagal', 'Kode tidak dapat dikirim', 'Nomor WhatsApp akun ini tidak valid. Hubungi admin SIPANDU.');
    var coba = 0, jalan = function () {
      if (no !== Login.lacakKe || !el()) return;
      API.panggil('auth.otpStatus', { ref: ref }, { diam: true }).then(function (r) {
        if (r.status === 'Terkirim') return tulis('ok', 'Terkirim ke WhatsApp ' + e(hp), 'Gateway sudah meneruskan pesan. Bila belum masuk dalam 1 menit: pastikan perangkat WhatsApp Gateway berstatus **connect**, dan nomor tujuan bukan nomor perangkat gateway itu sendiri.');
        if (r.status === 'Gagal' || r.status === 'Batal') return tulis('gagal', 'Gagal dikirim: ' + e(r.respon || r.status), 'Tunjukkan pesan ini ke admin. Admin dapat memeriksa di Pengaturan → Integrasi WhatsApp → Antrean & Riwayat.');
        if (r.respon && r.percobaan) tulis('ulang', 'Mencoba ulang: ' + e(r.respon), 'Pengiriman pertama ditolak gateway. Sistem mencoba lagi otomatis hingga 3 kali.');
        if (++coba < 8) setTimeout(jalan, coba < 3 ? 1500 : 3000); else tulis('ulang', 'Masih dalam antrean pengiriman', 'Pesan menunggu giliran kirim. Tunggu sebentar atau tekan Kirim ulang setelah hitung mundur selesai.');
      }, function () { if (++coba < 8) setTimeout(jalan, 3000); });
    };
    API.panggil('notif.kuras', {}, { diam: true }).then(jalan, jalan);
  },
  lacakKe: 0,
  verifOtp: function (btn) {
    if (btn.disabled) return;
    var pin = $$('.kotak-otp input').map(function (k) { return k.value; }).join('');
    if (pin.length !== 6) return UI.toast('peringatan', 'Kode belum lengkap', 'Masukkan 6 digit kode.');
    Login.masuk('auth.otpVerifikasi', { username: $('#l-user').value.trim(), pin: pin }, btn).then(null, function () { });
    setTimeout(function () { if (!Sesi.token) $$('.kotak-otp input').forEach(function (k) { k.value = ''; }); }, 1500);
  }
};

/* =============== DASHBOARD */
function namaDepan(n) { return String(n || '').replace(/^(dr|drs|ir|hj|h)\.?\s+/i, '').split(/[ ,]/)[0]; }
function kartuStat(ikon, warna, nilai, label, pill, cls) {
  return '<div class="kartu stat ' + (cls || '') + '"><div class="atas"><div class="chip-ikon ' + warna + '">' + I(ikon) + '</div>' + (pill || '') + '</div><div><div class="nilai">' + nilai + '</div><div class="label">' + label + '</div></div></div>';
}
function kalenderMini(tahun, bulan, tanda) {
  var awal = new Date(tahun, bulan, 1), mulai = awal.getDay(), hari = new Date(tahun, bulan + 1, 0).getDate(), ini = isoHari(), sel = [];
  ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].forEach(function (h) { sel.push('<div class="hr">' + h + '</div>'); });
  var sebelum = new Date(tahun, bulan, 0).getDate();
  for (var i = mulai - 1; i >= 0; i--) sel.push('<div class="tg luar">' + (sebelum - i) + '</div>');
  for (var d = 1; d <= hari; d++) {
    var iso = tahun + '-' + ('0' + (bulan + 1)).slice(-2) + '-' + ('0' + d).slice(-2), n = tanda[iso] || 0;
    sel.push('<div class="tg' + (n ? ' ada' : '') + (iso === ini ? ' ini' : '') + '"' + (n ? ' title="' + n + ' rilis data" data-tgl="' + iso + '"' : '') + '>' + d + (n > 1 ? '<span class="n">' + n + '</span>' : '') + '</div>');
  }
  var sisa = (7 - (sel.length - 7) % 7) % 7; for (var j = 1; j <= sisa; j++) sel.push('<div class="tg luar">' + j + '</div>');
  return '<div class="kal">' + sel.join('') + '</div>';
}
var WARNA_AKSI = function (a) { return /usulan\.verifikasi|ba\.finalkan|data\.tetap/.test(a) ? '#16A34A' : /usulan|kak/.test(a) ? '#A16207' : /hapus|reset|batal/.test(a) ? '#991B1B' : /notif|blast|admin/.test(a) ? '#C9C3DD' : '#1E1B2E'; };

Router.daftar('dashboard', {
  judul: function () { return 'Dashboard'; },
  sub: function () { var me = Sesi.me, o = Sesi.opdObj(); return '<span class="peran-chip">' + e(me.peranLabel + (me.nama_opd ? ' - ' + me.nama_opd : Sesi.opd !== 'SEMUA' && o ? ' · ' + o.singkatan : ' · Semua OPD')) + '</span>'; },
  cari: 'Cari data, OPD, atau kegiatan…', kerangka: 'dash',
  muat: function () { return [['dash.data', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], t = d.total, semua = d.opd === 'SEMUA';
    var kak = t.kak, lampuTotal = kak.HIJAU + kak.KUNING + kak.MERAH;
    var st = ctx.st; st.bulan = st.bulan || null;
    var sm = d.semua || { data: t.data.total, opd: 0 };
    var stat = '<div class="grid dash-statistik">' +
      kartuStat('layers', 'sky', angka(semua ? sm.data : t.data.total), 'Jumlah Daftar Data ' + (semua ? '<span class="redup">di ' + angka(sm.opd) + ' OPD</span>' : '<span class="redup">' + e(d.nama_opd || 'OPD ini') + '</span>'), semua ? '<span class="tren datar">' + I('building', 'kecil') + 'seluruh OPD</span>' : '<span class="tren datar">' + I('building', 'kecil') + 'dari ' + angka(sm.data) + ' data semua OPD</span>', 'klik" data-ke="#/data') +
      kartuStat('database', 'lavender', angka(t.data.terkonfirmasi), 'Data Dikonfirmasi <span class="redup">dari ' + angka(t.data.total) + '</span>', '<span class="tren ' + (t.data.persen >= 80 ? 'naik' : t.data.persen >= 40 ? 'datar' : 'turun') + '">' + I(t.data.persen >= 40 ? 'trendUp' : 'trendDown', 'kecil') + t.data.persen + '%</span>', 'klik" data-ke="#/data') +
      kartuStat('clipCheck', 'peach', angka(kak.HIJAU), 'Dokumen KAK Lengkap <span class="redup">dari ' + angka(kak.total) + '</span>', kak.total ? '<span class="tren ' + (kak.persen >= 60 ? 'naik' : 'datar') + '">' + I('trendUp', 'kecil') + kak.persen + '%</span>' : '', 'klik" data-ke="#/kak') +
      kartuStat('clipClock', 'mint', angka(t.usulan.MENUNGGU), 'Usulan Menunggu Verifikasi', t.usulan.MENUNGGU ? '<span class="tren datar">' + I('clock', 'kecil') + 'perlu tindak lanjut</span>' : '<span class="tren naik">' + I('check', 'kecil') + 'tuntas</span>', 'klik" data-ke="#/usulan') + '</div>';
    var donat = '<div class="kartu"><div class="kartu-h"><h3>Ringkasan Kemajuan KAK</h3><span class="kanan redup kecil">Total ' + lampuTotal + ' sub kegiatan</span></div>' +
      (lampuTotal ? '<div class="donat-wrap">' + Grafik.donat([{ nilai: kak.HIJAU, warna: '#16A34A', label: 'Lengkap' }, { nilai: kak.KUNING, warna: '#B45309', label: 'Sebagian' }, { nilai: kak.MERAH, warna: '#991B1B', label: 'Baru dimulai' }], { tengah: persen(kak.HIJAU, lampuTotal) + '%', sub: 'Dokumen lengkap', ukuran: 190 }) +
        '<div class="donat-baris">' + [['Lengkap (100%)', '#16A34A', kak.HIJAU], ['Sebagian (50–99%)', '#B45309', kak.KUNING], ['Baru dimulai (<50%)', '#991B1B', kak.MERAH]].map(function (x) { return '<div><i style="background:' + x[1] + '"></i>' + x[0] + '<b>' + x[2] + ' (' + persen(x[2], lampuTotal) + '%)</b></div>'; }).join('') + '</div></div>'
        : UI.kosong('kak', 'Belum ada KAK yang diuji', '', '<a class="btn utama k" href="#/kak">' + I('plus') + 'Buka Desk KAK</a>')) + '</div>';
    var dt0 = t.data, paiData = '<div class="kartu"><div class="kartu-h"><div><h3>Persentase Pemutakhiran Data' + Tip('Komposisi status seluruh daftar data ' + (semua ? 'semua OPD' : e(d.nama_opd)) + '. Arahkan kursor ke irisan untuk melihat jumlahnya.') + '</h3></div><span class="kanan pill ' + (dt0.persen >= 100 ? 'p-hijau' : 'p-lavender') + '">' + dt0.persen + '% dikonfirmasi</span></div>' +
      (dt0.total ? Grafik.pai([{ label: 'Tetap', nilai: dt0.TETAP, warna: WARNA.TETAP }, { label: 'Baru', nilai: dt0.BARU, warna: WARNA.BARU }, { label: 'Diubah', nilai: dt0.DIUBAH, warna: WARNA.DIUBAH }, { label: 'Dihapus', nilai: dt0.DIHAPUS, warna: WARNA.DIHAPUS }, { label: 'Belum', nilai: dt0.BELUM, warna: '#D9D7DE' }], { label: 'Persentase pemutakhiran data' })
        : UI.kosong('data', 'Daftar data belum ada', '', '')) + '</div>';
    /* progres pemutakhiran daftar data (5 komponen, sama dengan progress bar di Pemutakhiran Data) */
    var km = d.kemajuan || { persen: 0, sel: 0, tot: 0, komp: [] }, kp = km.persen;
    var progresData = '<div class="kartu muat-data" style="--p:' + kp + '"><div class="kartu-h"><div class="chip-ikon sky">' + I('database') + '</div><div style="flex:1;min-width:0"><h3>Progres Pemutakhiran Daftar Data' + Tip(semua ? 'Semua OPD: jumlah data yang sudah benar-benar lengkap dibagi seluruh daftar data. Data lengkap bila status dikonfirmasi, jadwal rilis, klasifikasi, dan verifikasi usulan (bila ada) sudah terpenuhi.' : 'Kemajuan OPD ini dihitung dari parameter yang berlaku: status dikonfirmasi, jadwal rilis, klasifikasi, dan verifikasi usulan. Sama dengan progress bar di halaman Pemutakhiran Data. Prioritas yang kosong tidak dihitung sebagai kekurangan.') + '</h3><div class="sub">' + angka(km.lengkap || 0) + ' / ' + angka(km.total || 0) + ' data lengkap · ' + e(semua ? 'semua OPD' : d.nama_opd) + '</div></div>' +
      '<a class="kanan btn k" href="#/data">Buka' + I('arrowR', 'kecil') + '</a></div>' +
      '<div class="muat-baris"><b class="muat-angka" data-hitung="' + kp + '">' + kp + '<small>%</small></b><div class="muat-bar' + (kp >= 100 ? ' penuh' : '') + '"><i></i><span class="muat-tanda">' + (kp >= 100 ? I('check', 'kecil') + 'Lengkap' : 'Berjalan…') + '</span></div></div>' +
      '<div class="muat-komp">' + km.komp.map(function (c, i) { var p = c.n ? Math.floor(c.ok / c.n * 100) : 0; return '<div style="--d:' + (i * 90) + 'ms" data-tip="' + e(c.label + ': ' + c.ok + ' dari ' + c.n + (c.kurang ? ' · ' + c.kurang + ' ' + c.pendek : '')) + '"><span>' + e(c.label) + '</span><i><b style="--p:' + p + '%"></b></i><em>' + p + '%</em></div>'; }).join('') + '</div></div>';
    ctx.nanti(function (el) { var a = $('[data-hitung]', el); if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) return; var t0 = performance.now(), tuju = +a.dataset.hitung; (function langkah(t) { var r = Math.min(1, (t - t0) / 900), v = Math.round(tuju * (1 - Math.pow(1 - r, 3))); a.innerHTML = v + '<small>%</small>'; if (r < 1) requestAnimationFrame(langkah); })(t0); });
    var paiOpd = '', KAT_OPD = [['SELESAI', 'Selesai 100%', '#16A34A'], ['JALAN', 'Berjalan', '#E9B949'], ['BELUM', 'Belum mulai', '#C9C5D6']];
    var opdPop = function (kat) {
      var x = KAT_OPD.filter(function (k) { return k[0] === kat; })[0] || ['SEMUA', 'Semua OPD', '#2A78D6'];
      KemajuanPop.buka({ judul: 'Pemutakhiran data · ' + x[1], warna: x[2], ikon: 'database', sub: 'Klik OPD untuk membuka halaman Pemutakhiran Data-nya',
        rows: d.perOpd.filter(function (o) { return kat === 'SEMUA' || KartuOpd.kat(o.progres) === kat; }).map(function (o) { return { kode: o.kode, singkatan: o.singkatan, nama: o.nama, persen: o.progres, ket: (o.pic.length ? 'PIC ' + o.pic.map(function (u) { return u.nama.split(/[\s,]+/)[0]; }).join(', ') + ' · ' : '') + (o.total ? o.total + ' data' + (o.kurang.length ? ' · ' + o.kurang[0].kurang + ' ' + o.kurang[0].pendek : '') : 'belum ada data') }; }),
        klik: function (kode) { Shell.gantiOpd(kode); Router.ke('#/data'); } });
    };
    if (semua && d.perOpd) {
      var sb = { SELESAI: 0, JALAN: 0, BELUM: 0 }; d.perOpd.forEach(function (o) { sb[KartuOpd.kat(o.progres)]++; });
      paiOpd = '<div class="kartu"><div class="kartu-h"><div><h3>Progres Pemutakhiran per OPD' + Tip('**Selesai**: kelima komponen pemutakhiran data OPD sudah lengkap (100%). **Berjalan**: sebagian. **Belum mulai**: 0%. Klik irisan atau keterangan untuk melihat OPD-nya.') + '</h3></div><button class="kanan pill klik" data-aksi="opd-semua">' + d.perOpd.length + ' OPD ' + I('chevR', 'kecil') + '</button></div>' +
        Grafik.pai(KAT_OPD.map(function (k) { return { kunci: k[0], label: k[1], nilai: sb[k[0]], warna: k[2] }; }), { label: 'Sebaran progres OPD', klik: true }) + '</div>';
      ctx.on('click', '[data-pai]', function (ev, b) { opdPop(b.dataset.pai); });
      ctx.on('keydown', '[data-pai]', function (ev, b) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); opdPop(b.dataset.pai); } });
      ctx.aksi('opd-semua', function () { opdPop('SEMUA'); });
    }
    var tr = d.tren, lab = tr.map(function (x) { var dd = keTgl(x.tgl); return dd.getDate() + ' ' + BLN[dd.getMonth()]; });
    var garis = '<div class="kartu"><div class="kartu-h"><div><h3>Progres Konfirmasi Data' + Tip('Jumlah kumulatif data yang dikonfirmasi selama 14 hari terakhir · ' + d.nama_opd) + '</h3></div><span class="kanan pill">' + t.data.persen + '% terkonfirmasi</span></div>' +
      Grafik.garis([{ nama: 'Tetap', warna: WARNA.TETAP, nilai: tr.map(function (x) { return x.TETAP; }) }, { nama: 'Baru', warna: WARNA.BARU, nilai: tr.map(function (x) { return x.BARU; }) },
        { nama: 'Diubah', warna: WARNA.DIUBAH, nilai: tr.map(function (x) { return x.DIUBAH; }) }, { nama: 'Dihapus', warna: WARNA.DIHAPUS, nilai: tr.map(function (x) { return x.DIHAPUS; }) }], lab, { label: 'Progres konfirmasi data' }) +
      '<div style="border-top:1px solid var(--garis);padding-top:12px;margin-top:6px">' + Grafik.legenda([['Tetap', WARNA.TETAP], ['Baru', WARNA.BARU], ['Diubah', WARNA.DIUBAH], ['Dihapus', WARNA.DIHAPUS]]) + '</div></div>';
    var bawah;
    if (semua && d.perOpd) {
      var urut = d.perOpd.slice().sort(function (a, b) { return a.progres - b.progres || b.total - a.total; });
      bawah = '<div class="kartu"><div class="kartu-h"><div><h3>Progres per OPD' + Tip('Kemajuan pemutakhiran data (5 komponen). Diurutkan dari OPD yang paling perlu didampingi. Klik baris untuk membuka OPD tersebut.') + '</h3></div><div class="kanan">' + Label.ba('FINAL') + ' ' + t.ba.FINAL + ' / ' + t.opd + ' BA final <button class="btn k" data-aksi="opd-semua">Semua OPD ' + I('arrowR', 'kecil') + '</button><a class="btn k" href="#/laporan">Laporan ' + I('arrowR', 'kecil') + '</a></div></div>' +
        '<div style="display:grid;gap:4px">' + urut.slice(0, 8).map(function (o) {
          return '<div class="baris" style="padding:8px 4px;border-bottom:1px solid var(--garis-2);cursor:pointer" data-opd-klik="' + o.kode + '"><b style="width:150px;flex:none">' + e(o.singkatan) + '</b><div class="bilah tebal" style="flex:1"><i style="width:' + o.progres + '%;background:' + KartuOpd.warna(o.progres) + '"></i></div><span class="tnum tebal" style="width:44px;text-align:right">' + o.progres + '%</span><span class="redup kecil" style="width:70px;text-align:right">' + o.total + ' data</span>' + Label.ba(o.ba) + '</div>';
        }).join('') + '</div></div>';
    } else {
      var dd = t.data, langkah = [
        [dd.BELUM === 0 && dd.total > 0, 'Konfirmasi seluruh daftar data', dd.terkonfirmasi + ' dari ' + dd.total + ' data', '#/data'],
        [dd.tanpaRilis === 0 && dd.aktif > 0, 'Jadwal rilis untuk setiap data aktif', dd.tanpaRilis ? dd.tanpaRilis + ' data belum berjadwal' : 'lengkap', '#/kalender'],
        [t.usulan.MENUNGGU === 0, 'Verifikasi usulan perubahan', t.usulan.MENUNGGU ? t.usulan.MENUNGGU + ' menunggu' : 'tuntas', '#/usulan'],
        [kak.total > 0, 'Uji kesiapan KAK sub kegiatan', kak.total + ' sub kegiatan diuji', '#/kak'],
        [t.romantik.YA + t.romantik.TIDAK > 0, 'Isi pertanyaan awal Romantik (ada Kegiatan Statistik Sektoral?)', t.romantik.YA ? 'Ada Kegiatan Statistik Sektoral' : t.romantik.TIDAK ? 'Tidak ada Kegiatan Statistik Sektoral' : 'belum diisi', '#/romantik'],
        [t.ba.FINAL > 0, 'Berita Acara Desk final', t.ba.FINAL ? 'sudah final' : t.ba.DRAF ? 'masih draf' : 'belum dibuat', '#/ba']];
      var selesai = langkah.filter(function (x) { return x[0]; }).length;
      bawah = '<div class="kartu"><div class="kartu-h"><div><h3>Langkah Desk OPD' + Tip('Enam langkah sampai Berita Acara Desk final. PDF Berita Acara dikirim ke WhatsApp pengelola data.') + '</h3></div><span class="kanan pill ' + (selesai === 6 ? 'p-hijau' : 'p-lavender') + '">' + selesai + ' / 6 selesai</span></div>' +
        '<div class="bilah lime tebal" style="margin-bottom:12px"><i style="width:' + persen(selesai, 6) + '%"></i></div><div style="display:grid;gap:2px">' + langkah.map(function (x, i) {
          return '<a href="' + x[3] + '" class="baris" style="text-decoration:none;padding:10px 6px;border-radius:10px"><span class="chip-ikon k ' + (x[0] ? 'mint' : 'abu') + '">' + (x[0] ? I('check') : '<b>' + (i + 1) + '</b>') + '</span><span style="flex:1"><b>' + x[1] + '</b><br><span class="redup kecil">' + x[2] + '</span></span>' + I('chevR', 'kecil') + '</a>';
        }).join('') + '</div></div>';
    }
    var tanda = {}; d.rilis.forEach(function (r) { tanda[r.rilis] = (tanda[r.rilis] || 0) + 1; });
    var bulanAda = Object.keys(tanda).map(function (x) { return x.slice(0, 7); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
    var bulan = st.bulan && bulanAda.indexOf(st.bulan) >= 0 ? st.bulan : (bulanAda[0] || isoHari().slice(0, 7)), bi = bulanAda.indexOf(bulan);
    var yy = +bulan.slice(0, 4), mm = +bulan.slice(5, 7) - 1;
    var kal = '<div class="kartu"><div class="kartu-h"><h3>Jadwal Rilis Terdekat</h3><div class="kanan"><button class="btn hantu ikon k" data-bln="-1"' + (bi <= 0 ? ' disabled' : '') + ' aria-label="Bulan sebelumnya">' + I('chevL') + '</button><button class="btn hantu ikon k" data-bln="1"' + (bi < 0 || bi >= bulanAda.length - 1 ? ' disabled' : '') + ' aria-label="Bulan berikutnya">' + I('chevR') + '</button></div></div>' +
      '<div style="text-align:center;font-weight:600;margin:-4px 0 8px">' + BULAN[mm] + ' ' + yy + '</div>' + kalenderMini(yy, mm, tanda) +
      '<div style="border-top:1px solid var(--garis);margin-top:12px;padding-top:10px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px">' + (d.rilis.length ? d.rilis.slice(0, 4).map(function (r) {
        var dt = keTgl(r.rilis);
        return '<div class="baris" style="flex-wrap:nowrap"><div class="chip-ikon k peach" style="flex-direction:column;line-height:1;font:700 13px var(--f-judul)">' + dt.getDate() + '<small style="font:500 10px var(--f-isi)">' + BLN[dt.getMonth()] + '</small></div><div style="min-width:0;flex:1"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + e(r.nama) + '">' + e(r.nama) + '</b><span class="redup kecil">' + e(r.opd) + ' · ' + e(r.jadwal || '-') + '</span></div></div>';
      }).join('') : '<p class="redup kecil" style="margin:0">Belum ada jadwal rilis.</p>') +
      '<a class="btn k blok" href="#/kalender">' + I('calendar') + 'Kalender Publikasi ' + Sesi.boot.app.tahun + '</a></div></div>';
    var akt = '<div class="kartu"><div class="kartu-h"><h3>Aktivitas Terbaru</h3>' + (Sesi.peran('SUPER_ADMIN') ? '<a class="kanan kecil tebal" style="color:#526600;text-decoration:none" href="#/pengaturan?tab=log">Lihat Semua</a>' : '<span class="kanan">' + I('history') + '</span>') + '</div>' +
      (d.aktivitas.length ? '<div class="aktivitas">' + d.aktivitas.map(function (a) { return '<div class="it"><span class="dot" style="background:' + WARNA_AKSI(a.aksi) + '"></span><div><p>' + e(a.ringkasan) + '</p><small>' + e(waktuLalu(a.waktu)) + (a.oleh ? ' • ' + e(a.oleh) : '') + (a.opd && semua ? ' • ' + e(a.opd) : '') + '</small></div></div>'; }).join('') + '</div>'
        : '<p class="redup kecil">Belum ada aktivitas.</p>') + '</div>';
    ctx.on('click', '[data-bln]', function (ev, b) { st.bulan = bulanAda[bi + Number(b.dataset.bln)]; Router.segarkanDiam(); });
    ctx.on('click', '[data-ke]', function (ev, b) { Router.ke(b.dataset.ke); });
    ctx.on('click', '[data-opd-klik]', function (ev, b) { Shell.gantiOpd(b.dataset.opdKlik); });
    ctx.on('click', '.kal [data-tgl]', function () { Router.ke('#/kalender'); });
    var baris1 = '<div class="grid g2">' + paiData + (paiOpd || donat) + '</div>', baris2 = paiOpd ? '<div class="grid g2">' + donat + garis + '</div>' : garis;
    var kw = Sesi.boot.k.kontakWA, ajak = kw && kw.ada && !KontakWA.sudah(kw) && !st.tutupKontak && Sesi.me.id !== 'darurat' ? '<div data-kontak-dash>' + KontakWA.kartu(kw) + '</div>' : '';
    ctx.nanti(function (el) { var w = $('[data-kontak-dash]', el); if (w) KontakWA.pasang(w, kw); });
    return '<div class="dash"><div class="kolom">' + ajak + stat + progresData + baris1 + baris2 + bawah + '</div><div class="kolom kolom-kanan">' + kal + akt + '</div></div>';
  }
});

/* =============== NOTIFIKASI */
var MODUL_NOTIF = { kak: 'Desk KAK', data: 'Pemutakhiran Data', usulan: 'Usulan', ba: 'Berita Acara', romantik: 'Romantik' };
Router.daftar('notifikasi', {
  judul: 'Notifikasi <span class="pill" style="vertical-align:middle;margin-left:8px">Pusat Informasi & Pengingat</span>', sub: '', cari: 'Cari notifikasi…', kerangka: 'daftar',
  muat: function () { return [['notif.list', {}]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, f = st.f || 'SEMUA', q = String(st.cari || '').toLowerCase(); st.pilihN = st.pilihN || {};
    Shell.badge({ notif: d.belum, usulan: Sesi.boot.badge.usulan });
    var items = d.items.filter(function (n) { return (f === 'SEMUA' || (f === 'BARU' ? n.baru : n.modul === f)) && (!q || (n.judul + ' ' + n.isi).toLowerCase().indexOf(q) >= 0); });
    Object.keys(st.pilihN).forEach(function (id) { if (!d.items.some(function (n) { return n.id === id && n.baru; })) delete st.pilihN[id]; });
    var hl = Hal.potong(items, st), baruTampil = hl.rows.filter(function (n) { return n.baru; }), nPilih = Object.keys(st.pilihN).length;
    var warna = { INFO: '#79767D', SUKSES: '#16A34A', PERINGATAN: '#A16207' };
    var chip = function (k, l, n) { return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f="' + k + '">' + l + (n !== undefined ? ' <span class="n">(' + n + ')</span>' : '') + '</button>'; };
    var modulAda = {}; d.items.forEach(function (n) { if (n.modul) modulAda[n.modul] = 1; });
    var kiri = '<div class="kolom"><div class="kartu"><div class="baris">' + '<div class="chips" style="flex:1">' + chip('SEMUA', 'Semua', d.items.length) + chip('BARU', 'Belum Dibaca', d.belum) +
      Object.keys(MODUL_NOTIF).filter(function (k) { return modulAda[k]; }).map(function (k) { return chip(k, MODUL_NOTIF[k]); }).join('') + '</div>' +
      '<button class="btn utama k" data-aksi="semua"' + (d.belum ? '' : ' disabled') + '>' + I('checkCheck') + 'Tandai semua dibaca</button></div></div>' +
      '<div class="kartu" style="padding:0;overflow:hidden">' + (baruTampil.length ? '<div class="notif-alat"><label class="cek" style="padding:0"><input type="checkbox" data-pilih-n-semua' + (baruTampil.every(function (n) { return st.pilihN[n.id]; }) ? ' checked' : '') + '> <span class="kecil tebal">Pilih semua yang belum dibaca (' + baruTampil.length + ')</span></label><span class="spasi"></span>' +
        (nPilih ? '<button class="btn utama k" data-aksi="baca-pilih">' + I('check') + 'Tandai ' + nPilih + ' dibaca</button><button class="btn hantu k" data-aksi="batal-n">Batal</button>' : '<span class="redup kecil">Centang notifikasi untuk menandai sudah dibaca</span>') + '</div>' : '') +
      (items.length ? hl.rows.map(function (n) {
        var cek = n.baru ? '<label class="cek notif-cek" title="Pilih"><input type="checkbox" data-pilih-n="' + e(n.id) + '"' + (st.pilihN[n.id] ? ' checked' : '') + ' aria-label="Pilih notifikasi ' + e(n.judul) + '"></label>' : '<span class="notif-cek"></span>';
        return '<div class="notif-it' + (n.baru ? ' baru' : '') + (st.pilihN[n.id] ? ' dipilih' : '') + '" data-n="' + e((n.ids || [n.id]).join(',')) + '" data-tautan="' + e(n.tautan || '') + '" tabindex="0"' + (n.tautan ? ' role="link" title="Buka halaman terkait"' : '') + '>' + cek + '<span class="dot" style="background:' + (warna[n.jenis] || '#79767D') + '"></span><div><b>' + e(n.judul) + '</b><p>' + e(n.isi) + '</p></div><span class="notif-waktu"><span class="redup kecil">' + e(waktuLalu(n.dibuat)) + '</span>' + (n.tautan ? '<em>Buka ' + I('arrowR', 'kecil') + '</em>' : '') + '</span></div>';
      }).join('') + '<div style="padding:0 16px">' + Hal.kaki(hl, 'notifikasi') + '</div>' : UI.kosong('notif', 'Tidak ada notifikasi', f === 'BARU' ? 'Semua pemberitahuan sudah dibaca.' : 'Pemberitahuan dari desk akan muncul di sini.')) + '</div></div>';
    var kanan = '<div class="kolom kolom-kanan"><div class="kartu"><div class="kartu-h"><h3>Ringkasan Aktivitas</h3></div><div class="grid g3" style="gap:10px">' +
      [['INFO', 'Info', 'lavender', '#79767D'], ['SUKSES', 'Sukses', 'mint', '#16A34A'], ['PERINGATAN', 'Peringatan', 'peach', '#A16207']].map(function (x) { return '<div class="tile ' + x[2] + '"><i style="width:8px;height:8px;border-radius:50%;background:' + x[3] + '"></i><b>' + d.ringkas[x[0]] + '</b><span class="kecil">' + x[1] + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="kartu"><div class="kartu-h"><h3>Preferensi Pengingat</h3><span class="kanan pill p-hijau k">Aktif</span></div><div style="display:grid;gap:14px">' +
      '<div class="baris" style="flex-wrap:nowrap"><div style="flex:1"><b>Notifikasi WhatsApp</b><div class="redup kecil">Kirim pengingat Desk, usulan & Berita Acara' + (d.adaHp ? '' : ' — nomor WA Anda belum terdaftar') + '</div></div>' + F.saklar('wa', d.pref.wa, { data: 'data-pref="wa"', mati: !Sesi.bisaTulis() }) + '</div>' +
      '<div class="baris" style="flex-wrap:nowrap;border-top:1px solid var(--garis);padding-top:14px"><div style="flex:1"><b>Peringatan Batas Waktu</b><div class="redup kecil">Pengingat menjelang batas akhir desk</div></div>' + F.saklar('pengingat', d.pref.pengingat, { data: 'data-pref="pengingat"', mati: !Sesi.bisaTulis() }) + '</div>' +
      '<p class="redup kecil" style="margin:0">Kode masuk (OTP) dan sandi sementara tetap dikirim walau WhatsApp dimatikan.</p></div></div></div>';
    ctx.on('click', '[data-f]', function (ev, b) { st.f = b.dataset.f; Router.segarkanDiam(); });
    ctx.aksi('semua', function () { simpan('notif.baca', { semua: true }, { sukses: 'Semua notifikasi ditandai dibaca', overlay: false }); });
    Hal.pasang(ctx, st);
    ctx.on('change', '[data-pilih-n]', function (ev, x) { if (x.checked) st.pilihN[x.dataset.pilihN] = 1; else delete st.pilihN[x.dataset.pilihN]; Router.segarkanDiam(); });
    ctx.on('change', '[data-pilih-n-semua]', function (ev, x) { baruTampil.forEach(function (n) { if (x.checked) st.pilihN[n.id] = 1; else delete st.pilihN[n.id]; }); Router.segarkanDiam(); });
    ctx.aksi('batal-n', function () { st.pilihN = {}; Router.segarkanDiam(); });
    ctx.aksi('baca-pilih', function () {
      var ids = Object.keys(st.pilihN); if (!ids.length) return;
      ids = ids.reduce(function (m, id) { var n = items.filter(function (x) { return x.id === id; })[0]; return m.concat(n && n.ids ? n.ids : [id]); }, []);
      simpan('notif.baca', { ids: ids }, { sukses: ids.length + ' notifikasi ditandai dibaca', overlay: false }).then(function () { st.pilihN = {}; }, function () { });
    });
    ctx.on('click', '[data-n]', function (ev, el) {
      if (ev.target.closest('.notif-cek')) return;
      var ids = el.dataset.n.split(','), tautan = el.dataset.tautan;
      if (el.classList.contains('baru')) T('notif.baca', { ids: ids }, { diam: true }).then(function () { Shell.badge({ notif: Math.max(0, Sesi.boot.badge.notif - 1), usulan: Sesi.boot.badge.usulan }); }).catch(function () { });
      el.classList.remove('baru');
      if (tautan) Router.ke(tautan);
    });
    ctx.on('change', '[data-pref]', function (ev, x) {
      var p = {}; p[x.dataset.pref] = x.checked;
      simpan('notif.pref', p, { sukses: 'Preferensi disimpan', teks: x.dataset.pref === 'wa' ? (x.checked ? 'Notifikasi WhatsApp diaktifkan.' : 'Notifikasi WhatsApp dimatikan.') : '', overlay: false });
    });
    return '<div class="dash">' + kiri + kanan + '</div>';
  }
});

/* =============== VERIFIKASI BA (publik, dari QR) */
Router.daftar('cek', {
  publik: true, judul: 'Verifikasi Berita Acara',
  muat: function (q, r) { return [['ba.cek', { id: r.args[0] || '', k: r.args[1] || '' }]]; },
  render: function (ctx, h) {
    var d = h[0];
    return '<div class="layar-login"><div class="login-tengah"><div class="kartu-login" style="width:min(520px,100%)"><div class="logo-l">' + I(d.valid ? 'shield' : 'alert') + '</div><h1 style="font-size:24px">' + (d.valid ? 'Berita Acara Sah' : 'Tidak Dapat Diverifikasi') + '</h1>' +
      (d.valid ? '<p class="tagline">Dokumen ini tercatat di SIPANDU Pemkab Kediri.</p><div style="display:grid;gap:8px">' +
        [['Nomor', d.nomor], ['Perangkat Daerah', d.opd], ['Tanggal desk', tglPanjang(d.tanggal_desk)], ['Difinalkan', tglPanjang(d.difinalkan)],
          ['Daftar data', d.data ? d.data.total + ' data (tetap ' + d.data.TETAP + ', baru ' + d.data.BARU + ', diubah ' + d.data.DIUBAH + ', dihapus ' + d.data.DIHAPUS + ')' : '-'],
          ['Kesiapan KAK', d.kak ? d.kak.total + ' sub kegiatan (hijau ' + d.kak.HIJAU + ', kuning ' + d.kak.KUNING + ', merah ' + d.kak.MERAH + ')' : '-']]
          .map(function (x) { return '<div class="baris" style="border-bottom:1px solid var(--garis);padding:8px 0;align-items:flex-start;flex-wrap:nowrap"><span class="redup" style="width:140px;flex:none">' + x[0] + '</span><b>' + e(x[1]) + '</b></div>'; }).join('') + '</div>'
        : '<p class="tagline">Kode verifikasi tidak cocok atau berita acara belum final. Hubungi Diskominfo Kabupaten Kediri.</p>') +
      '<p style="text-align:center;margin:18px 0 0"><a class="btn hantu k" href="./#/dashboard">Buka SIPANDU</a></p></div></div><footer class="kaki-login">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri</footer></div>';
  }
});
