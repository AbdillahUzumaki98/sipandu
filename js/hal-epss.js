/* hal-epss.js · Penilaian Mandiri EPSS (Evaluasi Penyelenggaraan Statistik Sektoral)
   6 sub-halaman: Ringkasan IPS · Penilaian LKE · Rekap & Rekomendasi · Bukti Dukung & Perbaikan · Catatan Pemeriksaan · Hasil Koordinasi.
   Semua sub-halaman memakai filter tahun yang sama (HST.epssTahun). Rumus IPS memakai CC.epssHitung (logika yang sama dengan server). */
var Epss = {
  SUB: [['epss', 'Ringkasan IPS', 'chart'], ['epss-lke', 'Penilaian LKE', 'listCheck'], ['epss-rekap', 'Rekap & Rekomendasi', 'fileText'],
    ['epss-bukti', 'Bukti Dukung & Perbaikan', 'clipCheck'], ['epss-periksa', 'Catatan Pemeriksaan', 'search'], ['epss-koordinasi', 'Hasil Koordinasi', 'handshake']],
  WARNA: { 'Kurang': '#DC2626', 'Cukup': '#D97706', 'Baik': '#2563EB', 'Sangat Baik': '#059669', 'Memuaskan': '#7C3AED' },
  LOKUS_W: ['#7C6FD6', '#0E9F9A', '#DB5B8A', '#D99A1B', '#2A78D6', '#8A6D3B'],
  angka: function (v, d) { return v === null || v === undefined || isNaN(v) ? '–' : Number(v).toFixed(d === undefined ? 2 : d).replace('.', ','); },
  pred: function (p, k) { return p ? '<span class="ep-pred' + (k ? ' k' : '') + '" style="--w:' + (Epss.WARNA[p] || '#555') + '">' + e(p) + '</span>' : '<span class="redup kecil">belum dinilai</span>'; },
  kolom: function (g) { return g.lokus.map(function (l, i) { return { id: l.id, nama: l.nama, pendek: Epss.singkat(l), warna: Epss.LOKUS_W[i % Epss.LOKUS_W.length], kegiatan: l.kegiatan }; }).concat([{ id: 'INSTANSI', nama: 'Nilai instansi (IPS)', pendek: 'Instansi', warna: 'var(--navy)', instansi: true }]); },
  singkat: function (l) { var o = Sesi.opdObj && Sesi.opdObj(l.id); return o ? o.singkatan : l.nama.length > 16 ? l.id : l.nama; },
  ind: function () { return CC.epssDaftarInd(); },
  indMap: function () { var m = {}; CC.EPSS_KERANGKA.forEach(function (d) { d.aspek.forEach(function (a) { a.ind.forEach(function (i) { m[String(i.kode)] = { d: d, a: a, i: i }; }); }); }); return m; },
  /* ambang predikat berikutnya untuk sebuah nilai IPS */
  berikut: function (v) { var b = CC.EPSS_PREDIKAT.slice().reverse().filter(function (p) { return p[0] > v + 1e-9; })[0]; return b ? { batas: b[0], nama: b[1], selisih: b[0] - v } : null; },
  tahun: function (daftar) { var t = HST.epssTahun; if (!t || !daftar.tahun.some(function (x) { return x.tahun === Number(t); })) t = daftar.tahun.length ? daftar.tahun[0].tahun : null; HST.epssTahun = t; return t; },
  muat: function () { var b = [['epss.daftar', {}]]; if (HST.epssTahun) b.push(['epss.get', { tahun: HST.epssTahun }]); return b; },

  /* kepala bersama: filter tahun, info lokus, sub-menu (untuk HP & tablet) */
  kepala: function (id, daftar, g) {
    var pilih = '<label class="ep-tahun">' + I('calendar', 'kecil') + '<span>Tahun EPSS</span><select class="select k" data-epss-tahun aria-label="Filter tahun EPSS">' + daftar.tahun.map(function (t) { return '<option value="' + t.tahun + '"' + (t.tahun === g.tahun ? ' selected' : '') + '>' + t.tahun + (t.ips !== null ? ' · IPS ' + Epss.angka(t.ips) : '') + '</option>'; }).join('') + '</select></label>';
    var alat = g.bolehUbah ? '<button class="btn k" data-aksi="ep-kelola">' + I('settings', 'kecil') + 'Lokus & target</button><button class="btn k" data-aksi="ep-baru">' + I('plus', 'kecil') + 'Tahun baru</button>' : '';
    if (g.admin || Sesi.me.peran === 'SUPER_ADMIN') alat += '<button class="btn k" data-aksi="ep-akses">' + I('users', 'kecil') + 'Kelola akses</button>';
    var lokus = '<div class="ep-lokus">' + g.lokus.map(function (l, i) { return '<span class="ep-lokus-c" title="' + e(l.nama + (l.kegiatan ? ' · ' + l.kegiatan : '')) + '"><i style="background:' + Epss.LOKUS_W[i % Epss.LOKUS_W.length] + '"></i><b>' + e(Epss.singkat(l)) + '</b><span>' + e(l.kegiatan || l.nama) + '</span></span>'; }).join('') +
      (g.lokusTahun ? '<span class="redup kecil">Lokus kegiatan tahun ' + e(g.lokusTahun) + '</span>' : '') + '</div>';
    var nav = '<nav class="chips ep-subnav" aria-label="Sub-menu Penilaian Mandiri EPSS">' + Epss.SUB.map(function (s) { return '<a class="chip' + (s[0] === id ? ' aktif' : '') + '" href="#/' + s[0] + '">' + I(s[2], 'kecil') + s[1] + '</a>'; }).join('') + '</nav>';
    return '<div class="kartu ep-kepala"><div class="ep-kepala-a">' + pilih + '<div class="baris ep-kepala-t">' + alat + '</div></div>' + lokus + '</div>' + nav;
  },
  kosong: function (daftar) {
    var cta = daftar.bolehUbah ? (daftar.seed.length ? '<button class="btn utama" data-aksi="ep-impor" data-tahun="' + daftar.seed[0] + '">' + I('upload') + 'Muat data EPSS ' + daftar.seed[0] + ' dari ceklist</button> ' : '') + '<button class="btn" data-aksi="ep-baru">' + I('plus') + 'Buat tahun baru</button>' : '';
    if (daftar.admin || Sesi.me.peran === 'SUPER_ADMIN') cta += ' <button class="btn" data-aksi="ep-akses">' + I('users') + 'Kelola akses</button>';
    return '<div class="kartu">' + UI.kosong('data', 'Belum ada data Penilaian Mandiri EPSS', daftar.seed.length ? 'Data awal EPSS ' + daftar.seed[0] + ' (LKE 38 indikator, rekap, bukti dukung, catatan pemeriksaan, hasil koordinasi) siap dimuat.' : 'Buat tahun evaluasi untuk mulai menilai 38 indikator.', cta) + '</div>';
  },
  /* pasang aksi umum: ganti tahun, impor, tahun baru, kelola lokus */
  pasang: function (ctx, daftar, g) {
    ctx.on('change', '[data-epss-tahun]', function (ev, x) { HST.epssTahun = Number(x.value); Router.tampilkan({ diam: true, tetapGulir: true }); });
    ctx.aksi('ep-impor', function (ev, b) { simpan('epss.impor', { tahun: Number(b.dataset.tahun) }, { sukses: 'Data EPSS dimuat', teks: '38 indikator beserta rekap, bukti dukung, dan catatan.', render: false }).then(function (r) { HST.epssTahun = r.tahun; Router.tampilkan({ diam: true }); }, function () { }); });
    ctx.aksi('ep-baru', function () { Epss.formTahun(daftar, null); });
    ctx.aksi('ep-kelola', function () { Epss.formTahun(daftar, g); });
    ctx.aksi('ep-akses', function () { Epss.formAkses(); });
  },
  /* Super Admin: tentukan siapa yang boleh melihat / mengelola Penilaian Mandiri EPSS */
  formAkses: function () {
    var ov = UI.memuat('Mengambil daftar pengguna…');
    T('epss.akses', {}, { diam: true }).then(function (d) {
      ov.selesai();
      var lv = {}, awal = {}, cari = '', saring = 'SEMUA';
      d.pengguna.forEach(function (u) { lv[u.id] = u.level; awal[u.id] = u.level; });
      var m = UI.modal({ judul: 'Kelola akses Penilaian Mandiri EPSS', ikon: 'users', warna: 'lime', lebar: true,
        isi: '<div class="ep-akses"><p class="redup kecil" style="margin:0">Super Admin selalu punya akses penuh. ' + (d.diatur ? 'Hanya pengguna di bawah ini yang melihat menu Penilaian Mandiri EPSS.' : 'Saat ini berlaku bawaan: <b>Pimpinan</b> melihat dan <b>PIC</b> mengelola. Setelah disimpan, hanya pengguna yang Anda pilih yang punya akses.') + '</p>' +
          '<div class="ep-akses-bar"><input class="input" type="search" placeholder="Cari nama, username, jabatan, atau OPD" aria-label="Cari pengguna" data-ak-cari>' +
          '<nav class="chips" data-ak-saring>' + [['SEMUA', 'Semua'], ['AKSES', 'Punya akses'], ['PIMPINAN', 'Pimpinan'], ['PIC', 'PIC'], ['OPD', 'OPD & kecamatan']].map(function (c) { return '<button type="button" class="chip' + (c[0] === 'SEMUA' ? ' aktif' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</nav></div>' +
          '<div class="ep-akses-ring" data-ak-ring></div><div class="ep-akses-daftar" data-ak-daftar></div></div>',
        kaki: (d.diatur ? '<button class="btn" data-ak-reset style="margin-right:auto">Kembalikan ke bawaan</button>' : '') + '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan akses</button>' });
      var box = $('[data-ak-daftar]', m.el), ring = $('[data-ak-ring]', m.el);
      function ringkas() { var l = 0, k = 0; d.pengguna.forEach(function (u) { if (lv[u.id] === 'LIHAT') l++; else if (lv[u.id] === 'KELOLA') k++; }); ring.innerHTML = '<b>' + (l + k) + '</b> pengguna punya akses · ' + k + ' mengelola · ' + l + ' hanya melihat'; }
      function gambar() {
        var q = cari.toLowerCase(), ls = d.pengguna.filter(function (u) {
          if (saring === 'AKSES' && lv[u.id] === 'TIDAK') return false;
          if (saring === 'PIMPINAN' && u.peran !== 'PIMPINAN') return false; if (saring === 'PIC' && u.peran !== 'PIC') return false; if (saring === 'OPD' && u.peran !== 'OPD') return false;
          return !q || (u.nama + ' ' + u.username + ' ' + u.jabatan + ' ' + u.opd + ' ' + u.peranLabel).toLowerCase().indexOf(q) >= 0;
        });
        box.innerHTML = ls.length ? ls.map(function (u) {
          return '<div class="ep-akses-b"><div class="ep-akses-n"><b>' + e(u.nama) + '</b><span class="redup kecil">' + e(u.peranLabel + (u.opd ? ' · ' + u.opd : '') + (u.jabatan ? ' · ' + u.jabatan : '') + ' · ' + u.username) + '</span></div>' +
            '<select class="select k" data-ak="' + e(u.id) + '" aria-label="Akses ' + e(u.nama) + '"><option value="TIDAK"' + (lv[u.id] === 'TIDAK' ? ' selected' : '') + '>Tanpa akses</option><option value="LIHAT"' + (lv[u.id] === 'LIHAT' ? ' selected' : '') + '>Hanya melihat</option>' + (u.bisaKelola ? '<option value="KELOLA"' + (lv[u.id] === 'KELOLA' ? ' selected' : '') + '>Melihat & mengelola</option>' : '') + '</select></div>';
        }).join('') : '<p class="redup" style="padding:18px 4px;margin:0">Tidak ada pengguna yang cocok.</p>';
        ringkas();
      }
      m.el.addEventListener('input', function (ev) { if (ev.target.matches('[data-ak-cari]')) { cari = ev.target.value; gambar(); } });
      m.el.addEventListener('change', function (ev) { var x = ev.target.closest('[data-ak]'); if (x) { lv[x.dataset.ak] = x.value; ringkas(); } });
      m.el.addEventListener('click', function (ev) { var c = ev.target.closest('[data-f]'); if (!c) return; saring = c.dataset.f; $$('[data-f]', m.el).forEach(function (b) { b.classList.toggle('aktif', b === c); }); gambar(); });
      gambar();
      $('[data-ok]', m.el).onclick = function () {
        var daftar = d.pengguna.filter(function (u) { return d.diatur ? lv[u.id] !== awal[u.id] : true; }).map(function (u) { return { id: u.id, level: lv[u.id] }; });
        simpan('epss.aksesSimpan', { daftar: daftar }, { sukses: 'Akses Penilaian Mandiri EPSS disimpan', render: false }).then(function () { m.tutup(); Router.tampilkan({ diam: true }); }, function () { });
      };
      var br = $('[data-ak-reset]', m.el); if (br) br.onclick = function () {
        UI.konfirmasi({ judul: 'Kembalikan ke akses bawaan?', teks: 'Pimpinan hanya melihat dan PIC mengelola. Pilihan akses per pengguna dihapus.', ya: 'Kembalikan' }).then(function (ok) { if (ok) simpan('epss.aksesReset', {}, { sukses: 'Akses dikembalikan ke bawaan', render: false }).then(function () { m.tutup(); Router.tampilkan({ diam: true }); }, function () { }); });
      };
    }, function (er) { ov.selesai(); UI.galat(er); });
  },
  formTahun: function (daftar, g) {
    var baru = !g, th = baru ? (daftar.tahun.length ? daftar.tahun[0].tahun + 1 : new Date().getFullYear()) : g.tahun;
    var lokus = (g ? g.lokus : daftar.tahun.length ? daftar.tahun[0].lokus : []).slice();
    var mau = Math.max(3, lokus.length + 1); while (lokus.length < mau) lokus.push({ id: '', nama: '', kegiatan: '', rekomendasi: '' });
    var opd = (Sesi.boot.opd || []).map(function (o) { return { v: o.kode, l: o.nama }; });
    var baris = lokus.map(function (l, i) {
      return '<div class="ep-lokus-ed"><span class="no-bulat">' + (i + 1) + '</span><select class="select" name="lokus_id_' + i + '" aria-label="Perangkat daerah lokus ' + (i + 1) + '"><option value="">– tidak dipakai –</option>' + opd.map(function (o) { return '<option value="' + e(o.v) + '"' + (o.v === l.id ? ' selected' : '') + '>' + e(o.l) + '</option>'; }).join('') +
        (l.id && !opd.some(function (o) { return o.v === l.id; }) ? '<option value="' + e(l.id) + '" selected>' + e(l.nama) + '</option>' : '') + '</select>' +
        '<input class="input" name="lokus_keg_' + i + '" value="' + e(l.kegiatan || '') + '" placeholder="Kegiatan statistik yang dinilai"><input class="input" name="lokus_rek_' + i + '" value="' + e(l.rekomendasi || '') + '" placeholder="Rekomendasi statistik (mis. terbit 21 Mei 2025)"></div>';
    }).join('');
    var m = UI.modal({ judul: baru ? 'Tahun evaluasi baru' : 'Lokus & target EPSS ' + th, ikon: 'award', warna: 'lime', lebar: true, isi: '<form class="form" id="f-ep-th">' +
      '<div class="grid g3" style="gap:14px">' + F.input('tahun', 'Tahun EPSS', th, { tipe: 'number', wajib: true, mati: !baru }) + F.input('lokusTahun', 'Tahun lokus kegiatan', g ? g.lokusTahun : th - 1, { tipe: 'number' }) + F.input('target', 'Target IPS (1–5)', g && g.target !== null ? g.target : 3.5, { tipe: 'number', bantu: 'Sangat Baik mulai 3,50' }) + '</div>' +
      '<div class="field"><label>Lokus penilaian (perangkat daerah & kegiatan statistik)</label><div class="ep-lokus-daftar">' + baris + '</div><div class="bantu">Tiap lokus mendapat kolom nilai sendiri di LKE. Kolom <b>Nilai instansi</b> (dasar IPS) selalu ada.</div></div>' +
      (baru && daftar.tahun.length ? '<div class="grid g2" style="gap:14px">' + F.select('salinDari', 'Salin rekomendasi & narasi domain dari', daftar.tahun[0].tahun, [{ v: '', l: '– mulai kosong –' }].concat(daftar.tahun.map(function (t) { return { v: t.tahun, l: 'EPSS ' + t.tahun }; }))) +
        '<label class="baris" style="gap:10px;align-self:end;padding-bottom:10px">' + F.saklar('salinNilai', false) + '<span>Salin juga nilai tingkat kematangan sebagai titik awal</span></label></div>' : '') +
      F.area('catatan', 'Catatan', g ? g.catatan : '', { baris: 2 }) + '</form>',
      kaki: (!baru && Sesi.me.peran === 'SUPER_ADMIN' ? '<button class="btn bahaya" data-hapus style="margin-right:auto">' + I('trash') + 'Hapus tahun</button>' : '') + '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
    $('[data-ok]', m.el).onclick = function () {
      var fm = $('#f-ep-th', m.el), v = UI.bacaForm(fm), ls = [];
      lokus.forEach(function (l, i) { var id = v['lokus_id_' + i]; if (!id) return; var o = Sesi.opdObj && Sesi.opdObj(id); ls.push({ id: id, nama: o ? o.nama : l.nama || id, kegiatan: v['lokus_keg_' + i], rekomendasi: v['lokus_rek_' + i] }); });
      simpan('epss.tahun', { tahun: baru ? v.tahun : th, ubah: !baru, lokus: ls, lokusTahun: v.lokusTahun, target: v.target, catatan: v.catatan, salinDari: v.salinDari ? Number(v.salinDari) : null, salinNilai: !!v.salinNilai }, { form: fm, sukses: baru ? 'Tahun EPSS dibuat' : 'Tersimpan', render: false })
        .then(function (r) { m.tutup(); HST.epssTahun = r.tahun; Router.tampilkan({ diam: true }); }, function () { });
    };
    var bh = $('[data-hapus]', m.el); if (bh) bh.onclick = function () {
      UI.konfirmasi({ judul: 'Hapus data EPSS ' + th + '?', teks: 'Nilai, rekap, bukti dukung, dan catatan tahun ini tidak tampil lagi. Isi spreadsheet tetap tersimpan (ditandai terhapus).', ya: 'Hapus', bahaya: true }).then(function (ok) {
        if (ok) simpan('epss.hapusTahun', { tahun: th }, { sukses: 'Tahun dihapus', render: false }).then(function () { m.tutup(); HST.epssTahun = null; Router.tampilkan({ diam: true }); }, function () { });
      });
    };
  },
  /* halaman pembungkus: daftar → tahun → isi */
  halaman: function (id, isi) {
    return function (ctx, h) {
      // di server asli logika.js dimuat belakangan (mode demo sudah memuatnya); muat dulu lalu tampilkan ulang
      if (typeof CC === 'undefined' || !CC.EPSS_KERANGKA) { Ekspor.logika().then(function () { Router.tampilkan({ diam: true }); }, function (er) { UI.galat(er); }); return UI.kerangka('daftar'); }
      var daftar = h[0];
      if (!daftar.tahun.length) { Epss.pasang(ctx, daftar, null); return Epss.kosong(daftar); }
      var t = Epss.tahun(daftar), g = h[1];
      if (!g || g.tahun !== t) { Router.tampilkan({ diam: true }); return UI.kerangka('daftar'); }
      Epss.pasang(ctx, daftar, g);
      return Epss.kepala(id, daftar, g) + isi(ctx, g, daftar);
    };
  },
  bar: function (p, w) { return '<span class="ep-bar"><i style="width:' + Math.max(0, Math.min(100, p)) + '%;background:' + (w || 'var(--navy)') + '"></i></span>'; },
  meter: function (n, t, label, w) { var p = t ? Math.round(n / t * 100) : 0; return '<div class="ep-meter"><div class="ep-meter-t"><span>' + e(label) + '</span><b>' + n + '/' + t + '</b></div>' + Epss.bar(p, w) + '</div>'; },
  daftarTeks: function (arr, kosong) { return arr && arr.length ? '<ul class="ep-ul">' + arr.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' : '<p class="redup kecil" style="margin:0">' + e(kosong || 'Belum ada.') + '</p>'; },
  teksBaris: function (s) { return e(s || '').replace(/\n/g, '<br>'); },

  /* ---------- Ringkasan */
  ringkasan: function (ctx, g, daftar) {
    var kol = Epss.kolom(g), H = g.hitung, ins = H.INSTANSI, nx = ins.ips !== null ? Epss.berikut(ins.ips) : null, ind = Epss.ind();
    var gap = g.target !== null && ins.ips !== null ? g.target - ins.ips : null;
    var hero = '<div class="kartu ep-hero"><div class="ep-hero-utama"><span class="lbl">Indeks Pembangunan Statistik · Pemkab Kediri</span><div class="ep-ips"><b>' + Epss.angka(ins.ips) + '</b>' + Epss.pred(ins.predikat) + '</div>' +
      '<div class="ep-skala">' + CC.EPSS_PREDIKAT.slice().reverse().map(function (p, i, a) { var hi = i < a.length - 1 ? a[i + 1][0] : 5; return '<span style="flex:' + (hi - (i ? p[0] : 1)) + ';--w:' + Epss.WARNA[p[1]] + '" title="' + p[1] + ' ' + Epss.angka(i ? p[0] : 1) + '–' + Epss.angka(hi) + '"><em>' + p[1] + '</em></span>'; }).join('') +
        (ins.ips !== null ? '<i class="ep-skala-p" style="left:' + ((ins.ips - 1) / 4 * 100) + '%"></i>' : '') + (g.target !== null ? '<i class="ep-skala-t" style="left:' + ((g.target - 1) / 4 * 100) + '%" title="Target ' + Epss.angka(g.target) + '"></i>' : '') + '</div>' +
      '<div class="ep-hero-info">' + (nx ? '<span>' + I('trendUp', 'kecil') + 'Butuh <b>+' + Epss.angka(nx.selisih, 3) + '</b> menuju <b>' + nx.nama + '</b> (' + Epss.angka(nx.batas) + ')</span>' : '') +
        (gap !== null ? '<span>' + I('target', 'kecil') + 'Target ' + Epss.angka(g.target) + (gap > 0 ? ' · kurang ' + Epss.angka(gap, 3) : ' · <b style="color:#059669">tercapai</b>') + '</span>' : '') +
        '<span>' + I('listCheck', 'kecil') + ins.terisi + '/38 indikator dinilai</span></div></div>' +
      '<div class="ep-hero-lokus">' + kol.filter(function (k) { return !k.instansi; }).map(function (k) { var x = H[k.id]; return '<div class="ep-lk" style="--w:' + k.warna + '"><span class="lbl">' + e(k.nama) + '</span><b>' + Epss.angka(x.ips) + '</b>' + Epss.pred(x.predikat, true) + '<small>' + e(k.kegiatan || '') + '</small></div>'; }).join('') + '</div></div>';
    var dom = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon k lavender">' + I('layers') + '</div><div><h3>Indeks per domain</h3><div class="sub">Bobot domain dari LKE · nilai 1–5</div></div></div><div class="tabel-wrap ep-tabel-wrap"><table class="tabel ep-dom"><thead><tr><th>Domain</th><th class="n">Bobot</th>' + kol.map(function (k) { return '<th class="n">' + e(k.pendek) + '</th>'; }).join('') + '<th style="min-width:160px" aria-label="Grafik nilai instansi"></th></tr></thead><tbody>' +
      CC.EPSS_KERANGKA.map(function (d, j) { var v = ins.domain[j].nilai; return '<tr><td><b>' + d.no + '. ' + e(d.nama) + '</b></td><td class="n">' + Math.round(d.bobot * 100) + '%</td>' + kol.map(function (k) { return '<td class="n">' + Epss.angka(H[k.id].domain[j].nilai) + '</td>'; }).join('') + '<td>' + Epss.bar((v - 1) / 4 * 100, Epss.WARNA[CC.epssPredikat(v)] || 'var(--navy)') + '</td></tr>'; }).join('') +
      '<tr class="ep-total"><td><b>IPS</b></td><td class="n">100%</td>' + kol.map(function (k) { return '<td class="n"><b>' + Epss.angka(H[k.id].ips) + '</b></td>'; }).join('') + '<td>' + Epss.pred(ins.predikat, true) + '</td></tr></tbody></table></div></div>';
    var sebar = [0, 0, 0, 0, 0], kosongN = 0; ind.forEach(function (x) { var n = Number((g.ind[x.kode].nilai || {}).INSTANSI); if (n >= 1 && n <= 5) sebar[n - 1]++; else kosongN++; });
    var maks = Math.max.apply(null, sebar.concat([1]));
    var sebaran = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon k peach">' + I('chart') + '</div><div><h3>Sebaran tingkat kematangan</h3><div class="sub">Nilai instansi, 38 indikator</div></div></div><div class="ep-sebar">' +
      sebar.map(function (n, i) { return '<div class="ep-sebar-k"><b>' + n + '</b><span class="ep-sebar-b"><i style="height:' + (n / maks * 100) + '%"></i></span><small>Tingkat ' + (i + 1) + '</small></div>'; }).join('') + '</div>' + (kosongN ? '<p class="redup kecil" style="margin:8px 0 0">' + kosongN + ' indikator belum dinilai.</p>' : '') + '</div>';
    var peluang = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon k lime">' + I('trendUp') + '</div><div><h3>Paling berpengaruh bila naik 1 tingkat</h3><div class="sub">Bobot efektif terbesar = tambahan IPS terbesar</div></div></div>' +
      (g.peluang.length ? '<div class="ep-peluang">' + g.peluang.slice(0, 6).map(function (p) { return '<a class="ep-pl" href="#/epss-lke?sorot=' + p.kode + '"><span class="ep-kode">' + p.kode + '</span><span class="ep-pl-n">' + e(p.nama.replace(/^Tingkat Kematangan\s+/i, '')) + '<small>Tingkat ' + p.nilai + ' → ' + (p.nilai + 1) + '</small></span><b>+' + Epss.angka(p.naik, 3) + '</b></a>'; }).join('') + '</div>' : '<p class="redup">Semua indikator sudah tingkat 5.</p>') + '</div>';
    var up = 0, pr = 0, pb = 0, adaPb = 0; ind.forEach(function (x) { var r = g.ind[x.kode]; if (r.up) up++; if (r.periksa) pr++; if (r.perbaikan) { adaPb++; if (r.perbaikanOk) pb++; } });
    var bukti = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon k mint">' + I('clipCheck') + '</div><div><h3>Bukti dukung & perbaikan</h3><div class="sub">Dari ceklist Perbaikan Interviu</div></div><a class="kanan btn k" href="#/epss-bukti">Lihat</a></div>' +
      Epss.meter(up, 38, 'Bukti dukung diunggah', '#2A78D6') + Epss.meter(pr, 38, 'Sudah diperiksa', '#7C6FD6') + Epss.meter(ind.filter(function (x) { return g.ind[x.kode].perbaikanOk; }).length, 38, 'Status perbaikan selesai', '#059669') +
      (adaPb ? '<p class="kecil" style="margin:10px 0 0"><b>' + (adaPb - pb) + '</b> dari ' + adaPb + ' catatan perbaikan pasca-interviu belum selesai.</p>' : '') + '</div>';
    var kd = g.koordinasi[0];
    var koord = kd ? '<div class="kartu"><div class="kartu-h"><div class="chip-ikon k sky">' + I('handshake') + '</div><div><h3>' + e(kd.judul) + '</h3><div class="sub">' + e(kd.tanggal ? tglPanjang(kd.tanggal) : '') + ' · hasil koordinasi terbaru</div></div><a class="kanan btn k" href="#/epss-koordinasi">Lihat</a></div>' +
      '<ol class="ep-ol">' + (kd.isi.hasil || []).slice(0, 5).map(function (x) { return '<li>' + e(x.t) + '</li>'; }).join('') + '</ol></div>' : '';
    var riwayat = daftar.tahun.length > 1 ? '<div class="kartu"><div class="kartu-h"><h3>Riwayat IPS</h3></div><div class="ep-riwayat">' + daftar.tahun.slice().reverse().map(function (t) { return '<div><span>' + t.tahun + '</span>' + Epss.bar(t.ips ? (t.ips - 1) / 4 * 100 : 0, Epss.WARNA[t.predikat] || '#ccc') + '<b>' + Epss.angka(t.ips) + '</b></div>'; }).join('') + '</div></div>' : '';
    ctx.aksi('ep-excel', function () { Epss.excel(g); });
    return '<div class="ep-alat"><span class="redup kecil">' + (g.diperbarui ? 'Diperbarui ' + e(g.diperbarui) : '') + '</span><button class="btn k kanan" data-aksi="ep-excel">' + I('download', 'kecil') + 'Unduh Excel</button></div>' + hero +
      '<div class="ep-grid2">' + dom + '<div class="ep-kolom">' + sebaran + peluang + '</div></div><div class="ep-grid2">' + bukti + '<div class="ep-kolom">' + koord + riwayat + '</div></div>' +
      '<p class="redup kecil ep-catatan">Predikat IPS: Kurang &lt; 1,80 · Cukup 1,80–2,59 · Baik 2,60–3,49 · Sangat Baik 3,50–4,19 · Memuaskan ≥ 4,20.' + (g.catatan ? ' ' + e(g.catatan) : '') + '</p>';
  },

  /* ---------- Penilaian LKE */
  lke: function (ctx, g) {
    var st = ctx.st, kol = Epss.kolom(g), ubah = g.bolehUbah, cari = String(st.cari || '').toLowerCase(), domF = st.dom || 0, buka = st.buka || {};
    var ringkas = function (H) { return kol.map(function (k) { var x = H[k.id]; return '<div class="ep-ips-k" style="--w:' + k.warna + '"><span>' + e(k.pendek) + '</span><b data-ips="' + k.id + '">' + Epss.angka(x.ips, 3) + '</b><em data-pred="' + k.id + '">' + e(x.predikat || '–') + '</em></div>'; }).join(''); };
    var lekat = '<div class="ep-lekat"><div class="ep-ips-g">' + ringkas(g.hitung) + '</div><div class="chips ep-domf">' + [{ no: 0, nama: 'Semua domain' }].concat(CC.EPSS_KERANGKA).map(function (d) { return '<button class="chip' + (d.no === domF ? ' aktif' : '') + '" data-dom="' + d.no + '">' + (d.no ? d.no + '. ' : '') + e(d.nama) + '</button>'; }).join('') + '</div></div>';
    var sel = function (kode, k, v) { if (!ubah) return '<b class="ep-nilai-v">' + (v || '–') + '</b>'; return '<select class="select k ep-sel" data-n="' + kode + '|' + k.id + '" aria-label="Nilai ' + e(k.pendek) + ' indikator ' + kode + '"' + (v ? ' data-v="' + v + '"' : '') + '><option value="">–</option>' + [1, 2, 3, 4, 5].map(function (n) { return '<option' + (Number(v) === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>'; };
    var isi = CC.EPSS_KERANGKA.filter(function (d) { return !domF || d.no === domF; }).map(function (d) {
      var dj = d.no - 1;
      var aspek = d.aspek.map(function (a, aj) {
        var rows = a.ind.filter(function (i) { return !cari || (i.kode + ' ' + i.nama + ' ' + a.nama).toLowerCase().indexOf(cari) >= 0; }).map(function (i) {
          var kd = String(i.kode), r = g.ind[kd], vi = Number(r.nilai.INSTANSI) || 0, ef = d.bobot * a.bobot * i.bobot;
          return '<div class="ep-ind' + (buka[kd] ? ' buka' : '') + '" data-sorot="' + kd + '"><div class="ep-ind-h"><button class="ep-ind-t" data-buka="' + kd + '" aria-expanded="' + (!!buka[kd]) + '"><span class="ep-kode">' + kd + '</span><span class="ep-ind-n">' + e(i.nama.replace(/^Tingkat Kematangan\s+/i, '')) + '<small>Bobot ' + Math.round(i.bobot * 100) + '% · efektif ' + Epss.angka(ef * 100, 2) + '% IPS</small></span>' + I('chevD', 'kecil') + '</button>' +
            '<div class="ep-ind-v">' + kol.map(function (k) { return '<label class="ep-ind-c' + (k.instansi ? ' ins' : '') + '" style="--w:' + k.warna + '"><span>' + e(k.pendek) + '</span>' + sel(kd, k, r.nilai[k.id]) + '</label>'; }).join('') + '</div></div>' +
            (buka[kd] ? '<div class="ep-ind-b"><div class="ep-lv">' + i.level.map(function (t, n) { return '<div class="ep-lv-r' + (vi === n + 1 ? ' aktif' : '') + '"><b>' + (n + 1) + '</b><span>' + e(t) + '</span>' + kol.filter(function (k) { return Number(r.nilai[k.id]) === n + 1; }).map(function (k) { return '<em style="--w:' + k.warna + '">' + e(k.pendek) + '</em>'; }).join('') + '</div>'; }).join('') + '</div>' +
              '<details class="ep-penj"><summary>Penjelasan indikator</summary><div>' + Epss.teksBaris(i.penjelasan) + '</div></details>' +
              (r.rekom || r.perbaikan ? '<div class="ep-ind-cat">' + (r.rekom ? '<div><span class="lbl">Rekomendasi</span><p>' + Epss.teksBaris(r.rekom) + '</p></div>' : '') + (r.perbaikan ? '<div><span class="lbl">Perbaikan pasca-interviu</span><p>' + Epss.teksBaris(r.perbaikan) + '</p></div>' : '') + '</div>' : '') + '</div>' : '') + '</div>';
        }).join('');
        if (!rows) return '';
        return '<div class="ep-aspek"><div class="ep-aspek-h"><span class="ep-kode">' + a.kode + '</span><b>' + e(a.nama) + '</b><span class="redup kecil">bobot ' + Math.round(a.bobot * 100) + '%</span><span class="kanan ep-aspek-v">' + kol.map(function (k) { return '<em style="--w:' + k.warna + '" title="' + e(k.nama) + '" data-asp="' + k.id + '|' + dj + '|' + aj + '">' + Epss.angka(g.hitung[k.id].domain[dj].aspek[aj].nilai) + '</em>'; }).join('') + '</span></div>' + rows + '</div>';
      }).join('');
      if (!aspek) return '';
      return '<section class="kartu ep-domain"><div class="ep-domain-h"><span class="ep-dno">' + d.no + '</span><div><h3>' + e(d.nama) + '</h3><span class="redup kecil">Bobot domain ' + Math.round(d.bobot * 100) + '% · ' + d.aspek.length + ' aspek</span></div><div class="kanan ep-aspek-v">' + kol.map(function (k) { return '<em style="--w:' + k.warna + '" data-dm="' + k.id + '|' + dj + '"><small>' + e(k.pendek) + '</small>' + Epss.angka(g.hitung[k.id].domain[dj].nilai) + '</em>'; }).join('') + '</div></div>' + aspek + '</section>';
    }).join('') || '<div class="kartu">' + UI.kosong('cari', 'Tidak ada indikator yang cocok', 'Ubah kata pencarian atau filter domain.') + '</div>';
    ctx.on('click', '[data-dom]', function (ev, b) { st.dom = Number(b.dataset.dom); Router.tampilkan({ diam: true, tetapGulir: true }); });
    ctx.on('click', '[data-buka]', function (ev, b) { st.buka = st.buka || {}; st.buka[b.dataset.buka] = !st.buka[b.dataset.buka]; Router.tampilkan({ diam: true, tetapGulir: true }); });
    if (ctx.q.sorot) { st.buka = st.buka || {}; st.buka[ctx.q.sorot] = true; }
    /* simpan satu sel: hitung ulang IPS langsung di layar, lalu kirim ke server tanpa memuat ulang halaman */
    ctx.on('change', '[data-n]', function (ev, x) {
      var p = x.dataset.n.split('|'), kode = p[0], lokus = p[1], v = x.value ? Number(x.value) : null;
      if (v === null) delete g.ind[kode].nilai[lokus]; else g.ind[kode].nilai[lokus] = v;
      var H = CC.epssHitung(g.lokus, g.ind); g.hitung = H;
      kol.forEach(function (k) { var a = ctx.el.querySelector('[data-ips="' + k.id + '"]'), b = ctx.el.querySelector('[data-pred="' + k.id + '"]'); if (a) a.textContent = Epss.angka(H[k.id].ips, 3); if (b) b.textContent = H[k.id].predikat || '–'; });
      $$('[data-dm]', ctx.el).forEach(function (el) { var q = el.dataset.dm.split('|'); el.lastChild.textContent = Epss.angka(H[q[0]].domain[q[1]].nilai); });
      $$('[data-asp]', ctx.el).forEach(function (el) { var q = el.dataset.asp.split('|'); el.textContent = Epss.angka(H[q[0]].domain[q[1]].aspek[q[2]].nilai); });
      x.dataset.v = v || ''; x.classList.add('menyimpan');
      T('epss.nilai', { tahun: g.tahun, isi: [{ kode: kode, lokus: lokus, nilai: v }] }).then(function () {
        x.classList.remove('menyimpan'); x.classList.add('tersimpan'); setTimeout(function () { x.classList.remove('tersimpan'); }, 900);
      }, function (er) { x.classList.remove('menyimpan'); UI.galat(er); Router.tampilkan({ diam: true, tetapGulir: true }); });
    });
    return lekat + (ubah ? '' : '<p class="redup kecil">' + I('lock', 'kecil') + ' Mode baca. Nilai hanya bisa diubah Super Admin dan PIC.</p>') + isi;
  },

  /* ---------- Rekap & Rekomendasi */
  rekap: function (ctx, g) {
    var st = ctx.st, ubah = g.bolehUbah, cari = String(st.cari || '').toLowerCase(), dom = {}, im = Epss.indMap();
    g.domain.forEach(function (d) { dom[d.kode] = d; });
    var no = 0;
    var html = CC.EPSS_KERANGKA.map(function (d, dj) {
      var dn = dom[String(d.no)], isi = dn ? dn.isi : { uraian: [], kekurangan: [], rekomendasi: [] }, nilai = g.hitung.INSTANSI.domain[dj].nilai;
      var baris = [];
      d.aspek.forEach(function (a) { a.ind.forEach(function (i) { no++; var kd = String(i.kode), r = g.ind[kd]; if (cari && (kd + ' ' + i.nama + ' ' + r.rekom + ' ' + r.catatan + ' ' + r.perbaikan).toLowerCase().indexOf(cari) < 0) return;
        baris.push('<tr data-sorot="' + kd + '"><td data-l="No" class="n">' + no + '</td><td data-l="Indikator"><span class="ep-kode">' + kd + '</span> ' + e(i.nama.replace(/^Tingkat Kematangan\s+/i, '')) + '</td><td data-l="Tingkat (rekap)" class="n">' + (r.tingkat ? '<b class="ep-tk t' + r.tingkat + '">' + r.tingkat + '</b>' : '–') + '</td>' +
          '<td data-l="Rekomendasi teknis">' + (r.rekom ? Epss.teksBaris(r.rekom) : '<span class="redup">–</span>') + '</td><td data-l="Catatan pemeriksaan internal">' + (r.catatan ? Epss.teksBaris(r.catatan) : '<span class="redup">–</span>') + '</td><td data-l="Perbaikan">' + (r.perbaikan ? '<div class="ep-pb">' + Epss.teksBaris(r.perbaikan) + '</div>' : '<span class="redup">–</span>') + '</td>' +
          (ubah ? '<td class="aksi-sel"><button class="btn k hantu ikon" data-ubah-ind="' + kd + '" title="Ubah" aria-label="Ubah rekap ' + kd + '">' + I('pencil', 'kecil') + '</button></td>' : '') + '</tr>'); }); });
      if (cari && !baris.length) return '';
      return '<section class="kartu ep-rekap"><div class="ep-domain-h"><span class="ep-dno">' + ['I', 'II', 'III', 'IV', 'V'][dj] + '</span><div><h3>' + e(d.nama) + '</h3><span class="redup kecil">Indeks domain (instansi) ' + Epss.angka(nilai) + ' · ' + e(CC.epssPredikat(nilai) || '') + '</span></div>' + (ubah ? '<button class="btn k kanan" data-ubah-dom="' + d.no + '">' + I('pencil', 'kecil') + 'Ubah narasi</button>' : '') + '</div>' +
        '<div class="ep-narasi"><div><span class="lbl ok">Uraian bukti dukung</span>' + Epss.daftarTeks(isi.uraian) + '</div><div><span class="lbl kur">Kekurangan</span>' + Epss.daftarTeks(isi.kekurangan) + '</div><div><span class="lbl rek">Rekomendasi</span>' + Epss.daftarTeks(isi.rekomendasi) + '</div></div>' +
        '<div class="tabel-wrap ep-tabel-wrap"><table class="tabel kartu-hp ep-rekap-t"><thead><tr><th class="n">No</th><th>Indikator</th><th class="n">Tingkat</th><th>Rekomendasi teknis</th><th>Catatan pemeriksaan internal</th><th>Perbaikan</th>' + (ubah ? '<th></th>' : '') + '</tr></thead><tbody>' + baris.join('') + '</tbody></table></div></section>';
    }).join('') || '<div class="kartu">' + UI.kosong('cari', 'Tidak ada yang cocok', 'Ubah kata pencarian.') + '</div>';
    ctx.on('click', '[data-ubah-dom]', function (ev, b) {
      var no = b.dataset.ubahDom, dn = dom[no], isi = dn ? dn.isi : { uraian: [], kekurangan: [], rekomendasi: [] }, d = CC.EPSS_KERANGKA[no - 1];
      var m = UI.modal({ judul: 'Narasi domain ' + d.nama, ikon: 'fileText', lebar: true, isi: '<form class="form" id="f-ep-dom"><p class="redup kecil" style="margin:0">Satu butir per baris.</p>' + F.area('uraian', 'Uraian bukti dukung', (isi.uraian || []).join('\n'), { baris: 5 }) + F.area('kekurangan', 'Kekurangan', (isi.kekurangan || []).join('\n'), { baris: 3 }) + F.area('rekomendasi', 'Rekomendasi', (isi.rekomendasi || []).join('\n'), { baris: 3 }) + '</form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
      $('[data-ok]', m.el).onclick = function () { var v = UI.bacaForm($('#f-ep-dom', m.el)), pisah = function (s) { return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(String); };
        simpan('epss.catatan', { tahun: g.tahun, jenis: 'DOMAIN', kode: no, isi: { uraian: pisah(v.uraian), kekurangan: pisah(v.kekurangan), rekomendasi: pisah(v.rekomendasi) } }, { sukses: 'Narasi domain tersimpan' }).then(m.tutup, function () { }); };
    });
    ctx.on('click', '[data-ubah-ind]', function (ev, b) { Epss.formInd(g, b.dataset.ubahInd, im, 'rekap'); });
    return '<p class="redup kecil ep-catatan">Dari sheet <b>Rekap</b>: narasi per domain (uraian, kekurangan, rekomendasi) dan catatan per indikator. Kolom tingkat, rekomendasi teknis, dan catatan internal tidak berjudul di berkas asli; rekomendasi teknis indikator 5–14 sudah disejajarkan satu baris ke atas.</p>' + html;
  },
  formInd: function (g, kd, im, mode) {
    var r = g.ind[kd], x = im[kd];
    var isi = mode === 'rekap'
      ? F.select('tingkat', 'Tingkat kematangan (rekap)', r.tingkat || '', [{ v: '', l: '–' }, 1, 2, 3, 4, 5]) + F.area('rekom', 'Rekomendasi teknis', r.rekom, { baris: 4 }) + F.area('catatan', 'Catatan pemeriksaan internal', r.catatan, { baris: 3 }) + F.area('perbaikan', 'Perbaikan pasca-interviu', r.perbaikan, { baris: 4 })
      : F.area('perbaikan', 'Catatan perbaikan / bukti dukung tambahan', r.perbaikan, { baris: 5 }) + F.input('link', 'Link / folder upload bukti dukung tambahan', r.link, { ph: 'mis. tautan Google Drive atau "Domain 2. Kualitas Data"' }) +
        '<div class="ep-saklar3">' + [['up', 'Bukti dukung diunggah'], ['periksa', 'Sudah diperiksa'], ['perbaikanOk', 'Perbaikan selesai']].map(function (s) { return '<label class="baris" style="gap:10px">' + F.saklar(s[0], r[s[0]]) + '<span>' + s[1] + '</span></label>'; }).join('') + '</div>';
    var m = UI.modal({ judul: kd + ' · ' + x.i.nama.replace(/^Tingkat Kematangan\s+/i, ''), ikon: 'pencil', lebar: true, isi: '<form class="form" id="f-ep-ind">' + isi + '</form>', kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
    $('[data-ok]', m.el).onclick = function () { var fm = $('#f-ep-ind', m.el), v = UI.bacaForm(fm), p = { tahun: g.tahun, kode: kd };
      if (mode === 'rekap') { p.tingkat = v.tingkat; p.rekom = v.rekom; p.catatan = v.catatan; p.perbaikan = v.perbaikan; } else { p.perbaikan = v.perbaikan; p.link = v.link; p.up = !!v.up; p.periksa = !!v.periksa; p.perbaikanOk = !!v.perbaikanOk; }
      simpan('epss.ind', p, { form: fm, sukses: 'Indikator ' + kd + ' tersimpan' }).then(m.tutup, function () { }); };
  },

  /* ---------- Bukti dukung & perbaikan */
  bukti: function (ctx, g) {
    var st = ctx.st, ubah = g.bolehUbah, f = st.f || 'semua', cari = String(st.cari || '').toLowerCase(), im = Epss.indMap(), ind = Epss.ind();
    var hitung = { semua: 38, belumUp: 0, belumPeriksa: 0, belumPb: 0, adaPb: 0 };
    ind.forEach(function (x) { var r = g.ind[x.kode]; if (!r.up) hitung.belumUp++; if (!r.periksa) hitung.belumPeriksa++; if (!r.perbaikanOk) hitung.belumPb++; if (r.perbaikan) hitung.adaPb++; });
    var cocok = function (r) { return f === 'semua' || (f === 'belumUp' && !r.up) || (f === 'belumPeriksa' && !r.periksa) || (f === 'belumPb' && !r.perbaikanOk) || (f === 'adaPb' && r.perbaikan); };
    var filt = '<div class="chips ep-f">' + [['semua', 'Semua'], ['belumUp', 'Belum diunggah'], ['belumPeriksa', 'Belum diperiksa'], ['belumPb', 'Perbaikan belum selesai'], ['adaPb', 'Ada catatan perbaikan']].map(function (x) { return '<button class="chip' + (x[0] === f ? ' aktif' : '') + '" data-f="' + x[0] + '">' + x[1] + ' <span class="n">' + hitung[x[0]] + '</span></button>'; }).join('') + '</div>';
    var meter = '<div class="kartu ep-meter3">' + Epss.meter(38 - hitung.belumUp, 38, 'Status upload bukti dukung', '#2A78D6') + Epss.meter(38 - hitung.belumPeriksa, 38, 'Status pemeriksaan bukti dukung', '#7C6FD6') + Epss.meter(38 - hitung.belumPb, 38, 'Status perbaikan bukti dukung', '#059669') + '</div>';
    var dom = 0;
    var rows = ind.filter(function (x) { var r = g.ind[x.kode]; return cocok(r) && (!cari || (x.kode + ' ' + x.nama + ' ' + r.perbaikan + ' ' + r.link).toLowerCase().indexOf(cari) >= 0); }).map(function (x) {
      var r = g.ind[x.kode], kepala = '';
      if (x.domain !== dom) { dom = x.domain; kepala = '<tr class="ep-grup"><td colspan="' + (ubah ? 8 : 7) + '">' + ['I', 'II', 'III', 'IV', 'V'][dom - 1] + '. ' + e(CC.EPSS_KERANGKA[dom - 1].nama) + '</td></tr>'; }
      var cek = function (k, label) { return '<td data-l="' + label + '" class="c">' + (ubah ? F.saklar('s', r[k], { data: 'data-cek="' + x.kode + '|' + k + '"', judul: label }) : (r[k] ? I('check', 'kecil') : '–')) + '</td>'; };
      return kepala + '<tr data-sorot="' + x.kode + '"><td data-l="No" class="n">' + x.no + '</td><td data-l="Indikator"><span class="ep-kode">' + x.kode + '</span> ' + e(x.nama.replace(/^Tingkat Kematangan\s+/i, '')) + '</td>' + cek('up', 'Upload') + cek('periksa', 'Diperiksa') + cek('perbaikanOk', 'Perbaikan') +
        '<td data-l="Link bukti tambahan">' + (r.link ? (/^https?:\/\//.test(r.link) ? '<a href="' + e(r.link) + '" target="_blank" rel="noopener">' + I('external', 'kecil') + 'Buka</a>' : e(r.link)) : '<span class="redup">–</span>') + '</td>' +
        '<td data-l="Bukti dukung tambahan / perbaikan">' + (r.perbaikan ? '<div class="ep-pb">' + Epss.teksBaris(r.perbaikan) + '</div>' : '<span class="redup">–</span>') + '</td>' + (ubah ? '<td class="aksi-sel"><button class="btn k hantu ikon" data-ubah-bk="' + x.kode + '" aria-label="Ubah ' + x.kode + '">' + I('pencil', 'kecil') + '</button></td>' : '') + '</tr>';
    }).join('');
    ctx.on('click', '[data-f]', function (ev, b) { st.f = b.dataset.f; Router.tampilkan({ diam: true, tetapGulir: true }); });
    ctx.on('change', '[data-cek]', function (ev, x) { var p = x.dataset.cek.split('|'), o = { tahun: g.tahun, kode: p[0] }; o[p[1]] = x.checked; simpan('epss.ind', o, { sukses: false, overlay: false, render: true }).catch(function () { x.checked = !x.checked; }); });
    ctx.on('click', '[data-ubah-bk]', function (ev, b) { Epss.formInd(g, b.dataset.ubahBk, im, 'bukti'); });
    return meter + filt + '<div class="tabel-wrap ep-tabel-wrap"><table class="tabel kartu-hp ep-bukti-t"><thead><tr><th class="n">No</th><th>Indikator</th><th class="c">Upload</th><th class="c">Diperiksa</th><th class="c">Perbaikan</th><th>Link bukti tambahan</th><th>Bukti dukung tambahan / perbaikan</th>' + (ubah ? '<th></th>' : '') + '</tr></thead><tbody>' +
      (rows || '<tr><td colspan="8">' + UI.kosong('data', 'Tidak ada indikator pada filter ini', '') + '</td></tr>') + '</tbody></table></div>' +
      '<p class="redup kecil ep-catatan">Dari sheet <b>Perbaikan Interviu</b> (status upload, pemeriksaan, perbaikan, link dan isi bukti dukung tambahan). Kode indikator mengikuti LKE; berkas interviu memakai penomoran lama untuk domain 1 (10102–10104).</p>';
  },

  /* ---------- Catatan pemeriksaan per kegiatan */
  periksa: function (ctx, g) {
    var ubah = g.bolehUbah, cari = String(ctx.st.cari || '').toLowerCase(), im = Epss.indMap(), kol = g.lokus, grup = {};
    g.periksa.forEach(function (c) { if (cari && (c.kode + ' ' + c.isi).toLowerCase().indexOf(cari) < 0) return; (grup[c.kode] = grup[c.kode] || []).push(c); });
    var kode = Object.keys(grup).sort();
    var isi = kode.map(function (kd) {
      var x = im[kd];
      return '<section class="kartu ep-periksa" data-sorot="' + kd + '"><div class="kartu-h"><span class="ep-kode">' + kd + '</span><h3>' + e(x ? x.i.nama : kd) + '</h3>' + (ubah ? '<button class="btn k kanan" data-tambah-p="' + kd + '">' + I('plus', 'kecil') + 'Catatan</button>' : '') + '</div><div class="ep-periksa-g">' +
        kol.map(function (l, i) { var cs = grup[kd].filter(function (c) { return c.lokus === l.id; });
          return '<div class="ep-periksa-k" style="--w:' + Epss.LOKUS_W[i % Epss.LOKUS_W.length] + '"><div class="ep-periksa-l"><b>' + e(Epss.singkat(l)) + '</b><span>' + e(l.kegiatan || l.nama) + '</span></div>' +
            (cs.length ? cs.map(function (c) { return '<div class="ep-periksa-isi">' + Epss.teksBaris(c.isi) + (ubah ? '<div class="ep-periksa-a"><button class="btn k hantu" data-ubah-p="' + c.id + '">' + I('pencil', 'kecil') + 'Ubah</button><button class="btn k hantu" data-hapus-p="' + c.id + '">' + I('trash', 'kecil') + '</button></div>' : '') + '<small class="redup">' + e(c.oleh || '') + (c.diperbarui ? ' · ' + e(c.diperbarui) : '') + '</small></div>'; }).join('') : '<p class="redup kecil">Belum ada catatan.</p>') + '</div>';
        }).join('') + '</div></section>';
    }).join('');
    var form = function (c, kd) {
      var m = UI.modal({ judul: c ? 'Ubah catatan pemeriksaan' : 'Catatan pemeriksaan baru', ikon: 'search', lebar: true, isi: '<form class="form" id="f-ep-p">' +
        F.select('kode', 'Indikator', c ? c.kode : kd || '10101', Epss.ind().map(function (x) { return { v: x.kode, l: x.kode + ' · ' + x.nama.replace(/^Tingkat Kematangan\s+/i, '') }; })) +
        F.select('lokus', 'Kegiatan / lokus', c ? c.lokus : (kol[0] || {}).id, kol.map(function (l) { return { v: l.id, l: Epss.singkat(l) + ' · ' + (l.kegiatan || l.nama) }; })) +
        F.area('isi', 'Catatan pemeriksaan', c ? c.isi : '', { baris: 9, wajib: true, ph: 'mis. Dari 25 variabel dan 1 indikator, yang telah menerapkan SDS…' }) + '</form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
      $('[data-ok]', m.el).onclick = function () { var fm = $('#f-ep-p', m.el), v = UI.bacaForm(fm); simpan('epss.catatan', { tahun: g.tahun, id: c ? c.id : null, jenis: 'PERIKSA', kode: v.kode, lokus: v.lokus, isi: v.isi }, { form: fm, sukses: 'Catatan tersimpan' }).then(m.tutup, function () { }); };
    };
    var cariC = function (id) { return g.periksa.filter(function (c) { return c.id === id; })[0]; };
    ctx.aksi('ep-p-baru', function () { form(null); });
    ctx.on('click', '[data-tambah-p]', function (ev, b) { form(null, b.dataset.tambahP); });
    ctx.on('click', '[data-ubah-p]', function (ev, b) { form(cariC(b.dataset.ubahP)); });
    ctx.on('click', '[data-hapus-p]', function (ev, b) { UI.konfirmasi({ judul: 'Hapus catatan ini?', ya: 'Hapus', bahaya: true }).then(function (ok) { if (ok) simpan('epss.hapusCatatan', { id: b.dataset.hapusP }, { sukses: 'Catatan dihapus' }).catch(function () { }); }); });
    return '<div class="ep-alat"><span class="redup kecil">Catatan pemeriksaan bukti dukung per indikator dan per kegiatan statistik lokus (sheet <b>Catatan Pemeriksaan</b>). ' + kode.length + ' dari 38 indikator sudah bercatatan.</span>' + (ubah ? '<button class="btn utama k kanan" data-aksi="ep-p-baru">' + I('plus', 'kecil') + 'Catatan baru</button>' : '') + '</div>' +
      (isi || '<div class="kartu">' + UI.kosong('data', cari ? 'Tidak ada yang cocok' : 'Belum ada catatan pemeriksaan', cari ? 'Ubah kata pencarian.' : 'Tambahkan catatan untuk tiap indikator dan kegiatan yang diperiksa.') + '</div>');
  },

  /* ---------- Hasil koordinasi */
  koordinasi: function (ctx, g) {
    var ubah = g.bolehUbah, ol = function (arr) { return arr && arr.length ? '<ol class="ep-ol">' + arr.map(function (x) { return '<li>' + e(x.t) + (x.sub && x.sub.length ? '<ul class="ep-ul">' + x.sub.map(function (s) { return '<li>' + e(s) + '</li>'; }).join('') + '</ul>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="redup kecil">–</p>'; };
    var isi = g.koordinasi.map(function (k) {
      var akun = k.isi.akun || [];
      return '<section class="kartu ep-koord"><div class="kartu-h"><div class="chip-ikon k sky">' + I('handshake') + '</div><div><h3>' + e(k.judul) + '</h3><div class="sub">' + e(k.tanggal ? tglPanjang(k.tanggal) : 'Tanpa tanggal') + '</div></div>' +
        (ubah ? '<div class="kanan baris"><button class="btn k" data-ubah-k="' + k.id + '">' + I('pencil', 'kecil') + 'Ubah</button><button class="btn k hantu ikon" data-hapus-k="' + k.id + '" aria-label="Hapus">' + I('trash', 'kecil') + '</button></div>' : '') + '</div>' +
        '<div class="ep-koord-g"><div><span class="lbl">Agenda / pertanyaan pembahasan</span>' + ol(k.isi.agenda) + '</div><div class="ep-hasil"><span class="lbl">Hasil koordinasi</span>' + ol(k.isi.hasil) + '</div></div>' +
        (akun.length ? '<div class="ep-akun"><span class="lbl">Akun Simbatik TPI</span><div class="tabel-wrap ep-tabel-wrap"><table class="tabel kartu-hp"><thead><tr><th>Peran</th><th>Nama</th><th>Email</th></tr></thead><tbody>' + akun.map(function (a) { return '<tr><td data-l="Peran">' + e(a.peran) + '</td><td data-l="Nama">' + e(a.nama) + '</td><td data-l="Email">' + (a.email ? e(a.email) : '<span class="redup">–</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></div>' : '') + '</section>';
    }).join('');
    var keTeks = function (arr) { return (arr || []).map(function (x) { return x.t + (x.sub || []).map(function (s) { return '\n- ' + s; }).join(''); }).join('\n'); };
    var dariTeks = function (s) { var o = []; String(s || '').split('\n').forEach(function (l) { var t = l.trim(); if (!t) return; if (/^[-•*]\s*/.test(t) && o.length) o[o.length - 1].sub.push(t.replace(/^[-•*]\s*/, '')); else o.push({ t: t.replace(/^\d+[.)]\s*/, ''), sub: [] }); }); return o; };
    var form = function (k) {
      var m = UI.modal({ judul: k ? 'Ubah hasil koordinasi' : 'Hasil koordinasi baru', ikon: 'handshake', lebar: true, isi: '<form class="form" id="f-ep-k"><div class="grid g2" style="gap:14px">' + F.input('judul', 'Judul pertemuan', k ? k.judul : 'Pembahasan EPSS ' + g.tahun, { wajib: true }) + F.input('tanggal', 'Tanggal', k ? k.tanggal : isoHari(), { tipe: 'date' }) + '</div>' +
        '<p class="redup kecil" style="margin:0">Satu butir per baris. Awali dengan tanda <b>-</b> untuk sub-butir.</p>' +
        F.area('agenda', 'Agenda / pertanyaan pembahasan', k ? keTeks(k.isi.agenda) : '', { baris: 7 }) + F.area('hasil', 'Hasil koordinasi', k ? keTeks(k.isi.hasil) : '', { baris: 7 }) +
        F.area('akun', 'Akun Simbatik TPI (Peran; Nama; Email per baris)', k ? (k.isi.akun || []).map(function (a) { return [a.peran, a.nama, a.email].join('; '); }).join('\n') : '', { baris: 4 }) + '</form>',
        kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Simpan</button>' });
      $('[data-ok]', m.el).onclick = function () { var fm = $('#f-ep-k', m.el), v = UI.bacaForm(fm);
        var akun = String(v.akun || '').split('\n').map(function (l) { var p = l.split(';').map(function (x) { return x.trim(); }); return { peran: p[0] || '', nama: p[1] || '', email: p[2] || '' }; }).filter(function (a) { return a.nama; });
        simpan('epss.catatan', { tahun: g.tahun, id: k ? k.id : null, jenis: 'KOORDINASI', judul: v.judul, tanggal: v.tanggal, isi: { agenda: dariTeks(v.agenda), hasil: dariTeks(v.hasil), akun: akun } }, { form: fm, sukses: 'Hasil koordinasi tersimpan' }).then(m.tutup, function () { }); };
    };
    var cariK = function (id) { return g.koordinasi.filter(function (c) { return c.id === id; })[0]; };
    ctx.aksi('ep-k-baru', function () { form(null); });
    ctx.on('click', '[data-ubah-k]', function (ev, b) { form(cariK(b.dataset.ubahK)); });
    ctx.on('click', '[data-hapus-k]', function (ev, b) { UI.konfirmasi({ judul: 'Hapus hasil koordinasi ini?', ya: 'Hapus', bahaya: true }).then(function (ok) { if (ok) simpan('epss.hapusCatatan', { id: b.dataset.hapusK }, { sukses: 'Dihapus' }).catch(function () { }); }); });
    return '<div class="ep-alat"><span class="redup kecil">Notulen rapat koordinasi EPSS (sheet <b>Hasil Koordinasi</b>).</span>' + (ubah ? '<button class="btn utama k kanan" data-aksi="ep-k-baru">' + I('plus', 'kecil') + 'Pertemuan baru</button>' : '') + '</div>' +
      (isi || '<div class="kartu">' + UI.kosong('data', 'Belum ada hasil koordinasi', 'Catat agenda dan kesepakatan rapat EPSS di sini.') + '</div>');
  },

  /* ---------- Excel semua sub-halaman */
  excel: function (g) {
    var kol = Epss.kolom(g), im = Epss.indMap(), ind = Epss.ind();
    var lke = { nama: 'LKE Penilaian', kolom: ['Kode', 'Domain', 'Aspek', 'Indikator', 'Bobot indikator', 'Bobot efektif'].concat(kol.map(function (k) { return k.nama; })), baris: ind.map(function (x) { var m = im[x.kode]; return [x.kode, m.d.nama, m.a.nama, x.nama, m.i.bobot, Math.round(x.bobotEf * 10000) / 10000].concat(kol.map(function (k) { return g.ind[x.kode].nilai[k.id] || ''; })); }) };
    var ring = { nama: 'Ringkasan', kolom: ['Domain', 'Bobot'].concat(kol.map(function (k) { return k.nama; })), baris: CC.EPSS_KERANGKA.map(function (d, j) { return [d.no + '. ' + d.nama, d.bobot].concat(kol.map(function (k) { return g.hitung[k.id].domain[j].nilai; })); }).concat([['IPS', 1].concat(kol.map(function (k) { return g.hitung[k.id].ips; })), ['Predikat', ''].concat(kol.map(function (k) { return g.hitung[k.id].predikat || ''; }))]) };
    var rekap = { nama: 'Rekap', kolom: ['No', 'Kode', 'Indikator', 'Tingkat (rekap)', 'Rekomendasi teknis', 'Catatan pemeriksaan internal', 'Perbaikan'], baris: ind.map(function (x) { var r = g.ind[x.kode]; return [x.no, x.kode, x.nama, r.tingkat || '', r.rekom, r.catatan, r.perbaikan]; }) };
    var narasi = { nama: 'Narasi Domain', kolom: ['Domain', 'Uraian bukti dukung', 'Kekurangan', 'Rekomendasi'], baris: g.domain.map(function (d) { var k = CC.EPSS_KERANGKA[Number(d.kode) - 1]; return [k ? k.nama : d.kode, (d.isi.uraian || []).join('\n'), (d.isi.kekurangan || []).join('\n'), (d.isi.rekomendasi || []).join('\n')]; }) };
    var bukti = { nama: 'Bukti Dukung', kolom: ['No', 'Kode', 'Indikator', 'Upload', 'Diperiksa', 'Perbaikan selesai', 'Link bukti tambahan', 'Bukti dukung tambahan / perbaikan'], baris: ind.map(function (x) { var r = g.ind[x.kode]; return [x.no, x.kode, x.nama, r.up ? 'Ya' : 'Belum', r.periksa ? 'Ya' : 'Belum', r.perbaikanOk ? 'Ya' : 'Belum', r.link, r.perbaikan]; }) };
    var periksa = { nama: 'Catatan Pemeriksaan', kolom: ['Kode', 'Indikator', 'Lokus', 'Kegiatan', 'Catatan'], baris: g.periksa.map(function (c) { var l = g.lokus.filter(function (x) { return x.id === c.lokus; })[0] || {}; return [c.kode, im[c.kode] ? im[c.kode].i.nama : '', l.nama || c.lokus, l.kegiatan || '', c.isi]; }) };
    var koord = { nama: 'Hasil Koordinasi', kolom: ['Pertemuan', 'Tanggal', 'Bagian', 'No', 'Butir', 'Sub-butir'], baris: [] };
    g.koordinasi.forEach(function (k) { [['Agenda', k.isi.agenda], ['Hasil', k.isi.hasil]].forEach(function (b) { (b[1] || []).forEach(function (x, i) { koord.baris.push([k.judul, k.tanggal, b[0], i + 1, x.t, (x.sub || []).join('\n')]); }); }); (k.isi.akun || []).forEach(function (a) { koord.baris.push([k.judul, k.tanggal, 'Akun Simbatik', '', a.peran + ': ' + a.nama, a.email]); }); });
    Ekspor.excel('Penilaian Mandiri EPSS ' + g.tahun, [ring, lke, rekap, narasi, bukti, periksa, koord]);
  }
};

(function () {
  var def = function (id, judul, sub, isi, cari) {
    Router.daftar(id, { judul: 'Penilaian Mandiri EPSS', induk: 'epss', kerangka: 'daftar', cari: cari || 'Cari indikator…', tanpaCari: !cari,
      sub: function () { return judul + ' · ' + sub; }, muat: Epss.muat, render: Epss.halaman(id, isi) });
  };
  def('epss', 'Ringkasan IPS', 'nilai IPS, indeks domain, dan progres perbaikan', Epss.ringkasan);
  def('epss-lke', 'Penilaian LKE', '38 indikator, bobot, dan tingkat kematangan per lokus', Epss.lke, 'Cari kode atau nama indikator…');
  def('epss-rekap', 'Rekap & Rekomendasi', 'narasi domain dan catatan per indikator', Epss.rekap, 'Cari indikator, rekomendasi, catatan…');
  def('epss-bukti', 'Bukti Dukung & Perbaikan', 'status upload, pemeriksaan, dan perbaikan', Epss.bukti, 'Cari indikator atau perbaikan…');
  def('epss-periksa', 'Catatan Pemeriksaan', 'catatan per indikator per kegiatan statistik', Epss.periksa, 'Cari catatan…');
  def('epss-koordinasi', 'Hasil Koordinasi', 'agenda, kesepakatan, dan akun Simbatik', Epss.koordinasi);
})();
