/* hal-ttd.js — Pengumpulan Tanda Tangan
   - #/ttd (publik, tanpa login): Nama Lengkap, NRP, dan tanda tangan dengan tiga cara:
       1) coret langsung di layar, 2) foto tanda tangan di atas kertas lewat kamera, 3) unggah berkas gambar.
     Foto/unggahan diolah di browser: cahaya diratakan, latar kertas dihapus (ambang lunak), bintik kecil dibuang,
     lalu dipotong rapat → PNG berlatar transparan. Pengguna melihat hasilnya sebelum menekan Simpan.
   - Daftar Hadir → tab Tanda Tangan (Super Admin): buka/tutup form, judul, tautan & QR, daftar + pratinjau, unduh PNG, hapus, ekspor Excel. */
'use strict';

aksiBaca('ttd.form ttd.daftar ttd.gambar');

/* =============== pengolah gambar tanda tangan */
var TtdOlah = {
  TINTA: { hitam: [17, 17, 26], biru: [22, 48, 140] },
  kanvas: function (w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; },
  muatGambar: function (berkas) {
    return new Promise(function (ok, gagal) {
      if (berkas && berkas.type && !/^image\//.test(berkas.type)) return gagal(new Error('Pilih berkas gambar (JPG atau PNG).'));
      if (berkas && berkas.size > 15 * 1024 * 1024) return gagal(new Error('Berkas terlalu besar (maks. 15 MB).'));
      var url = URL.createObjectURL(berkas), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); ok(img); };
      img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Gambar tidak bisa dibaca. Gunakan JPG atau PNG.')); };
      img.src = url;
    });
  },
  /* gambar/video → kanvas (sisi terpanjang ≤ maks); potong = bagian {x,y,w,h} dalam pecahan 0..1 */
  keKanvas: function (sumber, maks, potong) {
    var sw = sumber.videoWidth || sumber.naturalWidth || sumber.width, sh = sumber.videoHeight || sumber.naturalHeight || sumber.height, sx = 0, sy = 0;
    if (potong) { sx = sw * potong.x; sy = sh * potong.y; sw = sw * potong.w; sh = sh * potong.h; }
    var k = Math.min(1, maks / Math.max(sw, sh)), c = this.kanvas(Math.round(sw * k), Math.round(sh * k)), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(sumber, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  },
  /* PNG yang sudah transparan (mis. hasil scan bersih) tidak perlu dihapus latarnya */
  sudahTransparan: function (c) {
    var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 0, t = 0;
    for (var i = 3; i < d.length; i += 4 * 7) { n++; if (d[i] < 200) t++; }
    return n > 0 && t / n > 0.05;
  },
  /* inti: hapus latar kertas. o.tebal −1..1 (tipis..tebal), o.tinta 'asli'|'hitam'|'biru', o.tepi = buang garis tepi kertas */
  hapusLatar: function (src, o) {
    o = o || {};
    var w = src.width, h = src.height, n = w * h, im = src.getContext('2d').getImageData(0, 0, w, h), d = im.data, L = new Float32Array(n), i, j, x, y;
    for (i = 0, j = 0; i < n; i++, j += 4) L[i] = d[j + 3] < 128 ? 255 : 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
    /* 1) terang latar per sel (persentil 90) → ratakan bayangan & cahaya miring */
    var cs = Math.max(8, Math.round(Math.max(w, h) / 30)), gw = Math.ceil(w / cs), gh = Math.ceil(h / cs), g = new Float32Array(gw * gh), buf = [];
    for (var gy = 0; gy < gh; gy++) for (var gx = 0; gx < gw; gx++) {
      buf.length = 0;
      for (y = gy * cs; y < Math.min(h, (gy + 1) * cs); y += 2) for (x = gx * cs; x < Math.min(w, (gx + 1) * cs); x += 2) buf.push(L[y * w + x]);
      buf.sort(function (a, b) { return a - b; });
      g[gy * gw + gx] = buf.length ? buf[Math.floor(buf.length * 0.9)] : 255;
    }
    var g2 = new Float32Array(g.length);                                  // sel yang tertutup tinta tebal: ambil tetangga paling terang
    for (gy = 0; gy < gh; gy++) for (gx = 0; gx < gw; gx++) { var m = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var a = gx + dx, b = gy + dy; if (a >= 0 && b >= 0 && a < gw && b < gh) m = Math.max(m, g[b * gw + a]); } g2[gy * gw + gx] = m; }
    for (gy = 0; gy < gh; gy++) for (gx = 0; gx < gw; gx++) { var s = 0, c = 0; for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { a = gx + dx; b = gy + dy; if (a >= 0 && b >= 0 && a < gw && b < gh) { s += g2[b * gw + a]; c++; } } g[gy * gw + gx] = s / c; }
    /* 2) ambang lunak terhadap latar setempat (tepi goresan tetap halus) */
    var t = Math.max(-1, Math.min(1, Number(o.tebal) || 0)), hi = 0.86 + 0.07 * t, lo = hi - 0.24, warna = TtdOlah.TINTA[o.tinta] || null;
    var A = new Uint8ClampedArray(n);
    for (y = 0; y < h; y++) {
      var fy = Math.max(0, Math.min(gh - 1, (y + 0.5) / cs - 0.5)), y0 = Math.floor(fy), y1 = Math.min(gh - 1, y0 + 1), ty = fy - y0;
      for (x = 0; x < w; x++) {
        var fx = Math.max(0, Math.min(gw - 1, (x + 0.5) / cs - 0.5)), x0 = Math.floor(fx), x1 = Math.min(gw - 1, x0 + 1), tx = fx - x0;
        var bg = (g[y0 * gw + x0] * (1 - tx) + g[y0 * gw + x1] * tx) * (1 - ty) + (g[y1 * gw + x0] * (1 - tx) + g[y1 * gw + x1] * tx) * ty;
        i = y * w + x;
        var v = L[i] / Math.max(bg, 40);
        A[i] = v >= hi ? 0 : v <= lo ? 255 : Math.round((hi - v) / (hi - lo) * 255);
        j = i * 4;
        if (A[i]) {
          if (warna) { d[j] = warna[0]; d[j + 1] = warna[1]; d[j + 2] = warna[2]; }
          else { var al = Math.max(A[i] / 255, 0.35); for (var k = 0; k < 3; k++) d[j + k] = Math.max(0, Math.min(255, (d[j + k] - (1 - al) * bg) / al * 0.85)); }   // pisahkan warna tinta dari kertas
        }
      }
    }
    /* 3) buang bintik & (untuk foto kamera) garis tepi kertas/meja */
    var lab = new Int32Array(n), tumpuk = new Int32Array(n), minLuas = Math.max(8, Math.round(n * 0.00004)), id = 0;
    for (i = 0; i < n; i++) {
      if (A[i] < 96 || lab[i]) continue;
      id++; var sp = 0, luas = 0, kena = 0, anggota = []; tumpuk[sp++] = i; lab[i] = id;
      while (sp) {
        var p = tumpuk[--sp]; luas++; anggota.push(p);
        var px = p % w, py = (p - px) / w;
        if (px === 0) kena |= 1; if (px === w - 1) kena |= 2; if (py === 0) kena |= 4; if (py === h - 1) kena |= 8;
        if (px > 0 && A[p - 1] >= 96 && !lab[p - 1]) { lab[p - 1] = id; tumpuk[sp++] = p - 1; }
        if (px < w - 1 && A[p + 1] >= 96 && !lab[p + 1]) { lab[p + 1] = id; tumpuk[sp++] = p + 1; }
        if (py > 0 && A[p - w] >= 96 && !lab[p - w]) { lab[p - w] = id; tumpuk[sp++] = p - w; }
        if (py < h - 1 && A[p + w] >= 96 && !lab[p + w]) { lab[p + w] = id; tumpuk[sp++] = p + w; }
      }
      var sisi = (kena & 1 ? 1 : 0) + (kena & 2 ? 1 : 0) + (kena & 4 ? 1 : 0) + (kena & 8 ? 1 : 0);
      if (luas < minLuas || (o.tepi && sisi >= 2) || (o.tepi && sisi === 1 && luas > n * 0.08)) anggota.forEach(function (q) { A[q] = 0; });
    }
    for (i = 0; i < n; i++) {                                              // sisa kabut tipis di luar goresan
      var al2 = A[i];
      if (al2 && al2 < 96 && !(lab[i] || (i > 0 && lab[i - 1]) || (i < n - 1 && lab[i + 1]) || (i >= w && lab[i - w]) || (i < n - w && lab[i + w]))) al2 = 0;
      if (al2 && al2 < 96) { var dekat = (i > 0 && A[i - 1] >= 96) || (i < n - 1 && A[i + 1] >= 96) || (i >= w && A[i - w] >= 96) || (i < n - w && A[i + w] >= 96); if (!dekat) al2 = 0; }
      d[i * 4 + 3] = al2;
    }
    var out = this.kanvas(w, h); out.getContext('2d').putImageData(im, 0, 0);
    return out;
  },
  /* potong rapat ke goresan + jarak tepi */
  potongRapat: function (c, pad) {
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    pad = pad === undefined ? Math.round(Math.max(x1 - x0, y1 - y0) * 0.04) + 4 : pad;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    var o = this.kanvas(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  },
  skalaMaks: function (c, mw, mh) {
    var k = Math.min(1, mw / c.width, mh / c.height); if (k >= 1) return c;
    var o = this.kanvas(Math.round(c.width * k), Math.round(c.height * k)), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height); return o;
  },
  /* hasil akhir: kanvas transparan → {gambar (data URL PNG), lebar, tinggi} */
  selesai: function (c) {
    var p = this.potongRapat(c); if (!p) return null;
    if (p.width < 24 || p.height < 10) return null;
    var s = this.skalaMaks(p, 1000, 500), url = s.toDataURL('image/png');
    if (url.length > 1300000) { s = this.skalaMaks(s, 700, 350); url = s.toDataURL('image/png'); }
    return { gambar: url, lebar: s.width, tinggi: s.height };
  },
  keBlob: function (dataUrl) {
    var b = atob(dataUrl.split(',')[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Blob([u], { type: 'image/png' });
  }
};

/* =============== bantalan coret (pointer events, goresan halus, bisa diurungkan) */
function TtdPad(kanvas, o) {
  var self = this; o = o || {};
  this.c = kanvas; this.goresan = []; this.warna = o.warna || '#11111A'; this.ubah = o.ubah || function () { };
  var kini = null;
  /* goresan disimpan dalam satuan "rumah" (ukuran papan saat pertama diukur); tampilannya dipetakan (skala s + geser ox, oy)
     sehingga layar penuh / putar HP hanya mengubah pemetaan, bukan datanya (bolak-balik tidak merusak bentuk). */
  this.s = 1; this.ox = 0; this.oy = 0; this.W0 = 0; this.H0 = 0;
  var titik = function (ev) { var r = self.c.getBoundingClientRect(); return { x: (ev.clientX - r.left - self.ox) / self.s, y: (ev.clientY - r.top - self.oy) / self.s, t: Date.now() }; };
  this.ukur = function () {
    var r = self.c.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
    if (!r.width) return;
    if (!self.W0) { self.W0 = r.width; self.H0 = r.height; }
    self.s = Math.min(r.width / self.W0, r.height / self.H0); self.ox = (r.width - self.W0 * self.s) / 2; self.oy = (r.height - self.H0 * self.s) / 2;
    self.c.width = Math.round(r.width * dpr); self.c.height = Math.round(r.height * dpr); self.dpr = dpr; self.gambar();
  };
  this.gambar = function () {
    var x = self.c.getContext('2d'), d = self.dpr || 1; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, self.c.width, self.c.height);
    x.setTransform(d * self.s, 0, 0, d * self.s, d * self.ox, d * self.oy);
    self.goresan.forEach(function (g) { TtdPad.gores(x, g, self.warna, 1); });
  };
  kanvas.addEventListener('pointerdown', function (ev) {
    ev.preventDefault(); try { kanvas.setPointerCapture(ev.pointerId); } catch (x) { }
    kini = [titik(ev)]; self.goresan.push(kini); self.gambar(); self.ubah();
  });
  kanvas.addEventListener('pointermove', function (ev) {
    if (!kini) return; ev.preventDefault();
    var ps = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
    ps.forEach(function (p) { var q = titik(p), l = kini[kini.length - 1]; if (Math.abs(q.x - l.x) + Math.abs(q.y - l.y) > 0.8) kini.push(q); });
    self.gambar();
  });
  var akhir = function () { if (kini) { kini = null; self.ubah(); } };
  kanvas.addEventListener('pointerup', akhir); kanvas.addEventListener('pointercancel', akhir); kanvas.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') akhir(); });
  this.urung = function () { self.goresan.pop(); self.gambar(); self.ubah(); };
  this.bersih = function () { self.goresan = []; self.gambar(); self.ubah(); };
  this.kosong = function () { return !self.goresan.some(function (g) { return g.length > 1; }); };
  this.ekspor = function () {
    var r = self.c.getBoundingClientRect(), k = 2.5, c = TtdOlah.kanvas(Math.round(r.width * k), Math.round(r.height * k)), x = c.getContext('2d');
    x.setTransform(k * self.s, 0, 0, k * self.s, k * self.ox, k * self.oy); self.goresan.forEach(function (g) { TtdPad.gores(x, g, self.warna, 1); });
    return c;
  };
  this.ukur();
}
/* goresan: kurva kuadrat lewat titik tengah, tebal menyesuaikan kecepatan (lambat = tebal) */
TtdPad.gores = function (x, g, warna, k) {
  x.strokeStyle = warna; x.fillStyle = warna; x.lineCap = 'round'; x.lineJoin = 'round';
  if (g.length === 1) { x.beginPath(); x.arc(g[0].x, g[0].y, 1.6 * k, 0, Math.PI * 2); x.fill(); return; }
  var tebal = 2.8 * k;
  for (var i = 1; i < g.length; i++) {
    var a = g[i - 1], b = g[i], dt = Math.max(1, b.t - a.t), v = Math.hypot(b.x - a.x, b.y - a.y) / dt;
    tebal = tebal * 0.7 + Math.max(1.4, Math.min(3.6, 3.6 - v * 0.9)) * k * 0.3;
    var m0 = i > 1 ? { x: (g[i - 2].x + a.x) / 2, y: (g[i - 2].y + a.y) / 2 } : a, m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    x.lineWidth = tebal; x.beginPath(); x.moveTo(m0.x, m0.y); x.quadraticCurveTo(a.x, a.y, m1.x, m1.y); x.stroke();
  }
  var z = g[g.length - 1], y = g[g.length - 2]; x.beginPath(); x.moveTo((y.x + z.x) / 2, (y.y + z.y) / 2); x.lineTo(z.x, z.y); x.stroke();
};

/* =============== kamera langsung (getUserMedia) dengan bingkai panduan; cadangan: aplikasi kamera HP */
var TtdKamera = {
  BINGKAI: { x: 0.06, y: 0.2, w: 0.88, h: 0.6 },
  bisa: function () { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false; },
  buka: function () {
    return new Promise(function (ok, gagal) {
      var arus = null, t = document.createElement('div'); t.className = 'ttd-kam'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); t.setAttribute('aria-label', 'Foto tanda tangan');
      t.innerHTML = '<div class="ttd-kam-h"><b>Foto tanda tangan</b><button class="btn hantu ikon" data-kam="tutup" aria-label="Tutup">' + I('x') + '</button></div>' +
        '<div class="ttd-kam-l"><div class="ttd-kam-v"><video playsinline muted autoplay></video><div class="ttd-kam-bingkai"><span>Letakkan tanda tangan di dalam kotak</span></div></div><p class="ttd-kam-st" data-kam-st>Menyalakan kamera…</p></div>' +
        '<div class="ttd-kam-k"><button class="btn" data-kam="tutup">Batal</button><button class="ttd-jepret" data-kam="jepret" aria-label="Ambil foto" disabled><i></i></button><span class="ttd-kam-tip">Kertas putih · cahaya terang · tanpa bayangan</span></div>';
      document.body.appendChild(t); document.body.style.overflow = 'hidden';
      var video = t.querySelector('video'), st = t.querySelector('[data-kam-st]'), jepret = t.querySelector('[data-kam="jepret"]');
      var tutup = function (hasil, er) {
        if (arus) arus.getTracks().forEach(function (x) { x.stop(); });
        t.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', esc);
        if (er) gagal(er); else ok(hasil || null);
      };
      var esc = function (ev) { if (ev.key === 'Escape') tutup(null); };
      document.addEventListener('keydown', esc);
      t.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-kam]'); if (!b) return;
        if (b.dataset.kam === 'tutup') tutup(null);
        if (b.dataset.kam === 'jepret' && video.videoWidth) tutup(TtdOlah.keKanvas(video, 1600, TtdKamera.BINGKAI));
      });
      navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }).then(function (s) {
        if (!t.parentNode) { s.getTracks().forEach(function (x) { x.stop(); }); return; }
        arus = s; video.srcObject = s;
        video.onloadedmetadata = function () { video.play().catch(function () { }); st.textContent = 'Tekan tombol bulat untuk memotret.'; jepret.disabled = false; };
      }, function (er) {
        var e2 = new Error(er && er.name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai tombol "Aplikasi kamera".' : 'Kamera tidak dapat dibuka di perangkat ini. Pakai tombol "Aplikasi kamera" atau unggah foto.');
        e2.kamera = true; tutup(null, e2);
      });
    });
  }
};

/* =============== halaman publik #/ttd */
var TtdIsi = {
  st: null,
  baru: function () { return { cara: 'CORET', tebal: 0, tinta: 'asli', mentah: null, hasil: null, tepi: false, siap: false, warnaPena: '#11111A' }; },
  render: function (ctx, d) {
    var st = TtdIsi.st = TtdIsi.st || TtdIsi.baru(), pad = null;
    var merk = d.merk === false ? '' : '<div class="aspi-merk"><span class="aspi-logo">' + I('pencil') + '</span><span>SIPANDU · ' + e(d.instansi || 'Diskominfo Kabupaten Kediri') + '</span></div>';
    var kepala = '<header class="aspi-h"><div class="aspi-h-in">' + merk +
      '<h1>' + e(d.judul) + '</h1>' + (d.ket ? '<p>' + e(d.ket) + '</p>' : '') +
      '<div class="aspi-fakta"><span>' + I('clock', 'kecil') + '±1 menit</span><span>' + I('lock', 'kecil') + 'Tanpa login</span><span>' + I('pencil', 'kecil') + 'Coret · foto · unggah</span></div></div></header>';
    var kaki = d.kaki === false ? '' : '<footer class="aspi-f">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU</footer>';
    if (!d.terbuka) return '<div class="aspi">' + kepala + '<main class="aspi-isi"><section class="aspi-kartu aspi-selesai"><div class="aspi-centang tutup">' + I('lock') + '</div><h2>Formulir sedang ditutup</h2><p>Pengumpulan tanda tangan belum dibuka atau sudah selesai. Hubungi panitia bila Anda masih perlu mengirim.</p></section></main>' + kaki + '</div>';
    var PENA_HTML = [['#11111A', 'Hitam'], ['#16308C', 'Biru']].map(function (w) { return '<button type="button" role="radio" aria-checked="' + (st.warnaPena === w[0]) + '" class="' + (st.warnaPena === w[0] ? 'aktif' : '') + '" data-pena="' + w[0] + '" title="' + w[1] + '" style="--w:' + w[0] + '"></button>'; }).join('');
    var CARA = [['CORET', 'Coret langsung', 'pencil'], ['FOTO', 'Foto kertas', 'camera'], ['UNGGAH', 'Unggah berkas', 'upload']];
    var form = '<section class="aspi-kartu"><h2>Data diri</h2><form class="form" id="f-ttd" novalidate autocomplete="on">' +
      F.input('nama', 'Nama lengkap', st.nama || '', { wajib: true, ph: d.ph_nama || 'Sesuai dokumen resmi, beserta gelar', auto: 'name' }) +
      F.input('nrp', 'NRP', st.nrp || '', { wajib: true, ph: d.ph_nrp || 'Nomor Registrasi Pokok' }) + '</form></section>' +
      '<section class="aspi-kartu"><div><h2>Tanda tangan <span style="color:#DC2626">*</span></h2><p class="aspi-sub">Pilih salah satu cara. Hasilnya berlatar transparan.</p></div>' +
      '<div class="ttd-cara" role="tablist">' + CARA.map(function (c) { return '<button type="button" role="tab" aria-selected="' + (st.cara === c[0]) + '" class="' + (st.cara === c[0] ? 'aktif' : '') + '" data-cara="' + c[0] + '">' + I(c[2]) + '<span>' + c[1] + '</span></button>'; }).join('') + '</div>' +
      '<div data-panel="CORET"' + (st.cara === 'CORET' ? '' : ' hidden') + '><div class="ttd-pad"><canvas aria-label="Area tanda tangan. Coret dengan jari, stylus, atau mouse."></canvas><span class="ttd-pad-garis"></span><span class="ttd-pad-ph" data-pad-ph>' + e(d.ph_pad || 'Tanda tangan di sini') + '</span>' +
        '<button type="button" class="ttd-pad-penuh" data-ttd="penuh" aria-label="Layar penuh" title="Layar penuh">' + I('maximize') + '</button>' +
        '<span class="ttd-pad-tip">Putar HP ke posisi mendatar agar area coret lebih lebar.</span><div class="ttd-pad-bar"><button type="button" class="btn k" data-ttd="urung">' + I('chevL') + 'Urungkan</button><button type="button" class="btn k" data-ttd="bersih">' + I('trash') + 'Hapus</button><span class="ttd-pena" role="radiogroup" aria-label="Warna tinta">' + PENA_HTML + '</span><span class="spasi"></span><button type="button" class="btn utama k" data-ttd="penuh-tutup">' + I('minimize') + 'Selesai</button></div></div>' +
        '<div class="ttd-alat"><div class="ttd-pena" role="radiogroup" aria-label="Warna tinta">' + PENA_HTML + '</div><span class="spasi"></span>' +
        '<button type="button" class="btn k" data-ttd="urung">' + I('chevL') + 'Urungkan</button><button type="button" class="btn k" data-ttd="bersih">' + I('trash') + 'Hapus</button></div></div>' +
      '<div data-panel="FOTO"' + (st.cara === 'FOTO' ? '' : ' hidden') + '><div class="ttd-mulai"><ol class="ttd-tips"><li>Tanda tangan di kertas <b>putih polos</b> dengan pulpen gelap.</li><li>Cari tempat <b>terang</b>, hindari bayangan HP di atas kertas.</li><li>Arahkan kamera tegak lurus; tanda tangan di dalam kotak.</li></ol>' +
        '<div class="ttd-tombol2"><button type="button" class="btn utama l" data-ttd="kamera">' + I('camera') + 'Buka kamera</button><button type="button" class="btn l" data-ttd="kamera-hp">Aplikasi kamera</button></div>' +
        '<input type="file" accept="image/*" capture="environment" hidden data-file="FOTO"></div></div>' +
      '<div data-panel="UNGGAH"' + (st.cara === 'UNGGAH' ? '' : ' hidden') + '><label class="ttd-jatuh" data-jatuh><input type="file" accept="image/png,image/jpeg,image/webp,image/heic,image/heif" hidden data-file="UNGGAH">' + I('upload') + '<b>Pilih gambar tanda tangan</b><span>JPG, PNG, atau foto dari galeri · seret ke sini di laptop</span></label></div>' +
      '<div class="ttd-hasil" data-hasil hidden><div class="ttd-hasil-h"><b>Hasil (latar transparan)</b><span class="redup kecil" data-hasil-ket></span></div><div class="ttd-pratinjau"><img alt="Pratinjau tanda tangan" data-pratinjau></div>' +
        '<div data-atur><div class="ttd-geser"><label for="ttd-tebal">Ketebalan tinta</label><input type="range" id="ttd-tebal" min="-1" max="1" step="0.1" value="' + st.tebal + '" data-tebal><div class="ttd-geser-l"><span>Tipis</span><span>Tebal</span></div></div>' +
        '<div class="ttd-tinta" role="radiogroup" aria-label="Warna tinta hasil">' + [['asli', 'Asli'], ['hitam', 'Hitam'], ['biru', 'Biru']].map(function (w) { return '<button type="button" role="radio" class="chip' + (st.tinta === w[0] ? ' aktif' : '') + '" aria-checked="' + (st.tinta === w[0]) + '" data-tinta="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div></div>' +
        '<button type="button" class="btn hantu k" data-ttd="ulang">' + I('refresh') + 'Ganti gambar</button></div>' +
      '<div class="aspi-q-err" data-galat-ttd>Tanda tangan belum dibuat.</div></section>' +
      '<p class="aspi-catatan">' + I('lock', 'kecil') + 'Tanda tangan disimpan di Google Drive milik ' + e(d.instansi || 'Diskominfo') + ' dan hanya dapat dibuka Super Admin.</p>';
    var kirimBtn = '<div class="aspi-kaki"><div class="aspi-kaki-in" style="grid-template-columns:1fr"><button class="btn utama l" data-ttd="kirim">' + I('save') + 'Simpan tanda tangan</button></div></div>';

    var wadah = null;
    var segarPanel = function () {
      $$('[data-cara]', wadah).forEach(function (b) { var on = b.dataset.cara === st.cara; b.classList.toggle('aktif', on); b.setAttribute('aria-selected', on); });
      $$('[data-panel]', wadah).forEach(function (p) { p.hidden = p.dataset.panel !== st.cara || (st.cara !== 'CORET' && !!st.mentah); });
      var h = $('[data-hasil]', wadah); h.hidden = st.cara === 'CORET' || !st.mentah;
      if (st.cara === 'CORET' && pad) setTimeout(pad.ukur, 0);
    };
    var olah = function () {
      if (!st.mentah) return;
      var c = st.transparan ? st.mentah : TtdOlah.hapusLatar(st.mentah, { tebal: st.tebal, tinta: st.tinta, tepi: st.tepi });
      if (st.transparan && st.tinta !== 'asli') c = TtdIsi.warnai(c, st.tinta);
      st.hasil = TtdOlah.selesai(c);
      var img = $('[data-pratinjau]', wadah), ket = $('[data-hasil-ket]', wadah);
      $('[data-atur]', wadah).hidden = false; $('[data-tebal]', wadah).disabled = !!st.transparan;
      if (st.hasil) { img.src = st.hasil.gambar; img.hidden = false; ket.textContent = st.hasil.lebar + '×' + st.hasil.tinggi + ' px · ' + Math.max(1, Math.round(st.hasil.gambar.length * 0.75 / 1024)) + ' KB'; }
      else { img.hidden = true; ket.textContent = 'Tanda tangan tidak terdeteksi. Geser ke "Tebal" atau ulangi foto dengan cahaya lebih terang.'; }
    };
    var olahNanti = debounce(olah, 120);
    var pakaiKanvas = function (c, cara) {
      st.mentah = c; st.cara = cara; st.tepi = cara === 'FOTO'; st.transparan = TtdOlah.sudahTransparan(c);
      segarPanel(); var ov = UI.memuat('Mengolah gambar…');
      setTimeout(function () { try { olah(); } finally { ov.selesai(); } $('[data-hasil]', wadah).scrollIntoView({ behavior: 'smooth', block: 'center' }); $('[data-galat-ttd]', wadah).classList.remove('tampil'); }, 30);
    };
    var dariBerkas = function (berkas, cara) {
      if (!berkas) return;
      TtdOlah.muatGambar(berkas).then(function (img) { pakaiKanvas(TtdOlah.keKanvas(img, 1600), cara); }, function (er) { UI.galat({ message: er.message }); });
    };
    var bacaData = function () { var fm = $('#f-ttd', wadah), v = UI.bacaForm(fm); st.nama = v.nama; st.nrp = v.nrp; return fm; };
    var kirim = function () {
      var fm = bacaData(), f = {}, nrp = String(st.nrp || '').replace(/\s+/g, '');
      if (String(st.nama || '').trim().length < 3) f.nama = 'Tulis nama lengkap.';
      if (!/^[A-Za-z0-9.\-\/]{3,30}$/.test(nrp)) f.nrp = 'NRP hanya angka/huruf (3–30 karakter).';
      var hasil = null;
      if (st.cara === 'CORET') hasil = pad && !pad.kosong() ? TtdOlah.selesai(pad.ekspor()) : null;
      else hasil = st.hasil;
      var gt = $('[data-galat-ttd]', wadah); gt.classList.toggle('tampil', !hasil);
      if (Object.keys(f).length) { UI.tandaiGalat(fm, f); fm.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!hasil) { gt.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      var ov = UI.memuat('Menyimpan tanda tangan…'), btn = $('[data-ttd="kirim"]', wadah); btn.disabled = true;
      T('ttd.kirim', { nama: st.nama, nrp: nrp, sumber: st.cara, gambar: hasil.gambar, lebar: hasil.lebar, tinggi: hasil.tinggi }).then(function (r) {
        ov.selesai();
        var el = $('.aspi-isi', wadah); $('.aspi-kaki', wadah).remove();
        el.innerHTML = '<section class="aspi-kartu aspi-selesai"><div class="aspi-centang">' + I('checkCircle') + '</div><h2>Terima kasih, ' + e(String(r.nama).split(' ')[0]) + '!</h2>' +
          '<p>Tanda tangan untuk NRP <b>' + e(r.nrp) + '</b> sudah ' + (r.baru ? 'tersimpan' : 'diperbarui (menggantikan yang lama)') + '.</p><div class="ttd-pratinjau kecil"><img alt="Tanda tangan tersimpan" src="' + hasil.gambar + '"></div>' +
          '<div class="aspi-selesai-a"><button class="btn l blok" data-ttd="lagi">Isi untuk orang lain</button></div></section>';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, function (er) { ov.selesai(); btn.disabled = false; if (er.fields) UI.tandaiGalat(fm, er.fields); if (er.fields && er.fields.gambar) gt.classList.add('tampil'); UI.galat(er); });
    };

    var penuh = function (on) {                                                        // papan coret layar penuh (cadangan CSS + Fullscreen API bila ada)
      var kotak = $('.ttd-pad', wadah); if (!kotak || kotak.classList.contains('penuh') === on) return;
      kotak.classList.toggle('penuh', on); document.body.classList.toggle('ttd-penuh-aktif', on);
      if (on) { try { if (kotak.requestFullscreen) kotak.requestFullscreen().catch(function () { }); if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () { }); } catch (x) { } }
      else { try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () { }); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (x) { } }
      setTimeout(function () { pad.ukur(); }, 60); setTimeout(function () { pad.ukur(); }, 350);
    };
    ctx.nanti(function (el) {
      wadah = el;
      var tutupEsc = function (ev) { if (!document.body.contains(el)) { document.removeEventListener('keydown', tutupEsc); document.body.classList.remove('ttd-penuh-aktif'); return; } if (ev.key === 'Escape') penuh(false); };
      document.addEventListener('keydown', tutupEsc);
      document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && document.body.contains(el)) { var k = $('.ttd-pad.penuh', el); if (k) penuh(false); } });
      pad = new TtdPad($('.ttd-pad canvas', el), { warna: st.warnaPena, ubah: function () { var ph = $('[data-pad-ph]', el); if (ph) ph.hidden = !pad.kosong(); if (!pad.kosong()) $('[data-galat-ttd]', el).classList.remove('tampil'); } });
      if (st.goresan) { pad.goresan = st.goresan; pad.gambar(); pad.ubah(); }
      st.goresan = pad.goresan;
      var ukurUlang = debounce(function () { if (document.body.contains(el)) pad.ukur(); else window.removeEventListener('resize', ukurUlang); }, 150);
      window.addEventListener('resize', ukurUlang);
      segarPanel(); if (st.mentah) olah();
      var jatuh = $('[data-jatuh]', el);
      ['dragenter', 'dragover'].forEach(function (n) { jatuh.addEventListener(n, function (ev) { ev.preventDefault(); jatuh.classList.add('seret'); }); });
      ['dragleave', 'drop'].forEach(function (n) { jatuh.addEventListener(n, function (ev) { ev.preventDefault(); jatuh.classList.remove('seret'); }); });
      jatuh.addEventListener('drop', function (ev) { dariBerkas(ev.dataTransfer && ev.dataTransfer.files[0], 'UNGGAH'); });
    });
    ctx.on('click', '[data-cara]', function (ev, b) { st.cara = b.dataset.cara; segarPanel(); });
    ctx.on('click', '[data-pena]', function (ev, b) { st.warnaPena = pad.warna = b.dataset.pena; $$('[data-pena]', wadah).forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-checked', x === b); }); pad.gambar(); });
    ctx.on('click', '[data-tinta]', function (ev, b) { st.tinta = b.dataset.tinta; $$('[data-tinta]', wadah).forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-checked', x === b); }); olah(); });
    ctx.on('input', '[data-tebal]', function (ev, x) { st.tebal = Number(x.value); olahNanti(); });
    ctx.on('change', '[data-file]', function (ev, x) { dariBerkas(x.files && x.files[0], x.dataset.file); x.value = ''; });
    ctx.on('input', '#f-ttd', function () { bacaData(); });
    ctx.on('click', '[data-ttd]', function (ev, b) {
      var a = b.dataset.ttd;
      if (a === 'penuh' || a === 'penuh-tutup') penuh(a === 'penuh');
      else if (a === 'urung') pad.urung();
      else if (a === 'bersih') pad.bersih();
      else if (a === 'kamera-hp') $('[data-file="FOTO"]', wadah).click();
      else if (a === 'kamera') {
        if (!TtdKamera.bisa()) { $('[data-file="FOTO"]', wadah).click(); return; }
        TtdKamera.buka().then(function (c) { if (c) pakaiKanvas(c, 'FOTO'); }, function (er) { UI.toast('peringatan', 'Kamera tidak tersedia', er.message); });
      }
      else if (a === 'ulang') { var cara = st.cara; st.mentah = null; st.hasil = null; segarPanel(); if (cara === 'UNGGAH') $('[data-file="UNGGAH"]', wadah).click(); }
      else if (a === 'kirim') kirim();
      else if (a === 'lagi') { TtdIsi.st = TtdIsi.baru(); Router.tampilkan(); }
    });
    return '<div class="aspi ttd">' + kepala + '<main class="aspi-isi">' + form + '</main>' + kirimBtn + kaki + '</div>';
  },
  /* PNG yang sudah transparan: ganti warna tinta saja */
  warnai: function (c, tinta) {
    var w = TtdOlah.TINTA[tinta]; if (!w) return c;
    var o = TtdOlah.kanvas(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0);
    var im = x.getImageData(0, 0, o.width, o.height), d = im.data;
    for (var i = 0; i < d.length; i += 4) if (d[i + 3]) { d[i] = w[0]; d[i + 1] = w[1]; d[i + 2] = w[2]; }
    x.putImageData(im, 0, 0); return o;
  }
};
Router.daftar('ttd', {
  publik: true, judul: 'Tanda Tangan',
  muat: function () { return [['ttd.form', {}, { ttl: 5 * 60e3 }]]; },
  render: function (ctx, h) { document.title = h[0].judul + ' · SIPANDU'; return TtdIsi.render(ctx, h[0]); }
});

/* =============== Pengaturan → Tanda Tangan (Super Admin) */
var TtdAdmin = {
  cache: {},
  ambil: function (r) {
    var k = r.id + '|' + r.diperbarui;
    if (TtdAdmin.cache[k]) return Promise.resolve(TtdAdmin.cache[k]);
    return Data._antre('ttd.gambar', { id: r.id }, true).then(function (d) { TtdAdmin.cache[k] = d.gambar; return d.gambar; });
  },
  namaBerkas: function (r) { return ('TTD ' + r.nrp + ' - ' + r.nama).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim() + '.png'; },
  /* daftar tautan formulir: satu per alamat dasar (Vercel, kedirikab.go.id); bila keduanya kosong → alamat aplikasi ini */
  tautan: function (d) {
    var s = d.setelan || {}, ada = [['Vercel', s.base_vercel], ['kedirikab.go.id', s.base_kediri]].filter(function (x) { return x[1]; })
      .map(function (x) { return { nama: x[0], url: String(x[1]).replace(/\/+$/, '') + '/#/ttd' }; });
    if (!ada.length) ada.push({ nama: 'Aplikasi ini', url: ((d.appUrl || '') || (location.origin + location.pathname.replace(/index\.html$/, ''))).replace(/\/+$/, '') + '/#/ttd' });
    return ada;
  }
};
/* Daftar Hadir → tab Tanda Tangan (khusus Super Admin) */
Router.daftar('hadir-ttd', {
  judul: 'Daftar Hadir', induk: 'hadir', kerangka: 'daftar',
  sub: 'Formulir tanda tangan publik: atur, bagikan, dan kelola hasilnya',
  muat: function () { return [['ttd.daftar', {}]]; },
  render: function (ctx, h) { return tabHadir('hadir-ttd') + TtdAdmin.render(ctx, h, ctx.st); }
});
TtdAdmin.render = function (ctx, h, st) {
  var d = h[0], s = d.setelan, links = TtdAdmin.tautan(d), q = String(st.cariTtd || '').toLowerCase().trim();
  st.pilihTtd = st.pilihTtd || {};
  Object.keys(st.pilihTtd).forEach(function (id) { if (!d.rows.some(function (r) { return r.id === id; })) delete st.pilihTtd[id]; });
  var rows = d.rows.filter(function (r) { return !q || (r.nama + ' ' + r.nrp).toLowerCase().indexOf(q) >= 0; });
  var nPilih = Object.keys(st.pilihTtd).length;
  var kartuSetelan = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lime">' + I('pencil') + '</div><div style="flex:1"><h3>Formulir tanda tangan publik</h3><div class="sub">Siapa saja bisa mengisi lewat tautan tanpa login: Nama Lengkap, NRP, dan tanda tangan (coret, foto kertas, atau unggah). Satu NRP menyimpan satu tanda tangan terbaru.</div></div>' +
      '<span class="ttd-status' + (s.aktif ? ' buka' : '') + '">' + (s.aktif ? 'Terbuka' : 'Ditutup') + '</span></div>' +
    '<div class="ttd-tautan-l">' + links.map(function (l, i) { return '<div class="ttd-tautan"><div class="ttd-tautan-i"><b>' + e(l.nama) + '</b><code>' + e(l.url) + '</code></div><div class="baris" style="gap:6px;flex-wrap:wrap"><button class="btn k" data-ttd-salin="' + i + '">' + I('clipboard') + 'Salin</button><a class="btn k" href="' + e(l.url) + '" target="_blank" rel="noopener">' + I('external') + 'Buka</a><button class="btn k" data-ttd-qr="' + i + '">' + I('qr') + 'QR</button></div></div>'; }).join('') + '</div>' +
    '<form class="form" id="f-ttd-set" style="margin-top:14px"><label class="baris" style="gap:10px">' + F.saklar('aktif', s.aktif) + '<b>Formulir terbuka</b><span class="redup kecil">Bila ditutup, tautan menampilkan "Formulir sedang ditutup".</span></label>' +
    F.input('judul', 'Judul formulir', s.judul, { wajib: true }) + F.area('ket', 'Keterangan di bawah judul', s.ket, { baris: 2 }) +
    '<div class="ttd-set-grup"><h4>Tampilan halaman publik</h4>' +
      '<label class="baris" style="gap:10px">' + F.saklar('merk', s.merk) + '<b>Header</b><span class="redup kecil">Tulisan "SIPANDU · ' + e(Sesi.boot.app.setelan && Sesi.boot.app.setelan.NAMA_INSTANSI || 'Dinas Komunikasi dan Informatika Kabupaten Kediri') + '" di bagian atas.</span></label>' +
      '<label class="baris" style="gap:10px">' + F.saklar('kaki', s.kaki) + '<b>Footer</b><span class="redup kecil">Tulisan hak cipta "Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU" di bagian bawah.</span></label></div>' +
    '<div class="ttd-set-grup"><h4>Tulisan placeholder</h4><div class="redup kecil" style="margin-top:-6px">Teks abu-abu contoh di dalam kolom. Kosongkan untuk kembali ke tulisan bawaan.</div>' +
      '<div class="grid g2" style="gap:12px">' + F.input('ph_nama', 'Kolom Nama lengkap', s.ph_nama) + F.input('ph_nrp', 'Kolom NRP', s.ph_nrp) + '</div>' + F.input('ph_pad', 'Papan tanda tangan (area coret)', s.ph_pad) + '</div>' +
    '<div class="ttd-set-grup"><h4>Alamat dasar tautan</h4><div class="redup kecil" style="margin-top:-6px">Tautan formulir dibuat dari dua alamat ini + <code>/#/ttd</code>. Kosongkan untuk memakai alamat bawaan.</div>' +
      '<div class="grid g2" style="gap:12px">' + F.input('base_vercel', 'Alamat Vercel', s.base_vercel, { ph: 'https://sipandu-black.vercel.app' }) + F.input('base_kediri', 'Alamat kedirikab.go.id', s.base_kediri, { ph: 'https://sipandu.kedirikab.go.id' }) + '</div></div></form>' +
    '<div class="baris" style="margin-top:12px"><span class="spasi"></span><button class="btn utama" data-aksi="ttd-setelan">' + I('save') + 'Simpan pengaturan</button></div></div>';
  var kartuDaftar = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('users') + '</div><div style="flex:1"><h3>Tanda tangan terkumpul</h3><div class="sub">' + d.rows.length + ' orang · PNG berlatar transparan, tersimpan di Google Drive (folder <b>SIPANDU - Tanda Tangan</b>).</div></div></div>' +
    '<div class="baris" style="margin-bottom:12px;flex-wrap:wrap;gap:8px"><div class="cari-mini">' + I('search', 'kecil') + '<input class="input k" placeholder="Cari nama atau NRP…" data-cari-ttd value="' + e(st.cariTtd || '') + '"></div>' +
      (rows.length ? '<label class="cek kecil"><input type="checkbox" data-ttd-semua' + (rows.length && rows.every(function (r) { return st.pilihTtd[r.id]; }) ? ' checked' : '') + '><span>Pilih semua</span></label>' : '') + '<span class="spasi"></span>' +
      (nPilih ? '<button class="btn bahaya k" data-aksi="ttd-hapus-pilih">' + I('trash') + 'Hapus ' + nPilih + ' terpilih</button>' : '') +
      '<button class="btn k" data-aksi="ttd-excel"' + (d.rows.length ? '' : ' disabled') + '>' + I('sheet') + 'Ekspor Excel</button></div>' +
    (rows.length ? '<div class="ttd-grid">' + rows.map(function (r) {
      return '<div class="ttd-item' + (st.pilihTtd[r.id] ? ' pilih' : '') + '" data-ttd-id="' + r.id + '"><label class="ttd-item-cek" aria-label="Pilih ' + e(r.nama) + '"><input type="checkbox" data-ttd-pilih="' + r.id + '"' + (st.pilihTtd[r.id] ? ' checked' : '') + '></label>' +
        '<div class="ttd-pratinjau kecil" data-ttd-img="' + r.id + '"><span class="sk"></span></div>' +
        '<div class="ttd-item-t"><b title="' + e(r.nama) + '">' + e(r.nama) + '</b><span class="mono">NRP ' + e(r.nrp) + '</span><span class="redup kecil">' + e(r.sumber_label) + ' · ' + e(waktuLalu(r.diperbarui)) + '</span></div>' +
        '<div class="ttd-item-a"><button class="btn k" data-ttd-unduh="' + r.id + '">' + I('download') + 'PNG</button><button class="btn hantu ikon k" data-ttd-hapus="' + r.id + '" aria-label="Hapus tanda tangan ' + e(r.nama) + '">' + I('trash') + '</button></div></div>';
    }).join('') + '</div>' : UI.kosong('users', q ? 'Tidak ada yang cocok' : 'Belum ada tanda tangan', q ? 'Coba kata kunci lain.' : 'Bagikan tautan atau QR formulir di atas.')) + '</div>';

  var cari = function (id) { return d.rows.filter(function (r) { return r.id === id; })[0]; };
  ctx.nanti(function (el) {
    var muatImg = function (box) {
      var r = cari(box.dataset.ttdImg); if (!r || box.dataset.dimuat) return; box.dataset.dimuat = '1';
      TtdAdmin.ambil(r).then(function (g) { box.innerHTML = '<img alt="Tanda tangan ' + e(r.nama) + '" src="' + g + '">'; }, function (er) { box.innerHTML = '<span class="redup kecil">' + e(er.message || 'Gagal memuat') + '</span>'; });
    };
    var kotak = $$('[data-ttd-img]', el);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); muatImg(x.target); } }); }, { rootMargin: '200px' }); kotak.forEach(function (b) { io.observe(b); }); }
    else kotak.forEach(muatImg);
  });
  ctx.on('input', '[data-cari-ttd]', function (ev, x) { st.cariTtd = x.value; clearTimeout(st._tt); st._tt = setTimeout(function () { Router.tampilkan({ diam: true, tetapGulir: true }); setTimeout(function () { var i = $('[data-cari-ttd]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 250); });
  ctx.on('change', '[data-ttd-pilih]', function (ev, x) { if (x.checked) st.pilihTtd[x.dataset.ttdPilih] = 1; else delete st.pilihTtd[x.dataset.ttdPilih]; Router.segarkanDiam(); });
  ctx.on('change', '[data-ttd-semua]', function (ev, x) { rows.forEach(function (r) { if (x.checked) st.pilihTtd[r.id] = 1; else delete st.pilihTtd[r.id]; }); Router.segarkanDiam(); });
  var hapus = function (ids) {
    UI.konfirmasi({ jenis: 'bahaya', judul: 'Hapus ' + (ids.length > 1 ? ids.length + ' tanda tangan' : 'tanda tangan ini') + '?', teks: 'Berkas PNG dipindahkan ke Sampah Google Drive. Orang yang bersangkutan bisa mengisi ulang lewat formulir.', ya: 'Hapus', bahaya: true }).then(function (ok) {
      if (!ok) return;
      simpan('ttd.hapus', { ids: ids }, { sukses: 'Tanda tangan dihapus', teks: function (r) { return r.dihapus + ' berkas'; } }).then(function () { ids.forEach(function (id) { delete st.pilihTtd[id]; }); }, function () { });
    });
  };
  ctx.on('click', '[data-ttd-hapus]', function (ev, b) { hapus([b.dataset.ttdHapus]); });
  ctx.aksi('ttd-hapus-pilih', function () { hapus(Object.keys(st.pilihTtd)); });
  ctx.on('click', '[data-ttd-unduh]', function (ev, b) {
    var r = cari(b.dataset.ttdUnduh); if (!r) return;
    TtdAdmin.ambil(r).then(function (g) { Ekspor.unduh(TtdOlah.keBlob(g), TtdAdmin.namaBerkas(r)); }, UI.galat);
  });
  ctx.on('click', '[data-ttd-salin]', function (ev, b) { var url = links[Number(b.dataset.ttdSalin)].url; try { navigator.clipboard.writeText(url).then(function () { UI.toast('sukses', 'Tautan disalin', url); }, function () { UI.toast('info', 'Salin manual', url); }); } catch (x) { UI.toast('info', 'Salin manual', url); } });
  ctx.on('click', '[data-ttd-qr]', function (ev, b) {
    var l = links[Number(b.dataset.ttdQr)], url = l.url;
    muatSkrip('js/qr.js').then(function () {
      var svg = window.QRBuat(url, { tepi: 2 });
      UI.modal({ judul: 'QR formulir tanda tangan', ikon: 'qr', warna: 'lime', isi: '<div class="ttd-qr">' + svg + '<b>' + e(l.nama) + '</b><code>' + e(url) + '</code><p class="redup kecil">Tampilkan di layar atau cetak. Peserta memindai dengan kamera HP.</p></div>',
        kaki: '<button class="btn" data-tutup>Tutup</button><button class="btn utama" data-qr-cetak>' + I('printer') + 'Cetak</button>',
        saatBuka: function (m) { $('[data-qr-cetak]', m.el).onclick = function () { Ekspor.pratinjau('<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>QR Tanda Tangan</title><style>body{font-family:Arial,sans-serif;text-align:center;color:#1A1A2E}h1{font-size:28px;margin:30px 0 8px}.qr svg{width:300px;height:300px}code{font-size:13px}</style></head><body><h1>' + e(s.judul) + '</h1><p>Pindai untuk mengisi tanda tangan</p><div class="qr">' + svg + '</div><code>' + e(url) + '</code></body></html>', 'QR formulir tanda tangan'); }; } });
    }, UI.galat);
  });
  ctx.aksi('ttd-setelan', function () {
    var fm = $('#f-ttd-set', ctx.el), v = UI.bacaForm(fm);
    simpan('ttd.setelan', { aktif: !!v.aktif, judul: v.judul, ket: v.ket, merk: !!v.merk, kaki: !!v.kaki, ph_nama: v.ph_nama, ph_nrp: v.ph_nrp, ph_pad: v.ph_pad, base_vercel: v.base_vercel, base_kediri: v.base_kediri }, { form: fm, sukses: 'Pengaturan formulir disimpan', teks: v.aktif ? 'Formulir terbuka' : 'Formulir ditutup' }).then(function () { }, function () { });
  });
  ctx.aksi('ttd-excel', function () {
    Ekspor.excel('Tanda Tangan ' + isoHari(), [{ nama: 'Tanda tangan', kolom: ['No', 'Nama Lengkap', 'NRP', 'Cara', 'Pertama dikirim', 'Terakhir diperbarui', 'Ukuran (px)', 'Nama berkas PNG'],
      baris: d.rows.map(function (r, i) { return [i + 1, r.nama, r.nrp, r.sumber_label, r.dibuat, r.diperbarui, r.lebar + '×' + r.tinggi, TtdAdmin.namaBerkas(r)]; }) }]);
  });
  return '<div style="display:grid;gap:18px">' + kartuSetelan + kartuDaftar + '</div>';
};
