<?php
/**
 * Pengendali gerbang: dipakai halaman OPD (index.php) dan halaman admin (login/index.php).
 * Menangani masuk, keluar, batas percobaan, log, lalu menampilkan layar kunci atau isi halaman.
 */
if (!defined('ALUR_DTSEN')) { http_response_code(404); exit; }
require_once __DIR__ . '/inti.php';

function jalankan_gerbang(string $namaRuang): void {
    atur_ruang($namaRuang);
    $admin = ruang()['kode'] === 'admin';

    paksa_https();
    $nonce = kirim_header_aman();
    header('Content-Type: text/html; charset=UTF-8');

    $galat = cek_folder_data();
    if ($galat !== null) {
        http_response_code(503);
        echo '<!doctype html><meta charset="utf-8"><title>Belum siap</title><p>' . e($galat) . '</p>';
        exit;
    }

    mulai_sesi();
    $paket = muat_paket_konten();
    /* URL bersih: tanpa index.php. Akses langsung ke .../index.php dialihkan ke alamat folder. */
    $self = jalur_dasar();
    $jalurMinta = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && preg_match('~/index\.php$~i', $jalurMinta)) {
        header('Location: ' . $self, true, 301); exit;
    }
    $alihkan = function () use ($self) { header('Location: ' . $self, true, 303); exit; };
    $kilat = function (string $jenis, string $teks) { $_SESSION['kilat'] = [$jenis, $teks]; };

    /* ------------------------------------------------------------- POST */
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $aksi = (string) ($_POST['aksi'] ?? '');
        if (!csrf_valid()) { $kilat('galat', 'Formulir kedaluwarsa. Silakan coba lagi.'); $alihkan(); }

        if ($aksi === 'keluar') {
            catat_log('keluar');
            keluarkan_pengguna();
            mulai_sesi();
            $kilat('info', 'Anda sudah keluar.');
            $alihkan();
        }

        if ($aksi === 'masuk') {
            [$boleh, $pesan, $sisaDetik] = status_batas();
            if (!$boleh) {
                catat_log('masuk_ditolak', 'masih dikunci');
                $kilat('kunci', $pesan . ' Coba lagi dalam ' . teks_durasi($sisaDetik) . '.');
                $alihkan();
            }
            $rahasia = (string) ($_POST['kode'] ?? '');
            $formatOk = $admin ? (strlen($rahasia) >= 12 && strlen($rahasia) <= 200)
                               : (strlen($rahasia) === PANJANG_KODE && ctype_digit($rahasia));
            $kunci = null; $varian = ruang()['berkas'];
            if ($formatOk) {
                foreach (berkas_varian() as $b) {
                    $pk = $b === ruang()['berkas'] ? $paket : muat_paket_konten($b);
                    if ($pk !== null && ($kunci = coba_kode($rahasia, $pk)) !== null) { $varian = $b; break; }
                }
            }

            if ($kunci !== null) {
                catat_percobaan(true);
                masukkan_pengguna($kunci);
                $_SESSION['varian'] = $varian;
                catat_log('masuk_berhasil', $varian === 'konten_reset' ? 'kode khusus (reset password)' : '');
                $alihkan();
            }
            $sisa = catat_percobaan(false);
            $salah = $admin ? 'Sandi admin salah.' : 'Kode akses salah.';
            if ($sisa === 0) {
                [, , $sisaDetik] = status_batas();
                catat_log('masuk_gagal', 'perangkat dikunci ' . teks_durasi($sisaDetik));
                $kilat('kunci', 'Terlalu banyak percobaan yang salah. Coba lagi dalam ' . teks_durasi($sisaDetik) . '.');
            } else {
                catat_log('masuk_gagal', 'sisa percobaan ' . $sisa);
                $kilat('galat', $salah . ' Sisa percobaan: ' . $sisa . '.');
            }
            $alihkan();
        }
        $alihkan();
    }

    /* ------------------------------------------------------------- GET: isi halaman */
    $alasan = null;
    $kunci = kunci_pengguna($alasan);
    if ($kunci !== null) {
        $pkSesi = muat_paket_konten((string) ($_SESSION['varian'] ?? ruang()['berkas']));
        $html = $pkSesi !== null ? buka_konten($kunci, $pkSesi) : null;
        if ($html !== null) {
            catat_log('lihat_alur');
            $keluar = '<form method="post" action="' . e($self) . '"><input type="hidden" name="csrf" value="' . e(token_csrf()) . '">'
                    . '<button class="tombol-keluar" name="aksi" value="keluar" type="submit">Keluar</button></form>';
            $ganti = ['{{NONCE}}' => e($nonce), '{{KELUAR}}' => $keluar];
            if ($admin) {
                // Data log disisipkan sebagai JSON yang di-escape (aman dari </script> di user-agent)
                $json = json_encode(baca_log(2000), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
                                                   | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
                $ganti['/*{{LOG}}*/'] = 'var LOG = ' . ($json ?: '[]') . ';';
            }
            $html = strtr($html, $ganti);
            echo '<!doctype html><html lang="id"><head><meta charset="utf-8">'
               . '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
               . '<meta name="robots" content="noindex, nofollow, noarchive">'
               . '<title>' . ($admin ? 'Admin · ' : '') . 'Alur Permohonan Data DTSEN</title>'
               . '<link rel="icon" href="' . ikon_favicon() . '"></head><body>' . $html . '</body></html>';
            exit;
        }
        $alasan = 'sesi_tidak_cocok';
    }
    if ($alasan !== null) {
        catat_log($alasan);
        keluarkan_pengguna();
        mulai_sesi();
        if ($alasan === 'sesi_habis') $kilat('info', 'Sesi berakhir karena tidak ada aktivitas. Silakan masuk lagi.');
    }

    /* ------------------------------------------------------------- GET: layar kunci */
    $k = $_SESSION['kilat'] ?? null;
    unset($_SESSION['kilat']);
    [$boleh, , $sisaKunci] = status_batas();
    tampil_layar_kunci($nonce, $self, $admin, $boleh, (int) $sisaKunci, $k, token_csrf());
}

function ikon_favicon(): string {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%232563EB'/%3E"
         . "%3Cpath d='M9 9h6a4 4 0 0 1 4 4v6a4 4 0 0 0 4 4' fill='none' stroke='white' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E";
}

function tampil_layar_kunci(string $nonce, string $self, bool $admin, bool $boleh, int $sisaKunci, ?array $kilat, string $csrf): void {
    $n = e($nonce);
    $salah = $kilat && $kilat[0] === 'galat';
    ?><!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow, noarchive">
<title><?= $admin ? 'Admin · ' : '' ?>Akses Terbatas · Alur Permohonan Data DTSEN</title>
<link rel="icon" href="<?= ikon_favicon() ?>">
<script nonce="<?= $n ?>">document.documentElement.classList.add('js');</script>
<style nonce="<?= $n ?>">
*{box-sizing:border-box}
html,body{height:100%;margin:0;overflow:hidden}
body{font-family:"Inter","Segoe UI Variable Display","Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif;color:#0B1020;
  -webkit-font-smoothing:antialiased;display:grid;place-items:center;padding:20px;
  background:radial-gradient(900px 600px at 85% 20%,rgba(96,165,250,.28),transparent 60%),radial-gradient(800px 600px at 15% 100%,rgba(167,139,250,.22),transparent 60%),
  radial-gradient(600px 500px at 0 0,rgba(45,212,191,.14),transparent 60%),linear-gradient(180deg,#F5F8FD,#EEF2FA)}
.lantai{position:fixed;left:50%;top:62%;width:1400px;height:1400px;margin:-700px 0 0 -700px;z-index:-1;
  transform:perspective(1200px) rotateX(64deg);border-radius:50%;
  background-image:linear-gradient(rgba(37,99,235,.10) 2px,transparent 2px),linear-gradient(90deg,rgba(37,99,235,.10) 2px,transparent 2px);
  background-size:70px 70px;-webkit-mask-image:radial-gradient(closest-side,#000 30%,transparent);mask-image:radial-gradient(closest-side,#000 30%,transparent);
  animation:geser 6s linear infinite}
@keyframes geser{to{background-position:0 70px,0 0}}
.kartu{position:relative;width:100%;max-width:450px;background:rgba(255,255,255,.82);border-radius:30px;padding:36px 34px 28px;
  box-shadow:inset 0 1px 0 #fff,0 6px 0 #DCE4EF,0 50px 90px -40px rgba(30,58,138,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  animation:masuk .8s cubic-bezier(.2,.8,.2,1) both}
@keyframes masuk{from{opacity:0;transform:translateY(26px) rotateX(10deg)}}
.kartu.goyang{animation:goyang .45s ease}
@keyframes goyang{20%{transform:translateX(-10px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(3px)}}
.ubin{width:70px;height:70px;border-radius:22px;display:grid;place-items:center;color:#fff;margin-bottom:22px;
  background:linear-gradient(160deg,<?= $admin ? '#A78BFA,#7C3AED' : '#60A5FA,#2563EB' ?>);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.5),inset 0 -8px 14px rgba(0,0,0,.16),0 8px 0 <?= $admin ? '#5B21B6' : '#1E40AF' ?>,0 24px 30px -12px rgba(30,58,138,.55);
  animation:apung 4s ease-in-out infinite}
@keyframes apung{50%{transform:translateY(-6px) rotate(-3deg)}}
.balon{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:<?= $admin ? '#7C3AED' : '#2563EB' ?>;background:#fff;
  padding:6px 13px 6px 6px;border-radius:999px;box-shadow:0 3px 0 #DCE4EF,0 10px 18px -10px rgba(15,23,42,.35)}
.balon i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(160deg,<?= $admin ? '#A78BFA,#7C3AED' : '#60A5FA,#2563EB' ?>)}
h1{font-size:38px;letter-spacing:-.05em;line-height:1;margin:16px 0 10px;font-weight:900}
.sub{margin:0 0 24px;color:#5B6578;font-size:16px;line-height:1.5;font-weight:500}
.otp{position:relative;margin-bottom:18px}
.otp input{width:100%;font:inherit;font-size:20px;padding:14px 16px;border:0;border-radius:16px;background:#fff;
  box-shadow:inset 0 2px 4px rgba(15,23,42,.08),0 3px 0 #DCE4EF;outline:none}
.otp input:focus{box-shadow:inset 0 2px 4px rgba(15,23,42,.08),0 3px 0 #DCE4EF,0 0 0 4px rgba(59,130,246,.2)}
.js .kode input{position:absolute;inset:0;opacity:0;font-size:16px;caret-color:transparent;z-index:2;cursor:text}
.kotak{display:none;gap:10px;justify-content:space-between}
.js .kode .kotak{display:flex}
.kotak span{flex:1;height:64px;border-radius:16px;background:#fff;display:grid;place-items:center;
  box-shadow:inset 0 2px 4px rgba(15,23,42,.08),0 4px 0 #DCE4EF;transition:box-shadow .2s,transform .2s}
.kotak span.isi{transform:translateY(-2px)}
.kotak span.isi::after{content:"";width:13px;height:13px;border-radius:50%;background:linear-gradient(160deg,#334155,#0B1020);animation:titik .25s cubic-bezier(.2,.8,.2,1)}
@keyframes titik{from{transform:scale(0)}}
.fokus .kotak span.kursor{box-shadow:inset 0 2px 4px rgba(15,23,42,.08),0 4px 0 #BFD3F5,0 0 0 4px rgba(59,130,246,.18)}
.fokus .kotak span.kursor:not(.isi)::after{content:"";width:2px;height:26px;background:#3B82F6;animation:kedip 1s steps(1) infinite}
@keyframes kedip{50%{opacity:0}}
.salah .kotak span,.salah input{box-shadow:inset 0 2px 4px rgba(220,38,38,.12),0 4px 0 #FCA5A5}
.terkunci .kotak span,.terkunci input{background:#F1F5F9}
.sandi{position:relative}
.sandi button{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:#F1F5F9;border-radius:10px;padding:7px 10px;font:inherit;font-size:12.5px;font-weight:700;color:#475569;cursor:pointer}
.tombol{width:100%;border:0;border-radius:16px;padding:16px;font:inherit;font-weight:800;font-size:16.5px;color:#fff;cursor:pointer;
  background:linear-gradient(180deg,<?= $admin ? '#9F7AFA,#7C3AED' : '#5B9BFA,#2563EB' ?>);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 6px 0 <?= $admin ? '#5B21B6' : '#1E40AF' ?>,0 18px 26px -10px rgba(37,99,235,.6);
  transition:transform .12s,box-shadow .12s,opacity .2s;display:flex;align-items:center;justify-content:center;gap:10px}
.tombol:active{transform:translateY(5px);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 1px 0 <?= $admin ? '#5B21B6' : '#1E40AF' ?>}
.tombol:disabled{opacity:.5;cursor:not-allowed;transform:none}
.putar{width:16px;height:16px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:putar .7s linear infinite;display:none}
.memuat .putar{display:block}
@keyframes putar{to{transform:rotate(360deg)}}
.pesan{min-height:22px;margin:16px 0 0;font-size:14.5px;font-weight:700;text-align:center}
.pesan.galat,.pesan.kunci{color:#DC2626}.pesan.info{color:#2563EB}
.kaki{margin-top:20px;padding-top:16px;border-top:1px solid #E7ECF3;display:flex;gap:8px;align-items:center;justify-content:center;color:#64748B;font-size:13px;font-weight:700}
.kaki i{color:#0E9F6E;display:grid}
@media (max-width:420px){.kartu{padding:28px 20px 22px}.kotak{gap:7px}.kotak span{height:54px}h1{font-size:31px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<div class="lantai" aria-hidden="true"></div>
<main class="kartu" id="kartu">
  <div class="ubin"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><?php
    echo $admin ? '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/><circle cx="12" cy="10.5" r="2.4"/><path d="M8.6 16c.7-1.6 2-2.4 3.4-2.4s2.7.8 3.4 2.4"/>'
                : '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/><path d="M12 14.5v2.5"/>'; ?></svg></div>
  <span class="balon"><i><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><?=
    $admin ? '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z"/>' : '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c.7-4 3.8-6 7.5-6s6.8 2 7.5 6"/>' ?></svg></i><?= $admin ? 'Ruang Admin Diskominfo' : 'Untuk Admin OPD' ?></span>
  <h1><?= $admin ? 'Masuk admin' : 'Akses terbatas' ?></h1>
  <p class="sub"><?= $admin ? 'Masukkan sandi admin untuk membuka alur teknis lengkap dan log akses.'
                            : 'Masukkan kode akses ' . PANJANG_KODE . ' digit untuk membuka alur permohonan data DTSEN.' ?></p>

  <form method="post" action="<?= e($self) ?>" id="form" autocomplete="off">
    <input type="hidden" name="csrf" value="<?= e($csrf) ?>">
    <input type="hidden" name="aksi" value="masuk">
    <div class="otp <?= $admin ? 'sandi' : 'kode' ?><?= $boleh ? '' : ' terkunci' ?><?= $salah ? ' salah' : '' ?>" id="otp">
      <?php if ($admin): ?>
        <input id="kode" name="kode" type="password" autocomplete="current-password" maxlength="200" required aria-label="Sandi admin" placeholder="Sandi admin" <?= $boleh ? 'autofocus' : 'disabled' ?>>
        <button type="button" id="lihat">Lihat</button>
      <?php else: ?>
        <input id="kode" name="kode" type="password" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code"
               maxlength="<?= PANJANG_KODE ?>" required aria-label="Kode akses" <?= $boleh ? 'autofocus' : 'disabled' ?>>
        <div class="kotak" aria-hidden="true"><?= str_repeat('<span></span>', PANJANG_KODE) ?></div>
      <?php endif; ?>
    </div>
    <button class="tombol" id="tombol" type="submit" <?= $boleh ? '' : 'disabled' ?>><span class="putar"></span><span id="tombolTeks"><?= $admin ? 'Masuk' : 'Buka halaman' ?></span></button>
    <p class="pesan <?= $kilat ? e($kilat[0]) : '' ?>" id="pesan" role="status"><?php
      if (!$boleh) echo 'Akses ditahan sementara. Coba lagi dalam <span id="hitung" data-detik="' . $sisaKunci . '">' . e(teks_durasi($sisaKunci)) . '</span>.';
      elseif ($kilat) echo e($kilat[1]);
    ?></p>
  </form>
  <div class="kaki"><i><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></i>Terenkripsi AES-256 · Akses tercatat</div>
</main>
<script nonce="<?= $n ?>">
(function () {
  var ADMIN = <?= $admin ? 'true' : 'false' ?>, N = <?= PANJANG_KODE ?>;
  var input = document.getElementById('kode'), otp = document.getElementById('otp'), form = document.getElementById('form');
  var tombol = document.getElementById('tombol'), kartu = document.getElementById('kartu'), terkirim = false;
  var kotak = otp.querySelectorAll('.kotak span');
  function gambar() {
    var v = input.value;
    for (var i = 0; i < kotak.length; i++) { kotak[i].classList.toggle('isi', i < v.length); kotak[i].classList.toggle('kursor', i === Math.min(v.length, N - 1)); }
  }
  input.addEventListener('input', function () {
    otp.classList.remove('salah');
    if (ADMIN) return;
    var b = input.value.replace(/\D/g, '').slice(0, N);
    if (b !== input.value) input.value = b;
    gambar();
    if (b.length === N) setTimeout(kirim, 160);
  });
  input.addEventListener('focus', function () { otp.classList.add('fokus'); });
  input.addEventListener('blur', function () { otp.classList.remove('fokus'); });
  var lihat = document.getElementById('lihat');
  if (lihat) lihat.addEventListener('click', function () { var p = input.type === 'password'; input.type = p ? 'text' : 'password'; lihat.textContent = p ? 'Sembunyi' : 'Lihat'; input.focus(); });
  function kirim(e) {
    if (e) e.preventDefault();
    if (terkirim || input.disabled) return;
    var ok = ADMIN ? input.value.length >= 12 : input.value.length === N;
    if (!ok) { kartu.classList.remove('goyang'); void kartu.offsetWidth; kartu.classList.add('goyang'); input.focus(); return; }
    terkirim = true; tombol.classList.add('memuat'); tombol.disabled = true;
    document.getElementById('tombolTeks').textContent = 'Memeriksa…';
    form.submit();
  }
  form.addEventListener('submit', kirim);
  if (otp.classList.contains('salah')) kartu.classList.add('goyang');
  gambar();
  var h = document.getElementById('hitung');
  if (h) {
    var s = parseInt(h.getAttribute('data-detik'), 10) || 0;
    var t = setInterval(function () {
      s--; if (s <= 0) { clearInterval(t); location.reload(); return; }
      var m = Math.floor(s / 60), d = s % 60;
      h.textContent = m > 0 ? m + ' menit ' + (d < 10 ? '0' : '') + d + ' detik' : d + ' detik';
    }, 1000);
  }
})();
</script>
</body>
</html>
<?php
}
