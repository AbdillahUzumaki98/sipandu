/* hal-geo.js — Data Geospasial: rekap per tahun, komposisi bentuk data (vektor titik/garis/poligon, raster, tabular, 3D),
   katalog data geospasial OPD, formulir input dari daftar data, verifikasi usulan OPD oleh Admin/Super Admin. */
'use strict';

var Geo = {
  WARNA: { TITIK: '#E8573F', GARIS: '#2A78D6', POLIGON: '#16A34A', RASTER: '#D97706', TABULAR: '#7C6FD0', '3D': '#0891B2' },
  GRUP: { Vektor: 'Data vektor: objek digambar sebagai titik, garis, atau poligon berkoordinat.', Raster: 'Grid piksel bernilai, seperti citra satelit dan DEM.', Tabular: 'Tabel atribut/statistik yang terhubung ke wilayah.', '3D': 'Objek dengan panjang, lebar, dan tinggi.' },
  STATUS: { DISETUJUI: ['p-hijau', 'Disetujui', 'checkCircle'], MENUNGGU: ['p-kuning', 'Menunggu verifikasi', 'clock'], DITOLAK: ['p-merah', 'Ditolak', 'xCircle'] },
  petugas: function () { return Sesi.peran('SUPER_ADMIN PIC'); },
  bentuk: function (d, k) { return (d.bentuk || []).filter(function (b) { return b.kode === k; })[0] || { kode: k, nama: k, grup: '', format: [] }; },
  /* ilustrasi mini beranimasi per bentuk data (SVG 64×64) */
  ikon: function (k, uk) {
    var w = Geo.WARNA[k] || '#7C6FD0', s = '<svg class="geo-ik geo-ik-' + k + '" viewBox="0 0 64 64" width="' + (uk || 56) + '" height="' + (uk || 56) + '" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="14" fill="' + w + '14"/>';
    var kisi = '<path d="M2 22H62M2 42H62M22 2V62M42 2V62" stroke="' + w + '22" stroke-width="1"/>';
    if (k === 'TITIK') s += kisi + [[20, 22, 0], [42, 30, .4], [28, 44, .8]].map(function (p) { return '<g class="geo-pin" style="animation-delay:' + p[2] + 's"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="' + w + '" class="geo-denyut" style="animation-delay:' + p[2] + 's"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="' + w + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#fff"/></g>'; }).join('');
    else if (k === 'GARIS') s += kisi + '<path class="geo-garis" d="M8 46 C18 40 20 24 30 26 S44 44 56 16" fill="none" stroke="' + w + '" stroke-width="3.5" stroke-linecap="round"/><path class="geo-garis g2" d="M8 20 L24 30 L36 22 L56 40" fill="none" stroke="' + w + '99" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="2 5"/>';
    else if (k === 'POLIGON') s += kisi + '<path class="geo-poli" d="M12 18 L34 10 L54 22 L50 46 L26 54 L10 38 Z" fill="' + w + '" stroke="' + w + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 10 L30 32 L50 46 M30 32 L10 38" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>';
    else if (k === 'RASTER') { var c = ['#FDE68A', '#FCD34D', '#F59E0B', '#D97706', '#FBBF24', '#B45309']; for (var i = 0; i < 25; i++) s += '<rect class="geo-pix" style="animation-delay:' + ((i * 7) % 25) * 0.08 + 's" x="' + (9 + (i % 5) * 9.4) + '" y="' + (9 + Math.floor(i / 5) * 9.4) + '" width="8.4" height="8.4" rx="1.5" fill="' + c[(i * 3 + Math.floor(i / 5)) % 6] + '"/>'; }
    else if (k === 'TABULAR') s += '<rect x="10" y="12" width="44" height="40" rx="5" fill="#fff" stroke="' + w + '" stroke-width="2"/><rect x="10" y="12" width="44" height="9" rx="4" fill="' + w + '"/>' + [27, 35, 43].map(function (y, i) { return '<rect class="geo-baris" style="animation-delay:' + i * .35 + 's" x="14" y="' + (y - 3) + '" width="36" height="6" rx="2" fill="' + w + '33"/>'; }).join('') + '<path d="M26 21V52M40 21V52" stroke="' + w + '44"/><circle class="geo-denyut" cx="52" cy="50" r="5" fill="' + w + '"/><circle cx="52" cy="50" r="2.5" fill="#fff"/>';
    else if (k === '3D') s += '<g class="geo-apung"><path d="M32 10 L52 21 L32 32 L12 21 Z" fill="' + w + '"/><path d="M12 21 L32 32 L32 54 L12 43 Z" fill="' + w + 'BB"/><path d="M52 21 L32 32 L32 54 L52 43 Z" fill="' + w + '77"/><path d="M22 26 L22 44 M42 26 L42 44" stroke="#fff" stroke-width="1.2" opacity=".6"/></g>';
    return s + '</svg>';
  },
  /* ilustrasi utama: peta beranimasi (garis kontur, jalan, poligon, titik, raster) */
  hero: function () {
    return '<svg class="geo-hero-svg" viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="geoLaut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7F3FF"/><stop offset="1" stop-color="#F3F0FF"/></linearGradient></defs>' +
      '<rect x="4" y="4" width="312" height="192" rx="22" fill="url(#geoLaut)"/>' +
      [30, 50, 70, 90].map(function (r, i) { return '<ellipse class="geo-kontur" style="animation-delay:' + i * .3 + 's" cx="235" cy="70" rx="' + r + '" ry="' + r * .55 + '" fill="none" stroke="#C7D7FE" stroke-width="1.2"/>'; }).join('') +
      '<path class="geo-poli" d="M26 120 L80 92 L130 108 L124 168 L60 178 L30 160 Z" fill="#16A34A" stroke="#16A34A" stroke-width="2"/>' +
      '<g class="geo-rasterpita">' + [0, 1, 2, 3, 4, 5].map(function (i) { return [0, 1, 2].map(function (j) { return '<rect class="geo-pix" style="animation-delay:' + (i + j) * .12 + 's" x="' + (196 + i * 16) + '" y="' + (130 + j * 16) + '" width="14" height="14" rx="3" fill="' + ['#FDE68A', '#FBBF24', '#F59E0B', '#D97706'][(i + j * 2) % 4] + '"/>'; }).join(''); }).join('') + '</g>' +
      '<path class="geo-garis" d="M12 70 C60 60 90 100 150 84 S240 110 308 96" fill="none" stroke="#2A78D6" stroke-width="4" stroke-linecap="round"/>' +
      '<path class="geo-garis g2" d="M150 20 C150 60 170 90 160 130 S150 180 170 196" fill="none" stroke="#60A5FA" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 7"/>' +
      [[70, 60, 0], [180, 50, .5], [110, 140, 1], [250, 64, 1.4]].map(function (p) { return '<g class="geo-jatuh" style="animation-delay:' + p[2] + 's"><circle class="geo-denyut" style="animation-delay:' + p[2] + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="#E8573F"/><path d="M' + p[0] + ' ' + (p[1] + 10) + ' c-7 -8 -10 -12 -10 -17 a10 10 0 0 1 20 0 c0 5 -3 9 -10 17z" fill="#E8573F"/><circle cx="' + p[0] + '" cy="' + (p[1] - 7) + '" r="3.6" fill="#fff"/></g>'; }).join('') +
      '<g class="geo-apung" transform="translate(268 150)"><path d="M0 -14 L14 -6 L0 2 L-14 -6 Z" fill="#0891B2"/><path d="M-14 -6 L0 2 L0 18 L-14 10 Z" fill="#0891B2BB"/><path d="M14 -6 L0 2 L0 18 L14 10 Z" fill="#0891B277"/></g></svg>';
  },
  hitungNaik: function (root) {                              // angka berhitung naik saat halaman tampil
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('[data-hitung]', root).forEach(function (el) {
      var akhir = Number(el.dataset.hitung) || 0, t0 = performance.now(), dur = 700;
      if (!akhir) return;
      var langkah = function (t) { var p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(akhir * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(langkah); };
      requestAnimationFrame(langkah);
    });
  },
  /* ---------- formulir tambah / ubah */
  form: function (d, row) {
    var petugas = Geo.petugas(), r = row || {}, kode = r.kode_opd || (Sesi.me.peran === 'OPD' ? Sesi.me.kode_opd : Sesi.opd !== 'SEMUA' ? Sesi.opd : ''), pilihBentuk = r.bentuk || '';
    var opdSel = Sesi.me.peran === 'OPD' ? '<div class="pill p-lavender" style="justify-self:start">' + I('building') + e(Sesi.me.nama_opd || kode) + '</div>' :
      F.select('opd', 'OPD produsen', kode, [{ v: '', l: '— pilih OPD produsen —' }].concat((Sesi.boot.opd || []).map(function (o) { return { v: o.kode, l: o.nama }; })));
    var isi = '<form class="form geo-form" id="f-geo">' +
      '<section class="usul-bag"><div class="usul-bag-h"><span class="no">1</span><h4>Data sumber' + Tip('Pilih data dari daftar data OPD yang menghasilkan data geospasial ini.') + '</h4></div>' + opdSel +
      '<div class="field"><label>Dari daftar data <span style="color:#DC2626">*</span></label><div class="geo-sumber" data-sumber><div class="cari-mini">' + I('search', 'kecil') + '<input class="input k" placeholder="Cari di daftar data…" data-cari-sumber></div><div class="geo-sumber-daftar" data-sumber-daftar><p class="redup kecil" style="margin:8px 4px">' + (kode ? 'Memuat daftar data…' : 'Pilih OPD produsen terlebih dahulu.') + '</p></div><input type="hidden" name="id_data" value="' + e(r.id_data || '') + '"></div></div></section>' +
      '<section class="usul-bag"><div class="usul-bag-h"><span class="no">2</span><h4>Data geospasial yang dihasilkan</h4></div>' +
      '<div class="grid g2" style="gap:14px;grid-template-columns:minmax(0,3fr) minmax(0,1fr)">' + F.input('nama', 'Nama data geospasial', r.nama || '', { wajib: true, ph: 'mis. Lokasi Sekolah, Jaringan Jalan Kabupaten' }) + F.input('tahun', 'Tahun', r.tahun || d.tahunData, { tipe: 'number', wajib: true }) + '</div></section>' +
      '<section class="usul-bag"><div class="usul-bag-h"><span class="no">3</span><h4>Bentuk data</h4></div><div class="geo-pilih-bentuk" role="radiogroup">' +
      (d.bentuk || []).map(function (b) { return '<button type="button" role="radio" aria-checked="' + (b.kode === pilihBentuk) + '" class="geo-bentuk-k' + (b.kode === pilihBentuk ? ' aktif' : '') + '" data-bentuk="' + b.kode + '" style="--w:' + Geo.WARNA[b.kode] + '">' + Geo.ikon(b.kode, 46) + '<span><small>' + e(b.grup) + '</small><b>' + e(b.nama) + '</b><em>' + e(b.contoh) + '</em></span></button>'; }).join('') +
      '<input type="hidden" name="bentuk" value="' + e(pilihBentuk) + '"></div>' +
      '<div class="field" data-format-wadah><label>Format berkas</label><div class="chips" data-format-chip></div><input class="input" name="format" value="' + e(r.format || '') + '" placeholder="mis. Shapefile (.shp), GeoJSON, GeoTIFF (.tif)"></div>' +
      F.area('keterangan', 'Keterangan (opsional)', r.keterangan || '', { baris: 2, ph: 'mis. skala 1:5.000, sumber survei lapangan 2026' }) + '</section>' +
      '<div class="usul-peringatan" style="background:#F4F8E3;color:#3F4A00">' + I('info') + '<span>' + (petugas ? 'Akun Admin/Super Admin: data <b>langsung tercatat</b> sebagai disetujui.' : 'Akun Pengelola Data: data menjadi <b>usulan</b> dan tampil setelah diverifikasi Admin/Super Admin (mereka menerima notifikasi).') + '</span></div></form>';
    var m = UI.modal({ judul: row ? 'Ubah Data Geospasial' : 'Tambah Data Geospasial', ikon: 'map', warna: 'mint', lebar: true, isi: isi, tanpaFokus: true,
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I(petugas ? 'save' : 'send') + (petugas ? 'Simpan' : 'Ajukan usulan') + '</button>' });
    var el = m.el, fm = $('#f-geo', el), sumber = [];
    var gambarSumber = function () {
      var q = ($('[data-cari-sumber]', el).value || '').toLowerCase(), v = $('[name=id_data]', fm).value, w = $('[data-sumber-daftar]', el);
      var cocok = sumber.filter(function (x) { return !q || (x.no + ' ' + x.nama).toLowerCase().indexOf(q) >= 0; });
      w.innerHTML = cocok.length ? cocok.slice(0, 200).map(function (x) { return '<button type="button" class="geo-src' + (x.id === v ? ' aktif' : '') + '" data-src="' + e(x.id) + '"><span class="no">' + e(x.no || '·') + '</span><span>' + e(x.nama) + '</span>' + (x.id === v ? I('checkCircle', 'kecil') : '') + '</button>'; }).join('') + (cocok.length > 200 ? '<p class="redup kecil" style="margin:6px 4px">' + (cocok.length - 200) + ' data lain, persempit pencarian.</p>' : '')
        : '<p class="redup kecil" style="margin:8px 4px">' + (sumber.length ? 'Tidak ada yang cocok.' : (Sesi.me.peran === 'OPD' || ($('[name=opd]', fm) || {}).value) ? 'Daftar data OPD ini kosong.' : 'Pilih OPD produsen terlebih dahulu.') + '</p>';
      var pilih = sumber.filter(function (x) { return x.id === v; })[0]; if (pilih) { var a = $('.geo-src.aktif', w); if (a && !q) a.scrollIntoView({ block: 'nearest' }); }
    };
    var muatSumber = function (k) {
      sumber = []; if (!k) return gambarSumber();
      $('[data-sumber-daftar]', el).innerHTML = '<p class="redup kecil" style="margin:8px 4px">Memuat daftar data…</p>';
      T('geo.sumber', { opd: k }).then(function (r2) { sumber = r2.rows; gambarSumber(); }, function (er) { UI.galat(er); });
    };
    var pasangFormat = function () {
      var b = Geo.bentuk(d, $('[name=bentuk]', fm).value), cw = $('[data-format-chip]', el), now = $('[name=format]', fm).value;
      cw.innerHTML = (b.format || []).map(function (f) { return '<button type="button" class="chip k' + (f === now ? ' aktif' : '') + '" data-fmt="' + e(f) + '">' + e(f) + '</button>'; }).join('');
    };
    pasangFormat(); muatSumber(kode);
    var opdIn = $('[name=opd]', fm); if (opdIn) opdIn.onchange = function () { $('[name=id_data]', fm).value = ''; muatSumber(opdIn.value); };
    $('[data-cari-sumber]', el).addEventListener('input', gambarSumber);
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-src],[data-bentuk],[data-fmt]'); if (!t) return;
      if (t.dataset.src) { $('[name=id_data]', fm).value = t.dataset.src; gambarSumber(); var nm = $('[name=nama]', fm); if (!nm.value.trim()) nm.focus(); }
      else if (t.dataset.bentuk) { $('[name=bentuk]', fm).value = t.dataset.bentuk; $$('[data-bentuk]', el).forEach(function (x) { var on = x === t; x.classList.toggle('aktif', on); x.setAttribute('aria-checked', on); }); pasangFormat(); }
      else { $('[name=format]', fm).value = t.dataset.fmt; $$('[data-fmt]', el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); }
    });
    $('[data-ok]', el).onclick = function () {
      var v = UI.bacaForm(fm), g = {}, k2 = Sesi.me.peran === 'OPD' ? Sesi.me.kode_opd : v.opd;
      if (!k2) g.opd = 'Pilih OPD produsen.';
      if (!v.id_data) g.id_data = 'Pilih data dari daftar data.';
      if (!String(v.nama || '').trim()) g.nama = 'Isi nama data geospasial.';
      if (!v.bentuk) g.bentuk = 'Pilih bentuk data.';
      if (Object.keys(g).length) { UI.tandaiGalat(fm, g); if (!v.id_data) $('[data-sumber]', el).classList.add('galat'); if (!v.bentuk) UI.toast('peringatan', 'Bentuk data', 'Pilih salah satu bentuk data.'); return; }
      simpan('geo.simpan', { id: r.id || '', opd: k2, id_data: v.id_data, nama: v.nama.trim(), tahun: v.tahun, bentuk: v.bentuk, format: v.format, keterangan: v.keterangan },
        { form: fm, popup: true, sukses: petugas ? 'Data geospasial tersimpan' : 'Usulan data geospasial diajukan', teks: petugas ? v.nama : 'Menunggu verifikasi Admin/Super Admin.' })
        .then(function () { m.tutup(); }, function () { });
    };
  },
  putus: function (rows, setuju) {
    var satu = rows.length === 1;
    UI.konfirmasi({ judul: setuju ? (satu ? 'Setujui data geospasial?' : 'Setujui ' + rows.length + ' usulan?') : 'Tolak usulan?', jenis: setuju ? 'sukses' : 'galat', ikon: setuju ? 'checkCircle' : 'xCircle', html: true,
      teks: satu ? '<b>' + e(rows[0].nama) + '</b><br>' + e(rows[0].opd) : rows.length + ' data geospasial dari OPD.',
      tambahan: '<div class="field" style="text-align:left;width:100%"><label>' + (setuju ? 'Catatan (opsional)' : 'Alasan penolakan (wajib)') + '</label><textarea class="textarea" rows="2" data-catatan></textarea></div>',
      ya: setuju ? 'Setujui' : 'Tolak', bahaya: !setuju, ambil: function (el) { return { catatan: $('[data-catatan]', el).value.trim() }; } })
      .then(function (r) {
        if (!r) return;
        if (!setuju && !r.catatan) return UI.toast('peringatan', 'Alasan wajib diisi', 'Tulis alasan agar OPD dapat memperbaiki.');
        simpan('geo.verifikasi', { ids: rows.map(function (x) { return x.id; }), keputusan: setuju ? 'SETUJU' : 'TOLAK', catatan: r.catatan }, { sukses: setuju ? 'Usulan disetujui' : 'Usulan ditolak', teks: 'OPD menerima pemberitahuan.' });
      });
  },
  edukasi: function (d) {
    var grup = ['Vektor', 'Raster', 'Tabular', '3D'];
    return '<details class="kartu geo-edu"' + (d.rows.length ? '' : ' open') + '><summary><div class="chip-ikon sky">' + I('help') + '</div><div style="flex:1"><h3>Kenali bentuk data geospasial</h3><div class="sub">Vektor (titik, garis, poligon), raster, tabular, dan tiga dimensi beserta contohnya</div></div>' + I('chevD') + '</summary>' +
      '<div class="geo-edu-isi">' + grup.map(function (g) {
        var bs = (d.bentuk || []).filter(function (b) { return b.grup === g; });
        return '<div class="geo-edu-grup"><div class="geo-edu-h"><b>' + (g === '3D' ? 'Data Tiga Dimensi (3D)' : 'Data ' + g) + '</b><span>' + e(Geo.GRUP[g]) + '</span></div><div class="geo-edu-kartu">' +
          bs.map(function (b) { return '<div class="geo-edu-k" style="--w:' + Geo.WARNA[b.kode] + '">' + Geo.ikon(b.kode, 64) + '<div><b>' + e(b.nama) + '</b><p>' + e(b.ket) + '</p><small><b>Contoh:</b> ' + e(b.contoh) + '</small><small><b>Format:</b> ' + e((b.format || []).join(', ')) + '</small></div></div>'; }).join('') + '</div></div>';
      }).join('') +
      '<div class="geo-edu-contoh"><div class="kecil tebal" style="margin-bottom:6px">Contoh pemetaan daftar data → data geospasial</div><div class="tabel-wrap"><table class="tabel"><thead><tr><th>No.</th><th>Nama data</th><th>OPD pengampu (contoh)</th><th>Bentuk data</th></tr></thead><tbody>' +
      [['Lokasi Sekolah', 'Dinas Pendidikan', 'TITIK'], ['Batas Administrasi Desa', 'Bagian Pemerintahan', 'POLIGON'], ['Jaringan Jalan Kabupaten', 'Dinas PUPR', 'GARIS'], ['Lokasi Puskesmas', 'Dinas Kesehatan', 'TITIK'],
        ['Jaringan Irigasi', 'Dinas PUPR', 'GARIS'], ['Peta Penggunaan Lahan', 'OPD terkait', 'POLIGON'], ['Citra Satelit Kabupaten Kediri', 'BIG / sumber penyedia', 'RASTER'], ['Peta Ketinggian Wilayah (DEM)', 'BIG / sumber penyedia', 'RASTER']]
        .map(function (x, i) { return '<tr><td class="tnum">' + (i + 1) + '</td><td>' + e(x[0]) + '</td><td>' + e(x[1]) + '</td><td>' + Geo.lencana(d, x[2]) + '</td></tr>'; }).join('') + '</tbody></table></div></div></div></details>';
  },
  lencana: function (d, k) { var b = Geo.bentuk(d, k); return '<span class="geo-lencana" style="--w:' + (Geo.WARNA[k] || '#888') + '">' + Geo.ikon(k, 22) + (b.grup === 'Vektor' ? 'Vektor · ' + e(b.nama.replace(/\s*\(.*\)/, '')) : e(b.grup === '3D' ? '3D' : b.grup)) + '</span>'; }
};

Router.daftar('geo', {
  judul: 'Data Geospasial', sub: function () { var o = Sesi.opdObj(); return 'Rekap dan katalog data geospasial per tahun' + (Sesi.me.peran !== 'OPD' && o ? ' · <b>' + e(o.nama) + '</b>' : Sesi.me.peran !== 'OPD' ? ' · semua OPD' : ''); },
  cari: 'Cari data geospasial…', kerangka: 'daftar',
  muat: function () { return [['geo.list', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, petugas = Geo.petugas(), tulis = Sesi.bisaTulis(), q = String(st.cari || '').toLowerCase(), semua = d.opd === 'SEMUA';
    if (ctx.q && ctx.q.f && st.fQ !== ctx.q.f) { st.fs = ctx.q.f; st.fQ = ctx.q.f; }
    var th = st.th && d.tahun.indexOf(st.th) >= 0 ? st.th : d.tahunData; st.th = th;
    var fb = st.fb || '', fs = st.fs || 'SEMUA';
    var thRows = d.rows.filter(function (x) { return String(x.tahun) === th; }), aktif = thRows.filter(function (x) { return x.status !== 'DITOLAK'; });
    var menunggu = thRows.filter(function (x) { return x.status === 'MENUNGGU'; });
    var rows = thRows.filter(function (x) { return (!fb || x.bentuk === fb) && (fs === 'SEMUA' || x.status === fs) && (!q || (x.nama + ' ' + x.nama_data + ' ' + x.opd + ' ' + x.format).toLowerCase().indexOf(q) >= 0); });
    var nOpd = Object.keys(aktif.reduce(function (m, x) { m[x.kode_opd] = 1; return m; }, {})).length;
    var nGrup = function (g) { return aktif.filter(function (x) { return Geo.bentuk(d, x.bentuk).grup === g; }).length; };
    var hero = '<div class="kartu geo-hero"><div class="geo-hero-teks"><span class="pill p-lavender">' + I('globe', 'kecil') + 'Satu Data Geospasial Kabupaten Kediri</span>' +
      '<h2><span data-hitung="' + aktif.length + '">' + aktif.length + '</span> data geospasial <em>' + e(th) + '</em></h2><p class="redup">dihasilkan <b>' + nOpd + '</b> OPD produsen' + (menunggu.length ? ' · <b>' + menunggu.length + '</b> usulan menunggu verifikasi' : '') + '. Setiap data geospasial berasal dari satu data di daftar data OPD.</p>' +
      '<div class="geo-tahun" role="tablist" aria-label="Tahun">' + d.tahun.map(function (t) { return '<button role="tab" aria-selected="' + (t === th) + '" class="' + (t === th ? 'aktif' : '') + '" data-th="' + t + '">' + t + '</button>'; }).join('') + '</div>' +
      '<div class="baris" style="margin-top:14px">' + (tulis ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + (petugas ? 'Tambah data geospasial' : 'Usulkan data geospasial') + '</button>' : '') + (petugas && menunggu.length ? '<button class="btn" data-f-status="MENUNGGU">' + I('clock') + 'Verifikasi ' + menunggu.length + ' usulan</button>' : '') + '</div></div>' +
      '<div class="geo-hero-gbr">' + Geo.hero() + '</div></div>';
    var kpi = '<div class="geo-kpi">' + [['Vektor', 'map', '#16A34A'], ['Raster', 'grid', '#D97706'], ['Tabular', 'sheet', '#7C6FD0'], ['3D', 'layers', '#0891B2']].map(function (x, i) {
      return '<div class="kartu geo-kpi-k" style="--w:' + x[2] + ';animation-delay:' + i * 80 + 'ms"><span class="geo-kpi-ik">' + I(x[1]) + '</span><div><b data-hitung="' + nGrup(x[0]) + '">' + nGrup(x[0]) + '</b><span>Data ' + (x[0] === '3D' ? 'tiga dimensi' : x[0].toLowerCase()) + '</span></div></div>';
    }).join('') + '</div>';
    var maks = Math.max.apply(null, d.perTahun.map(function (t) { return t.total; }).concat([1]));
    var rekap = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lime">' + I('chart') + '</div><div><h3>Rekap per tahun</h3><div class="sub">Klik batang untuk melihat tahun itu</div></div></div><div class="geo-tahun-bar">' +
      d.perTahun.map(function (t, i) { return '<button class="' + (t.tahun === th ? 'aktif' : '') + '" data-th="' + t.tahun + '" title="' + e(t.tahun + ': ' + t.total + ' data, ' + t.opd + ' OPD') + '"><b>' + t.total + '</b><i style="--h:' + Math.max(4, Math.round(t.total / maks * 100)) + '%;animation-delay:' + i * 90 + 'ms"></i><span>' + t.tahun + '</span><small>' + t.opd + ' OPD</small></button>'; }).join('') + '</div></div>';
    var totalB = aktif.length || 1;
    var komposisi = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('layers') + '</div><div style="flex:1"><h3>Komposisi bentuk data ' + e(th) + '</h3><div class="sub">Klik kartu untuk menyaring daftar</div></div>' + (fb ? '<button class="btn hantu k" data-fb="">' + I('x', 'kecil') + 'Semua bentuk</button>' : '') + '</div><div class="geo-bentuk-grid">' +
      d.bentuk.map(function (b, i) { var n = aktif.filter(function (x) { return x.bentuk === b.kode; }).length; return '<button class="geo-bentuk' + (fb === b.kode ? ' aktif' : '') + '" data-fb="' + (fb === b.kode ? '' : b.kode) + '" style="--w:' + Geo.WARNA[b.kode] + ';animation-delay:' + i * 70 + 'ms">' + Geo.ikon(b.kode, 52) + '<span class="gb-teks"><small>' + e(b.grup) + '</small><b>' + e(b.nama) + '</b><i><em style="width:' + Math.round(n / totalB * 100) + '%"></em></i></span><span class="gb-n">' + n + '</span></button>'; }).join('') + '</div></div>';
    var perOpd = {}; aktif.forEach(function (x) { (perOpd[x.kode_opd] = perOpd[x.kode_opd] || { n: 0, nama: x.singkatan, kode: x.kode_opd, b: {} }).n++; perOpd[x.kode_opd].b[x.bentuk] = 1; });
    var daftarOpd = Object.keys(perOpd).map(function (k) { return perOpd[k]; }).sort(function (a, b) { return b.n - a.n; }), maksO = daftarOpd.length ? daftarOpd[0].n : 1;
    var kartuOpd = semua ? '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('building') + '</div><div><h3>OPD produsen</h3><div class="sub">' + daftarOpd.length + ' OPD menghasilkan data geospasial ' + e(th) + '</div></div></div>' +
      (daftarOpd.length ? '<div class="geo-opd">' + daftarOpd.slice(0, 10).map(function (o, i) { return '<div class="geo-opd-r"><span class="nm">' + e(o.nama) + '</span><span class="br"><i style="width:' + Math.round(o.n / maksO * 100) + '%;animation-delay:' + i * 60 + 'ms"></i></span><span class="tt">' + Object.keys(o.b).map(function (b) { return '<i style="background:' + Geo.WARNA[b] + '" title="' + e(Geo.bentuk(d, b).nama) + '"></i>'; }).join('') + '</span><b>' + o.n + '</b></div>'; }).join('') + '</div>' : UI.kosong('data', 'Belum ada OPD produsen', '')) + '</div>' : '';
    var hl = Hal.potong(rows, st, 'halGeo', { ukuran: [10, 25, 50, 100], simpan: 'sipandu_per_geo', bawaan: 10 });
    var chipS = function (k, l, n) { return '<button class="chip' + (fs === k ? ' aktif' : '') + '" data-f-status="' + k + '">' + l + ' <span class="n">(' + n + ')</span></button>'; };
    var tabel = '<div class="kartu" style="padding:0;overflow:hidden"><div class="baris" style="padding:16px 18px"><h3 style="margin:0;flex:1;min-width:200px">Katalog data geospasial ' + e(th) + (fb ? ' · ' + e(Geo.bentuk(d, fb).nama) : '') + '</h3><div class="chips">' +
      chipS('SEMUA', 'Semua', thRows.length) + chipS('DISETUJUI', 'Disetujui', thRows.filter(function (x) { return x.status === 'DISETUJUI'; }).length) + chipS('MENUNGGU', 'Menunggu', menunggu.length) + chipS('DITOLAK', 'Ditolak', thRows.filter(function (x) { return x.status === 'DITOLAK'; }).length) + '</div>' +
      (petugas && fs === 'MENUNGGU' && rows.length ? '<button class="btn k" style="background:#DCFCE7;color:#166534;border-color:#BBF7D0" data-aksi="setujui-semua">' + I('checkCheck') + 'Setujui semua (' + rows.length + ')</button>' : '') + '</div>' +
      '<div class="tabel-wrap"><table class="tabel kartu-hp geo-tabel"><thead><tr><th>Data geospasial</th>' + (semua ? '<th>OPD produsen</th>' : '') + '<th>Bentuk</th><th>Format</th><th>Status</th><th style="width:150px;text-align:right">Aksi</th></tr></thead><tbody>' +
      (hl.rows.length ? hl.rows.map(function (x) {
        var st2 = Geo.STATUS[x.status] || Geo.STATUS.DISETUJUI, bolehUbah = tulis && (petugas || x.status !== 'DISETUJUI');
        return '<tr data-sorot="' + x.id + '"' + (x.usul_hapus ? ' class="geo-usul-hapus"' : '') + '><td><div class="nama-data"><b>' + e(x.nama) + '</b><small>' + I('database', 'kecil') + ' dari daftar data: ' + e(x.nama_data || '-') + '</small>' + (x.catatan_verifikator && x.status === 'DITOLAK' ? '<small style="color:#991B1B">' + I('info', 'kecil') + ' ' + e(x.catatan_verifikator) + '</small>' : '') +
          (x.usul_hapus ? '<small style="color:#991B1B">' + I('trash', 'kecil') + ' Diusulkan dihapus: ' + e(x.usul_hapus) + (petugas ? ' <button class="tautan" data-putus-hapus="' + x.id + '">Tinjau</button>' : '') + '</small>' : '') + '</div></td>' +
          (semua ? '<td data-l="OPD">' + e(x.singkatan) + '</td>' : '') + '<td data-l="Bentuk">' + Geo.lencana(d, x.bentuk) + '</td><td data-l="Format" class="kecil">' + e(x.format || '-') + '</td>' +
          '<td data-l="Status"><span class="pill k ' + st2[0] + '" title="' + e((x.verifikator_nama ? 'oleh ' + x.verifikator_nama : 'diajukan ' + (x.pengaju_nama || '')) + '') + '">' + I(st2[2], 'kecil') + st2[1] + '</span></td>' +
          '<td class="aksi-sel" style="text-align:right;white-space:nowrap">' + (petugas && x.status === 'MENUNGGU' ? '<button class="btn hantu ikon k" style="color:#16A34A" data-setuju="' + x.id + '" aria-label="Setujui" data-tip="Setujui">' + I('checkCircle') + '</button><button class="btn hantu ikon k" style="color:#991B1B" data-tolak="' + x.id + '" aria-label="Tolak" data-tip="Tolak">' + I('xCircle') + '</button>' : '') +
          (bolehUbah ? '<button class="btn hantu ikon k" data-ubah-geo="' + x.id + '" aria-label="Ubah" data-tip="Ubah">' + I('pencil') + '</button>' : '') +
          (tulis ? '<button class="btn hantu ikon k kak-trash" data-hapus-geo="' + x.id + '" aria-label="Hapus" data-tip="' + (petugas ? 'Hapus' : x.status === 'MENUNGGU' ? 'Batalkan usulan' : 'Usulkan hapus') + '">' + I('trash') + '</button>' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="6">' + UI.kosong('data', thRows.length ? 'Tidak ada yang cocok' : 'Belum ada data geospasial ' + th, thRows.length ? 'Ubah filter atau kata pencarian.' : 'Tambahkan data geospasial yang dihasilkan dari daftar data OPD.', tulis && !thRows.length ? '<button class="btn utama" data-aksi="tambah">' + I('plus') + 'Tambah data geospasial</button>' : '') + '</td></tr>') +
      '</tbody></table></div><div style="padding:0 16px">' + Hal.kaki(hl, 'data geospasial') + '</div></div>';

    var cari = function (id) { return d.rows.filter(function (x) { return x.id === id; })[0]; };
    Hal.pasang(ctx, st);
    ctx.on('click', '[data-th]', function (ev, b) { st.th = b.dataset.th; st.halGeo = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-fb]', function (ev, b) { st.fb = b.dataset.fb; st.halGeo = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-f-status]', function (ev, b) { st.fs = b.dataset.fStatus; st.halGeo = 1; Router.segarkanDiam(); });
    ctx.aksi('tambah', function () { Geo.form(d, null); });
    ctx.aksi('setujui-semua', function () { Geo.putus(rows.filter(function (x) { return x.status === 'MENUNGGU'; }), true); });
    ctx.on('click', '[data-setuju]', function (ev, b) { Geo.putus([cari(b.dataset.setuju)], true); });
    ctx.on('click', '[data-tolak]', function (ev, b) { Geo.putus([cari(b.dataset.tolak)], false); });
    ctx.on('click', '[data-ubah-geo]', function (ev, b) { Geo.form(d, cari(b.dataset.ubahGeo)); });
    ctx.on('click', '[data-hapus-geo]', function (ev, b) {
      var x = cari(b.dataset.hapusGeo);
      if (!petugas && x.status === 'MENUNGGU') return UI.konfirmasi({ judul: 'Batalkan usulan?', teks: '"' + x.nama + '" belum diverifikasi dan akan dihapus.', ya: 'Hapus', bahaya: true, ikon: 'trash' }).then(function (y) { if (y) simpan('geo.hapus', { id: x.id }, { sukses: 'Usulan dihapus' }); });
      HapusUsul.klik({ pre: 'geo', id: x.id, judul: x.nama, label: 'data geospasial', usul: x.usul_hapus, oleh: x.usul_hapus_oleh, ts: x.usul_hapus_ts });
    });
    ctx.on('click', '[data-putus-hapus]', function (ev, b) { var x = cari(b.dataset.putusHapus); HapusUsul.putuskan({ pre: 'geo', id: x.id, judul: x.nama, label: 'data geospasial', usul: x.usul_hapus, oleh: x.usul_hapus_oleh, ts: x.usul_hapus_ts }); });
    var awal = !st.sudah;
    ctx.nanti(function () { if (awal) Geo.hitungNaik(ctx.el); st.sudah = true; });
    return '<div class="geo' + (awal ? ' awal' : '') + '">' + hero + kpi + '<div class="geo-dua">' + rekap + komposisi + '</div>' + kartuOpd + tabel + Geo.edukasi(d) + '</div>';
  }
});
