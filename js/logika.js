/* logika.js — DIBUAT OTOMATIS oleh tools/build.js dari backend/Logika_*.gs. Jangan diedit langsung. */
/* ===== Logika_Config.gs ===== */
/* Logika_Config.gs — Konstanta bersama server & mode demo: tabel, peran, menu, OPD, checklist, notifikasi.
   Berkas Logika_*.gs dipakai apa adanya di server GAS dan di browser (mode demo) — jangan memakai API khusus GAS di sini. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.APP = { nama: 'SIPANDU', panjang: 'Sistem Pendampingan dan Pemutakhiran Data', versi: '1.0.30', tahunData: 2027, tahunDesk: 2026 };

/* Skema tabel (nama tab = kunci). Kolom pertama = kunci baris. Semua kolom berformat teks (@). */
CC.SKEMA = {
  PENGGUNA: ['id', 'username', 'nama', 'jabatan', 'email', 'no_hp', 'peran', 'kode_opd', 'opd_diampu', 'pass_hash', 'pass_salt', 'aktif',
    'status_wa', 'cek_wa', 'optout_wa', 'pref_pengingat', 'notif_baca_ts', 'notif_dibaca', 'sumber', 'dibuat', 'diperbarui',
    'jenis', 'berlaku_sampai', 'id_hadir'],
  SESI_HADIR: ['id', 'nama', 'tanggal', 'selesai', 'maks_perwakilan', 'token', 'status', 'dibuat', 'oleh', 'diperbarui'],
  KEHADIRAN: ['id', 'id_sesi', 'nama', 'kode_opd', 'no_hp', 'jenis', 'tanda', 'id_akun_cocok', 'status', 'id_akun', 'username', 'berlaku_sampai',
    'waktu', 'diputus_oleh', 'diputus_ts', 'catatan'],
  OPD: ['kode', 'nama', 'singkatan', 'sheet_sumber', 'urutan', 'aktif', 'romantik_ada', 'romantik_oleh', 'romantik_ts', 'diperbarui'],
  DATA_MASTER: ['id', 'kode_opd', 'no', 'nama', 'prioritas', 'penghasil', 'jadwal', 'satuan', 'klasifikasi', 'dasar_hukum', 'status',
    'keterangan', 'rilis', 'id_usulan', 'verifikasi', 'sumber', 'catatan_sumber', 'baris_sumber', 'dihapus', 'dibuat', 'diperbarui', 'oleh', 'iop', 'rilis_jadwal'],
  USULAN: ['id', 'kode_opd', 'id_data', 'jenis', 'nama_lama', 'nama_usulan', 'rincian', 'alasan', 'status', 'pengaju_id', 'pengaju_nama',
    'dibuat', 'verifikator_id', 'verifikator_nama', 'catatan_verifikator', 'diverifikasi'],
  KAK: ['id', 'kode_opd', 'kode_sub', 'nama_sub', 'checklist', 'output_kebijakan', 'catatan', 'lampu', 'skor', 'status', 'dihapus',
    'dibuat', 'diperbarui', 'oleh', 'isi', 'kelengkapan', 'aksi', 'id_romantik', 'subs', 'usul_hapus', 'usul_hapus_oleh', 'usul_hapus_ts'],
  GEOSPASIAL: ['id', 'tahun', 'kode_opd', 'id_data', 'nama_data', 'nama', 'bentuk', 'format', 'keterangan', 'status', 'pengaju_id', 'pengaju_nama',
    'verifikator_nama', 'catatan_verifikator', 'diverifikasi', 'dihapus', 'dibuat', 'diperbarui', 'oleh', 'usul_hapus', 'usul_hapus_oleh', 'usul_hapus_ts'],
  MONEV_ROMANTIK: ['id', 'tahun', 'kode_opd', 'kegiatan', 'jenis', 'tahap', 'urut', 'dihapus', 'dibuat', 'diperbarui', 'oleh'],
  ROMANTIK: ['id', 'kode_opd', 'judul', 'cara', 'tanggal_lapangan', 'checklist', 'catatan', 'dihapus', 'dibuat', 'diperbarui', 'oleh',
    'tanggal_rencana', 'usul_hapus', 'usul_hapus_oleh', 'usul_hapus_ts'],
  BERITA_ACARA: ['id', 'kode_opd', 'nomor', 'tanggal_desk', 'pic_id', 'pic_nama', 'pic_jabatan', 'perwakilan_nama', 'perwakilan_jabatan',
    'perwakilan_hp', 'tindak_lanjut', 'catatan', 'ringkasan', 'status', 'url_pdf', 'file_id', 'kirim_wa', 'kode_cek', 'dibuat',
    'difinalkan', 'diperbarui', 'oleh'],
  BLAST: ['id', 'judul', 'pesan', 'sasaran', 'total', 'ukuran_batch', 'jeda_detik', 'status', 'oleh', 'dibuat'],
  PENGATURAN: ['kunci', 'nilai', 'keterangan'],
  NOTIF_INAPP: ['id', 'untuk', 'jenis', 'modul', 'judul', 'isi', 'tautan', 'dibuat'],
  LOG_PERUBAHAN: ['id', 'waktu', 'user_id', 'user_nama', 'aksi', 'tabel', 'ref_id', 'kode_opd', 'ringkasan'],
  ASPIRASI_FORM: ['id', 'judul', 'deskripsi', 'tanggal', 'bagian', 'token', 'status', 'dibuat', 'oleh', 'diperbarui', 'tutup_ts', 'dihapus', 'setelan'],
  EPSS_TAHUN: ['id', 'tahun', 'lokus', 'lokus_tahun', 'target', 'catatan', 'dibuat', 'diperbarui', 'oleh', 'dihapus'],
  EPSS_IND: ['id', 'tahun', 'kode', 'nilai', 'tingkat', 'rekom', 'catatan', 'perbaikan', 'up', 'periksa', 'perbaikan_ok', 'link', 'diperbarui', 'oleh'],
  EPSS_AKSES: ['id', 'pengguna_id', 'level', 'diperbarui', 'oleh'],
  TTD: ['id', 'nama', 'nrp', 'sumber', 'berkas_id', 'lebar', 'tinggi', 'ukuran', 'dibuat', 'diperbarui', 'dihapus'],
  EPSS_CATATAN: ['id', 'tahun', 'jenis', 'kode', 'lokus', 'judul', 'tanggal', 'isi', 'urut', 'diperbarui', 'oleh', 'dihapus'],
  ASPIRASI_JAWAB: ['id', 'id_form', 'nama', 'kode_opd', 'instansi_lain', 'jabatan', 'jawaban', 'perangkat', 'waktu', 'diperbarui', 'dihapus', 'kelompok'],
  ANTRIAN_NOTIF: ['id', 'kanal', 'tujuan', 'nama', 'pesan', 'event', 'ref_id', 'blast_id', 'status', 'percobaan', 'respon', 'dibuat',
    'dikirim', 'berkas']
};
/* Tabel tambah-saja: tidak dimuat utuh (dibaca dengan tail). Nilai = apakah penulisan menaikkan versi cache 'data'. */
CC.TABEL_APPEND = { LOG_PERUBAHAN: false, ANTRIAN_NOTIF: false, NOTIF_INAPP: true };

CC.PERAN = {
  SUPER_ADMIN: { label: 'Super Admin', semuaOpd: true, tulis: true },
  PIMPINAN: { label: 'Pimpinan', semuaOpd: true, tulis: false },
  PIC: { label: 'PIC / Petugas', semuaOpd: true, tulis: true },
  OPD: { label: 'Pengelola Data OPD', semuaOpd: false, tulis: true }
};
var R_SEMUA = '*';
var R_PETUGAS = ['SUPER_ADMIN', 'PIC'];
var R_ADMIN = ['SUPER_ADMIN'];
var R_PANTAU = ['SUPER_ADMIN', 'PIMPINAN', 'PIC'];

CC.MENU = [
  { id: 'dashboard', label: 'Dashboard', ikon: 'grid', peran: R_SEMUA, bawah: 1 },
  { id: 'data', label: 'Pemutakhiran Data', pendek: 'Data 2027', ikon: 'database', peran: R_SEMUA, bawah: 1 },
  { id: 'romantik', label: 'Romantik', ikon: 'badge', peran: R_SEMUA, bawah: 1 },
  { id: 'kak', label: 'Desk KAK', ikon: 'clipboard', peran: R_SEMUA, bawah: 1 },
  { id: 'geo', label: 'Data Geospasial', pendek: 'Geospasial', ikon: 'map', peran: R_SEMUA },
  { id: 'hadir', label: 'Daftar Hadir', ikon: 'clipCheck', peran: R_PETUGAS },
  { id: 'epss', label: 'Penilaian Mandiri EPSS', pendek: 'EPSS', ikon: 'award', peran: R_SEMUA },   // tampil hanya untuk yang diberi akses (lihat CC.epssAkses)
  { id: 'aspirasi', label: 'Penjaringan Aspirasi', pendek: 'Aspirasi', ikon: 'megaphone', peran: R_ADMIN },
  { id: 'usulan', label: 'Usulan Perubahan', ikon: 'filePen', peran: R_SEMUA },
  { id: 'ba', label: 'Berita Acara', ikon: 'fileText', peran: R_SEMUA },
  { id: 'laporan', label: 'Laporan', ikon: 'chart', peran: R_PANTAU },
  { id: 'notifikasi', label: 'Notifikasi', ikon: 'bell', peran: R_SEMUA },
  { id: 'pengaturan', label: 'Pengaturan', ikon: 'settings', peran: R_PETUGAS }
];

/* 41 OPD Pemkab Kediri (+ 26 kecamatan di bawah). sheet = tab sumber di spreadsheet daftar data; alias = untuk mencocokkan tab "Pengelola Data". */
CC.OPD_MASTER = [
  ['DPRD', 'Sekretariat DPRD', 'Setwan', '26. Sekretariat DPRD', 'sekretariat dprd|setwan'],
  ['INSPEKTORAT', 'Inspektorat', 'Inspektorat', '27. Inspektorat', 'inspektorat'],
  ['SATPOLPP', 'Kantor Satuan Polisi Pamong Praja', 'Satpol PP', '03. SATPOL PP', 'satpol pp|satuan polisi pamong praja'],
  ['BKPSDM', 'Badan Kepegawaian dan Pengembangan Sumber Daya Manusia', 'BKPSDM', '24. BKPSDM', 'bkpsdm|badan kepegawaian'],
  ['BAKESBANGPOL', 'Badan Kesatuan Bangsa dan Politik', 'Bakesbangpol', '28. BAKESBANGPOL', 'bakesbangpol|kesatuan bangsa'],
  ['BAPPEDA', 'Badan Perencanaan Pembangunan Daerah', 'Bappeda', '21.  BAPPEDA', 'bappeda|perencanaan pembangunan'],
  ['BRIDA', 'Badan Riset dan Inovasi Daerah', 'BRIDA', '25. BRIDA', 'brida|riset dan inovasi'],
  ['BKAD', 'Badan Keuangan dan Aset Daerah', 'BKAD', '20. BKAD', 'bkad|keuangan dan aset'],
  ['BPBD', 'Badan Penanggulangan Bencana Daerah', 'BPBD', '29. BPBD', 'bpbd|penanggulangan bencana'],
  ['BAPENDA', 'Badan Pendapatan Daerah', 'Bapenda', '23. BAPENDA', 'bapenda|pendapatan daerah'],
  ['DISKOMINFO', 'Dinas Komunikasi dan Informatika', 'Diskominfo', '15. DISKOMINFO', 'diskominfo|komunikasi dan informatika'],
  ['DISARPUS', 'Dinas Kearsipan dan Perpustakaan', 'Disarpus', '18. DISARPUS', 'disarpus|kearsipan'],
  ['DISKOPUSMIK', 'Dinas Koperasi dan Usaha Mikro', 'Diskopusmik', '16. DISKOPUSMIK', 'diskopusmik|koperasi'],
  ['DKPP', 'Dinas Ketahanan Pangan dan Peternakan', 'DKPP', '07. DKPP', 'dkpp|ketahanan pangan'],
  ['DISPENDUKCAPIL', 'Dinas Kependudukan dan Catatan Sipil', 'Dispendukcapil', '06. DISPENDUKCAPIL', 'dispendukcapil|kependudukan'],
  ['DPMPD', 'Dinas Pemberdayaan Masyarakat dan Pemerintahan Desa', 'DPMPD', '12. DPMPD', 'dpmpd|pemberdayaan masyarakat'],
  ['DLH', 'Dinas Lingkungan Hidup', 'DLH', '05. DLH', 'dlh|lingkungan hidup'],
  ['DISKAN', 'Dinas Perikanan', 'Diskan', '30. Dinas Perikanan (DISKAN)', 'diskan|perikanan'],
  ['DPKP', 'Dinas Perumahan dan Kawasan Permukiman', 'DPKP/Perkim', '04. DPKP/PERKIM', 'dpkp|perkim|perumahan'],
  ['DINKES', 'Dinas Kesehatan', 'Dinkes', '08. DINKES', 'dinkes|dinas kesehatan'],
  ['DPMPTSP', 'Dinas Penanaman Modal dan Pelayanan Terpadu Satu Pintu', 'DPMPTSP', '17. DPMPTSP', 'dpmptsp|penanaman modal'],
  ['DINSOS', 'Dinas Sosial', 'Dinsos', '09. DINSOS', 'dinsos|dinas sosial'],
  ['PUPR', 'Dinas Pekerjaan Umum dan Penataan Ruang', 'PUPR', '10. PUPR', 'pupr|dispupr|pekerjaan umum'],
  ['DISDIK', 'Dinas Pendidikan', 'Disdik', '02. DISDIK', 'disdik|dinas pendidikan'],
  ['DISHUB', 'Dinas Perhubungan', 'Dishub', '14. DISHUB', 'dishub|perhubungan'],
  ['DISPERTABUN', 'Dinas Pertanian dan Perkebunan', 'Dispertabun', '31. Dinas Pertanian dan Perkebunan', 'dispertabun|pertanian'],
  ['DP2KBP3A', 'Dinas Pengendalian Penduduk, Keluarga Berencana, Pemberdayaan Perempuan dan Perlindungan Anak', 'DP2KBP3A', '13. DP2KBP3A', 'dp2kbp3a|keluarga berencana'],
  ['DISNAKER', 'Dinas Tenaga Kerja', 'Disnaker', '41. Disnaker', 'disnaker|tenaga kerja'],
  ['DISPARBUD', 'Dinas Pariwisata dan Kebudayaan', 'Disparbud', '19. DISPARBUD', 'disparbud|pariwisata'],
  ['DISDAGIN', 'Dinas Perdagangan dan Perindustrian', 'Disdagin', '11.  DISDAGIN', 'disdagin|disdag|perdagangan'],
  ['TAPEM', 'Bagian Tata Pemerintahan', 'Bag. Tapem', '35. BAG. TAPEM', 'tapem|tata pemerintahan'],
  ['KESRA', 'Bagian Kesejahteraan Rakyat', 'Bag. Kesra', '37. BAG. KESRA', 'kesra|kesejahteraan rakyat'],
  ['HUKUM', 'Bagian Hukum', 'Bag. Hukum', '34. Bagian Hukum', 'bagian hukum'],
  ['PEREKONOMIAN', 'Bagian Perekonomian dan Sumber Daya Alam', 'Bag. Perekonomian', '38. Bagian Perekonomian', 'bpsda|perekonomian'],
  ['PBJAP', 'Bagian Pengadaan Barang/Jasa dan Administrasi Pembangunan', 'Bag. PBJAP', '40. Bagian PBJAP', 'bpbjap|pbjap|pengadaan barang'],
  ['UMUM', 'Bagian Umum', 'Bag. Umum', '32. Bagian Umum', 'bagian umum'],
  ['ORGANISASI', 'Bagian Organisasi', 'Bag. Organisasi', '33. Bagian Organisasi', 'bagian organisasi'],
  ['PROKOPIM', 'Bagian Protokol dan Komunikasi Pimpinan', 'Bag. Prokopim', '39. Bagian Prokopim', 'prokopim|protokol'],
  ['RENKEU', 'Bagian Perencanaan dan Keuangan', 'Bag. Renkeu', '42. RENKEU', 'renkeu|perencanaan dan keuangan'],
  ['RSUDSLG', 'RSUD Simpang Lima Gumul', 'RSUD SLG', '22. RSUD SLG', 'rsud slg|simpang lima gumul'],
  ['RSKK', 'RSKK (RSUD Pare)', 'RSKK', '44. RSKK', 'rskk|rsud pare|rsud kabupaten']
];

/* 26 kecamatan (v1.0.22): ikut dikelola sebagai unit pengelola data. [nama, tab sumber di spreadsheet daftar data].
   Kode unit = KEC_ + nama tanpa spasi; akun = namakecamatan.kedirikab, sandi awal = namakecamatan@2026. */
CC.KECAMATAN = [
  ['Badas', '45. KEC. BADAS'], ['Banyakan', '46. KEC. BANYAKAN'], ['Gampengrejo', '47. KEC. GAMPENGREJO'], ['Grogol', '48. KEC. GROGOL'],
  ['Gurah', '49. KEC. GURAH'], ['Kandangan', '50. Kec. Kandangan'], ['Kandat', '52. KEC. KANDAT'], ['Kayen Kidul', '53. KEC. KAYEN KIDUL'],
  ['Kepung', '54. KEC. KEPUNG'], ['Kras', '51. KEC. KRAS'], ['Kunjang', '53. KEC. KUNJANG'], ['Mojo', '54. KEC. MOJO'],
  ['Ngadiluwih', '55. KEC.NGADILUWIH'], ['Ngancar', '56. KEC. NGANCAR'], ['Ngasem', '57. KEC. NGASEM'], ['Pagu', '58. KEC. PAGU'],
  ['Papar', '59. KEC. PAPAR'], ['Pare', '60. KEC. PARE'], ['Plemahan', '61. KEC. PLEMAHAN'], ['Plosoklaten', '62. KEC. PLOSOKLATEN'],
  ['Puncu', '63. KEC.PUNCU'], ['Purwoasri', '64. KEC.PURWOASRI'], ['Ringinrejo', '65. KEC.RINGINREJO'], ['Semen', '66. KEC. SEMEN'],
  ['Tarokan', '67. KEC.TAROKAN'], ['Wates', '68. KEC. WATES']
];
CC.AKUN_KEC = { akhiran: '.kedirikab', tahunSandi: '2026' };
CC.slugKec = function (nama) { return String(nama || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
CC.kodeKec = function (nama) { return 'KEC_' + CC.slugKec(nama).toUpperCase(); };
CC.isKec = function (kode) { return /^KEC_/.test(String(kode || '')); };
CC.KECAMATAN.forEach(function (k) {
  var n = k[0].toLowerCase();
  CC.OPD_MASTER.push([CC.kodeKec(k[0]), 'Kecamatan ' + k[0], 'Kec. ' + k[0], k[1], 'kecamatan ' + n + '|kec. ' + n + '|kec ' + n]);
});

CC.STATUS_DATA = { BELUM: 'Belum dikonfirmasi', TETAP: 'Tetap', BARU: 'Baru', DIUBAH: 'Diubah', DIHAPUS: 'Dihapus' };
CC.PRIORITAS = ['Prioritas', 'Non Prioritas'];   // nilai lama 'Nonprioritas' / 'Reguler' tetap dibaca sebagai Non Prioritas
/* jumlah tanggal rilis per jenis jadwal (rilis lebih dari satu kali setahun) */
CC.RILIS_KALI = { Triwulanan: 4, Semesteran: 2, Bulanan: 12 };
CC.KLASIFIKASI = ['Data Terbuka', 'Data Terbatas', 'Data Tertutup'];
CC.JADWAL = ['Harian', 'Mingguan', 'Bulanan', 'Triwulanan', 'Semesteran', 'Tahunan', 'Insidentil'];

/* Modul A — Checklist KAK (PRD Lampiran A) */
CC.KAK_ASPEK = { A: 'Pemanfaatan Data', B: 'Implementasi Lapangan', C: 'Output Kebijakan' };
CC.KAK_ITEMS = [
  { kode: 'A1', aspek: 'A', teks: 'Dasar hukum atau tugas pokok tercantum', wajib: true },
  { kode: 'A2', aspek: 'A', teks: 'Data yang dibutuhkan teridentifikasi dan ada di daftar data 2027', wajib: true },
  { kode: 'A3', aspek: 'A', teks: 'Pengguna data internal atau publik sudah jelas', wajib: false },
  { kode: 'A4', aspek: 'A', teks: 'Periode dan frekuensi pemanfaatan ditetapkan', wajib: false },
  { kode: 'B1', aspek: 'B', teks: 'Metode pengumpulan atau pengolahan data sudah jelas', wajib: false },
  { kode: 'B2', aspek: 'B', teks: 'Sumber daya (petugas dan anggaran) tersedia', wajib: true },
  { kode: 'B3', aspek: 'B', teks: 'Jadwal pelaksanaan tercantum', wajib: true },
  { kode: 'B4', aspek: 'B', teks: 'Instrumen atau formulir tersedia', wajib: false },
  { kode: 'C1', aspek: 'C', teks: 'Output kegiatan terdefinisi', wajib: true },
  { kode: 'C2', aspek: 'C', teks: 'Indikasi bentuk kebijakan (SK, SE, Perbup, Perda) teridentifikasi', wajib: false },
  { kode: 'C3', aspek: 'C', teks: 'Keterkaitan dengan RPJMD tercantum', wajib: false }
];
/* Format KAK Kegiatan Statistik Sektoral OPD (Perbup Kediri No. 12/2024 + Pedoman KAK Statistik Sektoral).
   tab → bagian (bab dokumen) → isian [kunci, label, jenis, wajib, petunjuk]. jenis: teks | area | angka | tanggal | pilih:<a|b|c> */
CC.KAK_FORMAT = [
  { id: 'identitas', label: 'Identitas', bagian: [{ bab: 'JUDUL KEGIATAN STATISTIK SEKTORAL', isian: [
    ['aksi', 'Judul Kegiatan Statistik Sektoral (Aksi)', 'teks', 1, 'Nama kegiatan statistik sektoral yang dilaksanakan, mis. Kompilasi Data Kejadian Bencana Kabupaten Kediri Tahun 2027. Menjadi judul KAK dan sampul.'],
    ['unit_kerja', 'Bidang / Unit Kerja', 'teks', 1, 'Bidang atau unit kerja yang bertanggung jawab terhadap penyelenggaraan kegiatan.']] },
    { bab: 'NOMENKLATUR ANGGARAN (MENGACU SIPD)', isian: [
    ['program', 'Nama Program', 'teks', 1, 'Nama program persis seperti di SIPD (RKA/DPA OPD).'],
    ['kegiatan', 'Nama Kegiatan', 'teks', 1, 'Nama kegiatan persis seperti di SIPD (RKA/DPA OPD).'],
    ['sub_kegiatan', 'Nama Subkegiatan', 'area', 1, 'Nama subkegiatan persis seperti di SIPD. Bila lebih dari satu, tulis satu per baris (urutannya sama dengan kode).'],
    ['kode_sub', 'Kode Subkegiatan', 'area', 0, 'Kode rekening subkegiatan dari SIPD, mis. 2.21.02.1.01. Satu per baris bila lebih dari satu.'],
    ['tahun_anggaran', 'Tahun Anggaran', 'angka', 1, 'Tahun anggaran pelaksanaan kegiatan (tampil di sampul).'],
    ['tahun_susun', 'Tahun Penyusunan', 'angka', 1, 'Tahun dokumen KAK disusun (tampil di bagian bawah sampul).'],
    ['indikator_kinerja', 'Indikator dan Target Kinerja', 'area', 1, 'Indikator dan target kinerja sasaran, program, kegiatan, serta subkegiatan secara berjenjang (cascading).']] }] },
  { id: 'pendahuluan', label: 'Pendahuluan & Tujuan', bagian: [
    { bab: 'A. PENDAHULUAN', isian: [
      ['latar_belakang', 'Latar Belakang', 'area', 1, 'Uraikan: (a) kondisi/permasalahan pembangunan yang butuh dukungan data; (b) kebutuhan data statistik OPD; (c) ketersediaan data saat ini; (d) kesenjangan data; (e) data yang belum tersedia, belum mutakhir, atau perlu ditingkatkan kualitasnya; (f) urgensi kegiatan bagi perencanaan daerah.'],
      ['dasar_hukum', 'Dasar Hukum', 'area', 1, 'Peraturan yang menjadi landasan kegiatan. Daftar bawaan sudah terisi; sesuaikan dengan regulasi yang berlaku dan relevan.']] },
    { bab: 'B. MAKSUD DAN TUJUAN', isian: [
      ['maksud', 'Maksud', 'area', 1, 'Maksud diselenggarakannya kegiatan statistik, khususnya memenuhi kebutuhan data sektoral untuk perencanaan, pelaksanaan, evaluasi, dan pengambilan kebijakan.'],
      ['tujuan', 'Tujuan', 'area', 1, 'Hasil spesifik yang terukur. Contoh: tersedianya data [nama data] Tahun [tahun] yang akurat, mutakhir, dan dapat dipertanggungjawabkan.']] }] },
  { id: 'sasaran', label: 'Sasaran & Output', bagian: [{ bab: 'C. SASARAN, OUTPUT, DAN OUTCOME', isian: [
    ['sasaran', 'Sasaran Kegiatan', 'area', 1, 'Sasaran yang ingin dicapai, termasuk kelompok atau objek yang menjadi sasaran pengumpulan data.'],
    ['output', 'Output (Keluaran)', 'area', 1, 'Produk konkret: (a) dataset statistik sektoral; (b) metadata statistik; (c) instrumen pengumpulan data; (d) tabulasi dan hasil pengolahan; (e) laporan hasil kegiatan; (f) publikasi statistik.'],
    ['outcome', 'Outcome (Hasil/Manfaat)', 'area', 1, 'Manfaat dan pemanfaatan data untuk kebijakan, perencanaan pembangunan, evaluasi kinerja OPD, dan pelayanan publik.'],
    ['indikator_output', 'Indikator dan Target Kinerja', 'area', 1, 'Indikator dan target output kegiatan statistik serta keterkaitannya dengan indikator kinerja program, kegiatan, dan subkegiatan OPD.'],
    ['penerima_manfaat', 'Penerima Manfaat', 'area', 0, 'Pihak yang memperoleh manfaat: OPD penyelenggara, OPD lain, pemerintah daerah, masyarakat, atau pemangku kepentingan lain.']] }] },
  { id: 'sumber', label: 'Input & Lokasi', bagian: [
    { bab: 'D. INPUT (SUMBER DAYA)', isian: [
      ['sumber_dana', 'Sumber Dana', 'teks', 1, 'Mis. APBD Kabupaten Kediri.'],
      ['pagu', 'Pagu Anggaran (Rp)', 'angka', 1, 'Nilai pagu anggaran subkegiatan dalam rupiah, tanpa titik.'],
      ['anggaran', 'Rincian & Rasionalisasi Anggaran', 'area', 0, 'Komponen RAB dan rasionalisasi kebutuhan anggaran terhadap target keluaran.'],
      ['sdm', 'Sumber Daya Manusia', 'area', 1, 'Personel yang terlibat, pembagian tugas, tanggung jawab, serta kebutuhan tenaga teknis statistik atau pendukung.'],
      ['peralatan', 'Peralatan, Material, dan Instrumen', 'area', 0, 'Kuesioner, formulir pendataan, pedoman wawancara, perangkat komputer, aplikasi, perangkat lunak pengolahan data, dan lainnya.']] },
    { bab: 'E. LOKASI KEGIATAN', isian: [
      ['lokasi', 'Lokasi / Lokus Kegiatan', 'area', 1, 'Lokasi pelaksanaan, cakupan wilayah, dan objek pendataan (mis. seluruh kecamatan, desa/kelurahan, fasilitas layanan).'],
      ['pihak_terkait', 'Perangkat Daerah / Pihak Terkait', 'area', 0, 'OPD, instansi, atau pihak lain yang mendukung kegiatan, beserta bentuk koordinasinya.']] }] },
  { id: 'metode', label: 'Lingkup & Metode', bagian: [{ bab: 'F. LINGKUP DAN METODE PELAKSANAAN', isian: [
    ['ruang_lingkup', 'Ruang Lingkup Kegiatan', 'area', 1, 'Batasan substansi, jenis data, variabel, konsep dan definisi, objek pendataan, cakupan wilayah, dan periode referensi data.'],
    ['ketersediaan_data', 'Ketersediaan dan Sumber Data', 'area', 0, 'Data dasar yang sudah tersedia, sumber data internal/eksternal, kajian sebelumnya, serta hasil pemeriksaan ketersediaan data.'],
    ['metode_jenis', 'Jenis Metode', 'pilih:Survei|Sensus|Kompilasi Produk Administrasi', 1, 'Pendekatan teknis penyelenggaraan statistik. Untuk survei, tambahkan rancangan kerangka sampel dan metode pengambilan sampel.'],
    ['metode', 'Uraian Metode & Alasan Pemilihan', 'area', 1, 'Jelaskan metode yang dipakai beserta alasan pemilihannya.'],
    ['tahapan', 'Tahapan Pelaksanaan Kegiatan', 'area', 1, 'Tahapan sistematis dari identifikasi kebutuhan data sampai publikasi/diseminasi. Daftar bawaan sudah terisi; sesuaikan.'],
    ['pengolahan', 'Pengolahan dan Analisis Data', 'area', 0, 'Metode pemeriksaan, validasi, pengolahan, tabulasi, dan analisis data.'],
    ['kualitas', 'Pengendalian Kualitas Data', 'area', 1, 'Pemeriksaan kelengkapan, konsistensi, akurasi, validitas, dan kesesuaian dengan konsep serta definisi.'],
    ['metadata', 'Pengelolaan Metadata dan Diseminasi', 'area', 0, 'Penyusunan metadata, dokumentasi, serta mekanisme penyimpanan, penyajian, dan publikasi data.']] }] },
  { id: 'waktu', label: 'Waktu & Volume', bagian: [
    { bab: 'G. JANGKA WAKTU PELAKSANAAN', isian: [
      ['jadwal_tabel', 'Jadwal Pelaksanaan', 'jadwal', 1, 'Lima tahapan baku (A. Perencanaan/Persiapan s.d. E. Penyajian). Pilih tanggal mulai dan selesai tiap tahapan di kalender, atau gunakan Susun otomatis.'],
      ['lama', 'Lama Pelaksanaan', 'teks', 1, 'Jangka waktu penyelesaian seluruh tahapan, mis. 6 (enam) bulan, Juni s.d. November.']] },
    { bab: 'H. SPESIFIKASI TEKNIS DAN VOLUME PEKERJAAN', isian: [
      ['spesifikasi', 'Spesifikasi Teknis', 'area', 0, 'Desain instrumen, metode pengumpulan data, kriteria responden/sumber data, prosedur pemeriksaan, dan standar pengolahan.'],
      ['volume', 'Volume Pekerjaan', 'area', 1, 'Target kuantitatif: jumlah variabel, responden, dokumen yang dikompilasi, wilayah pendataan, atau dataset yang dihasilkan.']] }] },
  { id: 'pengesahan', label: 'Penutup & Pengesahan', bagian: [
    { bab: 'I. PENUTUP', isian: [['penutup', 'Penutup', 'area', 1, 'Pernyataan bahwa KAK disusun sebagai pedoman operasional. Kalimat bawaan sudah terisi.']] },
    { bab: 'PENGESAHAN · TEMPAT DAN TANGGAL', isian: [
      ['tempat', 'Tempat Penyusunan', 'teks', 1, 'Mis. Kediri.'],
      ['tanggal', 'Tanggal Penyusunan', 'tanggal', 1, 'Tanggal KAK ditandatangani.']] },
    { bab: 'PENGESAHAN · KEPALA PERANGKAT DAERAH (MENGESAHKAN)', isian: [
      ['kepala_jabatan', 'Jabatan Kepala Perangkat Daerah', 'teks', 1, 'Pejabat yang mengesahkan KAK, mis. Kepala Dinas Pendidikan.'],
      ['kepala_nama', 'Nama Kepala Perangkat Daerah', 'teks', 1, 'Nama jelas beserta gelar.'],
      ['kepala_pangkat', 'Pangkat / Golongan Kepala', 'teks', 0, 'Mis. Pembina Utama Muda (IV/c).'],
      ['kepala_nip', 'NIP Kepala Perangkat Daerah', 'teks', 1, '18 digit tanpa spasi.']] },
    { bab: 'PENGESAHAN · PPTK / PENANGGUNG JAWAB (MENYUSUN)', isian: [
      ['pptk_nama', 'Nama PPTK / Penanggung Jawab', 'teks', 1, 'Pejabat Pelaksana Teknis Kegiatan yang menyusun KAK.'],
      ['pptk_pangkat', 'Pangkat / Golongan PPTK', 'teks', 0, 'Mis. Penata Tingkat I (III/d).'],
      ['pptk_nip', 'NIP PPTK', 'teks', 1, '18 digit tanpa spasi.']] }] }
];
CC.KAK_BAWAAN = {
  dasar_hukum: '1. Undang-Undang Nomor 16 Tahun 1997 tentang Statistik;\n2. Peraturan Presiden Nomor 39 Tahun 2019 tentang Satu Data Indonesia;\n3. Peraturan Menteri Dalam Negeri Nomor 5 Tahun 2024 tentang Satu Data Pemerintahan Dalam Negeri;\n4. Peraturan Bupati Kediri Nomor 12 Tahun 2024 tentang Pedoman Penyusunan Kerangka Acuan Kerja;\n5. Peraturan Bupati Kediri tentang Satu Data Kabupaten Kediri;\n6. Peraturan Bupati Kediri tentang Kedudukan, Susunan Organisasi, Tugas dan Fungsi serta Tata Kerja Perangkat Daerah.',
  tahapan: 'a. Identifikasi kebutuhan data dan tujuan;\nb. Konsultasi dan konfirmasi kebutuhan data;\nc. Identifikasi konsep, definisi, dan variabel;\nd. Pemeriksaan ketersediaan data;\ne. Penyusunan instrumen dan metodologi;\nf. Pengumpulan data;\ng. Pemeriksaan dan validasi data;\nh. Pengolahan dan analisis data;\ni. Penyusunan laporan dan publikasi/diseminasi.',
  penutup: 'Kerangka Acuan Kerja ini disusun sebagai pedoman operasional penyelenggaraan kegiatan statistik sektoral agar dapat dilaksanakan secara terarah, efektif, efisien, terukur, dan dapat dipertanggungjawabkan.',
  sumber_dana: 'APBD Kabupaten Kediri', tempat: 'Kediri', metode_jenis: 'Kompilasi Produk Administrasi',
  jadwal_tabel: [['Perencanaan/Persiapan', []], ['Pelaksanaan Lapangan', []], ['Pengolahan', []], ['Analisis', []], ['Penyajian', []]]
};
/* Jadwal KAK baku: 5 tahapan tetap (A–E), masing-masing tanggal mulai & selesai */
CC.JADWAL_KAK = ['Perencanaan/Persiapan', 'Pelaksanaan Lapangan', 'Pengolahan', 'Analisis', 'Penyajian'];
CC.JADWAL_POLA = [[4, /saji|nyaji|laporan|publikasi|diseminasi|metadata|rilis/i], [1, /lapang|umpul|pendataan|kompilasi|survei|cacah|sensus/i], [2, /olah|riksa|validasi|editing|entri|bersih/i], [3, /analis|tabulasi/i], [0, /rencana|persiapan|identifikasi|instrumen|metodolog|konsep|sosialisasi|formulir|kuesioner|koordinasi/i]];
CC.jadwalBaku = function (rows) {                             // baris bebas (format lama) → 5 tahapan baku; rentang digabung (paling awal s.d. paling akhir)
  var out = CC.JADWAL_KAK.map(function (n) { return { n: n, b: [], a: '', z: '' }; });
  (Array.isArray(rows) ? rows : []).forEach(function (r, i) {
    var nama = String((r && r[0]) || ''), idx = CC.JADWAL_KAK.indexOf(nama);
    if (idx < 0) { for (var j = 0; j < CC.JADWAL_POLA.length; j++) if (CC.JADWAL_POLA[j][1].test(nama)) { idx = CC.JADWAL_POLA[j][0]; break; } }
    if (idx < 0 && rows.length === 5) idx = i;
    if (idx < 0) return;
    var o = out[idx], a = r[2] || '', z = r[3] || '';
    (r[1] || []).forEach(function (b) { if (o.b.indexOf(b) < 0) o.b.push(b); });
    if (a && (!o.a || a < o.a)) o.a = a; if (z && (!o.z || z > o.z)) o.z = z;
  });
  return out.map(function (o) { var x = [o.n, o.b.sort(function (p, q) { return p - q; })]; if (o.a || o.z) x.push(o.a, o.z); return x; });
};
/* daftar isian rata (kunci → definisi) dan kelengkapan isian wajib */
CC.kakIsian = function () {
  if (CC._kakIsian) return CC._kakIsian;
  var m = {}; CC.KAK_FORMAT.forEach(function (t) { t.bagian.forEach(function (b) { b.isian.forEach(function (f) { m[f[0]] = { k: f[0], label: f[1], jenis: f[2], wajib: !!f[3], petunjuk: f[4], tab: t.id, bab: b.bab }; }); }); });
  return (CC._kakIsian = m);
};
CC.kakTerisi = function (v) { return Array.isArray(v) ? v.some(function (r) { return r && ((r[1] && r[1].length) || (r[2] && r[3])); }) : String(v === undefined || v === null ? '' : v).trim() !== ''; };
CC.kakKelengkapan = function (isi) {
  var m = CC.kakIsian(), w = Object.keys(m).filter(function (k) { return m[k].wajib; }), ok = w.filter(function (k) { return CC.kakTerisi((isi || {})[k]); }).length;
  return w.length ? Math.round(ok / w.length * 100) : 0;
};

CC.OUTPUT_KEBIJAKAN = ['Belum ditentukan', 'SK', 'SE', 'Perbup', 'Perda', 'Tidak memerlukan regulasi'];

/* Lampu kesiapan (PRD Lampiran A): Hijau = semua wajib & >=80%; Merah = ada wajib kosong & <50%; selain itu Kuning. */
CC.lampuKAK = function (ceklis) {
  ceklis = ceklis || {};
  var total = CC.KAK_ITEMS.length, ok = 0, wajibOk = true;
  CC.KAK_ITEMS.forEach(function (it) {
    var v = !!ceklis[it.kode];
    if (v) ok++;
    else if (it.wajib) wajibOk = false;
  });
  var pct = Math.round(ok / total * 100);
  var lampu = wajibOk && pct >= 80 ? 'HIJAU' : (!wajibOk && pct < 50 ? 'MERAH' : 'KUNING');
  return { lampu: lampu, skor: pct, terpenuhi: ok, total: total, wajibOk: wajibOk };
};

/* Kemajuan penyusunan KAK = kelengkapan isian wajib dokumen. Lampu disimpan untuk Berita Acara & laporan:
   HIJAU = dokumen lengkap (100%), KUNING = sebagian (50–99%), MERAH = baru dimulai (<50%). */
CC.lampuDok = function (kelengkapan) {
  var k = Math.max(0, Math.min(100, Number(kelengkapan) || 0));
  return { lampu: k >= 100 ? 'HIJAU' : k >= 50 ? 'KUNING' : 'MERAH', skor: k };
};
/* Jeda minimal (hari kalender) antara selesainya tahap A (Perencanaan/Persiapan) dan dimulainya tahap B–E. Diatur Super Admin. */
CC.kakJeda = function () { var n = Math.round(Number(CC.setting('KAK_JEDA_HARI'))); return n >= 0 && n <= 90 ? n : 5; };
CC.tambahHari = function (iso, n) { var d = new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
CC.cekJedaJadwal = function (rows) {                           // '' bila sesuai; selain itu pesan galat
  rows = CC.jadwalBaku(rows); var a = rows[0] && rows[0][3], n = CC.kakJeda();
  if (!a || !n) return '';
  var min = CC.tambahHari(a, n), salah = rows.slice(1).filter(function (r) { return r[2] && r[2] < min; });
  return salah.length ? 'Tahap ' + salah.map(function (r) { return r[0]; }).join(', ') + ' harus dimulai paling cepat ' + n + ' hari kalender setelah Perencanaan/Persiapan selesai (mulai ' + min + ' atau sesudahnya).' : '';
};
/* Template pesan pengingat KAK (tombol Ingatkan OPD). Dapat diubah Admin/Super Admin di Pengaturan → Desk & Romantik. */
CC.KAK_INGAT_BAWAAN = [
  { judul: 'Pengingat ramah', isi: 'Yth. {nama},\nKami mengingatkan penyusunan KAK *{kegiatan}* ({opd}) di SIPANDU saat ini {progres}% ({status}).\nMohon dilengkapi dan dikirim sebelum {batas}.\nTerima kasih.\n— {instansi}' },
  { judul: 'Tenggat desk', isi: 'Yth. {nama},\nBatas desk KAK tinggal *{sisa} hari* lagi ({batas}).\nKAK *{kegiatan}* masih {progres}%. Silakan lengkapi isian wajib lalu klik *Kirim KAK* di menu Desk KAK.\n{link}\n— {instansi}' },
  { judul: 'Belum mulai', isi: 'Yth. {nama},\nKegiatan *{kegiatan}* sudah diusulkan di Romantik, tetapi KAK-nya belum disusun.\nSilakan buka SIPANDU → Desk KAK → tab Usulan → *Tambah KAK*.\n{link}\n— {instansi}' },
  { judul: 'Singkat', isi: 'Pengingat SIPANDU: KAK {kegiatan} ({opd}) {progres}% — mohon segera dilengkapi. Terima kasih.' },
  { judul: 'Apresiasi KAK selesai', isi: 'Yth. {nama},\nTerima kasih! KAK *{kegiatan}* ({opd}) telah *terkonfirmasi diterima* walidata dengan kelengkapan {progres}%.\nApresiasi atas penyusunan yang tuntas dan tepat waktu. Selanjutnya kami dampingi hingga pelaksanaan kegiatan.\n— {instansi}' }
];
/* template wajib: tetap tersedia walau admin sudah menyimpan daftar sendiri (dipakai tombol Kirim apresiasi) */
CC.tplGabung = function (simpan, bawaan, wajib) {
  wajib.forEach(function (j) { if (!simpan.some(function (x) { return x.judul === j; })) { var b = bawaan.filter(function (x) { return x.judul === j; })[0]; if (b) simpan.push(b); } });
  return simpan;
};
/* Template pengingat Pemutakhiran Data (tombol Ingatkan di halaman Pemutakhiran Data).
   Variabel tambahan: {capaian} daftar capaian, {kurang} daftar kekurangan, {kurang_singkat} satu baris, {total} jumlah data. */
CC.DATA_INGAT_BAWAAN = [
  { judul: 'Capaian & kekurangan', isi: 'Yth. {nama},\nKemajuan pemutakhiran daftar data sektoral *{opd}* di SIPANDU saat ini *{progres}%* ({total} data).\n\n*Capaian:*\n{capaian}\n\n*Masih perlu dilengkapi:*\n{kurang}\n\nMohon dilengkapi paling lambat *{batas}* (sisa {sisa} hari). Kami tunggu, terima kasih.\n{link}\n— {instansi}' },
  { judul: 'Tenggat dekat', isi: 'Yth. {nama},\nBatas pemutakhiran daftar data tinggal *{sisa} hari* lagi ({batas}).\nKemajuan {opd} baru *{progres}%*. Yang belum: {kurang_singkat}.\nMohon segera dilengkapi di menu Pemutakhiran Data.\n{link}\n— {instansi}' },
  { judul: 'Singkat', isi: 'Pengingat SIPANDU: pemutakhiran data {opd} {progres}% — kurang: {kurang_singkat}. Ditunggu sampai {batas}. Terima kasih.' },
  { judul: 'Jadwal rilis & verifikasi', isi: 'Yth. {nama},\nDaftar data {opd} sudah {progres}% dimutakhirkan, terima kasih.\nSisa pekerjaan:\n{kurang}\n\nMohon lengkapi *jadwal rilis* tiap data (atau tandai Harian/IOP) sebelum *{batas}*.\n{link}\n— {instansi}' },
  { judul: 'Apresiasi data lengkap', isi: 'Yth. {nama},\nTerima kasih! Pemutakhiran daftar data sektoral *{opd}* sudah *{progres}%* lengkap ({total} data).\n{capaian}\n\nApresiasi atas kerja sama dan ketepatan waktunya. Sampai jumpa di tahap berikutnya.\n— {instansi}' }
];
/* Template laporan WhatsApp Super Admin → masing-masing PIC: kemajuan Pemutakhiran Data & penyusunan KAK OPD dampingannya.
   Variabel: {nama} PIC, {tanggal}, {jumlah_opd}, {data_persen}, {kak_persen}, {rincian} per OPD (data + KAK), {rincian_data}, {rincian_kak},
   {prioritas} OPD yang perlu segera ditindaklanjuti, {batas}, {sisa}, {link}, {instansi}. */
/* Isian variabel bersama pesan WhatsApp ({tanggal} {batas} {sisa} {link} {instansi} + variabel buatan sendiri).
   Diatur Admin/Super Admin di Pengaturan → Desk & Romantik → "Isian variabel pesan"; kosong = ikut pengaturan umum. */
CC.TPL_VAR_OTOMATIS = ['nama', 'opd', 'kegiatan', 'judul', 'progres', 'status', 'total', 'capaian', 'kurang', 'kurang_singkat', 'tanggal', 'batas', 'sisa', 'link', 'instansi',
  'jumlah_opd', 'data_persen', 'kak_persen', 'rincian', 'rincian_data', 'rincian_kak', 'prioritas'];
CC.TPL_FORMAT_TGL = ['hari', 'panjang', 'pendek', 'angka'];
CC.tplVarAtur = function () { var s = CC.json(CC.setting('TPL_VAR'), {}); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; };
CC.tplVar = function () {
  var s = CC.tplVarAtur(), batas = CC.validTanggal(s.batas) ? s.batas : CC.setting('BATAS_DESK'), sisa = '';
  if (CC.validTanggal(batas)) sisa = String(Math.max(0, Math.round((new Date(batas + 'T00:00:00Z') - new Date(CC.ts().slice(0, 10) + 'T00:00:00Z')) / 864e5)));
  return {
    instansi: CC.str(s.instansi, 200).trim() || CC.setting('NAMA_INSTANSI'), link: CC.str(s.link, 300).trim() || CC.setting('APP_URL'),
    batas: batas, sisa: sisa, formatTanggal: CC.TPL_FORMAT_TGL.indexOf(s.formatTanggal) >= 0 ? s.formatTanggal : 'panjang',
    sisaLewat: CC.str(s.sisaLewat, 60), tambahan: (Array.isArray(s.tambahan) ? s.tambahan : []).filter(function (x) { return x && x.kode; }).slice(0, 20),
    atur: { instansi: s.instansi || '', link: s.link || '', batas: s.batas || '', formatTanggal: s.formatTanggal || 'panjang', sisaLewat: s.sisaLewat || '' },
    umum: { instansi: CC.setting('NAMA_INSTANSI'), link: CC.setting('APP_URL'), batas: CC.setting('BATAS_DESK') }
  };
};
CC.tplVarBersihkan = function (p) {
  p = p || {};
  var lama = CC.tplVarAtur(), out = {
    instansi: CC.str(p.instansi, 200).trim(), link: CC.str(p.link, 300).trim().replace(/\/+$/, ''), batas: CC.str(p.batas, 10).trim(),
    formatTanggal: CC.TPL_FORMAT_TGL.indexOf(p.formatTanggal) >= 0 ? p.formatTanggal : 'panjang', sisaLewat: CC.str(p.sisaLewat, 60).trim()
  };
  if (out.batas && !CC.validTanggal(out.batas)) throw CC.galat('VALIDATION', 'Periksa isian.', { batas: 'Format tanggal tidak valid.' });
  if (out.link && !/^https?:\/\//i.test(out.link)) throw CC.galat('VALIDATION', 'Periksa isian.', { link: 'Tautan harus diawali https://' });
  var lihat = {};
  out.tambahan = (Array.isArray(p.tambahan) ? p.tambahan : lama.tambahan || []).slice(0, 20).map(function (x) {
    var kode = CC.str(x && x.kode, 30).trim().toLowerCase().replace(/^\{|\}$/g, '').replace(/\s+/g, '_');
    return { kode: kode, nilai: CC.str(x && x.nilai, 500), ket: CC.str(x && x.ket, 80).trim() };
  }).filter(function (x) {
    if (!x.kode && !x.nilai) return false;
    if (!/^[a-z][a-z0-9_]{1,29}$/.test(x.kode)) throw CC.galat('VALIDATION', 'Nama variabel {' + x.kode + '} tidak valid. Pakai huruf kecil, angka, atau garis bawah (mis. narahubung).');
    if (CC.TPL_VAR_OTOMATIS.indexOf(x.kode) >= 0) throw CC.galat('VALIDATION', 'Variabel {' + x.kode + '} sudah dipakai sistem. Pilih nama lain.');
    if (lihat[x.kode]) throw CC.galat('VALIDATION', 'Variabel {' + x.kode + '} tertulis dua kali.');
    lihat[x.kode] = 1; return true;
  });
  return out;
};
CC.LAPORAN_PIC_BAWAAN = [
  { judul: 'Laporan lengkap', isi: 'Yth. {nama},\nBerikut rekap kemajuan *{jumlah_opd} OPD dampingan* Anda di SIPANDU per {tanggal}:\n\n📊 Pemutakhiran data rata-rata *{data_persen}%*\n📝 Penyusunan KAK rata-rata *{kak_persen}%*\n\n{rincian}\n\n*Perlu segera ditindaklanjuti:*\n{prioritas}\n\nMohon dibantu pendampingannya sebelum *{batas}* (sisa {sisa} hari). Terima kasih.\n{link}\n— {instansi}' },
  { judul: 'Fokus tindak lanjut', isi: 'Yth. {nama},\nRekap singkat OPD dampingan per {tanggal}: data *{data_persen}%*, KAK *{kak_persen}%*.\n\n*Mohon segera ditindaklanjuti:*\n{prioritas}\n\nBatas desk {batas} (sisa {sisa} hari). Terima kasih.\n— {instansi}' },
  { judul: 'Pemutakhiran data', isi: 'Yth. {nama},\nKemajuan *pemutakhiran daftar data* {jumlah_opd} OPD dampingan per {tanggal} (rata-rata *{data_persen}%*):\n\n{rincian_data}\n\nMohon dibantu agar OPD melengkapi sebelum {batas}. Terima kasih.\n{link}\n— {instansi}' },
  { judul: 'Penyusunan KAK', isi: 'Yth. {nama},\nKemajuan *penyusunan KAK* {jumlah_opd} OPD dampingan per {tanggal} (rata-rata *{kak_persen}%*):\n\n{rincian_kak}\n\nMohon dibantu agar KAK lengkap dan dikirim sebelum {batas}. Terima kasih.\n{link}\n— {instansi}' }
];
CC.laporanPicTpl = function () {
  var t = CC.json(CC.setting('LAPORAN_PIC_TPL'), null);
  t = Array.isArray(t) ? t.filter(function (x) { return x && x.isi; }).slice(0, 8).map(function (x) { return { judul: CC.str(x.judul, 60) || 'Template', isi: CC.str(x.isi, 1500) }; }) : [];
  return t.length ? t : CC.LAPORAN_PIC_BAWAAN;
};
CC.dataIngatTpl = function () {
  var t = CC.json(CC.setting('DATA_INGAT_TPL'), null);
  t = Array.isArray(t) ? t.filter(function (x) { return x && x.isi; }).slice(0, 8).map(function (x) { return { judul: CC.str(x.judul, 60) || 'Template', isi: CC.str(x.isi, 1500) }; }) : [];
  return t.length ? CC.tplGabung(t, CC.DATA_INGAT_BAWAAN, ['Apresiasi data lengkap']) : CC.DATA_INGAT_BAWAAN;
};
CC.kakIngatTpl = function () {
  var t = CC.json(CC.setting('KAK_INGAT_TPL'), null);
  t = Array.isArray(t) ? t.filter(function (x) { return x && x.isi; }).slice(0, 8).map(function (x) { return { judul: CC.str(x.judul, 60) || 'Template', isi: CC.str(x.isi, 1500) }; }) : [];
  return t.length ? CC.tplGabung(t, CC.KAK_INGAT_BAWAAN, ['Apresiasi KAK selesai']) : CC.KAK_INGAT_BAWAAN;
};

/* Data Geospasial: bentuk data (vektor titik/garis/poligon, raster, tabular, 3D) */
CC.GEO_BENTUK = [
  { kode: 'TITIK', grup: 'Vektor', nama: 'Titik (Point)', ket: 'Objek dengan lokasi atau koordinat tertentu.', contoh: 'Lokasi sekolah, puskesmas, kantor pemerintahan, menara telekomunikasi', format: ['Shapefile (.shp)', 'GeoJSON', 'KML/KMZ', 'GeoPackage (.gpkg)', 'CSV koordinat'] },
  { kode: 'GARIS', grup: 'Vektor', nama: 'Garis (Line)', ket: 'Objek geografis yang memiliki panjang.', contoh: 'Jalan kabupaten, jaringan sungai, jaringan irigasi, jaringan listrik', format: ['Shapefile (.shp)', 'GeoJSON', 'KML/KMZ', 'GeoPackage (.gpkg)'] },
  { kode: 'POLIGON', grup: 'Vektor', nama: 'Poligon (Polygon)', ket: 'Objek geografis yang memiliki luasan atau area.', contoh: 'Batas desa/kecamatan, kawasan hutan, area persawahan, wilayah rawan bencana', format: ['Shapefile (.shp)', 'GeoJSON', 'KML/KMZ', 'GeoPackage (.gpkg)'] },
  { kode: 'RASTER', grup: 'Raster', nama: 'Raster (grid/piksel)', ket: 'Kumpulan sel atau piksel dalam baris dan kolom; tiap piksel bernilai.', contoh: 'Citra satelit, foto udara, DEM, peta curah hujan, tutupan lahan', format: ['GeoTIFF (.tif)', 'IMG (.img)', 'JPEG2000 (.jp2)', 'ECW'] },
  { kode: 'TABULAR', grup: 'Tabular', nama: 'Tabular bereferensi geografis', ket: 'Tabel atribut atau statistik yang terhubung ke wilayah/objek.', contoh: 'Jumlah penduduk per kecamatan, data sensus per desa, atribut nama jalan', format: ['Excel (.xlsx)', 'CSV', 'Database'] },
  { kode: '3D', grup: '3D', nama: 'Tiga Dimensi (3D)', ket: 'Objek dengan panjang, lebar, dan tinggi.', contoh: 'Model bangunan, model elevasi 3D, simulasi banjir', format: ['CityGML', 'OBJ / glTF', 'LAS/LAZ (point cloud)'] }
];
/* Tim PIC pendamping OPD (dipakai sebagai saran di Pengaturan → PIC Pengampu) */
CC.PIC_TIM = ['Ali', 'Diesta', 'Safril'];

/* Modul C — Romantik */
CC.CARA_KEGIATAN = ['Survei', 'Kompilasi Produk Administrasi', 'Sensus', 'Cara lain sesuai perkembangan TI'];
CC.ROM_ITEMS = [
  { kode: 'R1', teks: 'KAK / Proposal Kegiatan Statistik', ket: 'Latar belakang, tujuan, dan ruang lingkup pengumpulan data 2027.' },
  { kode: 'R2', teks: 'Rancangan Kuesioner & Variabel', ket: 'Daftar pertanyaan terstruktur sesuai standar metadata statistik sektoral.' },
  { kode: 'R3', teks: 'Metodologi & Rencana Analisis', ket: 'Populasi, sampel, metode penarikan sampel, dan tabulasi output.' },
  { kode: 'R4', teks: 'Jadwal & Anggaran Pelaksanaan', ket: 'Linimasa rinci pengumpulan data hingga diseminasi hasil.' },
  { kode: 'R5', teks: 'Metadata Kegiatan & Variabel (MS-Keg, MS-Var)', ket: 'Diisi di aplikasi Romantik BPS sebelum pengajuan rekomendasi.' },
  { kode: 'R6', teks: 'Rekomendasi BPS terbit', ket: 'Nomor rekomendasi kegiatan statistik dari BPS Kabupaten Kediri.' }
];
CC.ROM_STATUS = { BELUM: 'Belum Ada', PROSES: 'Dalam Proses', SIAP: 'Siap' };
/* Daftar label proses Romantik: dibuat Super Admin (Pengaturan → Desk & Romantik), diisi Admin/Super Admin per kegiatan, dilihat OPD. */
CC.romItems = function () {
  var t = CC.json(CC.setting('ROM_CEKLIS'), null);
  t = Array.isArray(t) ? t.filter(function (x) { return x && x.kode && x.teks; }).slice(0, 15).map(function (x) { return { kode: CC.str(x.kode, 12), teks: CC.str(x.teks, 80), ket: CC.str(x.ket, 200) }; }) : [];
  return t.length ? t : CC.ROM_ITEMS;
};
/* Peta jalan mundur dari tanggal lapangan (hari relatif) */
CC.ROM_TAHAP = [
  { kode: 'T1', nama: 'Identifikasi', hari: -120, syarat: [] },
  { kode: 'T2', nama: 'Penyusunan KAK', hari: -100, syarat: ['R1'] },
  { kode: 'T3', nama: 'Submit Romantik', hari: -75, syarat: ['R2', 'R3', 'R4', 'R5'] },
  { kode: 'T4', nama: 'Verifikasi BPS', hari: -50, syarat: ['R6'] },
  { kode: 'T5', nama: 'Turun Lapangan', hari: 0, syarat: [] }
];

/* Notifikasi WhatsApp (WhatsApp Gateway). wajib = tetap dikirim walau saklar matriks mati / penerima opt-out. */
CC.NOTIF_EVENTS = {
  OTP_LOGIN: { label: 'Kode masuk (OTP)', wajib: true, bawaan: true,
    pesan: '*{kode}* adalah kode masuk SIPANDU Anda. Berlaku 5 menit dan hanya sekali pakai.\nJangan bagikan kode ini kepada siapa pun.' },
  RESET_SANDI: { label: 'Sandi sementara dari admin', wajib: true, bawaan: true,
    pesan: 'Yth. {nama},\nSandi sementara SIPANDU Anda: *{sandi}*\nSegera ganti setelah masuk.\n— {instansi}' },
  BA_FINAL: { label: 'Berita Acara Desk final (PDF)', bawaan: true,
    pesan: 'Yth. {nama},\nBerita Acara Desk *{opd}* nomor *{nomor}* telah final.\nUnduh PDF: {link}\n— {instansi}' },
  USULAN_DIPUTUS: { label: 'Usulan perubahan diverifikasi (ke pengaju)', bawaan: true,
    pesan: 'Yth. {nama},\nUsulan {jenis} data "{data}" *{status}* oleh PIC.{catatan}\n— {instansi}' },
  GEO_USUL: { label: 'Usulan data geospasial dari OPD (ke PIC pengampu)', bawaan: false,
    pesan: '{opd} mengusulkan data geospasial "{data}" ({bentuk}). Mohon diverifikasi di SIPANDU.' },
  USULAN_BARU: { label: 'Usulan baru masuk (ke PIC pengampu)', bawaan: false,
    pesan: 'Usulan {jenis} dari {opd}: "{data}".\nMohon diverifikasi di SIPANDU.' },
  KAK_SUBMIT: { label: 'KAK selesai & dikirim OPD (ke PIC pengampu)', bawaan: false,
    pesan: '{opd} mengirim KAK "{sub}" (kelengkapan dokumen {progres}%).' },
  HADIR_DISETUJUI: { label: 'Perwakilan disetujui (akun sementara)', bawaan: true,
    pesan: 'Yth. {nama},\nAnda terdaftar sebagai perwakilan *{opd}* di SIPANDU sampai {sampai}.\nMasuk: {link}\nUsername: *{username}*\nSandi awal: *{sandi}* (atau pilih OTP WhatsApp)\n— {instansi}' },
  HADIR_MASUK: { label: 'Perwakilan baru menunggu persetujuan (ke admin)', bawaan: false,
    pesan: 'Perwakilan {opd}: {nama} ({hp}) menunggu persetujuan di daftar hadir {sesi}.' },
  BLAST: { label: 'Pesan massal (blast) dari admin', bawaan: true, pesan: '{pesan}' }
};

/* Pengaturan biasa (kelas C, sheet PENGATURAN). Rahasia (token WhatsApp Gateway, secret sesi) TIDAK di sini — ada di Script Properties. */
CC.SETTING_DEFAULT = {
  NAMA_INSTANSI: 'Dinas Komunikasi dan Informatika Kabupaten Kediri',
  NAMA_PEMDA: 'Pemerintah Kabupaten Kediri',
  KOTA: 'Kediri',
  BATAS_DESK: '2026-12-31',
  APP_URL: '',
  TTD_AKTIF: 'YA',                                   // formulir tanda tangan publik (#/ttd)
  TTD_JUDUL: 'Pengumpulan Tanda Tangan',
  TTD_MERK: 'YA',                                    // tulisan "SIPANDU · instansi" di header formulir publik
  TTD_KAKI: 'YA',                                    // tulisan hak cipta di footer formulir publik
  TTD_PH_NAMA: 'Sesuai dokumen resmi, beserta gelar',
  TTD_PH_NRP: 'Nomor Registrasi Pokok',
  TTD_PH_PAD: 'Tanda tangan di sini',
  TTD_BASE_VERCEL: 'https://sipandu-black.vercel.app',
  TTD_BASE_KEDIRI: 'https://sipandu.kedirikab.go.id',
  TTD_KET: 'Isi nama lengkap dan NRP, lalu bubuhkan tanda tangan Anda. Tanda tangan dari foto kertas otomatis dibuat berlatar transparan.',
  NOTIF_WA_AKTIF: 'YA',
  NOTIF_MATRIKS: '{}',
  BA_KOP_1: 'PEMERINTAH KABUPATEN KEDIRI',
  BA_KOP_2: 'DINAS KOMUNIKASI DAN INFORMATIKA',
  BA_KOP_3: 'Jl. Soekarno Hatta No. 1, Kediri',
  BA_JUDUL: 'BERITA ACARA DESK PEMUTAKHIRAN DAFTAR DATA STATISTIK SEKTORAL TAHUN 2027 DAN KESIAPAN KAK',
  BA_TEMPAT: 'Ruang Rapat Dinas Komunikasi dan Informatika Kabupaten Kediri',
  BA_PEMBUKA: 'Pada hari ini {hari} tanggal {tanggal}, bertempat di {tempat}, telah dilaksanakan Desk Pemutakhiran Daftar Data Statistik Sektoral Tahun 2027 dan Kesiapan Kerangka Acuan Kerja (KAK) bersama {opd}, dengan hasil sebagai berikut:',
  BA_PENUTUP: 'Demikian berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.',
  BA_CATATAN_HUKUM: 'Indikasi bentuk kebijakan (SK, SE, Perbup, Perda) dalam berita acara ini bukan keputusan final. Keputusan akhir berada di Bagian Hukum.',
  BA_JABATAN_PIC: 'PIC SIPANDU',
  BA_TTD_KEPALA: 'TIDAK',
  BLAST_BATCH: '20',
  BLAST_JEDA: '5',
  WA_PENGIRIM: '', WA_NAMA_KONTAK: 'Admin Statistik Kominfo', WA_KATA_BALAS: 'Oke',
  WA_AJAKAN_AKTIF: 'YA',
  MONEV_TAHUN: '2026', MONEV_PER: '2026-09-02', MONEV_AWAL: '',
  /* kartu pengumuman di pojok kiri bawah: {sisa} = sisa hari menuju BATAS_DESK, {batas} = tanggal batas, {tahun} = tahun data */
  SB_AKTIF: 'YA', SB_JUDUL: 'Desk Data {tahun}', SB_ISI: 'Batas akhir konfirmasi data sektoral tinggal {sisa} hari lagi ({batas}).', SB_TAUTAN: '#/data', SB_WARNA: 'lime',
  /* pengumuman pop-up setelah masuk */
  POPUP_AKTIF: 'TIDAK', POPUP_JUDUL: '', POPUP_ISI: '', POPUP_PERAN: 'SEMUA', POPUP_SAMPAI: '', POPUP_TOMBOL: '', POPUP_TAUTAN: '', POPUP_VERSI: '1',
  CADANGAN_OTOMATIS: 'MINGGUAN',
  /* nilai variabel pengumuman: kosong = otomatis ({tahun} = tahun data, {batas} = BATAS_DESK) */
  SB_TAHUN: '', SB_BATAS: '',
  /* keamanan masuk: kunci username setelah N kali gagal selama M menit */
  LOGIN_MAKS_GAGAL: '5', LOGIN_KUNCI_MENIT: '15',
  /* Desk KAK & Romantik: jeda minimal setelah tahap A, template pengingat (JSON), daftar label proses Romantik (JSON; kosong = bawaan) */
  KAK_JEDA_HARI: '5', KAK_INGAT_TPL: '', DATA_INGAT_TPL: '', ROM_CEKLIS: '',
  WA_AJAKAN_TEKS: '📌 Simpan nomor ini sebagai *{kontak}*, lalu balas *{kata}*. Dengan begitu WhatsApp tidak menganggap pesan SIPANDU sebagai spam.'
};
CC.SETTING_PUBLIK = ['SB_TAHUN', 'SB_BATAS', 'NAMA_INSTANSI', 'NAMA_PEMDA', 'KOTA', 'BATAS_DESK', 'APP_URL', 'BA_KOP_1', 'BA_KOP_2', 'BA_KOP_3', 'BA_CATATAN_HUKUM',
  'SB_AKTIF', 'SB_JUDUL', 'SB_ISI', 'SB_TAUTAN', 'SB_WARNA', 'POPUP_AKTIF', 'POPUP_JUDUL', 'POPUP_ISI', 'POPUP_PERAN', 'POPUP_SAMPAI', 'POPUP_TOMBOL', 'POPUP_TAUTAN', 'POPUP_VERSI'];

/* ===== Logika_Inti.gs ===== */
/* Logika_Inti.gs — Inti logika bersama: penanganan aksi + RBAC, token sesi HMAC, cakupan OPD, log, notifikasi, utilitas.
   Adaptor (server: Kode.gs, demo: js/demo.js) wajib mengisi CC.env:
     db{all,get,insert,update,append,tail} · now · uuid · hmac · hashPass · kodeAcak · sandiAcak · b64u · unb64u · lock
     kv{get,put,remove} · revAt · setRev · seq · darurat · antreBaru · demo */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.SESI_JAM = 8;
CC.SESI_MENIT = 30;            // sesi berakhir setelah 30 menit tanpa permintaan; tiap permintaan setelah 5 menit memperpanjang token
CC._memo = CC._memo || {};

CC.galat = function (code, message, fields) { var e = new Error(message); e.code = code; e.fields = fields || null; return e; };

/* ---------- pintu masuk logika: RBAC + jalankan aksi */
CC.handle = function (req) {
  CC._memo = {};
  var a = CC.A[req.action];
  if (!a) return { ok: false, error: { code: 'VALIDATION', message: 'Aksi tidak dikenal: ' + req.action } };
  var ctx = { user: null, sesi: {}, action: req.action };
  try {
    if (!a.publik) {
      var u = CC.verifikasiToken(req.token, ctx.sesi);
      if (!u) return { ok: false, error: { code: 'AUTH_REQUIRED', message: 'Sesi Anda berakhir. Silakan masuk kembali.' } };
      ctx.user = u;
      if (!a.peran || (a.peran !== R_SEMUA && a.peran.indexOf(u.peran) < 0)) throw CC.galat('FORBIDDEN', 'Peran Anda tidak memiliki akses untuk tindakan ini.');
      if (a.tulis && !CC.PERAN[u.peran].tulis) throw CC.galat('FORBIDDEN', 'Peran Pimpinan hanya dapat melihat data.');
    }
    var p = req.payload || {};
    var data = a.tulis ? CC.env.lock(function () { CC._memo = {}; return a.fn(ctx, p); }) : a.fn(ctx, p);
    var res = { ok: true, data: data === undefined ? null : data };
    if (ctx.sesi.tokenBaru) res.tokenBaru = ctx.sesi.tokenBaru;
    return res;
  } catch (e) {
    if (!e.code) { try { console.error('[' + req.action + '] ' + (e.stack || e.message)); } catch (x) { } }
    return { ok: false, error: { code: e.code || 'SERVER', message: e.code ? e.message : 'Terjadi kesalahan di server: ' + e.message, fields: e.fields || null } };
  }
};

/* ---------- token sesi stateless: payload.base64url + "." + HMAC(payload) */
/* akun aktif = kolom aktif YA dan (bila akun sementara) belum lewat masa berlaku */
CC.aktif = function (u) { return !!u && u.aktif === 'YA' && !(Number(u.berlaku_sampai) && CC.env.now().getTime() >= Number(u.berlaku_sampai)); };
CC.buatToken = function (u) {
  var now = Math.max(CC.env.now().getTime(), Number(CC.env.revAt(u.id) || 0));   // token baru selalu sesudah pencabutan terakhir
  var b = Number(u.berlaku_sampai || u.b) || 0, x = now + CC.SESI_MENIT * 60e3;
  var p = { u: u.id, r: u.peran, o: u.kode_opd || '', n: u.nama || '', i: now, x: b ? Math.min(x, b) : x };   // akun sementara: token berakhir bersama akunnya
  if (b) p.b = b;
  var body = CC.env.b64u(JSON.stringify(p));
  return body + '.' + CC.env.hmac(body);
};
CC.verifikasiToken = function (t, sesi) {
  if (!t) return null;
  var parts = String(t).split('.');
  if (parts.length !== 2 || !CC.samaAman(CC.env.hmac(parts[0]), parts[1])) return null;
  var p; try { p = JSON.parse(CC.env.unb64u(parts[0])); } catch (e) { return null; }
  var now = CC.env.now().getTime();
  if (!p.x || p.x < now || !CC.PERAN[p.r]) return null;
  var rev = Number(CC.env.revAt(p.u) || 0);
  if (rev && p.i < rev) return null;                                   // sesi dicabut (peran berubah / nonaktif / ganti sandi)
  var u = { id: p.u, peran: p.r, kode_opd: p.o, nama: p.n, b: p.b || 0 };
  if (sesi && now - p.i > 5 * 60e3 && !(p.b && p.x >= p.b)) sesi.tokenBaru = CC.buatToken(u);   // sesi bergeser (tidak melewati masa berlaku)
  return u;
};
CC.samaAman = function (a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

/* ---------- pembatas percobaan (5x gagal → kunci 15 menit) */
CC.batasGagal = function () {                                 // dari Pengaturan → Akun & Peran → Keamanan masuk
  var n = Number(CC.setting('LOGIN_MAKS_GAGAL')), m = Number(CC.setting('LOGIN_KUNCI_MENIT'));
  return { maks: n >= 3 && n <= 20 ? n : 5, menit: m >= 1 && m <= 360 ? m : 15 };
};
CC.cekBatasCoba = function (kunci) {
  var s = CC.env.kv.get('gagal_' + kunci);
  if (s && s.n >= CC.batasGagal().maks && s.sampai > CC.env.now().getTime()) {
    var menit = Math.ceil((s.sampai - CC.env.now().getTime()) / 60000);
    throw CC.galat('RATE_LIMIT', 'Terlalu banyak percobaan gagal. Coba lagi dalam ' + menit + ' menit.');
  }
};
CC.catatGagal = function (kunci) {
  var s = CC.env.kv.get('gagal_' + kunci) || { n: 0 }, b = CC.batasGagal();
  s.n++; s.sampai = CC.env.now().getTime() + b.menit * 60000;
  CC.env.kv.put('gagal_' + kunci, s, b.menit * 60);
  if (s.n >= b.maks) {                                           // catat agar Super Admin bisa melihat & membuka kuncinya
    var d = CC.env.kv.get('daftar_kunci') || {}; d[kunci] = { sampai: s.sampai, n: s.n }; CC.env.kv.put('daftar_kunci', d, 21600);
  }
};
CC.resetGagal = function (kunci) {
  CC.env.kv.remove('gagal_' + kunci);
  var d = CC.env.kv.get('daftar_kunci'); if (d && d[kunci]) { delete d[kunci]; CC.env.kv.put('daftar_kunci', d, 21600); }
};
CC.daftarTerkunci = function () {                              // [{username, jenis, sisaMenit, gagal}] yang masih terkunci
  var d = CC.env.kv.get('daftar_kunci') || {}, now = CC.env.now().getTime(), maks = CC.batasGagal().maks;
  return Object.keys(d).map(function (k) {
    var s = CC.env.kv.get('gagal_' + k); if (!s || s.n < maks || s.sampai <= now) return null;
    var i = k.indexOf('_'); return { username: k.slice(i + 1), jenis: k.slice(0, i) === 'otp' ? 'OTP' : 'Password', sisaMenit: Math.ceil((s.sampai - now) / 60000), gagal: s.n };
  }).filter(Boolean);
};

/* ---------- utilitas umum */
function pad2_(n) { return (n < 10 ? '0' : '') + n; }
CC.ts = function (d) { d = d || CC.env.now(); return d.getFullYear() + '-' + pad2_(d.getMonth() + 1) + '-' + pad2_(d.getDate()) + ' ' + pad2_(d.getHours()) + ':' + pad2_(d.getMinutes()) + ':' + pad2_(d.getSeconds()); };
CC.tgl = function (d) { d = d || CC.env.now(); return d.getFullYear() + '-' + pad2_(d.getMonth() + 1) + '-' + pad2_(d.getDate()); };
CC.id = function (prefix) { return prefix + '-' + CC.env.now().getTime().toString(36).toUpperCase() + CC.env.uuid().replace(/-/g, '').slice(0, 4).toUpperCase(); };
CC.str = function (v, max) { v = v === null || v === undefined ? '' : String(v).trim(); return max && v.length > max ? v.slice(0, max) : v; };
CC.norm = function (v) { return CC.str(v).toLowerCase(); };
CC.json = function (s, def) { if (s && typeof s === 'object') return s; try { return s ? JSON.parse(s) : def; } catch (e) { return def; } };
CC.wajib = function (p, daftar) {
  var kurang = {};
  daftar.forEach(function (k) { if (!CC.str(p[k[0]])) kurang[k[0]] = k[1] + ' wajib diisi.'; });
  if (Object.keys(kurang).length) throw CC.galat('VALIDATION', 'Periksa kembali isian yang ditandai.', kurang);
};
CC.validTanggal = function (s, tahun) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false;
  var d = new Date(s + 'T00:00:00');
  if (isNaN(d.getTime())) return false;
  return !tahun || d.getFullYear() === tahun;
};
CC.isiTemplate = function (tpl, v) { return String(tpl || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined && v[k] !== null ? String(v[k]) : ''; }); };
CC.inisial = function (nama) {
  var k = String(nama || '?').replace(/[,.].*$/, '').trim().split(/\s+/);
  return ((k[0] || '?').charAt(0) + (k.length > 1 ? k[k.length - 1].charAt(0) : '')).toUpperCase();
};

/* ---------- nomor HP: simpan 08…, kirim 62… */
CC.hp08 = function (v) {
  var s = String(v || '').replace(/[^\d+]/g, '');
  if (!s) return '';
  if (s.charAt(0) === '+') s = s.slice(1);
  if (s.indexOf('62') === 0) s = '0' + s.slice(2);
  else if (s.charAt(0) === '8') s = '0' + s;
  return s;
};
CC.hp62 = function (v) { var s = CC.hp08(v); return s ? '62' + s.slice(1) : ''; };
CC.hpValid = function (v) { return /^08\d{8,12}$/.test(CC.hp08(v)); };
CC.samarHp = function (v) { var s = CC.hp08(v); return s.length < 8 ? s : s.slice(0, 4) + '-xxxx-' + s.slice(-4); };

/* ---------- pengaturan (sheet PENGATURAN) */
CC.setting = function (k) {
  var r = CC.env.db.get('PENGATURAN', k);
  return r && r.nilai !== '' ? String(r.nilai) : (CC.SETTING_DEFAULT[k] !== undefined ? CC.SETTING_DEFAULT[k] : '');
};
CC.setSetting = function (k, v) {
  if (CC.env.db.get('PENGATURAN', k)) CC.env.db.update('PENGATURAN', k, { nilai: String(v) });
  else CC.env.db.insert('PENGATURAN', [{ kunci: k, nilai: String(v), keterangan: '' }]);
};

/* ---------- OPD & pengguna */
CC.opdSemua = function () {
  if (CC._memo.opd) return CC._memo.opd;
  var rows = CC.env.db.all('OPD').filter(function (o) { return o.aktif !== 'TIDAK'; });
  rows.sort(function (a, b) { return (Number(a.urutan) || 999) - (Number(b.urutan) || 999); });
  CC._memo.opd = rows;
  return rows;
};
CC.opdByKode = function (k) { var o = CC.env.db.get('OPD', k); return o && o.aktif !== 'TIDAK' ? o : null; };
CC.namaOpd = function (k) { var o = CC.env.db.get('OPD', k); return o ? o.nama : k; };
CC.penggunaById = function (id) { return id ? CC.env.db.get('PENGGUNA', id) : null; };
CC.penggunaByUsername = function (uname) {
  uname = CC.norm(uname);
  if (!uname) return null;
  var semua = CC.env.db.all('PENGGUNA');
  for (var i = 0; i < semua.length; i++) if (CC.norm(semua[i].username) === uname) return semua[i];
  return null;
};
CC.diampu = function (u) { return CC.str(u && u.opd_diampu).split(',').map(function (s) { return s.trim(); }).filter(String); };
CC.profil = function (u) {
  return {
    id: u.id, username: u.username || u.id, nama: u.nama, jabatan: u.jabatan || '', peran: u.peran,
    peranLabel: CC.PERAN[u.peran] ? CC.PERAN[u.peran].label : u.peran,
    kode_opd: u.kode_opd || '', nama_opd: u.kode_opd ? CC.namaOpd(u.kode_opd) : '',
    opd_diampu: CC.diampu(u), hp: CC.samarHp(u.no_hp), inisial: CC.inisial(u.nama), punyaSandi: !!u.pass_hash
  };
};

/* Cakupan OPD: peran OPD selalu dipaksa ke OPD sendiri; peran lain bebas memilih (tanpa keluar-masuk). */
CC.wajibOpd = function (ctx, kode, bolehSemua) {
  var u = ctx.user;
  kode = CC.str(kode).toUpperCase();
  if (u.peran === 'OPD') kode = u.kode_opd;
  if (kode === 'SEMUA') {
    if (bolehSemua && CC.PERAN[u.peran].semuaOpd) return 'SEMUA';
    throw CC.galat('VALIDATION', 'Pilih satu OPD terlebih dahulu lewat tombol OPD di bagian atas.');
  }
  if (!kode) throw CC.galat('VALIDATION', 'Pilih OPD terlebih dahulu lewat tombol OPD di bagian atas.');
  if (!CC.opdByKode(kode)) throw CC.galat('NOT_FOUND', 'OPD tidak ditemukan atau nonaktif.');
  if (!CC.PERAN[u.peran].semuaOpd && u.kode_opd !== kode) throw CC.galat('FORBIDDEN', 'Anda hanya dapat mengakses data OPD Anda sendiri.');
  return kode;
};
CC.cocokOpd = function (kode) { return function (r) { return kode === 'SEMUA' || r.kode_opd === kode; }; };

/* ---------- log perubahan (tambah-saja) */
CC.log = function (ctx, aksi, tabel, ref, kodeOpd, ringkasan) {
  var u = (ctx && ctx.user) || {};
  CC.env.db.append('LOG_PERUBAHAN', [{
    id: CC.id('LOG'), waktu: CC.ts(), user_id: u.id || '', user_nama: u.nama || '', aksi: aksi, tabel: tabel || '',
    ref_id: ref || '', kode_opd: kodeOpd || '', ringkasan: CC.str(ringkasan, 300)
  }]);
};

/* ---------- notifikasi di aplikasi. untuk: id pengguna | OPD:<kode> | PERAN:<peran> | SEMUA */
CC.notif = function (untuk, jenis, modul, judul, isi, tautan) {
  CC.env.db.append('NOTIF_INAPP', [{ id: CC.id('NTF'), untuk: untuk, jenis: jenis || 'INFO', modul: modul || '', judul: CC.str(judul, 140),
    isi: CC.str(isi, 400), tautan: tautan || '', dibuat: CC.ts() }]);
};

/* ---------- antrean WhatsApp (tidak pernah dikirim di jalur respons) */
CC.matriksNotif = function () {
  var m = CC.json(CC.setting('NOTIF_MATRIKS'), {});
  var hasil = {};
  Object.keys(CC.NOTIF_EVENTS).forEach(function (k) { hasil[k] = m[k] === undefined ? CC.NOTIF_EVENTS[k].bawaan : !!m[k]; });
  return hasil;
};
/* ajakan simpan kontak di bawah setiap pesan WA otomatis (bisa dimatikan di Pengaturan → Integrasi WhatsApp) */
CC.ajakanWA = function () {
  if (CC.setting('WA_AJAKAN_AKTIF') === 'TIDAK') return '';
  return CC.isiTemplate(CC.setting('WA_AJAKAN_TEKS') || CC.SETTING_DEFAULT.WA_AJAKAN_TEKS, {
    kontak: CC.setting('WA_NAMA_KONTAK') || 'Admin Statistik Kominfo', kata: CC.setting('WA_KATA_BALAS') || 'Oke' }).trim();
};
CC.antreWA = function (event, penerima, vars, refId, opsi) {
  opsi = opsi || {};
  var ev = CC.NOTIF_EVENTS[event];
  if (!ev || !penerima) return false;
  if (!ev.wajib) {
    if (CC.setting('NOTIF_WA_AKTIF') !== 'YA') return false;
    if (!CC.matriksNotif()[event]) return false;
    if (penerima.optout_wa === 'YA') return false;
  }
  if (!CC.hpValid(penerima.no_hp)) return false;
  var v = { instansi: CC.setting('NAMA_INSTANSI'), link: CC.setting('APP_URL'), nama: penerima.nama || 'Bapak/Ibu' };
  Object.keys(vars || {}).forEach(function (k) { v[k] = vars[k]; });
  var idAntre = CC.id('ANT'), ajakan = (opsi.kanal || 'WA') === 'WA' ? CC.ajakanWA() : '';
  var isi = opsi.pesanMentah ? String(opsi.pesanMentah) : CC.isiTemplate(ev.pesan, v);
  if (ajakan && isi.indexOf(ajakan) < 0) isi += '\n\n' + ajakan;
  CC.env.db.append('ANTRIAN_NOTIF', [{
    id: idAntre, kanal: opsi.kanal || 'WA', tujuan: CC.hp62(penerima.no_hp), nama: CC.str(penerima.nama, 80),
    pesan: isi, event: event, ref_id: refId || '',
    blast_id: opsi.blastId || '', status: 'Antri', percobaan: '0', respon: '', dibuat: CC.ts(), dikirim: '', berkas: opsi.berkas || ''
  }]);
  CC.env.antreBaru();
  return idAntre;                                              // truthy: dipakai klien untuk melacak status kirim (OTP)
};
/* PIC pengampu sebuah OPD (opd_diampu kosong = semua OPD) */
CC.picPengampu = function (kode) {
  return CC.env.db.all('PENGGUNA').filter(function (u) {
    if (u.peran !== 'PIC' || !CC.aktif(u)) return false;
    var d = CC.diampu(u);
    return !d.length || d.indexOf(kode) >= 0;
  });
};
CC.penggunaOpd = function (kode) {
  return CC.env.db.all('PENGGUNA').filter(function (u) { return u.peran === 'OPD' && CC.aktif(u) && u.kode_opd === kode; });
};

/* ===== Logika_Auth.gs ===== */
/* Logika_Auth.gs — Masuk dengan password atau kode OTP WhatsApp, boot kerangka aplikasi, ganti sandi. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.penggunaDarurat = function () {
  return { id: 'darurat', username: 'darurat', nama: 'Akses Darurat', jabatan: 'Super Admin', peran: 'SUPER_ADMIN', kode_opd: '', aktif: 'YA', no_hp: '' };
};
CC.sesiBaru = function (ctx, u, cara) {
  if (u.id) CC.env.kv.remove('otp_' + u.id);                    // login berhasil (sandi/OTP) → sisa kode OTP dihanguskan
  CC.log({ user: u }, 'auth.login', 'PENGGUNA', u.id, u.kode_opd, 'Masuk dengan ' + cara);
  return { token: CC.buatToken(u), me: CC.profil(u) };
};

CC.A['auth.login'] = { publik: true, tulis: true, fn: function (ctx, p) {
  var uname = CC.norm(p.username), pass = String(p.password || '');
  if (!uname || !pass) throw CC.galat('VALIDATION', 'Isi username dan password.');
  CC.cekBatasCoba('login_' + uname);
  var u = CC.penggunaByUsername(uname);
  if (!u && CC.env.darurat(uname, pass)) { CC.resetGagal('login_' + uname); return CC.sesiBaru(ctx, CC.penggunaDarurat(), 'akses darurat'); }
  if (!CC.aktif(u) || !u.pass_hash || !CC.samaAman(CC.env.hashPass(pass, u.pass_salt), u.pass_hash)) {
    CC.catatGagal('login_' + uname);
    if (CC.aktif(u) && !u.pass_hash) throw CC.galat('AUTH_FAILED', 'Akun ini belum memiliki password. Gunakan tab OTP WhatsApp.');
    throw CC.galat('AUTH_FAILED', 'Username atau password salah.');
  }
  CC.resetGagal('login_' + uname);
  return CC.sesiBaru(ctx, u, 'password');
}};

CC.A['auth.otpMinta'] = { publik: true, tulis: true, fn: function (ctx, p) {
  var uname = CC.norm(p.username);
  if (!uname) throw CC.galat('VALIDATION', 'Isi username terlebih dahulu.');
  CC.cekBatasCoba('otp_' + uname);
  var u = CC.penggunaByUsername(uname);
  if (!CC.aktif(u)) { CC.catatGagal('otp_' + uname); throw CC.galat('AUTH_FAILED', 'Username tidak terdaftar atau akun nonaktif.'); }
  if (!CC.hpValid(u.no_hp)) throw CC.galat('AUTH_FAILED', 'Nomor WhatsApp akun ini belum diisi. Hubungi admin SIPANDU.');
  var now = CC.env.now().getTime(), kunci = 'otp_' + u.id, ada = CC.env.kv.get(kunci);
  if (ada && ada.kirim > now - 30000) throw CC.galat('RATE_LIMIT', 'Kode baru saja dikirim. Tunggu 30 detik sebelum meminta lagi.');
  var kode = CC.env.kodeAcak(6), h = CC.env.hashPass(kode, u.id);
  while (ada && ada.h === h) { kode = CC.env.kodeAcak(6); h = CC.env.hashPass(kode, u.id); }   // tidak pernah sama dengan kode sebelumnya
  CC.env.kv.put(kunci, { h: h, x: now + 5 * 60000, c: 0, kirim: now }, 300);                    // menimpa → kode lama langsung tidak berlaku
  var ref = CC.antreWA('OTP_LOGIN', u, { kode: kode }, u.id);
  CC.log({ user: u }, 'auth.otpMinta', 'PENGGUNA', u.id, u.kode_opd, 'Meminta kode OTP');
  var res = { hp: CC.samarHp(u.no_hp), berlaku: 300, ref: ref || '' };
  if (CC.env.demo) res.demoKode = kode;
  return res;
}};

CC.A['auth.otpVerifikasi'] = { publik: true, tulis: true, fn: function (ctx, p) {
  var uname = CC.norm(p.username), pin = CC.str(p.pin).replace(/\D/g, '');
  if (!uname || pin.length !== 6) throw CC.galat('VALIDATION', 'Masukkan 6 digit kode dari WhatsApp.');
  var u = CC.penggunaByUsername(uname);
  if (!CC.aktif(u)) throw CC.galat('AUTH_FAILED', 'Username tidak terdaftar atau akun nonaktif.');
  var kunci = 'otp_' + u.id, st = CC.env.kv.get(kunci), now = CC.env.now().getTime();
  if (!st || st.x < now) throw CC.galat('AUTH_FAILED', 'Kode sudah kedaluwarsa. Minta kode baru.');
  if (st.c >= 3) { CC.env.kv.remove(kunci); throw CC.galat('AUTH_FAILED', 'Terlalu banyak percobaan. Minta kode baru.'); }
  if (!CC.samaAman(CC.env.hashPass(pin, u.id), st.h)) {
    st.c++;
    CC.env.kv.put(kunci, st, Math.max(1, Math.round((st.x - now) / 1000)));
    throw CC.galat('AUTH_FAILED', 'Kode salah. Sisa percobaan: ' + (3 - st.c) + '.');
  }
  CC.env.kv.remove(kunci);
  return CC.sesiBaru(ctx, u, 'OTP WhatsApp');
}};

/* Boot: satu panggilan berisi semua yang dibutuhkan kerangka aplikasi */
CC.A['auth.boot'] = { peran: R_SEMUA, fn: function (ctx) {
  var u = CC.penggunaById(ctx.user.id) || (ctx.user.id === 'darurat' ? CC.penggunaDarurat() : null);
  if (!CC.aktif(u)) throw CC.galat('AUTH_REQUIRED', 'Akun tidak aktif. Silakan masuk kembali.');
  var diampu = CC.diampu(u);
  var menu = CC.MENU.filter(function (m) { return (m.peran === R_SEMUA || m.peran.indexOf(u.peran) >= 0) && (m.id !== 'epss' || CC.epssAkses(u).lihat); })
    .map(function (m) { return { id: m.id, label: m.label, pendek: m.pendek || m.label, ikon: m.ikon, bawah: !!m.bawah, sub: m.sub || null }; });
  var opd = CC.opdSemua().filter(function (o) { return u.peran !== 'OPD' || o.kode === u.kode_opd; })
    .map(function (o) { return { kode: o.kode, nama: o.nama, singkatan: o.singkatan, diampu: diampu.indexOf(o.kode) >= 0 }; });
  var usulanMenunggu = CC.env.db.all('USULAN').filter(function (x) {
    return x.status === 'MENUNGGU' && (u.peran !== 'OPD' || x.kode_opd === u.kode_opd);
  }).length;
  var setelan = {};
  CC.SETTING_PUBLIK.forEach(function (k) { setelan[k] = CC.setting(k); });
  return {
    me: CC.profil(u), menu: menu, opd: opd,
    badge: { usulan: usulanMenunggu, notif: CC.notifUntuk(u).belum, hadir: CC.hadirMenunggu(u) },
    app: { nama: CC.APP.nama, panjang: CC.APP.panjang, versi: CC.APP.versi, tahun: CC.APP.tahunData, demo: !!CC.env.demo, setelan: setelan },
    k: {
      sesiMenit: CC.SESI_MENIT, kakItems: CC.KAK_ITEMS, kakAspek: CC.KAK_ASPEK, kakFormat: CC.KAK_FORMAT, kakBawaan: CC.KAK_BAWAAN, kontakWA: CC.kontakWA(), output: CC.OUTPUT_KEBIJAKAN, romItems: CC.romItems(), kakJeda: CC.kakJeda(), romStatus: CC.ROM_STATUS,
      romTahap: CC.ROM_TAHAP, cara: CC.CARA_KEGIATAN, statusData: CC.STATUS_DATA, prioritas: CC.PRIORITAS, klasifikasi: CC.KLASIFIKASI,
      jadwal: CC.JADWAL, peran: Object.keys(CC.PERAN).map(function (k) { return { kode: k, label: CC.PERAN[k].label }; })
    }
  };
}};

CC.A['auth.gantiSandi'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(ctx.user.id);
  if (!u) throw CC.galat('VALIDATION', 'Akun darurat tidak memakai sandi di sini. Gunakan fungsi resetAksesDarurat di editor Apps Script.');
  var baru = String(p.baru || '');
  if (u.pass_hash && !CC.samaAman(CC.env.hashPass(String(p.lama || ''), u.pass_salt), u.pass_hash)) {
    throw CC.galat('VALIDATION', 'Periksa isian.', { lama: 'Sandi lama tidak cocok.' });
  }
  if (baru.length < 8 || !/\d/.test(baru) || !/[A-Za-z]/.test(baru)) {
    throw CC.galat('VALIDATION', 'Periksa isian.', { baru: 'Minimal 8 karakter, berisi huruf dan angka.' });
  }
  var salt = CC.env.uuid();
  CC.env.db.update('PENGGUNA', u.id, { pass_salt: salt, pass_hash: CC.env.hashPass(baru, salt), diperbarui: CC.ts() });
  CC.env.setRev(u.id);
  CC.log(ctx, 'auth.gantiSandi', 'PENGGUNA', u.id, u.kode_opd, 'Mengganti sandi');
  return { token: CC.buatToken(u) };
}};

/* Status kirim pesan OTP (dilacak lewat id antrean acak; tidak membuka data akun) */
CC.A['auth.otpStatus'] = { publik: true, fn: function (ctx, p) {
  var ref = CC.str(p.ref, 40);
  if (CC.env.demo) return { status: 'Demo' };
  if (!/^ANT-[A-Z0-9]+$/.test(ref)) throw CC.galat('VALIDATION', 'Referensi tidak valid.');
  var r = CC.env.db.get('ANTRIAN_NOTIF', ref);
  if (!r || r.event !== 'OTP_LOGIN') return { status: 'Tidak ada' };
  return { status: r.status, respon: CC.str(r.respon, 160), percobaan: Number(r.percobaan) || 0 };
}};

/* Kontak pengirim WhatsApp untuk layar masuk: pengguna menyimpan nomor ini & membalas satu kata,
   supaya WhatsApp tidak menahan pesan OTP / Berita Acara sebagai spam. Nomor pengirim memang terlihat di setiap pesan, jadi aman dibuka. */
CC.kontakWA = function () {
  var nomor = CC.setting('WA_PENGIRIM') || (CC.env.waPengirim ? CC.env.waPengirim() : '');
  if (!CC.hpValid(nomor)) return { ada: false };
  return { ada: true, nomor: CC.hp08(nomor), intl: CC.hp62(nomor), nama: CC.setting('WA_NAMA_KONTAK') || 'Admin Statistik Kominfo', kata: CC.setting('WA_KATA_BALAS') || 'Oke' };
};
CC.A['auth.kontakWA'] = { publik: true, fn: function () { return CC.kontakWA(); } };

/* ===== Logika_Data.gs ===== */
/* Logika_Data.gs — Modul B: Pemutakhiran Daftar Data 2027 (konfirmasi tetap, jadwal rilis, kalender) dan Usulan Perubahan. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.STATUS_AKTIF = { TETAP: 1, BARU: 1, DIUBAH: 1 };
CC.dataAktif = function (r) { return r.dihapus !== 'YA' && CC.STATUS_AKTIF[r.status] && r.verifikasi !== 'DITOLAK'; };
CC.usulanPublik = function (x, ctx) {
  if (!x) return null;
  return {
    id: x.id, kode_opd: x.kode_opd, opd: CC.namaOpd(x.kode_opd), id_data: x.id_data, jenis: x.jenis, nama_lama: x.nama_lama,
    nama_usulan: x.nama_usulan, rincian: CC.json(x.rincian, {}), alasan: x.alasan, status: x.status, pengaju_id: x.pengaju_id,
    pengaju_nama: x.pengaju_nama, dibuat: x.dibuat, verifikator_nama: x.verifikator_nama, catatan_verifikator: x.catatan_verifikator,
    diverifikasi: x.diverifikasi, milikSaya: !!(ctx && ctx.user && ctx.user.id === x.pengaju_id)
  };
};
CC.dataPublik = function (r, usul) {
  return {
    id: r.id, kode_opd: r.kode_opd, no: r.no, nama: r.nama, prioritas: r.prioritas, penghasil: r.penghasil, jadwal: r.jadwal,
    satuan: r.satuan, klasifikasi: r.klasifikasi, dasar_hukum: r.dasar_hukum, status: r.status || 'BELUM', keterangan: r.keterangan,
    rilis: r.rilis, rilis_jadwal: CC.rilisDaftar(r), iop: r.iop === 'YA', harian: CC.rilisHarian(r), verifikasi: r.verifikasi, sumber: r.sumber, catatan_sumber: r.catatan_sumber, diperbarui: r.diperbarui, oleh: r.oleh,
    usulan: usul || null
  };
};
CC.hitungStatus = function (rows) {
  var h = { total: 0, BELUM: 0, TETAP: 0, BARU: 0, DIUBAH: 0, DIHAPUS: 0, aktif: 0, tanpaRilis: 0, menunggu: 0 };
  rows.forEach(function (r) {
    if (r.dihapus === 'YA') return;
    h.total++;
    var s = r.status || 'BELUM';
    if (h[s] !== undefined) h[s]++;
    if (r.verifikasi === 'MENUNGGU') h.menunggu++;
    if (CC.dataAktif(r)) { h.aktif++; if (!r.rilis && !CC.rilisHarian(r)) h.tanpaRilis++; }
  });
  h.terkonfirmasi = h.total - h.BELUM;
  h.persen = h.total ? Math.round(h.terkonfirmasi / h.total * 100) : 0;
  return h;
};
CC.urutNo = function (a, b) { return (Number(a.no) || 99999) - (Number(b.no) || 99999) || String(a.nama).localeCompare(String(b.nama)); };
CC.dataOpd = function (kode) { return CC.env.db.all('DATA_MASTER').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA'; }); };
/* Jadwal rilis: bebas asal tidak mundur dari hari ini. Data harian / terintegrasi IOP (rilis setiap hari) tidak butuh tanggal.
   Triwulanan/semesteran/bulanan boleh lebih dari satu tanggal (rilis = tanggal pertama, rilis_jadwal = semua tanggal). */
CC.rilisHarian = function (r) { return r.iop === 'YA' || r.jadwal === 'Harian'; };
CC.rilisDaftar = function (r) { var a = String(r.rilis_jadwal || '').split(',').filter(function (t) { return CC.validTanggal(t); }); return a.length ? a : (r.rilis ? [r.rilis] : []); };
CC.cekRilis = function (rilis) {
  if (!CC.validTanggal(rilis)) throw CC.galat('VALIDATION', 'Periksa isian.', { rilis: 'Pilih tanggal rilis.' });
  if (rilis < CC.tgl()) throw CC.galat('VALIDATION', 'Periksa isian.', { rilis: 'Tanggal rilis tidak boleh mundur dari hari ini.' });
};
CC.bacaRilis = function (p) {                                   // → { daftar: [tanggal…], iop: bool }
  var mentah = Array.isArray(p.rilis_daftar) ? p.rilis_daftar : String(p.rilis || '').split(',');
  var daftar = [];
  mentah.map(function (t) { return String(t || '').trim(); }).filter(String).forEach(function (t) { CC.cekRilis(t); if (daftar.indexOf(t) < 0) daftar.push(t); });
  return { daftar: daftar.sort().slice(0, 12), iop: p.iop === true || p.iop === 'YA' || p.iop === 'true' };
};
/* patch rilis untuk satu baris sesuai jenis jadwalnya; kosong = tidak perlu tanggal (harian/IOP) */
CC.patchRilis = function (row, rl, jadwal) {
  var j = jadwal || row.jadwal, harian = rl.iop || j === 'Harian' || (row.iop === 'YA' && !rl.daftar.length);
  if (harian && !rl.daftar.length) return { rilis: '', rilis_jadwal: '', iop: rl.iop || row.iop === 'YA' ? 'YA' : '' };
  if (!rl.daftar.length) throw CC.galat('VALIDATION', 'Periksa isian.', { rilis: 'Pilih tanggal rilis.' });
  var d = rl.daftar.slice(0, CC.RILIS_KALI[j] || 1);
  return { rilis: d[0], rilis_jadwal: d.length > 1 ? d.join(',') : '', iop: rl.iop ? 'YA' : '' };
};

/* Baris judul/kepala tabel di sumber impor: menandai akhir daftar data utama */
CC.barisKepalaImpor = function (nama, no) {
  var n = String(nama || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return /^(daftar data|nama data|nama data statistik)$/.test(n) || /^hasil uji konsekuensi/.test(n) || /^daftar data pemerintah kabupaten/.test(n) || /^no\.?$/i.test(String(no || '').trim());
};
/* Bersihkan baris impor yang berasal dari tabel lain di bawah daftar utama (mis. tabel "usul dihapus" & "hasil uji konsekuensi").
   Hanya baris yang belum disentuh desk (status Belum, tanpa usulan) yang ditandai terhapus; baris lain dilaporkan. */
CC.rapikanImporGanda = function (ctx, jalankan) {
  var per = {}, ts = CC.ts(), hasil = { total: 0, dilewati: 0, perOpd: [] };
  CC.env.db.all('DATA_MASTER').forEach(function (r) { if (r.sumber === 'IMPOR' && r.dihapus !== 'YA') (per[r.kode_opd] = per[r.kode_opd] || []).push(r); });
  Object.keys(per).sort().forEach(function (kode) {
    var rows = per[kode].sort(function (a, b) { return (Number(a.baris_sumber) || 0) - (Number(b.baris_sumber) || 0); });
    var i0 = -1;
    for (var i = 1; i < rows.length; i++) if (CC.barisKepalaImpor(rows[i].nama, rows[i].no)) { i0 = i; break; }
    if (i0 < 0) return;
    var calon = rows.slice(i0), buang = [], lewat = [];
    calon.forEach(function (r) { (r.status && r.status !== 'BELUM') || r.id_usulan || r.verifikasi ? lewat.push(r) : buang.push(r); });
    if (jalankan) buang.forEach(function (r) { CC.env.db.update('DATA_MASTER', r.id, { dihapus: 'YA', diperbarui: ts, oleh: ctx.user.nama, catatan_sumber: String('Dibersihkan: bukan bagian daftar utama (baris sumber ' + r.baris_sumber + '). ' + (r.catatan_sumber || '')).slice(0, 500) }); });
    hasil.total += buang.length; hasil.dilewati += lewat.length;
    hasil.perOpd.push({ kode: kode, nama: CC.namaOpd(kode), utama: i0, mulai: rows[i0].baris_sumber, buang: buang.length, dilewati: lewat.length, contoh: buang.slice(0, 4).map(function (r) { return r.nama; }) });
  });
  return hasil;
};
CC.A['admin.rapikanImpor'] = { peran: R_ADMIN, fn: function (ctx) { return CC.rapikanImporGanda(ctx, false); } };
CC.A['admin.rapikanImporJalankan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx) {
  var h = CC.rapikanImporGanda(ctx, true);
  CC.log(ctx, 'admin.rapikanImpor', 'DATA_MASTER', '', '', 'Bersihkan impor ganda: ' + h.total + ' baris ditandai terhapus (' + h.perOpd.map(function (o) { return o.kode + ' ' + o.buang; }).join(', ') + ')');
  return h;
}};

CC.A['data.list'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  var rows = CC.dataOpd(kode).sort(CC.urutNo);
  var usul = {};
  CC.env.db.all('USULAN').forEach(function (x) { if (x.kode_opd === kode) usul[x.id] = x; });
  return {
    opd: kode, nama_opd: CC.namaOpd(kode), ringkas: CC.hitungStatus(rows),
    rows: rows.map(function (r) { return CC.dataPublik(r, r.id_usulan ? CC.usulanPublik(usul[r.id_usulan], ctx) : null); })
  };
}};

/* Konfirmasi "Tetap" + jadwal rilis (bisa banyak baris sekaligus) */
CC.A['data.tetap'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), ids = (p.ids || []).slice(0, 1000);
  if (!ids.length) throw CC.galat('VALIDATION', 'Pilih minimal satu data.');
  var rl = CC.bacaRilis(p);
  var ket = CC.str(p.keterangan, 500), n = 0, lewat = 0, ts = CC.ts();
  ids.forEach(function (id) {
    var r = CC.env.db.get('DATA_MASTER', id);
    if (!r || r.kode_opd !== kode || r.dihapus === 'YA') return;
    if (r.status && r.status !== 'BELUM' && r.status !== 'TETAP') { lewat++; return; }
    var patch = Object.assign({ status: 'TETAP', verifikasi: '', diperbarui: ts, oleh: ctx.user.nama }, CC.patchRilis(r, rl));
    if (ket || ids.length === 1) patch.keterangan = ket;
    CC.env.db.update('DATA_MASTER', id, patch);
    n++;
  });
  if (n) CC.log(ctx, 'data.tetap', 'DATA_MASTER', ids.length === 1 ? ids[0] : '', kode, n + ' data dikonfirmasi tetap, rilis ' + (rl.iop ? 'harian (IOP)' : rl.daftar.join(', ') || 'harian'));
  return { diubah: n, dilewati: lewat };
}};

/* Ubah jadwal rilis untuk data aktif tanpa mengubah statusnya */
CC.A['data.rilis'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), ids = (p.ids || []).slice(0, 1000), n = 0, ts = CC.ts();
  var rl = CC.bacaRilis(p);
  ids.forEach(function (id) {
    var r = CC.env.db.get('DATA_MASTER', id);
    if (!r || r.kode_opd !== kode || !CC.dataAktif(r)) return;
    CC.env.db.update('DATA_MASTER', id, Object.assign({ diperbarui: ts, oleh: ctx.user.nama }, CC.patchRilis(r, rl)));
    n++;
  });
  if (n) CC.log(ctx, 'data.rilis', 'DATA_MASTER', '', kode, 'Jadwal rilis ' + n + ' data menjadi ' + (rl.iop ? 'harian (IOP)' : rl.daftar.join(', ') || 'harian'));
  return { diubah: n };
}};

/* Batalkan konfirmasi "Tetap" (kembali ke Belum dikonfirmasi) */
CC.A['data.reset'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), n = 0, ts = CC.ts();
  (p.ids || []).slice(0, 1000).forEach(function (id) {
    var r = CC.env.db.get('DATA_MASTER', id);
    if (!r || r.kode_opd !== kode || r.status !== 'TETAP') return;
    CC.env.db.update('DATA_MASTER', id, { status: 'BELUM', diperbarui: ts, oleh: ctx.user.nama });
    n++;
  });
  if (n) CC.log(ctx, 'data.reset', 'DATA_MASTER', '', kode, n + ' konfirmasi dibatalkan');
  return { diubah: n };
}};

CC.A['data.kalender'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true), singkat = {};
  CC.opdSemua().forEach(function (o) { singkat[o.kode] = o.singkatan || o.kode; });
  var rows = CC.env.db.all('DATA_MASTER').filter(CC.cocokOpd(kode)).filter(function (r) { return r.dihapus !== 'YA'; });
  var item = [], tanpa = 0, harian = 0;
  rows.forEach(function (r) {
    if (!CC.dataAktif(r)) return;
    if (!r.rilis) { if (CC.rilisHarian(r)) harian++; else tanpa++; return; }
    CC.rilisDaftar(r).forEach(function (t, i) { item.push({ id: r.id, nama: r.nama, kode_opd: r.kode_opd, opd: singkat[r.kode_opd] || r.kode_opd, jadwal: r.jadwal, rilis: t, ke: i + 1, status: r.status }); });
  });
  item.sort(function (a, b) { return a.rilis < b.rilis ? -1 : a.rilis > b.rilis ? 1 : 0; });
  return { opd: kode, tahun: CC.APP.tahunData, item: item, tanpaRilis: tanpa, harian: harian };
}};

/* ---------- Usulan perubahan: BARU (data baru), UBAH (nama/atribut), HAPUS. PIC memverifikasi. */
CC.JENIS_USULAN = { BARU: 'data baru', UBAH: 'perubahan', HAPUS: 'penghapusan' };

CC.A['usulan.list'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true), status = CC.str(p.status).toUpperCase();
  var rows = CC.env.db.all('USULAN').filter(CC.cocokOpd(kode));
  var ringkas = { total: rows.length, MENUNGGU: 0, DISETUJUI: 0, DITOLAK: 0, DIBATALKAN: 0 };
  rows.forEach(function (x) { if (ringkas[x.status] !== undefined) ringkas[x.status]++; });
  if (status && status !== 'SEMUA') rows = rows.filter(function (x) { return x.status === status; });
  rows.sort(function (a, b) { return a.dibuat < b.dibuat ? 1 : -1; });
  return { opd: kode, ringkas: ringkas, rows: rows.slice(0, 600).map(function (x) { return CC.usulanPublik(x, ctx); }) };
}};

CC.A['usulan.ajukan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), jenis = CC.str(p.jenis).toUpperCase();
  if (!CC.JENIS_USULAN[jenis]) throw CC.galat('VALIDATION', 'Jenis usulan tidak dikenal.');
  var wajib = [['alasan', 'Penjelasan/alasan']];
  if (jenis === 'BARU') wajib.push(['nama_usulan', 'Nama data'], ['jadwal', 'Jadwal pemutakhiran']);
  CC.wajib(p, wajib);
  var rl = jenis === 'HAPUS' ? null : CC.bacaRilis(p);
  var ts = CC.ts(), idU = CC.id('USL'), row = null, rincian = {};
  ['prioritas', 'satuan', 'klasifikasi', 'jadwal', 'dasar_hukum'].forEach(function (k) { if (CC.str(p[k])) rincian[k] = CC.str(p[k], 400); });
  if (rl && rl.iop) { rincian.iop = 'YA'; rincian.jadwal = 'Harian'; }
  var opd = CC.opdByKode(kode);

  if (jenis === 'BARU') {
    var maks = 0;
    CC.env.db.all('DATA_MASTER').forEach(function (r) { if (r.kode_opd === kode) maks = Math.max(maks, Number(r.no) || 0); });
    var prBaru = CC.patchRilis({ jadwal: rincian.jadwal }, rl, rincian.jadwal);
    if (prBaru.rilis) rincian.rilis = prBaru.rilis;
    if (prBaru.rilis_jadwal) rincian.rilis_jadwal = prBaru.rilis_jadwal;
    row = {
      id: CC.id('DAT'), kode_opd: kode, no: String(maks + 1), nama: CC.str(p.nama_usulan, 300), prioritas: rincian.prioritas || 'Non Prioritas',
      penghasil: opd.singkatan || opd.nama, jadwal: rincian.jadwal || '', satuan: rincian.satuan || '', klasifikasi: rincian.klasifikasi || '',
      dasar_hukum: rincian.dasar_hukum || '', status: 'BARU', keterangan: CC.str(p.alasan, 500), rilis: prBaru.rilis, rilis_jadwal: prBaru.rilis_jadwal, iop: prBaru.iop, id_usulan: idU,
      verifikasi: 'MENUNGGU', sumber: 'USULAN', catatan_sumber: '', baris_sumber: '', dihapus: '', dibuat: ts, diperbarui: ts, oleh: ctx.user.nama
    };
    CC.env.db.insert('DATA_MASTER', [row]);
  } else {
    row = CC.env.db.get('DATA_MASTER', p.id_data);
    if (!row || row.kode_opd !== kode || row.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Data tidak ditemukan.');
    if (row.verifikasi === 'MENUNGGU') throw CC.galat('CONFLICT', 'Data ini masih memiliki usulan yang menunggu verifikasi. Batalkan usulan itu dulu.');
    if (row.status === 'BARU') throw CC.galat('CONFLICT', 'Data ini adalah usulan data baru. Batalkan usulannya bila ingin mengubah.');
    var statusAwal = row.status || 'BELUM', rilisAwal = row.rilis || '', prUbah = null;
    if (jenis === 'UBAH') {
      var sebelum = { nama: row.nama, prioritas: row.prioritas, satuan: row.satuan, klasifikasi: row.klasifikasi, jadwal: row.jadwal, dasar_hukum: row.dasar_hukum };
      var berubah = CC.str(p.nama_usulan) && CC.str(p.nama_usulan) !== row.nama;
      ['prioritas', 'satuan', 'klasifikasi', 'jadwal', 'dasar_hukum'].forEach(function (k) { if (rincian[k] && rincian[k] !== CC.str(row[k])) berubah = true; });
      if (rincian.iop === 'YA' && row.iop !== 'YA') berubah = true;
      if (!berubah) throw CC.galat('VALIDATION', 'Belum ada yang diubah. Isi nama atau atribut baru yang diusulkan.');
      rincian.sebelum = sebelum;
      prUbah = CC.patchRilis(row, rl, rincian.jadwal || row.jadwal);
      if (prUbah.rilis) rincian.rilis = prUbah.rilis;
      if (prUbah.rilis_jadwal) rincian.rilis_jadwal = prUbah.rilis_jadwal;
    }
    CC.env.db.update('DATA_MASTER', row.id, {
      status: jenis === 'UBAH' ? 'DIUBAH' : 'DIHAPUS', id_usulan: idU, verifikasi: 'MENUNGGU', keterangan: CC.str(p.alasan, 500),
      rilis: prUbah ? prUbah.rilis : '', rilis_jadwal: prUbah ? prUbah.rilis_jadwal : '', diperbarui: ts, oleh: ctx.user.nama
    });
    rincian.status_awal = statusAwal;
    rincian.rilis_awal = rilisAwal;
    rincian.rilis_jadwal_awal = row.rilis_jadwal || '';
  }
  var usul = {
    id: idU, kode_opd: kode, id_data: row.id, jenis: jenis, nama_lama: jenis === 'BARU' ? '' : row.nama,
    nama_usulan: jenis === 'HAPUS' ? '' : CC.str(p.nama_usulan, 300) || row.nama, rincian: JSON.stringify(rincian), alasan: CC.str(p.alasan, 500),
    status: 'MENUNGGU', pengaju_id: ctx.user.id, pengaju_nama: ctx.user.nama, dibuat: ts, verifikator_id: '', verifikator_nama: '',
    catatan_verifikator: '', diverifikasi: ''
  };
  CC.env.db.insert('USULAN', [usul]);
  var labelData = usul.nama_usulan || usul.nama_lama;
  CC.notif('PERAN:PIC', 'PERINGATAN', 'usulan', 'Usulan ' + CC.JENIS_USULAN[jenis] + ' dari ' + (opd.singkatan || opd.nama), '"' + labelData + '" menunggu verifikasi.', '#/usulan?opd=' + kode + '&sorot=' + idU);
  CC.picPengampu(kode).forEach(function (pic) {
    CC.antreWA('USULAN_BARU', pic, { jenis: CC.JENIS_USULAN[jenis], opd: opd.nama, data: labelData }, idU);
  });
  CC.log(ctx, 'usulan.ajukan', 'USULAN', idU, kode, 'Usulan ' + CC.JENIS_USULAN[jenis] + ': ' + labelData);
  return { usulan: CC.usulanPublik(usul, ctx), id_data: row.id };
}};

/* Kembalikan baris data saat usulan ditolak/dibatalkan */
CC.kembalikanData_ = function (x, ts, oleh) {
  var r = CC.env.db.get('DATA_MASTER', x.id_data);
  if (!r) return;
  if (x.jenis === 'BARU') { CC.env.db.update('DATA_MASTER', r.id, { dihapus: 'YA', verifikasi: 'DITOLAK', diperbarui: ts, oleh: oleh }); return; }
  var rc = CC.json(x.rincian, {}), awal = rc.status_awal === 'TETAP' ? 'TETAP' : 'BELUM';
  CC.env.db.update('DATA_MASTER', r.id, { status: awal, rilis: rc.rilis_awal || '', rilis_jadwal: rc.rilis_jadwal_awal || '', id_usulan: '', verifikasi: '', diperbarui: ts, oleh: oleh });
};

/* atribut yang disetujui diterapkan ke baris data (nama lama tetap tercatat di rincian.sebelum) */
CC.ATR_UBAH = ['prioritas', 'satuan', 'klasifikasi', 'jadwal', 'dasar_hukum', 'iop'];
CC.putusUsulan_ = function (ctx, x, setuju, catatan, ts, diam) {
  CC.env.db.update('USULAN', x.id, { status: setuju ? 'DISETUJUI' : 'DITOLAK', verifikator_id: ctx.user.id, verifikator_nama: ctx.user.nama,
    catatan_verifikator: catatan, diverifikasi: ts });
  if (setuju) {
    var patch = { verifikasi: 'DISETUJUI', diperbarui: ts, oleh: ctx.user.nama }, rc = CC.json(x.rincian, {});
    if (x.jenis === 'UBAH') CC.ATR_UBAH.forEach(function (k) { if (rc[k] !== undefined && rc[k] !== '') patch[k] = rc[k]; });
    CC.env.db.update('DATA_MASTER', x.id_data, patch);
  } else CC.kembalikanData_(x, ts, ctx.user.nama);
  var label = x.nama_usulan || x.nama_lama, status = setuju ? 'DISETUJUI' : 'DITOLAK';
  if (!diam) {
    CC.notif('OPD:' + x.kode_opd, setuju ? 'SUKSES' : 'PERINGATAN', 'usulan', 'Usulan ' + CC.JENIS_USULAN[x.jenis] + ' ' + status.toLowerCase(),
      '"' + label + '"' + (catatan ? ' — ' + catatan : ''), '#/usulan?opd=' + x.kode_opd + '&sorot=' + x.id);
    var pengaju = CC.penggunaById(x.pengaju_id);
    if (pengaju && pengaju.id !== ctx.user.id) CC.antreWA('USULAN_DIPUTUS', pengaju, { jenis: CC.JENIS_USULAN[x.jenis], data: label, status: status, catatan: catatan ? '\nCatatan: ' + catatan : '' }, x.id);
  }
  return status;
};
CC.A['usulan.verifikasi'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var x = CC.env.db.get('USULAN', p.id);
  if (!x) throw CC.galat('NOT_FOUND', 'Usulan tidak ditemukan.');
  if (x.status !== 'MENUNGGU') throw CC.galat('CONFLICT', 'Usulan ini sudah diputuskan sebelumnya.');
  var setuju = CC.str(p.keputusan).toUpperCase() === 'SETUJU', catatan = CC.str(p.catatan, 500), ts = CC.ts();
  if (!setuju && !catatan) throw CC.galat('VALIDATION', 'Periksa isian.', { catatan: 'Tulis alasan penolakan agar OPD dapat memperbaiki.' });
  var status = CC.putusUsulan_(ctx, x, setuju, catatan, ts);
  CC.log(ctx, 'usulan.verifikasi', 'USULAN', x.id, x.kode_opd, status + ': ' + (x.nama_usulan || x.nama_lama));
  return { id: x.id, status: status };
}};

/* Verifikasi beberapa usulan sekaligus (kartu yang dicentang) */
CC.A['usulan.verifikasiMassal'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var ids = (p.ids || []).slice(0, 300), setuju = CC.str(p.keputusan).toUpperCase() === 'SETUJU', catatan = CC.str(p.catatan, 500), ts = CC.ts(), n = 0, lewat = 0, per = {};
  if (!ids.length) throw CC.galat('VALIDATION', 'Pilih minimal satu usulan.');
  if (!setuju && !catatan) throw CC.galat('VALIDATION', 'Periksa isian.', { catatan: 'Tulis alasan penolakan agar OPD dapat memperbaiki.' });
  ids.forEach(function (id) {
    var x = CC.env.db.get('USULAN', id);
    if (!x || x.status !== 'MENUNGGU') { lewat++; return; }
    CC.putusUsulan_(ctx, x, setuju, catatan, ts, true);
    per[x.kode_opd] = (per[x.kode_opd] || 0) + 1; n++;
  });
  Object.keys(per).forEach(function (k) {
    CC.notif('OPD:' + k, setuju ? 'SUKSES' : 'PERINGATAN', 'usulan', per[k] + ' usulan ' + (setuju ? 'disetujui' : 'ditolak'), catatan || 'Diverifikasi sekaligus oleh ' + ctx.user.nama + '.', '#/usulan?opd=' + k);
  });
  if (n) CC.log(ctx, 'usulan.verifikasiMassal', 'USULAN', '', Object.keys(per).length === 1 ? Object.keys(per)[0] : '', n + ' usulan ' + (setuju ? 'DISETUJUI' : 'DITOLAK'));
  return { diputus: n, dilewati: lewat, status: setuju ? 'DISETUJUI' : 'DITOLAK' };
}};

/* Ubah atribut banyak data sekaligus (klasifikasi, prioritas, jadwal, satuan, dasar hukum, IOP) tanpa wajib jadwal rilis.
   OPD: menjadi usulan perubahan per data (diverifikasi PIC). Super Admin/PIC: langsung disetujui dan tercatat. */
CC.A['data.massal'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), ids = (p.ids || []).slice(0, 1000), ubah = {}, ts = CC.ts(), n = 0, sama = 0, lewat = 0;
  var opsi = { prioritas: CC.PRIORITAS, klasifikasi: CC.KLASIFIKASI, jadwal: CC.JADWAL };
  CC.ATR_UBAH.forEach(function (k) {
    if (p.ubah && p.ubah[k] !== undefined && String(p.ubah[k]).trim() !== '') {
      var v = k === 'iop' ? (p.ubah[k] === true || p.ubah[k] === 'YA' ? 'YA' : 'TIDAK') : CC.str(p.ubah[k], k === 'dasar_hukum' ? 400 : 120);
      if (opsi[k] && opsi[k].indexOf(v) < 0) throw CC.galat('VALIDATION', 'Nilai ' + k + ' tidak dikenal.');
      ubah[k] = v;
    }
  });
  if (!Object.keys(ubah).length) throw CC.galat('VALIDATION', 'Pilih atribut yang ingin diubah dan isi nilai barunya.');
  if (!ids.length) throw CC.galat('VALIDATION', 'Pilih minimal satu data.');
  var alasan = CC.str(p.alasan, 500) || 'Pemutakhiran atribut secara massal', petugas = ctx.user.peran === 'SUPER_ADMIN' || ctx.user.peran === 'PIC';
  ids.forEach(function (id) {
    var row = CC.env.db.get('DATA_MASTER', id);
    if (!row || row.kode_opd !== kode || row.dihapus === 'YA' || row.verifikasi === 'MENUNGGU' || row.status === 'BARU' || row.status === 'DIHAPUS') { lewat++; return; }
    var rincian = {}, berubah = false;
    Object.keys(ubah).forEach(function (k) {
      var lama = k === 'iop' ? (row.iop === 'YA' ? 'YA' : 'TIDAK') : CC.str(row[k]);
      if (ubah[k] !== lama) { rincian[k] = k === 'iop' ? (ubah[k] === 'YA' ? 'YA' : '') : ubah[k]; berubah = true; }
    });
    if (rincian.iop === 'YA') rincian.jadwal = 'Harian';
    if (!berubah) { sama++; return; }
    rincian.sebelum = { nama: row.nama, prioritas: row.prioritas, satuan: row.satuan, klasifikasi: row.klasifikasi, jadwal: row.jadwal, dasar_hukum: row.dasar_hukum, iop: row.iop || '' };
    rincian.status_awal = row.status || 'BELUM'; rincian.rilis_awal = row.rilis || ''; rincian.rilis_jadwal_awal = row.rilis_jadwal || ''; rincian.massal = true;
    var idU = CC.id('USL');
    var usul = { id: idU, kode_opd: kode, id_data: row.id, jenis: 'UBAH', nama_lama: row.nama, nama_usulan: row.nama, rincian: JSON.stringify(rincian), alasan: alasan,
      status: 'MENUNGGU', pengaju_id: ctx.user.id, pengaju_nama: ctx.user.nama, dibuat: ts, verifikator_id: '', verifikator_nama: '', catatan_verifikator: '', diverifikasi: '' };
    CC.env.db.insert('USULAN', [usul]);
    CC.env.db.update('DATA_MASTER', row.id, { status: 'DIUBAH', id_usulan: idU, verifikasi: 'MENUNGGU', diperbarui: ts, oleh: ctx.user.nama });
    if (petugas) CC.putusUsulan_(ctx, CC.env.db.get('USULAN', idU), true, 'Diterapkan langsung oleh ' + CC.PERAN[ctx.user.peran].label, ts, true);
    n++;
  });
  var opd = CC.opdByKode(kode) || {}, ringkas = Object.keys(ubah).map(function (k) { return k + ' → ' + ubah[k]; }).join(', ');
  if (n && !petugas) {
    CC.notif('PERAN:PIC', 'PERINGATAN', 'usulan', n + ' usulan perubahan dari ' + (opd.singkatan || opd.nama), 'Perubahan massal: ' + ringkas + '. Mohon diverifikasi.', '#/usulan?opd=' + kode);
    CC.picPengampu(kode).forEach(function (pic) { CC.antreWA('USULAN_BARU', pic, { jenis: 'perubahan (' + n + ' data)', opd: opd.nama, data: ringkas }, ''); });
  }
  if (n) CC.log(ctx, 'data.massal', 'DATA_MASTER', '', kode, n + ' data: ' + ringkas + (petugas ? ' (langsung diterapkan)' : ' (menunggu verifikasi)'));
  return { diubah: n, sama: sama, dilewati: lewat, langsung: petugas };
}};

CC.A['usulan.batal'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var x = CC.env.db.get('USULAN', p.id);
  if (!x) throw CC.galat('NOT_FOUND', 'Usulan tidak ditemukan.');
  CC.wajibOpd(ctx, x.kode_opd);
  if (x.status !== 'MENUNGGU') throw CC.galat('CONFLICT', 'Hanya usulan yang masih menunggu yang dapat dibatalkan.');
  if (ctx.user.peran === 'OPD' && x.pengaju_id !== ctx.user.id && CC.penggunaById(x.pengaju_id) && CC.penggunaById(x.pengaju_id).peran !== 'OPD') {
    throw CC.galat('FORBIDDEN', 'Usulan ini diajukan oleh petugas. Minta petugas untuk membatalkannya.');
  }
  var ts = CC.ts();
  CC.env.db.update('USULAN', x.id, { status: 'DIBATALKAN', verifikator_id: ctx.user.id, verifikator_nama: ctx.user.nama, diverifikasi: ts });
  CC.kembalikanData_(x, ts, ctx.user.nama);
  CC.log(ctx, 'usulan.batal', 'USULAN', x.id, x.kode_opd, 'Membatalkan usulan: ' + (x.nama_usulan || x.nama_lama));
  return { id: x.id, status: 'DIBATALKAN' };
}};

/* ===== Logika_Desk.gs ===== */
/* Logika_Desk.gs — Modul A: Desk KAK (usulan → proses → selesai, kemajuan dokumen, hapus/usul hapus, pengingat) dan Modul C: Pendampingan Romantik. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.kakPublik = function (r) {
  var isi = CC.json(r.isi, {}) || {};
  return {
    id: r.id, kode_opd: r.kode_opd, opd: CC.namaOpd(r.kode_opd), kode_sub: r.kode_sub, nama_sub: r.nama_sub,
    checklist: CC.json(r.checklist, {}), output_kebijakan: r.output_kebijakan || 'Belum ditentukan', catatan: r.catatan,
    lampu: r.lampu, skor: Number(r.skor) || 0, status: r.status || 'DRAFT', diperbarui: r.diperbarui, oleh: r.oleh,
    kelengkapan: Number(r.kelengkapan) || 0, kegiatan: isi.kegiatan || '',
    aksi: r.aksi || '', judul: r.aksi || r.nama_sub || '', id_romantik: r.id_romantik || '', subs: CC.subsDari(r),
    jadwal: CC.jadwalBaku(isi.jadwal_tabel || []).map(function (x) { return [x[0], x[2] || '', x[3] || '']; }),
    usul_hapus: r.usul_hapus || '', usul_hapus_oleh: r.usul_hapus_oleh || '', usul_hapus_ts: r.usul_hapus_ts || ''
  };
};
/* subkegiatan (bisa lebih dari satu): [{kode, nama}] */
CC.subsRapi = function (subs) {
  return (Array.isArray(subs) ? subs : []).slice(0, 15).map(function (s) { return { kode: CC.str(s && s.kode, 60), nama: CC.str(s && s.nama, 300) }; }).filter(function (s) { return s.nama || s.kode; });
};
CC.subsDariTeks = function (nama, kode) {
  var n = String(nama || '').split(/\n+/).map(function (x) { return x.trim(); }), k = String(kode || '').split(/\n+/).map(function (x) { return x.trim(); }), out = [];
  for (var i = 0; i < Math.max(n.length, k.length); i++) if (n[i] || k[i]) out.push({ nama: n[i] || '', kode: k[i] || '' });
  return CC.subsRapi(out);
};
CC.subsDari = function (r) { var s = CC.json(r.subs, null); return Array.isArray(s) && s.length ? CC.subsRapi(s) : CC.subsDariTeks(r.nama_sub, r.kode_sub); };
/* jadwal KAK seperti linimasa Romantik: tiap tahapan punya rentang tanggal; bulan (1..12) diturunkan dari rentang dalam tahun anggaran */
CC.bulanDariRentang = function (mulai, selesai, tahun) {
  if (!CC.validTanggal(mulai) || !CC.validTanggal(selesai) || selesai < mulai) return [];
  var th = Number(tahun) || Number(mulai.slice(0, 4)), out = [];
  for (var b = 1; b <= 12; b++) {
    var awal = th + '-' + (b < 10 ? '0' : '') + b + '-01', akhir = th + '-' + (b < 10 ? '0' : '') + b + '-31';
    if (mulai <= akhir && selesai >= awal) out.push(b);
  }
  return out;
};
/* isi dokumen KAK: hanya kunci yang dikenal, teks dipotong wajar; jadwal = [[tahapan, [bulan 1..12], mulai, selesai], …] (mulai/selesai opsional, format lama tetap terbaca) */
CC.rapikanIsiKAK = function (isi) {
  var m = CC.kakIsian(), out = {};
  Object.keys(m).forEach(function (k) {
    var v = (isi || {})[k], f = m[k];
    if (v === undefined || v === null) return;
    if (f.jenis === 'jadwal') {
      out[k] = CC.jadwalBaku((Array.isArray(v) ? v : []).slice(0, 20).map(function (r) {
        var mulai = CC.validTanggal(r && r[2]) ? String(r[2]).slice(0, 10) : '', selesai = CC.validTanggal(r && r[3]) ? String(r[3]).slice(0, 10) : '';
        if (mulai && selesai && selesai < mulai) { var t = mulai; mulai = selesai; selesai = t; }
        var bln = mulai && selesai ? CC.bulanDariRentang(mulai, selesai, (isi || {}).tahun_anggaran) : (Array.isArray(r && r[1]) ? r[1] : []).map(Number).filter(function (b) { return b >= 1 && b <= 12; });
        var baris = [CC.str(r && r[0], 160), bln.filter(function (b, i) { return bln.indexOf(b) === i; }).sort(function (a, b) { return a - b; })];
        if (mulai || selesai) baris.push(mulai, selesai);
        return baris;
      }).filter(function (r) { return r[0]; }));
    } else if (f.jenis === 'angka') { var n = String(v).replace(/[^\d]/g, ''); if (n) out[k] = n.slice(0, 15); }
    else if (f.jenis === 'tanggal') { if (CC.validTanggal(v)) out[k] = String(v).slice(0, 10); }
    else if (f.jenis.indexOf('pilih:') === 0) { if (f.jenis.slice(6).split('|').indexOf(String(v)) >= 0) out[k] = String(v); }
    else out[k] = CC.str(v, f.jenis === 'area' ? 4000 : 300);
  });
  var subs = CC.subsRapi((isi || {}).subs);                    // daftar subkegiatan → juga ditulis sebagai teks per baris
  if (!subs.length) subs = CC.subsDariTeks(out.sub_kegiatan, out.kode_sub);
  if (subs.length) { out.subs = subs; out.sub_kegiatan = subs.map(function (s) { return s.nama; }).join('\n'); out.kode_sub = subs.map(function (s) { return s.kode; }).join('\n').replace(/\n+$/, ''); }
  var json = JSON.stringify(out);
  if (json.length > 45000) throw CC.galat('VALIDATION', 'Isi KAK terlalu panjang (' + Math.round(json.length / 1000) + ' ribu karakter). Ringkas beberapa uraian.');
  return out;
};

CC.A['kak.get'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var r = CC.env.db.get('KAK', p.id);
  if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Formulir KAK tidak ditemukan.');
  CC.wajibOpd(ctx, r.kode_opd);
  var o = CC.kakPublik(r), opd = CC.opdByKode(r.kode_opd) || {};
  o.isi = CC.json(r.isi, {}) || {};
  if (!o.isi.aksi && r.aksi) o.isi.aksi = r.aksi;                // KAK lama: isian dilengkapi dari kolom baris
  if (!(o.isi.subs || []).length) o.isi.subs = o.subs;
  if (Array.isArray(o.isi.jadwal_tabel)) o.isi.jadwal_tabel = CC.jadwalBaku(o.isi.jadwal_tabel);
  o.opd_nama = opd.nama || r.kode_opd;
  return o;
}};
CC.hitungLampu = function (rows) {
  var h = { total: 0, HIJAU: 0, KUNING: 0, MERAH: 0, submit: 0, proses: 0, rata: 0, usulHapus: 0 }, jml = 0;
  rows.forEach(function (r) { h.total++; if (h[r.lampu] !== undefined) h[r.lampu]++; if (r.status === 'SUBMIT') h.submit++; else h.proses++; if (r.usul_hapus) h.usulHapus++; jml += r.status === 'SUBMIT' ? 100 : Number(r.kelengkapan) || 0; });
  h.persen = h.total ? Math.round(h.HIJAU / h.total * 100) : 0;
  h.rata = h.total ? Math.round(jml / h.total) : 0;
  return h;
};

CC.A['kak.list'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true);
  var rows = CC.env.db.all('KAK').filter(CC.cocokOpd(kode)).filter(function (r) { return r.dihapus !== 'YA'; });
  rows.sort(function (a, b) { return a.kode_opd === b.kode_opd ? String(a.aksi || a.nama_sub).localeCompare(String(b.aksi || b.nama_sub)) : (a.kode_opd < b.kode_opd ? -1 : 1); });
  /* kegiatan usulan Romantik yang belum punya KAK → OPD tinggal klik Tambah KAK */
  var sudah = {}, judul = {};
  rows.forEach(function (k) { if (k.id_romantik) sudah[k.id_romantik] = 1; if (k.aksi) judul[k.kode_opd + '|' + CC.norm(k.aksi)] = 1; });
  var rom = CC.env.db.all('ROMANTIK').filter(CC.cocokOpd(kode)).filter(function (r) { return r.dihapus !== 'YA' && !sudah[r.id] && !judul[r.kode_opd + '|' + CC.norm(r.judul)]; })
    .map(function (r) { return { id: r.id, kode_opd: r.kode_opd, opd: CC.namaOpd(r.kode_opd), judul: r.judul, cara: r.cara, tanggal_lapangan: r.tanggal_lapangan, tanggal_rencana: r.tanggal_rencana || '' }; });
  var ringkas = CC.hitungLampu(rows); ringkas.usulan = rom.length;
  return { opd: kode, ringkas: ringkas, rows: rows.map(CC.kakPublik), romantik: rom, jeda: CC.kakJeda() };
}};

CC.A['kak.simpan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  var lama = p.id ? CC.env.db.get('KAK', p.id) : null, id, statusLama = lama ? lama.status : '';
  if (lama && (lama.kode_opd !== kode || lama.dihapus === 'YA')) throw CC.galat('NOT_FOUND', 'Formulir KAK tidak ditemukan.');
  if (lama && lama.status === 'SUBMIT' && ctx.user.peran === 'OPD') throw CC.galat('FORBIDDEN', 'KAK yang sudah disubmit hanya dapat diubah oleh PIC.');
  var rom = null;
  if (!lama && p.id_romantik) {                                   // KAK baru dari usulan Romantik → judul & metode terisi otomatis
    rom = CC.env.db.get('ROMANTIK', p.id_romantik);
    if (!rom || rom.dihapus === 'YA' || rom.kode_opd !== kode) throw CC.galat('NOT_FOUND', 'Kegiatan Romantik tidak ditemukan.');
    if (CC.env.db.all('KAK').some(function (k) { return k.id_romantik === rom.id && k.dihapus !== 'YA'; })) throw CC.galat('CONFLICT', 'KAK untuk kegiatan Romantik ini sudah dibuat.');
    if (!p.aksi) p.aksi = rom.judul;
  }
  var isiAwal = p.isi || (!lama ? { aksi: p.aksi, subs: p.subs, tahun_anggaran: String(CC.APP.tahunData) } : null);
  if (rom && isiAwal) {
    var metode = { 'Survei': 'Survei', 'Sensus': 'Sensus', 'Kompilasi Produk Administrasi': 'Kompilasi Produk Administrasi' }[rom.cara];
    if (metode && !isiAwal.metode_jenis) isiAwal.metode_jenis = metode;
    if (!isiAwal.jadwal_tabel && (CC.validTanggal(rom.tanggal_rencana) || CC.validTanggal(rom.tanggal_lapangan))) {   // tanggal perencanaan → tahap A; tanggal lapangan lama (bila ada) → tahap B
      isiAwal.jadwal_tabel = CC.JADWAL_KAK.map(function (n) { return [n, []]; });
      if (CC.validTanggal(rom.tanggal_rencana)) isiAwal.jadwal_tabel[0] = [CC.JADWAL_KAK[0], [], String(rom.tanggal_rencana).slice(0, 10), ''];
      if (CC.validTanggal(rom.tanggal_lapangan)) isiAwal.jadwal_tabel[1] = [CC.JADWAL_KAK[1], [], String(rom.tanggal_lapangan).slice(0, 10), ''];
    }
  }
  var isi = isiAwal ? CC.rapikanIsiKAK(isiAwal) : (lama ? CC.json(lama.isi, {}) || {} : {});   // simpan checklist saja → isi dokumen tetap
  if (p.isi && !p.isi.jadwal_tabel && lama) { var lamaIsi = CC.json(lama.isi, {}) || {}; if (lamaIsi.jadwal_tabel) isi.jadwal_tabel = lamaIsi.jadwal_tabel; }
  var subs = isi.subs || CC.subsRapi(p.subs);
  if (!subs.length && lama && !p.isi) subs = CC.subsDari(lama);       // simpan checklist saja → subkegiatan tetap
  if (!subs.length && p.nama_sub) subs = CC.subsDariTeks(p.nama_sub, p.kode_sub);
  var aksi = CC.str(isi.aksi || p.aksi || (lama ? lama.aksi : ''), 300);
  if (!aksi && !subs.length) throw CC.galat('VALIDATION', 'Periksa isian.', { aksi: 'Isi judul kegiatan statistik sektoral.' });
  var ceklis = {}, sumberCek = p.checklist || (lama ? CC.json(lama.checklist, {}) : {});
  CC.KAK_ITEMS.forEach(function (it) { if (sumberCek && sumberCek[it.kode]) ceklis[it.kode] = true; });
  var kelengkapan = CC.kakKelengkapan(isi), hasil = CC.lampuDok(kelengkapan), ts = CC.ts();
  var outIn = p.output_kebijakan !== undefined ? p.output_kebijakan : (lama ? lama.output_kebijakan : '');
  var output = CC.OUTPUT_KEBIJAKAN.indexOf(outIn) >= 0 ? outIn : 'Belum ditentukan';
  var status = p.status ? (CC.str(p.status).toUpperCase() === 'SUBMIT' ? 'SUBMIT' : 'DRAFT') : (statusLama || 'DRAFT');
  if (status === 'SUBMIT' && statusLama !== 'SUBMIT') { var jeda = CC.cekJedaJadwal(isi.jadwal_tabel || []); if (jeda) throw CC.galat('VALIDATION', jeda); }
  var patch = {
    kode_sub: CC.str(subs.map(function (s) { return s.kode; }).filter(String).join('; '), 300), nama_sub: CC.str(subs.map(function (s) { return s.nama; }).filter(String).join('; '), 900),
    aksi: aksi, subs: JSON.stringify(subs), checklist: JSON.stringify(ceklis), output_kebijakan: output,
    catatan: CC.str(p.catatan !== undefined ? p.catatan : (lama ? lama.catatan : ''), 1000), lampu: hasil.lampu, skor: String(hasil.skor), status: status, diperbarui: ts, oleh: ctx.user.nama,
    isi: JSON.stringify(isi), kelengkapan: String(kelengkapan)
  };
  if (lama) {
    CC.env.db.update('KAK', lama.id, patch); id = lama.id;
  } else {
    id = CC.id('KAK');
    patch.id = id; patch.kode_opd = kode; patch.dihapus = ''; patch.dibuat = ts; patch.id_romantik = rom ? rom.id : '';
    CC.env.db.insert('KAK', [patch]);
  }
  if (status === 'SUBMIT' && statusLama !== 'SUBMIT') {
    var opd = CC.opdByKode(kode), tautanK = '#/kak?tab=selesai&opd=' + kode + '&buka=' + id;
    /* satu notifikasi untuk walidata: PERAN:PIC juga tampil di Super Admin (CC.notifUntuk), jadi tidak dikirim dua kali */
    CC.notif('PERAN:PIC', 'SUKSES', 'kak', 'KAK selesai & dikirim: ' + (opd.singkatan || opd.nama),
      '"' + (aksi || patch.nama_sub) + '" telah dikirim ' + ctx.user.nama + ' · kelengkapan dokumen ' + kelengkapan + '%.', tautanK);
    CC.notif('OPD:' + kode, 'SUKSES', 'kak', 'Terima kasih, KAK telah diterima walidata',
      '"' + (aksi || patch.nama_sub) + '" sudah terkonfirmasi terkirim dengan kelengkapan ' + kelengkapan + '%. Apresiasi atas penyelesaiannya.', tautanK);
    CC.picPengampu(kode).forEach(function (pic) { CC.antreWA('KAK_SUBMIT', pic, { opd: opd.nama, sub: aksi || patch.nama_sub, lampu: hasil.lampu, progres: kelengkapan }, id); });
  }
  CC.log(ctx, 'kak.simpan', 'KAK', id, kode, (status === 'SUBMIT' ? 'Submit' : 'Simpan draf') + ' KAK "' + (aksi || patch.nama_sub) + '" (' + hasil.lampu + ')');
  return { row: CC.kakPublik(CC.env.db.get('KAK', id)), lampu: hasil, kelengkapan: kelengkapan };
}};

/* Hapus: Admin & Super Admin langsung (dengan konfirmasi di layar). Pengelola Data OPD hanya mengusulkan, disertai alasan; admin menyetujui atau menolak. */
CC.pasangHapus = function (pre, tabel, label, judulDari, tautan) {
  var ambil = function (ctx, id) {
    var r = CC.env.db.get(tabel, id);
    if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', label + ' tidak ditemukan.');
    CC.wajibOpd(ctx, r.kode_opd); return r;
  };
  var kosong = { usul_hapus: '', usul_hapus_oleh: '', usul_hapus_ts: '' };
  CC.A[pre + '.hapus'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
    var r = ambil(ctx, p.id);
    if (R_PETUGAS.indexOf(ctx.user.peran) < 0) throw CC.galat('FORBIDDEN', 'Pengelola Data hanya dapat mengusulkan penghapusan. Gunakan tombol hapus lalu tulis alasannya.');
    CC.env.db.update(tabel, r.id, Object.assign({ dihapus: 'YA', diperbarui: CC.ts(), oleh: ctx.user.nama }, kosong));
    if (r.usul_hapus) CC.notif('OPD:' + r.kode_opd, 'INFO', pre === 'kak' ? 'kak' : 'romantik', 'Usul hapus disetujui', label + ' "' + judulDari(r) + '" telah dihapus oleh ' + ctx.user.nama + '.', tautan(r, true));
    CC.log(ctx, pre + '.hapus', tabel, r.id, r.kode_opd, 'Menghapus ' + label + ' "' + judulDari(r) + '"' + (r.usul_hapus ? ' (usul OPD: ' + r.usul_hapus + ')' : ''));
    return { id: r.id };
  }};
  CC.A[pre + '.usulHapus'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
    var r = ambil(ctx, p.id), alasan = CC.str(p.alasan, 500).trim();
    if (alasan.length < 5) throw CC.galat('VALIDATION', 'Periksa isian.', { alasan: 'Tulis alasan penghapusan (minimal 5 karakter).' });
    CC.env.db.update(tabel, r.id, { usul_hapus: alasan, usul_hapus_oleh: ctx.user.nama, usul_hapus_ts: CC.ts() });
    var opd = CC.opdByKode(r.kode_opd) || {};
    CC.notif('PERAN:PIC', 'PERINGATAN', pre === 'kak' ? 'kak' : 'romantik', 'Usul hapus ' + label + ': ' + (opd.singkatan || r.kode_opd), '"' + judulDari(r) + '" — alasan: ' + alasan, tautan(r));
    CC.log(ctx, pre + '.usulHapus', tabel, r.id, r.kode_opd, 'Mengusulkan hapus ' + label + ' "' + judulDari(r) + '": ' + alasan);
    return { id: r.id };
  }};
  CC.A[pre + '.tolakHapus'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
    var r = ambil(ctx, p.id), cat = CC.str(p.catatan, 300).trim();
    if (!r.usul_hapus) throw CC.galat('CONFLICT', 'Tidak ada usul hapus untuk ' + label + ' ini.');
    CC.env.db.update(tabel, r.id, kosong);
    CC.notif('OPD:' + r.kode_opd, 'INFO', pre === 'kak' ? 'kak' : 'romantik', 'Usul hapus ditolak', label + ' "' + judulDari(r) + '" tetap dipertahankan.' + (cat ? ' Catatan: ' + cat : ''), tautan(r));
    CC.log(ctx, pre + '.tolakHapus', tabel, r.id, r.kode_opd, 'Menolak usul hapus ' + label + ' "' + judulDari(r) + '"' + (cat ? ': ' + cat : ''));
    return { id: r.id };
  }};
};
CC.pasangHapus('kak', 'KAK', 'KAK', function (r) { return r.aksi || r.nama_sub; }, function (r, hilang) { return '#/kak?tab=' + (r.status === 'SUBMIT' ? 'selesai' : 'proses') + '&opd=' + r.kode_opd + (hilang ? '' : '&buka=' + r.id); });

/* Kontak pengelola data OPD + template pengingat (tombol Ingatkan OPD; pesan dibuka di WhatsApp perangkat admin) */
CC.A['kak.kontak'] = { peran: R_PETUGAS, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), tv = CC.tplVar(), batas = tv.batas, sisa = tv.sisa;
  var kontak = CC.penggunaOpd(kode).filter(function (u) { return CC.hpValid(u.no_hp); })
    .map(function (u) { return { id: u.id, nama: u.nama, jabatan: u.jabatan || '', hp: CC.hp08(u.no_hp), intl: CC.hp62(u.no_hp) }; });
  return { opd: kode, opd_nama: CC.namaOpd(kode), kontak: kontak, tpl: p.jenis === 'DATA' ? CC.dataIngatTpl() : CC.kakIngatTpl(), jenis: p.jenis === 'DATA' ? 'DATA' : 'KAK', batas: batas, sisa: sisa, link: tv.link, instansi: tv.instansi, vars: tv };
}};
CC.A['kak.ingatCatat'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  CC.log(ctx, p.jenis === 'DATA' ? 'data.ingat' : 'kak.ingat', p.jenis === 'DATA' ? 'DATA_MASTER' : 'KAK', CC.str(p.id, 40), kode, 'Mengingatkan OPD lewat WhatsApp (' + (Number(p.jumlah) || 1) + ' nomor): ' + CC.str(p.judul, 120));
  return { ok: true };
}};

/* ---------- Modul C: Romantik */
/* KAK yang terhubung ke tiap kegiatan Romantik (id_romantik, atau judul aksi yang sama) */
CC.kakRomMap = function (kode) {
  var m = {}, judul = {};
  CC.env.db.all('KAK').forEach(function (k) {
    if (k.dihapus === 'YA' || (kode && k.kode_opd !== kode)) return;
    if (k.id_romantik) m[k.id_romantik] = k;
    if (k.aksi) judul[k.kode_opd + '|' + CC.norm(k.aksi)] = k;
  });
  return function (r) { return m[r.id] || judul[r.kode_opd + '|' + CC.norm(r.judul)] || null; };
};
/* jadwal kegiatan Romantik mengikuti jadwal di draf KAK; tanggal lapangan = mulai tahap B (atau isian lama bila KAK belum ada) */
CC.romJadwal = function (r, cariKak) {
  var k = cariKak ? cariKak(r) : null, jdw = k ? CC.jadwalBaku((CC.json(k.isi, {}) || {}).jadwal_tabel || []).map(function (x) { return [x[0], x[2] || '', x[3] || '']; }) : [];
  var ada = jdw.some(function (x) { return x[1] || x[2]; });
  return { kak: k ? { id: k.id, status: k.status || 'DRAFT', kelengkapan: Number(k.kelengkapan) || 0 } : null, jadwal: ada ? jdw : [],
    lapangan: (ada && jdw[1][1]) || r.tanggal_lapangan || '' };
};
CC.romPublik = function (r, cariKak) {
  var j = CC.romJadwal(r, cariKak);
  return {
    id: r.id, kode_opd: r.kode_opd, judul: r.judul, cara: r.cara, tanggal_lapangan: r.tanggal_lapangan || '', tanggal_rencana: r.tanggal_rencana || '',
    checklist: CC.json(r.checklist, {}), catatan: r.catatan, diperbarui: r.diperbarui, oleh: r.oleh, dibuat: r.dibuat,
    kak: j.kak, jadwal: j.jadwal, lapangan: j.lapangan,
    usul_hapus: r.usul_hapus || '', usul_hapus_oleh: r.usul_hapus_oleh || '', usul_hapus_ts: r.usul_hapus_ts || ''
  };
};
CC.romSiap = function (r) {
  var c = CC.json(r.checklist, {}), n = 0;
  CC.romItems().forEach(function (it) { if (c[it.kode] === 'SIAP') n++; });
  return n;
};

CC.A['rom.get'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), opd = CC.opdByKode(kode), cariKak = CC.kakRomMap(kode);
  var rows = CC.env.db.all('ROMANTIK').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA'; });
  rows.sort(function (a, b) { return String(a.dibuat) < String(b.dibuat) ? -1 : 1; });
  return { opd: kode, ada: opd.romantik_ada || '', dijawab_oleh: opd.romantik_oleh || '', dijawab: opd.romantik_ts || '', items: CC.romItems(),
    kegiatan: rows.map(function (r) { return CC.romPublik(r, cariKak); }) };
}};

/* Statistik usulan Romantik tahun berjalan (tahun data aplikasi) untuk seluruh OPD */
CC.A['rom.ringkas'] = { peran: ['SUPER_ADMIN', 'PIC', 'PIMPINAN'], fn: function (ctx) {
  var opd = CC.env.db.all('OPD').filter(function (o) { return o.aktif !== 'TIDAK'; });
  var keg = CC.env.db.all('ROMANTIK').filter(function (r) { return r.dihapus !== 'YA'; }), cariKak = CC.kakRomMap('');
  var items = CC.romItems(), nItem = items.length, perCara = {}, perBulan = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], perItem = {}, siapPenuh = 0, totSiap = 0, perOpd = {}, adaKak = 0;
  CC.CARA_KEGIATAN.forEach(function (c) { perCara[c] = 0; });
  items.forEach(function (it) { perItem[it.kode] = { SIAP: 0, PROSES: 0, BELUM: 0 }; });
  keg.forEach(function (r) {
    var c = CC.json(r.checklist, {}), n = CC.romSiap(r), j = CC.romJadwal(r, cariKak);
    perCara[r.cara] = (perCara[r.cara] || 0) + 1; if (j.kak) adaKak++;
    var o = perOpd[r.kode_opd] = perOpd[r.kode_opd] || { n: 0, siap: 0, penuh: 0, terakhir: '', kak: 0, cara: {}, bulan: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], item: {} };
    var b = Number(String(j.lapangan || '').slice(5, 7)); if (b >= 1 && b <= 12) { perBulan[b - 1]++; o.bulan[b - 1]++; }
    items.forEach(function (it) { var v = CC.ROM_STATUS[c[it.kode]] ? c[it.kode] : 'BELUM'; perItem[it.kode][v]++; var oi = o.item[it.kode] = o.item[it.kode] || { SIAP: 0, PROSES: 0, BELUM: 0 }; oi[v]++; });
    totSiap += n; if (n === nItem) siapPenuh++;
    o.n++; o.siap += n; if (n === nItem) o.penuh++; if (j.kak) o.kak++; o.cara[r.cara] = (o.cara[r.cara] || 0) + 1;
    if (String(r.diperbarui || r.dibuat) > o.terakhir) o.terakhir = String(r.diperbarui || r.dibuat);
  });
  var rows = opd.map(function (o) {
    var x = perOpd[o.kode] || { n: 0, siap: 0, penuh: 0, terakhir: '' };
    return { kode: o.kode, nama: o.nama, singkatan: o.singkatan, jawab: o.romantik_ada || '', n: x.n, penuh: x.penuh, persen: x.n ? Math.round(x.siap / (x.n * nItem) * 100) : 0, terakhir: x.terakhir || o.romantik_ts || '',
      kak: x.kak || 0, cara: x.cara || {}, bulan: x.bulan || [], item: x.item || {} };
  });
  return {
    tahun: CC.APP.tahunData, total: keg.length, opd: opd.length, siapPenuh: siapPenuh, persenSiap: keg.length ? Math.round(totSiap / (keg.length * nItem) * 100) : 0, adaKak: adaKak, items: items,
    jawabYa: rows.filter(function (r) { return r.jawab === 'YA'; }).length, jawabTidak: rows.filter(function (r) { return r.jawab === 'TIDAK'; }).length,
    opdKegiatan: rows.filter(function (r) { return r.n > 0; }).length, perCara: perCara, perBulan: perBulan, perItem: perItem, rows: rows
  };
}};

CC.A['rom.jawab'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), ada = CC.str(p.ada).toUpperCase();
  if (ada !== 'YA' && ada !== 'TIDAK') throw CC.galat('VALIDATION', 'Pilih "Ya, ada kegiatan" atau "Tidak ada".');
  CC.env.db.update('OPD', kode, { romantik_ada: ada, romantik_oleh: ctx.user.nama, romantik_ts: CC.ts(), diperbarui: CC.ts() });
  CC.log(ctx, 'rom.jawab', 'OPD', kode, kode, 'Kegiatan Statistik Sektoral 2027: ' + ada);
  return { ada: ada };
}};

/* Simpan kegiatan: judul, cara, tanggal perencanaan. Tanggal turun lapangan lama (isian OPD sebelum v1.0.11) tidak diubah;
   jadwal lengkap mengikuti draf KAK. Label proses hanya diubah Admin/Super Admin (rom.ceklis). */
CC.A['rom.simpan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), lama = p.id ? CC.env.db.get('ROMANTIK', p.id) : null, id;
  if (p.id && (!lama || lama.kode_opd !== kode || lama.dihapus === 'YA')) throw CC.galat('NOT_FOUND', 'Kegiatan tidak ditemukan.');
  CC.wajib(p, [['judul', 'Judul kegiatan']]);
  var rencana = CC.str(p.tanggal_rencana).slice(0, 10);
  if (rencana && !CC.validTanggal(rencana)) throw CC.galat('VALIDATION', 'Periksa isian.', { tanggal_rencana: 'Format tanggal tidak valid.' });
  if (!rencana && !(lama && (lama.tanggal_rencana || lama.tanggal_lapangan))) throw CC.galat('VALIDATION', 'Periksa isian.', { tanggal_rencana: 'Tanggal perencanaan wajib diisi.' });
  var petugas = R_PETUGAS.indexOf(ctx.user.peran) >= 0, sumber = petugas && p.checklist ? p.checklist : (lama ? CC.json(lama.checklist, {}) : {}), ceklis = {};
  CC.romItems().forEach(function (it) { var v = sumber && sumber[it.kode]; ceklis[it.kode] = CC.ROM_STATUS[v] ? v : 'BELUM'; });
  var ts = CC.ts();
  var patch = {
    judul: CC.str(p.judul, 300), cara: CC.CARA_KEGIATAN.indexOf(p.cara) >= 0 ? p.cara : CC.CARA_KEGIATAN[0],
    tanggal_rencana: rencana || (lama ? lama.tanggal_rencana || '' : ''), checklist: JSON.stringify(ceklis), catatan: CC.str(p.catatan !== undefined ? p.catatan : (lama ? lama.catatan : ''), 1000), diperbarui: ts, oleh: ctx.user.nama
  };
  if (lama) {
    CC.env.db.update('ROMANTIK', lama.id, patch); id = lama.id;
  } else {
    id = CC.id('ROM'); patch.id = id; patch.kode_opd = kode; patch.dihapus = ''; patch.dibuat = ts; patch.tanggal_lapangan = '';
    CC.env.db.insert('ROMANTIK', [patch]);
    var o = CC.opdByKode(kode);
    if (o.romantik_ada !== 'YA') CC.env.db.update('OPD', kode, { romantik_ada: 'YA', romantik_oleh: ctx.user.nama, romantik_ts: ts, diperbarui: ts });
  }
  CC.log(ctx, 'rom.simpan', 'ROMANTIK', id, kode, (lama ? 'Memperbarui' : 'Menambah') + ' kegiatan Romantik "' + patch.judul + '"');
  return { row: CC.romPublik(CC.env.db.get('ROMANTIK', id), CC.kakRomMap(kode)) };
}};

/* Label proses (daftar dari Super Admin) per kegiatan: Admin / Super Admin, satu klik = satu label */
CC.A['rom.ceklis'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('ROMANTIK', p.id);
  if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Kegiatan tidak ditemukan.');
  var it = CC.romItems().filter(function (x) { return x.kode === p.kode; })[0];
  if (!it) throw CC.galat('VALIDATION', 'Dokumen persiapan tidak dikenal.');
  if (!CC.ROM_STATUS[p.v]) throw CC.galat('VALIDATION', 'Status tidak dikenal.');
  var c = CC.json(r.checklist, {}) || {}; c[it.kode] = p.v;
  CC.env.db.update('ROMANTIK', r.id, { checklist: JSON.stringify(c), diperbarui: CC.ts(), oleh: ctx.user.nama });
  CC.log(ctx, 'rom.ceklis', 'ROMANTIK', r.id, r.kode_opd, '"' + r.judul + '" · ' + it.teks + ': ' + CC.ROM_STATUS[p.v]);
  return { row: CC.romPublik(CC.env.db.get('ROMANTIK', r.id), CC.kakRomMap(r.kode_opd)) };
}};

CC.pasangHapus('rom', 'ROMANTIK', 'kegiatan Romantik', function (r) { return r.judul; }, function (r, hilang) { return '#/romantik?opd=' + r.kode_opd + (hilang ? '' : '&sorot=' + r.id); });

/* Pengaturan Desk KAK & Romantik: template pengingat (Admin & Super Admin), jeda jadwal dan daftar label proses Romantik (Super Admin) */
CC.A['admin.deskSetelan'] = { peran: R_PETUGAS, fn: function () {
  return { tpl: CC.kakIngatTpl(), tplBawaan: CC.KAK_INGAT_BAWAAN, tplData: CC.dataIngatTpl(), tplDataBawaan: CC.DATA_INGAT_BAWAAN, tplPic: CC.laporanPicTpl(), tplPicBawaan: CC.LAPORAN_PIC_BAWAAN, tplVar: CC.tplVar(), jeda: CC.kakJeda(), items: CC.romItems(), itemsBawaan: CC.ROM_ITEMS, status: CC.ROM_STATUS };
}};
CC.A['admin.deskSimpan'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var super_ = ctx.user.peran === 'SUPER_ADMIN', n = 0;
  if (p.tpl !== undefined) {
    var t = (Array.isArray(p.tpl) ? p.tpl : []).slice(0, 8).map(function (x) { return { judul: CC.str(x && x.judul, 60).trim(), isi: CC.str(x && x.isi, 1500).trim() }; }).filter(function (x) { return x.isi; });
    if (!t.length) throw CC.galat('VALIDATION', 'Sisakan minimal satu template pengingat.');
    t.forEach(function (x, i) { if (!x.judul) x.judul = 'Template ' + (i + 1); });
    CC.setSetting('KAK_INGAT_TPL', JSON.stringify(t)); n++;
  }
  if (p.tplData !== undefined) {
    var td = (Array.isArray(p.tplData) ? p.tplData : []).slice(0, 8).map(function (x) { return { judul: CC.str(x && x.judul, 60).trim(), isi: CC.str(x && x.isi, 1500).trim() }; }).filter(function (x) { return x.isi; });
    if (!td.length) throw CC.galat('VALIDATION', 'Sisakan minimal satu template pengingat.');
    td.forEach(function (x, i) { if (!x.judul) x.judul = 'Template ' + (i + 1); });
    CC.setSetting('DATA_INGAT_TPL', JSON.stringify(td)); n++;
  }
  if (p.tplVar !== undefined) { CC.setSetting('TPL_VAR', JSON.stringify(CC.tplVarBersihkan(p.tplVar))); n++; }
  if (p.tplPic !== undefined) {
    if (!super_) throw CC.galat('FORBIDDEN', 'Template laporan PIC hanya dapat diubah Super Admin.');
    var tp = (Array.isArray(p.tplPic) ? p.tplPic : []).slice(0, 8).map(function (x) { return { judul: CC.str(x && x.judul, 60).trim(), isi: CC.str(x && x.isi, 1500).trim() }; }).filter(function (x) { return x.isi; });
    if (!tp.length) throw CC.galat('VALIDATION', 'Sisakan minimal satu template laporan.');
    tp.forEach(function (x, i) { if (!x.judul) x.judul = 'Template ' + (i + 1); });
    CC.setSetting('LAPORAN_PIC_TPL', JSON.stringify(tp)); n++;
  }
  if (p.jeda !== undefined || p.items !== undefined) {
    if (!super_) throw CC.galat('FORBIDDEN', 'Jeda jadwal dan daftar dokumen persiapan Romantik hanya dapat diubah Super Admin.');
    if (p.jeda !== undefined) {
      var j = Math.round(Number(p.jeda));
      if (!(j >= 0 && j <= 90) || String(p.jeda).trim() === '') throw CC.galat('VALIDATION', 'Periksa isian.', { jeda: 'Isi 0 sampai 90 hari.' });
      CC.setSetting('KAK_JEDA_HARI', String(j)); n++;
    }
    if (p.items !== undefined) {
      var dipakai = {}, it = (Array.isArray(p.items) ? p.items : []).slice(0, 15).map(function (x, i) {
        var kd = CC.str(x && x.kode, 12).replace(/[^\w-]/g, '') || ('L' + (i + 1));
        while (dipakai[kd]) kd = kd + 'x'; dipakai[kd] = 1;
        return { kode: kd, teks: CC.str(x && x.teks, 80).trim(), ket: CC.str(x && x.ket, 200).trim() };
      }).filter(function (x) { return x.teks; });
      if (!it.length) throw CC.galat('VALIDATION', 'Sisakan minimal satu dokumen persiapan.');
      CC.setSetting('ROM_CEKLIS', JSON.stringify(it)); n++;
    }
  }
  CC.log(ctx, 'admin.deskSimpan', 'PENGATURAN', '', '', 'Pengaturan Desk KAK & Romantik diperbarui');
  return CC.A['admin.deskSetelan'].fn(ctx, {});
}};

/* ---------- Monev Romantik (usulan tahun berjalan): 9 tahapan per kegiatan, diperbarui Admin/PIC (semua OPD) dan OPD (miliknya).
   tahap = 9 karakter: 1 sudah · 2 belum · 0 belum diajukan (tahap sebelumnya belum). Data awal dari "Dashboard Monev Romantik Kediri" per 02/09/2026. */
CC.MONEV_TAHAP = [
  { k: 'Pengajuan Romantik', s: 'Romantik', g: 'Romantik' }, { k: 'Terbit Surat Rekomendasi', s: 'Rekomendasi', g: 'Romantik' }, { k: 'Surat Komitmen', s: 'Komitmen', g: 'Romantik' },
  { k: 'Pengajuan MS Kegiatan', s: 'Ajuan MS-K', g: 'Pengajuan Metadata' }, { k: 'Pengajuan MS Variabel', s: 'Ajuan MS-V', g: 'Pengajuan Metadata' }, { k: 'Pengajuan MS Indikator', s: 'Ajuan MS-I', g: 'Pengajuan Metadata' },
  { k: 'Input MS Kegiatan', s: 'Input MS-K', g: 'Input Metadata' }, { k: 'Input MS Variabel', s: 'Input MS-V', g: 'Input Metadata' }, { k: 'Input MS Indikator', s: 'Input MS-I', g: 'Input Metadata' }
];
CC.MONEV_AWAL = [["DISPERTABUN", "Kompilasi Data Palawija Kabupaten Kediri", "111111111"],
  ["BAPENDA", "Kompilasi Data Realisasi Penerimaan Pajak Daerah Kabupaten Kediri", "111111111"],
  ["DISKOMINFO", "Kompilasi Data infrastruktur Teknologi Informasi Di Pemerintah Kabupaten Kediri", "111122100"],
  ["DISKOMINFO", "Kompilasi Data Produksi Konten dan Diseminasi Pemerintah Kabupaten Kediri", "111122100"],
  ["DISKOMINFO", "Kompilasi Data Sektoral Kabupaten Kediri", "111122100"],
  ["BAPPEDA", "Kompilasi Data Dokumen Perencanaan dan Evaluasi Kabupaten Kediri", "111122100"],
  ["DISKAN", "Survey Rumah Tangga Budidaya Perikanan Kabupaten Kediri", "111111111"],
  ["BRIDA", "Kompilasi Data Indeks Inovasi Daerah Kabupaten Kediri", "112122100"],
  ["BKPSDM", "Kompilasi Data Kepegawaian Pemerintah Kabupaten Kediri", "111111122"],
  ["DPMPTSP", "Kompilasi Data Kinerja Penanaman Modal Kabupaten Kediri", "111111122"],
  ["BKAD", "Kompilasi Data Keuangan Pemerintah Daerah Kabupaten Kediri", "111122100"],
  ["DISPARBUD", "Kompilasi Data Kunjungan Objek Daya Tarik Wisata Kabupaten Kediri", "111111111"],
  ["DISHUB", "Survei Ruas Kinerja Ruas Jalan Kabupaten Kediri", "111111111"],
  ["DINSOS", "Kompilasi Data Penyandang Disabilitas Kabupaten Kediri", "111122100"],
  ["DISPENDUKCAPIL", "Kompilasi Data Agregat Kependudukan Kabupaten Kediri", "112111122"],
  ["DINKES", "Kompilasi Data Kesehatan Kabupaten Kediri", "111122100"],
  ["PUPR", "Survei Kondisi Jalan Kabupaten Kediri", "111122100"],
  ["PEREKONOMIAN", "Kompilasi Data Bantuan Instalasi Rumah (IR) / Sambungan Rumah (SR) Listrik PLN Untuk Warga Kurang Mampu di Kabupaten Kediri", "111111122"],
  ["DISDIK", "Kompilasi Data Kependidikan Kabupaten Kediri", "111122100"],
  ["DISDIK", "Kompilasi Data Anak Tidak Sekolah di Kabupaten Kediri", "111111122"],
  ["DISDIK", "Kompilasi Data Rehabilitasi, Revitalisasi dan Digitalisasi Untuk Sekolah Kabupaten Kediri", "111111122"],
  ["BPBD", "Kompilasi Data Kejadian Bencana Kabupaten Kediri", "111111122"],
  ["DPKP", "Kompilasi Data Rumah Tidak Layak Huni Kabupaten Kediri", "111122100"],
  ["DPKP", "Kompilasi Data Pengelolaan Air limbah Domestik Kabupaten Kediri", "111122100"],
  ["DKPP", "Kompilasi Data Peta Ketahanan dan Kerentanan Pangan Kabupaten Kediri", "111122100"],
  ["DKPP", "Kompilasi Data Neraca Bahan Makanan kabupaten Kediri", "111122100"],
  ["DISKOPUSMIK", "Kompilasi Data Keragaan Koperasi Kabupaten Kediri", "111111122"],
  ["DISARPUS", "Kompilasi Data Pengawasan Kearsipan Pemerintah Kabupaten Kediri", "111122100"],
  ["BAKESBANGPOL", "Kompilasi Data Organisasi Masyarakat (Ormas) Kabupaten Kediri", "111122100"],
  ["BAKESBANGPOL", "Kompilasi Data Partai Politik Kabupaten Kediri", "111122100"],
  ["DISNAKER", "Kompilasi Data Ketenagakerjaan Kabupaten Kediri", "112111122"],
  ["DPMPD", "Kompilasi Data Anggaran Pendapatan Belanja Desa Kabupaten Kediri", "111122100"],
  ["SATPOLPP", "Kompilasi Data Ketentraman dan Ketertiban umum kabupaten Kediri", "111122100"],
  ["SATPOLPP", "Kompilasi Data Kejadian Kebakaran Kabupaten Kediri", "111122100"],
  ["DISDAGIN", "Survei Harga Bahan Pokok di Pasar", "111122100"],
  ["TAPEM", "Pengumpulan Data Pembakuan Nama Rupa Bumi", "111122100"]];
CC.monevTahun = function () { return CC.str(CC.setting('MONEV_TAHUN') || '2026', 4); };
/* data awal dimuat sekali (id tetap, jadi aman bila dua permintaan pertama datang bersamaan) */
CC.monevSiapkan = function () {
  if (CC.setting('MONEV_AWAL') === 'YA') return;
  var th = CC.monevTahun(), ada = {}, ts = CC.ts(), baru = [];
  CC.env.db.all('MONEV_ROMANTIK').forEach(function (r) { ada[r.id] = 1; });
  CC.MONEV_AWAL.forEach(function (x, i) {
    var id = 'MRT-AWAL-' + (i + 1);
    if (!ada[id] && CC.opdByKode(x[0])) baru.push({ id: id, tahun: th, kode_opd: x[0], kegiatan: x[1], jenis: /^surve/i.test(x[1]) ? 'Survei' : 'Kompilasi Produk Administrasi', tahap: x[2], urut: String(i + 1), dihapus: '', dibuat: ts, diperbarui: ts, oleh: 'Data awal monev 02/09/2026' });
  });
  if (baru.length) CC.env.db.insert('MONEV_ROMANTIK', baru);
  CC.setSetting('MONEV_AWAL', 'YA');
};
CC.monevTahapArr = function (s) { s = String(s || ''); var a = []; for (var i = 0; i < 9; i++) { var c = s.charAt(i); a.push(c === '1' ? 1 : c === '2' ? 2 : 0); } return a; };
CC.monevPublik = function (r) { return { id: r.id, opd: r.kode_opd, t: r.kegiatan, jenis: r.jenis, s: CC.monevTahapArr(r.tahap), diperbarui: r.diperbarui, oleh: r.oleh }; };
CC.monevRows = function (kode) {
  var th = CC.monevTahun(), lihat = {};
  return CC.env.db.all('MONEV_ROMANTIK').filter(function (r) {
    if (r.dihapus === 'YA' || String(r.tahun) !== th || (kode && r.kode_opd !== kode) || lihat[r.id]) return false;
    lihat[r.id] = 1; return true;
  }).sort(function (a, b) { return (Number(a.urut) || 9999) - (Number(b.urut) || 9999) || (a.dibuat < b.dibuat ? -1 : 1); });
};

CC.A['monev.get'] = { peran: R_SEMUA, fn: function (ctx, p) {
  CC.monevSiapkan();
  var u = ctx.user, semua = u.peran !== 'OPD' && (!p.opd || String(p.opd).toUpperCase() === 'SEMUA');
  var kode = semua ? '' : CC.wajibOpd(ctx, p.opd), rows = CC.monevRows(kode), per = {};
  rows.forEach(function (r) { (per[r.kode_opd] = per[r.kode_opd] || []).push(CC.monevPublik(r)); });
  var daftar = CC.env.db.all('OPD').filter(function (o) { return o.aktif !== 'TIDAK' && (semua || o.kode === kode); })
    .sort(function (a, b) { return (Number(a.urutan) || 0) - (Number(b.urutan) || 0); })
    .map(function (o) { return { kode: o.kode, nama: o.nama, singkatan: o.singkatan, k: per[o.kode] || [] }; });
  return { tahun: CC.monevTahun(), per: CC.setting('MONEV_PER'), tahap: CC.MONEV_TAHAP, jenis: CC.CARA_KEGIATAN, semua: semua, opd: daftar };
}};

CC.A['monev.simpan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  CC.wajib(p, [['kegiatan', 'Nama kegiatan']]);
  var tahap = Array.isArray(p.tahap) ? p.tahap.map(function (x) { return x === 1 || x === '1' ? '1' : x === 2 || x === '2' ? '2' : '0'; }).join('') : String(p.tahap || '');
  if (!/^[012]{9}$/.test(tahap)) throw CC.galat('VALIDATION', 'Status 9 tahapan tidak lengkap.');
  var ts = CC.ts(), patch = { kegiatan: CC.str(p.kegiatan, 300), jenis: CC.CARA_KEGIATAN.indexOf(p.jenis) >= 0 ? p.jenis : CC.CARA_KEGIATAN[1], tahap: tahap, diperbarui: ts, oleh: ctx.user.nama };
  var lama = p.id ? CC.env.db.get('MONEV_ROMANTIK', p.id) : null, id;
  if (p.id && (!lama || lama.dihapus === 'YA' || lama.kode_opd !== kode)) throw CC.galat('NOT_FOUND', 'Kegiatan tidak ditemukan.');
  if (lama) { CC.env.db.update('MONEV_ROMANTIK', lama.id, patch); id = lama.id; }
  else {
    id = CC.id('MRT');
    CC.env.db.insert('MONEV_ROMANTIK', [Object.assign({ id: id, tahun: CC.monevTahun(), kode_opd: kode, urut: String(9000 + CC.env.db.all('MONEV_ROMANTIK').length), dihapus: '', dibuat: ts }, patch)]);
  }
  var n = tahap.split('').filter(function (c) { return c === '1'; }).length;
  CC.log(ctx, 'monev.simpan', 'MONEV_ROMANTIK', id, kode, (lama ? 'Memperbarui' : 'Menambah') + ' kegiatan Romantik "' + patch.kegiatan + '" (' + n + '/9 tahap)');
  return { row: CC.monevPublik(CC.env.db.get('MONEV_ROMANTIK', id)) };
}};

CC.A['monev.hapus'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('MONEV_ROMANTIK', p.id);
  if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Kegiatan tidak ditemukan.');
  CC.wajibOpd(ctx, r.kode_opd);
  if (ctx.user.peran === 'OPD' && r.kode_opd !== ctx.user.kode_opd) throw CC.galat('FORBIDDEN', 'Bukan kegiatan OPD Anda.');
  CC.env.db.update('MONEV_ROMANTIK', r.id, { dihapus: 'YA', diperbarui: CC.ts(), oleh: ctx.user.nama });
  CC.log(ctx, 'monev.hapus', 'MONEV_ROMANTIK', r.id, r.kode_opd, 'Menghapus kegiatan Romantik "' + r.kegiatan + '"');
  return { id: r.id };
}};

CC.A['monev.per'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  if (!CC.validTanggal(p.per)) throw CC.galat('VALIDATION', 'Periksa isian.', { per: 'Format tanggal tidak valid.' });
  CC.setSetting('MONEV_PER', p.per);
  CC.log(ctx, 'monev.per', 'PENGATURAN', 'MONEV_PER', '', 'Tanggal data monev Romantik: ' + p.per);
  return { per: p.per };
}};

/* ---------- Impor Monev Romantik & usulan Romantik tahun depan dari berkas Excel (Pengaturan → Migrasi Data).
   Berkas dibaca di browser menjadi sel per sheet: [{ nama, sel: [[...], ...] }]. Dikenali dua bentuk:
   (1) sheet monev: kolom OPD + Nama Kegiatan + 9 kolom tahapan (1 Sudah / 2 Belum), opsional kolom Tahun & Jenis;
   (2) sheet usulan: kolom OPD + Nama Kegiatan di bawah judul tahun (mis. 2027), atau template "Usulan Romantik".
   Aturan AMAN: status tahapan tidak pernah diturunkan (hanya Belum/kosong → Sudah, kosong → Belum); kegiatan yang tidak ada di berkas
   tidak disentuh; usulan yang sudah ada dilewati; kegiatan bernama mirip ditahan sampai dipilih. Aman diulang (tidak membuat baris ganda). */
CC.IMPOR_TAHAP = [/pengajuan\s*romantik|^romantik$/, /rekomendasi/, /komitmen/, /(pengajuan|ajuan).*kegiatan/, /(pengajuan|ajuan).*variabel/, /(pengajuan|ajuan).*indikator/, /input.*kegiatan/, /input.*variabel/, /input.*indikator/];
CC.IMPOR_ALIAS = { BAPPENDA: 'BAPENDA', PERIKANAN: 'DISKAN', DISDUKCAPIL: 'DISPENDUKCAPIL', DUKCAPIL: 'DISPENDUKCAPIL', PEREKONOMIANSDA: 'PEREKONOMIAN', DIKOPUSMIK: 'DISKOPUSMIK',
  PEMBANGUNANPBJ: 'PBJAP', PBJ: 'PBJAP', SEKWAN: 'DPRD', SETWAN: 'DPRD', BAGUM: 'UMUM', BAGOR: 'ORGANISASI', PERKIM: 'DPKP', RSUDPARE: 'RSKK' };
CC.imporN = function (s) { return String(s === null || s === undefined ? '' : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
CC.imporKunci = function (s) { return String(s || '').toLowerCase().replace(/tahun\s*20\d\d/g, '').replace(/[^a-z0-9]/g, ''); };
CC.imporKata = function (s) {
  var stop = { kompilasi: 1, data: 1, kabupaten: 1, kediri: 1, dan: 1, pemerintah: 1, tahun: 1, survei: 1, survey: 1, untuk: 1, yang: 1, dengan: 1, daerah: 1 };
  return String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 3 && !stop[w] && !/^20\d\d$/.test(w); });
};
CC.imporMirip = function (a, b) {                       // dua nama kegiatan kemungkinan sama (≥ separuh kata kunci sama, minimal 2 kata)
  var A = CC.imporKata(a), B = CC.imporKata(b), sama = 0, lihat = {};
  if (!A.length || !B.length) return false;
  B.forEach(function (w) { lihat[w] = 1; }); A.forEach(function (w) { if (lihat[w]) { sama++; lihat[w] = 0; } });
  return sama >= 2 && sama / Math.min(A.length, B.length) >= 0.5;
};
CC.imporPetaOpd = function () {
  var peta = {};
  CC.opdSemua().forEach(function (o) {
    [o.kode, o.singkatan, o.nama].forEach(function (x) {
      var n = CC.imporN(x); if (!n) return; peta[n] = peta[n] || o.kode;
      if (/^BAG/.test(n) && n.length > 5) peta[n.replace(/^BAG(IAN)?/, '')] = peta[n.replace(/^BAG(IAN)?/, '')] || o.kode;
      String(x || '').split('/').forEach(function (bag) { var m = CC.imporN(bag); if (m && m !== n) peta[m] = peta[m] || o.kode; });
    });
  });
  Object.keys(CC.IMPOR_ALIAS).forEach(function (a) { if (!peta[a] && CC.opdByKode(CC.IMPOR_ALIAS[a])) peta[a] = CC.IMPOR_ALIAS[a]; });
  return function (teks) { var n = CC.imporN(teks); return n ? peta[n] || '' : ''; };
};
CC.imporNilai = function (v) {
  var s = String(v === null || v === undefined ? '' : v).trim().toLowerCase();
  if (s === '1' || s === '1.0' || /^(sudah|ya|selesai|✓|v|x)$/.test(s)) return '1';
  if (s === '2' || s === '2.0' || /^(belum|tidak|-)$/.test(s)) return '2';
  return '0';
};
CC.imporCara = function (jenis, nama) {
  var j = String(jenis || '').trim(), cocok = CC.CARA_KEGIATAN.filter(function (c) { return c.toLowerCase() === j.toLowerCase(); })[0];
  return cocok || (/^surve/i.test(String(nama || '')) ? 'Survei' : /^sensus/i.test(String(nama || '')) ? 'Sensus' : 'Kompilasi Produk Administrasi');
};
/* baca semua sheet → baris monev & usulan (masih teks OPD apa adanya) */
CC.imporBaca = function (sheets) {
  var th = Number(CC.monevTahun()), out = { monev: [], usulan: [], sheet: [] };
  (Array.isArray(sheets) ? sheets : []).slice(0, 10).forEach(function (sh) {
    var sel = Array.isArray(sh && sh.sel) ? sh.sel.slice(0, 2000) : [], nama = CC.str(sh && sh.nama, 60) || 'Sheet';
    var teks = function (r, c) { var v = sel[r] && sel[r][c]; return v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim(); };
    var lebar = 0; sel.forEach(function (r) { if (Array.isArray(r) && r.length > lebar) lebar = Math.min(r.length, 60); });
    var h = -1, cOpd = -1, cKode = -1, cKeg = -1;
    for (var r = 0; r < Math.min(15, sel.length) && h < 0; r++) {
      var o = -1, k = -1, kd = -1;
      for (var c = 0; c < lebar; c++) {
        var t = teks(r, c).toLowerCase();
        if (/^kode\s*opd/.test(t)) kd = c;
        else if (o < 0 && /^(dinas|instansi|opd$|nama\s*opd|perangkat\s*daerah|dinas\s*\/\s*instansi)/.test(t)) o = c;
        else if (k < 0 && /kegiatan/.test(t) && !/pengajuan|ajuan|input|metadata|\bms\b|surat|jenis|cara/.test(t)) k = c;
      }
      if ((o >= 0 || kd >= 0) && k >= 0) { h = r; cOpd = o; cKode = kd; cKeg = k; }
    }
    if (h < 0) { out.sheet.push({ nama: nama, jenis: 'tidak dikenali', baris: 0 }); return; }
    var kolomCari = function (re) { for (var c = 0; c < lebar; c++) { for (var rr = h; rr <= h + 1; rr++) if (re.test(teks(rr, c).toLowerCase())) return c; } return -1; };
    var cTahap = CC.IMPOR_TAHAP.map(kolomCari), nTahap = cTahap.filter(function (c) { return c >= 0; }).length;
    var cTahun = kolomCari(/^tahun/), cJenis = kolomCari(/^(jenis|cara)/), cTgl = kolomCari(/tanggal/), cCat = kolomCari(/^catatan|^keterangan/);
    var jenisSheet = nTahap >= 5 ? 'monev' : '', tahunKolom = 0, mulai = h + 1;
    if (!jenisSheet && cTahun < 0) {
      /* judul tahun di bawah header (mis. 2026 | 2027): kolom tahun > tahun monev = daftar usulan */
      for (var rr = h; rr <= Math.min(h + 2, sel.length - 1); rr++) for (var c2 = 0; c2 < lebar; c2++) {
        var y = Number(teks(rr, c2)); if (y > th && y < th + 5 && !tahunKolom) { tahunKolom = y; cKeg = c2; mulai = rr + 1; }
      }
    }
    if (!jenisSheet && (tahunKolom || cTahun >= 0 || /usulan/i.test(nama))) jenisSheet = 'usulan';
    if (!jenisSheet) { out.sheet.push({ nama: nama, jenis: 'tidak dikenali', baris: 0 }); return; }
    var opdTerakhir = '', n = 0;
    for (var i = mulai; i < sel.length; i++) {
      var opdT = cKode >= 0 && teks(i, cKode) ? teks(i, cKode) : cOpd >= 0 ? teks(i, cOpd) : '';
      if (opdT) opdTerakhir = opdT;                       // sel OPD yang digabung (merge) → ikut baris di atasnya
      var keg = teks(i, cKeg);
      if (!keg || keg === '-' || /^nama\s*kegiatan/i.test(keg)) continue;
      var tahunBaris = cTahun >= 0 && Number(teks(i, cTahun)) ? Number(teks(i, cTahun)) : 0;
      var dasar = { sheet: nama, baris: i + 1, opdTeks: opdTerakhir, kegiatan: keg.slice(0, 300) };
      if (jenisSheet === 'monev') {
        dasar.tahun = tahunBaris || th;
        dasar.tahap = cTahap.map(function (c) { return c >= 0 ? CC.imporNilai(sel[i] && sel[i][c]) : '0'; }).join('');
        if (dasar.tahap === '000000000') continue;        // baris keterangan (mis. "1. Sudah 2. Belum")
        dasar.jenis = cJenis >= 0 ? teks(i, cJenis) : '';
        out.monev.push(dasar);
      } else {
        dasar.tahun = tahunBaris || tahunKolom || th + 1;
        dasar.jenis = cJenis >= 0 ? teks(i, cJenis) : '';
        var tg = cTgl >= 0 ? teks(i, cTgl).slice(0, 10) : '';
        if (/^\d{5}(\.\d+)?$/.test(tg)) tg = new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(tg)) * 864e5).toISOString().slice(0, 10);   // nomor seri tanggal Excel
        dasar.tanggal = CC.validTanggal(tg) ? tg : '';
        dasar.catatan = cCat >= 0 ? teks(i, cCat).slice(0, 1000) : '';
        out.usulan.push(dasar);
      }
      n++;
    }
    out.sheet.push({ nama: nama, jenis: jenisSheet, baris: n, tahun: jenisSheet === 'monev' ? th : (tahunKolom || th + 1) });
  });
  return out;
};
/* rencana impor (tanpa menulis). opsi.ikut = kunci baris "mirip" yang tetap ingin ditambahkan */
CC.monevImporRencana = function (sheets, opsi) {
  var baca = CC.imporBaca(sheets), cariOpd = CC.imporPetaOpd(), th = Number(CC.monevTahun()), ikut = {};
  (opsi && Array.isArray(opsi.ikut) ? opsi.ikut : []).forEach(function (k) { ikut[k] = 1; });
  var tak = {}, lewat = [], LBL = CC.MONEV_TAHAP.map(function (t) { return t.k; });
  var kenal = function (x) { var k = cariOpd(x.opdTeks); if (!k) { var t = x.opdTeks || '(kosong)'; tak[t] = tak[t] || { teks: t, baris: [] }; tak[t].baris.push(x.sheet + ' baris ' + x.baris); } return k; };
  /* --- monev tahun berjalan */
  var ada = {}, perOpd = {};
  CC.env.db.all('MONEV_ROMANTIK').forEach(function (r) {
    if (r.dihapus === 'YA' || String(r.tahun) !== String(th)) return;
    ada[r.kode_opd + '|' + CC.imporKunci(r.kegiatan)] = r; (perOpd[r.kode_opd] = perOpd[r.kode_opd] || []).push(r);
  });
  var M = { tambah: [], ubah: [], sama: 0, ditahan: [], mirip: [] }, lihat = {};
  baca.monev.forEach(function (x) {
    if (Number(x.tahun) !== th) { lewat.push({ sheet: x.sheet, baris: x.baris, alasan: 'Tahun ' + x.tahun + ' (monev aktif ' + th + ')' }); return; }
    var kode = kenal(x); if (!kode) return;
    var kunci = 'M|' + kode + '|' + CC.imporKunci(x.kegiatan);
    if (lihat[kunci]) { lewat.push({ sheet: x.sheet, baris: x.baris, alasan: 'Ganda di berkas' }); return; }
    lihat[kunci] = 1;
    var r = ada[kode + '|' + CC.imporKunci(x.kegiatan)];
    if (!r) {
      var mirip = (perOpd[kode] || []).filter(function (y) { return CC.imporMirip(y.kegiatan, x.kegiatan); })[0];
      var baru = { kunci: kunci, opd: kode, kegiatan: x.kegiatan, jenis: CC.imporCara(x.jenis, x.kegiatan), tahap: x.tahap, sudah: x.tahap.split('1').length - 1 };
      if (mirip && !ikut[kunci]) { baru.mirip = mirip.kegiatan; M.mirip.push(baru); } else M.tambah.push(baru);
      return;
    }
    var lama = CC.str(r.tahap) + '000000000', ke = '', naik = [], isi = [], tahan = [];
    for (var i = 0; i < 9; i++) {
      var a = lama.charAt(i), b = x.tahap.charAt(i);
      if (b === '1' && a !== '1') { ke += '1'; naik.push(LBL[i]); }
      else if (b === '2' && a === '0') { ke += '2'; isi.push(LBL[i]); }
      else { ke += /[012]/.test(a) ? a : '0'; if (a === '1' && b === '2') tahan.push(LBL[i]); }
    }
    if (tahan.length) M.ditahan.push({ id: r.id, opd: kode, kegiatan: r.kegiatan, db: lama.slice(0, 9), berkas: x.tahap, kolom: tahan, oleh: r.oleh });
    if (naik.length || isi.length) M.ubah.push({ id: r.id, opd: kode, kegiatan: r.kegiatan, dari: lama.slice(0, 9), ke: ke, naik: naik, isi: isi, oleh: r.oleh });
    else M.sama++;
  });
  /* --- usulan Romantik tahun depan */
  var rom = {}, romOpd = {};
  CC.env.db.all('ROMANTIK').forEach(function (r) { if (r.dihapus === 'YA') return; rom[r.kode_opd + '|' + CC.imporKunci(r.judul)] = r; (romOpd[r.kode_opd] = romOpd[r.kode_opd] || []).push(r); });
  var U = { tambah: [], ada: 0, mirip: [], tahun: 0 }, lihatU = {};
  baca.usulan.forEach(function (x) {
    if (Number(x.tahun) <= th) { lewat.push({ sheet: x.sheet, baris: x.baris, alasan: 'Tahun ' + x.tahun + ' bukan usulan tahun depan' }); return; }
    U.tahun = U.tahun || Number(x.tahun);
    var kode = kenal(x); if (!kode) return;
    var kunci = 'U|' + kode + '|' + CC.imporKunci(x.kegiatan);
    if (lihatU[kunci]) { lewat.push({ sheet: x.sheet, baris: x.baris, alasan: 'Ganda di berkas' }); return; }
    lihatU[kunci] = 1;
    if (rom[kode + '|' + CC.imporKunci(x.kegiatan)]) { U.ada++; return; }
    var mirip = (romOpd[kode] || []).filter(function (y) { return CC.imporMirip(y.judul, x.kegiatan); })[0];
    var baru = { kunci: kunci, opd: kode, judul: x.kegiatan, cara: CC.imporCara(x.jenis, x.kegiatan), tanggal: x.tanggal || '', catatan: x.catatan || '' };
    if (mirip && !ikut[kunci]) { baru.mirip = mirip.judul; U.mirip.push(baru); } else U.tambah.push(baru);
  });
  return { tahun: th, sheet: baca.sheet, monev: M, usulan: U, opdTakDikenal: Object.keys(tak).map(function (k) { return tak[k]; }), lewat: lewat.slice(0, 50), nLewat: lewat.length };
};
CC.A['admin.monevImporPindai'] = { peran: R_ADMIN, fn: function (ctx, p) { CC.monevSiapkan(); return CC.monevImporRencana(p.sheets, p); } };
CC.A['admin.monevImporJalankan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  CC.monevSiapkan();
  var rc = CC.monevImporRencana(p.sheets, p), ts = CC.ts(), oleh = ctx.user.nama, th = CC.monevTahun();
  var urut = CC.env.db.all('MONEV_ROMANTIK').reduce(function (m, r) { return Math.max(m, Number(r.urut) || 0); }, 0);
  rc.monev.ubah.forEach(function (x) { CC.env.db.update('MONEV_ROMANTIK', x.id, { tahap: x.ke, diperbarui: ts, oleh: oleh }); });
  if (rc.monev.tambah.length) CC.env.db.insert('MONEV_ROMANTIK', rc.monev.tambah.map(function (x) {
    urut++; return { id: CC.id('MRT'), tahun: th, kode_opd: x.opd, kegiatan: x.kegiatan, jenis: x.jenis, tahap: x.tahap, urut: String(urut), dihapus: '', dibuat: ts, diperbarui: ts, oleh: oleh };
  }));
  var ceklis = {}; CC.romItems().forEach(function (it) { ceklis[it.kode] = 'BELUM'; });
  if (rc.usulan.tambah.length) CC.env.db.insert('ROMANTIK', rc.usulan.tambah.map(function (x) {
    return { id: CC.id('ROM'), kode_opd: x.opd, judul: x.judul, cara: x.cara, tanggal_lapangan: '', tanggal_rencana: x.tanggal || '', checklist: JSON.stringify(ceklis), catatan: x.catatan || '', dihapus: '', dibuat: ts, diperbarui: ts, oleh: oleh };
  }));
  var opdBaru = {}; rc.usulan.tambah.forEach(function (x) { opdBaru[x.opd] = 1; });
  Object.keys(opdBaru).forEach(function (k) { var o = CC.opdByKode(k); if (o && o.romantik_ada !== 'YA') CC.env.db.update('OPD', k, { romantik_ada: 'YA', romantik_oleh: oleh, romantik_ts: ts, diperbarui: ts }); });
  if (CC.validTanggal(p.per)) CC.setSetting('MONEV_PER', p.per);
  CC.log(ctx, 'admin.monevImpor', 'MONEV_ROMANTIK', '', '', 'Impor Monev Romantik ' + th + ': ' + rc.monev.tambah.length + ' kegiatan baru, ' + rc.monev.ubah.length + ' diperbarui, ' + rc.monev.ditahan.length + ' ditahan (tidak diturunkan). Usulan ' + (rc.usulan.tahun || Number(th) + 1) + ': ' + rc.usulan.tambah.length + ' ditambah, ' + rc.usulan.ada + ' sudah ada.');
  rc.selesai = true;
  return rc;
}};

/* ===== Logika_BA.gs ===== */
/* Logika_BA.gs — Ringkasan per OPD, Berita Acara Desk, Dashboard, dan Laporan. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

/* Satu lintasan per tabel → ringkasan semua OPD (dipakai dashboard, laporan, BA) */
CC.agregat = function () {
  if (CC._memo.agr) return CC._memo.agr;
  var m = {}, grup = {};
  CC.opdSemua().forEach(function (o) {
    grup[o.kode] = [];
    m[o.kode] = { kode: o.kode, nama: o.nama, singkatan: o.singkatan || o.kode, terakhir: '',
      usulan: { MENUNGGU: 0, DISETUJUI: 0, DITOLAK: 0 }, kakRows: [], romantik: { ada: o.romantik_ada || '', kegiatan: 0, siap: 0 }, ba: null };
  });
  var naik = function (x, ts) { if (x && ts && ts > x.terakhir) x.terakhir = ts; };
  CC.env.db.all('DATA_MASTER').forEach(function (r) { if (grup[r.kode_opd] && r.dihapus !== 'YA') { grup[r.kode_opd].push(r); naik(m[r.kode_opd], r.diperbarui); } });
  CC.env.db.all('USULAN').forEach(function (x) { var a = m[x.kode_opd]; if (a && a.usulan[x.status] !== undefined) a.usulan[x.status]++; });
  CC.env.db.all('KAK').forEach(function (r) { var a = m[r.kode_opd]; if (a && r.dihapus !== 'YA') { a.kakRows.push(r); naik(a, r.diperbarui); } });
  CC.env.db.all('ROMANTIK').forEach(function (r) {
    var a = m[r.kode_opd]; if (!a || r.dihapus === 'YA') return;
    a.romantik.kegiatan++; a.romantik.siap += CC.romSiap(r) === CC.romItems().length ? 1 : 0; naik(a, r.diperbarui);
  });
  CC.env.db.all('BERITA_ACARA').forEach(function (b) {
    var a = m[b.kode_opd]; if (!a) return;
    if (!a.ba || b.dibuat > a.ba.dibuat) a.ba = { id: b.id, status: b.status, nomor: b.nomor, url_pdf: b.url_pdf, tanggal_desk: b.tanggal_desk, dibuat: b.dibuat };
  });
  Object.keys(m).forEach(function (k) {
    var a = m[k];
    a.data = CC.hitungStatus(grup[k]);
    a.kemajuan = CC.dataKemajuan(grup[k]);                 // parameter yang berlaku, sama dengan progress bar Pemutakhiran Data
    a.kak = CC.hitungLampu(a.kakRows); delete a.kakRows;
    a.baStatus = a.ba ? a.ba.status : 'BELUM';
  });
  CC._memo.agr = m; CC._memo.grupData = grup;
  return m;
};
CC.jumlahkan = function (daftar) {
  var t = { data: CC.hitungStatus([]), kak: { total: 0, HIJAU: 0, KUNING: 0, MERAH: 0, submit: 0 }, usulan: { MENUNGGU: 0, DISETUJUI: 0, DITOLAK: 0 },
    ba: { FINAL: 0, DRAF: 0, BELUM: 0 }, romantik: { YA: 0, TIDAK: 0, BELUM: 0 }, opd: daftar.length };
  daftar.forEach(function (a) {
    Object.keys(t.data).forEach(function (k) { if (typeof a.data[k] === 'number' && k !== 'persen') t.data[k] += a.data[k]; });
    ['total', 'HIJAU', 'KUNING', 'MERAH', 'submit'].forEach(function (k) { t.kak[k] += a.kak[k]; });
    Object.keys(t.usulan).forEach(function (k) { t.usulan[k] += a.usulan[k]; });
    t.ba[a.baStatus] = (t.ba[a.baStatus] || 0) + 1;
    t.romantik[a.romantik.ada || 'BELUM']++;
  });
  t.data.persen = t.data.total ? Math.round(t.data.terkonfirmasi / t.data.total * 100) : 0;
  t.kak.persen = t.kak.total ? Math.round(t.kak.HIJAU / t.kak.total * 100) : 0;
  return t;
};
/* Progres konfirmasi kumulatif per status, 14 hari terakhir (berdasarkan tanggal pembaruan terakhir tiap baris) */
CC.tren = function (rows, hari) {
  hari = hari || 14;
  var now = CC.env.now(), hasil = [], tgl = [];
  for (var i = hari - 1; i >= 0; i--) { var d = new Date(now.getTime() - i * 864e5); tgl.push(CC.tgl(d)); }
  var awal = tgl[0], dasar = { TETAP: 0, BARU: 0, DIUBAH: 0, DIHAPUS: 0 }, harian = {};
  rows.forEach(function (r) {
    var s = r.status; if (!dasar.hasOwnProperty(s)) return;
    var t = String(r.diperbarui || '').slice(0, 10);
    if (!t || t < awal) dasar[s]++;
    else { harian[t] = harian[t] || { TETAP: 0, BARU: 0, DIUBAH: 0, DIHAPUS: 0 }; harian[t][s]++; }
  });
  var jalan = { TETAP: dasar.TETAP, BARU: dasar.BARU, DIUBAH: dasar.DIUBAH, DIHAPUS: dasar.DIHAPUS };
  tgl.forEach(function (t) {
    var h = harian[t]; if (h) Object.keys(jalan).forEach(function (k) { jalan[k] += h[k]; });
    hasil.push({ tgl: t, TETAP: jalan.TETAP, BARU: jalan.BARU, DIUBAH: jalan.DIUBAH, DIHAPUS: jalan.DIHAPUS });
  });
  return hasil;
};

CC.A['dash.data'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true), agr = CC.agregat();
  var daftar = kode === 'SEMUA' ? Object.keys(agr).map(function (k) { return agr[k]; }) : [agr[kode]];
  var total = CC.jumlahkan(daftar);
  var rows = [];
  daftar.forEach(function (a) { rows = rows.concat(CC._memo.grupData[a.kode]); });
  var hariIni = CC.tgl(), singkat = {};
  daftar.forEach(function (a) { singkat[a.kode] = a.singkatan; });
  var rilis = rows.filter(function (r) { return CC.dataAktif(r) && r.rilis && r.rilis >= hariIni; })
    .sort(function (a, b) { return a.rilis < b.rilis ? -1 : 1; }).slice(0, 6)
    .map(function (r) { return { id: r.id, nama: r.nama, opd: singkat[r.kode_opd], rilis: r.rilis, jadwal: r.jadwal }; });
  var aktivitas = CC.env.db.tail('LOG_PERUBAHAN', 150).filter(function (l) {
    return l.aksi.indexOf('auth.') !== 0 && (kode === 'SEMUA' || l.kode_opd === kode);
  }).reverse().slice(0, 7).map(function (l) { return { waktu: l.waktu, oleh: l.user_nama, aksi: l.aksi, ringkasan: l.ringkasan, opd: singkat[l.kode_opd] || '' }; });
  var batas = CC.setting('BATAS_DESK'), sisa = CC.validTanggal(batas) ? Math.ceil((new Date(batas + 'T23:59:59').getTime() - CC.env.now().getTime()) / 864e5) : null;
  return {
    opd: kode, nama_opd: kode === 'SEMUA' ? 'Semua OPD' : agr[kode].nama, total: total, tren: CC.tren(rows, 14), rilis: rilis, aktivitas: aktivitas,
    semua: kode === 'SEMUA' ? { data: total.data.total, opd: daftar.length } : (function () { var t2 = CC.jumlahkan(Object.keys(agr).map(function (k) { return agr[k]; })); return { data: t2.data.total, opd: Object.keys(agr).length }; })(),
    batas: { tanggal: batas, sisaHari: sisa },
    kemajuan: kode === 'SEMUA' ? CC.gabungKemajuan(daftar.map(function (a) { return a.kemajuan; })) : agr[kode].kemajuan,   // satu OPD: parameter; semua OPD: data lengkap
    perOpd: kode === 'SEMUA' ? (function () {
      var pic = CC.picPerOpd();
      return daftar.map(function (a) { return CC.opdKemajuanBaris(a, pic); });
    })() : null
  };
}};
CC.opdKemajuanBaris = function (a, pic) {
  var k = a.kemajuan;
  return { kode: a.kode, singkatan: a.singkatan, nama: a.nama, persen: a.data.persen, total: a.data.total, ba: a.baStatus, kak: a.kak.persen,
    progres: k.persen, sel: k.sel, tot: k.tot, lengkap: k.lengkap, kurang: k.komp.filter(function (c) { return c.kurang; }).sort(function (x, y) { return y.kurang - x.kurang; }).map(function (c) { return { pendek: c.pendek, kurang: c.kurang }; }),
    pic: (pic[a.kode] || []).map(function (u) { return { nama: u.nama, inisial: u.inisial }; }) };
};
/* Kemajuan Pemutakhiran Data tiap OPD (kartu pemilih OPD): persentase 5 komponen + PIC pendamping */
CC.A['opd.kemajuan'] = { peran: R_SEMUA, fn: function (ctx) {
  var agr = CC.agregat(), pic = CC.picPerOpd(), kode = ctx.user.peran === 'OPD' ? [ctx.user.kode_opd] : Object.keys(agr);
  var daftar = kode.map(function (k) { return agr[k]; }).filter(Boolean);
  return { total: CC.gabungKemajuan(daftar.map(function (a) { return a.kemajuan; })), rows: daftar.map(function (a) { return CC.opdKemajuanBaris(a, pic); }),
    pic: Object.keys(pic).reduce(function (m, k) { pic[k].forEach(function (u) { m[u.id] = u.nama; }); return m; }, {}) };
}};

CC.A['lap.data'] = { peran: R_PANTAU, fn: function (ctx, p) {
  var agr = CC.agregat(), daftar = Object.keys(agr).map(function (k) { return agr[k]; });
  var semuaRows = [];
  daftar.forEach(function (a) { semuaRows = semuaRows.concat(CC._memo.grupData[a.kode]); });
  return {
    total: CC.jumlahkan(daftar), tren: CC.tren(semuaRows, 30),
    rows: daftar.map(function (a) {
      return { kode: a.kode, nama: a.nama, singkatan: a.singkatan, data: a.data, kak: a.kak, usulan: a.usulan, romantik: a.romantik,
        ba: a.ba ? { status: a.ba.status, nomor: a.ba.nomor, url_pdf: a.ba.url_pdf } : null, baStatus: a.baStatus, terakhir: a.terakhir };
    })
  };
}};

/* Ekspor tabel lengkap untuk Excel (tidak di-cache: ukuran besar & jarang) */
CC.A['lap.ekspor'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true), jenis = CC.str(p.jenis) || 'data', nama = {};
  CC.opdSemua().forEach(function (o) { nama[o.kode] = o.nama; });
  if (jenis === 'rekap') {
    if (ctx.user.peran === 'OPD') throw CC.galat('FORBIDDEN', 'Rekap semua OPD hanya untuk petugas dan pimpinan.');
    var agr = CC.agregat();
    return { judul: 'Rekap per OPD', kolom: ['OPD', 'Total Data', 'Belum', 'Tetap', 'Baru', 'Diubah', 'Dihapus', 'Konfirmasi (%)', 'Tanpa Jadwal Rilis',
      'KAK Total', 'KAK Hijau', 'KAK Kuning', 'KAK Merah', 'Usulan Menunggu', 'Romantik', 'Berita Acara', 'Nomor BA', 'Pembaruan Terakhir'],
      baris: Object.keys(agr).map(function (k) { var a = agr[k], d = a.data; return [a.nama, d.total, d.BELUM, d.TETAP, d.BARU, d.DIUBAH, d.DIHAPUS, d.persen, d.tanpaRilis,
        a.kak.total, a.kak.HIJAU, a.kak.KUNING, a.kak.MERAH, a.usulan.MENUNGGU, a.romantik.ada || 'Belum dijawab', a.baStatus, a.ba ? a.ba.nomor : '', a.terakhir]; }) };
  }
  if (jenis === 'kak') {
    var rk = CC.env.db.all('KAK').filter(CC.cocokOpd(kode)).filter(function (r) { return r.dihapus !== 'YA'; });
    return { judul: 'Desk KAK', kolom: ['OPD', 'Kode Sub Kegiatan', 'Nama Sub Kegiatan', 'Lampu', 'Skor (%)', 'Indikasi Output Kebijakan', 'Status', 'Catatan', 'Diperbarui']
      .concat(CC.KAK_ITEMS.map(function (it) { return it.kode + ' ' + it.teks; })),
      baris: rk.map(function (r) { var c = CC.json(r.checklist, {}); return [nama[r.kode_opd], r.kode_sub, r.nama_sub, r.lampu, Number(r.skor) || 0, r.output_kebijakan, r.status, r.catatan, r.diperbarui]
        .concat(CC.KAK_ITEMS.map(function (it) { return c[it.kode] ? 'Ya' : 'Tidak'; })); }) };
  }
  var usul = {};
  CC.env.db.all('USULAN').forEach(function (x) { usul[x.id] = x; });
  var rd = CC.env.db.all('DATA_MASTER').filter(CC.cocokOpd(kode)).filter(function (r) { return r.dihapus !== 'YA'; });
  rd.sort(function (a, b) { return a.kode_opd === b.kode_opd ? CC.urutNo(a, b) : (a.kode_opd < b.kode_opd ? -1 : 1); });
  return { judul: 'Daftar Data ' + CC.APP.tahunData, kolom: ['OPD', 'No', 'Nama Data', 'Prioritas', 'Penghasil Data', 'Jadwal Pemutakhiran', 'Satuan', 'Klasifikasi',
    'Dasar Hukum', 'Status', 'Verifikasi', 'Nama Usulan', 'Alasan/Keterangan', 'Jadwal Rilis 2027', 'Diperbarui', 'Oleh'],
    baris: rd.map(function (r) { var x = usul[r.id_usulan]; return [nama[r.kode_opd], r.no, r.nama, r.prioritas, r.penghasil, r.jadwal, r.satuan, r.klasifikasi,
      r.dasar_hukum, CC.STATUS_DATA[r.status || 'BELUM'], r.verifikasi, x && x.jenis === 'UBAH' ? x.nama_usulan : '', r.keterangan, r.rilis, r.diperbarui, r.oleh]; }) };
}};

/* ---------- Berita Acara Desk */
CC.ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
CC.baTerbaru = function (kode) {
  var b = null;
  CC.env.db.all('BERITA_ACARA').forEach(function (x) { if (x.kode_opd === kode && (!b || x.dibuat > b.dibuat)) b = x; });
  return b;
};
CC.baPublik = function (b) {
  if (!b) return null;
  return {
    id: b.id, kode_opd: b.kode_opd, nomor: b.nomor, tanggal_desk: b.tanggal_desk, pic_nama: b.pic_nama, pic_jabatan: b.pic_jabatan,
    perwakilan_nama: b.perwakilan_nama, perwakilan_jabatan: b.perwakilan_jabatan, perwakilan_hp: b.perwakilan_hp,
    tindak_lanjut: CC.json(b.tindak_lanjut, []), catatan: b.catatan, ringkasan: CC.json(b.ringkasan, null), status: b.status,
    url_pdf: b.url_pdf, kirim_wa: b.kirim_wa, kode_cek: b.status === 'FINAL' ? b.kode_cek : '', difinalkan: b.difinalkan, diperbarui: b.diperbarui
  };
};
CC.isiBA = function (kode) {
  var agr = CC.agregat()[kode], usul = {};
  CC.env.db.all('USULAN').forEach(function (x) { if (x.kode_opd === kode) usul[x.id] = x; });
  var rincian = CC.env.db.all('DATA_MASTER').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA' && (r.status === 'BARU' || r.status === 'DIUBAH' || r.status === 'DIHAPUS'); })
    .sort(CC.urutNo).map(function (r) {
      var x = usul[r.id_usulan] || {};
      return { no: r.no, nama: r.nama, status: r.status, nama_usulan: x.jenis === 'UBAH' ? x.nama_usulan : '', alasan: r.keterangan || x.alasan || '',
        verifikasi: r.verifikasi || '', rilis: r.rilis || '' };
    });
  var kak = CC.env.db.all('KAK').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA'; })
    .map(function (r) { return { nama_sub: r.nama_sub, kode_sub: r.kode_sub, lampu: r.lampu, skor: Number(r.skor) || 0, output: r.output_kebijakan, status: r.status }; });
  var cariKak = CC.kakRomMap(kode), nRom = CC.romItems().length;
  var rom = CC.env.db.all('ROMANTIK').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA'; })
    .map(function (r) { return { judul: r.judul, cara: r.cara, tanggal_lapangan: CC.romJadwal(r, cariKak).lapangan, siap: CC.romSiap(r), total: nRom }; });
  return { data: agr.data, usulan: agr.usulan, kak: agr.kak, romantikAda: agr.romantik.ada || '', rincian: rincian, kakList: kak, romList: rom };
};
CC.cekBA = function (isi) {
  var pesan = [];
  if (isi.data.BELUM) pesan.push(isi.data.BELUM + ' data belum dikonfirmasi');
  if (isi.data.tanpaRilis) pesan.push(isi.data.tanpaRilis + ' data aktif belum memiliki jadwal rilis');
  if (isi.usulan.MENUNGGU) pesan.push(isi.usulan.MENUNGGU + ' usulan masih menunggu verifikasi');
  if (!isi.romantikAda) pesan.push('pertanyaan awal Romantik (ada Kegiatan Statistik Sektoral?) belum diisi');
  return { siap: !pesan.length, pesan: pesan, belum: isi.data.BELUM, tanpaRilis: isi.data.tanpaRilis, menunggu: isi.usulan.MENUNGGU };
};
CC.templateBA = function () {
  var t = {};
  Object.keys(CC.SETTING_DEFAULT).forEach(function (k) { if (k.indexOf('BA_') === 0) t[k] = CC.setting(k); });
  t.NAMA_INSTANSI = CC.setting('NAMA_INSTANSI'); t.KOTA = CC.setting('KOTA'); t.APP_URL = CC.setting('APP_URL');
  return t;
};

CC.A['ba.get'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), isi = CC.isiBA(kode), saya = CC.penggunaById(ctx.user.id) || {};
  return {
    opd: { kode: kode, nama: CC.namaOpd(kode) }, ba: CC.baPublik(CC.baTerbaru(kode)), isi: isi, cek: CC.cekBA(isi), template: CC.templateBA(),
    pengelola: CC.penggunaOpd(kode).map(function (u) { return { nama: u.nama, jabatan: u.jabatan, hp: CC.samarHp(u.no_hp), adaHp: CC.hpValid(u.no_hp) }; }),
    saya: { nama: ctx.user.nama, jabatan: saya.jabatan || CC.setting('BA_JABATAN_PIC') },
    hadir: CC.hadirOpd ? CC.hadirOpd(kode, ctx.user.peran === 'SUPER_ADMIN' || ctx.user.peran === 'PIC') : []
  };
}};

CC.A['ba.simpan'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  CC.wajib(p, [['tanggal_desk', 'Tanggal desk'], ['perwakilan_nama', 'Nama perwakilan OPD']]);
  if (!CC.validTanggal(p.tanggal_desk)) throw CC.galat('VALIDATION', 'Periksa isian.', { tanggal_desk: 'Format tanggal tidak valid.' });
  if (CC.str(p.perwakilan_hp) && !CC.hpValid(p.perwakilan_hp)) throw CC.galat('VALIDATION', 'Periksa isian.', { perwakilan_hp: 'Nomor WhatsApp tidak valid (contoh 081234567890).' });
  var tl = (p.tindak_lanjut || []).slice(0, 25).map(function (t) { return { aksi: CC.str(t.aksi, 300), pj: CC.str(t.pj, 120), tenggat: CC.str(t.tenggat, 10) }; })
    .filter(function (t) { return t.aksi; });
  var b = CC.baTerbaru(kode), ts = CC.ts(), saya = CC.penggunaById(ctx.user.id) || {};
  if (b && b.status === 'FINAL') throw CC.galat('CONFLICT', 'Berita acara sudah final. Buka kembali dulu bila perlu perbaikan.');
  var patch = {
    tanggal_desk: p.tanggal_desk, pic_id: ctx.user.id, pic_nama: ctx.user.nama, pic_jabatan: saya.jabatan || CC.setting('BA_JABATAN_PIC'),
    perwakilan_nama: CC.str(p.perwakilan_nama, 120), perwakilan_jabatan: CC.str(p.perwakilan_jabatan, 120), perwakilan_hp: CC.hp08(p.perwakilan_hp),
    tindak_lanjut: JSON.stringify(tl), catatan: CC.str(p.catatan, 2000), status: 'DRAF', diperbarui: ts, oleh: ctx.user.nama
  };
  var id;
  if (b) { CC.env.db.update('BERITA_ACARA', b.id, patch); id = b.id; }
  else {
    id = CC.id('BA'); patch.id = id; patch.kode_opd = kode; patch.nomor = ''; patch.ringkasan = ''; patch.url_pdf = ''; patch.file_id = '';
    patch.kirim_wa = ''; patch.kode_cek = ''; patch.dibuat = ts; patch.difinalkan = '';
    CC.env.db.insert('BERITA_ACARA', [patch]);
  }
  CC.log(ctx, 'ba.simpan', 'BERITA_ACARA', id, kode, 'Menyimpan draf berita acara');
  return { ba: CC.baPublik(CC.env.db.get('BERITA_ACARA', id)) };
}};

CC.A['ba.finalkan'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), b = CC.baTerbaru(kode);
  if (!b) throw CC.galat('VALIDATION', 'Simpan draf berita acara terlebih dahulu.');
  if (b.status === 'FINAL') throw CC.galat('CONFLICT', 'Berita acara sudah final.');
  if (!b.tanggal_desk || !b.perwakilan_nama) throw CC.galat('VALIDATION', 'Lengkapi tanggal desk dan nama perwakilan, lalu simpan draf.');
  var isi = CC.isiBA(kode), cek = CC.cekBA(isi);
  if (!cek.siap) throw CC.galat('VALIDATION', 'Belum bisa difinalkan: ' + cek.pesan.join('; ') + '.');
  var d = new Date(b.tanggal_desk + 'T00:00:00'), nomor = b.nomor;
  if (!nomor) {
    var urut = CC.env.seq('BA_' + d.getFullYear());
    nomor = 'BA/' + kode + '/' + CC.ROMAWI[d.getMonth()] + '/' + d.getFullYear() + '/' + ('00' + urut).slice(-3);
  }
  isi.rincian = isi.rincian.slice(0, 250); isi.kakList = isi.kakList.slice(0, 120);
  var ts = CC.ts(), kirim = p.kirim_wa !== false;
  CC.env.db.update('BERITA_ACARA', b.id, {
    nomor: nomor, ringkasan: JSON.stringify(isi), status: 'FINAL', difinalkan: ts, diperbarui: ts, oleh: ctx.user.nama, url_pdf: '', file_id: '',
    kode_cek: CC.env.hmac(b.id + '|' + nomor).slice(0, 12), kirim_wa: kirim ? 'ANTRI' : 'TIDAK'
  });
  CC.env.db.append('ANTRIAN_NOTIF', [{ id: CC.id('ANT'), kanal: 'PDF_BA', tujuan: '', nama: '', pesan: JSON.stringify({ kirim_wa: kirim }), event: 'BA_FINAL',
    ref_id: b.id, blast_id: '', status: 'Antri', percobaan: '0', respon: '', dibuat: ts, dikirim: '', berkas: '' }]);
  CC.env.antreBaru();
  CC.notif('OPD:' + kode, 'SUKSES', 'ba', 'Berita Acara Desk final', 'Nomor ' + nomor + '. PDF sedang dibuat' + (kirim ? ' dan akan dikirim ke WhatsApp.' : '.'), '#/ba?opd=' + kode);
  CC.log(ctx, 'ba.finalkan', 'BERITA_ACARA', b.id, kode, 'Finalisasi berita acara ' + nomor);
  return { ba: CC.baPublik(CC.env.db.get('BERITA_ACARA', b.id)) };
}};

CC.A['ba.bukaKembali'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), b = CC.baTerbaru(kode);
  if (!b || b.status !== 'FINAL') throw CC.galat('CONFLICT', 'Berita acara belum final.');
  CC.wajib(p, [['alasan', 'Alasan membuka kembali']]);
  CC.env.db.update('BERITA_ACARA', b.id, { status: 'DRAF', url_pdf: '', diperbarui: CC.ts(), oleh: ctx.user.nama });
  CC.log(ctx, 'ba.bukaKembali', 'BERITA_ACARA', b.id, kode, 'Membuka kembali BA ' + b.nomor + ': ' + CC.str(p.alasan, 200));
  return { ba: CC.baPublik(CC.env.db.get('BERITA_ACARA', b.id)) };
}};

/* Verifikasi publik lewat QR di PDF: hanya ringkasan angka, tanpa rincian */
CC.A['ba.cek'] = { publik: true, fn: function (ctx, p) {
  var b = CC.env.db.get('BERITA_ACARA', CC.str(p.id));
  if (!b || b.status !== 'FINAL' || !b.kode_cek || !CC.samaAman(b.kode_cek, CC.str(p.k))) return { valid: false };
  var r = CC.json(b.ringkasan, {});
  return { valid: true, nomor: b.nomor, opd: CC.namaOpd(b.kode_opd), tanggal_desk: b.tanggal_desk, difinalkan: b.difinalkan,
    data: r.data ? { total: r.data.total, TETAP: r.data.TETAP, BARU: r.data.BARU, DIUBAH: r.data.DIUBAH, DIHAPUS: r.data.DIHAPUS } : null,
    kak: r.kak ? { total: r.kak.total, HIJAU: r.kak.HIJAU, KUNING: r.kak.KUNING, MERAH: r.kak.MERAH } : null };
}};

/* ===== Logika_Cetak.gs ===== */
/* Logika_Cetak.gs — Pembuat HTML Berita Acara Desk & formulir KAK. Dipakai server (PDF di Drive) dan browser (pratinjau/cetak),
   sehingga PDF dan pratinjau selalu identik. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
CC.BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
CC.tglIndo = function (s) {
  if (!s) return '-';
  var d = new Date(String(s).slice(0, 10) + 'T00:00:00');
  return isNaN(d.getTime()) ? String(s) : d.getDate() + ' ' + CC.BULAN[d.getMonth()] + ' ' + d.getFullYear();
};
CC.hariIndo = function (s) { var d = new Date(String(s).slice(0, 10) + 'T00:00:00'); return isNaN(d.getTime()) ? '' : CC.HARI[d.getDay()]; };
CC.esc = function (s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
};

CC.CSS_CETAK = '@page{size:A4;margin:18mm 16mm 18mm 18mm}' +
  'body{font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;color:#111;line-height:1.45;margin:0}' +
  '.kop{text-align:center;border-bottom:3px double #111;padding-bottom:6px;margin-bottom:12px}' +
  '.kop .k1{font-size:12pt;font-weight:bold;letter-spacing:.5px}.kop .k2{font-size:13pt;font-weight:bold}.kop .k3{font-size:9pt}' +
  'h1{font-size:11.5pt;text-align:center;margin:8px 0 2px;text-transform:uppercase}.nomor{text-align:center;margin:0 0 12px;font-size:10pt}' +
  'h2{font-size:10.5pt;margin:14px 0 6px}p{margin:6px 0;text-align:justify}' +
  'table{width:100%;border-collapse:collapse;margin:4px 0 8px;page-break-inside:auto}tr{page-break-inside:avoid}' +
  'th,td{border:1px solid #444;padding:4px 6px;vertical-align:top;font-size:9.5pt;text-align:left}th{background:#eee}' +
  'table.id td{border:none;padding:2px 4px}table.id td:first-child{width:36%}' +
  '.angka{text-align:center}.kecil{font-size:8.5pt;color:#333}.catatan{font-style:italic;font-size:9pt;border-left:3px solid #999;padding-left:8px}' +
  '.ttd{width:100%;margin-top:22px}.ttd td{border:none;text-align:center;width:50%;padding-top:4px}.ttd .ruang{height:64px}' +
  '.kaki{margin-top:18px;border-top:1px solid #999;padding-top:6px;font-size:8.5pt;color:#333}.kaki td{border:none;padding:2px}' +
  '.lampu{display:inline-block;padding:0 6px;border-radius:8px;font-weight:bold;font-size:8.5pt}' +
  '.HIJAU{background:#DCFCE7;color:#166534}.KUNING{background:#FEF9C3;color:#854D0E}.MERAH{background:#FEE2E2;color:#991B1B}' +
  '.draf{position:fixed;top:40%;left:12%;font-size:72pt;color:rgba(200,0,0,.12);transform:rotate(-30deg);font-weight:bold}';

/* ba: baris BA publik; isi: ringkasan (snapshot saat final / langsung saat draf); t: template BA_*; opsi.qr: src gambar QR; opsi.urlCek */
CC.htmlBA = function (ba, isi, t, opd, opsi) {
  opsi = opsi || {};
  var e = CC.esc, d = isi.data || {}, k = isi.kak || {}, u = isi.usulan || {};
  var pembuka = CC.isiTemplate(t.BA_PEMBUKA, { hari: CC.hariIndo(ba.tanggal_desk), tanggal: CC.tglIndo(ba.tanggal_desk), tempat: t.BA_TEMPAT, opd: opd.nama });
  var h = [];
  h.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + e(ba.nomor || 'Draf Berita Acara') + '</title><style>' + CC.CSS_CETAK + '</style></head><body>');
  if (ba.status !== 'FINAL') h.push('<div class="draf">DRAF</div>');
  h.push('<div class="kop"><div class="k1">' + e(t.BA_KOP_1) + '</div><div class="k2">' + e(t.BA_KOP_2) + '</div><div class="k3">' + e(t.BA_KOP_3) + '</div></div>');
  h.push('<h1>' + e(t.BA_JUDUL) + '</h1><p class="nomor">Nomor: ' + e(ba.nomor || '(diberikan saat final)') + '</p>');
  h.push('<p>' + e(pembuka) + '</p>');
  h.push('<h2>A. Identitas</h2><table class="id">' +
    '<tr><td>Perangkat Daerah</td><td>: ' + e(opd.nama) + '</td></tr>' +
    '<tr><td>Hari, tanggal desk</td><td>: ' + e(CC.hariIndo(ba.tanggal_desk) + ', ' + CC.tglIndo(ba.tanggal_desk)) + '</td></tr>' +
    '<tr><td>PIC SIPANDU</td><td>: ' + e(ba.pic_nama) + (ba.pic_jabatan ? ' (' + e(ba.pic_jabatan) + ')' : '') + '</td></tr>' +
    '<tr><td>Pengelola data OPD</td><td>: ' + e((opsi.pengelola || []).join(', ') || '-') + '</td></tr>' +
    '<tr><td>Perwakilan yang hadir</td><td>: ' + e(ba.perwakilan_nama) + (ba.perwakilan_jabatan ? ' — ' + e(ba.perwakilan_jabatan) : '') +
    (ba.perwakilan_hp ? ' · HP ' + e(ba.perwakilan_hp) : '') + '</td></tr></table>');
  h.push('<h2>B. Ringkasan Pemutakhiran Daftar Data ' + CC.APP.tahunData + '</h2><table><tr><th>Total data</th><th>Tetap</th><th>Baru</th><th>Diubah</th><th>Dihapus</th>' +
    '<th>Belum dikonfirmasi</th><th>Aktif berjadwal rilis</th></tr><tr>' + [d.total, d.TETAP, d.BARU, d.DIUBAH, d.DIHAPUS, d.BELUM, (d.aktif || 0) - (d.tanpaRilis || 0)]
      .map(function (v) { return '<td class="angka">' + (v || 0) + '</td>'; }).join('') + '</tr></table>' +
    '<p class="kecil">Usulan perubahan: ' + (u.DISETUJUI || 0) + ' disetujui, ' + (u.DITOLAK || 0) + ' ditolak, ' + (u.MENUNGGU || 0) + ' menunggu verifikasi.</p>');
  h.push('<h2>C. Rincian Data Baru, Diubah, dan Dihapus</h2>');
  if (!(isi.rincian || []).length) h.push('<p>Tidak ada data baru, diubah, atau dihapus. Seluruh daftar data dinyatakan tetap.</p>');
  else h.push('<table><tr><th style="width:5%">No</th><th>Nama data</th><th style="width:10%">Status</th><th>Usulan / alasan</th><th style="width:13%">Rilis 2027</th></tr>' +
    isi.rincian.map(function (r) {
      return '<tr><td class="angka">' + e(r.no) + '</td><td>' + e(r.nama) + '</td><td>' + e(CC.STATUS_DATA[r.status] || r.status) +
        (r.verifikasi ? '<br><span class="kecil">' + e(r.verifikasi.toLowerCase()) + '</span>' : '') + '</td><td>' +
        (r.nama_usulan ? '<b>Usulan nama:</b> ' + e(r.nama_usulan) + '<br>' : '') + e(r.alasan) + '</td><td>' + e(r.rilis ? CC.tglIndo(r.rilis) : '-') + '</td></tr>';
    }).join('') + '</table>');
  h.push('<h2>D. Kesiapan Kerangka Acuan Kerja (KAK)</h2><p>Jumlah sub kegiatan diuji: ' + (k.total || 0) + ' — hijau ' + (k.HIJAU || 0) + ', kuning ' + (k.KUNING || 0) + ', merah ' + (k.MERAH || 0) + '.</p>');
  if ((isi.kakList || []).length) h.push('<table><tr><th>Sub kegiatan</th><th style="width:12%">Lampu</th><th style="width:9%">Skor</th><th style="width:22%">Indikasi output kebijakan</th></tr>' +
    isi.kakList.map(function (r) {
      return '<tr><td>' + e(r.nama_sub) + (r.kode_sub ? ' <span class="kecil">(' + e(r.kode_sub) + ')</span>' : '') + '</td><td><span class="lampu ' + e(r.lampu) + '">' + e(r.lampu) +
        '</span></td><td class="angka">' + (r.skor || 0) + '%</td><td>' + e(r.output) + '</td></tr>';
    }).join('') + '</table>');
  h.push('<h2>E. Pendampingan Romantik</h2>');
  if (isi.romantikAda === 'TIDAK') h.push('<p>OPD menyatakan tidak memiliki Kegiatan Statistik Sektoral pada tahun ' + CC.APP.tahunData + '.</p>');
  else if (!(isi.romList || []).length) h.push('<p>OPD menyatakan memiliki Kegiatan Statistik Sektoral; rincian kegiatan belum dicatat.</p>');
  else h.push('<table><tr><th>Kegiatan</th><th style="width:22%">Cara pengumpulan</th><th style="width:17%">Turun lapangan</th><th style="width:13%">Kesiapan</th></tr>' +
    isi.romList.map(function (r) { return '<tr><td>' + e(r.judul) + '</td><td>' + e(r.cara) + '</td><td>' + e(CC.tglIndo(r.tanggal_lapangan)) + '</td><td class="angka">' + r.siap + '/' + r.total + '</td></tr>'; }).join('') + '</table>');
  var tl = ba.tindak_lanjut || [];
  h.push('<h2>F. Catatan dan Tindak Lanjut</h2>' + (ba.catatan ? '<p>' + e(ba.catatan).replace(/\n/g, '<br>') + '</p>' : ''));
  if (tl.length) h.push('<table><tr><th style="width:5%">No</th><th>Tindak lanjut</th><th style="width:24%">Penanggung jawab</th><th style="width:15%">Tenggat</th></tr>' +
    tl.map(function (x, i) { return '<tr><td class="angka">' + (i + 1) + '</td><td>' + e(x.aksi) + '</td><td>' + e(x.pj) + '</td><td>' + e(x.tenggat ? CC.tglIndo(x.tenggat) : '-') + '</td></tr>'; }).join('') + '</table>');
  else if (!ba.catatan) h.push('<p>Tidak ada catatan tambahan.</p>');
  h.push('<p>' + e(t.BA_PENUTUP) + '</p><p class="catatan">' + e(t.BA_CATATAN_HUKUM) + '</p>');
  h.push('<table class="ttd"><tr><td>Perwakilan ' + e(opd.nama) + '</td><td>' + e(t.KOTA) + ', ' + e(CC.tglIndo(ba.tanggal_desk)) + '<br>' + e(t.BA_JABATAN_PIC) + '</td></tr>' +
    '<tr><td class="ruang"></td><td class="ruang"></td></tr><tr><td><b><u>' + e(ba.perwakilan_nama) + '</u></b><br>' + e(ba.perwakilan_jabatan) + '</td><td><b><u>' +
    e(ba.pic_nama) + '</u></b><br>' + e(ba.pic_jabatan) + '</td></tr>' +
    (t.BA_TTD_KEPALA === 'YA' ? '<tr><td colspan="2" style="padding-top:18px">Mengetahui,<br>Kepala ' + e(opd.nama) + '<div class="ruang"></div><b>(.....................................)</b></td></tr>' : '') + '</table>');
  h.push('<table class="kaki"><tr><td>' + (opsi.qr ? '<img src="' + e(opsi.qr) + '" width="78" height="78" alt="QR verifikasi">' : '') + '</td><td>Kode BA: <b>' + e(ba.nomor || '-') +
    '</b> · Status: <b>' + e(ba.status || 'DRAF') + '</b> · Diterbitkan: ' + e(ba.difinalkan ? CC.tglIndo(ba.difinalkan) : '-') +
    (opsi.urlCek ? '<br>Verifikasi keaslian: ' + e(opsi.urlCek) : '') + '<br>Dokumen dibuat oleh ' + e(CC.APP.nama + ' — ' + t.NAMA_INSTANSI) + '.</td></tr></table>');
  h.push('</body></html>');
  return h.join('');
};

CC.htmlKAK = function (r, opd, t) {
  var e = CC.esc, ceklis = r.checklist || {}, hasil = CC.lampuKAK(ceklis), h = [];
  h.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>KAK ' + e(r.nama_sub) + '</title><style>' + CC.CSS_CETAK + '</style></head><body>');
  h.push('<div class="kop"><div class="k1">' + e(t.BA_KOP_1) + '</div><div class="k2">' + e(t.BA_KOP_2) + '</div><div class="k3">' + e(t.BA_KOP_3) + '</div></div>');
  h.push('<h1>Lembar Uji Kesiapan Kerangka Acuan Kerja (KAK)</h1><p class="nomor">Desk Data Statistik Sektoral ' + CC.APP.tahunData + '</p>');
  h.push('<table class="id"><tr><td>Perangkat Daerah</td><td>: ' + e(opd) + '</td></tr><tr><td>Sub kegiatan</td><td>: ' + e(r.nama_sub) + (r.kode_sub ? ' (' + e(r.kode_sub) + ')' : '') +
    '</td></tr><tr><td>Lampu kesiapan</td><td>: <span class="lampu ' + hasil.lampu + '">' + hasil.lampu + '</span> ' + hasil.terpenuhi + ' dari ' + hasil.total + ' butir (' + hasil.skor + '%)</td></tr>' +
    '<tr><td>Indikasi output kebijakan</td><td>: ' + e(r.output_kebijakan) + '</td></tr><tr><td>Status</td><td>: ' + e(r.status) + '</td></tr></table>');
  Object.keys(CC.KAK_ASPEK).forEach(function (a) {
    h.push('<h2>' + a + '. ' + e(CC.KAK_ASPEK[a]) + '</h2><table><tr><th style="width:8%">Kode</th><th>Butir</th><th style="width:12%">Wajib</th><th style="width:12%">Terpenuhi</th></tr>' +
      CC.KAK_ITEMS.filter(function (it) { return it.aspek === a; }).map(function (it) {
        return '<tr><td>' + it.kode + '</td><td>' + e(it.teks) + '</td><td class="angka">' + (it.wajib ? 'Ya' : '-') + '</td><td class="angka">' + (ceklis[it.kode] ? '✔' : '✘') + '</td></tr>';
      }).join('') + '</table>');
  });
  if (r.catatan) h.push('<h2>Catatan</h2><p>' + e(r.catatan).replace(/\n/g, '<br>') + '</p>');
  h.push('<p class="catatan">' + e(t.BA_CATATAN_HUKUM) + '</p></body></html>');
  return h.join('');
};

/* Dokumen KAK lengkap: sampul (judul = nama kegiatan) + isi bab A–I + jadwal + pengesahan. opsi.lambang = src gambar lambang daerah. */
CC.htmlKAKDok = function (r, isi, opdNama, t, opsi) {
  opsi = opsi || {}; isi = isi || {};
  var e = CC.esc, m = CC.kakIsian(), h = [], up = function (s) { return e(String(s || '').toUpperCase()); };
  var teks = function (v) {                                          // baris "1." / "a." / "-" menjadi daftar rapi, lainnya paragraf
    var baris = String(v || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(String);
    if (!baris.length) return '<p class="kosong">…</p>';
    return baris.map(function (x) {
      var mm = x.match(/^((?:\d{1,2}|[a-z])[.)]|[-•])\s+(.*)$/);
      return mm ? '<div class="butir"><span>' + e(mm[1]) + '</span><div>' + e(mm[2]) + '</div></div>' : '<p>' + e(x) + '</p>';
    }).join('');
  };
  var rupiah = function (n) { return n ? 'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',00' : '…'; };
  var kegiatan = isi.kegiatan || r.nama_sub || '', judulKAK = isi.aksi || r.aksi || '';
  var subs = (isi.subs && isi.subs.length ? isi.subs : CC.subsDariTeks(isi.sub_kegiatan || r.nama_sub, isi.kode_sub || r.kode_sub));
  var css = CC.CSS_CETAK + '@page{size:A4;margin:22mm 20mm 20mm 25mm}body{font-size:11pt;line-height:1.55}' +
    '.sampul{height:247mm;display:flex;flex-direction:column;align-items:center;text-align:center;font-weight:bold;page-break-after:always}' +
    '.sampul .j1{font-size:16pt;margin-top:8mm}.sampul .j2{font-size:15pt;margin-top:6mm}.sampul img{width:52mm;margin:24mm 0 26mm}' +
    '.sampul .t{font-size:12.5pt;line-height:2}.sampul .isi{flex:1}.sampul .bawah{font-size:12.5pt;line-height:2}' +
    'h2.bab{font-size:11.5pt;margin:16px 0 6px;text-transform:uppercase}h3.sub{font-size:11pt;margin:10px 0 4px}' +
    '.butir{display:flex;gap:6px;margin:3px 0;text-align:justify}.butir span{flex:none;min-width:18px}.kosong{color:#999}' +
    'table.idk td{border:none;padding:2px 4px;vertical-align:top}table.idk .butir{text-align:left;margin:0 0 2px}table.idk td:first-child{width:34%}table.idk td:nth-child(2){width:2%}' +
    'table.jdw th,table.jdw td{font-size:10.5pt;text-align:left;padding:5px 8px}.on{background:#444;color:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.ttd2{width:100%;margin-top:26px;page-break-inside:avoid}.ttd2 td{border:none;width:50%;text-align:center;vertical-align:top;padding:2px}.ttd2 .ruang{height:70px}';
  h.push('<!DOCTYPE html><html><head><meta charset="utf-8"><title>KAK ' + e(judulKAK || kegiatan) + '</title><style>' + css + '</style></head><body>');
  h.push('<div class="sampul"><div class="j1">KERANGKA ACUAN KERJA</div><div class="j2">(KAK)</div>' + (opsi.lambang ? '<img src="' + e(opsi.lambang) + '" alt="Lambang Kabupaten Kediri">' : '<div style="height:90mm"></div>') +
    '<div class="isi t">' + (judulKAK ? up(judulKAK) : 'KEGIATAN ' + up(kegiatan)) + '<br>' + up(t.NAMA_PEMDA ? String(t.NAMA_PEMDA).replace(/^Pemerintah\s+/i, '') : 'Kabupaten Kediri') + '<br>TAHUN ANGGARAN ' + e(isi.tahun_anggaran || CC.APP.tahunData) + '</div>' +
    '<div class="bawah">' + (isi.unit_kerja ? up(isi.unit_kerja) + '<br>' : '') + up(opdNama) + '<br>' + up(t.NAMA_PEMDA ? String(t.NAMA_PEMDA).replace(/^Pemerintah\s+/i, '') : 'Kabupaten Kediri') + '<br>' + e(isi.tahun_susun || String(isi.tanggal || '').slice(0, 4) || '') + '</div></div>');
  h.push('<h1 style="font-size:13pt;margin-bottom:2px">KERANGKA ACUAN KERJA (KAK)</h1><p class="nomor" style="font-weight:bold">KEGIATAN STATISTIK SEKTORAL ' + up(opdNama) + '<br>TAHUN ANGGARAN ' + e(isi.tahun_anggaran || CC.APP.tahunData) + '</p>');
  var baris = function (x) { return '<tr><td>' + e(x[0]) + '</td><td>:</td><td>' + (x[2] ? x[1] : e(x[1] || '…')) + '</td></tr>'; };
  var subHtml = subs.length ? (subs.length === 1 ? e(subs[0].nama || '…') + (subs[0].kode ? ' (' + e(subs[0].kode) + ')' : '') :
    subs.map(function (x, i) { return '<div class="butir"><span>' + (i + 1) + '.</span><div>' + e(x.nama || '…') + (x.kode ? ' (' + e(x.kode) + ')' : '') + '</div></div>'; }).join('')) : '…';
  h.push('<h2 class="bab">Identitas Kegiatan</h2><table class="idk">' + [['Judul Kegiatan Statistik Sektoral', judulKAK], ['Perangkat Daerah', opdNama], ['Bidang/Unit Kerja', isi.unit_kerja]].map(baris).join('') +
    '<tr><td colspan="3" style="padding-top:6px"><i>Nomenklatur anggaran (SIPD):</i></td></tr>' + [['Nama Program', isi.program], ['Nama Kegiatan', isi.kegiatan], [subs.length > 1 ? 'Nama Subkegiatan (' + subs.length + ')' : 'Nama Subkegiatan', subHtml, true]].map(baris).join('') + '</table>');
  h.push('<h3 class="sub">Indikator dan Target Kinerja</h3>' + teks(isi.indikator_kinerja));
  CC.KAK_FORMAT.forEach(function (tab) {
    tab.bagian.forEach(function (b) {
      if (tab.id === 'identitas' || b.bab.indexOf('PENGESAHAN') === 0) return;
      h.push('<h2 class="bab">' + e(b.bab) + '</h2>');
      var tunggal = b.isian.length === 1, no = 0;
      b.isian.forEach(function (f) {
        var k = f[0], lewat = k === 'pagu' || k === 'anggaran' || k === 'metode';
        if (!lewat) no++;
        var judul = tunggal ? '' : '<h3 class="sub">' + no + '. ' + e(f[1]) + '</h3>';
        if (k === 'sumber_dana') return h.push('<h3 class="sub">' + no + '. Anggaran</h3><table class="idk"><tr><td>Sumber dana</td><td>:</td><td>' + e(isi.sumber_dana || '…') + '</td></tr><tr><td>Pagu anggaran</td><td>:</td><td>' + rupiah(isi.pagu) + '</td></tr></table>');
        if (k === 'pagu') return;
        if (k === 'anggaran') return isi.anggaran ? h.push(teks(isi.anggaran)) : null;
        if (k === 'metode_jenis') return h.push('<h3 class="sub">' + no + '. Metode Pelaksanaan</h3><p>Metode yang digunakan: <b>' + e(isi.metode_jenis || '…') + '</b>.</p>');
        if (k === 'metode') return h.push(teks(isi.metode));
        if (f[2] === 'jadwal') {                                      // tabel baku: Kegiatan | Tanggal Mulai | Tanggal Selesai
          var jd = CC.jadwalBaku(Array.isArray(isi[k]) ? isi[k] : []), tg = function (x) { var t = x ? CC.tglIndo(x) : '…'; return /^\d\s/.test(t) ? '0' + t : t; };
          return h.push(judul + '<table class="jdw"><tr><th style="text-align:left">Kegiatan</th><th style="width:26%">Tanggal Mulai</th><th style="width:26%">Tanggal Selesai</th></tr>' +
            jd.map(function (row, j) { return '<tr><td>' + 'ABCDE'.charAt(j) + '.&nbsp; ' + e(row[0]) + '</td><td>' + e(tg(row[2])) + '</td><td>' + e(tg(row[3])) + '</td></tr>'; }).join('') + '</table>');
        }
        h.push(judul + teks(isi[k]));
      });
    });
  });
  var tgl = isi.tanggal ? CC.tglIndo(isi.tanggal) : '…………… ' + (isi.tahun_susun || '');
  h.push('<table class="ttd2"><tr><td>Disusun oleh:<br>PPTK / Penanggung Jawab Kegiatan<div class="ruang"></div><b><u>' + e(isi.pptk_nama || '……………………………') + '</u></b>' + (isi.pptk_pangkat ? '<br>' + e(isi.pptk_pangkat) : '') + '<br>NIP. ' + e(isi.pptk_nip || '……………………') + '</td>' +
    '<td>' + e(isi.tempat || 'Kediri') + ', ' + e(tgl) + '<br>Mengesahkan,<br>' + e(isi.kepala_jabatan || ('Kepala ' + opdNama)) + '<div class="ruang"></div><b><u>' + e(isi.kepala_nama || '……………………………') + '</u></b>' + (isi.kepala_pangkat ? '<br>' + e(isi.kepala_pangkat) : '') + '<br>NIP. ' + e(isi.kepala_nip || '……………………') + '</td></tr></table>');
  if (r.status !== 'SUBMIT' && opsi.tandaDraf) h.push('<div class="draf">DRAF</div>');
  h.push('</body></html>');
  return h.join('');
};

/* ===== Logika_Admin.gs ===== */
/* Logika_Admin.gs — Notifikasi di aplikasi, preferensi pengingat, kelola akun & peran, nomor HP (CRM kontak), pengaturan, blast WA, log. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

/* ---------- Notifikasi di aplikasi */
CC.notifUntuk = function (u) {
  var target = { SEMUA: 1 };
  target[u.id] = 1; target['PERAN:' + u.peran] = 1;
  if (u.peran === 'SUPER_ADMIN') target['PERAN:PIC'] = 1;
  if (u.kode_opd) target['OPD:' + u.kode_opd] = 1;
  var bacaTs = u.notif_baca_ts || '', dibaca = CC.str(u.notif_dibaca).split(','), belum = 0, kembar = {};
  /* notifikasi yang sama (judul, isi, tautan, menit yang sama) ditampilkan sekali; dibaca bila salah satunya dibaca */
  var items = CC.env.db.tail('NOTIF_INAPP', 500).filter(function (n) { return target[n.untuk]; }).reverse().filter(function (n) {
    var k = n.judul + '|' + n.isi + '|' + String(n.dibuat).slice(0, 16);
    if (kembar[k]) { kembar[k].ids.push(n.id); return false; }
    kembar[k] = n; n.ids = [n.id]; return true;
  }).slice(0, 120).map(function (n) {
    var baru = n.dibuat > bacaTs && !n.ids.some(function (id) { return dibaca.indexOf(id) >= 0; });
    if (baru) belum++;
    return { id: n.id, ids: n.ids, jenis: n.jenis, modul: n.modul, judul: n.judul, isi: n.isi, tautan: n.tautan, dibuat: n.dibuat, baru: baru };
  });
  return { items: items, belum: belum };
};
CC.saya = function (ctx) { return CC.penggunaById(ctx.user.id) || CC.penggunaDarurat(); };

CC.A['notif.list'] = { peran: R_SEMUA, fn: function (ctx) {
  var u = CC.saya(ctx), n = CC.notifUntuk(u), ringkas = { INFO: 0, SUKSES: 0, PERINGATAN: 0 };
  n.items.forEach(function (x) { if (ringkas[x.jenis] !== undefined) ringkas[x.jenis]++; });
  return { items: n.items, belum: n.belum, ringkas: ringkas, pref: { wa: u.optout_wa !== 'YA', pengingat: u.pref_pengingat !== 'TIDAK' }, adaHp: CC.hpValid(u.no_hp) };
}};
CC.A['notif.ringkas'] = { peran: R_SEMUA, fn: function (ctx) {
  var u = CC.saya(ctx);
  var usulan = CC.env.db.all('USULAN').filter(function (x) { return x.status === 'MENUNGGU' && (u.peran !== 'OPD' || x.kode_opd === u.kode_opd); }).length;
  return { notif: CC.notifUntuk(u).belum, usulan: usulan, hadir: CC.hadirMenunggu(u) };
}};
CC.A['notif.baca'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(ctx.user.id);
  if (!u) return { ok: true };
  if (p.semua) CC.env.db.update('PENGGUNA', u.id, { notif_baca_ts: CC.ts(), notif_dibaca: '' });
  else {
    var ada = CC.str(u.notif_dibaca).split(',').filter(String);
    (p.ids || []).forEach(function (id) { if (ada.indexOf(id) < 0) ada.push(CC.str(id, 40)); });
    CC.env.db.update('PENGGUNA', u.id, { notif_dibaca: ada.slice(-300).join(',') });
  }
  return { ok: true };
}};
CC.A['notif.pref'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(ctx.user.id);
  if (!u) throw CC.galat('VALIDATION', 'Akun darurat tidak memiliki preferensi.');
  var patch = {};
  if (p.wa !== undefined) patch.optout_wa = p.wa ? '' : 'YA';
  if (p.pengingat !== undefined) patch.pref_pengingat = p.pengingat ? '' : 'TIDAK';
  CC.env.db.update('PENGGUNA', u.id, patch);
  CC.log(ctx, 'notif.pref', 'PENGGUNA', u.id, u.kode_opd, 'Preferensi notifikasi: WA ' + (patch.optout_wa === 'YA' ? 'mati' : 'aktif'));
  return { pref: { wa: (patch.optout_wa !== undefined ? patch.optout_wa : u.optout_wa) !== 'YA', pengingat: (patch.pref_pengingat !== undefined ? patch.pref_pengingat : u.pref_pengingat) !== 'TIDAK' } };
}};

/* ---------- Kelola akun & peran (Super Admin) */
CC.akunPublik = function (u) {
  return {
    id: u.id, username: u.username, nama: u.nama, jabatan: u.jabatan, email: u.email, no_hp: CC.hp08(u.no_hp), peran: u.peran,
    peranLabel: CC.PERAN[u.peran] ? CC.PERAN[u.peran].label : u.peran, kode_opd: u.kode_opd, nama_opd: u.kode_opd ? CC.namaOpd(u.kode_opd) : '',
    opd_diampu: CC.diampu(u), aktif: CC.aktif(u), jenis: u.jenis || '', berlaku_sampai: Number(u.berlaku_sampai) || 0, status_wa: u.status_wa || '', cek_wa: u.cek_wa || '', optout_wa: u.optout_wa === 'YA',
    sumber: u.sumber, punyaSandi: !!u.pass_hash, inisial: CC.inisial(u.nama), hpValid: CC.hpValid(u.no_hp)
  };
};
/* PIC pengampu: satu PIC per OPD. peta = { KODE_OPD: id PIC | '' }. PIC tanpa OPD = mendampingi semua OPD. */
CC.A['admin.picAtur'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var peta = p.peta || {}, pic = CC.env.db.all('PENGGUNA').filter(function (u) { return u.peran === 'PIC'; }), daftar = {}, ts = CC.ts();
  pic.forEach(function (u) { daftar[u.id] = []; });
  Object.keys(peta).forEach(function (kode) {
    var id = CC.str(peta[kode]); kode = CC.str(kode).toUpperCase();
    if (!id) return;
    if (!daftar[id]) throw CC.galat('VALIDATION', 'PIC tidak dikenal untuk ' + kode + '.');
    if (!CC.opdByKode(kode)) throw CC.galat('VALIDATION', 'OPD ' + kode + ' tidak dikenal.');
    daftar[id].push(kode);
  });
  var n = 0;
  pic.forEach(function (u) { var v = daftar[u.id].sort().join(','); if (v !== CC.str(u.opd_diampu)) { CC.env.db.update('PENGGUNA', u.id, { opd_diampu: v, diperbarui: ts }); n++; } });
  CC.log(ctx, 'admin.picAtur', 'PENGGUNA', '', '', 'PIC pengampu: ' + pic.map(function (u) { return u.nama + ' ' + daftar[u.id].length + ' OPD'; }).join(', '));
  return { diubah: n, pic: pic.map(function (u) { return { id: u.id, nama: u.nama, opd: daftar[u.id] }; }) };
}};
CC.A['admin.picData'] = { peran: R_ADMIN, fn: function () {
  var pic = CC.env.db.all('PENGGUNA').filter(function (u) { return u.peran === 'PIC'; }).map(CC.akunPublik)
    .sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
  return { pic: pic, tim: CC.PIC_TIM, opd: CC.opdSemua().map(function (o) { return { kode: o.kode, nama: o.nama, singkatan: o.singkatan }; }) };
}};
CC.A['admin.users'] = { peran: R_ADMIN, fn: function () {
  var rows = CC.env.db.all('PENGGUNA').map(CC.akunPublik);
  rows.sort(function (a, b) { return (a.peran === b.peran ? 0 : a.peran < b.peran ? -1 : 1) || String(a.nama).localeCompare(String(b.nama)); });
  return {
    rows: rows, terkunci: CC.daftarTerkunci(),
    ringkas: { total: rows.length, aktif: rows.filter(function (r) { return r.aktif; }).length, opd: CC.opdSemua().length,
      hpValid: rows.filter(function (r) { return r.hpValid; }).length, waTerdaftar: rows.filter(function (r) { return r.status_wa === 'Terdaftar'; }).length }
  };
}};
/* Buka kunci login/OTP sebuah username (setelah terlalu banyak percobaan gagal) */
CC.A['admin.bukaKunci'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var uname = CC.norm(p.username); if (!uname) throw CC.galat('VALIDATION', 'Username kosong.');
  CC.resetGagal('login_' + uname); CC.resetGagal('otp_' + uname);
  CC.log(ctx, 'admin.bukaKunci', 'PENGGUNA', uname, '', 'Membuka kunci login ' + uname);
  return { username: uname, terkunci: CC.daftarTerkunci() };
}};
CC.A['admin.userSimpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  CC.wajib(p, [['username', 'Username'], ['nama', 'Nama'], ['peran', 'Peran']]);
  var uname = CC.norm(p.username);
  if (!/^[a-z0-9._-]{3,40}$/.test(uname)) throw CC.galat('VALIDATION', 'Periksa isian.', { username: '3–40 karakter: huruf kecil, angka, titik, garis bawah, atau strip.' });
  if (!CC.PERAN[p.peran]) throw CC.galat('VALIDATION', 'Peran tidak dikenal.');
  var kodeOpd = CC.str(p.kode_opd).toUpperCase();
  if (p.peran === 'OPD' && !CC.opdByKode(kodeOpd)) throw CC.galat('VALIDATION', 'Periksa isian.', { kode_opd: 'Pilih OPD untuk Pengelola Data OPD.' });
  if (CC.str(p.no_hp) && !CC.hpValid(p.no_hp)) throw CC.galat('VALIDATION', 'Periksa isian.', { no_hp: 'Nomor WhatsApp tidak valid (contoh 081234567890).' });
  var lain = CC.penggunaByUsername(uname);
  if (lain && lain.id !== p.id) throw CC.galat('VALIDATION', 'Periksa isian.', { username: 'Username sudah dipakai ' + lain.nama + '.' });
  var diampu = (Array.isArray(p.opd_diampu) ? p.opd_diampu : CC.str(p.opd_diampu).split(',')).map(function (s) { return CC.str(s).toUpperCase(); })
    .filter(function (k) { return k && CC.opdByKode(k); });
  var ts = CC.ts(), lama = p.id ? CC.penggunaById(p.id) : null;
  var patch = {
    username: uname, nama: CC.str(p.nama, 120), jabatan: CC.str(p.jabatan, 120), email: CC.str(p.email, 120), no_hp: CC.hp08(p.no_hp),
    peran: p.peran, kode_opd: p.peran === 'OPD' ? kodeOpd : (CC.opdByKode(kodeOpd) ? kodeOpd : ''), opd_diampu: p.peran === 'PIC' ? diampu.join(',') : '',
    aktif: p.aktif === false || p.aktif === 'TIDAK' ? 'TIDAK' : 'YA', diperbarui: ts
  };
  if (p.password) {
    if (String(p.password).length < 8) throw CC.galat('VALIDATION', 'Periksa isian.', { password: 'Minimal 8 karakter.' });
    patch.pass_salt = CC.env.uuid(); patch.pass_hash = CC.env.hashPass(String(p.password), patch.pass_salt);
  }
  var id;
  if (lama) {
    if (lama.no_hp !== patch.no_hp) { patch.status_wa = ''; patch.cek_wa = ''; }
    var cabut = lama.peran !== patch.peran || lama.kode_opd !== patch.kode_opd || patch.aktif !== 'YA' || !!patch.pass_hash;   // dihitung sebelum baris diubah
    CC.env.db.update('PENGGUNA', lama.id, patch); id = lama.id;
    if (cabut) CC.env.setRev(id);
  } else {
    id = CC.id('USR');
    patch.id = id; patch.dibuat = ts; patch.sumber = 'MANUAL'; patch.status_wa = ''; patch.cek_wa = ''; patch.optout_wa = ''; patch.pref_pengingat = '';
    patch.notif_baca_ts = ''; patch.notif_dibaca = '';
    if (!patch.pass_hash) { patch.pass_hash = ''; patch.pass_salt = ''; }
    CC.env.db.insert('PENGGUNA', [patch]);
  }
  CC.log(ctx, 'admin.userSimpan', 'PENGGUNA', id, patch.kode_opd, (lama ? 'Memperbarui' : 'Menambah') + ' akun ' + uname + ' (' + p.peran + ')');
  return { row: CC.akunPublik(CC.penggunaById(id)) };
}};
/* ---------- 26 kecamatan: unit pengelola data + akun (idempoten; sandi akun yang sudah ada tidak ditimpa kecuali reset) */
CC.siapkanKecamatan = function (opsi) {
  opsi = opsi || {};
  var ts = CC.ts(), adaOpd = {}, hasil = { unitBaru: 0, akunBaru: 0, akunAda: 0, direset: 0, daftar: [] };
  CC.env.db.all('OPD').forEach(function (o) { adaOpd[o.kode] = o; });
  var unit = CC.OPD_MASTER.filter(function (o) { return CC.isKec(o[0]) && !adaOpd[o[0]]; }).map(function (o) {
    return { kode: o[0], nama: o[1], singkatan: o[2], sheet_sumber: o[3], urutan: String(CC.OPD_MASTER.indexOf(o) + 1), aktif: 'YA', romantik_ada: '', romantik_oleh: '', romantik_ts: '', diperbarui: ts };
  });
  if (unit.length) { CC.env.db.insert('OPD', unit); hasil.unitBaru = unit.length; CC._memo.opd = null; }
  var baru = [];
  CC.KECAMATAN.forEach(function (k) {
    var slug = CC.slugKec(k[0]), uname = slug + CC.AKUN_KEC.akhiran, sandi = slug + '@' + CC.AKUN_KEC.tahunSandi, kode = CC.kodeKec(k[0]);
    var u = CC.penggunaByUsername(uname), status;
    if (!u) {
      var salt = CC.env.uuid();
      var row = { id: CC.id('USR'), username: uname, nama: 'Kecamatan ' + k[0], jabatan: 'Pengelola Data Kecamatan', email: '', no_hp: '', peran: 'OPD', kode_opd: kode, opd_diampu: '',
        pass_hash: CC.env.hashPass(sandi, salt), pass_salt: salt, aktif: 'YA', status_wa: '', cek_wa: '', optout_wa: '', pref_pengingat: '', notif_baca_ts: '', notif_dibaca: '',
        sumber: 'KECAMATAN', dibuat: ts, diperbarui: ts, jenis: '', berlaku_sampai: '', id_hadir: '' };
      baru.push(row); hasil.akunBaru++; status = 'BARU';
    } else if (opsi.reset) {
      var s2 = CC.env.uuid();
      CC.env.db.update('PENGGUNA', u.id, { pass_salt: s2, pass_hash: CC.env.hashPass(sandi, s2), aktif: 'YA', diperbarui: ts });
      CC.env.setRev(u.id); hasil.direset++; status = 'RESET';
    } else { hasil.akunAda++; status = 'ADA'; }
    hasil.daftar.push({ kecamatan: 'Kecamatan ' + k[0], kode: kode, username: uname, sandi: sandi, status: status });
  });
  if (baru.length) CC.env.db.insert('PENGGUNA', baru);
  return hasil;
};
CC.A['admin.akunKecamatan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var r = CC.siapkanKecamatan({ reset: !!p.reset });
  CC.log(ctx, 'admin.akunKecamatan', 'PENGGUNA', '', '', 'Akun kecamatan: ' + r.akunBaru + ' baru, ' + r.akunAda + ' sudah ada' + (r.direset ? ', ' + r.direset + ' sandi direset' : '') + ', ' + r.unitBaru + ' unit baru');
  return r;
}};
CC.A['admin.userAktif'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(p.id);
  if (!u) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  if (u.id === ctx.user.id && !p.aktif) throw CC.galat('VALIDATION', 'Anda tidak dapat menonaktifkan akun sendiri.');
  CC.env.db.update('PENGGUNA', u.id, { aktif: p.aktif ? 'YA' : 'TIDAK', diperbarui: CC.ts() });
  if (!p.aktif) CC.env.setRev(u.id);
  CC.log(ctx, 'admin.userAktif', 'PENGGUNA', u.id, u.kode_opd, (p.aktif ? 'Mengaktifkan' : 'Menonaktifkan') + ' akun ' + u.username);
  return { id: u.id, aktif: !!p.aktif };
}};
CC.A['admin.resetSandi'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(p.id);
  if (!u) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  var sandi = CC.env.sandiAcak(10), salt = CC.env.uuid();
  CC.env.db.update('PENGGUNA', u.id, { pass_salt: salt, pass_hash: CC.env.hashPass(sandi, salt), diperbarui: CC.ts() });
  CC.env.setRev(u.id);
  var terkirim = p.kirim_wa ? CC.antreWA('RESET_SANDI', u, { sandi: sandi }, u.id) : false;
  CC.log(ctx, 'admin.resetSandi', 'PENGGUNA', u.id, u.kode_opd, 'Reset sandi ' + u.username + (terkirim ? ' (dikirim via WA)' : ''));
  return { sandi: sandi, terkirim: terkirim };
}};
CC.A['admin.hpSimpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var u = CC.penggunaById(p.id);
  if (!u) throw CC.galat('NOT_FOUND', 'Akun tidak ditemukan.');
  if (CC.str(p.no_hp) && !CC.hpValid(p.no_hp)) throw CC.galat('VALIDATION', 'Periksa isian.', { no_hp: 'Nomor WhatsApp tidak valid (contoh 081234567890).' });
  CC.env.db.update('PENGGUNA', u.id, { no_hp: CC.hp08(p.no_hp), status_wa: '', cek_wa: '', optout_wa: p.optout ? 'YA' : '', diperbarui: CC.ts() });
  CC.log(ctx, 'admin.hpSimpan', 'PENGGUNA', u.id, u.kode_opd, 'Nomor HP ' + u.username + ' menjadi ' + CC.samarHp(p.no_hp));
  return { row: CC.akunPublik(CC.penggunaById(u.id)) };
}};

/* ---------- Pengaturan (kelas C) — token WhatsApp Gateway tidak lewat sini */
CC.A['admin.pengaturan'] = { peran: R_ADMIN, fn: function () {
  var s = {};
  Object.keys(CC.SETTING_DEFAULT).forEach(function (k) { s[k] = CC.setting(k); });
  return {
    setting: s, matriks: CC.matriksNotif(),
    events: Object.keys(CC.NOTIF_EVENTS).map(function (k) { return { kode: k, label: CC.NOTIF_EVENTS[k].label, wajib: !!CC.NOTIF_EVENTS[k].wajib }; }),
    fonnte: CC.env.fonnteInfo ? CC.env.fonnteInfo() : { ada: false, samar: '' }
  };
}};
CC.A['admin.pengaturanSimpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var nilai = p.nilai || {}, n = 0;
  Object.keys(nilai).forEach(function (k) {
    if (!CC.SETTING_DEFAULT.hasOwnProperty(k) || k === 'NOTIF_MATRIKS') return;
    var v = CC.str(nilai[k], 3000);
    if (k === 'BATAS_DESK' && v && !CC.validTanggal(v)) throw CC.galat('VALIDATION', 'Periksa isian.', { BATAS_DESK: 'Format tanggal tidak valid.' });
    if (k === 'NOTIF_WA_AKTIF' || k === 'BA_TTD_KEPALA' || k === 'WA_AJAKAN_AKTIF' || k === 'SB_AKTIF' || k === 'POPUP_AKTIF') v = v === 'YA' || v === 'true' ? 'YA' : 'TIDAK';
    if (k === 'POPUP_SAMPAI' && v && !CC.validTanggal(v)) throw CC.galat('VALIDATION', 'Periksa isian.', { POPUP_SAMPAI: 'Format tanggal tidak valid.' });
    if (k === 'POPUP_PERAN' && ['SEMUA', 'OPD', 'PETUGAS'].indexOf(v) < 0) v = 'SEMUA';
    if (k === 'SB_WARNA' && ['lime', 'lavender', 'peach', 'mint', 'sky'].indexOf(v) < 0) v = 'lime';
    if ((k === 'SB_TAUTAN' || k === 'POPUP_TAUTAN') && v && !/^(#\/|https?:\/\/)/i.test(v)) throw CC.galat('VALIDATION', 'Periksa isian.', (function () { var f = {}; f[k] = 'Tautan harus diawali #/ (halaman SIPANDU) atau https://'; return f; })());
    if (k === 'SB_BATAS' && v && !CC.validTanggal(v)) throw CC.galat('VALIDATION', 'Periksa isian.', { SB_BATAS: 'Format tanggal tidak valid.' });
    if (k === 'SB_TAHUN' && v && !/^\d{4}$/.test(v)) throw CC.galat('VALIDATION', 'Periksa isian.', { SB_TAHUN: 'Isi 4 digit tahun, mis. 2027.' });
    if (k === 'LOGIN_MAKS_GAGAL' && !(Number(v) >= 3 && Number(v) <= 20)) throw CC.galat('VALIDATION', 'Periksa isian.', { LOGIN_MAKS_GAGAL: 'Isi 3 sampai 20 kali.' });
    if (k === 'LOGIN_KUNCI_MENIT' && !(Number(v) >= 1 && Number(v) <= 360)) throw CC.galat('VALIDATION', 'Periksa isian.', { LOGIN_KUNCI_MENIT: 'Isi 1 sampai 360 menit.' });
    if (k === 'LOGIN_MAKS_GAGAL' || k === 'LOGIN_KUNCI_MENIT') v = String(Math.round(Number(v)));
    if (k === 'CADANGAN_OTOMATIS' && ['MINGGUAN', 'HARIAN', 'TIDAK'].indexOf(v) < 0) v = 'MINGGUAN';
    if (k === 'MONEV_AWAL' || k === 'POPUP_VERSI') return;
    if (k === 'WA_AJAKAN_TEKS' && !v.trim()) v = CC.SETTING_DEFAULT[k];
    if ((k === 'BLAST_BATCH' || k === 'BLAST_JEDA') && !(Number(v) > 0)) throw CC.galat('VALIDATION', 'Periksa isian.', (function () { var f = {}; f[k] = 'Isi angka lebih dari 0.'; return f; })());
    if (k === 'APP_URL') v = v.replace(/\/+$/, '');
    if (k === 'WA_PENGIRIM' && v) { if (!CC.hpValid(v)) throw CC.galat('VALIDATION', 'Periksa isian.', { WA_PENGIRIM: 'Nomor WhatsApp tidak valid.' }); v = CC.hp08(v); }
    if ((k === 'WA_NAMA_KONTAK' || k === 'WA_KATA_BALAS') && !v) v = CC.SETTING_DEFAULT[k];
    CC.setSetting(k, v); n++;
  });
  if (p.popupBaru) { CC.setSetting('POPUP_VERSI', String((Number(CC.setting('POPUP_VERSI')) || 1) + 1)); n++; }   // tampilkan lagi ke semua pengguna
  if (p.matriks) {
    var m = {};
    Object.keys(CC.NOTIF_EVENTS).forEach(function (k) { if (p.matriks[k] !== undefined) m[k] = !!p.matriks[k]; });
    CC.setSetting('NOTIF_MATRIKS', JSON.stringify(m)); n++;
  }
  CC.log(ctx, 'admin.pengaturanSimpan', 'PENGATURAN', '', '', n + ' pengaturan diperbarui');
  return { disimpan: n };
}};
/* Cadangan database (salinan utuh spreadsheet di Google Drive) */
CC.A['admin.cadangan'] = { peran: R_ADMIN, fn: function () {
  if (!CC.env.daftarCadangan) return { folder: '', rows: [], terakhir: 0, mode: CC.setting('CADANGAN_OTOMATIS') };
  var d = CC.env.daftarCadangan(); d.mode = CC.setting('CADANGAN_OTOMATIS'); return d;
}};
CC.A['admin.cadangkan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx) {
  if (!CC.env.cadangkan) throw CC.galat('VALIDATION', 'Cadangan hanya tersedia di server Google Apps Script.');
  var r = CC.env.cadangkan();
  CC.log(ctx, 'admin.cadangkan', 'PENGATURAN', '', '', 'Membuat cadangan database: ' + r.nama);
  return r;
}};
CC.A['admin.log'] = { peran: R_ADMIN, fn: function () {
  return { rows: CC.env.db.tail('LOG_PERUBAHAN', 300).reverse() };
}};

/* ---------- Blast WhatsApp ber-batch (diproses pemicu, hormati opt-out) */
CC.SASARAN_BLAST = {
  SEMUA: 'Semua akun aktif', 'PERAN:OPD': 'Semua Pengelola Data OPD', 'PERAN:PIC': 'Semua PIC / Petugas',
  BA_BELUM: 'Pengelola OPD yang BA-nya belum final', DATA_BELUM: 'Pengelola OPD yang masih punya data belum dikonfirmasi'
};
CC.penerimaBlast = function (sasaran) {
  var agr = (sasaran === 'BA_BELUM' || sasaran === 'DATA_BELUM') ? CC.agregat() : null;
  var seen = {};
  return CC.env.db.all('PENGGUNA').filter(function (u) {
    if (!CC.aktif(u) || !CC.hpValid(u.no_hp) || u.optout_wa === 'YA') return false;
    var ok = sasaran === 'SEMUA' || (sasaran.indexOf('PERAN:') === 0 && u.peran === sasaran.slice(6)) || (sasaran.indexOf('OPD:') === 0 && u.kode_opd === sasaran.slice(4));
    if (sasaran === 'BA_BELUM') ok = u.peran === 'OPD' && agr[u.kode_opd] && agr[u.kode_opd].baStatus !== 'FINAL';
    if (sasaran === 'DATA_BELUM') ok = u.peran === 'OPD' && agr[u.kode_opd] && agr[u.kode_opd].data.BELUM > 0;
    var hp = CC.hp08(u.no_hp);
    if (!ok || seen[hp]) return false;
    seen[hp] = 1; return true;
  });
};
CC.A['admin.blastPratinjau'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var daftar = CC.penerimaBlast(CC.str(p.sasaran) || 'SEMUA');
  return { total: daftar.length, contoh: daftar.slice(0, 8).map(function (u) { return { nama: u.nama, opd: u.kode_opd, hp: CC.samarHp(u.no_hp) }; }),
    sasaran: Object.keys(CC.SASARAN_BLAST).map(function (k) { return { kode: k, label: CC.SASARAN_BLAST[k] }; }) };
}};
CC.A['admin.blast'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  CC.wajib(p, [['judul', 'Judul'], ['pesan', 'Isi pesan']]);
  if (CC.setting('NOTIF_WA_AKTIF') !== 'YA' || !CC.matriksNotif().BLAST) throw CC.galat('VALIDATION', 'Notifikasi WA atau kejadian Blast sedang dimatikan di pengaturan.');
  var sasaran = CC.str(p.sasaran) || 'SEMUA', daftar = CC.penerimaBlast(sasaran);
  if (!daftar.length) throw CC.galat('VALIDATION', 'Tidak ada penerima dengan nomor WhatsApp valid pada sasaran ini.');
  var id = CC.id('BLW'), batch = Number(CC.setting('BLAST_BATCH')) || 20, jeda = Number(CC.setting('BLAST_JEDA')) || 5, n = 0;
  daftar.forEach(function (u) {
    var teks = CC.isiTemplate(CC.str(p.pesan, 2000), { nama: u.nama, opd: u.kode_opd ? CC.namaOpd(u.kode_opd) : '', instansi: CC.setting('NAMA_INSTANSI'), link: CC.setting('APP_URL') });
    if (CC.antreWA('BLAST', u, {}, id, { blastId: id, pesanMentah: teks })) n++;
  });
  CC.env.db.insert('BLAST', [{ id: id, judul: CC.str(p.judul, 120), pesan: CC.str(p.pesan, 2000), sasaran: sasaran, total: String(n), ukuran_batch: String(batch),
    jeda_detik: String(jeda), status: 'Berjalan', oleh: ctx.user.nama, dibuat: CC.ts() }]);
  CC.log(ctx, 'admin.blast', 'BLAST', id, '', 'Blast "' + CC.str(p.judul, 60) + '" ke ' + n + ' penerima');
  return { id: id, total: n, batch: batch, jeda: jeda };
}};
CC.A['admin.blastList'] = { peran: R_ADMIN, fn: function () {
  var rows = CC.env.db.all('BLAST').slice().sort(function (a, b) { return a.dibuat < b.dibuat ? 1 : -1; }).slice(0, 30);
  return { rows: rows };
}};

/* ---------- Laporan WhatsApp Super Admin → PIC: kemajuan Pemutakhiran Data & penyusunan KAK per OPD dampingan,
   plus komponen yang perlu segera ditindaklanjuti. Pesan dibuka di WhatsApp perangkat Super Admin (tidak lewat antrean). */
CC.DATA_KOMPONEN = [
  { k: 'status', label: 'Status dikonfirmasi', pendek: 'belum dikonfirmasi', berlaku: function () { return true; }, ok: function (x) { return (x.status || 'BELUM') !== 'BELUM'; } },
  { k: 'rilis', label: 'Jadwal rilis terisi', pendek: 'tanpa jadwal rilis', berlaku: function (x) { return x.status !== 'DIHAPUS'; }, ok: function (x) { return !!(x.rilis || CC.rilisHarian(x)); } },
  { k: 'klas', label: 'Klasifikasi terisi', pendek: 'tanpa klasifikasi', berlaku: function (x) { return x.status !== 'DIHAPUS'; }, ok: function (x) { return !!String(x.klasifikasi || '').trim(); } },
  { k: 'prio', label: 'Prioritas terisi', pendek: 'tanpa prioritas', berlaku: function () { return false; },   /* v1.0.21: kosong = bukan data prioritas, tidak dihitung kekurangan */ ok: function (x) { return !!String(x.prioritas || '').trim(); } },
  { k: 'verif', label: 'Usulan terverifikasi', pendek: 'menunggu verifikasi', berlaku: function (x) { return !!x.verifikasi; }, ok: function (x) { return x.verifikasi !== 'MENUNGGU'; } }
];
CC.dataKemajuan = function (rows) {                    // sama dengan DataProgres.hitung di frontend
  var tot = 0, sel = 0;
  var komp = CC.DATA_KOMPONEN.map(function (c) {
    var n = 0, ok = 0; rows.forEach(function (x) { if (c.berlaku(x)) { n++; if (c.ok(x)) ok++; } });
    tot += n; sel += ok; return { k: c.k, label: c.label, pendek: c.pendek, n: n, ok: ok, kurang: n - ok };
  }).filter(function (x) { return x.n; });
  /* data yang sudah tercapai: semua komponen yang berlaku untuk baris itu sudah lengkap */
  var lengkap = rows.filter(function (x) { return CC.DATA_KOMPONEN.every(function (c) { return !c.berlaku(x) || c.ok(x); }); }).length;
  /* per OPD: persen = butir parameter yang terpenuhi ÷ butir yang berlaku (sama dengan bar di halaman Pemutakhiran Data) */
  return { persen: tot ? Math.floor(sel / tot * 100) : 0, persenLengkap: rows.length ? Math.floor(lengkap / rows.length * 100) : 0, total: rows.length, lengkap: lengkap, sel: sel, tot: tot, komp: komp };
};
/* gabungan kemajuan beberapa OPD (Semua OPD): persen = data yang benar-benar lengkap ÷ seluruh daftar data;
   persenButir = gabungan butir parameter (cadangan untuk rincian) */
CC.gabungKemajuan = function (daftar) {
  var komp = {}, sel = 0, tot = 0, total = 0, lengkap = 0;
  daftar.forEach(function (k) {
    if (!k) return; sel += k.sel; tot += k.tot; total += k.total; lengkap += k.lengkap || 0;
    k.komp.forEach(function (c) { var x = komp[c.k] = komp[c.k] || { k: c.k, label: c.label, pendek: c.pendek, n: 0, ok: 0, kurang: 0 }; x.n += c.n; x.ok += c.ok; x.kurang += c.kurang; });
  });
  return { persen: total ? Math.floor(lengkap / total * 100) : 0, persenButir: tot ? Math.floor(sel / tot * 100) : 0, sel: sel, tot: tot, total: total, lengkap: lengkap, komp: CC.DATA_KOMPONEN.map(function (c) { return komp[c.k]; }).filter(Boolean) };
};
/* PIC pendamping per OPD (hanya pembagian yang ditetapkan; PIC tanpa OPD = mendampingi semua, tidak ditampilkan per kartu) */
CC.picPerOpd = function () {
  var m = {};
  CC.env.db.all('PENGGUNA').forEach(function (u) {
    if (u.peran !== 'PIC' || !CC.aktif(u)) return;
    CC.diampu(u).forEach(function (k) { (m[k] = m[k] || []).push({ id: u.id, nama: u.nama, inisial: CC.inisial(u.nama) }); });
  });
  return m;
};
CC.A['admin.laporanPic'] = { peran: R_ADMIN, fn: function () {
  var opdAll = CC.opdSemua(), dataPer = {}, kakPer = {}, romPer = {};
  CC.env.db.all('DATA_MASTER').forEach(function (r) { if (r.dihapus !== 'YA') (dataPer[r.kode_opd] = dataPer[r.kode_opd] || []).push(r); });
  var sudah = {}, judul = {};
  CC.env.db.all('KAK').forEach(function (k) { if (k.dihapus === 'YA') return; (kakPer[k.kode_opd] = kakPer[k.kode_opd] || []).push(k); if (k.id_romantik) sudah[k.id_romantik] = 1; if (k.aksi) judul[k.kode_opd + '|' + CC.norm(k.aksi)] = 1; });
  CC.env.db.all('ROMANTIK').forEach(function (r) { if (r.dihapus !== 'YA' && !sudah[r.id] && !judul[r.kode_opd + '|' + CC.norm(r.judul)]) romPer[r.kode_opd] = (romPer[r.kode_opd] || 0) + 1; });
  var perOpd = {};
  opdAll.forEach(function (o) {
    var dk = CC.dataKemajuan(dataPer[o.kode] || []), ks = kakPer[o.kode] || [], belum = romPer[o.kode] || 0;
    var k = { n: ks.length + belum, belumKak: belum, draf: 0, siap: 0, terkirim: 0, usulHapus: 0, jml: 0 };
    ks.forEach(function (x) { var l = Number(x.kelengkapan) || 0; if (x.status === 'SUBMIT') { k.terkirim++; k.jml += 100; } else { k.jml += Math.min(100, l); if (l >= 100) k.siap++; else k.draf++; } if (x.usul_hapus) k.usulHapus++; });
    k.persen = k.n ? Math.round(k.jml / k.n) : null;
    var nama = o.singkatan || o.kode, kurangD = dk.komp.filter(function (c) { return c.kurang; }).sort(function (a, b) { return b.kurang - a.kurang; });
    var bagK = [];
    if (k.belumKak) bagK.push(k.belumKak + ' kegiatan belum dibuat KAK');
    if (k.draf) bagK.push(k.draf + ' KAK draf belum lengkap');
    if (k.siap) bagK.push(k.siap + ' KAK lengkap belum dikirim');
    if (k.usulHapus) bagK.push(k.usulHapus + ' usul hapus menunggu');
    var lDat = dk.tot ? '📊 Data *' + dk.persen + '%*' + (kurangD.length ? ' — ' + kurangD.map(function (c) { return c.kurang + ' ' + c.pendek; }).join(', ') : ' ✅ lengkap') : '📊 Data: belum ada daftar data';
    var lKak = k.n ? '📝 KAK *' + k.persen + '%* (' + k.terkirim + '/' + k.n + ' terkirim)' + (bagK.length ? ' — ' + bagK.join(', ') : ' ✅ semua terkirim') : '📝 KAK: belum ada usulan kegiatan';
    var nilai = [dk.tot ? dk.persen : null, k.persen].filter(function (x) { return x !== null; });
    perOpd[o.kode] = {
      kode: o.kode, nama: o.nama, singkatan: nama, data: { persen: dk.tot ? dk.persen : null, total: dk.total, kurang: kurangD.map(function (c) { return { label: c.label, pendek: c.pendek, kurang: c.kurang }; }), sel: dk.sel, tot: dk.tot },
      kak: { persen: k.persen, n: k.n, terkirim: k.terkirim, belumKak: k.belumKak, draf: k.draf, siap: k.siap, usulHapus: k.usulHapus, jml: k.jml },
      skor: nilai.length ? Math.round(nilai.reduce(function (a, b) { return a + b; }, 0) / nilai.length) : 100,
      tindak: kurangD.slice(0, 2).map(function (c) { return c.kurang + ' data ' + c.pendek; }).concat(bagK.slice(0, 2)),
      lDat: lDat, lKak: lKak
    };
  });
  var tv = CC.tplVar();
  var pic = CC.env.db.all('PENGGUNA').filter(function (u) { return u.peran === 'PIC' && CC.aktif(u); }).sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); }).map(function (u) {
    var kode = CC.diampu(u), semua = !kode.length, daftar = (semua ? opdAll.map(function (o) { return o.kode; }) : kode).map(function (k) { return perOpd[k]; }).filter(Boolean);
    daftar.sort(function (a, b) { return a.skor - b.skor || String(a.singkatan).localeCompare(String(b.singkatan)); });
    var dSel = 0, dTot = 0, kJml = 0, kN = 0;
    daftar.forEach(function (o) { dSel += o.data.sel; dTot += o.data.tot; kJml += o.kak.jml; kN += o.kak.n; });
    var dp = dTot ? Math.floor(dSel / dTot * 100) : 0, kp = kN ? Math.round(kJml / kN) : 0;
    var perlu = daftar.filter(function (o) { return o.tindak.length; });
    var vars = {
      jumlah_opd: String(daftar.length), data_persen: String(dp), kak_persen: String(kp),
      rincian: daftar.map(function (o, i) { return '*' + (i + 1) + '. ' + o.singkatan + '*\n' + o.lDat + '\n' + o.lKak; }).join('\n\n') || '(belum ada OPD dampingan)',
      rincian_data: daftar.map(function (o, i) { return (i + 1) + '. *' + o.singkatan + '* — ' + o.lDat.replace(/^📊 Data:? ?/, ''); }).join('\n') || '(belum ada OPD dampingan)',
      rincian_kak: daftar.map(function (o, i) { return (i + 1) + '. *' + o.singkatan + '* — ' + o.lKak.replace(/^📝 KAK:? ?/, ''); }).join('\n') || '(belum ada OPD dampingan)',
      prioritas: perlu.length ? perlu.slice(0, 6).map(function (o) { return '• *' + o.singkatan + '*: ' + o.tindak.join('; '); }).join('\n') + (perlu.length > 6 ? '\n• … dan ' + (perlu.length - 6) + ' OPD lainnya (lihat rincian)' : '') : '• Tidak ada — semua OPD dampingan sudah lengkap 🎉'
    };
    return {
      id: u.id, nama: u.nama, inisial: CC.inisial(u.nama), semua: semua, hp: CC.hp08(u.no_hp), intl: CC.hpValid(u.no_hp) ? CC.hp62(u.no_hp) : '', jabatan: u.jabatan || 'PIC',
      data_persen: dp, kak_persen: kp, perlu: perlu.length, opd: daftar.map(function (o) { return { kode: o.kode, singkatan: o.singkatan, data: o.data.persen, kak: o.kak.persen, skor: o.skor, tindak: o.tindak }; }), vars: vars
    };
  });
  return { pic: pic, tpl: CC.laporanPicTpl(), batas: tv.batas, sisa: tv.sisa, link: tv.link, instansi: tv.instansi, vars: tv };
}};
CC.A['admin.laporanCatat'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var u = CC.env.db.get('PENGGUNA', CC.str(p.id, 60));
  if (!u || u.peran !== 'PIC') throw CC.galat('NOT_FOUND', 'PIC tidak ditemukan.');
  CC.log(ctx, 'admin.laporanPic', 'PENGGUNA', u.id, '', 'Mengirim laporan kemajuan OPD dampingan ke PIC ' + u.nama + ' lewat WhatsApp: ' + CC.str(p.judul, 80));
  return { ok: true };
}};

/* ===== Logika_Hadir.gs ===== */
/* Logika_Hadir.gs — Daftar hadir Desk OPD lewat QR (logika bersama: server, mode demo, simulator).
   Alur: Super Admin membuat sesi → QR berisi tautan publik bertoken → peserta isi Nama, OPD, No WA.
   - Nomor WA sama dengan akun OPD terdaftar → HADIR (hadir sendiri), akun tetap dipakai.
   - Nomor berbeda → PERWAKILAN berstatus MENUNGGU; setelah disetujui admin/PIC dibuat akun sementara
     (login OTP WhatsApp) yang otomatis berakhir 24 jam setelah disetujui atau saat sesi selesai, mana yang lebih dulu.
   Akun asli tetap aktif bersamaan (banyak pengguna per OPD). */

CC.HADIR_JAM = 24;
CC.HADIR_TANDA = {
  NAMA_SAMA: 'Nama sama dengan akun terdaftar, nomor WA berbeda',
  AKUN_NONAKTIF: 'Nomor cocok dengan akun yang sedang nonaktif',
  NOMOR_OPD_LAIN: 'Nomor ini terdaftar di OPD lain'
};

/* waktu selesai sesi (epoch ms). tanggal 'yyyy-MM-dd' + selesai 'HH:mm' dalam zona waktu skrip (Asia/Jakarta, +07:00) */
CC.hadirSelesaiMs = function (s) {
  var t = String(s.tanggal || '').slice(0, 10), j = /^\d{2}:\d{2}$/.test(String(s.selesai)) ? s.selesai : '23:59';
  var ms = Date.parse(t + 'T' + j + ':00+07:00');
  return isNaN(ms) ? 0 : ms;
};
CC.hadirTerbuka = function (s) { return !!s && s.status === 'BUKA' && CC.env.now().getTime() < CC.hadirSelesaiMs(s); };
CC.tsDariMs = function (ms) {                                         // epoch → 'yyyy-MM-dd HH:mm' WIB untuk tampilan
  var d = new Date(Number(ms) + 7 * 3600e3), z = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getUTCFullYear() + '-' + z(d.getUTCMonth() + 1) + '-' + z(d.getUTCDate()) + ' ' + z(d.getUTCHours()) + ':' + z(d.getUTCMinutes());
};
CC.sesiPublik = function (s, lengkap) {
  var o = { id: s.id, nama: s.nama, tanggal: s.tanggal, selesai: s.selesai, maks: Number(s.maks_perwakilan) || 2, status: s.status, terbuka: CC.hadirTerbuka(s), selesai_ms: CC.hadirSelesaiMs(s) };
  if (lengkap) { o.token = s.token; o.dibuat = s.dibuat; o.oleh = s.oleh; }
  return o;
};
CC.hadirPublik = function (r, penuh) {
  return { id: r.id, id_sesi: r.id_sesi, nama: r.nama, opd: r.kode_opd, nama_opd: CC.namaOpd(r.kode_opd), hp: penuh ? r.no_hp : CC.samarHp(r.no_hp), jenis: r.jenis,
    tanda: r.tanda ? r.tanda.split(',').filter(String) : [], status: r.status, username: r.username || '', berlaku_sampai: Number(r.berlaku_sampai) || 0,
    akun_cocok: r.id_akun_cocok ? ((CC.penggunaById(r.id_akun_cocok) || {}).nama || '') : '', waktu: r.waktu, diputus_oleh: r.diputus_oleh || '', catatan: r.catatan || '' };
};
CC.sesiByToken = function (t) {
  t = CC.str(t, 64);
  if (!/^[A-Za-z0-9]{16,64}$/.test(t)) return null;
  return CC.env.db.all('SESI_HADIR').filter(function (s) { return CC.samaAman(s.token, t); })[0] || null;
};
CC.normNama = function (v) { return CC.norm(v).replace(/[^a-z ]/g, ' ').replace(/\b(drs?|ir|st|se|sh|mm|msi|mt|mpd|spd|skom|amd|ssos|sip|ssi)\b/g, ' ').replace(/\s+/g, ' ').trim(); };

/* balon menu Daftar Hadir: perwakilan yang menunggu persetujuan (hanya petugas) */
CC.hadirMenunggu = function (u) {
  if (!u || R_PETUGAS.indexOf(u.peran) < 0) return 0;
  return CC.env.db.all('KEHADIRAN').filter(function (r) { return r.status === 'MENUNGGU'; }).length;
};

/* ---------- Super Admin: kelola sesi */
CC.A['hadir.sesi'] = { peran: R_PETUGAS, fn: function () {
  var rows = CC.env.db.all('KEHADIRAN'), hit = {};
  rows.forEach(function (r) { var h = hit[r.id_sesi] = hit[r.id_sesi] || { total: 0, menunggu: 0 }; h.total++; if (r.status === 'MENUNGGU') h.menunggu++; });
  return CC.env.db.all('SESI_HADIR').map(function (s) { var o = CC.sesiPublik(s, true); o.jumlah = hit[s.id] || { total: 0, menunggu: 0 }; return o; })
    .sort(function (a, b) { return String(b.tanggal).localeCompare(String(a.tanggal)) || String(b.dibuat).localeCompare(String(a.dibuat)); });
}};

CC.A['hadir.sesiSimpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  CC.wajib(p, [['nama', 'Nama kegiatan'], ['tanggal', 'Tanggal']]);
  if (!CC.validTanggal(p.tanggal)) throw CC.galat('VALIDATION', 'Periksa isian.', { tanggal: 'Format tanggal tidak valid.' });
  var jam = CC.str(p.selesai || '16:00', 5);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(jam)) throw CC.galat('VALIDATION', 'Periksa isian.', { selesai: 'Format jam HH:MM, mis. 16:00.' });
  var maks = Math.round(Number(p.maks_perwakilan === undefined || p.maks_perwakilan === '' ? 2 : p.maks_perwakilan));
  if (!(maks >= 0 && maks <= 20)) throw CC.galat('VALIDATION', 'Periksa isian.', { maks_perwakilan: 'Isi angka 0–20.' });
  if (CC.hadirSelesaiMs({ tanggal: p.tanggal, selesai: jam }) <= CC.env.now().getTime()) throw CC.galat('VALIDATION', 'Periksa isian.', { selesai: 'Waktu selesai sudah lewat. Pilih tanggal atau jam yang akan datang.' });
  var ts = CC.ts(), patch = { nama: CC.str(p.nama, 160), tanggal: p.tanggal, selesai: jam, maks_perwakilan: String(maks), diperbarui: ts }, id;
  if (p.id) {
    if (!CC.env.db.get('SESI_HADIR', p.id)) throw CC.galat('NOT_FOUND', 'Sesi tidak ditemukan.');
    id = p.id; CC.env.db.update('SESI_HADIR', id, patch);
  } else {
    id = CC.id('HDR');
    CC.env.db.insert('SESI_HADIR', [Object.assign({ id: id, token: CC.env.sandiAcak(24), status: 'BUKA', dibuat: ts, oleh: ctx.user.nama }, patch)]);
  }
  CC.log(ctx, 'hadir.sesiSimpan', 'SESI_HADIR', id, '', (p.id ? 'Mengubah' : 'Membuat') + ' sesi daftar hadir "' + patch.nama + '"');
  return { sesi: CC.sesiPublik(CC.env.db.get('SESI_HADIR', id), true) };
}};

CC.A['hadir.sesiStatus'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var s = CC.env.db.get('SESI_HADIR', p.id); if (!s) throw CC.galat('NOT_FOUND', 'Sesi tidak ditemukan.');
  var patch = { diperbarui: CC.ts() }, ket;
  if (p.aksi === 'TUTUP' || p.aksi === 'BUKA') { patch.status = p.aksi; ket = p.aksi === 'TUTUP' ? 'Menutup' : 'Membuka'; }
  else if (p.aksi === 'QR_BARU') { patch.token = CC.env.sandiAcak(24); ket = 'Mengganti QR'; }
  else throw CC.galat('VALIDATION', 'Aksi tidak dikenal.');
  CC.env.db.update('SESI_HADIR', s.id, patch);
  if (p.aksi === 'TUTUP') CC.akhiriPerwakilan(s.id, 'Sesi ditutup');                 // kegiatan selesai → akun sementara berakhir
  CC.log(ctx, 'hadir.sesiStatus', 'SESI_HADIR', s.id, '', ket + ' sesi "' + s.nama + '"');
  return { sesi: CC.sesiPublik(CC.env.db.get('SESI_HADIR', s.id), true) };
}};

CC.A['hadir.daftar'] = { peran: R_PETUGAS, fn: function (ctx, p) {
  var s = CC.env.db.get('SESI_HADIR', p.id); if (!s) throw CC.galat('NOT_FOUND', 'Sesi tidak ditemukan.');
  var rows = CC.env.db.all('KEHADIRAN').filter(function (r) { return r.id_sesi === s.id; })
    .sort(function (a, b) { return String(b.waktu).localeCompare(String(a.waktu)); }).map(function (r) { return CC.hadirPublik(r, true); });
  var rek = { total: rows.length, sendiri: 0, menunggu: 0, disetujui: 0, ditolak: 0, opd: {} };
  rows.forEach(function (r) {
    if (r.status === 'HADIR') rek.sendiri++; else if (r.status === 'MENUNGGU') rek.menunggu++; else if (r.status === 'DISETUJUI' || r.status === 'BERAKHIR') rek.disetujui++; else if (r.status === 'DITOLAK') rek.ditolak++;
    if (r.status !== 'DITOLAK') rek.opd[r.opd] = 1;
  });
  rek.opd = Object.keys(rek.opd).length;
  return { sesi: CC.sesiPublik(s, true), rows: rows, rekap: rek, tanda: CC.HADIR_TANDA };
}};

/* ---------- Publik: formulir lewat QR */
CC.A['hadir.form'] = { publik: true, fn: function (ctx, p) {
  var s = CC.sesiByToken(p.t);
  if (!s) throw CC.galat('NOT_FOUND', 'Tautan daftar hadir tidak berlaku. Pindai ulang QR di lokasi kegiatan.');
  return { sesi: CC.sesiPublik(s), opd: CC.opdSemua().map(function (o) { return { kode: o.kode, nama: o.nama, singkatan: o.singkatan }; }), instansi: CC.setting('NAMA_INSTANSI'), kontak: CC.kontakWA() };
}};

CC.A['hadir.isi'] = { publik: true, tulis: true, fn: function (ctx, p) {
  var s = CC.sesiByToken(p.t);
  if (!s) throw CC.galat('NOT_FOUND', 'Tautan daftar hadir tidak berlaku. Pindai ulang QR di lokasi kegiatan.');
  if (!CC.hadirTerbuka(s)) throw CC.galat('CONFLICT', 'Daftar hadir "' + s.nama + '" sudah ditutup.');
  var f = {};
  var nama = CC.str(p.nama, 120), kode = CC.str(p.opd, 40), hp = CC.hp08(p.hp);
  if (nama.length < 3) f.nama = 'Tulis nama lengkap.';
  if (!CC.opdByKode(kode)) f.opd = 'Pilih OPD / instansi.';
  if (!CC.hpValid(hp)) f.hp = 'Nomor WhatsApp tidak valid (contoh 081234567890).';
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  CC.cekBatasCoba('hadir_' + hp);
  var semua = CC.env.db.all('KEHADIRAN').filter(function (r) { return r.id_sesi === s.id; });
  var lama = semua.filter(function (r) { return r.no_hp === hp; })[0];
  if (lama) {                                                          // satu nomor = satu kehadiran per sesi
    if (lama.kode_opd !== kode) { CC.catatGagal('hadir_' + hp); throw CC.galat('CONFLICT', 'Nomor ini sudah tercatat hadir untuk ' + CC.namaOpd(lama.kode_opd) + ' pada kegiatan ini.'); }
    return { ref: lama.id, status: lama.status, jenis: lama.jenis, ulang: true };
  }
  var akunOpd = CC.env.db.all('PENGGUNA').filter(function (u) { return u.peran === 'OPD' && u.kode_opd === kode && u.jenis !== 'PERWAKILAN'; });
  var cocok = akunOpd.filter(function (u) { return CC.hp08(u.no_hp) === hp; })[0];
  var tanda = [], jenis, status;
  if (cocok) {
    jenis = 'SENDIRI';
    if (CC.aktif(cocok)) status = 'HADIR'; else { status = 'MENUNGGU'; tanda.push('AKUN_NONAKTIF'); }
  } else {
    jenis = 'PERWAKILAN'; status = 'MENUNGGU';
    var maks = Number(s.maks_perwakilan); if (isNaN(maks)) maks = 2;
    var terpakai = semua.filter(function (r) { return r.kode_opd === kode && r.jenis === 'PERWAKILAN' && r.status !== 'DITOLAK'; }).length;
    if (terpakai >= maks) throw CC.galat('CONFLICT', maks ? 'Kuota perwakilan ' + CC.namaOpd(kode) + ' (' + maks + ' orang) sudah penuh. Hubungi panitia di meja registrasi.' : 'Kegiatan ini tidak menerima perwakilan. Hubungi panitia di meja registrasi.');
    var nn = CC.normNama(nama);
    var namaSama = akunOpd.filter(function (u) { var a = CC.normNama(u.nama); return a && nn && (a === nn || a.indexOf(nn) === 0 || nn.indexOf(a) === 0); })[0];
    if (namaSama) { tanda.push('NAMA_SAMA'); cocok = namaSama; }
    if (CC.env.db.all('PENGGUNA').some(function (u) { return u.peran === 'OPD' && u.kode_opd !== kode && u.jenis !== 'PERWAKILAN' && CC.hp08(u.no_hp) === hp; })) tanda.push('NOMOR_OPD_LAIN');
  }
  var id = CC.id('HDN'), ts = CC.ts();
  CC.env.db.insert('KEHADIRAN', [{ id: id, id_sesi: s.id, nama: nama, kode_opd: kode, no_hp: hp, jenis: jenis, tanda: tanda.join(','), id_akun_cocok: cocok ? cocok.id : '',
    status: status, id_akun: jenis === 'SENDIRI' && cocok ? cocok.id : '', username: jenis === 'SENDIRI' && cocok ? cocok.username : '', berlaku_sampai: '', waktu: ts, diputus_oleh: '', diputus_ts: '', catatan: '' }]);
  CC.log({ user: { nama: nama } }, 'hadir.isi', 'KEHADIRAN', id, kode, (jenis === 'SENDIRI' ? 'Hadir sendiri' : 'Perwakilan menunggu persetujuan') + ' · ' + s.nama);
  if (status === 'MENUNGGU') {
    var petugas = CC.env.db.all('PENGGUNA').filter(function (u) { return CC.aktif(u) && (u.peran === 'SUPER_ADMIN' || (u.peran === 'PIC' && CC.diampu(u).indexOf(kode) >= 0)); });
    petugas.forEach(function (u) { CC.notif(u.id, 'TUGAS', 'hadir', 'Perwakilan menunggu persetujuan', nama + ' · ' + CC.namaOpd(kode) + (tanda.length ? ' · ' + tanda.map(function (t) { return CC.HADIR_TANDA[t]; }).join('; ') : ''), '#/hadir?id=' + s.id); });
    petugas.filter(function (u) { return u.peran === 'SUPER_ADMIN'; }).forEach(function (u) { CC.antreWA('HADIR_MASUK', u, { opd: CC.namaOpd(kode), nama: nama, hp: CC.samarHp(hp), sesi: s.nama }, id); });
  }
  return { ref: id, status: status, jenis: jenis };
}};

CC.A['hadir.status'] = { publik: true, fn: function (ctx, p) {
  var r = CC.env.db.get('KEHADIRAN', CC.str(p.ref, 40)), s = r ? CC.env.db.get('SESI_HADIR', r.id_sesi) : null;
  if (!r || !s || !CC.samaAman(s.token, CC.str(p.t, 64))) throw CC.galat('NOT_FOUND', 'Data kehadiran tidak ditemukan.');
  var o = { status: r.status, jenis: r.jenis, nama: r.nama, nama_opd: CC.namaOpd(r.kode_opd), berlaku_sampai: Number(r.berlaku_sampai) || 0, catatan: r.status === 'DITOLAK' ? r.catatan : '' };
  if (r.status === 'HADIR' || r.status === 'DISETUJUI') o.username = r.username;
  if (r.status === 'DISETUJUI' && r.jenis === 'PERWAKILAN') o.sandi = CC.sandiAwalPerwakilan(r.kode_opd);   // sandi awal = singkatan@tahun (sesuai permintaan Pemkab)          // hanya tampil di HP orang yang mengisi (butuh token sesi + ref acak)
  return o;
}};

/* ---------- Admin/PIC: putuskan perwakilan */
CC.A['hadir.putus'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('KEHADIRAN', p.id); if (!r) throw CC.galat('NOT_FOUND', 'Data kehadiran tidak ditemukan.');
  if (ctx.user.peran === 'PIC' && CC.diampu(CC.penggunaById(ctx.user.id) || {}).indexOf(r.kode_opd) < 0) throw CC.galat('FORBIDDEN', 'OPD ini tidak Anda ampu.');
  if (r.status !== 'MENUNGGU') throw CC.galat('CONFLICT', 'Kehadiran ini sudah diputuskan (' + r.status + ').');
  var s = CC.env.db.get('SESI_HADIR', r.id_sesi), ts = CC.ts(), now = CC.env.now().getTime();
  if (p.keputusan === 'TOLAK') {
    if (!CC.str(p.catatan)) throw CC.galat('VALIDATION', 'Periksa isian.', { catatan: 'Tulis alasan penolakan.' });
    CC.env.db.update('KEHADIRAN', r.id, { status: 'DITOLAK', catatan: CC.str(p.catatan, 300), diputus_oleh: ctx.user.nama, diputus_ts: ts });
    CC.log(ctx, 'hadir.putus', 'KEHADIRAN', r.id, r.kode_opd, 'Menolak kehadiran ' + r.nama);
    return { row: CC.hadirPublik(CC.env.db.get('KEHADIRAN', r.id), true) };
  }
  if (p.keputusan !== 'SETUJU') throw CC.galat('VALIDATION', 'Keputusan tidak dikenal.');
  if (r.jenis === 'SENDIRI') {                                         // akun asli sedang nonaktif → diaktifkan kembali
    var asli = CC.penggunaById(r.id_akun_cocok);
    if (!asli) throw CC.galat('NOT_FOUND', 'Akun terdaftar tidak ditemukan.');
    CC.env.db.update('PENGGUNA', asli.id, { aktif: 'YA', diperbarui: ts });
    CC.env.db.update('KEHADIRAN', r.id, { status: 'HADIR', id_akun: asli.id, username: asli.username, catatan: CC.str(p.catatan, 300), diputus_oleh: ctx.user.nama, diputus_ts: ts });
    CC.log(ctx, 'hadir.putus', 'KEHADIRAN', r.id, r.kode_opd, 'Mengaktifkan kembali akun ' + asli.username + ' (hadir sendiri)');
    return { row: CC.hadirPublik(CC.env.db.get('KEHADIRAN', r.id), true) };
  }
  var selesai = s ? CC.hadirSelesaiMs(s) : 0, sampai = Math.min(now + CC.HADIR_JAM * 3600e3, selesai || Infinity);
  if (!s || s.status !== 'BUKA' || sampai <= now) throw CC.galat('CONFLICT', 'Sesi kegiatan sudah selesai. Akun perwakilan tidak dapat diaktifkan.');
  /* satu akun perwakilan per nomor WA per OPD — dipakai ulang di sesi berikutnya */
  var akun = CC.env.db.all('PENGGUNA').filter(function (u) { return u.jenis === 'PERWAKILAN' && u.kode_opd === r.kode_opd && CC.hp08(u.no_hp) === r.no_hp; })[0];
  /* username = singkatan OPD + 4 digit akhir WA (mis. dkpp.1928); sandi awal = singkatan@tahun (mis. dkpp@2026), atau masuk lewat OTP */
  var singkat = CC.singkatanAkun(r.kode_opd), sandi = singkat + '@' + CC.env.now().getFullYear(), salt = CC.env.uuid();
  var patch = { nama: r.nama, no_hp: r.no_hp, aktif: 'YA', berlaku_sampai: String(sampai), id_hadir: r.id, pass_salt: salt, pass_hash: CC.env.hashPass(sandi, salt), diperbarui: ts };
  var dasar = singkat + '.' + r.no_hp.slice(-4), uname = dasar, i = 2;
  while (CC.penggunaByUsername(uname) && !(akun && CC.penggunaByUsername(uname).id === akun.id)) uname = dasar + '-' + i++;
  patch.username = uname;
  if (akun) { CC.env.db.update('PENGGUNA', akun.id, patch); CC.env.setRev(akun.id); }
  else {
    akun = { id: CC.id('USR'), username: uname };
    CC.env.db.insert('PENGGUNA', [Object.assign({ id: akun.id, username: uname, jabatan: 'Perwakilan OPD', email: '', peran: 'OPD', kode_opd: r.kode_opd, opd_diampu: '',
      status_wa: '', cek_wa: '', optout_wa: 'TIDAK', pref_pengingat: '', notif_baca_ts: '', notif_dibaca: '', sumber: 'Daftar hadir', dibuat: ts, jenis: 'PERWAKILAN' }, patch)]);
  }
  var u = CC.env.db.get('PENGGUNA', akun.id);
  CC.env.db.update('KEHADIRAN', r.id, { status: 'DISETUJUI', id_akun: u.id, username: u.username, berlaku_sampai: String(sampai), catatan: CC.str(p.catatan, 300), diputus_oleh: ctx.user.nama, diputus_ts: ts });
  CC.antreWA('HADIR_DISETUJUI', u, { opd: CC.namaOpd(r.kode_opd), sampai: CC.tsDariMs(sampai) + ' WIB', username: u.username, sandi: sandi }, r.id);
  CC.log(ctx, 'hadir.putus', 'KEHADIRAN', r.id, r.kode_opd, 'Menyetujui perwakilan ' + r.nama + ' · akun ' + u.username + ' s.d. ' + CC.tsDariMs(sampai));
  return { row: CC.hadirPublik(CC.env.db.get('KEHADIRAN', r.id), true), username: u.username, sampai: sampai };
}};

/* singkatan OPD untuk username: kode OPD huruf kecil tanpa tanda baca (DKPP → dkpp) */
CC.singkatanAkun = function (kode) { return String(kode || 'opd').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'opd'; };
CC.sandiAwalPerwakilan = function (kode) { return CC.singkatanAkun(kode) + '@' + CC.env.now().getFullYear(); };

/* akun perwakilan yang lewat masa berlaku → nonaktif + sesi diputus. Dipanggil pemicu tiap menit & saat sesi ditutup. */
CC.akhiriPerwakilan = function (idSesi, alasan) {
  var now = CC.env.now().getTime(), ts = CC.ts(), n = 0;
  var kh = CC.env.db.all('KEHADIRAN').filter(function (r) { return r.status === 'DISETUJUI' && (idSesi ? r.id_sesi === idSesi : Number(r.berlaku_sampai) && now >= Number(r.berlaku_sampai)); });
  kh.forEach(function (r) {
    CC.env.db.update('KEHADIRAN', r.id, { status: 'BERAKHIR', berlaku_sampai: String(Math.min(Number(r.berlaku_sampai) || now, now)) });
    var u = r.id_akun ? CC.env.db.get('PENGGUNA', r.id_akun) : null;
    if (u && u.jenis === 'PERWAKILAN' && u.id_hadir === r.id && u.aktif === 'YA') { CC.env.db.update('PENGGUNA', u.id, { aktif: 'TIDAK', berlaku_sampai: String(Math.min(Number(u.berlaku_sampai) || now, now)), diperbarui: ts }); CC.env.setRev(u.id); n++; }
  });
  if (!idSesi) CC.env.db.all('SESI_HADIR').forEach(function (s) { if (s.status === 'BUKA' && now >= CC.hadirSelesaiMs(s) + 24 * 3600e3) CC.env.db.update('SESI_HADIR', s.id, { status: 'TUTUP', diperbarui: ts }); });
  return n;
};

CC.A['hadir.kedaluwarsa'] = { peran: R_ADMIN, tulis: true, fn: function (ctx) {
  var n = CC.akhiriPerwakilan('', 'Masa berlaku habis');
  if (n) CC.log(ctx, 'hadir.kedaluwarsa', 'PENGGUNA', '', '', n + ' akun perwakilan berakhir');
  return { berakhir: n };
}};

/* daftar hadir OPD (2 hari terakhir) untuk mengisi perwakilan di Berita Acara */
CC.hadirOpd = function (kode, penuh) {
  var batas = CC.env.now().getTime() - 2 * 24 * 3600e3, sesi = {};
  CC.env.db.all('SESI_HADIR').forEach(function (s) { if (CC.hadirSelesaiMs(s) >= batas) sesi[s.id] = s; });
  return CC.env.db.all('KEHADIRAN').filter(function (r) { return r.kode_opd === kode && sesi[r.id_sesi] && /^(HADIR|DISETUJUI|BERAKHIR)$/.test(r.status); })
    .map(function (r) { var u = r.id_akun ? CC.penggunaById(r.id_akun) : null; return { nama: r.nama, jabatan: (u && u.jenis !== 'PERWAKILAN' && u.jabatan) || '', hp: penuh ? r.no_hp : CC.samarHp(r.no_hp), jenis: r.jenis, sesi: sesi[r.id_sesi].nama }; });
};

/* ===== Logika_Geo.gs ===== */
/* Logika_Geo.gs — Data Geospasial: rekap per tahun, input data geospasial dari daftar data (nama, OPD produsen, bentuk data),
   usulan OPD diverifikasi Admin/Super Admin, hapus / usul hapus. Berkas BARU di v1.0.12: letakkan di bawah berkas Logika_* lainnya. */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.geoBentuk = function (k) { return CC.GEO_BENTUK.filter(function (b) { return b.kode === k; })[0] || null; };
CC.geoPetugas = function (ctx) { return ctx.user.peran === 'SUPER_ADMIN' || ctx.user.peran === 'PIC'; };
CC.geoPublik = function (r) {
  return { id: r.id, tahun: r.tahun, kode_opd: r.kode_opd, opd: CC.namaOpd(r.kode_opd), singkatan: (CC.opdByKode(r.kode_opd) || {}).singkatan || r.kode_opd,
    id_data: r.id_data, nama_data: r.nama_data, nama: r.nama, bentuk: r.bentuk, format: r.format, keterangan: r.keterangan, status: r.status || 'DISETUJUI',
    pengaju_nama: r.pengaju_nama, verifikator_nama: r.verifikator_nama, catatan_verifikator: r.catatan_verifikator, diverifikasi: r.diverifikasi,
    dibuat: r.dibuat, diperbarui: r.diperbarui, oleh: r.oleh, usul_hapus: r.usul_hapus || '', usul_hapus_oleh: r.usul_hapus_oleh || '', usul_hapus_ts: r.usul_hapus_ts || '' };
};

/* Daftar + rekap. OPD melihat data OPD-nya; Admin, Super Admin & Pimpinan melihat semua (atau satu OPD bila dipilih). */
CC.A['geo.list'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd || 'SEMUA', true), semua = CC.env.db.all('GEOSPASIAL').filter(function (r) { return r.dihapus !== 'YA'; }).filter(CC.cocokOpd(kode));
  var tahunIni = String(CC.APP.tahunData), tahunSet = {}; tahunSet[tahunIni] = 1;
  semua.forEach(function (r) { if (r.tahun) tahunSet[r.tahun] = 1; });
  var tahun = Object.keys(tahunSet).sort(), perTahun = tahun.map(function (t) {
    var x = semua.filter(function (r) { return String(r.tahun) === t && r.status !== 'DITOLAK'; });
    return { tahun: t, total: x.length, disetujui: x.filter(function (r) { return r.status === 'DISETUJUI'; }).length, opd: Object.keys(x.reduce(function (m, r) { m[r.kode_opd] = 1; return m; }, {})).length };
  });
  return { opd: kode, tahunData: tahunIni, tahun: tahun, perTahun: perTahun, bentuk: CC.GEO_BENTUK, menunggu: semua.filter(function (r) { return r.status === 'MENUNGGU'; }).length,
    rows: semua.sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); }).map(CC.geoPublik) };
}};

/* Daftar data (sumber) satu OPD untuk formulir: ringan, tanpa atribut lain */
CC.A['geo.sumber'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd);
  return { opd: kode, rows: CC.env.db.all('DATA_MASTER').filter(function (r) { return r.kode_opd === kode && r.dihapus !== 'YA' && r.status !== 'DIHAPUS'; })
    .sort(CC.urutNo).map(function (r) { return { id: r.id, no: r.no, nama: r.nama }; }) };
}};

CC.A['geo.simpan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var kode = CC.wajibOpd(ctx, p.opd), lama = p.id ? CC.env.db.get('GEOSPASIAL', p.id) : null, petugas = CC.geoPetugas(ctx), ts = CC.ts();
  if (p.id && (!lama || lama.dihapus === 'YA')) throw CC.galat('NOT_FOUND', 'Data geospasial tidak ditemukan.');
  if (lama && !petugas && lama.kode_opd !== ctx.user.kode_opd) throw CC.galat('FORBIDDEN', 'Bukan data OPD Anda.');
  var galat = {}, nama = CC.str(p.nama, 200).trim(), bentuk = CC.geoBentuk(p.bentuk), tahun = CC.str(p.tahun || CC.APP.tahunData, 4);
  if (!nama) galat.nama = 'Isi nama data geospasial.';
  if (!bentuk) galat.bentuk = 'Pilih bentuk data.';
  if (!/^\d{4}$/.test(tahun)) galat.tahun = 'Isi 4 digit tahun.';
  var sumber = p.id_data ? CC.env.db.get('DATA_MASTER', p.id_data) : null;
  if (p.id_data && (!sumber || sumber.kode_opd !== kode || sumber.dihapus === 'YA')) galat.id_data = 'Data sumber tidak ditemukan di daftar data OPD ini.';
  if (!p.id_data) galat.id_data = 'Pilih data dari daftar data yang menghasilkan data geospasial ini.';
  if (Object.keys(galat).length) throw CC.galat('VALIDATION', 'Periksa isian.', galat);
  if (CC.env.db.all('GEOSPASIAL').some(function (r) { return r.dihapus !== 'YA' && r.id !== (lama && lama.id) && r.kode_opd === kode && String(r.tahun) === tahun && CC.norm(r.nama) === CC.norm(nama); }))
    throw CC.galat('CONFLICT', 'Data geospasial "' + nama + '" untuk tahun ' + tahun + ' sudah tercatat.');
  var patch = { tahun: tahun, kode_opd: kode, id_data: sumber.id, nama_data: CC.str(sumber.nama, 300), nama: nama, bentuk: bentuk.kode, format: CC.str(p.format, 80), keterangan: CC.str(p.keterangan, 500),
    diperbarui: ts, oleh: ctx.user.nama, status: petugas ? 'DISETUJUI' : 'MENUNGGU', verifikator_nama: petugas ? ctx.user.nama : '', catatan_verifikator: '', diverifikasi: petugas ? ts : '' };
  var id;
  if (lama) { CC.env.db.update('GEOSPASIAL', lama.id, patch); id = lama.id; }
  else { id = CC.id('GEO'); CC.env.db.insert('GEOSPASIAL', [Object.assign({ id: id, pengaju_id: ctx.user.id, pengaju_nama: ctx.user.nama, dihapus: '', dibuat: ts, usul_hapus: '', usul_hapus_oleh: '', usul_hapus_ts: '' }, patch)]); }
  if (!petugas) {
    var opd = CC.opdByKode(kode) || {};
    CC.notif('PERAN:PIC', 'PERINGATAN', 'geo', 'Verifikasi data geospasial: ' + (opd.singkatan || kode), '"' + nama + '" (' + bentuk.nama + ') dari daftar data "' + sumber.nama + '".', '#/geo?f=MENUNGGU&opd=' + kode + '&sorot=' + id);
    CC.picPengampu(kode).forEach(function (pic) { CC.antreWA('GEO_USUL', pic, { opd: opd.nama, data: nama, bentuk: bentuk.nama }, id); });
  }
  CC.log(ctx, 'geo.simpan', 'GEOSPASIAL', id, kode, (lama ? 'Memperbarui' : 'Menambah') + ' data geospasial "' + nama + '" (' + bentuk.nama + ', ' + tahun + ')' + (petugas ? '' : ' — menunggu verifikasi'));
  return { row: CC.geoPublik(CC.env.db.get('GEOSPASIAL', id)), langsung: petugas };
}};

CC.A['geo.verifikasi'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var ids = (Array.isArray(p.ids) ? p.ids : [p.id]).filter(Boolean).slice(0, 500), setuju = p.keputusan !== 'TOLAK', cat = CC.str(p.catatan, 300).trim(), ts = CC.ts(), n = 0;
  if (!setuju && !cat) throw CC.galat('VALIDATION', 'Periksa isian.', { catatan: 'Tulis alasan penolakan.' });
  ids.forEach(function (id) {
    var r = CC.env.db.get('GEOSPASIAL', id);
    if (!r || r.dihapus === 'YA' || r.status !== 'MENUNGGU') return;
    CC.env.db.update('GEOSPASIAL', r.id, { status: setuju ? 'DISETUJUI' : 'DITOLAK', verifikator_nama: ctx.user.nama, catatan_verifikator: cat, diverifikasi: ts, diperbarui: ts });
    CC.notif('OPD:' + r.kode_opd, setuju ? 'SUKSES' : 'PERINGATAN', 'geo', 'Data geospasial ' + (setuju ? 'disetujui' : 'ditolak'), '"' + r.nama + '"' + (cat ? ' — ' + cat : '.'), '#/geo?opd=' + r.kode_opd + '&sorot=' + r.id);
    n++;
  });
  if (!n) throw CC.galat('CONFLICT', 'Tidak ada usulan yang menunggu verifikasi.');
  CC.log(ctx, 'geo.verifikasi', 'GEOSPASIAL', ids.length === 1 ? ids[0] : '', '', n + ' data geospasial ' + (setuju ? 'disetujui' : 'ditolak'));
  return { diputus: n };
}};

/* Hapus: Admin/Super Admin langsung; OPD menghapus usulannya yang masih menunggu, selain itu mengusulkan hapus dengan alasan */
CC.A['geo.hapus'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('GEOSPASIAL', p.id);
  if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Data geospasial tidak ditemukan.');
  CC.wajibOpd(ctx, r.kode_opd);
  var petugas = CC.geoPetugas(ctx);
  if (!petugas && r.status !== 'MENUNGGU') throw CC.galat('FORBIDDEN', 'Data yang sudah disetujui hanya dapat dihapus Admin. Ajukan usul hapus beserta alasannya.');
  CC.env.db.update('GEOSPASIAL', r.id, { dihapus: 'YA', diperbarui: CC.ts(), oleh: ctx.user.nama, usul_hapus: '', usul_hapus_oleh: '', usul_hapus_ts: '' });
  if (r.usul_hapus && petugas) CC.notif('OPD:' + r.kode_opd, 'INFO', 'geo', 'Usul hapus disetujui', 'Data geospasial "' + r.nama + '" telah dihapus.', '#/geo');
  CC.log(ctx, 'geo.hapus', 'GEOSPASIAL', r.id, r.kode_opd, 'Menghapus data geospasial "' + r.nama + '"');
  return { id: r.id };
}};
CC.A['geo.usulHapus'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('GEOSPASIAL', p.id), alasan = CC.str(p.alasan, 500).trim();
  if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Data geospasial tidak ditemukan.');
  CC.wajibOpd(ctx, r.kode_opd);
  if (alasan.length < 5) throw CC.galat('VALIDATION', 'Periksa isian.', { alasan: 'Tulis alasan penghapusan (minimal 5 karakter).' });
  CC.env.db.update('GEOSPASIAL', r.id, { usul_hapus: alasan, usul_hapus_oleh: ctx.user.nama, usul_hapus_ts: CC.ts() });
  var opd = CC.opdByKode(r.kode_opd) || {};
  CC.notif('PERAN:PIC', 'PERINGATAN', 'geo', 'Usul hapus data geospasial: ' + (opd.singkatan || r.kode_opd), '"' + r.nama + '" — alasan: ' + alasan, '#/geo?opd=' + r.kode_opd + '&sorot=' + r.id);
  CC.log(ctx, 'geo.usulHapus', 'GEOSPASIAL', r.id, r.kode_opd, 'Mengusulkan hapus data geospasial "' + r.nama + '": ' + alasan);
  return { id: r.id };
}};
CC.A['geo.tolakHapus'] = { peran: R_PETUGAS, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('GEOSPASIAL', p.id), cat = CC.str(p.catatan, 300).trim();
  if (!r || r.dihapus === 'YA' || !r.usul_hapus) throw CC.galat('CONFLICT', 'Tidak ada usul hapus untuk data ini.');
  CC.env.db.update('GEOSPASIAL', r.id, { usul_hapus: '', usul_hapus_oleh: '', usul_hapus_ts: '' });
  CC.notif('OPD:' + r.kode_opd, 'INFO', 'geo', 'Usul hapus ditolak', 'Data geospasial "' + r.nama + '" tetap dipertahankan.' + (cat ? ' Catatan: ' + cat : ''), '#/geo?opd=' + r.kode_opd + '&sorot=' + r.id);
  CC.log(ctx, 'geo.tolakHapus', 'GEOSPASIAL', r.id, r.kode_opd, 'Menolak usul hapus data geospasial "' + r.nama + '"');
  return { id: r.id };
}};

/* ===== Logika_Aspirasi.gs ===== */
/* Logika_Aspirasi.gs — Penjaringan aspirasi pengelola data (khusus Super Admin) — logika bersama: server, mode demo, simulator.
   Alur: Super Admin menyusun formulir (bagian → kriteria → soal disusun otomatis, bisa diedit) → QR bertoken →
   peserta mengisi dari HP tanpa login → Super Admin memantau statistik langsung → kesimpulan dibuat otomatis dari jawaban.
   Skor pilihan ganda: n = 0–3 (makin tinggi makin matang), null = soal deskriptif (tidak dinilai). */
var CC = (typeof CC !== 'undefined' && CC) || { A: {}, env: {} };

CC.ASP_BATAS = { bagian: 10, soal: 40, opsi: 8, esai: 2000, teks: 400 };
CC.ASP_PIHAK = ['Instansi', 'Walidata', 'Bappeda', 'BPS'];
CC.ASP_PIHAK_LABEL = { Instansi: 'Perangkat Daerah & Kecamatan', Walidata: 'Walidata (Diskominfo)', Bappeda: 'Bappeda', BPS: 'BPS Kabupaten Kediri' };

/* Bank soal: kriteria dikenali dari kata kuncinya → soal siap pakai. Kriteria lain memakai pola umum. */
CC.ASP_BANK = [
  { re: /penugasan|surat tugas|\bsk\b|penunjukan/i, pendek: 'Status penugasan', teks: 'Bagaimana status penugasan Anda sebagai pengelola data di instansi?', pihak: 'Instansi',
    opsi: [['Ditetapkan dengan SK/surat tugas dan menjadi tugas utama', 3], ['Ditetapkan dengan SK/surat tugas, tetapi sebagai tugas tambahan', 2], ['Ditunjuk secara lisan, belum ada SK/surat tugas', 1], ['Belum ada penunjukan resmi', 0]],
    rek: 'Tetapkan pengelola data dengan SK Kepala Perangkat Daerah/Camat dan cantumkan tugasnya dalam uraian jabatan.' },
  { re: /\bsop\b|prosedur/i, pendek: 'SOP internal', teks: 'Apakah instansi Anda memiliki SOP internal untuk pengumpulan, pengolahan, dan penyampaian data?', pihak: 'Walidata',
    opsi: [['Ada, tertulis dan dijalankan rutin', 3], ['Ada, tetapi belum dijalankan konsisten', 2], ['Sedang disusun', 1], ['Belum ada', 0]],
    rek: 'Walidata menyediakan contoh SOP pengelolaan data sektoral yang bisa langsung diadopsi perangkat daerah dan kecamatan.' },
  { re: /pelatihan|bimtek|kompetensi|kapasitas/i, pendek: 'Kebutuhan pelatihan', teks: 'Pelatihan apa yang paling Anda butuhkan saat ini?', pihak: 'Walidata',
    opsi: [['Penyusunan metadata dan standar data', null], ['Pengolahan dan analisis data (Excel/statistik dasar)', null], ['Visualisasi dan penyajian data', null], ['Penggunaan SIPANDU dan portal Satu Data', null]],
    rek: 'Susun kalender bimbingan teknis berdasarkan kebutuhan pelatihan yang paling banyak dipilih.' },
  { re: /\bkak\b|kerangka acuan/i, pendek: 'Penyusunan KAK', teks: 'Bagaimana penyusunan KAK kegiatan statistik sektoral di instansi Anda?', pihak: 'BPS',
    opsi: [['Setiap kegiatan statistik sudah punya KAK yang lengkap', 3], ['Sebagian kegiatan sudah punya KAK', 2], ['Baru mengenal format KAK', 1], ['Belum pernah menyusun KAK', 0]],
    rek: 'Lanjutkan Desk KAK bersama BPS agar setiap kegiatan statistik sektoral memiliki KAK dan rekomendasi kegiatan statistik.' },
  { re: /metode|pengumpulan/i, pendek: 'Metode pengumpulan', teks: 'Metode apa yang paling banyak Anda pakai untuk mengumpulkan data?', pihak: 'BPS',
    opsi: [['Kompilasi data administrasi/laporan rutin', null], ['Survei atau pendataan lapangan', null], ['Rekap dari aplikasi/sistem informasi', null], ['Meminta data ke instansi lain', null]],
    rek: 'Petakan metode pengumpulan tiap data dan dampingi instansi yang masih bergantung pada permintaan data ke pihak lain.' },
  { re: /verifikasi|validasi|pemeriksaan/i, pendek: 'Verifikasi internal', teks: 'Sebelum data dirilis, apakah ada pemeriksaan (verifikasi) internal?', pihak: 'Instansi',
    opsi: [['Ada pemeriksaan berjenjang dan tercatat', 3], ['Diperiksa atasan, tetapi tidak tercatat', 2], ['Kadang-kadang saja', 1], ['Tidak ada pemeriksaan', 0]],
    rek: 'Wajibkan pemeriksaan berjenjang (pengelola data → kepala bidang → sekretaris/kepala) sebelum data dikirim ke Walidata.' },
  { re: /jadwal|tenggat|waktu rilis|keterlambatan/i, pendek: 'Ketepatan jadwal', teks: 'Seberapa sering pemutakhiran data di instansi Anda terlambat dari jadwal?', pihak: 'Bappeda',
    opsi: [['Hampir selalu tepat waktu', 3], ['Sesekali terlambat', 2], ['Sering terlambat', 1], ['Belum ada jadwal pemutakhiran', 0]],
    rek: 'Selaraskan jadwal rilis data dengan siklus perencanaan (RKPD/Renja) supaya data tersedia saat dibutuhkan.' },
  { re: /sipandu|aplikasi|sistem informasi/i, pendek: 'Pemanfaatan SIPANDU', teks: 'Seberapa membantu SIPANDU dalam pemutakhiran daftar data instansi Anda?', pihak: 'Walidata',
    opsi: [['Sangat membantu dan mudah dipakai', 3], ['Membantu, tetapi masih perlu pendampingan', 2], ['Masih membingungkan', 1], ['Belum pernah memakai', 0]],
    rek: 'Perbanyak pendampingan dan panduan singkat penggunaan SIPANDU, terutama untuk instansi yang belum pernah memakai.' },
  { re: /konsistensi|konsisten/i, pendek: 'Uji konsistensi', teks: 'Apakah data diuji konsistensinya (antartahun, antartabel, dan dengan sumber lain) sebelum dirilis?', pihak: 'BPS',
    opsi: [['Selalu, dengan cara yang baku', 3], ['Sering, tetapi caranya belum baku', 2], ['Jarang', 1], ['Tidak pernah', 0]],
    rek: 'BPS mendampingi uji konsistensi dan pemeriksaan kualitas data sesuai prinsip Satu Data Indonesia.' },
  { re: /metadata/i, pendek: 'Kelengkapan metadata', teks: 'Bagaimana kelengkapan metadata (definisi, satuan, cara menghitung, sumber) data instansi Anda?', pihak: 'BPS',
    opsi: [['Lengkap untuk semua data', 3], ['Lengkap untuk sebagian data', 2], ['Hanya sebagian kecil', 1], ['Belum ada metadata', 0]],
    rek: 'Lengkapi metadata statistik untuk setiap data prioritas dengan pendampingan BPS dan Walidata.' },
  { re: /duplikasi|ganda|tumpang/i, pendek: 'Duplikasi data', teks: 'Apakah masih ada data yang sama dihasilkan oleh lebih dari satu instansi?', pihak: 'Walidata',
    opsi: [['Tidak ada, produsen datanya sudah jelas', 3], ['Ada beberapa, sedang dikoordinasikan', 2], ['Banyak dan belum dikoordinasikan', 1], ['Tidak tahu', 0]],
    rek: 'Tetapkan produsen data tunggal untuk data yang beririsan melalui forum Satu Data Kabupaten Kediri.' },
  { re: /klasifikasi|akses|kerahasiaan/i, pendek: 'Klasifikasi akses', teks: 'Apakah setiap data sudah diberi klasifikasi akses (terbuka, terbatas, tertutup)?', pihak: 'Walidata',
    opsi: [['Sudah semua', 3], ['Sebagian besar', 2], ['Sebagian kecil', 1], ['Belum', 0]],
    rek: 'Tuntaskan klasifikasi akses seluruh daftar data 2027 bersama PPID sebelum data dibagipakaikan.' },
  { re: /bagi ?pakai|berbagi|interoperabilitas|portal/i, pendek: 'Bagi pakai data', teks: 'Bagaimana data instansi Anda dibagipakaikan ke instansi lain atau publik?', pihak: 'Walidata',
    opsi: [['Lewat portal Satu Data/API dan rutin diperbarui', 3], ['Lewat portal, tetapi jarang diperbarui', 2], ['Hanya bila diminta (surat/WhatsApp)', 1], ['Belum dibagipakaikan', 0]],
    rek: 'Dorong unggah rutin ke portal Satu Data dan siapkan mekanisme bagi pakai antarinstansi.' }
];
CC.ASP_BANK_ESAI = [
  { re: /hambatan|kendala|masalah|tantangan/i, pendek: 'Hambatan terberat', teks: 'Apa hambatan terberat yang Anda hadapi dalam mengelola data sektoral?', bantu: 'Ceritakan singkat: apa masalahnya, di tahap mana, dan dampaknya.', peran: 'HAMBATAN' },
  { re: /rekomendasi|saran|usul|harapan/i, pendek: 'Rekomendasi', teks: 'Apa rekomendasi Anda untuk Walidata, Bappeda, dan BPS agar Satu Data Kabupaten Kediri 2027 berjalan lebih baik?', bantu: 'Sebutkan pihak yang dituju bila ada (Walidata/Diskominfo, Bappeda, atau BPS).', peran: 'REKOMENDASI' }
];

/* Tema jawaban esai (dihitung per responden) */
CC.ASP_TEMA = [
  ['SDM & beban kerja', /\bsdm\b|personil|personel|pegawai|tenaga|beban|rangkap|tugas tambahan|kekurangan orang|kurang orang|mutasi|pindah tugas|operator/i],
  ['Kompetensi & pelatihan', /pelatihan|bimtek|kemampuan|kompetensi|pemahaman|kurang paham|belum paham|pengetahuan|keahlian/i],
  ['Koordinasi antarinstansi', /koordinasi|komunikasi|antar ?(opd|instansi|bidang)|lintas|sinergi|kolaborasi/i],
  ['Data dari sumber/unit', /desa|kelurahan|sekolah|puskesmas|unit kerja|lapangan|sumber data|laporan masuk|pengiriman data|setoran/i],
  ['Aplikasi & jaringan', /aplikasi|sistem|sipandu|portal|server|internet|jaringan|login|error|perangkat|komputer|laptop/i],
  ['Waktu & jadwal', /waktu|jadwal|deadline|tenggat|terlambat|mendadak|tergesa/i],
  ['Standar & metadata', /standar|metadata|definisi|format|satuan|kode|template|formulir/i],
  ['Anggaran', /anggaran|dana|biaya|honor|insentif/i],
  ['Regulasi & pedoman', /regulasi|perbup|peraturan|aturan|kebijakan|pedoman|juknis|petunjuk teknis|\bsk\b/i],
  ['Dukungan pimpinan', /pimpinan|atasan|komitmen|dukungan/i]
];
CC.ASP_PIHAK_RE = { Walidata: /walidata|diskominfo|kominfo/i, Bappeda: /bappeda|perencana/i, BPS: /\bbps\b|badan pusat statistik|pembina statistik/i };
CC.ASP_HENTI = ('yang dan di ke dari untuk dengan atau ini itu pada dalam juga karena agar akan ada tidak belum sudah masih lebih sangat bisa dapat harus perlu saat oleh '
  + 'kami kita saya anda mereka setiap semua para adanya yaitu seperti serta tetapi namun jadi maka bila jika kalau sehingga tersebut hal sering kurang banyak '
  + 'data instansi opd kecamatan dinas bagian kabupaten kediri pihak terkait sebagai secara terhadap antara lagi sendiri hanya bagi tentu baik mohon tolong '
  + 'lain awal dibuat membuat melalui dengan setiap masing beberapa dalam untuk bersamaan berulang kali').split(' ');

/* Tema esai untuk formulir mitra pembangunan (Forum TSLP/CSR) */
CC.ASP_TEMA_TSLP = [
  ['Mekanisme & kanal pelaporan', /lapor|pelaporan|kanal|mekanisme|format|template|aplikasi|sistem|online|daring|satu pintu/i],
  ['Regulasi & kepastian hukum', /regulasi|perbup|perda|peraturan|aturan|payung hukum|kebijakan|kepastian|legal|mou|nota kesepahaman/i],
  ['Data & pemetaan kebutuhan wilayah', /data|pemetaan|peta|kebutuhan|sasaran|lokasi|wilayah|desa|prioritas daerah|by name/i],
  ['Koordinasi & sinkronisasi program', /koordinasi|sinkron|selaras|komunikasi|forum|pertemuan|rapat|jejaring|satu meja|tumpang/i],
  ['Kolaborasi & co-funding', /kolaborasi|konsorsium|co-?funding|patungan|gabung|bersama|sinergi|kemitraan|mitra|keroyok/i],
  ['Apresiasi & publikasi', /apresiasi|penghargaan|award|publikasi|media|liputan|branding|pengakuan|sertifikat/i],
  ['Kesehatan, gizi & stunting', /stunting|gizi|kesehatan|posyandu|sanitasi|jamban|rumah sakit/i],
  ['Pendidikan & SDM', /pendidikan|beasiswa|sekolah|pelatihan|sdm|vokasi|keterampilan|magang/i],
  ['UMKM, ekonomi & pertanian', /umkm|usaha|ekonomi|pertanian|petani|agribisnis|pemasaran|kreatif|koperasi/i],
  ['Lingkungan, infrastruktur & bencana', /lingkungan|sampah|penghijauan|bencana|air bersih|infrastruktur|jalan|rumah tidak layak|rtlh/i],
  ['Monitoring, evaluasi & dampak', /monitoring|evaluasi|dampak|monev|keberlanjutan|indikator|terukur|laporan dampak/i],
  ['Perizinan & fasilitasi', /izin|perizinan|fasilitasi|kemudahan|birokrasi|prosedur|cepat/i]
];
CC.ASP_TEMA_SET = { DATA: CC.ASP_TEMA, TSLP: CC.ASP_TEMA_TSLP };

/* Setelan formulir: siapa pesertanya & cara menganalisis.
   instansi: OPD = daftar perangkat daerah + kecamatan · DAFTAR = daftar buatan admin (+ Lainnya) · BEBAS = peserta menulis sendiri
   analisis: DATA = indeks kesiapan + rekomendasi Walidata/Bappeda/BPS · UMUM = sebaran jawaban + tema masukan (tanpa skor) */
CC.ASP_SETELAN0 = { analisis: 'DATA', tema: 'DATA', instansi: 'OPD', daftar: [], kelompok: [], labelInstansi: '' };
CC.aspRapikanSetelan = function (s) {
  s = s && typeof s === 'object' ? s : {};
  var daftar = function (a, n) { var seen = {}; return (Array.isArray(a) ? a : String(a || '').split(/\n/)).map(function (x) { return CC.str(x, 120); }).filter(function (x) { var k = CC.norm(x); if (!x || seen[k]) return false; seen[k] = 1; return true; }).slice(0, n); };
  var o = {
    analisis: s.analisis === 'UMUM' ? 'UMUM' : 'DATA',
    tema: CC.ASP_TEMA_SET[s.tema] ? s.tema : (s.analisis === 'UMUM' ? 'TSLP' : 'DATA'),
    instansi: s.instansi === 'DAFTAR' || s.instansi === 'BEBAS' ? s.instansi : 'OPD',
    daftar: daftar(s.daftar, 300), kelompok: daftar(s.kelompok, 12), labelInstansi: CC.str(s.labelInstansi, 60)
  };
  if (o.instansi === 'DAFTAR' && !o.daftar.length) throw CC.galat('VALIDATION', 'Daftar instansi masih kosong. Tulis satu nama per baris, atau pilih "Peserta menulis sendiri".');
  return o;
};
CC.aspSetelan = function (f) { var s = {}; try { s = JSON.parse((f && f.setelan) || '{}') || {}; } catch (e) { s = {}; } try { return CC.aspRapikanSetelan(s); } catch (e) { return Object.assign({}, CC.ASP_SETELAN0); } };

/* Daftar calon anggota Forum TSLP (nama instansi saja, dari berkas PIC Calon Anggota Forum TSLP · Sheet1) */
CC.ASP_TSLP_DAFTAR = ["Himpunan Pengusaha Muda Indonesia (HIPMI) Kabupaten Kediri","Himpunan Wiraswasta Nasional Minyak dan Gas Bumi (HISWANA MIGAS) Kediri","PT Bank Mandiri Taspen","Kamar Dagang dan Industri (KADIN) Kabupaten Kediri","IWAPI (Ikatan Wanita Pengusaha Indonesia) Kabupaten Kediri","PT Gudang Garam","BNI Cabang Kediri","PT Surya Dhoho Investama (SDhI)","PT Karyadibya Mahardika (Rokok Apache)","PT BISI International Tbk","RS Toeloengrejo (HVA) Pare","PT Keong Nusantara Abadi","PT Jenggolo Maju Mapan (Roti Jordan)","PT Surya Pamenang","PT Mahatex Indonesia Jaya","JAPFA Cornfed Indonesia","IRFAI Group","PT Bank Pembangunan Daerah Jawa Timur (Bank Jatim) Cabang Pare","Otoritas Jasa Keuangan (OJK)","BTN Cabang Kediri","Nahdlatul Ulama","IDI (Ikatan Dokter Indonesia)","Bank Mandiri Cabang Kediri","PT Bank Pembangunan Daerah Jawa Timur (Bank Jatim) Cabang Kediri","BRI Cabang Kediri","BRI Cabang Pare","Bank Indonesia (BI) Kediri","PT Sekar Pamenang Group (The Hermawan Village)","Fak. Agrobisnis Universitas Islam Kadiri (UNISKA)","RS Siti Khodijah","Wisata Bukit Gandrung","Muhammadiyah","FKB (Forum Kampung Bahasa) Kampung Inggris","Jawa Pos Radar Kediri","PT Memo Kediri Sejahtera (Koran Memo)","Andika MediaNet (Radio Andika)","Ikatan Apoteker Indonesia (IAI)","Perumda Perkebunan Margomulyo","PDAM","PT BPR Panjalu Jayati (Bank Daerah)","PT BPR Artha Pamenang","PT BPR Artha Samudera Indonesia (ARSINDO)","Fave Hotel Kediri","Front One Inn","PT Paramitha Jaya Abadi (De’Pratnya Hotel)","Amaze Hotel","Marwah Resto","Pagung Agrowisata (PARI)","CV Wiwaha Sasana Mulya","Badan Pimpinan Cabang Perhimpunan Hotel dan Restoran Indonesia (BPC PHRI) Kediri Raya","CV Jodo Gurah (beras)","PT PLN (Persero) UP3 Kediri","PTPN I Regional V (Persero)","Himpunan Kerukunan Tani Indonesia (HKTI) Kabupaten Kediri","PT East West Seed Indonesia","CV Mitra Jaya Farmindo","Republik Lele","PT Agri Makmur Pertiwi","CV Sumber Pangan","Rei Komisariat Kediri","PT Kembang Jawa","PT Empat Pilar Anugerah Sejahtera - Puncu","Balaraja Sakti Nusantara - Manyaran","KSP Sentosa Makmur","KSP Koperindo Jatim","CV Agro Utama Mandiri Lestari","CV Lintas Nusa Bunga","RSUD Kabupaten Kediri","RSUD SLG","Rumah Sakit Aura Syifa"];
/* Templat siap pakai: Forum TSLP/CSR Kabupaten Kediri */
CC.aspTemplatTslp = function () {
  var q = function (k, jenis, teks, opsi, o) {
    o = o || {};
    return { id: CC.aspKode('Q'), kriteria: k, jenis: jenis, teks: teks, bantu: o.bantu || '', wajib: o.wajib !== false, pihak: '', rek: '', peran: '',
      opsi: (opsi || []).map(function (t) { var lain = /^Lainnya/.test(t); return { t: t, n: null, lain: lain }; }) };
  };
  return {
    judul: 'Forum TSLP Kabupaten Kediri ' + ((CC.APP && CC.APP.tahunDesk) || 2026) + ': Pemetaan Program & Aspirasi',
    deskripsi: 'Terima kasih atas kontribusi Bapak/Ibu bagi pembangunan Kabupaten Kediri. Jawaban dipakai untuk memetakan program CSR/TSLP dan menyiapkan bahan Dialog bersama Bupati Kediri.',
    setelan: { analisis: 'UMUM', tema: 'TSLP', instansi: 'DAFTAR', daftar: CC.ASP_TSLP_DAFTAR.slice(), labelInstansi: 'Nama perusahaan / instansi',
      kelompok: ['Perusahaan swasta', 'BUMN / BUMD', 'Perbankan / lembaga keuangan', 'Rumah sakit', 'Perguruan tinggi / akademisi', 'Media', 'Asosiasi / ormas', 'Lainnya'] },
    bagian: [
      { id: CC.aspKode('B'), judul: 'Pemetaan Pelaporan & Program', jenis: 'PILIHAN', kriteria: ['Status pelaporan', 'Bidang prioritas', 'Bentuk kolaborasi'], soal: [
        q('Status pelaporan', 'PILIHAN', 'Bagaimana status pelaporan realisasi program CSR/TSLP instansi/perusahaan Bapak/Ibu kepada Pemkab Kediri di tahun 2026?', [
          'Sudah melaporkan secara berkala/resmi.',
          'Program sudah berjalan, namun belum dilaporkan secara formal (membutuhkan panduan/kanal pelaporan).',
          'Sedang dalam tahap rekapitulasi internal untuk dilaporkan akhir tahun.',
          'Berperan sebagai mitra non-korporasi (Asosiasi/Media/Akademisi/Ormas) yang mendukung melalui kolaborasi non-dana/pendampingan.'], { bantu: 'Pilih satu.' }),
        q('Bidang prioritas', 'CENTANG', 'Bidang prioritas apa yang menjadi fokus utama program CSR/TSLP atau kontribusi instansi Bapak/Ibu saat ini?', [
          'Pendidikan, Beasiswa, & Peningkatan SDM',
          'Kesehatan, Gizi, & Penanganan Stunting',
          'Pemberdayaan UMKM, Ekonomi Kreatif, & Pertanian/Agribisnis',
          'Lingkungan Hidup, Infrastruktur Sosial, & Kebencanaan',
          'Sosial Keagamaan, Budaya, & Pariwisata',
          'Lainnya'], { bantu: 'Boleh pilih lebih dari satu.' }),
        q('Bentuk kolaborasi', 'CENTANG', 'Dalam skema Forum TSLP ke depan, bentuk kolaborasi apa yang paling relevan bagi instansi Bapak/Ibu?', [
          'Sinkronisasi dengan Pemkab Kediri: Menyelaraskan program CSR perusahaan dengan program prioritas daerah.',
          'Konsorsium / Co-Funding Antar-Perusahaan: Menggabungkan sumber daya dengan perusahaan/lembaga lain untuk proyek berdampak besar.',
          'Sinergi Lintas Ekosistem: Bermitra dengan Rumah Sakit, Perguruan Tinggi, Media, atau Asosiasi/Ormas dalam eksekusi lapangan.',
          'Pertukaran Informasi & Jejaring: Cukup membutuhkan pembaruan data kebutuhan wilayah dari Pemkab Kediri.'], { bantu: 'Boleh pilih lebih dari satu.' })
      ] },
      { id: CC.aspKode('B'), judul: 'Aspirasi & Usulan Strategis', jenis: 'ESAI', kriteria: ['Usulan untuk Pemkab Kediri', 'Ide sinergi & isu Executive Dialogue'], soal: [
        q('Usulan untuk Pemkab Kediri', 'ESAI', 'Usulan / masukan kepada Pemerintah Kabupaten Kediri: apakah ada harapan, dukungan regulasi/fasilitasi, atau kemudahan mekanisme pelaporan TSLP yang Bapak/Ibu harapkan dari Pemkab Kediri?', null, { wajib: false, bantu: 'Jawaban singkat, 1–2 kalimat.' }),
        q('Ide sinergi & isu Executive Dialogue', 'ESAI', 'Ide sinergi antar-instansi / isu untuk Executive Dialogue: apakah ada gagasan kolaborasi konkret antar-anggota Forum TSLP atau topik khusus yang ingin Bapak/Ibu angkat pada sesi Dialog bersama Bupati Kediri hari ini?', null, { wajib: false, bantu: 'Jawaban singkat.' })
      ] }
    ]
  };
};
CC.ASP_PRESET = {
  DATA: function () { var t = CC.aspTemplat(); t.setelan = Object.assign({}, CC.ASP_SETELAN0); return t; },
  TSLP: CC.aspTemplatTslp
};

/* huruf pertama kecil kecuali singkatan (KAK, SOP, SIPANDU tetap) */
CC.aspKecil = function (t) { t = String(t || ''); return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
CC.aspKode = function (p) { return p + CC.env.uuid().replace(/-/g, '').slice(0, 6).toUpperCase(); };
CC.aspSoalDariKriteria = function (kriteria, jenis) {
  var k = CC.str(kriteria, 120);
  if (jenis === 'ESAI') {
    var b = CC.ASP_BANK_ESAI.filter(function (x) { return x.re.test(k); })[0];
    return { id: CC.aspKode('Q'), kriteria: k, jenis: 'ESAI', teks: b ? b.teks : 'Bagaimana pendapat dan pengalaman Anda tentang ' + CC.aspKecil(k) + '?',
      bantu: b ? b.bantu : 'Tulis jawaban singkat dan jelas.', wajib: true, opsi: [], pihak: '', rek: '', peran: b ? b.peran : '' };
  }
  var x = CC.ASP_BANK.filter(function (y) { return y.re.test(k); })[0];
  if (x) return { id: CC.aspKode('Q'), kriteria: k, jenis: 'PILIHAN', teks: x.teks, bantu: '', wajib: true, pihak: x.pihak, rek: x.rek,
    opsi: x.opsi.map(function (o) { return { t: o[0], n: o[1] }; }) };
  return { id: CC.aspKode('Q'), kriteria: k, jenis: 'PILIHAN', teks: 'Bagaimana kondisi ' + CC.aspKecil(k) + ' di instansi Anda saat ini?', bantu: '', wajib: true, pihak: 'Instansi',
    rek: 'Perkuat ' + CC.aspKecil(k) + ' melalui pedoman teknis dan pendampingan Walidata.',
    opsi: [{ t: 'Sudah berjalan baik dan terdokumentasi', n: 3 }, { t: 'Sudah berjalan, tetapi belum terdokumentasi', n: 2 }, { t: 'Baru sebagian atau belum rutin', n: 1 }, { t: 'Belum ada', n: 0 }] };
};
/* mode 'lengkapi': soal untuk kriteria baru ditambahkan, soal kriteria yang dihapus dibuang, soal yang sudah diedit tetap.
   mode 'ulang'  : semua soal bagian ini disusun ulang dari kriteria. Soal tambahan manual (tanpa kriteria) selalu dipertahankan. */
CC.aspSusunBagian = function (b, mode) {
  var kriteria = (b.kriteria || []).map(function (k) { return CC.str(k, 120); }).filter(String), jenis = b.jenis === 'ESAI' ? 'ESAI' : 'PILIHAN';
  var lama = (b.soal || []).slice(), manual = lama.filter(function (q) { return !q.kriteria; }), hasil = [];
  kriteria.forEach(function (k) {
    var ada = mode === 'ulang' ? null : lama.filter(function (q) { return q.kriteria && CC.norm(q.kriteria) === CC.norm(k); })[0];
    hasil.push(ada || CC.aspSoalDariKriteria(k, jenis));
  });
  return Object.assign({}, b, { jenis: jenis, kriteria: kriteria, soal: hasil.concat(manual) });
};
CC.aspTemplat = function () {
  var bagian = [
    { judul: 'Tata kelola dan SDM', jenis: 'PILIHAN', kriteria: ['Status penugasan', 'SOP internal', 'Kebutuhan pelatihan'] },
    { judul: 'Proses bisnis dan SIPANDU', jenis: 'PILIHAN', kriteria: ['KAK', 'Metode pengumpulan', 'Verifikasi internal', 'Kendala jadwal', 'Pemanfaatan SIPANDU'] },
    { judul: 'Kualitas data dan prinsip SDI', jenis: 'PILIHAN', kriteria: ['Uji konsistensi', 'Metadata', 'Duplikasi', 'Klasifikasi akses', 'Bagi pakai'] },
    { judul: 'Esai aspirasi', jenis: 'ESAI', kriteria: ['Hambatan terberat', 'Rekomendasi untuk Walidata, Bappeda, dan BPS'] }
  ].map(function (b) { return CC.aspSusunBagian(Object.assign({ id: CC.aspKode('B'), soal: [] }, b), 'ulang'); });
  return { judul: 'Penjaringan Aspirasi Pengelola Data ' + ((CC.APP && CC.APP.tahunData) || 2027), deskripsi: 'Suara pengelola data menentukan arah Satu Data Kabupaten Kediri. Jawaban Anda dipakai untuk menyusun prioritas pembinaan Walidata, Bappeda, dan BPS.', bagian: bagian };
};

/* bersihkan & validasi struktur bagian dari klien */
CC.aspRapikan = function (bagian) {
  if (!Array.isArray(bagian) || !bagian.length) throw CC.galat('VALIDATION', 'Formulir harus punya minimal satu bagian.');
  if (bagian.length > CC.ASP_BATAS.bagian) throw CC.galat('VALIDATION', 'Maksimal ' + CC.ASP_BATAS.bagian + ' bagian.');
  var idQ = {}, idB = {}, total = 0;
  var out = bagian.map(function (b, i) {
    var bid = /^B[A-Z0-9]{3,10}$/.test(b.id) && !idB[b.id] ? b.id : CC.aspKode('B'); idB[bid] = 1;
    var judul = CC.str(b.judul, 120); if (!judul) throw CC.galat('VALIDATION', 'Judul bagian ' + (i + 1) + ' belum diisi.');
    var soal = (Array.isArray(b.soal) ? b.soal : []).map(function (q, j) {
      var jenis = q.jenis === 'ESAI' ? 'ESAI' : q.jenis === 'CENTANG' ? 'CENTANG' : 'PILIHAN', teks = CC.str(q.teks, CC.ASP_BATAS.teks);
      if (!teks) throw CC.galat('VALIDATION', 'Teks soal ' + (j + 1) + ' pada bagian "' + judul + '" belum diisi.');
      var qid = /^Q[A-Z0-9]{3,10}$/.test(q.id) && !idQ[q.id] ? q.id : CC.aspKode('Q'); idQ[qid] = 1;
      var o = { id: qid, kriteria: CC.str(q.kriteria, 120), jenis: jenis, teks: teks, bantu: CC.str(q.bantu, 240), wajib: q.wajib !== false, pihak: CC.ASP_PIHAK.indexOf(q.pihak) >= 0 ? q.pihak : '', rek: CC.str(q.rek, 300), opsi: [], peran: '' };
      if (jenis !== 'ESAI') {
        o.opsi = (Array.isArray(q.opsi) ? q.opsi : []).map(function (x) {
          var n = jenis === 'CENTANG' || x.n === null || x.n === '' || x.n === undefined ? null : Math.round(Number(x.n));
          var r = { t: CC.str(x.t, 160), n: n === null || isNaN(n) ? null : Math.max(0, Math.min(3, n)) };
          if (x.lain === true) r.lain = true;
          return r;
        }).filter(function (x) { return x.t; });
        if (o.opsi.length < 2) throw CC.galat('VALIDATION', 'Soal "' + teks.slice(0, 50) + '" perlu minimal 2 pilihan jawaban.');
        if (o.opsi.length > CC.ASP_BATAS.opsi) throw CC.galat('VALIDATION', 'Maksimal ' + CC.ASP_BATAS.opsi + ' pilihan per soal.');
      } else o.peran = q.peran === 'HAMBATAN' || q.peran === 'REKOMENDASI' ? q.peran : ((CC.ASP_BANK_ESAI.filter(function (x) { return x.re.test(o.kriteria + ' ' + teks); })[0] || {}).peran || '');
      return o;
    });
    total += soal.length;
    return { id: bid, judul: judul, jenis: b.jenis === 'ESAI' ? 'ESAI' : 'PILIHAN', kriteria: (Array.isArray(b.kriteria) ? b.kriteria : []).map(function (k) { return CC.str(k, 120); }).filter(String).slice(0, 15), soal: soal };
  });
  if (!total) throw CC.galat('VALIDATION', 'Formulir belum punya soal. Isi kriteria lalu tekan Susun soal otomatis.');
  if (total > CC.ASP_BATAS.soal) throw CC.galat('VALIDATION', 'Maksimal ' + CC.ASP_BATAS.soal + ' soal per formulir.');
  return out;
};

/* ---------- baca tabel */
CC.aspForm = function (id) { var f = CC.env.db.get('ASPIRASI_FORM', id); return f && f.status !== 'ARSIP' ? f : null; };
CC.aspBagian = function (f) { try { var b = JSON.parse(f.bagian || '[]'); return Array.isArray(b) ? b : []; } catch (e) { return []; } };
CC.aspSoal = function (bagian) {
  var out = [], no = 0;
  bagian.forEach(function (b, i) { b.soal.forEach(function (q) { no++; out.push(Object.assign({ no: no, bagian: i, id_bagian: b.id }, q)); }); });
  return out;
};
CC.aspJawaban = function (idForm) {
  return CC.env.db.all('ASPIRASI_JAWAB').filter(function (r) { return r.id_form === idForm && r.dihapus !== 'YA'; }).map(function (r) {
    var j = {}; try { j = JSON.parse(r.jawaban || '{}') || {}; } catch (e) { j = {}; }
    return { id: r.id, nama: r.nama, kode: r.kode_opd, lain: r.instansi_lain, jabatan: r.jabatan, kel: r.kelompok || '', j: j, waktu: r.diperbarui || r.waktu, masuk: r.waktu };
  });
};
CC.aspMenit = function (bagian) { var s = CC.aspSoal(bagian), pg = s.filter(function (q) { return q.jenis !== 'ESAI'; }).length; return Math.max(2, Math.round(pg * 0.4 + (s.length - pg) * 1.5 + 1)); };
CC.aspRingkas = function (f, n) {
  var b = CC.aspBagian(f), s = CC.aspSoal(b), st = CC.aspSetelan(f);
  return { id: f.id, mode: st.analisis, instansiMode: st.instansi, judul: f.judul, deskripsi: f.deskripsi, tanggal: f.tanggal, status: f.status, token: f.token, dibuat: f.dibuat, oleh: f.oleh, diperbarui: f.diperbarui,
    jumlah: n === undefined ? CC.aspJawaban(f.id).length : n, bagianN: b.length, pg: s.filter(function (q) { return q.jenis !== 'ESAI'; }).length, esai: s.filter(function (q) { return q.jenis === 'ESAI'; }).length, menit: CC.aspMenit(b) };
};
CC.aspByToken = function (t) {
  t = CC.str(t, 64);
  if (!/^[A-Za-z0-9]{16,64}$/.test(t)) return null;
  return CC.env.db.all('ASPIRASI_FORM').filter(function (f) { return f.status !== 'ARSIP' && CC.samaAman(f.token, t); })[0] || null;
};
CC.aspInstansi = function (kode, lain) {
  if (kode === 'LAINNYA') return { nama: lain || 'Instansi lain', singkatan: lain || 'Lainnya', grup: 'LAIN' };
  var o = CC.env.db.get('OPD', kode) || {};
  return { nama: o.nama || kode, singkatan: o.singkatan || kode, grup: CC.isKec(kode) ? 'KEC' : 'OPD' };
};
CC.aspKategori = function (v) { return v === null ? '' : v >= 80 ? 'Baik' : v >= 60 ? 'Cukup' : v >= 40 ? 'Perlu penguatan' : 'Kritis'; };

/* ---------- hitung statistik (dipakai pantau langsung & kesimpulan) */
CC.aspHitung = function (f, rows) {
  var bagian = CC.aspBagian(f), soal = CC.aspSoal(bagian), now = CC.env.now().getTime(), st = CC.aspSetelan(f);
  var hs = soal.map(function (q) {
    var o = { id: q.id, no: q.no, bagian: q.bagian, jenis: q.jenis, teks: q.teks, kriteria: q.kriteria, pendek: q.kriteria || q.teks.slice(0, 60), pihak: q.pihak, rek: q.rek, peran: q.peran, n: 0, indeks: null };
    if (q.jenis !== 'ESAI') {
      o.opsi = q.opsi.map(function (x) { return { t: x.t, n: q.jenis === 'CENTANG' ? null : x.n, jml: 0, lain: !!x.lain }; }); o.dinilai = q.jenis === 'PILIHAN' && q.opsi.some(function (x) { return x.n !== null; });
      var jml = 0, skor = 0, nskor = 0; o.isianLain = [];
      rows.forEach(function (r) {
        var v = r.j[q.id]; if (v === undefined || v === null || v === '') return;
        var arr = (Array.isArray(v) ? v : [v]).map(Number).filter(function (i) { return o.opsi[i]; }); if (!arr.length) return;
        jml++;
        arr.forEach(function (i) { var op = o.opsi[i]; op.jml++; if (q.jenis === 'PILIHAN' && op.n !== null) { skor += op.n; nskor++; } if (op.lain && r.j[q.id + '_l']) o.isianLain.push(CC.str(r.j[q.id + '_l'], 160)); });
      });
      o.n = jml; o.indeks = nskor ? Math.round(skor / nskor / 3 * 100) : null;
      o.opsi.forEach(function (x) { x.persen = jml ? Math.round(x.jml / jml * 100) : 0; });
      var dom = o.opsi.slice().sort(function (a, b) { return b.jml - a.jml; })[0]; o.dominan = dom && dom.jml ? dom : null;
    } else {
      o.isian = rows.map(function (r) { return { t: CC.str(r.j[q.id], CC.ASP_BATAS.esai), w: r.waktu, k: r.kode, l: r.lain }; }).filter(function (x) { return x.t.length >= 3; });
      o.n = o.isian.length;
    }
    return o;
  });
  var hb = bagian.map(function (b, i) {
    var qs = hs.filter(function (q) { return q.bagian === i; }), nilai = qs.filter(function (q) { return q.indeks !== null; });
    var no = qs.length ? (qs[0].no === qs[qs.length - 1].no ? String(qs[0].no) : qs[0].no + '–' + qs[qs.length - 1].no) : '';
    var idx = nilai.length ? Math.round(nilai.reduce(function (a, q) { return a + q.indeks; }, 0) / nilai.length) : null;
    return { id: b.id, judul: b.judul, jenis: b.jenis, kriteria: b.kriteria, no: no, soal: qs.length, indeks: idx, kategori: CC.aspKategori(idx) };
  });
  var dinilai = hs.filter(function (q) { return q.indeks !== null; });
  var indeks = dinilai.length ? Math.round(dinilai.reduce(function (a, q) { return a + q.indeks; }, 0) / dinilai.length) : null;
  var unit = {}, grup = { OPD: 0, KEC: 0, LAIN: 0 };
  rows.forEach(function (r) { var k = r.kode === 'LAINNYA' ? 'L:' + CC.norm(r.lain) : r.kode; if (!unit[k]) { unit[k] = 1; grup[CC.aspInstansi(r.kode).grup]++; } });
  var semua = CC.opdSemua(), totOpd = semua.filter(function (o) { return !CC.isKec(o.kode); }).length, totKec = semua.length - totOpd;
  /* aliran per menit (60 menit terakhir) untuk grafik denyut */
  var denyut = []; for (var m = 0; m < 30; m++) denyut.push(0);
  rows.forEach(function (r) { var t = Date.parse(String(r.masuk).replace(' ', 'T') + '+07:00'); if (isNaN(t)) return; var idx2 = 29 - Math.floor((now - t) / 120000); if (idx2 >= 0 && idx2 < 30) denyut[idx2]++; });
  var kel = st.kelompok.map(function (l) { var n = rows.filter(function (r) { return r.kel === l; }).length; return { l: l, n: n, persen: rows.length ? Math.round(n / rows.length * 100) : 0 }; });
  return { mode: st.analisis, instansiMode: st.instansi, kel: kel, bagian: hb, soal: hs, indeks: indeks, kategori: CC.aspKategori(indeks), total: rows.length, unit: Object.keys(unit).length, grup: grup, totOpd: totOpd, totKec: totKec, denyut: denyut };
};

/* ---------- analisis teks esai */
CC.aspTema = function (isian) {
  var n = isian.length;
  return CC.ASP_TEMA.map(function (t) {
    var cocok = isian.filter(function (x) { return t[1].test(x.t); });
    return { label: t[0], n: cocok.length, persen: n ? Math.round(cocok.length / n * 100) : 0, contoh: CC.aspKutip(cocok, 2) };
  }).filter(function (t) { return t.n; }).sort(function (a, b) { return b.n - a.n; });
};
CC.aspKata = function (isian, maks) {
  var hit = {};
  isian.forEach(function (x) {
    var ada = {};
    CC.norm(x.t).replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).forEach(function (w) {
      if (w.length < 4 || /^\d+$/.test(w) || CC.ASP_HENTI.indexOf(w) >= 0 || ada[w]) return;
      ada[w] = 1; hit[w] = (hit[w] || 0) + 1;
    });
  });
  return Object.keys(hit).map(function (w) { return [w, hit[w]]; }).filter(function (x) { return x[1] > 1 || isian.length < 6; })
    .sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, maks || 24);
};
/* kutipan representatif: panjang wajar, tanpa duplikat, tanpa identitas pengisi */
CC.aspKutip = function (isian, maks) {
  var seen = {}, out = [];
  isian.slice().sort(function (a, b) { var pa = Math.abs(a.t.length - 140), pb = Math.abs(b.t.length - 140); return pa - pb; }).forEach(function (x) {
    if (out.length >= maks) return;
    var k = CC.norm(x.t).replace(/[^a-z]/g, '').slice(0, 40); if (!k || seen[k]) return; seen[k] = 1;
    out.push(x.t.length > 280 ? x.t.slice(0, 277).replace(/\s+\S*$/, '') + '…' : x.t);
  });
  return out;
};

/* ringkas teks pilihan panjang: "Sinkronisasi dengan Pemkab Kediri: Menyelaraskan…" → "Sinkronisasi dengan Pemkab Kediri" */
CC.aspPendekOpsi = function (t) { t = String(t || '').replace(/\.$/, ''); var i = t.indexOf(':'); if (i >= 8 && i <= 70) return t.slice(0, i);
  if (t.length > 80) { var tanpa = t.replace(/\s*\([^)]*\)/g, '').trim(); if (tanpa.length >= 15) t = tanpa; } return t.length > 80 ? t.slice(0, 77).replace(/\s+\S*$/, '') + '…' : t; };
CC.aspKesimpulanUmum = function (f, rows, h) {
  var st = CC.aspSetelan(f), tema = CC.ASP_TEMA_SET[st.tema] || CC.ASP_TEMA_TSLP, pctS = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
  var temaDari = function (isian) { var n = isian.length; return tema.map(function (t) { var c = isian.filter(function (x) { return t[1].test(x.t); }); return { label: t[0], n: c.length, persen: n ? Math.round(c.length / n * 100) : 0, contoh: CC.aspKutip(c, 2) }; }).filter(function (t) { return t.n; }).sort(function (a, b) { return b.n - a.n; }); };
  var pg = h.soal.filter(function (q) { return q.jenis !== 'ESAI'; }), esai = h.soal.filter(function (q) { return q.jenis === 'ESAI'; });
  var narasi = [];
  if (!h.total) narasi.push('Belum ada jawaban yang masuk. Kesimpulan akan tersusun otomatis begitu peserta mulai mengisi.');
  else {
    var kelIsi = h.kel.filter(function (k) { return k.n; }).sort(function (a, b) { return b.n - a.n; });
    narasi.push('Sebanyak ' + h.total + ' responden dari ' + h.unit + ' perusahaan/instansi mengisi formulir' + (kelIsi.length ? ', terdiri atas ' + kelIsi.map(function (k) { return CC.aspKecil(k.l) + ' (' + k.n + ')'; }).join(', ') : '') + '.');
    pg.forEach(function (q) {
      if (!q.n) return;
      var urut = q.opsi.filter(function (x) { return x.jml; }).sort(function (a, b) { return b.jml - a.jml; });
      if (!urut.length) return;
      var kal = q.pendek + ': ';
      if (q.jenis === 'CENTANG') {
        kal += 'paling banyak dipilih "' + CC.aspPendekOpsi(urut[0].t) + '" (' + pctS(urut[0].jml, q.n) + '% responden)';
        var ikut = urut.slice(1, 3).filter(function (x) { return pctS(x.jml, q.n) >= 20; });
        if (ikut.length) kal += ', disusul ' + ikut.map(function (x) { return '"' + CC.aspPendekOpsi(x.t) + '" (' + pctS(x.jml, q.n) + '%)'; }).join(' dan ');
      } else {
        kal += pctS(urut[0].jml, q.n) + '% responden memilih "' + CC.aspPendekOpsi(urut[0].t) + '"';
        if (urut[1] && pctS(urut[1].jml, q.n) >= 20) kal += ', sedangkan ' + pctS(urut[1].jml, q.n) + '% memilih "' + CC.aspPendekOpsi(urut[1].t) + '"';
      }
      if (q.isianLain.length) kal += '. Isian lainnya: ' + CC.aspKutip(q.isianLain.map(function (t) { return { t: t }; }), 4).join('; ');
      narasi.push(kal + '.');
    });
    esai.forEach(function (q) {
      if (!q.n) return;
      var tm = temaDari(q.isian);
      narasi.push(q.pendek + ' (' + q.n + ' responden menulis): ' + (tm.length ? 'paling sering menyangkut ' + tm.slice(0, 3).map(function (t) { return CC.aspKecil(t.label) + ' (' + t.n + ')'; }).join(', ') + '.' : 'masukan beragam; lihat kutipan di bawah.'));
    });
  }
  var lihat = {}, peserta = [];
  rows.slice().sort(function (a, b) { return String(a.masuk).localeCompare(String(b.masuk)); }).forEach(function (r) { var nm = CC.aspInstansi(r.kode, r.lain).nama, k = CC.norm(nm); if (lihat[k]) return; lihat[k] = 1; peserta.push({ nama: nm, kel: r.kel || '' }); });
  var semuaIsian = [].concat.apply([], esai.map(function (q) { return q.isian; }));
  return {
    mode: 'UMUM', form: CC.aspRingkas(f, rows.length), dibuat: CC.ts(), total: h.total, unit: h.unit, kel: h.kel, narasi: narasi, indeks: null,
    soal: pg.map(function (q) { return { id: q.id, no: q.no, jenis: q.jenis, teks: q.teks, pendek: q.pendek, n: q.n, opsi: q.opsi.map(function (x) { return { t: x.t, pendek: CC.aspPendekOpsi(x.t), jml: x.jml, persen: q.n ? Math.round(x.jml / q.n * 100) : 0, lain: x.lain }; }), lain: CC.aspKutip(q.isianLain.map(function (t) { return { t: t }; }), 20) }; }),
    esai: esai.map(function (q) { return { id: q.id, no: q.no, teks: q.teks, pendek: q.pendek, n: q.n, tema: temaDari(q.isian), kutipan: CC.aspKutip(q.isian, 8), kata: CC.aspKata(q.isian, 18) }; }),
    kata: CC.aspKata(semuaIsian, 30), peserta: peserta
  };
};
CC.aspKesimpulan = function (f, rows) {
  var h = CC.aspHitung(f, rows);
  if (h.mode === 'UMUM') return CC.aspKesimpulanUmum(f, rows, h);
  var pg = h.soal.filter(function (q) { return q.jenis !== 'ESAI'; }), esai = h.soal.filter(function (q) { return q.jenis === 'ESAI'; });
  var dinilai = pg.filter(function (q) { return q.indeks !== null && q.n; }).sort(function (a, b) { return a.indeks - b.indeks; });
  var bagNilai = h.bagian.filter(function (b) { return b.indeks !== null; }).slice().sort(function (a, b) { return b.indeks - a.indeks; });
  var hamb = esai.filter(function (q) { return q.peran === 'HAMBATAN'; }), reks = esai.filter(function (q) { return q.peran === 'REKOMENDASI'; }), lain = esai.filter(function (q) { return !q.peran; });
  var isianH = [].concat.apply([], hamb.map(function (q) { return q.isian; })), isianR = [].concat.apply([], reks.map(function (q) { return q.isian; }));
  var isianSemua = [].concat.apply([], esai.map(function (q) { return q.isian; }));
  var tema = CC.aspTema(isianH.length ? isianH : isianSemua);
  /* rekomendasi per pihak: aturan dari soal berskor rendah + suara peserta */
  var rek = {}; CC.ASP_PIHAK.forEach(function (p) { rek[p] = { aturan: [], suara: [], n: 0 }; });
  dinilai.filter(function (q) { return q.indeks < 70; }).forEach(function (q) { var p = rek[q.pihak] ? q.pihak : 'Instansi'; if (q.rek) rek[p].aturan.push({ teks: q.rek, dasar: q.pendek, indeks: q.indeks }); });
  var utama = function (t) { var best = '', pos = 1e9; Object.keys(CC.ASP_PIHAK_RE).forEach(function (p) { var m = t.search(CC.ASP_PIHAK_RE[p]); if (m >= 0 && m < pos) { pos = m; best = p; } }); return best; };
  Object.keys(CC.ASP_PIHAK_RE).forEach(function (p) {
    rek[p].n = isianR.filter(function (x) { return CC.ASP_PIHAK_RE[p].test(x.t); }).length;              // semua yang menyebut pihak ini
    rek[p].suara = CC.aspKutip(isianR.filter(function (x) { return utama(x.t) === p; }), 3);              // kutipan: pihak yang disebut paling awal
  });
  CC.ASP_PIHAK.forEach(function (p) { rek[p].aturan = rek[p].aturan.sort(function (a, b) { return a.indeks - b.indeks; }).slice(0, 3); });
  var umum = isianR.filter(function (x) { return !Object.keys(CC.ASP_PIHAK_RE).some(function (p) { return CC.ASP_PIHAK_RE[p].test(x.t); }); });
  rek.Instansi.suara = CC.aspKutip(umum, 3); rek.Instansi.n = umum.length;
  var prioritas = dinilai.filter(function (q) { return q.indeks < 70 && q.rek; }).slice(0, 5).map(function (q) {
    var lemah = q.opsi.filter(function (x) { return x.n !== null && x.n <= 1; }).reduce(function (a, x) { return a + x.jml; }, 0);
    return { teks: q.rek, pihak: q.pihak || 'Instansi', dasar: q.pendek, indeks: q.indeks, persenLemah: q.n ? Math.round(lemah / q.n * 100) : 0 };
  });
  /* narasi otomatis */
  var narasi = [], pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
  if (!h.total) narasi.push('Belum ada jawaban yang masuk. Kesimpulan akan tersusun otomatis begitu peserta mulai mengisi.');
  else {
    narasi.push('Sebanyak ' + h.total + ' pengelola data dari ' + h.unit + ' instansi mengisi penjaringan aspirasi (' + h.grup.OPD + ' perangkat daerah' + (h.grup.KEC ? ', ' + h.grup.KEC + ' kecamatan' : '') + (h.grup.LAIN ? ', ' + h.grup.LAIN + ' instansi lain' : '') + ').' +
      (h.indeks !== null ? ' Indeks kesiapan pengelolaan data secara umum ' + h.indeks + ' dari 100, kategori ' + h.kategori.toLowerCase() + '.' : ''));
    if (bagNilai.length > 1) {
      var kuat = bagNilai[0], lemahB = bagNilai[bagNilai.length - 1];
      var qk = pg.filter(function (q) { return q.bagian === h.bagian.indexOf(kuat) && q.indeks !== null && q.n; }).sort(function (a, b) { return b.indeks - a.indeks; })[0];
      var ql = pg.filter(function (q) { return q.bagian === h.bagian.indexOf(lemahB) && q.indeks !== null && q.n; }).sort(function (a, b) { return a.indeks - b.indeks; })[0];
      var kal = 'Aspek terkuat adalah ' + CC.aspKecil(kuat.judul) + ' (indeks ' + kuat.indeks + ')';
      if (qk && qk.dominan) kal += ', terutama ' + CC.aspKecil(qk.pendek) + ': ' + qk.dominan.persen + '% menjawab "' + qk.dominan.t + '"';
      kal += '. Aspek yang paling perlu diperkuat adalah ' + CC.aspKecil(lemahB.judul) + ' (indeks ' + lemahB.indeks + ')';
      if (ql) { var buruk = ql.opsi.filter(function (x) { return x.n !== null && x.n <= 1; }), jb = buruk.reduce(function (a, x) { return a + x.jml; }, 0); kal += jb ? '; ' + pct(jb, ql.n) + '% responden masih berada pada kondisi "' + buruk.map(function (x) { return x.t; }).join('" atau "') + '" untuk ' + CC.aspKecil(ql.pendek) : ''; }
      narasi.push(kal + '.');
    } else if (bagNilai.length === 1) narasi.push('Indeks bagian ' + CC.aspKecil(bagNilai[0].judul) + ' adalah ' + bagNilai[0].indeks + ' (' + bagNilai[0].kategori.toLowerCase() + ').');
    var desk = pg.filter(function (q) { return q.indeks === null && q.dominan; });
    desk.forEach(function (q) { narasi.push(q.pendek + ': pilihan terbanyak "' + q.dominan.t + '" (' + q.dominan.persen + '% dari ' + q.n + ' jawaban).'); });
    if (tema.length) narasi.push('Hambatan yang paling sering disebut: ' + tema.slice(0, 3).map(function (t) { return CC.aspKecil(t.label) + ' (' + t.persen + '%)'; }).join(', ') + '.');
    var sasaran = Object.keys(CC.ASP_PIHAK_RE).filter(function (p) { return rek[p].n; }).sort(function (a, b) { return rek[b].n - rek[a].n; });
    if (sasaran.length) narasi.push('Rekomendasi peserta paling banyak ditujukan kepada ' + sasaran.map(function (p) { return CC.ASP_PIHAK_LABEL[p] + ' (' + rek[p].n + ')'; }).join(', ') + '.');
    if (prioritas.length) narasi.push('Tindak lanjut prioritas: ' + prioritas.slice(0, 3).map(function (p) { return CC.aspKecil(p.teks.replace(/\.$/, '')); }).join('; ') + '.');
  }
  var ikut = {}; rows.forEach(function (r) { ikut[r.kode] = 1; });
  var belum = CC.opdSemua().filter(function (o) { return !ikut[o.kode]; }).map(function (o) { return { kode: o.kode, singkatan: o.singkatan || o.kode, kec: CC.isKec(o.kode) }; });
  return {
    form: CC.aspRingkas(f, rows.length), dibuat: CC.ts(), total: h.total, unit: h.unit, grup: h.grup, totOpd: h.totOpd, totKec: h.totKec, indeks: h.indeks, kategori: h.kategori,
    bagian: h.bagian, soal: pg.map(function (q) { return { id: q.id, no: q.no, bagian: q.bagian, teks: q.teks, pendek: q.pendek, n: q.n, indeks: q.indeks, kategori: CC.aspKategori(q.indeks), opsi: q.opsi, dominan: q.dominan }; }),
    esai: esai.map(function (q) { return { id: q.id, no: q.no, teks: q.teks, pendek: q.pendek, peran: q.peran, n: q.n, kutipan: CC.aspKutip(q.isian, 6), kata: CC.aspKata(q.isian, 18) }; }),
    tema: tema, kata: CC.aspKata(isianSemua, 30), narasi: narasi, prioritas: prioritas, rekomendasi: rek, pihakLabel: CC.ASP_PIHAK_LABEL,
    kuat: dinilai.slice().reverse().slice(0, 3).map(function (q) { return { no: q.no, pendek: q.pendek, indeks: q.indeks }; }), lemah: dinilai.slice(0, 3).map(function (q) { return { no: q.no, pendek: q.pendek, indeks: q.indeks }; }),
    belum: belum, lainUmum: lain.length
  };
};

/* ---------- Super Admin: kelola formulir */
CC.A['asp.list'] = { peran: R_ADMIN, fn: function () {
  var hit = {};
  CC.env.db.all('ASPIRASI_JAWAB').forEach(function (r) { if (r.dihapus !== 'YA') hit[r.id_form] = (hit[r.id_form] || 0) + 1; });
  return CC.env.db.all('ASPIRASI_FORM').filter(function (f) { return f.status !== 'ARSIP'; }).map(function (f) { return CC.aspRingkas(f, hit[f.id] || 0); })
    .sort(function (a, b) { return String(b.dibuat).localeCompare(String(a.dibuat)); });
}};
CC.A['asp.get'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var f = CC.aspForm(p.id); if (!f) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  var o = CC.aspRingkas(f); o.bagian = CC.aspBagian(f); o.setelan = CC.aspSetelan(f); return o;
}};
CC.A['asp.templat'] = { peran: R_ADMIN, fn: function (ctx, p) { return (CC.ASP_PRESET[p && p.preset] || CC.ASP_PRESET.DATA)(); } };
CC.A['asp.susun'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var b = Array.isArray(p.bagian) ? p.bagian : [];
  if (b.length > CC.ASP_BATAS.bagian) throw CC.galat('VALIDATION', 'Maksimal ' + CC.ASP_BATAS.bagian + ' bagian.');
  return { bagian: b.map(function (x) { return CC.aspSusunBagian({ id: x.id || CC.aspKode('B'), judul: CC.str(x.judul, 120), jenis: x.jenis, kriteria: x.kriteria, soal: Array.isArray(x.soal) ? x.soal : [] }, p.mode === 'ulang' ? 'ulang' : 'lengkapi'); }) };
}};
CC.A['asp.simpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var judul = CC.str(p.judul, 160), f = {};
  if (judul.length < 3) f.judul = 'Tulis judul formulir.';
  var tgl = CC.str(p.tanggal || CC.tgl(), 10); if (!CC.validTanggal(tgl)) f.tanggal = 'Format tanggal tidak valid.';
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  var lama = p.id ? CC.aspForm(p.id) : null;
  if (p.id && !lama) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  var tpl = !lama && !p.bagian ? (CC.ASP_PRESET[p.preset] || CC.ASP_PRESET.DATA)() : null;
  var bagian = p.bagian ? CC.aspRapikan(p.bagian) : lama ? CC.aspBagian(lama) : CC.aspRapikan(tpl.bagian);
  var setelan = p.setelan ? CC.aspRapikanSetelan(p.setelan) : lama ? CC.aspSetelan(lama) : CC.aspRapikanSetelan(tpl.setelan);
  var desk = p.deskripsi !== undefined ? CC.str(p.deskripsi, 600) : tpl ? tpl.deskripsi : '';
  var ts = CC.ts(), patch = { judul: judul, deskripsi: desk, tanggal: tgl, bagian: JSON.stringify(bagian), setelan: JSON.stringify(setelan), diperbarui: ts }, id;
  if (lama) { id = lama.id; CC.env.db.update('ASPIRASI_FORM', id, patch); }
  else {
    id = CC.id('ASP');
    CC.env.db.insert('ASPIRASI_FORM', [Object.assign({ id: id, token: CC.env.sandiAcak(24), status: 'BUKA', dibuat: ts, oleh: ctx.user.nama, tutup_ts: '', dihapus: '' }, patch)]);
  }
  CC.log(ctx, 'asp.simpan', 'ASPIRASI_FORM', id, '', (lama ? 'Mengubah' : 'Membuat') + ' formulir aspirasi "' + judul + '"');
  var o = CC.aspRingkas(CC.env.db.get('ASPIRASI_FORM', id)); o.bagian = bagian; o.setelan = setelan; return { form: o };
}};
CC.A['asp.status'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var f = CC.aspForm(p.id); if (!f) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  var patch = { diperbarui: CC.ts() }, ket;
  if (p.aksi === 'BUKA') { patch.status = 'BUKA'; patch.tutup_ts = ''; ket = 'Membuka'; }
  else if (p.aksi === 'TUTUP') { patch.status = 'TUTUP'; patch.tutup_ts = CC.ts(); ket = 'Menutup'; }
  else if (p.aksi === 'QR_BARU') { patch.token = CC.env.sandiAcak(24); ket = 'Mengganti QR'; }
  else if (p.aksi === 'ARSIP') { patch.status = 'ARSIP'; patch.dihapus = 'YA'; ket = 'Menghapus'; }
  else throw CC.galat('VALIDATION', 'Aksi tidak dikenal.');
  CC.env.db.update('ASPIRASI_FORM', f.id, patch);
  CC.log(ctx, 'asp.status', 'ASPIRASI_FORM', f.id, '', ket + ' formulir aspirasi "' + f.judul + '"');
  return p.aksi === 'ARSIP' ? { id: f.id, arsip: true } : { form: CC.aspRingkas(CC.env.db.get('ASPIRASI_FORM', f.id)) };
}};
CC.A['asp.pantau'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var f = CC.aspForm(p.id); if (!f) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  var rows = CC.aspJawaban(f.id), h = CC.aspHitung(f, rows);
  var feed = []; h.soal.filter(function (q) { return q.jenis === 'ESAI'; }).forEach(function (q) { q.isian.forEach(function (x) { feed.push({ t: x.t.length > 220 ? x.t.slice(0, 217).replace(/\s+\S*$/, '') + '…' : x.t, w: x.w, no: q.no, pendek: q.pendek }); }); });
  feed.sort(function (a, b) { return String(b.w).localeCompare(String(a.w)); });
  var terbaru = rows.slice().sort(function (a, b) { return String(b.masuk).localeCompare(String(a.masuk)); }).slice(0, 8).map(function (r) { var i = CC.aspInstansi(r.kode, r.lain); return { id: r.id, instansi: i.singkatan, grup: i.grup, w: r.masuk }; });
  h.soal.forEach(function (q) { delete q.isian; delete q.rek; delete q.isianLain; });
  return { form: CC.aspRingkas(f, rows.length), mode: h.mode, instansiMode: h.instansiMode, kel: h.kel, total: h.total, unit: h.unit, grup: h.grup, totOpd: h.totOpd, totKec: h.totKec, indeks: h.indeks, kategori: h.kategori,
    bagian: h.bagian, soal: h.soal, denyut: h.denyut, feed: feed.slice(0, 12), terbaru: terbaru, terakhir: terbaru.length ? terbaru[0].w : '', ts: CC.ts() };
}};
CC.A['asp.kesimpulan'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var f = CC.aspForm(p.id); if (!f) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  return CC.aspKesimpulan(f, CC.aspJawaban(f.id));
}};
CC.A['asp.jawaban'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var f = CC.aspForm(p.id); if (!f) throw CC.galat('NOT_FOUND', 'Formulir tidak ditemukan.');
  var soal = CC.aspSoal(CC.aspBagian(f));
  return { form: CC.aspRingkas(f), setelan: CC.aspSetelan(f), soal: soal.map(function (q) { return { id: q.id, no: q.no, jenis: q.jenis, teks: q.teks, opsi: (q.opsi || []).map(function (x) { return x.t; }) }; }),
    rows: CC.aspJawaban(f.id).sort(function (a, b) { return String(b.masuk).localeCompare(String(a.masuk)); }).map(function (r) {
      var i = CC.aspInstansi(r.kode, r.lain); return { id: r.id, nama: r.nama, jabatan: r.jabatan, kel: r.kel, kode: r.kode, instansi: i.nama, singkatan: i.singkatan, grup: i.grup, waktu: r.masuk, diubah: r.waktu !== r.masuk ? r.waktu : '', j: r.j };
    }) };
}};
CC.A['asp.hapusJawaban'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var r = CC.env.db.get('ASPIRASI_JAWAB', p.id); if (!r || r.dihapus === 'YA') throw CC.galat('NOT_FOUND', 'Jawaban tidak ditemukan.');
  CC.env.db.update('ASPIRASI_JAWAB', r.id, { dihapus: 'YA', diperbarui: CC.ts() });
  CC.log(ctx, 'asp.hapusJawaban', 'ASPIRASI_JAWAB', r.id, r.kode_opd, 'Menghapus jawaban aspirasi ' + r.nama);
  return { id: r.id };
}};

/* ---------- Publik: formulir lewat QR (tanpa login) */
CC.A['asp.form'] = { publik: true, fn: function (ctx, p) {
  var f = CC.aspByToken(p.t);
  if (!f) throw CC.galat('NOT_FOUND', 'Tautan formulir tidak berlaku. Pindai ulang QR yang ditampilkan panitia.');
  var st = CC.aspSetelan(f);
  var bagian = CC.aspBagian(f).map(function (b) { return { id: b.id, judul: b.judul, jenis: b.jenis, kriteria: b.kriteria, soal: b.soal.map(function (q) { var lain = []; (q.opsi || []).forEach(function (x, i) { if (x.lain) lain.push(i); }); return { id: q.id, jenis: q.jenis, teks: q.teks, bantu: q.bantu, wajib: q.wajib, opsi: (q.opsi || []).map(function (x) { return x.t; }), lain: lain }; }) }; });
  return { form: { id: f.id, judul: f.judul, deskripsi: f.deskripsi, tanggal: f.tanggal, terbuka: f.status === 'BUKA', menit: CC.aspMenit(CC.aspBagian(f)) }, bagian: bagian,
    peserta: { instansi: st.instansi, daftar: st.instansi === 'DAFTAR' ? st.daftar : [], kelompok: st.kelompok, labelInstansi: st.labelInstansi },
    instansi: st.instansi === 'OPD' ? CC.opdSemua().map(function (o) { return { kode: o.kode, nama: o.nama, singkatan: o.singkatan, kec: CC.isKec(o.kode) }; }) : [], penyelenggara: CC.setting('NAMA_INSTANSI') };
}};
CC.A['asp.isi'] = { publik: true, tulis: true, fn: function (ctx, p) {
  var f = CC.aspByToken(p.t);
  if (!f) throw CC.galat('NOT_FOUND', 'Tautan formulir tidak berlaku. Pindai ulang QR yang ditampilkan panitia.');
  if (f.status !== 'BUKA') throw CC.galat('CONFLICT', 'Formulir "' + f.judul + '" sudah ditutup. Terima kasih atas partisipasi Anda.');
  var st = CC.aspSetelan(f), fl = {}, nama = CC.str(p.nama, 120), kode = CC.str(p.opd, 40), lain = CC.str(p.instansi_lain, 120), jab = CC.str(p.jabatan, 120), kel = CC.str(p.kelompok, 120);
  if (st.instansi !== 'OPD') { kode = 'LAINNYA'; if (lain.length < 2) fl.instansi_lain = 'Tulis nama ' + (CC.aspKecil(st.labelInstansi) || 'instansi') + '.'; }
  if (st.kelompok.length) { var kk = st.kelompok.filter(function (x) { return CC.norm(x) === CC.norm(kel); })[0]; if (kk) kel = kk; else fl.kelompok = 'Pilih kelompok.'; } else kel = '';
  var perangkat = /^[A-Za-z0-9-]{8,64}$/.test(String(p.perangkat || '')) ? String(p.perangkat) : '';
  if (nama.length < 3) fl.nama = 'Tulis nama Anda.';
  if (st.instansi === 'OPD') { if (kode === 'LAINNYA') { if (lain.length < 3) fl.instansi_lain = 'Tulis nama instansi.'; } else if (!CC.opdByKode(kode)) fl.opd = 'Pilih instansi.'; }
  var soal = CC.aspSoal(CC.aspBagian(f)), jw = p.jawaban && typeof p.jawaban === 'object' ? p.jawaban : {}, bersih = {}, kurang = [];
  soal.forEach(function (q) {
    var v = jw[q.id];
    if (q.jenis === 'PILIHAN' || q.jenis === 'CENTANG') {
      var pilih = (Array.isArray(v) ? v : v === '' || v === null || v === undefined ? [] : [v]).map(function (x) { return Math.round(Number(x)); })
        .filter(function (x, k, a) { return x >= 0 && x < q.opsi.length && a.indexOf(x) === k; });
      if (q.jenis === 'PILIHAN') pilih = pilih.slice(0, 1);
      if (!pilih.length) { if (q.wajib) kurang.push(q.no); return; }
      var tl = CC.str(jw[q.id + '_l'], 160), pakaiLain = pilih.some(function (x) { return q.opsi[x].lain; });
      if (pakaiLain && tl.length < 2) { kurang.push(q.no + ' (isian lainnya)'); return; }
      bersih[q.id] = q.jenis === 'PILIHAN' ? pilih[0] : pilih.sort(function (a, b) { return a - b; });
      if (pakaiLain) bersih[q.id + '_l'] = tl;
    } else {
      var t = CC.str(v, CC.ASP_BATAS.esai);
      if (t.length >= 3) bersih[q.id] = t; else if (q.wajib) kurang.push(q.no);
    }
  });
  if (kurang.length) fl._soal = 'Soal nomor ' + kurang.join(', ') + ' belum dijawab.';
  if (Object.keys(fl).length) throw CC.galat('VALIDATION', fl._soal && Object.keys(fl).length === 1 ? fl._soal : 'Periksa isian.', fl);
  var kunciT = 'aspt_' + (perangkat || kode + CC.norm(nama)), ts0 = CC.env.kv.get(kunciT);
  if (ts0 && CC.env.now().getTime() - ts0 < 4000) throw CC.galat('RATE_LIMIT', 'Jawaban baru saja terkirim. Tunggu beberapa detik.');
  CC.env.kv.put(kunciT, CC.env.now().getTime(), 60);
  var semua = CC.env.db.all('ASPIRASI_JAWAB').filter(function (r) { return r.id_form === f.id && r.dihapus !== 'YA'; });
  var lama = (perangkat && semua.filter(function (r) { return r.perangkat === perangkat; })[0]) || semua.filter(function (r) { return r.kode_opd === kode && CC.normNama(r.nama) === CC.normNama(nama) && (kode !== 'LAINNYA' || CC.norm(r.instansi_lain) === CC.norm(lain)); })[0];
  var ts = CC.ts(), patch = { nama: nama, kode_opd: kode, instansi_lain: kode === 'LAINNYA' ? lain : '', jabatan: jab, kelompok: kel, jawaban: JSON.stringify(bersih), diperbarui: ts };
  if (perangkat) patch.perangkat = perangkat;
  var id;
  if (lama) { id = lama.id; CC.env.db.update('ASPIRASI_JAWAB', id, patch); }
  else { id = CC.id('ASJ'); CC.env.db.insert('ASPIRASI_JAWAB', [Object.assign({ id: id, id_form: f.id, perangkat: perangkat, waktu: ts, dihapus: '' }, patch)]); }
  return { ref: id, ulang: !!lama, judul: f.judul };
}};

/* ===== Logika_Epss.gs ===== */
/* Logika_Epss.gs · Evaluasi Penyelenggaraan Statistik Sektoral (EPSS): kerangka 38 indikator, penilaian per lokus, rekap, bukti dukung, catatan & koordinasi */
/* Kerangka EPSS: 5 domain, 19 aspek, 38 indikator beserta bobot, penjelasan, dan 5 pilihan tingkat kematangan (sheet "LKE Penilaian") */
CC.EPSS_KERANGKA = [{"no":1,"nama":"Prinsip SDI","bobot":0.28,"aspek":[{"kode":101,"nama":"Standar Data Statistik","bobot":0.25,"ind":[{"kode":10101,"nama":"Tingkat Kematangan Penerapan Standar Data Statistik (SDS)","bobot":1,"penjelasan":"- Standar Data Statistik adalah standar yang mendasari data statistik yang terdiri dari lima komponen yaitu konsep, definisi, klasifikasi, ukuran, dan satuan sesuai Peraturan Presiden Nomor 39 Tahun 2019 tentang Satu Data Indonesia.\n- Data yang dihasilkan produsen data harus memenuhi standar data.\n- Standar data statistik yang berlaku lintas Instansi Pusat dan/atau Instansi Daerah ditetapkan oleh BPS.\n- Standar data statistik yang pemanfaatannya ditujukan untuk memenuhi kebutuhan instansi sesuai tugas dan fungsinya (tidak lintas Instansi Pusat dan/atau Instansi Daerah) dapat ditetapkan oleh Menteri atau Kepala Instansi Pusat.\n- Petunjuk teknis mengenai pengusulan dan penetapan standar data statistik diatur melalui Peraturan BPS Nomor 4 Tahun 2020 tentang Petunjuk Teknis Standar Data Statistik.\n- Kumpulan standar data statistik yang telah ditetapkan BPS pada tahun 2021 merujuk pada Peraturan BPS Nomor 4 Tahun 2021 tentang Standar Data Statistik Nasional.","level":["Penerapan SDS belum dilakukan oleh seluruh Produsen Data","Penerapan SDS telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penerapan SDS telah dilakukan berdasarkan kaidah yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penerapan SDS telah dilakukan reviu dan evaluasi secara berkala","Penerapan SDS telah dilakukan pemutakhiran oleh Produsen Data bersama Walidata dalam rangka peningkatan kualitas"]}]},{"kode":102,"nama":"Metadata Statistik","bobot":0.25,"ind":[{"kode":10201,"nama":"Tingkat Kematangan Penerapan Metadata Statistik","bobot":1,"penjelasan":"- Metadata adalah informasi dalam bentuk struktur dan format yang baku untuk menggambarkan data, menjelaskan data, serta memudahkan pencarian, penggunaan, dan pengelolaan informasi data.\n- Data yang dihasilkan Produsen Data harus memiliki Metadata.\n- Metadata disusun oleh Produsen Data dan disampaikan ke Walidata untuk dilakukan pemeriksaan sebelum disebarluaskan.\n- Metadata statistik dilaporkan ke BPS sesuai dengan Peraturan BPS Nomor 5 Tahun 2020 tentang Petunjuk Teknis Metadata Statistik.\n- Metadata statistik mencakup metadata kegiatan, metadata variabel, dan metadata indikator statistik.\n- Metadata kegiatan statistik adalah sekumpulan atribut informasi yang memberikan gambaran/dokumentasi dari penyelenggaraan kegiatan statistik.\n- Metadata variabel adalah sekumpulan atribut informasi yang memberikan gambaran/dokumentasi dari penyusunan suatu variabel, standar ukuran dan satuan yang digunakan, aturan pengisian, bentuk pertanyaan yang digunakan, dan informasi lain yang mendukung dasar pemilihan suatu variabel dalam kegiatan statistik.·\n- Metadata indikator adalah sekumpulan atribut informasi yang memberikan gambaran/dokumentasi dasar terbentuknya suatu indikator dalam upaya memberikan pemahaman dan penggunaan secara tepat dari suatu indikator.","level":["Penerapan Metadata Statistik belum dilakukan oleh seluruh Produsen Data","Penerapan Metadata Statistik telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penerapan Metadata Statistik telah dilakukan berdasarkan kaidah yang berlaku untuk seluruh Produsen Data","Penerapan Metadata Statistik telah dilakukan reviu dan evaluasi secara berkala","Penerapan Metadata Statistik telah dilakukan pemutakhiran oleh Produsen Data bersama Walidata dalam rangka peningkatan kualitas"]}]},{"kode":103,"nama":"Interoperabilitas Data","bobot":0.25,"ind":[{"kode":10301,"nama":"Tingkat Kematangan Penerapan Interoperabilitas Data","bobot":1,"penjelasan":"- Interoperabilitas data adalah kemampuan data untuk dibagi pakaikan antar sistem elektronik yang saling berinteraksi.\n- Interoperabilitas data terpenuhi jika data memenuhi dua kaidah yakni:\n  (1) konsisten dalam sintak/bentuk, struktur/skema/komposisi penyajian, dan semantik/artikulasi keterbacaan;\n  (2) disimpan dalam format terbuka yang dapat dibaca sistem elektronik.","level":["Penerapan Interoperabilitas Data belum dilakukan oleh seluruh Produsen Data","Penerapan Interoperabilitas Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penerapan Interoperabilitas Data antar unit kerja/perangkat daerah di Instansi Pusat/Pemerintah Daerah telah dilakukan berdasarkan kaidah yang berlaku untuk seluruh Produsen Data","Penerapan Interoperabilitas Data antar Instansi Pusat/Pemerintah Daerah telah dilakukan reviu dan evaluasi secara berkala","Penerapan Interoperabilitas Data telah dilakukan pemutakhiran oleh Walidata dalam rangka peningkatan kualitas"]}]},{"kode":104,"nama":"Kode Referensi dan/atau Data Induk","bobot":0.25,"ind":[{"kode":10401,"nama":"Tingkat Kematangan Penerapan Kode Referensi","bobot":1,"penjelasan":"- Kode Referensi adalah tanda berisi karakter yang mengandung atau menggambarkan makna, maksud, atau norma tertentu sebagai rujukan identitas data yang bersifat unik.\n- Data Induk adalah data yang merepresentasikan objek dalam proses bisnis pemerintah yang ditetapkan sesuai dengan ketentuan dalam Peraturan Presiden tentang Satu Data Indonesia untuk digunakan bersama.\n- Data yang dihasilkan oleh Produsen Data pada implementasi Satu Data Indonesia harus menggunakan Kode Referensi dan/atau Data Induk yang dibahas dan disepakati pada Forum Satu Data Indonesia.","level":["Penerapan Kode Referensi belum dilakukan oleh seluruh Produsen Data","Penerapan Kode Referensi telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penerapan Kode Referensi berdasarkan kaidah yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penerapan Kode Referensi telah dilakukan reviu dan evaluasi secara berkala","Penerapan Kode Referensi telah dilakukan pemutakhiran berdasarkan kesepakatan Forum Satu Data Indonesia"]}]}]},{"no":2,"nama":"Kualitas Data","bobot":0.24,"aspek":[{"kode":201,"nama":"Relevansi","bobot":0.21,"ind":[{"kode":20101,"nama":"Tingkat Kematangan Relevansi Data Terhadap Pengguna","bobot":0.6,"penjelasan":"- Pengguna adalah pengambil manfaat dari data/informasi statistik yang disediakan Instansi Pusat dan Pemerintah Daerah beserta kebutuhan pengguna yang beragam.\n- Identifikasi Pengguna adalah prosedur untuk mengidentifikasi pengguna, serta berkonsultasi dengan mereka mengenai konten program kerja statistik. Identifikasi sangat penting untuk mengetahui secara komprehensif sejauh mana data/informasi statistik yang disediakan oleh Instansi Pusat dan Pemerintah Daerah dapat bermanfaat bagi para pengguna.\n- Relevansi data mencerminkan sejauh mana data/informasi statistik yang disediakan dapat memenuhi kebutuhan dan bermanfaat bagi para pengguna. Relevansi mencakup tiga komponen penting yaitu kelengkapan, kebutuhan pengguna, dan kepuasan pengguna.","level":["Relevansi Data terhadap Pengguna belum diidentifikasi oleh seluruh Produsen Data","Relevansi Data terhadap Pengguna telah diidentifikasi oleh setiap Produsen Data sesuai standarnya masing-masing","Relevansi Data terhadap Pengguna telah diidentifikasi berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Relevansi Data terhadap Pengguna telah dilakukan reviu dan evaluasi secara berkala","Relevansi Data terhadap Pengguna telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":20102,"nama":"Tingkat Kematangan Proses Identifikasi Kebutuhan Data","bobot":0.4,"penjelasan":"- Relevansi data mencerminkan sejauh mana data/informasi statistik yang disediakan dapat memenuhi kebutuhan dan bermanfaat bagi para pengguna. Relevansi mencakup tiga komponen penting yaitu kelengkapan, kebutuhan pengguna, dan kepuasan pengguna.\n- Tingkat Kematangan Proses Identifikasi Kebutuhan Data mencakup aktivitas berikut: \n   -Menyediakan aturan atau ketentuan formal untuk mengindentifikasi kebutuhan data \n   -Konsultasi dan koordinasi dengan stakeholder dan pengguna utama untuk meninjau konten program statistik\n   -Menganalisis masukan untuk memahami dan mengidentifikasi kebutuhan data \n   -Mengumpulkan dan menganalisis kebutuhan data statistik untuk meningkatkan output statistik","level":["Proses Identifikasi Kebutuhan Data belum dilakukan oleh seluruh Produsen Data","Proses Identifikasi Kebutuhan Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Proses Identifikasi Kebutuhan Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Proses Identifikasi Kebutuhan Data telah dilakukan reviu dan evaluasi secara berkala","Proses Identifikasi Kebutuhan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":202,"nama":"Akurasi","bobot":0.16,"ind":[{"kode":20201,"nama":"Tingkat Kematangan Penilaian Akurasi Data","bobot":1,"penjelasan":"- Akurasi merujuk kepada kemampuan data/informasi dalam menjelaskan fenomena secara tepat.\n- Tingkat Kematangan Proses Penilaian Akurasi Data mencakup aktivitas berikut: \n   -Mengembangkan dan mengelola sistem untuk menilai dan memvalidasi sumber data, integrasi data, dan output statistik \n   -Pemeriksaan data secara sistematis dan berkala  \n   -Membandingkan data dengan data-data dari sumber lainnya secara berkala \n   -Output statistik dibandingkan dengan informasi lainnya agar dapat diperiksa validitasnya","level":["Penilaian Akurasi Data belum dilakukan oleh seluruh Produsen Data","Penilaian Akurasi Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penilaian Akurasi Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penilaian Akurasi Data telah dilakukan reviu dan evaluasi secara berkala","Penilaian Akurasi Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":203,"nama":"Aktualitas & Ketepatan Waktu","bobot":0.21,"ind":[{"kode":20301,"nama":"Tingkat Kematangan Penjaminan Aktualitas Data","bobot":0.5,"penjelasan":"- Keaktualan Data/Informasi atau timeliness dilihat dari seberapa lama jeda waktu antara tanggal referensi atau akhir periode data sampai dengan data/informasi tersebut dirilis kepada pengguna, semakin pendek jeda waktu maka data/informasi semakin aktual. Keaktualan data/informasi statistik yang dihasilkan Instansi Pusat dan Pemerintah Daerah sesuai dengan standar internasional ataupun target lain yang relevan.\n- Tingkat Kematangan Tingkat Kematangan  Pemantauan  Ketepatan Waktu  Diseminasi mencakup aktivitas berikut:\n   -Menyesuaikan dengan target/kebutuhan timeliness yang relevan (seperti kebutuhan yang berkaitan dengan Agenda SDGs) \n   -Penetapan target timeliness perlu mempertimbangkan dimensi lainnya (misalnya akurasi, biaya, dan beban responden) \n   -Monitoring terhadap perbedaan dengan target timeliness nasional/internasional. Jika target tidak terpenuhi, maka perlu diambil tindakan untuk memastikan kesesuaiannya","level":["Penjaminan Aktualitas Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Aktualitas Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Aktualitas Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Aktualitas Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Aktualitas Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":20302,"nama":"Tingkat Kematangan Pemantauan Ketepatan Waktu Diseminasi","bobot":0.5,"penjelasan":"- Ketepatan waktu diseminasi data/Informasi atau punctuality dilihat dari apakah diseminasi data/informasi statistik oleh Instansi Pusat dan Pemerintah Daerah sudah sesuai dengan jadwal yang direncanakan (kalender rilis). Jadwal rilis tersebut harus diumumkan kepada pengguna data.\n- Tingkat Kematangan Proses Pemantauan Ketepatan Waktu Diseminasi Data/Informasi yang mencakup aktivitas berikut: \n   -Pengukuran tingkat ketepatan waktu berdasarkan kalender rilis yang ada \n   -Finalisasi kalender rilis harus dilakukan setidaknya 3 bulan sebelum statistik atau publikasi yang relevan dirilis \n   -Informasi tentang ketepatan waktu dari statistik yang dirilis tersedia untuk pengguna","level":["Pemantauan Ketepatan Waktu Diseminasi belum dilakukan oleh seluruh Produsen Data","Pemantauan Ketepatan Waktu Diseminasi telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Pemantauan Ketepatan Waktu Diseminasi telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Pemantauan Ketepatan Waktu Diseminasi telah dilakukan reviu dan evaluasi secara berkala","Pemantauan Ketepatan Waktu Diseminasi telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":204,"nama":"Aksesibilitas","bobot":0.21,"ind":[{"kode":20401,"nama":"Tingkat Kematangan Ketersediaan Data untuk Pengguna Data","bobot":0.34,"penjelasan":"- Ketersediaan data untuk pengguna data adalah mengupayakan tersedianya data statistik untuk bisa dilihat, digunakan dan dimanfaatkan oleh pengguna data secara terbuka untuk berbagai kebutuhan seperti perencanaan pembangunan, monitoring dan evaluasi, penelitian dan tujuan lain yang membutuhkan statistik sebagai pendukung.\n- Tingkat Kematangan Ketersediaan Data untuk Pengguna Data yang mencakup aktivitas berikut: \n   -Menyajikan statistik dengan jelas dan mudah dimengerti \n   -Menyediakan panduan/penjelasan yang mendeskripsikan konten yang disajikan untuk memudahkan dalam menginterpretasikan data statistik  \n   -Mempublikasikan statistik secara terbuka untuk digunakan dan disebarluaskan secara gratis dengan mencantumkan sumbernya sebagai referensi/daftar pustaka \n   -Menyediakan program pelatihan dan pengembangan SDM mengenai penulisan topik terkait statistik (untuk siaran pers, sorotan publikasi, atau teks penjelasan lainnya) \n   -Mengarsipkan statistik yang diterbitkan","level":["Penjaminan Ketersediaan Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Ketersediaan Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Ketersediaan Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Ketersediaan Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Ketersediaan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":20402,"nama":"Tingkat Kematangan Akses Media Penyebarluasan Data","bobot":0.33,"penjelasan":"- Media penyebarluasan data adalah penggunaan teknologi informasi dan komunikasi modern untuk memfasilitasi kemudahan akses pengguna data terhadap data/informasi statistik.\n- Akses terhadap media penyebarluasan data mencakup aktivitas berikut:\n   -Mengatur kemudahan akses terhadap media penyebarluasan data statistik untuk pengguna data\n   -Mengatur keamanan akses pengguna data terhadap media penyebarluasan data\n   -Memfasilitasi kemudahan akses untuk penyebarluasan data statistik kembali oleh media atau pengguna data","level":["Penjaminan Akses Media Penyebarluasan Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Akses Media Penyebarluasan Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Akses Media Penyebarluasan Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Akses Media Penyebarluasan Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Akses Media Penyebarluasan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":20403,"nama":"Tingkat Kematangan Penyediaan Format Data","bobot":0.33,"penjelasan":"- Penyediaan format data ditujukan untuk memberikan kemudahan kepada pengguna agar dapat mengekstrak data dan memfasilitasi kemudahan akses pengguna data terhadap data/informasi statistik.\n- Tingkat Kematangan Penyediaan Format Data yang mencakup aktivitas berikut: \n   -Mengatur kemudahan akses terhadap data statistik yang efisien dan teratur (pertimbangan antara aksesibilitas dan kerahasiaan, solusi teknis untuk akses ke data anonim, perjanjian dengan pengguna, dsb) \n   -Memberikan kemudahan kepada pengguna agar dapat mengekstrak data dari database statistik melalui public interface dalam format yang paling sesuai dan umum (xlsx, csv, html, dll.) \n   -Memberikan akses data statistik melalui interface dalam bentuk aplikasi pemrograman","level":["Penjaminan Penyediaan Format Data yang beragam belum dilakukan oleh seluruh Produsen Data","Penjaminan Penyediaan Format Data yang beragam telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Penyediaan Format Data yang beragam telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Penyediaan Format Data yang beragam telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Penyediaan Format Data yang beragam telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":205,"nama":"Keterbandingan & Konsistensi","bobot":0.21,"ind":[{"kode":20501,"nama":"Tingkat Kematangan Keterbandingan Data","bobot":0.5,"penjelasan":"- Keterbandingan data statistik bertujuan untuk keterbandingan data antar waktu dan antar wilayah geografis.\n- Tingkat Kematangan Keterbandingan Data Statistik yang mencakup aktivitas berikut: \n   -Menyediakan series data statistik yang dihasilkan agar dapat dibandingkan antar waktu\n   -Menyelenggarakan kegiatan statistik yang telah berpedoman kepada konsep, standar dan metode yang berlaku secara universal dan memiliki standar nasional \n   -Perubahan metode kompilasi data secara jelas diidentifikasi, dijelaskan dan dianalisis untuk memfasilitasi interpretasi hasil. \n   -Melakukan penilaian konsistensi internal (antar wilayah), perbandingan dari waktu ke waktu, dan perbandingan dengan statistik lain yang terkait.  \n   -Melakukan penilaian terhadap pengaruh perubahan metodologi pada estimasi akhir dan menyediakan informasi bagi pengguna mengenai perubahan tersebut. \n   -Menjelaskan perbedaan antar wilayah geografis atau perbedaan di tingkat nasional karena perbedaan konsep atau metodologi.","level":["Penjaminan Keterbandingan Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Keterbandingan Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Keterbandingan Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Keterbandingan Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Keterbandingan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":20502,"nama":"Tingkat Kematangan Konsistensi Statistik","bobot":0.5,"penjelasan":"- Konsistensi data internal, intrasektoral dan lintas sektoral bertujuan untuk memastikan bahwa data/informasi yang didiseminasikan dapat digabungkan dan digunakan secara bersama, termasuk data dari berbagai sumber yang berbeda.\n- Tingkat Kematangan Proses Penjaminan Konsistensi Data Internal, Intrasektoral dan Lintas Sektoral yang mencakup aktivitas berikut: \n   -Memastikan dan memantau bahwa output yang dihasilkan konsisten secara internal  \n   -Mengembangkan prosedur dan pedoman untuk memastikan bahwa hasil dari berbagai sumber yang berbeda dapat digabungkan.  \n   -Sebelum program statistik atau statistik baru dirilis, dilakukan analisis hubungan konseptual dan metodologis dengan statistik yang telah ada","level":["Penjaminan Konsistensi Statistik belum dilakukan oleh seluruh Produsen Data","Penjaminan Konsistensi Statistik telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Konsistensi Statistik telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Konsistensi Statistik telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Konsistensi Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]}]},{"no":3,"nama":"Proses Bisnis Statistik","bobot":0.19,"aspek":[{"kode":301,"nama":"Perencanaan Data","bobot":0.32,"ind":[{"kode":30101,"nama":"Tingkat Kematangan Pendefinisian Kebutuhan Statistik","bobot":0.33,"penjelasan":"- Kebutuhan statistik menunjukkan bagaimana statistik dibutuhkan oleh berbagai pihak baik internal maupun eksternal.\n- Pendefinisian kebutuhan statistik adalah proses untuk menentukan kebutuhan data berdasarkan tujuan yang ingin dicapai.","level":["Pendefinisian Kebutuhan Statistik belum dilakukan oleh seluruh Produsen Data","Pendefinisian Kebutuhan Statistik telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Pendefinisian Kebutuhan Statistik telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Pendefinisian Kebutuhan Statistik telah dilakukan reviu dan evaluasi secara berkala","Pendefinisian Kebutuhan Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":30102,"nama":"Tingkat Kematangan Desain Statistik","bobot":0.33,"penjelasan":"- Salah satu tahapan penyelenggaraan kegiatan statistik adalah membuat rancangan/desain kegiatan statistik yang antara lain mencakup metodologi sampling, cara pengumpulan data, variabel yang digunakan, dan lain-lain. Metodologi yang digunakan harus konsisten dengan standar Internasional, pedoman, best practices, serta direviu dan direvisi secara berkala sesuai kebutuhan.","level":["Penerapan Desain Statistik belum dilakukan oleh seluruh Produsen Data","Penerapan Desain Statistik telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penerapan Desain Statistik telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penerapan Desain Statistik telah dilakukan reviu dan evaluasi secara berkala","Penerapan Desain Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":30103,"nama":"Tingkat Kematangan Penyiapan Instrumen","bobot":0.34,"penjelasan":"- Penyiapan instrumen adalah tahap pembangunan dan pengujian segala instrumen yang sudah dirancang. Pengujian instrumen dapat dilakukan pada wilayah yang lebih kecil untuk menentukan apakah instrument yang sudah dibangun sudah cukup baik untuk digunakan","level":["Penyiapan Instrumen belum dilakukan oleh seluruh Produsen Data","Penyiapan Instrumen telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penyiapan Instrumen telah dilakukan berdasarkan prosedur baku yang telah ditetapkan dan berlaku untuk seluruh Produsen Data","Penyiapan Instrumen telah dilakukan reviu dan evaluasi secara berkala","Penyiapan Instrumen telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":302,"nama":"Pengumpulan Data","bobot":0.26,"ind":[{"kode":30201,"nama":"Tingkat Kematangan Proses Pengumpulan Data / Akuisisi Data","bobot":1,"penjelasan":"- Tahap Pengumpulan data/akuisisi data merupakan tahapan kegiatan mencari data/informasi di lapangan atau akuisisi dari sumber lain yang dilakukan pada proses stastistik","level":["Pengumpulan Data / Akuisisi Data belum dilakukan oleh seluruh Produsen Data","Pengumpulan Data / Akuisisi Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Pengumpulan Data / Akuisisi Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Pengumpulan Data / Akuisisi Data telah dilakukan reviu dan evaluasi secara berkala","Pengumpulan Data / Akuisisi Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":303,"nama":"Pemeriksaan Data","bobot":0.21,"ind":[{"kode":30301,"nama":"Tingkat Kematangan Pengolahan Data","bobot":0.5,"penjelasan":"- Tahap pengolahan data adalah tahapan kegiatan dimana data yang sudah dikumpulkan dilakukan proses pengolahan untuk menghasilkan data statistik yang dibutuhkan.","level":["Pengolahan Data belum dilakukan oleh seluruh Produsen Data","Pengolahan Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Pengolahan Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Pengolahan Data telah dilakukan reviu dan evaluasi secara berkala","Pengolahan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":30302,"nama":"Tingkat Kematangan Analisis Data","bobot":0.5,"penjelasan":"- Tahap analisis data tahapan kegiatan yang dilakukan untuk menganalisis data yang dihasilkan dari proses statistik.","level":["Proses Analisis Data belum dilakukan oleh seluruh Produsen Data","Proses Analisis Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Proses Analisis Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Proses Analisis Data telah dilakukan reviu dan evaluasi secara berkala","Proses Analisis Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":304,"nama":"Penyebarluasan Data","bobot":0.21,"ind":[{"kode":30401,"nama":"Tingkat Kematangan Diseminasi Data","bobot":1,"penjelasan":"- Tahap diseminasi data adalah suatu kegiatan penyebaran informasi yang ditunjukan kepada kelompok target atau individu agar mereka memperoleh informasi, timbul kesadaran, menerima, mengubah perilaku sasaran, dan akhirnya mampu memanfaatkan informasi tersebut.","level":["Proses Diseminasi Data belum dilakukan oleh Walidata","Proses Diseminasi Data telah dilakukan oleh Walidata sesuai standar masing-masing Produsen Data","Proses Diseminasi Data telah dilakukan oleh Walidata berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Proses Diseminasi Data telah dilakukan reviu dan evaluasi secara berkala","Proses Diseminasi Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]}]},{"no":4,"nama":"Kelembagaan","bobot":0.17,"aspek":[{"kode":401,"nama":"Profesionalitas","bobot":0.35,"ind":[{"kode":40101,"nama":"Tingkat Kematangan Penjaminan Transparansi Informasi Statistik","bobot":0.25,"penjelasan":"- Penjaminan Transparansi Informasi Statistik adalah aktivitas yang dilakukan untuk menetapkan hak pengguna data dalam memanfaatkan data statistik.\n- Instansi penyelenggara kegiatan statistik tersebut wajib memberikan kesempatan yang sama kepada masyarakat untuk mengetahui dan memperoleh manfaat dari statistik yang tersedia sesuai dengan ketentuan yang berlaku.","level":["Penjaminan Transparansi Informasi Statistik bagi Pengguna Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Transparansi Informasi Statistik bagi Pengguna Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Transparansi Informasi Statistik bagi Pengguna Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Transparansi Informasi Statistik bagi Pengguna Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Transparansi Informasi Statistik bagi Pengguna Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40102,"nama":"Tingkat Kematangan Penjaminan Netralitas dan Obyektivitas terhadap penggunaan Sumber Data Metodologi","bobot":0.25,"penjelasan":"- Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi bertujuan menjamin data/informasi yang dihasilkan objektif sesuai dengan keilmuan statistik, dengan rujukan atau standar nasional dan internasional, serta mempertimbangkan efisiensi dan efektivitas.","level":["Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi belum dilakukan oleh seluruh Produsen Data","Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Netralitas dan Obyektivitas terhadap Penggunaan Sumber Data dan Metodologi telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40103,"nama":"Tingkat Kematangan Penjaminan Kualitas Data","bobot":0.25,"penjelasan":"- Penjaminan Kualitas Data dilakukan dalam rangka memberikan informasi kualitas data kepada pengguna agar dapat memanfaat secara optimal.","level":["Penjaminan Kualitas Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Kualitas Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Kualitas Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Kualitas Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Kualitas Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40104,"nama":"Tingkat Kematangan Penjaminan Konfidensialitas Data","bobot":0.25,"penjelasan":"- Penjaminan Konfidensialitas Data dilakukan dalam rangka menjamin kerahasiaan data individu agar tidak disalahgunakan oleh pihak yang tidak bertanggungjawab.\n- Setiap instansi penyelenggara statistikharus menjamin terjaga dan terlindunginya privasi dari sumber/penyedia data.\n- Data dan sumber data harus dijaga kerahasiaannya, tidak boleh diakses oleh pengguna yang tidak berhak dan hanya digunakan untuk keperluan statistik.\n- Suatu statistik dianggap tidak memenuhi prinsip keamanan dan kerahasiaan ketika suatu unit statistik dapat diidentifikasi (baik secara langsung atau tidak langsung) sehingga terbuka informasi individu dari sumber data.","level":["Penjaminan Konfidensialitas Data belum dilakukan oleh seluruh Produsen Data","Penjaminan Konfidensialitas Data telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Penjaminan Konfidensialitas Data telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Penjaminan Konfidensialitas Data telah dilakukan reviu dan evaluasi secara berkala","Penjaminan Konfidensialitas Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":402,"nama":"SDM yang Memadai dan Kapabel","bobot":0.3,"ind":[{"kode":40201,"nama":"Tingkat Kematangan Penerapan Kompetensi Sumber Daya Manusia Bidang Statistik","bobot":0.5,"penjelasan":"- Penerapan Kompetensi Sumber Daya Manusia Bidang Statistik adalah upaya penggunaan sumber daya manusia yang tersedia baik dari segi kualitas maupun kuantitasnya untuk melaksanakan kegiatan statistik, mulai dari pengembangan, produksi, dan diseminasi statistik","level":["Pemenuhan Kompetensi Sumber Daya Manusia Bidang Statistik belum dilakukan oleh seluruh Produsen Data","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Statistik telah dilakukan oleh setiap Produsen Data sesuai dengan perencanaan","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Statistik telah dilakukan seluruhnya yaitu kompetensi di bidang proses bisnis penyelenggaraan statistik sektoral","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Statistik telah dilakukan peningkatan, penilaian, reviu, dan evaluasi secara berkala","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40202,"nama":"Tingkat Kematangan Penerapan Kompetensi Sumber Daya Manusia Bidang Manajemen Data","bobot":0.5,"penjelasan":"- Penerapan Kompetensi Sumber Daya Manusia Bidang Manajemen Data adalah upaya penggunaan sumber daya manusia yang tersedia baik dari segi kualitas maupun kuantitasnya untuk melaksanakan kegiatan manajemen data.·       \n- Manajemen data adalah proses pengelolaan data mencakup perencanaan, pengumpulan, pemeriksaan, dan penyebarluasan yang dilakukan secara efektif dan efisien sehingga diperoleh data yang akurat, mutakhir, dan terintegrasi.·       \n- Manajemen data akan memastikan seluruh data secara aktual, akurat, aman dan juga tersedia untuk semua pihak yang memiliki kepentingan. Kegiatan ini dilakukan agar bisa mengumpulkan, menyimpan dan juga menggunakan data secara aman, hemat biaya dan juga lebih efisien.·       \n- Manajemen data mampu membantu dan juga memaksimalkan penggunaan data dalam batas kebijakan dan juga regulasi yang nantinya bisa digunakan untuk mengambil kebijakan secara tepat.","level":["Pemenuhan Kompetensi Sumber Daya Manusia Bidang Manajemen Data belum dilakukan oleh seluruh Produsen Data","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Manajemen Data telah dilakukan oleh setiap Produsen Data sesuai dengan perencanaan","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Manajemen Data telah dilakukan seluruhnya yaitu kompetensi di bidang proses bisnis penyelenggaraan statistik sektoral","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Manajemen Data telah dilakukan peningkatan, penilaian, reviu, dan evaluasi secara berkala","Pemenuhan Kompetensi Sumber Daya Manusia Bidang Manajemen Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":403,"nama":"Pengorganisasian Statistik","bobot":0.35,"ind":[{"kode":40301,"nama":"Tingkat Kematangan Kolaborasi Penyelenggaraan Kegiatan Statistik","bobot":0.25,"penjelasan":"- Perangkat kerja Kolaborasi Kegiatan Statistik Instansi Pusat dan Pemerintah Daerah adalah sekelompok orang/perangkat yang tergabung dalam kelompok/tim dengan tugas mengkoordinasikan kegiatan statistik yang diperoleh dari berbagai tingkatan, termasuk lintas lokasi dan sektoral.\n- Kolaborasi penyelenggaraan kegiatan statistik diperlukan agar pelaksanaan kegiatan statistik dapat berjalan secara terstruktur secara formal dan dituangkan dalam dokumen resmi","level":["Kolaborasi antar unit kerja / perangkat daerah di Instansi Pusat / Pemerintah Daerah dalam penyelenggaraan kegiatan statistik belum dilaksanakan","Kolaborasi antar unit kerja / perangkat daerah di Instansi Pusat / Pemerintah Daerah dalam penyelenggaraan kegiatan statistik telah dilaksanakan","Kolaborasi antar unit kerja / perangkat daerah di Instansi Pusat / Pemerintah Daerah dalam penyelenggaraan kegiatan statistik telah dilaksanakan oleh tim yang dibentuk secara formal","Kolaborasi antar unit kerja / perangkat daerah di Instansi Pusat / Pemerintah Daerah dalam penyelenggaraan kegiatan statistik telah dikoordinasikan oleh menteri / kepala lembaga / kepala daerah serta dilakukan reviu dan evaluasi secara berkala","Kolaborasi antar unit kerja / perangkat daerah di Instansi Pusat / Pemerintah Daerah dalam penyelenggaraan kegiatan statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40302,"nama":"Tingkat Kematangan Penyelenggaraan Forum Satu Data","bobot":0.25,"penjelasan":"- Walidata adalah satu unit di tingkat Kementerian, Lembaga, Instansi Pemerintah Daerah Provinsi dan Kabupaten/Kota (KLD) yang bertugas melakukan kegiatan pengumpulan, pemeliharaan dan pemutakhiran data serta melakukan pertukaran dan penyebar luasan data.\n- Walidata Pendukung adalah unit kerja pada Perangkat KLD yang membantu tugas Walidata·\n- Forum Satu Data Indonesia adalah wadah komunikasi dan koordinasi Instansi Pusat dan/atau Instansi Daerah untuk penyelenggaraan Satu Data Indonesia.","level":["Walidata / walidata pendukung belum terlibat dalam Forum Satu Data Indonesia","Walidata / Walidata pendukung telah terlibat dalam Forum Satu Data Indonesia sesuai dengan rencana aksi Forum Satu Data Indonesia","Walidata / Walidata pendukung telah melaksanakan rencana aksi yang ditetapkan/disepakati dalam Forum Satu Data Indonesia","Walidata / Walidata pendukung telah melaksanakan rencana aksi yang ditetapkan/disepakati dalam Forum Satu Data Indonesia dan berkolaborasi dengan Walidata lain atau Pembina Data Statistik","Walidata / Walidata pendukung telah menindaklanjuti hasil reviu dan evaluasi"]},{"kode":40303,"nama":"Tingkat Kematangan Kolaborasi dengan Pembina Data Statistik","bobot":0.25,"penjelasan":"- Tingkat Kematangan Kolaborasi Statistik dengan Pembina Data Statistik bertujuan untuk meningkatkan kualitas tata kelola manajemen dan proses produksi statistik sektoral","level":["Kolaborasi pembangunan/pengembangan data dengan Pembina Data Statistik belum dilakukan","Kolaborasi pembangunan/pengembangan data dengan Pembina Data Statisik telah dilakukan secara informal","Kolaborasi pembangunan/pengembangan data dengan Pembina Data Statistik telah dilakukan secara formal","Kolaborasi pembangunan/pengembangan data dengan Pembina Data Statistik telah dilakukan reviu dan evaluasi secara berkala","Kolaborasi pembangunan/pengembangan data dengan Pembina Data Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":40304,"nama":"Tingkat Kematangan Penyelenggaraan Pelaksanaan Tugas Sebagai Wali Data","bobot":0.25,"penjelasan":"- Walidata adalah unit pada Instansi Pusat dan Instansi Daerah yang melaksanakan kegiatan pengumpulan, pemeriksaan, dan pengelolaan data yang disampaikan oleh Produsen Data, serta menyebarluaskan Data (Perpres No 39 Tahun 2019).","level":["Walidata belum ditetapkan","Tugas/program kerja Walidata belum dilakukan seluruhnya","Tugas/program kerja Walidata telah dilakukan seluruhnya","Tugas/program kerja Walidata telah dilakukan secara terpadu dengan seluruh Produsen Data yang dikoordinasikan dalam Forum SDI tingkat pusat/daerah, serta telah dilakukan reviu dan evaluasi secara berkala","Tugas/program kerja Walidata telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]}]},{"no":5,"nama":"Statistik Nasional","bobot":0.12,"aspek":[{"kode":501,"nama":"Pemanfaatan Data Statistik","bobot":0.34,"ind":[{"kode":50101,"nama":"Tingkat Kematangan Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, dan Evaluasi, dan / atau Penyusunan Kebijakan","bobot":0.34,"penjelasan":"- Indikator ini bertujuan untuk mengidentifikasi apakah Instansi Pusat dan Pemerintah Daerah terkait mampu menjawab banyaknya data data statistik dasar yang telah dihasilkan oleh BPS sebagai leading sektor untuk untuk mendukung pembangunan nasional serta jalannya pemerintahan, khususnya dalam aspek perencanaan, monitoring, dan evaluasi di instansi yang bersangkutan.\n- Statistik dasar adalah statistik yang pemanfaatannya ditujukan untuk keperluan yang bersifat luas, baik bagi pemerintah maupun masyarakat, yang memiliki ciri-ciri lintas sektoral, berskala nasional, makro, dan yang penyelenggaraannya menjadi tanggung jawab BPS","level":["Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan belum dilakukan oleh seluruh Produsen Data","Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh setiap Produsen Data sesuai kepentingannya masing-masing","Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh Produsen Data bersama Walidata sesuai kepentingan Instansi Pusat/Pemerintah Daerah","Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh Produsen Data bersama Walidata untuk kepentingan Instansi Pusat/Pemerintah Daerah/Nasional, telah dilakukan koordinasi/konsultasi dengan Pembina Data Statistik, serta telah dilakukan reviu dan evaluasi secara berkala","Penggunaan Data Statistik Dasar untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":50102,"nama":"Tingkat Kematangan Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring, dan Evaluasi, dan / atau Penyusunan Kebijakan","bobot":0.33,"penjelasan":"- Indikator ini bertujuan untuk mengidentifikasi apakah Instansi Pusat dan Pemerintah Daerah terkait telah memanfaatkan berbagai data statistik sektoral yang tersedia di internal/eksternal Instansi Pusat dan Pemerintah Daerah untuk untuk mendukung pembangunan nasional serta jalannya pemerintahan, khususnya dalam aspek perencanaan, monitoring, dan evaluasi di instansi yang bersangkutan.\n- Statistik sektoral adalah statistik yang pemanfaatannya ditujukan untuk memenuhi kebutuhan instansi tertentu dalam rangka penyelenggaraan tugas-tugas pemerintahan dan pembangunan yang merupakan tugas pokok instansi yang bersangkutan","level":["Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring dan Evaluasi dan / atau Penyusunan Kebijakan belum dilakukan oleh Produsen Data","Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh setiap Produsen Data sesuai kepentingannya masing-masing","Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh Produsen Data bersama Walidata sesuai kepentingan Instansi Pusat/Pemerintah Daerah","Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring, dan Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan oleh Produsen Data bersama Walidata untuk kepentingan Instansi Pusat/Pemerintah Daerah/Nasional, telah dilakukan koordinasi/konsultasi/rekomendasi dari Pembina Data Statistik, serta telah dilakukan reviu dan evaluasi secara berkala","Penggunaan Data Statistik Sektoral untuk Perencanaan, Monitoring, Evaluasi, dan/atau Penyusunan Kebijakan telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":50103,"nama":"Tingkat Kematangan Sosialisasi dan Literasi Data Statistik","bobot":0.33,"penjelasan":"- Indikator ini bertujuan untuk mengidentifikasi proses pemahaman pengguna data terhadap data yang dihasilkan produsen data","level":["Sosialisasi Data Statistik kepada publik belum dilakukan oleh seluruh Produsen Data","Sosialisasi Data Statistik kepada publik telah dilakukan oleh setiap Produsen Data sesuai standarnya masing-masing","Sosialisasi Data Statistik kepada publik yang telah dilakukan berdasarkan prosedur baku yang ditetapkan dan berlaku untuk seluruh Produsen Data","Sosialisasi Data Statistik kepada publik telah dilakukan reviu dan evaluasi secara berkala","Sosialisasi Data Statistik kepada publik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":502,"nama":"Pengelolaan Kegiatan Statistik","bobot":0.33,"ind":[{"kode":50201,"nama":"Tingkat Kematangan Pelaksanaan Rekomendasi Kegiatan Statistik","bobot":1,"penjelasan":"- Indikator ini bertujuan untuk menilai apakah Instansi Pusat dan Pemerintah Daerah telah: \n  o Melakukan pemberitahuan rancangan kegiatan statistik oleh instansi pemerintah pusat dan pemerintah daerh kepada BPS di tingkat pusat atau di tingkat daerah. \n  o Melakukan pemberitahuan rancangan untuk menjamin bahwa prosedur dan kaidah statistik akan dan telah diterapkan/dilakukan oleh penyelenggara kegiatan statistik dalam rangka peningkatan kualitas statistik yang dihasilkan.\n  o Mendapatkan rekomendasi dari BPS","level":["Pemberitahuan rancangan kegiatan statistik ke BPS belum dilaksanakan oleh seluruh Produsen Data","Pemberitahuan rancangan kegiatan statistik ke BPS telah dilaksanakan oleh setiap Produsen Data sesuai standarnya masing-masing","Pemberitahuan rancangan kegiatan statistik ke BPS telah dilaksanakan berdasarkan prosedur baku yang ditetapkan, berlaku untuk seluruh Produsen Data, telah dikoordinasikan oleh Walidata, serta telah menerima rekomendasi dari BPS","Pelaksanaan Rekomendasi Kegiatan Statistik telah dilakukan reviu dan evaluasi secara berkala","Pelaksanaan Rekomendasi Kegiatan Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]},{"kode":503,"nama":"Penguatan SSN Berkelanjutan","bobot":0.33,"ind":[{"kode":50301,"nama":"Tingkat Kematangan Perencanaan Pembangunan Statistik","bobot":0.33,"penjelasan":"- Indikator ini bertujuan untuk mengetahui apakan Instansi Pusat/Pemerintah Daerah terkait telah melakukan perencanaan pembangunan statistik dalam penyelenggaraan kegiatan statistik dengan mengimplementasikan kaidah ilmu pengetahuan bidang statistik untuk menjamin penyelenggaraan yang efektif dan efesien serta hasil yang tidak bias.","level":["Perencanaan Pembangunan Statistik di Instansi Pusat/Pemerintah Daerah belum disusun","Perencanaan Pembangunan Statistik di Instansi Pusat/Pemerintah Daerah telah disusun dan ditetapkan","Perencanaan Pembangunan Statistik di Instansi Pusat/Pemerintah Daerah telah dilaksanakan","Perencanaan Pembangunan Statistik di Instansi Pusat/Pemerintah Daerah telah dilakukan reviu serta evaluasi bersama Pembina Data Statistik","Perencanaan Pembangunan Statistik di Instansi Pusat/Pemerintah Daerah telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":50302,"nama":"Tingkat Kematangan Penyebarluasan Data","bobot":0.33,"penjelasan":"- Penyebarluasan Data mengacu pada berbagi data dan alat analisis data dengan publik. Ide utama di balik penyebarluasan data adalah untuk membuat wawasan berbasis data tersedia untuk semua orang. Konsep sosialisasi data bertujuan untuk melibatkan publik untuk menganalisis, dan bereaksi terhadap data.","level":["Penyebarluasan Data belum dilakukan oleh seluruh Produsen Data","Penyebarluasan Data dilakukan oleh setiap Produsen Data untuk kepentingan masing-masing","Penyebarluasan Data telah dilakukan oleh Walidata untuk kepentingan Instansi Pusat/Pemerintah Daerah","Penyebarluasan Data telah dilakukan oleh Walidata melalui pusat rujukan informasi statistik, portal Satu Data Indonesia, Jaringan Informasi Geospasial Nasional dan/atau Sistem Big Data Pemerintah serta dilakukan reviu dan evaluasi secara berkala","Penyebarluasan Data telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]},{"kode":50303,"nama":"Tingkat Kematangan Pemanfaatan Big Data","bobot":0.34,"penjelasan":"- Pemanfaatan big data untuk mendukung statistik mengacu pada pada kumpulan data yang besar atau kompleks sehingga dibutuhkan aplikasi pemrosesan data yang tidak tradisional. Termasuk didalamnya adalah proses  analitik untuk mengekstrak nilai dari data.\n- Pemanfaatan big data memerlukan akses ke data, analisisnya, dan integrasi ke dalam pengambilan keputusan, serta dalam rangka meningkatkan efisiensi operasional dan produktivitas dalam produksi statistik.","level":["Pemanfaatan Big Data dalam kegiatan Statistik belum dilakukan oleh seluruh Produsen Data","Pemanfaatan Big Data dalam kegiatan Statistik telah dilakukan oleh setiap Produsen Data atau Walidata dalam bentuk kajian dan eksperimen","Pemanfaatan Big Data dalam kegiatan Statistik telah dilakukan oleh Produsen Data atau Walidata untuk menghasilkan data statistik pendukung","Pemanfaatan Big Data dalam kegiatan Statistik telah dilakukan reviu dan evaluasi secara berkala bersama Pembina Data Statistik","Pemanfaatan Big Data dalam kegiatan Statistik telah dilakukan pemutakhiran dalam rangka peningkatan kualitas"]}]}]}];

/* Data awal EPSS 2026 dari berkas Ceklist_Evaluasi_EPSS_2026.xlsx (semua sheet) */
CC.EPSS_SEED = { 2026: {"tahun":2026,"lokusTahun":2025,"target":3.5,"catatan":"Diimpor dari berkas Ceklist_Evaluasi_EPSS_2026.xlsx (5 sheet: Rekap, Perbaikan Interviu, LKE Penilaian, Catatan Pemeriksaan, Hasil Koordinasi 1603).","lokus":[{"id":"DINSOS","nama":"Dinas Sosial","kegiatan":"Kompilasi Data Penyandang Disabilitas Kabupaten Kediri","rekomendasi":"Rekomendasi statistik terbit 21 Mei 2025"},{"id":"DKPP","nama":"Dinas Ketahanan Pangan dan Peternakan","kegiatan":"Kompilasi Data Penyusunan Peta Ketahanan dan Kerentanan Pangan Kabupaten Kediri","rekomendasi":"Rekomendasi statistik terbit 19 Maret 2025"}],"ind":{"10101":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Petunjuk teknis yang lebih detil mengenai SDSN","catatan":"pedoman dihilangkan lokusnya","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"10201":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":1},"tingkat":3,"rekom":"Menampilkan screenshot metadata kegiatan, metadata variabel dan metadata indikator pada aplikasi INDAH dengan status submit","catatan":"pedoman dihilangkan lokusnya","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"10301":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Website yang menyediakan webservice API","catatan":"pedoman dihilangkan lokusnya","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"10401":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":2,"rekom":"- Menyusun petunjuk teknis yang menjelaskan rinci memperoleh kode referensi yang sesuai","catatan":"pedoman dihilangkan lokusnya","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20101":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"- Menyusun petunjuk teknis yang rinci menjelaskan relevansi data yang dapat digunakan oleh OPD sebagai rujukan","catatan":"dinsos kurang KAK","perbaikan":"1. Pada KAK dinas sosial tambahkan tanggal pengesahan\n2. Pada DKPP : upload juknis penyusunan peta ketahanan dan kerentanan pangan dari DKPP pusat tahun 2025, pada laporan tingkat kematangan DKPP berikan penjelasan kenapa KAK penyusunan peta ketahanan dan kerentanan pangan baru dibuat pada pertengahan tahun berdasarkan acuan juknis dari DKPP Pusat tersebut.","up":true,"periksa":true,"perbaikanOk":true,"link":"Domain 2. Kualitas Data"},"20102":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"Petunjuk teknis diterapkan dalam penyelenggaraan kegiatan statistik","catatan":"typo indentifikasi","perbaikan":"1. Upload Daftar data prioritas tahun 2025 berdasarkan berita acara tanggal 3 Desember 2024\n2. Dari daftar data prioritas tahun 2025 untuk dinas sosial ada pada nama data statistik sektoral nomor 48 sd 57 harus diberi tanda kotak warna merah dan berikan penjelasan, sementara DKPP ada pada nama data statistik sektoral nomor 2 halaman pdf 26 harus diberi tanda kotak warna merah dan berikan penjelasan","up":true,"periksa":true,"perbaikanOk":true,"link":"Domain 2. Kualitas Data"},"20201":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":null,"rekom":"Menyusun petunjuk teknis mengenai akurasi data","catatan":"dinsos blm upload","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20301":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"Menyusun petunjuk teknis mengenai penjaminan aktualitas data","catatan":"kurang screenshoot jdwal keg stat di portal","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20302":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"Menyusun petunjuk teknis berisi kalender rilis/ARC/sejenisnya yang ditetapkan wali data untuk seluruh produsen data untuk mengukur ketepatan waktu diseminasi","catatan":"kurang buku pedoman, kurang ARC di SS","perbaikan":"1. Tambahkan waktu/jadwal rilis untuk kegiatan statistik yang rilis di tahun 2026 di web portal data\n2. Kalau bisa jadwal rilisnya dibuat di menu/submenu pada open data tersendiri jangan melalui link yang harus dibuka dahulu pada bukti dukung yaitu disini https://kedirikab.go.id/opendata/jadwal-kegiatan-statistik-kabupaten-kediri","up":true,"periksa":true,"perbaikanOk":true,"link":"Domain 2. Kualitas Data"},"20401":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Menyediakan metadata/definisi operasional terkait variabel yang digunakan pada laporan ataupun diwebsite\n- Menyusun petunjuk teknis yang menjelaskan ketersediaan data untuk pengguna data","catatan":"kurang link ke portal dan file publikasi pada menu dokumentasi","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20402":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Website Satu data Kabupaten Kediri agar dapat difungsikan\n- Dalam penyebarluasan data merujuk pada petunjuk teknis yang dibuat","catatan":"kurang link ke portal dan file publikasi pada menu dokumentasi","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20403":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Walidata menyiapkan Website Satu Data yang dapat mengakomodir data OPD dalam berbagai format data\n- Menyusun pedoman format output/publikasi seperti tata letak, kejelasan teks, tabel dan grafik","catatan":"","perbaikan":"1. ditambahkan unduh datasetnya bukan metadatanya dalam bentuk format data pdf dan json dan diletakkan di sebelah format unduh csv","up":true,"periksa":true,"perbaikanOk":true,"link":"Domain 2. Kualitas Data"},"20501":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"- Menyusun petunjuk teknis mengenai keterbandingan data","catatan":"kurang perbup, laporan dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"20502":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":1,"rekom":"- Menyusun petunjuk teknis mengenai konsistensi data","catatan":"mencarai data dinsos yg akan dibandingkan dgn sumber data lain","perbaikan":"1. Dinsos : diperbaiki judul dan isian tabelnya terutama konsistensi jumlah antara tabel yang terletak di bawah tulisan infografis dan tabel yang terletak di bawah tulisan data tabel. kmrn dicontohkan jumlah kec wates antara kedua tabel tersebut berbeda. Perbaiki konsistensi jumlahnya di kedua tabel dan tampilan kolom tabel juga.\n2. DKPP : membandingkan konsistensi dengan data dari sumber lain yaitu badan pangan","up":true,"periksa":true,"perbaikanOk":true,"link":"Domain 2. Kualitas Data"},"30101":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":2,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30102":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30103":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30201":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30301":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30302":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"30401":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"kurang dinsos","perbaikan":"","up":true,"periksa":true,"perbaikanOk":true,"link":""},"40101":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"SS metadata di portal","perbaikan":"Tambahkan tautan di atas tulisan unduh metadata yaitu link menuju file yang dikirim oleh mbak ela (tulisan Indah diganti dengan Metadata)","up":true,"periksa":true,"perbaikanOk":false,"link":"Domain 4. Kelembagaan"},"40102":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"tmbah jdwal rilis","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40103":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"tmbah petunjuk teknis di lampiran buku pedoman","perbaikan":"Tambahkan laporan runtut/urutan aktivitas penjaminan kualitas data apa saja yang dilakukan oleh dinsos dan DKPP","up":true,"periksa":true,"perbaikanOk":false,"link":"Domain 4. Kelembagaan"},"40104":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":2,"rekom":"","catatan":"blm buat laporannya, sertifikat ISO keamanan","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40201":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"tambah surat dari kemenpan (ABK), ijazah dan SK faza","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40202":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"ok","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40301":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"ok","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40302":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40303":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"40304":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50101":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50102":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50103":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50201":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50301":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"1. Pastikan setiap kegiatan statistik sektoral memperoleh surat rekomendasi statistik atau surat konfirmasi kegiatan statistik (untuk kegiatan statistik berulang) diperoleh sebelum pelaksanaan kegiatan statistik","catatan":"","perbaikan":"1. Upload tersendiri file-file berikut ini:\na. Berita Acara Forum Satu Data dalam rangka perencanaan data Kab. Kediri Tahun 2025 Tgl 3 Desember 2024\nb. Lampiran I berisi data dan informasi yg dihimpun pada tahun 2025\nc. Lampiran II berisi penyelenggaraan Satu Data Kab Kediri Tahun 2024\n\n2. Dari file a sd c yg diupload berikan juga penjelasan yang sesuai","up":true,"periksa":true,"perbaikanOk":false,"link":"Domain 5. Statistik Nasional"},"50302":{"nilai":{"DINSOS":3,"DKPP":3,"INSTANSI":3},"tingkat":3,"rekom":"","catatan":"","perbaikan":"","up":true,"periksa":true,"perbaikanOk":false,"link":""},"50303":{"nilai":{"DINSOS":2,"DKPP":3,"INSTANSI":2},"tingkat":3,"rekom":"","catatan":"","perbaikan":"Tambahkan penjelasan dan bagaimana penggunaannya disertai dengan capture tampilan pemanfaatan big data pada portal IOP","up":true,"periksa":true,"perbaikanOk":false,"link":"Domain 5. Statistik Nasional"}},"domain":[{"no":1,"uraian":["Penerapan Prinsip Satu Data Indonesia (SDI) di Pemerintah Kabupaten Kediri sudah baik. Sudah ada kebijakan SDI yang mengatur tata kelola data di Pemerintah Kabupaten Kediri, yang mencakup antara lain standar data, metadata, interoperabilitas, kode referensi dan/atau data induk.","Penerapan Aspek Standar Data Statistik, Metadata Statistik, Interoperabilitas, dan Kode Referensi dan/atau Data Induk sudah dilakukan oleh seluruh produsen data sesuai dengan yang diatur dalam Peraturan Bupati Kediri Nomor 49 Tahun 2021","Penerapan Aspek Interoperabilitas Data sudah dilakukan melalui penyediaan open data berupa web service/API pada halaman portal https://kedirikab.go.id/opendata."],"kekurangan":["Belum seluruh aspek pada Domain Prinsip Satu Data Indonesia mencapai predikat memuaskan atau belum seluruh indikator berada pada tingkat kematangan optimum."],"rekomendasi":["Pemerintah Kabupaten Kediri perlu membuat reviu dan evaluasi secara berkala terhadap penerapan prinsip SDI serta melakukan tindak lanjut dari hasil evaluasi untuk meningkatkan kualitas secara berkesinambungan."]},{"no":2,"uraian":["Penerapan Aspek Akurasi, Aspek Aktualitas dan Ketepatan Waktu, serta Aspek Aksesibilitas di Pemerintah Kabupaten Kediri sudah mencapai predikat Baik. Penerapan aspek tersebut sesuai dengan Peraturan Bupati Kediri Nomor 49 Tahun 2021 Tentang Satu Data Kabupaten Kediri dan Pedoman Penyelenggaraan Statistik Sektoral di Lingkungan Pemerintah Kabupaten Kediri.","Penerapan Aspek Akurasi sudah dilakukan oleh produsen data melalui reviu data, editing data, serta supervisi sesuai Pedoman Penyelenggaraan Statistik Sektoral di Lingkungan Pemerintah Kabupaten Kediri.","Penerapan Aspek Aktualitas dan Ketepatan Waktu sudah dilaksanakan oleh produsen data melalui penyajian data dengan referensi waktu satu tahun yang lalu dan monitoring ketepatan waktu diseminasi melalui portal Satu Data Kabupaten Kediri.","Penerapan Aspek Aksesibilitas di Lingkungan Pemerintah Kabupaten Kediri telah dilaksanakan melalui penyebarluasan publikasi dan tabel pada portal Satu Data Kabupaten Kediri."],"kekurangan":["Penerapan Aspek Relevansi telah dilakukan oleh produsen data, namun penerapannya masih berdasarkan kondisi masing-masing. Dokumen KAK kegiatan statistik tidak disusun sebelum pelaksanaan pendataan.","Penerapan Aspek Keterbandingan dan Konsistensi belum diterapkan oleh seluruh produsen. Penerapan indikator konsistensi statistik belum membandingkan dengan sumber data lain."],"rekomendasi":["Pemerintah Kabupaten Kediri perlu menyusun suatu SOP atau petunjuk teknis yang lebih rinci terkait penerapan Aspek Relevansi dan Aspek Keterbandingan dan Konsistensi.","Pemerintah Kabupaten Kediri perlu dilakukan reviu dan evaluasi secara berkala serta ditindaklanjuti untuk meningkatkan kualitas secara berkesinambungan."]},{"no":3,"uraian":["Penerapan Proses Bisnis Statistik di Pemerintah Kabupaten Kediri sudah mencapai predikat Baik. Penerapan Aspek Perencanaan Data, Aspek Pengumpulan Data, Aspek Pemeriksaan Data dan Aspek Penyebarluasan Data diatur dalam Peraturan Bupati Kediri Nomor 49 Tahun 2021 Tentang Satu Data Kabupaten Kediri.","Penerapan Aspek Perencanaan, Aspek Pengumpulan, Aspek Pemeriksaan, dan Aspek Penyebarluasan sudah dilakukan oleh seluruh produsen data sesuai Pedoman Penyelenggaraan Statistik Sektoral di Lingkungan Pemerintah Kabupaten Kediri. Produsen data melaksanakan kegiatan statistik mulai dari penentuan desain statistik, penyiapan instrumen, pengumpulan data, pengolahan, analisis, dan diseminasi data melalui portal satu data Kabupaten Kediri."],"kekurangan":["Penerapan Aspek Perencanaan Data terkait pendefinisian kebutuhan statistik dilaksanakan oleh produsen data namun sesuai kondisi masing-masing. Penyusunan dokumen KAK kegiatan statistik tidak disusun sebelum pelaksanaan pendataan."],"rekomendasi":["Pemerintah Kabupaten Kediri perlu menyusun proses bisnis statistik yang terstandar untuk proses pendefinisian kebutuhan statistik. Proses pendefinisian kegiatan statistik disusun sebelum pelaksanaan pengumpulan data.","Pemerintah Kabupaten Kediri perlu melakukan reviu dan evaluasi secara berkala terhadap penerapan proses bisnis statistik serta melakukan tindak lanjut dari hasil evaluasi untuk meningkatkan kualitas secara berkesinambungan."]},{"no":4,"uraian":["Penerapan Aspek Profesionalitas Pemerintah Kabupaten Kediri terkait penjaminan transparansi informasi statistik, netralitas dan objektivitas, dan kualitas data telah dilakukan berdasarkan Peraturan Bupati Kediri Nomor 49 Tahun 2021 Tentang Satu Data Kabupaten Kediri dan Pedoman Penyelenggaraan Statistik Sektoral di Lingkungan Pemerintah Kabupaten Kediri.","Penerapan Aspek Sumber Daya Manusia (SDM) yang Memadai dan Kapabel sudah dilakukan secara menyeluruh di bidang proses bisnis statistik. Hal ini ditunjukkan dengan sudah tersedianya analisis kebutuhan dan pemetaan jabatan untuk fungsional statistisi dan pranata komputer.","Penerapan Aspek Pengorganisasian Statistik Pemerintah Kabupaten Kediri telah dilakukan berdasarkan SK Forum SDI. Kegiatan yang dilakukan telah menunjukkan kolaborasi antara pembina data, walidata, dan produsen data.","Penerapan Aspek Pengorganisasian Statistik terkait penyelenggaraan forum SDI telah dilaksanakan melalui keterlibatan aktif walidata dalam Forum Satu Data Indonesia (SDI) dan pemenuhan rencana aksi yang disepakati dalam forum tersebut. Dalam penyelenggaraan kegiatan statistik, Pemerintah Kabupaten Kediri juga telah berkoordinasi dan berkolaborasi dengan BPS dalam penyelenggaraan statistik sektoral"],"kekurangan":["Penjaminan Konfidensialitas Data telah dilaksanakan dengan melampirkan sertifikat ISO keamanan data. Namun, sertifikat tersebut dimiliki oleh pihak ketiga sebagai pengembang portal Open Data Kabupaten Kediri."],"rekomendasi":["Pemerintah Kabupaten Kediri perlu melakukan penjaminan konfidensialitas secara menyeluruh dalam penyelenggaraan statistik sektoral.","Pemerintah Kabupaten Kediri perlu melakukan reviu dan evaluasi secara berkala terhadap penerapan Aspek Profesionalitas, pemenuhan Aspek SDM yang Memadai dan Kapabel, dan penguatan Aspek Pengorganisasian Statistik, serta melakukan tindak lanjut dari hasil evaluasi untuk meningkatkan kualitas penerapan aspek tersebut."]},{"no":5,"uraian":["Pemerintah Kabupaten Kediri sudah menggunakan data statistik dasar dan statistik sektoral untuk perencanaan, monitoring, evaluasi, dan penyusunan kebijakan sesuai kepentingan pemerintah daerah. Penerapan Aspek Pemanfaatan Data Statistik melalui sosialisasi dan literasi data statistik juga telah dilakukan oleh produsen data melalui forum akademisi terbuka.","Penerapan Aspek Pengelolaan Kegiatan Statistik telah dilaksanakan oleh seluruh produsen data. Produsen data telah memberitahukan rancangan kegiatan statistiknya ke BPS dan telah mendapatkan rekomendasi statistiknya.","Pada Aspek Penguatan Sistem Statistik Nasional (SSN) Berkelanjutan Pemerintah Kabupaten Kediri telah menyusun dan menetapkan Perencanaan Pembangunan Statistik yang tertuang dalam Pelaksanaan Rencana Aksi SDI. Pemanfaatan big data dalam kegiatan statistik telah dilakukan di Pemerintah Kabupaten Kediri melalui web-scraping tentang preferensi belanja masyarakat dan dimanfaatkan sebagai data pendukung dalam Kebijakan Pemberdayaan UMKM."],"kekurangan":["Belum seluruh aspek pada Domain Statistik Nasional mencapai predikat memuaskan atau belum seluruh indikator berada pada tingkat kematangan optimum."],"rekomendasi":["Pemerintah Kabupaten Kediri perlu membuat reviu dan evaluasi secara berkala terhadap penerapan Domain Statistik Nasional serta melakukan tindak lanjut dari hasil evaluasi untuk meningkatkan kualitas secara berkesinambungan."]}],"periksa":[{"kode":10101,"lokus":"DINSOS","isi":"Dari 25 variabel dan 1 indikator, variabel dan indikator pada kegiatan kompilasi data penyandang disabilitas yang telah menerapkan SDS 2024 sesuai dengan Kepka BPS No. 846 Tahun 2024 tentang SDSN antara lain:\nVariabel\n1. NIK\n2. Jenis Kelamin\n3. Status Bekerja\n4. Status Perkawinan\n5. Status Pendidikan (dilihat dari definisi dan klasifikasi lebih tepat menggunakan SDS tingkat pendidikan bukan status partisipasi pendidikan)\n6. Jenis Disabilitas (menggunakan konsep disabilitas)\n7. Kondisi Kedisabilitasan (menggunakan konsep disabilitas)\nIndikator\n1. Jumlah Penyandang Disabilitas (menggunakan konsep penyandang disabilitas)"},{"kode":10101,"lokus":"DKPP","isi":"Dari 8 variabel dan 5 indikator, variabel dan indikator pada kegiatan kompilasi data penyandang disabilitas yang telah menerapkan SDS 2024 sesuai dengan Kepka BPS No. 846 Tahun 2024 tentang SDSN antara lain:\nVariabel\n1. Jumlah keluarga\n2. Jumlah penduduk\n3. Jumlah tenaga kesehatan (menggunakan konsep tenaga kesehatan)\nIndikator\n1. Rasio kepadatan penduduk"}],"koordinasi":[{"judul":"Pembahasan EPSS 2026","tanggal":"2026-03-16","agenda":[{"t":"Konfirmasi kegiatan statistik sektoral yang menjadi lokus penilaian (2024/2025?)","sub":[]},{"t":"Jika 2025, maka:","sub":["Buku pedoman penyelenggaraan statistik sektoral: tanggal pengesahan harus di awal","Membuat dari awal semua bukti dukung","Sudah mengajukan Romantik? Kompilasi Data Penyandang Disabilitas Kabupaten Kediri (rekomendasi terbit 21 Mei 2025); Penyusunan Peta Ketahanan Pangan dan Kerentanan Pangan Kabupaten Kediri (rekomendasi terbit 19 Maret 2025)"]},{"t":"SK TPI, akun Simbatik","sub":[]},{"t":"Domain 1","sub":["Jika 2025, apakah sudah mengusulkan SDSN di indah.bps.go.id (https://sirusa.web.bps.go.id/)","Apakah sudah tersedia API pada website satu data: opendata.kedirikab.go.id, kedirikab.go.id/opendata, data.go.id Kabupaten Kediri","Contoh web satu data: Kab. Gresik https://satudata.gresikkab.go.id (sudah ada API), Bandung data.go.id/dataset","Semua dokumen maksimal ditandatangani/disahkan sebelum 31 Maret 2026"]}],"hasil":[{"t":"Kesepakatan lokus penilaian kegiatan statistik sektoral: Tahun 2025","sub":[]},{"t":"Interoperabilitas belum ada API, harus tersedia di SPLP","sub":[]},{"t":"SDS Dinas Sosial: mayoritas buat sendiri (dari kementerian) yang dikembangkan sendiri","sub":["SDS DKPP: dari buku petunjuk"]},{"t":"Metadata sudah tidak bisa ditingkatkan maturitasnya","sub":[]},{"t":"Data pada IOP apakah sudah publish di web open data? (iop.kedirikab.go.id/manage/monitoring)","sub":["Fitur download pada open data belum publish (masih backend)","Dataset DKPP pada IOP tampilan peta, pada open data tampilan tabel"]}],"akun":[{"peran":"Operator","nama":"Pak Ali","email":"ghauts@gmail.com"},{"peran":"Operator","nama":"Mas Akbar","email":"akbarbelajar1996@gmail.com"},{"peran":"Operator","nama":"Mbk Age","email":"age.dkpp@gmail.com"},{"peran":"Admin","nama":"Mbk Diesta","email":""},{"peran":"Supervisor","nama":"Pak Nadlirin","email":""}]}]} };

/* ===================== Penilaian Mandiri EPSS (Evaluasi Penyelenggaraan Statistik Sektoral) =====================
   Satu tahun evaluasi = EPSS_TAHUN (lokus OPD & kegiatan, target) + EPSS_IND (38 baris: nilai per lokus & instansi,
   rekap, status bukti dukung, perbaikan) + EPSS_CATATAN (narasi domain, catatan pemeriksaan, hasil koordinasi).
   IPS = Σ bobot domain × Σ bobot aspek × Σ bobot indikator × tingkat kematangan (1–5), sama dengan rumus sheet LKE. */
CC.EPSS_PREDIKAT = [[4.2, 'Memuaskan', 'MEMUASKAN'], [3.5, 'Sangat Baik', 'SANGAT_BAIK'], [2.6, 'Baik', 'BAIK'], [1.8, 'Cukup', 'CUKUP'], [0, 'Kurang', 'KURANG']];
CC.EPSS_INSTANSI = 'INSTANSI';
CC.epssPredikat = function (v) { if (v === null || v === undefined || isNaN(v)) return null; for (var i = 0; i < CC.EPSS_PREDIKAT.length; i++) if (v >= CC.EPSS_PREDIKAT[i][0] - 1e-9) return CC.EPSS_PREDIKAT[i][1]; return 'Kurang'; };
CC.epssDaftarInd = function () { var o = []; CC.EPSS_KERANGKA.forEach(function (d) { d.aspek.forEach(function (a) { a.ind.forEach(function (i) { o.push({ kode: String(i.kode), nama: i.nama, domain: d.no, aspek: a.kode, bobotEf: d.bobot * a.bobot * i.bobot }); }); }); }); o.forEach(function (x, n) { x.no = n + 1; }); return o; };
CC.epssKodeValid = function (k) { return CC.epssDaftarInd().some(function (x) { return x.kode === String(k); }); };
CC.epssJson = function (v, def) { if (v && typeof v === 'object') return v; try { var o = JSON.parse(v || ''); return o === null || o === undefined ? def : o; } catch (e) { return def; } };
CC.epssBool = function (v) { return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1' || v === 'YA'; };
CC.epssTahunRow = function (tahun) { return CC.env.db.all('EPSS_TAHUN').filter(function (r) { return String(r.tahun) === String(tahun) && !r.dihapus; })[0] || null; };
CC.epssIndRows = function (tahun) { var m = {}; CC.env.db.all('EPSS_IND').filter(function (r) { return String(r.tahun) === String(tahun); }).forEach(function (r) { m[String(r.kode)] = r; }); return m; };
CC.epssLokus = function (t) { return CC.epssJson(t && t.lokus, []).filter(function (l) { return l && l.id; }); };

/* hitung IPS + indeks domain & aspek untuk tiap kolom (lokus & INSTANSI) */
CC.epssHitung = function (lokus, indMap) {
  var kolom = lokus.map(function (l) { return l.id; }).concat([CC.EPSS_INSTANSI]), hasil = {};
  kolom.forEach(function (k) {
    var terisi = 0, dom = CC.EPSS_KERANGKA.map(function (d) {
      var asp = d.aspek.map(function (a) {
        var v = 0; a.ind.forEach(function (i) { var n = Number(((indMap[String(i.kode)] || {}).nilai || {})[k]); if (n >= 1 && n <= 5) { v += i.bobot * n; terisi++; } });
        return { kode: a.kode, nama: a.nama, nilai: Math.round(v * 10000) / 10000 };
      });
      var dv = 0; d.aspek.forEach(function (a, j) { dv += a.bobot * asp[j].nilai; });
      return { no: d.no, nama: d.nama, nilai: Math.round(dv * 10000) / 10000, predikat: CC.epssPredikat(dv), aspek: asp };
    });
    var ips = 0; CC.EPSS_KERANGKA.forEach(function (d, j) { ips += d.bobot * dom[j].nilai; });
    ips = Math.round(ips * 10000) / 10000;
    hasil[k] = { ips: terisi ? ips : null, predikat: terisi ? CC.epssPredikat(ips) : null, terisi: terisi, domain: dom };
  });
  return hasil;
};
/* indikator yang paling menaikkan IPS bila naik 1 tingkat (bobot efektif terbesar, belum level 5) */
CC.epssPeluang = function (indMap, kolom) {
  return CC.epssDaftarInd().map(function (x) { var n = Number(((indMap[x.kode] || {}).nilai || {})[kolom]) || 0; return { kode: x.kode, nama: x.nama, domain: x.domain, nilai: n, naik: n >= 1 && n < 5 ? Math.round(x.bobotEf * 10000) / 10000 : 0 }; })
    .filter(function (x) { return x.naik > 0; }).sort(function (a, b) { return b.naik - a.naik || a.nilai - b.nilai; });
};
CC.epssIndOut = function (r) {
  r = r || {};
  return { nilai: CC.epssJson(r.nilai, {}), tingkat: r.tingkat === '' || r.tingkat === undefined || r.tingkat === null ? null : Number(r.tingkat), rekom: r.rekom || '', catatan: r.catatan || '', perbaikan: r.perbaikan || '',
    up: CC.epssBool(r.up), periksa: CC.epssBool(r.periksa), perbaikanOk: CC.epssBool(r.perbaikan_ok), link: r.link || '', diperbarui: r.diperbarui || '', oleh: r.oleh || '' };
};
CC.epssCatOut = function (r) { return { id: r.id, jenis: r.jenis, kode: String(r.kode || ''), lokus: r.lokus || '', judul: r.judul || '', tanggal: r.tanggal || '', isi: CC.epssJson(r.isi, r.isi || ''), urut: Number(r.urut) || 0, diperbarui: r.diperbarui || '', oleh: r.oleh || '' }; };

/* buat satu tahun dari data awal berkas (idempoten: tahun yang sudah ada tidak ditimpa) */
CC.epssImpor = function (tahun, oleh) {
  var s = CC.EPSS_SEED[tahun]; if (!s) throw CC.galat('NOT_FOUND', 'Data awal EPSS ' + tahun + ' tidak tersedia.');
  if (CC.epssTahunRow(tahun)) return { ada: true };
  var ts = CC.ts(); oleh = oleh || 'Sistem';
  CC.env.db.insert('EPSS_TAHUN', [{ id: CC.id('EPT'), tahun: tahun, lokus: JSON.stringify(s.lokus), lokus_tahun: s.lokusTahun, target: s.target, catatan: s.catatan, dibuat: ts, diperbarui: ts, oleh: oleh, dihapus: '' }]);
  CC.env.db.insert('EPSS_IND', CC.epssDaftarInd().map(function (x) {
    var v = s.ind[x.kode] || {};
    return { id: CC.id('EPI'), tahun: tahun, kode: x.kode, nilai: JSON.stringify(v.nilai || {}), tingkat: v.tingkat === null || v.tingkat === undefined ? '' : v.tingkat, rekom: v.rekom || '', catatan: v.catatan || '', perbaikan: v.perbaikan || '',
      up: v.up ? 'TRUE' : '', periksa: v.periksa ? 'TRUE' : '', perbaikan_ok: v.perbaikanOk ? 'TRUE' : '', link: v.link || '', diperbarui: ts, oleh: oleh };
  }));
  var cat = [];
  s.domain.forEach(function (d) { cat.push({ jenis: 'DOMAIN', kode: String(d.no), isi: { uraian: d.uraian, kekurangan: d.kekurangan, rekomendasi: d.rekomendasi } }); });
  s.periksa.forEach(function (p) { cat.push({ jenis: 'PERIKSA', kode: String(p.kode), lokus: p.lokus, isi: p.isi }); });
  s.koordinasi.forEach(function (k, i) { cat.push({ jenis: 'KOORDINASI', judul: k.judul, tanggal: k.tanggal, urut: i + 1, isi: { agenda: k.agenda, hasil: k.hasil, akun: k.akun } }); });
  CC.env.db.insert('EPSS_CATATAN', cat.map(function (c, i) { return { id: CC.id('EPC'), tahun: tahun, jenis: c.jenis, kode: c.kode || '', lokus: c.lokus || '', judul: c.judul || '', tanggal: c.tanggal || '', isi: typeof c.isi === 'string' ? c.isi : JSON.stringify(c.isi), urut: c.urut || i + 1, diperbarui: ts, oleh: oleh, dihapus: '' }; }));
  return { ada: false, indikator: 38, catatan: cat.length };
};
CC.siapkanEpss = function () { var o = {}; Object.keys(CC.EPSS_SEED).forEach(function (t) { o[t] = CC.epssImpor(Number(t)).ada ? 'sudah ada' : 'diimpor'; }); return o; };

CC.epssRingkasTahun = function (t) {
  var lokus = CC.epssLokus(t), h = CC.epssHitung(lokus, (function () { var m = CC.epssIndRows(t.tahun), o = {}; Object.keys(m).forEach(function (k) { o[k] = CC.epssIndOut(m[k]); }); return o; })());
  return { tahun: Number(t.tahun), lokus: lokus, lokusTahun: t.lokus_tahun || '', target: t.target === '' || t.target === undefined ? null : Number(t.target), ips: h[CC.EPSS_INSTANSI].ips, predikat: h[CC.EPSS_INSTANSI].predikat };
};
/* ---------- hak akses halaman Penilaian Mandiri EPSS ----------
   Super Admin selalu boleh mengelola dan menentukan siapa saja yang boleh melihat/mengelola (tabel EPSS_AKSES).
   Sebelum Super Admin pernah mengatur, berlaku bawaan: Pimpinan melihat, PIC mengelola. Setelah diatur (baris penanda __atur), hanya pengguna di daftar. */
CC.EPSS_AKSES_PENANDA = '__atur';
CC.epssAkses = function (u) {
  var tidak = { lihat: false, kelola: false, admin: false };
  if (!u) return tidak;
  if (u.peran === 'SUPER_ADMIN') return { lihat: true, kelola: true, admin: true };
  var rows = CC.env.db.all('EPSS_AKSES'), diatur = rows.some(function (r) { return r.pengguna_id === CC.EPSS_AKSES_PENANDA && r.level === 'ATUR'; });
  var tulis = !!(CC.PERAN[u.peran] && CC.PERAN[u.peran].tulis);
  if (!diatur) return { lihat: u.peran === 'PIMPINAN' || u.peran === 'PIC', kelola: u.peran === 'PIC', admin: false };
  var r = rows.filter(function (x) { return x.pengguna_id === u.id; })[0];
  if (!r || (r.level !== 'LIHAT' && r.level !== 'KELOLA')) return tidak;
  return { lihat: true, kelola: r.level === 'KELOLA' && tulis, admin: false };
};
CC.epssPastikan = function (ctx, ubah) {
  var ak = CC.epssAkses(ctx.user);
  if (!ak.lihat || (ubah && !ak.kelola)) throw CC.galat('FORBIDDEN', ubah ? 'Anda tidak memiliki hak mengelola data Penilaian Mandiri EPSS.' : 'Anda tidak memiliki akses ke Penilaian Mandiri EPSS.');
  return ak;
};
/* daftar pengguna + level akses saat ini (untuk layar "Kelola akses") */
CC.A['epss.akses'] = { peran: R_ADMIN, fn: function () {
  var rows = CC.env.db.all('EPSS_AKSES'), peta = {}, diatur = false;
  rows.forEach(function (r) { if (r.pengguna_id === CC.EPSS_AKSES_PENANDA) diatur = r.level === 'ATUR'; else peta[r.pengguna_id] = r.level; });
  var pengguna = CC.env.db.all('PENGGUNA').filter(function (u) { return CC.aktif(u) && u.peran !== 'SUPER_ADMIN'; }).map(function (u) {
    var o = u.kode_opd ? CC.opdByKode(u.kode_opd) : null, tulis = !!(CC.PERAN[u.peran] && CC.PERAN[u.peran].tulis);
    var level = diatur ? (peta[u.id] === 'LIHAT' || peta[u.id] === 'KELOLA' ? peta[u.id] : 'TIDAK') : (u.peran === 'PIC' ? 'KELOLA' : u.peran === 'PIMPINAN' ? 'LIHAT' : 'TIDAK');
    return { id: u.id, username: u.username || u.id, nama: u.nama, jabatan: u.jabatan || '', peran: u.peran, peranLabel: CC.PERAN[u.peran] ? CC.PERAN[u.peran].label : u.peran, opd: o ? (o.singkatan || o.nama) : '', bisaKelola: tulis, level: level };
  }).sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
  return { diatur: diatur, pengguna: pengguna };
}};
CC.A['epss.aksesSimpan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var daftar = Array.isArray(p.daftar) ? p.daftar : [], ada = {}, ts = CC.ts(), nBaru = 0, nUbah = 0;
  CC.env.db.all('EPSS_AKSES').forEach(function (r) { ada[r.pengguna_id] = r; });
  daftar.slice(0, 2000).forEach(function (d) {
    var u = CC.penggunaById(String(d && d.id)); if (!u || u.peran === 'SUPER_ADMIN') return;
    var level = d.level === 'KELOLA' ? 'KELOLA' : d.level === 'LIHAT' ? 'LIHAT' : 'TIDAK';
    if (level === 'KELOLA' && !(CC.PERAN[u.peran] && CC.PERAN[u.peran].tulis)) level = 'LIHAT';   // peran khusus-lihat tidak bisa mengelola
    var r = ada[u.id];
    if (r) { if (r.level !== level) { CC.env.db.update('EPSS_AKSES', r.id, { level: level, diperbarui: ts, oleh: ctx.user.nama }); nUbah++; } }
    else if (level !== 'TIDAK') { CC.env.db.insert('EPSS_AKSES', [{ id: CC.id('EPA'), pengguna_id: u.id, level: level, diperbarui: ts, oleh: ctx.user.nama }]); nBaru++; }
  });
  var pn = ada[CC.EPSS_AKSES_PENANDA];
  if (!pn) CC.env.db.insert('EPSS_AKSES', [{ id: CC.id('EPA'), pengguna_id: CC.EPSS_AKSES_PENANDA, level: 'ATUR', diperbarui: ts, oleh: ctx.user.nama }]);
  else if (pn.level !== 'ATUR') CC.env.db.update('EPSS_AKSES', pn.id, { level: 'ATUR', diperbarui: ts, oleh: ctx.user.nama });
  CC.log(ctx, 'epss.aksesSimpan', 'EPSS_AKSES', '', '', 'Mengatur akses Penilaian Mandiri EPSS (' + nBaru + ' ditambah, ' + nUbah + ' diubah)');
  return { ok: true, ditambah: nBaru, diubah: nUbah };
}};
/* membuka akses bawaan lagi (Pimpinan melihat, PIC mengelola) */
CC.A['epss.aksesReset'] = { peran: R_ADMIN, tulis: true, fn: function (ctx) {
  CC.env.db.all('EPSS_AKSES').forEach(function (r) { CC.env.db.update('EPSS_AKSES', r.id, { level: r.pengguna_id === CC.EPSS_AKSES_PENANDA ? 'BATAL' : 'TIDAK', diperbarui: CC.ts(), oleh: ctx.user.nama }); });
  CC.log(ctx, 'epss.aksesReset', 'EPSS_AKSES', '', '', 'Mengembalikan akses Penilaian Mandiri EPSS ke bawaan peran');
  return { ok: true };
}};
CC.A['epss.daftar'] = { peran: R_SEMUA, fn: function (ctx) {
  var ak = CC.epssPastikan(ctx, false);
  var rows = CC.env.db.all('EPSS_TAHUN').filter(function (r) { return !r.dihapus; }).sort(function (a, b) { return Number(b.tahun) - Number(a.tahun); });
  return { tahun: rows.map(CC.epssRingkasTahun), seed: Object.keys(CC.EPSS_SEED).map(Number).filter(function (t) { return !rows.some(function (r) { return Number(r.tahun) === t; }); }), bolehUbah: ak.kelola, admin: !!ak.admin };
}};
CC.A['epss.get'] = { peran: R_SEMUA, fn: function (ctx, p) {
  var ak = CC.epssPastikan(ctx, false);
  var t = CC.epssTahunRow(p.tahun); if (!t) throw CC.galat('NOT_FOUND', 'Data EPSS tahun ' + p.tahun + ' belum ada.');
  var lokus = CC.epssLokus(t), m = CC.epssIndRows(t.tahun), ind = {};
  CC.epssDaftarInd().forEach(function (x) { ind[x.kode] = CC.epssIndOut(m[x.kode]); });
  var cat = CC.env.db.all('EPSS_CATATAN').filter(function (r) { return String(r.tahun) === String(t.tahun) && !r.dihapus; }).map(CC.epssCatOut).sort(function (a, b) { return a.urut - b.urut || String(a.kode).localeCompare(String(b.kode)); });
  var h = CC.epssHitung(lokus, ind);
  return {
    tahun: Number(t.tahun), lokus: lokus, lokusTahun: t.lokus_tahun || '', target: t.target === '' || t.target === undefined ? null : Number(t.target), catatan: t.catatan || '', diperbarui: t.diperbarui || '',
    ind: ind, hitung: h, peluang: CC.epssPeluang(ind, CC.EPSS_INSTANSI).slice(0, 8),
    domain: cat.filter(function (c) { return c.jenis === 'DOMAIN'; }), periksa: cat.filter(function (c) { return c.jenis === 'PERIKSA'; }), koordinasi: cat.filter(function (c) { return c.jenis === 'KOORDINASI'; }).sort(function (a, b) { return String(b.tanggal).localeCompare(String(a.tanggal)) || a.urut - b.urut; }),
    bolehUbah: ak.kelola, admin: !!ak.admin
  };
}};
CC.A['epss.impor'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var tahun = Number(p.tahun) || 2026, r = CC.epssImpor(tahun, ctx.user.nama);
  if (r.ada) throw CC.galat('CONFLICT', 'Data EPSS ' + tahun + ' sudah ada.');
  CC.log(ctx, 'epss.impor', 'EPSS_TAHUN', String(tahun), '', 'Mengimpor data awal EPSS ' + tahun + ' dari berkas ceklist');
  return { tahun: tahun };
}};
/* tahun baru (opsional menyalin dari tahun lain) atau ubah lokus/target tahun yang ada */
CC.A['epss.tahun'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var tahun = Math.round(Number(p.tahun)), f = {};
  if (!(tahun >= 2018 && tahun <= 2100)) f.tahun = 'Tahun tidak valid.';
  var lokus = (Array.isArray(p.lokus) ? p.lokus : []).map(function (l) { return { id: CC.str(l.id, 40).toUpperCase().replace(/[^A-Z0-9_]/g, '') || CC.str(l.nama, 40).toUpperCase().replace(/[^A-Z0-9]+/g, '_'), nama: CC.str(l.nama, 120), kegiatan: CC.str(l.kegiatan, 240), rekomendasi: CC.str(l.rekomendasi, 160) }; })
    .filter(function (l) { return l.nama && l.id && l.id !== CC.EPSS_INSTANSI; });
  var seen = {}; lokus = lokus.filter(function (l) { if (seen[l.id]) return false; seen[l.id] = 1; return true; }).slice(0, 8);
  var target = p.target === '' || p.target === null || p.target === undefined ? '' : Number(p.target);
  if (target !== '' && !(target >= 1 && target <= 5)) f.target = 'Target IPS antara 1 dan 5.';
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  var lama = CC.epssTahunRow(tahun), ts = CC.ts();
  var patch = { lokus: JSON.stringify(lokus), lokus_tahun: CC.str(p.lokusTahun, 4), target: target, catatan: CC.str(p.catatan, 600), diperbarui: ts, oleh: ctx.user.nama };
  if (lama) { if (!p.ubah) throw CC.galat('CONFLICT', 'Data EPSS ' + tahun + ' sudah ada. Pilih tahun itu dari filter untuk mengubahnya.'); CC.env.db.update('EPSS_TAHUN', lama.id, patch); }
  else {
    var sumber = p.salinDari ? CC.epssTahunRow(p.salinDari) : null, mS = sumber ? CC.epssIndRows(sumber.tahun) : {};
    CC.env.db.insert('EPSS_TAHUN', [Object.assign({ id: CC.id('EPT'), tahun: tahun, dibuat: ts, dihapus: '' }, patch)]);
    CC.env.db.insert('EPSS_IND', CC.epssDaftarInd().map(function (x) {
      var s = mS[x.kode] ? CC.epssIndOut(mS[x.kode]) : null, nilai = {};
      if (s && p.salinNilai) Object.keys(s.nilai).forEach(function (k) { if (k === CC.EPSS_INSTANSI || lokus.some(function (l) { return l.id === k; })) nilai[k] = s.nilai[k]; });
      return { id: CC.id('EPI'), tahun: tahun, kode: x.kode, nilai: JSON.stringify(nilai), tingkat: s && p.salinNilai && nilai[CC.EPSS_INSTANSI] ? nilai[CC.EPSS_INSTANSI] : '', rekom: s ? s.rekom : '', catatan: '', perbaikan: '', up: '', periksa: '', perbaikan_ok: '', link: '', diperbarui: ts, oleh: ctx.user.nama };
    }));
    if (sumber) {
      var dom = CC.env.db.all('EPSS_CATATAN').filter(function (r) { return String(r.tahun) === String(sumber.tahun) && r.jenis === 'DOMAIN' && !r.dihapus; });
      if (dom.length) CC.env.db.insert('EPSS_CATATAN', dom.map(function (r) { return { id: CC.id('EPC'), tahun: tahun, jenis: 'DOMAIN', kode: r.kode, lokus: '', judul: '', tanggal: '', isi: r.isi, urut: r.urut, diperbarui: ts, oleh: ctx.user.nama, dihapus: '' }; }));
    }
  }
  CC.log(ctx, 'epss.tahun', 'EPSS_TAHUN', String(tahun), '', (lama ? 'Mengubah lokus/target' : 'Membuat') + ' EPSS ' + tahun);
  return { tahun: tahun };
}};
CC.A['epss.hapusTahun'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var t = CC.epssTahunRow(p.tahun); if (!t) throw CC.galat('NOT_FOUND', 'Tahun tidak ditemukan.');
  CC.env.db.update('EPSS_TAHUN', t.id, { dihapus: CC.ts() });
  CC.log(ctx, 'epss.hapusTahun', 'EPSS_TAHUN', String(t.tahun), '', 'Menghapus data EPSS ' + t.tahun);
  return { ok: true };
}};
CC.epssIndAmbil = function (tahun, kode) {
  if (!CC.epssTahunRow(tahun)) throw CC.galat('NOT_FOUND', 'Data EPSS tahun ' + tahun + ' belum ada.');
  if (!CC.epssKodeValid(kode)) throw CC.galat('VALIDATION', 'Kode indikator tidak dikenal.');
  var r = CC.epssIndRows(tahun)[String(kode)];
  if (!r) { r = { id: CC.id('EPI'), tahun: Number(tahun), kode: String(kode), nilai: '{}', tingkat: '', rekom: '', catatan: '', perbaikan: '', up: '', periksa: '', perbaikan_ok: '', link: '', diperbarui: CC.ts(), oleh: '' }; CC.env.db.insert('EPSS_IND', [r]); }
  return r;
};
/* nilai tingkat kematangan: satu atau banyak sel sekaligus [{kode, lokus, nilai}] */
CC.A['epss.nilai'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var t = CC.epssTahunRow(p.tahun); if (!t) throw CC.galat('NOT_FOUND', 'Data EPSS tahun ' + p.tahun + ' belum ada.');
  var kolom = CC.epssLokus(t).map(function (l) { return l.id; }).concat([CC.EPSS_INSTANSI]);
  var daftar = Array.isArray(p.isi) ? p.isi : [{ kode: p.kode, lokus: p.lokus, nilai: p.nilai }];
  daftar.slice(0, 400).forEach(function (x) {
    if (kolom.indexOf(x.lokus) < 0) throw CC.galat('VALIDATION', 'Kolom penilaian tidak dikenal.');
    var n = x.nilai === '' || x.nilai === null || x.nilai === undefined ? null : Math.round(Number(x.nilai));
    if (n !== null && !(n >= 1 && n <= 5)) throw CC.galat('VALIDATION', 'Tingkat kematangan antara 1 dan 5.');
    var r = CC.epssIndAmbil(t.tahun, x.kode), nilai = CC.epssJson(r.nilai, {});
    if (n === null) delete nilai[x.lokus]; else nilai[x.lokus] = n;
    CC.env.db.update('EPSS_IND', r.id, { nilai: JSON.stringify(nilai), diperbarui: CC.ts(), oleh: ctx.user.nama });
  });
  CC.log(ctx, 'epss.nilai', 'EPSS_IND', String(t.tahun), '', 'Mengubah ' + daftar.length + ' nilai tingkat kematangan EPSS ' + t.tahun);
  return { ok: true };
}};
/* rekap, rekomendasi, catatan, perbaikan, status bukti dukung satu indikator */
CC.A['epss.ind'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var r = CC.epssIndAmbil(p.tahun, p.kode), patch = { diperbarui: CC.ts(), oleh: ctx.user.nama };
  if (p.tingkat !== undefined) { var n = p.tingkat === '' || p.tingkat === null ? '' : Math.round(Number(p.tingkat)); if (n !== '' && !(n >= 1 && n <= 5)) throw CC.galat('VALIDATION', 'Tingkat antara 1 dan 5.', { tingkat: 'Pilih 1–5.' }); patch.tingkat = n; }
  [['rekom', 2000], ['catatan', 2000], ['perbaikan', 4000], ['link', 500]].forEach(function (x) { if (p[x[0]] !== undefined) patch[x[0]] = CC.str(p[x[0]], x[1]); });
  [['up', 'up'], ['periksa', 'periksa'], ['perbaikanOk', 'perbaikan_ok']].forEach(function (x) { if (p[x[0]] !== undefined) patch[x[1]] = p[x[0]] ? 'TRUE' : ''; });
  CC.env.db.update('EPSS_IND', r.id, patch);
  CC.log(ctx, 'epss.ind', 'EPSS_IND', r.tahun + '/' + r.kode, '', 'Memperbarui indikator EPSS ' + r.kode + ' (' + r.tahun + ')');
  return { ok: true };
}};
/* narasi domain (DOMAIN), catatan pemeriksaan per kegiatan (PERIKSA), hasil koordinasi (KOORDINASI) */
CC.A['epss.catatan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var t = CC.epssTahunRow(p.tahun); if (!t) throw CC.galat('NOT_FOUND', 'Data EPSS tahun ' + p.tahun + ' belum ada.');
  var jenis = ['DOMAIN', 'PERIKSA', 'KOORDINASI'].indexOf(p.jenis) >= 0 ? p.jenis : null; if (!jenis) throw CC.galat('VALIDATION', 'Jenis catatan tidak dikenal.');
  var daftar = function (a, n) { return (Array.isArray(a) ? a : []).map(function (x) { return CC.str(x, 2000); }).filter(String).slice(0, n || 40); };
  var isi, f = {}, kode = '', lokus = '', judul = '', tanggal = '';
  if (jenis === 'DOMAIN') { kode = String(Math.round(Number(p.kode))); if (!(Number(kode) >= 1 && Number(kode) <= 5)) throw CC.galat('VALIDATION', 'Domain tidak dikenal.'); isi = { uraian: daftar(p.isi && p.isi.uraian), kekurangan: daftar(p.isi && p.isi.kekurangan), rekomendasi: daftar(p.isi && p.isi.rekomendasi) }; }
  else if (jenis === 'PERIKSA') {
    kode = String(p.kode); if (!CC.epssKodeValid(kode)) f.kode = 'Pilih indikator.';
    lokus = CC.str(p.lokus, 40); if (!CC.epssLokus(t).some(function (l) { return l.id === lokus; })) f.lokus = 'Pilih kegiatan/lokus.';
    isi = CC.str(p.isi, 6000); if (isi.length < 3) f.isi = 'Tulis catatan pemeriksaan.';
  } else {
    judul = CC.str(p.judul, 160); if (judul.length < 3) f.judul = 'Tulis judul pertemuan.';
    tanggal = CC.str(p.tanggal, 10); if (tanggal && !CC.validTanggal(tanggal)) f.tanggal = 'Format tanggal tidak valid.';
    var butir = function (a) { return (Array.isArray(a) ? a : []).map(function (x) { return { t: CC.str(x && x.t, 600), sub: daftar(x && x.sub, 20).map(function (s) { return CC.str(s, 600); }) }; }).filter(function (x) { return x.t; }).slice(0, 40); };
    isi = { agenda: butir(p.isi && p.isi.agenda), hasil: butir(p.isi && p.isi.hasil), akun: (p.isi && Array.isArray(p.isi.akun) ? p.isi.akun : []).map(function (a) { return { peran: CC.str(a.peran, 60), nama: CC.str(a.nama, 120), email: CC.str(a.email, 160) }; }).filter(function (a) { return a.nama; }).slice(0, 30) };
  }
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  var ts = CC.ts(), lama = p.id ? CC.env.db.get('EPSS_CATATAN', p.id) : null;
  if (!lama && jenis === 'DOMAIN') lama = CC.env.db.all('EPSS_CATATAN').filter(function (r) { return String(r.tahun) === String(t.tahun) && r.jenis === 'DOMAIN' && String(r.kode) === kode && !r.dihapus; })[0] || null;
  var patch = { jenis: jenis, kode: kode, lokus: lokus, judul: judul, tanggal: tanggal, isi: typeof isi === 'string' ? isi : JSON.stringify(isi), diperbarui: ts, oleh: ctx.user.nama }, id;
  if (lama) { id = lama.id; CC.env.db.update('EPSS_CATATAN', id, patch); }
  else { id = CC.id('EPC'); CC.env.db.insert('EPSS_CATATAN', [Object.assign({ id: id, tahun: Number(t.tahun), urut: CC.env.db.all('EPSS_CATATAN').filter(function (r) { return String(r.tahun) === String(t.tahun); }).length + 1, dihapus: '' }, patch)]); }
  CC.log(ctx, 'epss.catatan', 'EPSS_CATATAN', id, '', (lama ? 'Mengubah' : 'Menambah') + ' catatan EPSS ' + t.tahun + ' (' + jenis.toLowerCase() + ')');
  return { id: id };
}};
CC.A['epss.hapusCatatan'] = { peran: R_SEMUA, tulis: true, fn: function (ctx, p) {
  CC.epssPastikan(ctx, true);
  var r = CC.env.db.get('EPSS_CATATAN', p.id); if (!r || r.dihapus) throw CC.galat('NOT_FOUND', 'Catatan tidak ditemukan.');
  CC.env.db.update('EPSS_CATATAN', r.id, { dihapus: CC.ts() });
  CC.log(ctx, 'epss.hapusCatatan', 'EPSS_CATATAN', r.id, '', 'Menghapus catatan EPSS ' + r.tahun);
  return { ok: true };
}};

/* ===== Logika_Ttd.gs ===== */
/* ===================== Logika_Ttd.gs · Pengumpulan Tanda Tangan (form publik, tanpa login)
   - #/ttd : siapa saja mengisi Nama Lengkap + NRP + tanda tangan (coret langsung / foto kertas / unggah berkas).
     Gambar diolah di browser menjadi PNG berlatar transparan, lalu dikirim sebagai data URL.
   - Berkas PNG disimpan di Google Drive (folder "SIPANDU - Tanda Tangan", tidak dibagikan publik);
     tabel TTD hanya menyimpan ID berkasnya. Satu NRP = satu tanda tangan (kiriman baru menggantikan yang lama).
   - Super Admin (Daftar Hadir → tab Tanda tangan): buka/tutup form, ubah judul, lihat, unduh PNG, hapus, ekspor Excel.
   Adaptor menyediakan CC.env.berkasSimpan(dataUrl, nama) → id, berkasAmbil(id) → dataUrl, berkasHapus(id). */

CC.TTD_SUMBER = { CORET: 'Coret langsung', FOTO: 'Foto kamera', UNGGAH: 'Unggah berkas' };
CC.TTD_MAKS = 1400000;                                           // panjang data URL maksimum (±1 MB gambar)

CC.ttdNrp = function (v) { return String(v || '').replace(/\s+/g, '').toUpperCase().slice(0, 30); };
CC.ttdSetelan = function () {
  return { aktif: CC.setting('TTD_AKTIF') === 'YA', judul: CC.setting('TTD_JUDUL'), ket: CC.setting('TTD_KET'),
    merk: CC.setting('TTD_MERK') !== 'TIDAK', kaki: CC.setting('TTD_KAKI') !== 'TIDAK',
    ph_nama: CC.setting('TTD_PH_NAMA'), ph_nrp: CC.setting('TTD_PH_NRP'), ph_pad: CC.setting('TTD_PH_PAD'),
    base_vercel: CC.setting('TTD_BASE_VERCEL'), base_kediri: CC.setting('TTD_BASE_KEDIRI') };
};
CC.ttdBase = function (v) {                                          // alamat dasar tautan: kosong diizinkan; selain itu wajib http(s) tanpa spasi
  v = String(v == null ? '' : v).trim().replace(/\/+$/, '');
  return v === '' || /^https?:\/\/[^\s\/?#]+(\/[^\s?#]*)?$/.test(v) ? v.slice(0, 200) : null;
};
CC.ttdOut = function (r) {
  return { id: r.id, nama: r.nama, nrp: r.nrp, sumber: r.sumber, sumber_label: CC.TTD_SUMBER[r.sumber] || r.sumber, lebar: Number(r.lebar) || 0, tinggi: Number(r.tinggi) || 0,
    ukuran: Number(r.ukuran) || 0, dibuat: r.dibuat, diperbarui: r.diperbarui || r.dibuat, ada: !!r.berkas_id };
};

/* ---------- Publik */
CC.A['ttd.form'] = { publik: true, fn: function () {
  var s = CC.ttdSetelan();
  return { terbuka: s.aktif, judul: s.judul, ket: s.ket, instansi: CC.setting('NAMA_INSTANSI'), merk: s.merk, kaki: s.kaki, ph_nama: s.ph_nama, ph_nrp: s.ph_nrp, ph_pad: s.ph_pad };
}};

CC.A['ttd.kirim'] = { publik: true, fn: function (ctx, p) {                  // bukan "tulis": berkas Drive dibuat DI LUAR kunci, baris tabel di dalam kunci
  if (CC.setting('TTD_AKTIF') !== 'YA') throw CC.galat('CONFLICT', 'Formulir tanda tangan sedang ditutup.');
  var nama = CC.str(p.nama, 120).replace(/\s+/g, ' ').trim(), nrp = CC.ttdNrp(p.nrp), sumber = CC.TTD_SUMBER[p.sumber] ? p.sumber : 'UNGGAH';
  var gambar = String(p.gambar || ''), f = {};
  if (nama.length < 3) f.nama = 'Tulis nama lengkap.';
  if (!/^[A-Z0-9.\-\/]{3,30}$/.test(nrp)) f.nrp = 'NRP hanya angka/huruf (3–30 karakter).';
  if (!/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(gambar)) f.gambar = 'Tanda tangan belum dibuat.';
  else if (gambar.length > CC.TTD_MAKS) f.gambar = 'Gambar tanda tangan terlalu besar. Coba ulangi.';
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  var kk = 'ttd_n_' + nrp, kn = Number(CC.env.kv.get(kk)) || 0;              // rem: maks. 5 kiriman per NRP per 10 menit
  if (kn >= 5) throw CC.galat('RATE_LIMIT', 'Terlalu sering mengirim untuk NRP ini. Coba lagi 10 menit lagi.');
  CC.env.kv.put(kk, kn + 1, 600);
  var lebar = Math.max(0, Math.min(4000, Number(p.lebar) || 0)), tinggi = Math.max(0, Math.min(4000, Number(p.tinggi) || 0));
  var berkas = CC.env.berkasSimpan(gambar, 'TTD ' + nrp + ' - ' + nama.replace(/[\\\/:*?"<>|]/g, ' ') + '.png');
  var hasil;
  try {
    hasil = CC.env.lock(function () {
      CC._memo = {};
      var ts = CC.ts(), lama = CC.env.db.all('TTD').filter(function (r) { return CC.ttdNrp(r.nrp) === nrp; })[0];
      var isi = { nama: nama, nrp: nrp, sumber: sumber, berkas_id: berkas, lebar: lebar, tinggi: tinggi, ukuran: Math.round(gambar.length * 0.75), diperbarui: ts, dihapus: '' };
      if (lama) { CC.env.db.update('TTD', lama.id, isi); CC.log({ user: { nama: nama } }, 'ttd.kirim', 'TTD', lama.id, '', 'Memperbarui tanda tangan NRP ' + nrp); return { id: lama.id, ganti: lama.dihapus ? '' : lama.berkas_id, baru: false }; }
      var id = CC.id('TTD'); isi.id = id; isi.dibuat = ts;
      CC.env.db.insert('TTD', [isi]);
      CC.log({ user: { nama: nama } }, 'ttd.kirim', 'TTD', id, '', 'Tanda tangan baru NRP ' + nrp);
      return { id: id, ganti: '', baru: true };
    });
  } catch (e) { try { CC.env.berkasHapus(berkas); } catch (x) { } throw e; }
  if (hasil.ganti && hasil.ganti !== berkas) { try { CC.env.berkasHapus(hasil.ganti); } catch (x) { } }
  return { ref: hasil.id, baru: hasil.baru, nama: nama, nrp: nrp };
}};

/* ---------- Super Admin */
CC.A['ttd.daftar'] = { peran: R_ADMIN, fn: function () {
  var rows = CC.env.db.all('TTD').filter(function (r) { return !r.dihapus; }).map(CC.ttdOut)
    .sort(function (a, b) { return String(b.diperbarui).localeCompare(String(a.diperbarui)); });
  return { rows: rows, setelan: CC.ttdSetelan(), sumber: CC.TTD_SUMBER, appUrl: CC.setting('APP_URL') };
}};

CC.A['ttd.gambar'] = { peran: R_ADMIN, fn: function (ctx, p) {
  var r = CC.env.db.get('TTD', CC.str(p.id, 40));
  if (!r || r.dihapus || !r.berkas_id) throw CC.galat('NOT_FOUND', 'Tanda tangan tidak ditemukan.');
  return { id: r.id, gambar: CC.env.berkasAmbil(r.berkas_id), diperbarui: r.diperbarui };
}};

CC.A['ttd.setelan'] = { peran: R_ADMIN, tulis: true, fn: function (ctx, p) {
  var judul = CC.str(p.judul, 120).trim(), ket = CC.str(p.ket, 600).trim(), f = {};
  if (judul.length < 3) f.judul = 'Tulis judul formulir.';
  var bv = CC.ttdBase(p.base_vercel), bk = CC.ttdBase(p.base_kediri);
  if (bv === null) f.base_vercel = 'Tulis alamat lengkap, mis. https://sipandu-black.vercel.app';
  if (bk === null) f.base_kediri = 'Tulis alamat lengkap, mis. https://sipandu.kedirikab.go.id';
  if (Object.keys(f).length) throw CC.galat('VALIDATION', 'Periksa isian.', f);
  CC.setSetting('TTD_AKTIF', p.aktif ? 'YA' : 'TIDAK'); CC.setSetting('TTD_JUDUL', judul); CC.setSetting('TTD_KET', ket);
  CC.setSetting('TTD_MERK', p.merk ? 'YA' : 'TIDAK'); CC.setSetting('TTD_KAKI', p.kaki ? 'YA' : 'TIDAK');
  CC.setSetting('TTD_PH_NAMA', CC.str(p.ph_nama, 120).trim()); CC.setSetting('TTD_PH_NRP', CC.str(p.ph_nrp, 120).trim()); CC.setSetting('TTD_PH_PAD', CC.str(p.ph_pad, 60).trim());
  CC.setSetting('TTD_BASE_VERCEL', bv); CC.setSetting('TTD_BASE_KEDIRI', bk);
  CC.log(ctx, 'ttd.setelan', 'PENGATURAN', '', '', 'Formulir tanda tangan ' + (p.aktif ? 'dibuka' : 'ditutup') + '; pengaturan tampilan diperbarui');
  return CC.ttdSetelan();
}};

CC.A['ttd.hapus'] = { peran: R_ADMIN, fn: function (ctx, p) {                 // baris ditandai dihapus di dalam kunci, berkas Drive dibuang sesudahnya
  if (!CC.PERAN[ctx.user.peran].tulis) throw CC.galat('FORBIDDEN', 'Peran Anda hanya dapat melihat data.');
  var ids = (Array.isArray(p.ids) ? p.ids : [p.id]).map(function (x) { return CC.str(x, 40); }).filter(Boolean).slice(0, 500);
  if (!ids.length) throw CC.galat('VALIDATION', 'Pilih tanda tangan yang akan dihapus.');
  var buang = CC.env.lock(function () {
    CC._memo = {};
    var ts = CC.ts(), b = [];
    ids.forEach(function (id) { var r = CC.env.db.get('TTD', id); if (!r || r.dihapus) return; if (r.berkas_id) b.push(r.berkas_id); CC.env.db.update('TTD', id, { dihapus: ts, berkas_id: '' }); });
    CC.log(ctx, 'ttd.hapus', 'TTD', ids.join(',').slice(0, 200), '', b.length + ' tanda tangan dihapus');
    return b;
  });
  buang.forEach(function (id) { try { CC.env.berkasHapus(id); } catch (x) { } });
  return { dihapus: buang.length };
}};
