/* demo.js — Mode demo: logika bisnis yang SAMA dengan server (js/logika.js) dijalankan di peramban dengan database tiruan di localStorage.
   Aktif otomatis bila js/config.js belum berisi GAS_API_URL. Hanya untuk mencoba tampilan & alur; tidak ada WhatsApp/PDF Drive sungguhan. */
'use strict';
var Demo = (function () {
  var KUNCI = 'sipandu_demo_v1', VERSI_DB = 5;
  var db = {}, idx = {}, kv = {}, rev = {}, seq = {}, nq = 0, rahasia = 'demo-rahasia-lokal';
  var akun = [
    { username: 'admin', password: 'admin123', label: 'Super Admin', ikon: 'shield' },
    { username: 'pic', password: 'pic12345', label: 'PIC / Petugas', ikon: 'users' },
    { username: 'pimpinan', password: 'pimpin123', label: 'Pimpinan', ikon: 'chart' },
    { username: 'diskominfo', password: 'opd12345', label: 'Pengelola Data Diskominfo', ikon: 'database' }
  ];
  /* hash sederhana (FNV-1a 2x) — cukup untuk demo lokal, BUKAN untuk produksi */
  function hash(s) { s = String(s); var a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995; for (var i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); b ^= s.charCodeAt(i) * 31; b = Math.imul(b, 2246822507); } return ('0000000' + (a >>> 0).toString(16)).slice(-8) + ('0000000' + (b >>> 0).toString(16)).slice(-8); }
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }
  function acak(n, huruf) { var s = ''; while (s.length < n) s += huruf.charAt(Math.floor(Math.random() * huruf.length)); return s; }
  function kunciKol(t) { return CC.SKEMA[t][0]; }
  function reindeks(t) { var k = kunciKol(t); idx[t] = {}; (db[t] || []).forEach(function (r, i) { idx[t][r[k]] = i; }); }
  var simpanTunda = null;
  function simpan() { clearTimeout(simpanTunda); simpanTunda = setTimeout(function () { try { localStorage.setItem(KUNCI, JSON.stringify({ v: VERSI_DB, db: db, rev: rev, seq: seq })); } catch (x) { } }, 300); }
  var dbApi = {
    all: function (t) { return db[t] || []; },
    get: function (t, k) { if (k === undefined || k === null || k === '') return null; if (!idx[t]) reindeks(t); var i = idx[t][k]; return i === undefined ? null : db[t][i]; },
    insert: function (t, rows) { db[t] = db[t] || []; rows.forEach(function (r) { var o = {}; CC.SKEMA[t].forEach(function (c) { o[c] = r[c] === undefined || r[c] === null ? '' : String(r[c]); }); db[t].push(o); }); reindeks(t); },
    update: function (t, k, patch) { var r = dbApi.get(t, k); if (!r) throw new Error('Baris ' + k + ' tidak ada di ' + t); Object.keys(patch).forEach(function (c) { if (patch[c] !== undefined) r[c] = String(patch[c]); }); },
    append: function (t, rows) { dbApi.insert(t, rows); },
    tail: function (t, n) { return (db[t] || []).slice(-n); }
  };
  function berkasDemo() { try { return JSON.parse(localStorage.getItem('sipandu_demo_berkas') || '{}'); } catch (x) { return {}; } }
  function pasangEnv() {
    CC.env = {
      db: dbApi, now: function () { return new Date(); }, uuid: uuid, demo: true,
      hmac: function (s) { return hash(rahasia + '|' + s) + hash(s + '|' + rahasia); },
      hashPass: function (p, salt) { return hash(p + '|' + salt) + hash(salt + '|' + p); },
      kodeAcak: function (n) { return acak(n, '0123456789'); }, sandiAcak: function (n) { return acak(n - 2, 'abcdefghjkmnpqrstuvwxyz') + acak(2, '23456789'); },
      b64u: function (s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
      unb64u: function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); },
      lock: function (fn) { var cad = JSON.stringify(db); try { var r = fn(); simpan(); return r; } catch (er) { db = JSON.parse(cad); idx = {}; throw er; } },
      kv: { get: function (k) { var x = kv[k]; return x && x.t > Date.now() ? x.v : null; }, put: function (k, v, ttl) { kv[k] = { v: v, t: Date.now() + (ttl || 300) * 1000 }; }, remove: function (k) { delete kv[k]; } },
      revAt: function (u) { return rev[u] || 0; }, setRev: function (u) { rev[u] = Date.now() + 1; },
      seq: function (n) { seq[n] = (seq[n] || 0) + 1; return seq[n]; }, darurat: function () { return false; }, antreBaru: function () { nq++; },
      waPengirim: function () { return '081234567890'; },
      berkasSimpan: function (dataUrl) { var b = berkasDemo(), id = 'brk-' + uuid().slice(0, 12); b[id] = dataUrl; try { localStorage.setItem('sipandu_demo_berkas', JSON.stringify(b)); } catch (x) { throw CC.galat('VALIDATION', 'Penyimpanan browser penuh (mode demo).'); } return id; },
      berkasAmbil: function (id) { var d = berkasDemo()[id]; if (!d) throw CC.galat('NOT_FOUND', 'Berkas tanda tangan tidak ditemukan.'); return d; },
      berkasHapus: function (id) { var b = berkasDemo(); delete b[id]; try { localStorage.setItem('sipandu_demo_berkas', JSON.stringify(b)); } catch (x) { } },
      fonnteInfo: function () { return { ada: false, samar: '', device: '', cek: 'Mode demo — WhatsApp tidak dikirim' }; }
    };
  }
  /* aksi khusus server → tiruan */
  function pasangAksiTiruan() {
    var tolak = function (pesan) { return function () { throw CC.galat('VALIDATION', pesan); }; };
    CC.A['notif.kuras'] = { publik: true, sendiri: true, fn: function () {
      var n = 0;
      (db.ANTRIAN_NOTIF || []).forEach(function (r) {
        if (r.status !== 'Antri') return;
        if (r.kanal === 'PDF_BA') { var b = dbApi.get('BERITA_ACARA', r.ref_id); if (b) b.kirim_wa = 'DEMO'; r.respon = 'Mode demo: gunakan Pratinjau → Simpan PDF'; }
        else r.respon = 'Mode demo: tidak dikirim';
        r.status = 'Terkirim'; r.dikirim = CC.ts(); n++;
      });
      simpan(); return { diproses: n };
    } };
    CC.A['admin.antrean'] = { peran: R_ADMIN, sendiri: true, fn: function () {
      var rows = db.ANTRIAN_NOTIF || [], ringkas = { Antri: 0, Kirim: 0, Terkirim: 0, Gagal: 0 }, blast = {};
      rows.forEach(function (r) { if (ringkas[r.status] !== undefined) ringkas[r.status]++; if (r.blast_id) { var b = blast[r.blast_id] = blast[r.blast_id] || { Antri: 0, Kirim: 0, Terkirim: 0, Gagal: 0 }; b[r.status]++; } });
      return { ringkas: ringkas, blast: blast, rows: rows.slice(-40).reverse().map(function (r) { return { id: r.id, kanal: r.kanal, tujuan: CC.samarHp(r.tujuan), nama: r.nama, event: r.event, status: r.status, respon: r.respon, dibuat: r.dibuat }; }), fonnte: CC.env.fonnteInfo(), pemicu: true };
    } };
    CC.A['admin.antreanProses'] = { peran: R_ADMIN, sendiri: true, fn: function () { return CC.A['notif.kuras'].fn(); } };
    CC.A['admin.fonnteSimpan'] = { peran: R_ADMIN, sendiri: true, fn: tolak('Mode demo: token WhatsApp Gateway disimpan di Script Properties setelah backend Apps Script terpasang.') };
    CC.A['admin.fonnteTes'] = { peran: R_ADMIN, sendiri: true, fn: tolak('Mode demo: test koneksi WhatsApp Gateway tersedia setelah backend terpasang.') };
    CC.A['admin.cekWA'] = { peran: R_ADMIN, sendiri: true, fn: function () {
      var h = { dicek: 0, terdaftar: 0, tidak: 0 };
      (db.PENGGUNA || []).forEach(function (u) { if (u.aktif === 'YA' && CC.hpValid(u.no_hp) && !u.status_wa) { u.status_wa = 'Terdaftar'; u.cek_wa = CC.ts(); h.dicek++; h.terdaftar++; } });
      simpan(); return h;
    } };
    CC.A['admin.cacheBersih'] = { peran: R_ADMIN, sendiri: true, fn: function () { return { ok: true }; } };
    CC.A['admin.migrasiPindai'] = CC.A['admin.migrasiJalankan'] = { peran: R_ADMIN, sendiri: true, fn: tolak('Mode demo: migrasi membaca spreadsheet "2027 DAFTAR DATA" setelah backend Apps Script terpasang.') };
  }
  /* meniru doPost: batch, _sesudah, ms, v, nq */
  function proses(req) {
    var t0 = Date.now(); nq = 0;
    var jalan = function (r) { return JSON.parse(JSON.stringify(CC.handle(r))); };
    var res;
    if (req.action === 'batch') {
      res = { ok: true, data: ((req.payload || {}).calls || []).slice(0, 10).map(function (c) { var a = CC.A[c.action]; if (!a || a.tulis || a.sendiri) return { ok: false, error: { code: 'VALIDATION', message: 'Batch hanya untuk aksi baca.' } }; return jalan({ action: c.action, token: req.token, payload: c.payload || {} }); }) };
    } else {
      var ses = req.payload && req.payload._sesudah; if (ses) delete req.payload._sesudah;
      res = jalan(req);
      if (res.ok && ses) { var tok = res.tokenBaru || (res.data && res.data.token) || req.token; res.sesudah = ses.slice(0, 6).map(function (c) { var a = CC.A[c[0]]; if (!a || a.tulis || a.sendiri) return { ok: false, error: { code: 'VALIDATION', message: '_sesudah hanya untuk aksi baca.' } }; return jalan({ action: c[0], token: tok, payload: c[1] || {} }); }); }
    }
    res.ms = Date.now() - t0; res.v = CC.APP.versi; if (nq) res.nq = nq;
    return res;
  }
  function kirim(req) { var r = proses(JSON.parse(JSON.stringify(req))); return new Promise(function (ok) { setTimeout(function () { ok(r); }, 80 + Math.random() * 60); }); }

  /* ---------- data contoh (nama indikator umum; bukan data resmi) */
  var CONTOH = {
    DISKOMINFO: ['Indeks Sistem Pemerintahan Berbasis Elektronik (SPBE)', 'Indeks Pemerintah Digital', 'Persentase OPD Terhubung Jaringan Intra Pemerintah', 'Jumlah Aplikasi Layanan Publik Terintegrasi', 'Jumlah Konten Informasi Publik yang Dipublikasikan', 'Persentase Desa Terjangkau Jaringan Internet', 'Jumlah Dataset Terbuka di Portal Satu Data', 'Nilai Keterbukaan Informasi Publik', 'Jumlah Aduan Masyarakat yang Ditindaklanjuti', 'Jumlah Menara Telekomunikasi', 'Persentase Penggunaan Tanda Tangan Elektronik', 'Indeks Keamanan Informasi (KAMI)', 'Jumlah Titik Wifi Publik', 'Persentase Ketersediaan Metadata Statistik Sektoral'],
    DINKES: ['Angka Kematian Ibu', 'Angka Kematian Bayi', 'Prevalensi Balita Stunting', 'Cakupan Imunisasi Dasar Lengkap', 'Persentase Persalinan di Fasilitas Kesehatan', 'Jumlah Puskesmas Terakreditasi', 'Cakupan Kepesertaan JKN', 'Jumlah Kasus Tuberkulosis Ditemukan', 'Rasio Dokter per 100.000 Penduduk', 'Persentase Desa Stop Buang Air Besar Sembarangan', 'Cakupan Pelayanan Kesehatan Usia Lanjut', 'Prevalensi Hipertensi'],
    DISDIK: ['Angka Partisipasi Kasar (APK) SD/MI Sederajat', 'Angka Partisipasi Kasar (APK) SMP/MTs Sederajat', 'Angka Partisipasi Murni SD', 'Angka Putus Sekolah', 'Rasio Guru terhadap Murid', 'Persentase Sekolah Terakreditasi A', 'Rata-rata Lama Sekolah', 'Harapan Lama Sekolah', 'Jumlah Lembaga PAUD', 'Indeks Standar Pelayanan Minimal Pendidikan'],
    DISPENDUKCAPIL: ['Jumlah Penduduk Menurut Kecamatan dan Jenis Kelamin', 'Persentase Kepemilikan KTP Elektronik', 'Persentase Kepemilikan Akta Kelahiran Anak', 'Persentase Kepemilikan Kartu Identitas Anak', 'Jumlah Kelahiran', 'Jumlah Kematian', 'Indeks Kepuasan Layanan Administrasi Kependudukan'],
    BAPPEDA: ['Indeks Kepuasan Layanan Infrastruktur', 'Laju Pertumbuhan Ekonomi', 'Persentase Penduduk Miskin', 'Indeks Pembangunan Manusia', 'Gini Ratio', 'Capaian Kinerja RPJMD'],
    DINSOS: ['Jumlah Pemerlu Pelayanan Kesejahteraan Sosial', 'Jumlah Keluarga Penerima Manfaat PKH', 'Jumlah Data Terpadu Kesejahteraan Sosial', 'Anak Telantar yang Mendapat Pelayanan', 'Lanjut Usia Telantar yang Mendapat Pelayanan'],
    PUPR: ['Persentase Jalan Kabupaten Kondisi Mantap', 'Persentase Jaringan Irigasi Kondisi Baik', 'Akses Rumah Tangga terhadap Air Minum Layak', 'Panjang Jalan Kabupaten', 'Jumlah Jembatan Kondisi Baik'],
    BKAD: ['Opini BPK atas Laporan Keuangan', 'Realisasi Pendapatan Daerah', 'Realisasi Belanja Daerah', 'Nilai Aset Tetap Daerah']
  };
  function seed() {
    db = {}; idx = {}; rev = {}; seq = {}; kv = {};
    Object.keys(CC.SKEMA).forEach(function (t) { db[t] = []; });
    var ts0 = CC.ts();
    dbApi.insert('OPD', CC.OPD_MASTER.map(function (o, i) { return { kode: o[0], nama: o[1], singkatan: o[2], sheet_sumber: o[3], urutan: i + 1, aktif: 'YA', diperbarui: ts0 }; }));
    dbApi.insert('PENGATURAN', Object.keys(CC.SETTING_DEFAULT).map(function (k) { return { kunci: k, nilai: CC.SETTING_DEFAULT[k] }; }));
    CC.setSetting('BATAS_DESK', CC.tgl(new Date(Date.now() + 18 * 864e5)));
    var user = function (id, username, nama, jabatan, peran, opd, hp, pass, diampu) {
      var salt = uuid(); return { id: id, username: username, nama: nama, jabatan: jabatan, peran: peran, kode_opd: opd || '', opd_diampu: diampu || '', no_hp: hp, aktif: 'YA', pass_salt: pass ? salt : '', pass_hash: pass ? CC.env.hashPass(pass, salt) : '', sumber: 'MANUAL', dibuat: ts0, diperbarui: ts0 };
    };
    dbApi.insert('PENGGUNA', [
      user('USR-ADMIN', 'admin', 'Ahmad Rifai, S.Kom', 'Super Admin SIPANDU', 'SUPER_ADMIN', '', '081200000101', 'admin123'),
      user('USR-PIC', 'pic', 'Budi Santoso, S.T', 'PIC SIPANDU', 'PIC', '', '081200000102', 'pic12345', 'DISKOMINFO,DINKES,DISDIK,BAPPEDA'),
      user('USR-PIMP', 'pimpinan', 'Dr. Siti Rahma, M.Si', 'Kepala Dinas', 'PIMPINAN', '', '081200000103', 'pimpin123'),
      user('USR-OPD1', 'diskominfo', 'Rina Wijaya', 'Pengelola Data', 'OPD', 'DISKOMINFO', '081200000104', 'opd12345'),
      user('USR-OPD2', 'dinkes.siti', 'Siti Nurhaliza', 'Pengelola Data', 'OPD', 'DINKES', '081200000105', ''),
      user('USR-OPD3', 'disdik.hendra', 'Hendra Santoso', 'Walidata Pendukung', 'OPD', 'DISDIK', '081200000106', '')
    ]);
    var jadwal = ['Tahunan', 'Tahunan', 'Semesteran', 'Tahunan', 'Triwulanan', 'Bulanan'], kls = ['Data Terbuka', 'Data Terbuka', 'Data Terbatas'];
    Object.keys(CONTOH).forEach(function (kode) {
      var o = dbApi.get('OPD', kode);
      dbApi.insert('DATA_MASTER', CONTOH[kode].map(function (nama, i) {
        return { id: 'DAT-' + kode + '-' + (i + 1), kode_opd: kode, no: i + 1, nama: nama, prioritas: i % 3 ? 'Nonprioritas' : 'Prioritas', penghasil: o.singkatan, jadwal: jadwal[i % jadwal.length], satuan: /Jumlah/.test(nama) ? 'unit' : /Indeks|Nilai/.test(nama) ? 'indeks' : 'persen',
          klasifikasi: kls[i % 3], dasar_hukum: 'Peraturan Daerah Kabupaten Kediri Nomor 3 Tahun 2025 tentang RPJMD 2025–2029', status: 'BELUM', sumber: 'IMPOR', catatan_sumber: i === 4 ? 'Usulan awal OPD: Diubah — penyesuaian nomenklatur' : '', baris_sumber: i + 2, dibuat: ts0 };
      }));
    });
    /* jalankan alur nyata lewat logika yang sama */
    var tok = function (id) { var u = dbApi.get('PENGGUNA', id); return CC.buatToken(u); };
    var A = function (aksi, p, uid) { var r = CC.handle({ action: aksi, token: tok(uid), payload: p }); if (!r.ok) console.warn('seed', aksi, r.error); return r.data; };
    var ids = function (k, dari, sampai) { return CONTOH[k].slice(dari, sampai).map(function (x, i) { return 'DAT-' + k + '-' + (dari + i + 1); }); };
    A('data.tetap', { opd: 'DISKOMINFO', ids: ids('DISKOMINFO', 0, 8), rilis: '2027-03-31' }, 'USR-OPD1');
    A('data.tetap', { opd: 'DISKOMINFO', ids: ids('DISKOMINFO', 8, 10), rilis: '2027-06-30' }, 'USR-OPD1');
    var u1 = A('usulan.ajukan', { opd: 'DISKOMINFO', jenis: 'UBAH', id_data: 'DAT-DISKOMINFO-11', nama_usulan: 'Persentase Dokumen Ditandatangani Secara Elektronik', alasan: 'Menyesuaikan indikator kinerja RPJMD dan definisi BSrE.', rilis: '2027-09-30' }, 'USR-OPD1');
    A('usulan.ajukan', { opd: 'DISKOMINFO', jenis: 'BARU', nama_usulan: 'Jumlah Kunjungan Portal Satu Data Kabupaten Kediri', jadwal: 'Bulanan', satuan: 'kunjungan', klasifikasi: 'Data Terbuka', alasan: 'Dibutuhkan untuk evaluasi pemanfaatan data.', rilis: '2027-02-15' }, 'USR-OPD1');
    A('usulan.ajukan', { opd: 'DISKOMINFO', jenis: 'HAPUS', id_data: 'DAT-DISKOMINFO-10', alasan: 'Menara telekomunikasi kini didata oleh DPMPTSP.' }, 'USR-OPD1');
    if (u1) A('usulan.verifikasi', { id: u1.usulan.id, keputusan: 'SETUJU', catatan: 'Sesuai nomenklatur RPJMD.' }, 'USR-PIC');
    A('data.tetap', { opd: 'DINKES', ids: ids('DINKES', 0, 12), rilis: '2027-04-30' }, 'USR-PIC');
    A('data.tetap', { opd: 'DISDIK', ids: ids('DISDIK', 0, 4), rilis: '2027-08-31' }, 'USR-PIC');
    A('data.tetap', { opd: 'BAPPEDA', ids: ids('BAPPEDA', 0, 6), rilis: '2027-12-15' }, 'USR-PIC');
    A('usulan.ajukan', { opd: 'DINSOS', jenis: 'BARU', nama_usulan: 'Data Penduduk Miskin Ekstrem per Desa', jadwal: 'Semesteran', alasan: 'Penambahan variabel disagregasi per desa/kelurahan.', rilis: '2027-07-31' }, 'USR-PIC');
    var ceklis = function (n) { var c = {}; CC.KAK_ITEMS.slice(0, n).forEach(function (it) { c[it.kode] = true; }); return c; };
    A('kak.simpan', { opd: 'DISKOMINFO', nama_sub: 'Pengelolaan Data Sektoral dan Statistik Daerah Terpadu', kode_sub: '2.16.03.1.01', checklist: { A1: 1, A2: 1, A3: 1, B2: 1, B3: 1, C1: 1, C2: 1 }, output_kebijakan: 'Perbup', status: 'SUBMIT' }, 'USR-OPD1');
    A('kak.simpan', { opd: 'DISKOMINFO', nama_sub: 'Penyelenggaraan Persandian untuk Pengamanan Informasi', checklist: ceklis(11), output_kebijakan: 'SK', status: 'SUBMIT' }, 'USR-OPD1');
    A('kak.simpan', { opd: 'DINKES', nama_sub: 'Peningkatan Layanan Kesehatan Ibu dan Anak Berbasis Posyandu', checklist: ceklis(10), output_kebijakan: 'SE', status: 'SUBMIT' }, 'USR-PIC');
    A('kak.simpan', { opd: 'DISDIK', nama_sub: 'Pendataan Peserta Didik dan Satuan Pendidikan', checklist: { A3: 1, A4: 1, B1: 1 }, status: 'DRAFT' }, 'USR-PIC');
    A('rom.jawab', { opd: 'DINKES', ada: 'TIDAK' }, 'USR-PIC');
    A('rom.simpan', { opd: 'DISKOMINFO', judul: 'Survei Kepuasan Layanan Digital Pemerintah 2027', cara: 'Survei', tanggal_rencana: CC.tgl(new Date(Date.now() + 20 * 864e5)), checklist: { R1: 'SIAP', R2: 'SIAP', R3: 'PROSES', R4: 'BELUM' } }, 'USR-PIC');
    A('rom.jawab', { opd: 'BAPPEDA', ada: 'TIDAK' }, 'USR-PIC');
    A('geo.simpan', { opd: 'DISDIK', id_data: ids('DISDIK', 0, 1)[0], nama: 'Lokasi Sekolah', bentuk: 'TITIK', format: 'GeoJSON', tahun: '2027' }, 'USR-PIC');
    A('geo.simpan', { opd: 'DINKES', id_data: ids('DINKES', 0, 1)[0], nama: 'Lokasi Puskesmas', bentuk: 'TITIK', format: 'Shapefile (.shp)', tahun: '2027' }, 'USR-PIC');
    A('geo.simpan', { opd: 'BAPPEDA', id_data: ids('BAPPEDA', 0, 1)[0], nama: 'Peta Penggunaan Lahan', bentuk: 'POLIGON', format: 'GeoPackage (.gpkg)', tahun: '2026' }, 'USR-PIC');
    A('geo.simpan', { opd: 'BAPPEDA', id_data: ids('BAPPEDA', 1, 2)[0], nama: 'Citra Satelit Kabupaten Kediri', bentuk: 'RASTER', format: 'GeoTIFF (.tif)', tahun: '2027' }, 'USR-PIC');
    A('geo.simpan', { opd: 'DISKOMINFO', id_data: ids('DISKOMINFO', 0, 1)[0], nama: 'Lokasi Menara Telekomunikasi', bentuk: 'TITIK', format: 'GeoJSON', tahun: '2027' }, 'USR-OPD1');
    A('ba.simpan', { opd: 'DINKES', tanggal_desk: CC.tgl(new Date(Date.now() - 2 * 864e5)), perwakilan_nama: 'Siti Nurhaliza', perwakilan_jabatan: 'Pengelola Data', perwakilan_hp: '081200000105',
      tindak_lanjut: [{ aksi: 'Unggah metadata indikator ke portal Satu Data', pj: 'Dinkes', tenggat: '2027-01-31' }] }, 'USR-PIC');
    A('ba.finalkan', { opd: 'DINKES', kirim_wa: true }, 'USR-PIC');
    A('ba.simpan', { opd: 'BAPPEDA', tanggal_desk: CC.tgl(), perwakilan_nama: 'Agus Sudarmono', perwakilan_jabatan: 'Walidata Pendukung' }, 'USR-PIC');
    CC.siapkanKecamatan();
    CC.siapkanEpss();
    /* contoh penjaringan aspirasi: formulir bawaan + 38 jawaban agar layar pantau & kesimpulan bisa dicoba */
    var fa = A('asp.simpan', { judul: 'Penjaringan Aspirasi Pengelola Data 2027', tanggal: CC.tgl(), deskripsi: CC.aspTemplat().deskripsi }, 'USR-ADMIN');
    if (fa) {
      var HMB = ['Pengelola data merangkap tugas lain sehingga pemutakhiran sering tertunda.', 'Data dari desa dan unit kerja sering terlambat masuk, harus ditagih berulang kali.',
        'Belum pernah ikut pelatihan metadata, jadi bingung mengisi definisi dan cara hitung.', 'Koordinasi antar bidang di internal masih kurang, tiap bidang punya format sendiri.',
        'Jaringan internet kantor kecamatan sering putus saat mengunggah data.', 'Tidak ada anggaran khusus untuk kegiatan pendataan, honor petugas juga tidak ada.',
        'SDM terbatas, hanya satu orang operator untuk semua data.', 'Jadwal permintaan data mendadak dan bersamaan dengan laporan lain.', 'Standar format dan satuan data belum seragam antarinstansi.',
        'Pimpinan belum menganggap data sebagai prioritas sehingga dukungan kurang.', 'Sering terjadi mutasi pegawai, pengelola data baru harus belajar dari awal.'];
      var REK = ['Walidata mengadakan bimtek rutin per triwulan dan menyediakan contoh SOP.', 'Bappeda menyelaraskan jadwal permintaan data dengan siklus perencanaan agar tidak mendadak.',
        'BPS mendampingi penyusunan metadata dan uji konsistensi data prioritas.', 'Diskominfo menyediakan helpdesk WhatsApp untuk kendala SIPANDU.', 'Perlu Perbup tentang SK pengelola data di setiap perangkat daerah dan kecamatan.',
        'BPS dan Walidata membuat forum bulanan untuk membahas data yang beririsan.', 'Bappeda memakai data dari portal Satu Data sebagai rujukan utama dokumen perencanaan.', 'Template daftar data dibuat seragam dan dikirim lebih awal.'];
      var semuaOpd = db.OPD.map(function (o) { return o.kode; }), soalA = CC.aspSoal(CC.aspBagian(dbApi.get('ASPIRASI_FORM', fa.form.id))), acakN = 7;
      var rnd = function () { acakN = (acakN * 9301 + 49297) % 233280; return acakN / 233280; };
      for (var ia = 0; ia < 38; ia++) {
        var jw = {}, cond = rnd() * 0.9 + 0.1;
        soalA.forEach(function (q, k) {
          if (q.jenis === 'ESAI') jw[q.id] = q.peran === 'HAMBATAN' ? HMB[Math.floor(rnd() * HMB.length)] : REK[Math.floor(rnd() * REK.length)];
          else { var nOps = q.opsi.length, bobot = q.opsi[0].n === null ? rnd() : Math.min(0.999, Math.max(0, 1 - cond - (k % 3) * 0.08 + (rnd() - 0.5) * 0.5)); jw[q.id] = Math.min(nOps - 1, Math.floor(bobot * nOps)); }
        });
        CC.handle({ action: 'asp.isi', payload: { t: fa.form.token, nama: 'Peserta ' + (ia + 1), opd: semuaOpd[(ia * 7) % semuaOpd.length], jabatan: 'Pengelola Data', perangkat: 'demo-perangkat-' + ia, jawaban: jw } });
      }
      (db.ASPIRASI_JAWAB || []).forEach(function (r, i, a) { var w = CC.ts(new Date(Date.now() - (a.length - i) * 55 * 1000)); r.waktu = w; r.diperbarui = w; });
    }
    CC.A['notif.kuras'].fn();
    /* sebar tanggal pembaruan agar grafik tren terlihat hidup */
    var n = 0; db.DATA_MASTER.forEach(function (r) { if (r.status !== 'BELUM') { var hari = 12 - (n++ % 12); r.diperbarui = CC.ts(new Date(Date.now() - hari * 864e5 - (n % 7) * 3600e3)); } });
    db.LOG_PERUBAHAN.forEach(function (l, i, a) { l.waktu = CC.ts(new Date(Date.now() - (a.length - i) * 47 * 60000)); });
    db.NOTIF_INAPP.forEach(function (l, i, a) { l.dibuat = CC.ts(new Date(Date.now() - (a.length - i) * 53 * 60000)); });
    simpan();
  }
  function siap() {
    pasangEnv(); pasangAksiTiruan();
    try { var s = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (s && s.v === VERSI_DB) { db = s.db; rev = s.rev || {}; seq = s.seq || {}; idx = {}; } else seed(); } catch (x) { seed(); }
    return Promise.resolve();
  }
  function reset() {
    try { localStorage.removeItem(KUNCI); localStorage.removeItem('sipandu_sesi'); sessionStorage.clear(); } catch (x) { }
    location.hash = ''; location.reload();
  }
  return { siap: siap, kirim: kirim, reset: reset, akun: akun, db: function () { return db; } };
})();
