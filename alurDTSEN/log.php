<?php
/** Penampil log akses (terenkripsi AES-256-GCM). Hanya bisa dibuka setelah memasukkan kode akses. */
define('ALUR_DTSEN', true);
require __DIR__ . '/inc/inti.php';

paksa_https();
$nonce = kirim_header_aman();
header('Content-Type: text/html; charset=UTF-8');
if (cek_folder_data() !== null) { header('Location: index.php', true, 303); exit; }

mulai_sesi();
$alasan = null;
if (kunci_pengguna($alasan) === null) { header('Location: index.php', true, 303); exit; }

catat_log('lihat_log');
$log = baca_log(1000);

$NAMA = [
    'masuk_berhasil' => ['Masuk berhasil', 'ok'], 'masuk_gagal' => ['Kode salah', 'galat'],
    'masuk_ditolak' => ['Ditolak (terkunci)', 'galat'], 'lihat_alur' => ['Membuka halaman', 'info'],
    'lihat_log' => ['Membuka log', 'info'], 'keluar' => ['Keluar', 'abu'],
    'sesi_habis' => ['Sesi habis', 'abu'], 'sesi_tidak_cocok' => ['Sesi tidak sah', 'galat'], 'rusak' => ['Baris rusak', 'galat'],
];
$hari = date('Y-m-d');
$jmlHariIni = count(array_filter($log, function ($r) use ($hari) { return strpos((string) $r['waktu'], $hari) === 0; }));
$jmlGagal = count(array_filter($log, function ($r) { return in_array($r['peristiwa'], ['masuk_gagal', 'masuk_ditolak'], true); }));
$jmlIp = count(array_unique(array_column($log, 'ip')));
?><!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Log Akses · Alur Permohonan Data DTSEN</title>
<style nonce="<?= e($nonce) ?>">
*{box-sizing:border-box}
body{margin:0;font-family:"Inter","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#0B1020;background:#F4F6FB;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:radial-gradient(800px 500px at 10% 0%,rgba(59,130,246,.14),transparent 60%),radial-gradient(700px 500px at 95% 10%,rgba(124,58,237,.10),transparent 60%)}
.wadah{max-width:1200px;margin:0 auto;padding:36px 24px 60px}
a.kembali{display:inline-flex;gap:6px;align-items:center;color:#2563EB;font-weight:600;text-decoration:none;font-size:14px}
h1{font-size:40px;letter-spacing:-.045em;margin:14px 0 6px}
.sub{color:#64748B;margin:0 0 24px}
.angka{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:22px}
.angka div{background:rgba(255,255,255,.75);border:1px solid #fff;border-radius:14px;padding:12px 16px;box-shadow:0 12px 30px -14px rgba(15,23,42,.2);min-width:150px}
.angka b{display:block;font-size:24px;letter-spacing:-.03em}.angka span{font-size:13px;color:#64748B}
.tabel{background:#fff;border:1px solid #E4E9F1;border-radius:18px;overflow:auto;box-shadow:0 14px 34px -16px rgba(15,23,42,.2)}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th{text-align:left;background:#F8FAFC;color:#64748B;font-size:12px;letter-spacing:.04em;text-transform:uppercase;padding:11px 14px;border-bottom:1px solid #E4E9F1;white-space:nowrap}
td{padding:10px 14px;border-bottom:1px solid #F0F3F7;vertical-align:top}
tr:last-child td{border-bottom:0}
td.perangkat{color:#64748B;max-width:380px;font-size:12.5px}
.p{display:inline-block;padding:3px 9px;border-radius:999px;font-weight:700;font-size:12px;white-space:nowrap}
.ok{background:#E6F7F0;color:#0E9F6E}.galat{background:#FEF2F2;color:#DC2626}.info{background:#EAF1FE;color:#2563EB}.abu{background:#F1F5F9;color:#64748B}
.kosong{padding:40px;text-align:center;color:#64748B}
</style>
</head>
<body>
<div class="wadah">
  <a class="kembali" href="index.php">&larr; Kembali ke alur</a>
  <h1>Log akses</h1>
  <p class="sub">Tersimpan terenkripsi AES-256-GCM di server dan hanya terbaca setelah kode akses dimasukkan. Menampilkan <?= count($log) ?> catatan terbaru.</p>
  <div class="angka">
    <div><b><?= $jmlHariIni ?></b><span>aktivitas hari ini</span></div>
    <div><b><?= $jmlGagal ?></b><span>percobaan gagal / ditolak</span></div>
    <div><b><?= $jmlIp ?></b><span>alamat IP berbeda</span></div>
  </div>
  <div class="tabel">
  <?php if (!$log): ?>
    <div class="kosong">Belum ada catatan.</div>
  <?php else: ?>
    <table>
      <thead><tr><th>Waktu</th><th>Peristiwa</th><th>Alamat IP</th><th>Keterangan</th><th>Perangkat</th></tr></thead>
      <tbody>
      <?php foreach ($log as $r): $n = $NAMA[$r['peristiwa']] ?? [$r['peristiwa'], 'abu']; ?>
        <tr>
          <td><?= e((string) $r['waktu']) ?></td>
          <td><span class="p <?= $n[1] ?>"><?= e($n[0]) ?></span></td>
          <td><?= e((string) $r['ip']) ?></td>
          <td><?= e((string) ($r['ket'] ?? '')) ?></td>
          <td class="perangkat"><?= e((string) ($r['perangkat'] ?? '')) ?></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  <?php endif; ?>
  </div>
</div>
</body>
</html>
