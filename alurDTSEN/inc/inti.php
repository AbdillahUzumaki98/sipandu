<?php
/**
 * Inti keamanan halaman Alur Permohonan Data DTSEN.
 *
 * - Isi halaman disimpan terenkripsi AES-256-GCM. Kuncinya diturunkan dari kode akses
 *   (PBKDF2-SHA256, 600.000 iterasi) dan TIDAK disimpan di server. Tanpa kode yang benar,
 *   isi halaman tidak bisa dibaca, bahkan oleh orang yang memegang berkas di hosting.
 * - Kode dicek di server; tidak ada kode di HTML/JavaScript.
 * - Percobaan salah dibatasi per alamat IP (dengan penguncian bertingkat) dan secara global.
 * - Setiap aktivitas dicatat ke log yang juga terenkripsi AES-256-GCM.
 *
 * Kompatibel PHP 7.4 – 8.x dengan ekstensi OpenSSL.
 */
if (!defined('ALUR_DTSEN')) { http_response_code(404); exit; }

/* ===================================================================== PENGATURAN */
const PANJANG_KODE        = 6;        // jumlah digit kode akses (samakan dengan kode yang dibuat)
const BATAS_SALAH_PER_IP  = 5;        // salah berturut-turut sebelum IP dikunci
const KUNCI_AWAL_DETIK    = 900;      // kuncian pertama 15 menit, berlipat ganda tiap kuncian berikutnya
const KUNCI_AWAL_ADMIN_DETIK = 1800;  // halaman admin: kuncian pertama 30 menit
const KUNCI_MAKS_DETIK    = 86400;    // kuncian terlama 24 jam
const BATAS_SALAH_GLOBAL  = 100;      // total salah dari semua IP dalam 1 jam sebelum semua percobaan ditahan
const SESI_MAKS_DIAM      = 1800;     // keluar otomatis setelah 30 menit tanpa aktivitas
const SESI_MAKS_TOTAL     = 28800;    // sesi berlaku maksimal 8 jam
const WAJIB_HTTPS         = true;     // alihkan otomatis ke https:// (matikan hanya untuk uji lokal)
const PERCAYA_CLOUDFLARE  = false;    // true hanya bila situs memakai proxy Cloudflare
const LOG_MAKS_BYTE       = 2000000;  // log diputar setelah ±2 MB
const ZONA_WAKTU          = 'Asia/Jakarta';

define('DIR_DATA', dirname(__DIR__) . '/data');
const PENJAGA = "<?php http_response_code(404); exit; ?>\n";   // baris pertama setiap berkas data
const AAD_LOG    = 'alur-dtsen-log-v1';

/* ===================================================================== ruang: OPD & admin */
/**
 * Dua ruang terpisah: halaman OPD (kode angka) dan halaman admin /login (sandi).
 * Masing-masing punya konten terenkripsi, sesi, kuki, dan batas percobaan sendiri.
 */
function atur_ruang(string $r): void { $GLOBALS['ALUR_RUANG'] = ($r === 'admin') ? 'admin' : 'opd'; }

function ruang(): array {
    static $cfg = [
        'opd'   => ['kode' => 'opd',   'sesi' => 'alur_sid', 'kuki' => 'alur_k',  'berkas' => 'konten',
                    'aad' => 'alur-dtsen-opd-v2',   'kunci_awal' => KUNCI_AWAL_DETIK],
        'admin' => ['kode' => 'admin', 'sesi' => 'alur_adm', 'kuki' => 'alur_ka', 'berkas' => 'konten_admin',
                    'aad' => 'alur-dtsen-admin-v2', 'kunci_awal' => KUNCI_AWAL_ADMIN_DETIK],
    ];
    return $cfg[$GLOBALS['ALUR_RUANG'] ?? 'opd'];
}

date_default_timezone_set(ZONA_WAKTU);

/* ===================================================================== berkas data terlindung */
function berkas_data(string $nama): string { return DIR_DATA . '/' . $nama . '.php'; }

function baca_terlindung(string $nama): ?string {
    $f = berkas_data($nama);
    if (!is_file($f)) return null;
    $isi = (string) file_get_contents($f);
    return strncmp($isi, PENJAGA, strlen(PENJAGA)) === 0 ? substr($isi, strlen(PENJAGA)) : null;
}

function tulis_terlindung(string $nama, string $isi): void {
    $f = berkas_data($nama);
    $tmp = $f . '.' . bin2hex(random_bytes(6)) . '.tmp';
    if (file_put_contents($tmp, PENJAGA . $isi, LOCK_EX) === false) {
        throw new RuntimeException('Folder data tidak dapat ditulis.');
    }
    @chmod($tmp, 0600);
    rename($tmp, $f);
}

/** Jalankan fungsi dalam kuncian berkas agar aman dari permintaan bersamaan. */
function dengan_kunci(string $nama, callable $fn) {
    $h = fopen(DIR_DATA . '/.' . $nama . '.lock', 'c');
    if ($h === false) throw new RuntimeException('Folder data tidak dapat ditulis.');
    flock($h, LOCK_EX);
    try { return $fn(); } finally { flock($h, LOCK_UN); fclose($h); }
}

/* ===================================================================== kripto AES-256-GCM */
function b64e(string $s): string { return base64_encode($s); }
function b64d(string $s): string { return (string) base64_decode($s, true); }

function aes_enkrip(string $plain, string $kunci, string $aad): string {
    $iv = random_bytes(12);
    $tag = '';
    $ct = openssl_encrypt($plain, 'aes-256-gcm', $kunci, OPENSSL_RAW_DATA, $iv, $tag, $aad, 16);
    if ($ct === false) throw new RuntimeException('Enkripsi gagal.');
    return b64e($iv) . '.' . b64e($tag) . '.' . b64e($ct);
}

function aes_dekrip(string $blob, string $kunci, string $aad): ?string {
    $bag = explode('.', trim($blob));
    if (count($bag) !== 3) return null;
    [$iv, $tag, $ct] = array_map('b64d', $bag);
    if (strlen($iv) !== 12 || strlen($tag) !== 16) return null;
    $p = openssl_decrypt($ct, 'aes-256-gcm', $kunci, OPENSSL_RAW_DATA, $iv, $tag, $aad);
    return $p === false ? null : $p;
}

/* ===================================================================== rahasia server (untuk log & hash IP) */
function rahasia_server(): array {
    static $r = null;
    if ($r !== null) return $r;
    return $r = dengan_kunci('rahasia', function () {
        $isi = baca_terlindung('rahasia');
        $d = $isi ? json_decode($isi, true) : null;
        if (!is_array($d) || empty($d['kunci_log']) || empty($d['garam_ip'])) {
            $d = ['kunci_log' => b64e(random_bytes(32)), 'garam_ip' => b64e(random_bytes(32)), 'dibuat' => date('c')];
            tulis_terlindung('rahasia', json_encode($d));
        }
        return ['kunci_log' => b64d($d['kunci_log']), 'garam_ip' => b64d($d['garam_ip'])];
    });
}

/* ===================================================================== konten terenkripsi */
/**
 * Daftar paket konten yang boleh dibuka. Ruang OPD memakai SEMUA berkas data/konten*.php
 * (kecuali konten_admin.php), jadi kode akses baru cukup dengan menambah berkas baru
 * tanpa mengubah kode PHP ini. Contoh: konten.php, konten_reset.php, konten_opd2.php, konten_opd3.php.
 * Halaman admin hanya memakai konten_admin.php.
 */
function berkas_varian(): array {
    static $daftar = null;
    if ($daftar !== null) return $daftar;
    if (ruang()['kode'] !== 'opd') return $daftar = [ruang()['berkas']];

    $daftar = [ruang()['berkas']];
    $lain = glob(DIR_DATA . '/konten_*.php') ?: [];
    sort($lain);
    foreach ($lain as $f) {
        $nama = basename($f, '.php');
        if ($nama === 'konten_admin' || !preg_match('/^konten_[a-z0-9_]+$/', $nama)) continue;
        if (!in_array($nama, $daftar, true)) $daftar[] = $nama;
    }
    return $daftar;
}

function muat_paket_konten(?string $berkas = null): ?array {
    $berkas = $berkas ?? ruang()['berkas'];
    if (!in_array($berkas, berkas_varian(), true)) return null;
    $isi = baca_terlindung($berkas);
    $d = $isi ? json_decode($isi, true) : null;
    return (is_array($d) && ($d['v'] ?? 0) === 2 && ($d['ruang'] ?? '') === ruang()['kode']) ? $d : null;
}

/** Coba buka konten dengan kode. Mengembalikan kunci 32 byte bila benar, null bila salah. */
function coba_kode(string $kode, array $paket): ?string {
    $kunci = hash_pbkdf2('sha256', $kode, b64d($paket['salt']), (int) $paket['iter'], 32, true);
    $blob = $paket['iv'] . '.' . $paket['tag'] . '.' . $paket['ct'];
    return aes_dekrip($blob, $kunci, ruang()['aad']) === null ? null : $kunci;
}

function buka_konten(string $kunci, array $paket): ?string {
    return aes_dekrip($paket['iv'] . '.' . $paket['tag'] . '.' . $paket['ct'], $kunci, ruang()['aad']);
}

/* ===================================================================== permintaan */
function pakai_https(): bool {
    if (!empty($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off') return true;
    if (($_SERVER['SERVER_PORT'] ?? '') == 443) return true;
    return strtolower((string) ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function host_lokal(): bool {
    $h = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
    return in_array($h, ['localhost', '127.0.0.1', '[::1]'], true);
}

function ip_klien(): string {
    if (PERCAYA_CLOUDFLARE && !empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        $ip = (string) $_SERVER['HTTP_CF_CONNECTING_IP'];
        if (filter_var($ip, FILTER_VALIDATE_IP)) return $ip;
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function jalur_dasar(): string {
    $d = rtrim(str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/'))), '/');
    return $d === '' ? '/' : $d . '/';
}

/** Header keamanan + Content-Security-Policy dengan nonce. Mengembalikan nonce. */
function kirim_header_aman(): string {
    $nonce = b64e(random_bytes(18));
    header("Content-Security-Policy: default-src 'none'; script-src 'nonce-$nonce'; style-src 'nonce-$nonce'; "
         . "img-src 'self' data:; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    header('X-Frame-Options: DENY');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: no-referrer');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    header('Cross-Origin-Opener-Policy: same-origin');
    header('Cross-Origin-Resource-Policy: same-origin');
    header('Cache-Control: no-store, no-cache, must-revalidate, private');
    header('Pragma: no-cache');
    header('X-Robots-Tag: noindex, nofollow, noarchive');
    if (pakai_https()) header('Strict-Transport-Security: max-age=31536000');
    return $nonce;
}

function paksa_https(): void {
    if (WAJIB_HTTPS && !pakai_https() && !host_lokal()) {
        $host = preg_replace('/[^A-Za-z0-9.\-:\[\]]/', '', (string) ($_SERVER['HTTP_HOST'] ?? ''));
        $uri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
        header('Location: https://' . $host . $uri, true, 301);
        exit;
    }
}

/* ===================================================================== sesi */

function opsi_kuki(int $kedaluwarsa = 0): array {
    return ['expires' => $kedaluwarsa, 'path' => jalur_dasar(), 'secure' => pakai_https(),
            'httponly' => true, 'samesite' => 'Strict'];
}

function mulai_sesi(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    session_name(ruang()['sesi']);
    $o = opsi_kuki();
    session_set_cookie_params(['lifetime' => 0, 'path' => $o['path'], 'secure' => $o['secure'],
                               'httponly' => true, 'samesite' => 'Strict']);
    session_start();
}

function token_csrf(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(24));
    return $_SESSION['csrf'];
}

function csrf_valid(): bool {
    return !empty($_SESSION['csrf']) && is_string($_POST['csrf'] ?? null) && hash_equals($_SESSION['csrf'], $_POST['csrf']);
}

/**
 * Simpan kunci konten di sesi dalam bentuk terbungkus (AES-256-GCM) dengan rahasia acak yang
 * hanya ada di kuki browser. Berkas sesi di server saja, atau kuki saja, tidak cukup untuk membuka konten.
 */
function masukkan_pengguna(string $kunci): void {
    session_regenerate_id(true);
    $pembungkus = random_bytes(32);
    $_SESSION = [
        'kunci' => aes_enkrip($kunci, $pembungkus, 'bungkus-sesi'),
        'mulai' => time(), 'aktif' => time(),
        'ua'    => hash('sha256', (string) ($_SERVER['HTTP_USER_AGENT'] ?? '')),
        'csrf'  => bin2hex(random_bytes(24)),
    ];
    setcookie(ruang()['kuki'], b64e($pembungkus), opsi_kuki());
}

/** Mengembalikan kunci konten bila pengguna sah, atau null. $alasan diisi bila sesi berakhir. */
function kunci_pengguna(?string &$alasan = null): ?string {
    if (empty($_SESSION['kunci'])) return null;
    $now = time();
    if ($now - (int) $_SESSION['aktif'] > SESI_MAKS_DIAM || $now - (int) $_SESSION['mulai'] > SESI_MAKS_TOTAL) {
        $alasan = 'sesi_habis'; return null;
    }
    if (!hash_equals((string) $_SESSION['ua'], hash('sha256', (string) ($_SERVER['HTTP_USER_AGENT'] ?? '')))) {
        $alasan = 'sesi_tidak_cocok'; return null;
    }
    $pembungkus = b64d((string) ($_COOKIE[ruang()['kuki']] ?? ''));
    if (strlen($pembungkus) !== 32) { $alasan = 'sesi_tidak_cocok'; return null; }
    $kunci = aes_dekrip((string) $_SESSION['kunci'], $pembungkus, 'bungkus-sesi');
    if ($kunci === null || strlen($kunci) !== 32) { $alasan = 'sesi_tidak_cocok'; return null; }
    $_SESSION['aktif'] = $now;
    return $kunci;
}

function keluarkan_pengguna(): void {
    $_SESSION = [];
    setcookie(ruang()['kuki'], '', opsi_kuki(time() - 3600));
    setcookie(ruang()['sesi'], '', opsi_kuki(time() - 3600));
    if (session_status() === PHP_SESSION_ACTIVE) session_destroy();
}

/* ===================================================================== batas percobaan */
function kunci_ip(): string { return ruang()['kode'] . ':' . hash_hmac('sha256', ip_klien(), rahasia_server()['garam_ip']); }

function muat_batas(): array {
    $isi = baca_terlindung('batas');
    $d = $isi ? json_decode($isi, true) : null;
    if (!is_array($d)) $d = [];
    $d += ['ip' => [], 'global' => []];
    if (!isset($d['global']['opd']) || !is_array($d['global']['opd'])) $d['global'] = ['opd' => [], 'admin' => []];
    $batasWaktu = time() - 3600;
    foreach (['opd', 'admin'] as $r) {
        $d['global'][$r] = array_values(array_filter((array) ($d['global'][$r] ?? []), function ($t) use ($batasWaktu) { return $t > $batasWaktu; }));
    }
    foreach ($d['ip'] as $k => $v) {   // bersihkan catatan lama (> 7 hari tanpa aktivitas)
        if (($v['akhir'] ?? 0) < time() - 604800) unset($d['ip'][$k]);
    }
    return $d;
}

/** Cek apakah boleh mencoba. Mengembalikan [boleh, pesan, sisa_detik]. */
function status_batas(): array {
    return dengan_kunci('batas', function () {
        $d = muat_batas();
        $g = $d['global'][ruang()['kode']];
        if (count($g) >= BATAS_SALAH_GLOBAL) {
            $sisa = max(60, min($g) + 3600 - time());
            return [false, 'Terlalu banyak percobaan dari berbagai perangkat. Akses ditahan sementara.', $sisa];
        }
        $r = $d['ip'][kunci_ip()] ?? null;
        if ($r && ($r['sampai'] ?? 0) > time()) {
            return [false, 'Terlalu banyak percobaan yang salah dari perangkat ini.', $r['sampai'] - time()];
        }
        return [true, '', 0];
    });
}

/** Catat hasil percobaan. Mengembalikan sisa percobaan sebelum dikunci (untuk pesan). */
function catat_percobaan(bool $berhasil): int {
    return dengan_kunci('batas', function () use ($berhasil) {
        $d = muat_batas();
        $k = kunci_ip();
        $r = $d['ip'][$k] ?? ['salah' => 0, 'sampai' => 0, 'kali' => 0, 'akhir' => 0];
        $r['akhir'] = time();
        $sisa = BATAS_SALAH_PER_IP;
        if ($berhasil) {
            $r['salah'] = 0; $r['kali'] = 0; $r['sampai'] = 0;
        } else {
            $d['global'][ruang()['kode']][] = time();
            $r['salah']++;
            if ($r['salah'] >= BATAS_SALAH_PER_IP) {
                $r['sampai'] = time() + min(KUNCI_MAKS_DETIK, ruang()['kunci_awal'] * (2 ** $r['kali']));
                $r['kali']++;
                $r['salah'] = 0;
                $sisa = 0;
            } else {
                $sisa = BATAS_SALAH_PER_IP - $r['salah'];
            }
        }
        $d['ip'][$k] = $r;
        tulis_terlindung('batas', json_encode($d));
        return $sisa;
    });
}

function teks_durasi(int $detik): string {
    if ($detik >= 3600) { $j = intdiv($detik, 3600); $m = intdiv($detik % 3600, 60); return $j . ' jam' . ($m ? " $m menit" : ''); }
    if ($detik >= 60) return ceil($detik / 60) . ' menit';
    return $detik . ' detik';
}

/* ===================================================================== log aktivitas terenkripsi */
function catat_log(string $peristiwa, string $ket = ''): void {
    try {
        $baris = json_encode([
            'waktu' => date('Y-m-d H:i:s'),
            'ruang' => ruang()['kode'],
            'peristiwa' => $peristiwa,
            'ip' => ip_klien(),
            'perangkat' => potong((string) ($_SERVER['HTTP_USER_AGENT'] ?? '-'), 180),
            'ket' => $ket,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $enk = aes_enkrip($baris, rahasia_server()['kunci_log'], AAD_LOG) . "\n";
        dengan_kunci('log', function () use ($enk) {
            $f = berkas_data('log');
            if (is_file($f) && filesize($f) > LOG_MAKS_BYTE) rename($f, berkas_data('log_lama'));
            if (!is_file($f)) { file_put_contents($f, PENJAGA, LOCK_EX); @chmod($f, 0600); }
            file_put_contents($f, $enk, FILE_APPEND | LOCK_EX);
        });
    } catch (Throwable $e) {
        // log tidak boleh membuat halaman gagal
    }
}

function baca_log(int $maks = 2000): array {
    $hasil = [];
    $kunci = rahasia_server()['kunci_log'];
    foreach (['log', 'log_lama'] as $nama) {
        $isi = baca_terlindung($nama);
        if (!$isi) continue;
        $baris = array_reverse(array_filter(explode("\n", $isi)));
        foreach ($baris as $b) {
            $p = aes_dekrip($b, $kunci, AAD_LOG);
            $d = $p ? json_decode($p, true) : null;
            if ($d) $hasil[] = $d; else $hasil[] = ['waktu' => '-', 'peristiwa' => 'rusak', 'ip' => '-', 'perangkat' => '-', 'ket' => 'baris log tidak valid'];
            if (count($hasil) >= $maks) return $hasil;
        }
    }
    return $hasil;
}

/* ===================================================================== utilitas */
function potong(string $s, int $n): string {
    return function_exists('mb_substr') ? mb_substr($s, 0, $n) : substr($s, 0, $n);
}

function e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

function cek_folder_data(): ?string {
    if (!is_dir(DIR_DATA)) return 'Layanan belum siap (kode 1).';
    if (!is_writable(DIR_DATA)) return 'Layanan belum siap (kode 2).';
    if (!extension_loaded('openssl')) return 'Layanan belum siap (kode 3).';
    if (muat_paket_konten() === null) return 'Layanan belum siap (kode 4).';
    return null;
}