/* inti.js — Inti frontend SIPANDU: utilitas, UI (toast, popup, modal, laci, menu), klien API turbo2 (SWR + batch + prefetch),
   sesi, router instan, kerangka aplikasi (sidebar/header/nav bawah), grafik SVG, ekspor Excel/PDF, PWA. Tanpa framework & tanpa CDN. */
'use strict';
var CFG = window.CONFIG || {};
var DEMO = !CFG.GAS_API_URL;
var VERSI = '1.0.30';

/* =============== utilitas */
function e(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function angka(n) { return (Number(n) || 0).toLocaleString('id-ID'); }
function persen(a, b) { return b ? Math.round(a / b * 100) : 0; }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function keTgl(s) { if (!s) return null; var d = new Date(String(s).replace(' ', 'T').slice(0, 19) + (String(s).length <= 10 ? 'T00:00:00' : '')); return isNaN(d) ? null : d; }
function tglPendek(s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function tglPanjang(s) { var d = keTgl(s); return d ? d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function blnTahun(s) { var d = keTgl(s); return d ? BLN[d.getMonth()] + ' ' + d.getFullYear() : '-'; }
function isoHari(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function waktuLalu(s) {
  var d = keTgl(s); if (!d) return '';
  var dt = (Date.now() - d.getTime()) / 1000;
  if (dt < 60) return 'baru saja';
  if (dt < 3600) return Math.floor(dt / 60) + ' menit yang lalu';
  if (dt < 86400 && new Date().getDate() === d.getDate()) return Math.floor(dt / 3600) + ' jam yang lalu';
  var jam = ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2);
  if (dt < 172800) return 'Kemarin, ' + jam + ' WIB';
  return tglPendek(s);
}
function hariMenuju(s) { var d = keTgl(s); if (!d) return null; var h = new Date(); h.setHours(0, 0, 0, 0); return Math.round((d.getTime() - h.getTime()) / 864e5); }
function muatSkrip(src) {
  muatSkrip.c = muatSkrip.c || {};
  if (muatSkrip.c[src]) return muatSkrip.c[src];
  return (muatSkrip.c[src] = new Promise(function (ok, gagal) {
    var s = document.createElement('script'); s.src = src + (src.indexOf('?') < 0 ? '?v=' + VERSI : ''); s.onload = ok;
    s.onerror = function () { delete muatSkrip.c[src]; gagal(new Error('Gagal memuat ' + src)); }; document.head.appendChild(s);
  }));
}
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
function simpanLokal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) { } }
function bacaLokal(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (x) { return null; } }

/* =============== UI */
var Muat = {
  n: 0, el: null,
  mulai: function () { this.n++; var b = this.bar(); b.classList.add('jalan'); b.style.width = '35%'; clearTimeout(this.t); this.t = setTimeout(function () { b.style.width = '75%'; }, 400); },
  selesai: function () { var b = this.bar(); this.n = Math.max(0, this.n - 1); if (!this.n) { b.style.width = '100%'; setTimeout(function () { b.classList.remove('jalan'); b.style.width = '0'; }, 250); } },
  bar: function () { return this.el || (this.el = document.getElementById('progres')); }
};
var UI = {
  ikonJenis: { sukses: 'checkCircle', galat: 'xCircle', info: 'info', peringatan: 'alert' },
  toast: function (jenis, judul, teks, ms) {
    var w = $('.toasts') || (function () { var d = document.createElement('div'); d.className = 'toasts'; d.setAttribute('aria-live', 'polite'); document.body.appendChild(d); return d; })();
    var t = document.createElement('div'); t.className = 'toast ' + jenis; t.setAttribute('role', jenis === 'galat' ? 'alert' : 'status');
    t.innerHTML = I(UI.ikonJenis[jenis] || 'info') + '<div><b>' + e(judul) + '</b>' + (teks ? '<p>' + e(teks) + '</p>' : '') + '</div><button class="tutup" aria-label="Tutup">' + I('x', 'kecil') + '</button>';
    var buang = function () { t.classList.add('keluar'); setTimeout(function () { t.remove(); }, 250); };
    t.querySelector('.tutup').onclick = buang;
    w.appendChild(t); if (w.children.length > 4) w.firstChild.remove();
    setTimeout(buang, ms || (jenis === 'galat' ? 6000 : 3200));
  },
  galat: function (er) {
    if (!er) return;
    if (er.code === 'AUTH_REQUIRED') return;
    var judul = { VALIDATION: 'Periksa kembali', FORBIDDEN: 'Akses ditolak', JARINGAN: 'Koneksi bermasalah', CONFLICT: 'Tidak dapat diproses', RATE_LIMIT: 'Tunggu sebentar', NOT_FOUND: 'Tidak ditemukan' }[er.code] || 'Terjadi kesalahan';
    UI.toast('galat', judul, er.message);
  },
  /* Popup bergaya SweetAlert: otomatis tertutup bila diberi "otomatis" (ms) */
  alert: function (o) {
    return new Promise(function (ok) {
      var m = UI.modal({ sempit: true, polos: true, isi: '<div class="swal"><div class="ikon-besar ' + (o.jenis || 'sukses') + '">' + I(UI.ikonJenis[o.jenis || 'sukses']) + '</div><h3>' + e(o.judul) + '</h3>' +
        (o.teks ? '<p>' + (o.html ? o.teks : e(o.teks)) + '</p>' : '') + (o.otomatis ? '<div class="waktu"><i style="animation-duration:' + o.otomatis + 'ms"></i></div>' : '<div class="tombol"><button class="btn utama" data-ok>' + e(o.ok || 'Oke') + '</button></div>') + '</div>',
        saatTutup: function () { ok(true); } });
      var b = m.el.querySelector('[data-ok]'); if (b) { b.onclick = m.tutup; setTimeout(function () { b.focus(); }, 30); }
      if (o.otomatis) setTimeout(m.tutup, o.otomatis);
    });
  },
  konfirmasi: function (o) {
    return new Promise(function (ok) {
      var hasil = false;
      var m = UI.modal({ sempit: true, polos: true, isi: '<div class="swal"><div class="ikon-besar ' + (o.jenis || 'peringatan') + '">' + I(o.ikon || UI.ikonJenis[o.jenis || 'peringatan']) + '</div><h3>' + e(o.judul) + '</h3>' +
        (o.teks ? '<p>' + (o.html ? o.teks : e(o.teks)) + '</p>' : '') + (o.tambahan || '') + '<div class="tombol"><button class="btn" data-tidak>' + e(o.tidak || 'Batal') + '</button><button class="btn ' + (o.bahaya ? 'bahaya' : 'utama') + '" data-ya>' + e(o.ya || 'Ya, lanjutkan') + '</button></div></div>',
        saatTutup: function () { ok(hasil ? (o.ambil ? o.ambil(m.el) : true) : false); } });
      m.el.querySelector('[data-tidak]').onclick = m.tutup;
      m.el.querySelector('[data-ya]').onclick = function () { hasil = true; m.tutup(); };
      setTimeout(function () { m.el.querySelector('[data-ya]').focus(); }, 30);
    });
  },
  modal: function (o) {
    var t = document.createElement('div'); t.className = 'tirai';
    var lebar = o.lebar ? ' lebar' : o.sempit ? ' sempit' : '';
    t.innerHTML = '<div class="modal' + lebar + '" role="dialog" aria-modal="true">' + (o.polos ? o.isi :
      '<div class="modal-h">' + (o.ikon ? '<div class="chip-ikon k ' + (o.warna || 'lavender') + '">' + I(o.ikon) + '</div>' : '') + '<h3>' + e(o.judul || '') + '</h3><button class="btn hantu ikon k" data-tutup aria-label="Tutup">' + I('x') + '</button></div>' +
      '<div class="modal-b">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="modal-k">' + o.kaki + '</div>' : '')) + '</div>';
    var fokusLama = document.activeElement;
    var tutup = function () {
      if (!t.parentNode) return;
      t.remove(); document.removeEventListener('keydown', esc);
      if (fokusLama && fokusLama.focus) try { fokusLama.focus(); } catch (x) { }
      if (o.saatTutup) o.saatTutup();
    };
    var esc = function (ev) { if (ev.key === 'Escape') tutup(); };
    t.addEventListener('mousedown', function (ev) { if (ev.target === t) tutup(); });
    $$('[data-tutup]', t).forEach(function (b) { b.onclick = tutup; });
    document.addEventListener('keydown', esc);
    document.body.appendChild(t);
    var f = t.querySelector('input:not([type=hidden]):not([disabled]),select,textarea');
    if (f && !o.tanpaFokus && window.innerWidth > 767) setTimeout(function () { f.focus(); }, 40);
    var m = { el: t, tutup: tutup };
    if (o.saatBuka) o.saatBuka(m);
    return m;
  },
  laci: function (o) {
    var t = document.createElement('div'); t.className = 'tirai'; t.style.background = 'rgba(20,18,32,.3)';
    var l = document.createElement('aside'); l.className = 'laci'; l.setAttribute('role', 'dialog');
    l.innerHTML = '<div class="modal-h"><h3>' + e(o.judul) + '</h3><button class="btn hantu ikon k" data-tutup aria-label="Tutup">' + I('x') + '</button></div><div class="modal-b" style="flex:1">' + o.isi + '</div>' + (o.kaki ? '<div class="modal-k">' + o.kaki + '</div>' : '');
    var tutup = function () { t.remove(); l.remove(); document.removeEventListener('keydown', esc); if (o.saatTutup) o.saatTutup(); };
    var esc = function (ev) { if (ev.key === 'Escape') tutup(); };
    t.onclick = tutup; $$('[data-tutup]', l).forEach(function (b) { b.onclick = tutup; });
    document.addEventListener('keydown', esc);
    document.body.appendChild(t); document.body.appendChild(l);
    var m = { el: l, tutup: tutup }; if (o.saatBuka) o.saatBuka(m); return m;
  },
  menu: function (jangkar, items) {
    $$('.menu-pop').forEach(function (x) { x.remove(); });
    var m = document.createElement('div'); m.className = 'menu-pop'; m.setAttribute('role', 'menu');
    m.innerHTML = items.filter(Boolean).map(function (it, i) {
      return it.garis ? '<hr>' : '<button role="menuitem" data-i="' + i + '" class="' + (it.bahaya ? 'bahaya' : '') + '">' + (it.ikon ? I(it.ikon) : '') + e(it.label) + '</button>';
    }).join('');
    document.body.appendChild(m);
    var r = jangkar.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
    var kiri = Math.min(window.innerWidth - w - 8, Math.max(8, r.right - w)), atas = r.bottom + 6;
    if (atas + h > window.innerHeight - 8) atas = Math.max(8, r.top - h - 6);
    m.style.left = kiri + 'px'; m.style.top = atas + 'px';
    var tutup = function () { m.remove(); document.removeEventListener('mousedown', luar, true); window.removeEventListener('scroll', tutup, true); };
    var luar = function (ev) { if (!m.contains(ev.target)) tutup(); };
    setTimeout(function () { document.addEventListener('mousedown', luar, true); window.addEventListener('scroll', tutup, true); }, 0);
    var daftar = items.filter(Boolean);
    m.onclick = function (ev) { var b = ev.target.closest('button[data-i]'); if (!b) return; tutup(); var it = daftar[+b.dataset.i]; if (it && it.aksi) it.aksi(); };
  },
  memuat: function (teks) {
    var d = document.createElement('div'); d.className = 'overlay-muat';
    var t = setTimeout(function () { d.innerHTML = '<div class="kotak"><span class="putar"></span>' + e(teks || 'Memproses…') + '</div>'; document.body.appendChild(d); }, 120);
    return { selesai: function () { clearTimeout(t); d.remove(); } };
  },
  ilus: function (jenis) {
    var w = { data: '#E3DEFF', ok: '#D7F5E9', kak: '#FFE1CC', notif: '#DBEAFE' }[jenis] || '#E3DEFF';
    return '<svg class="ilus" viewBox="0 0 120 96" fill="none"><ellipse cx="60" cy="86" rx="42" ry="6" fill="#EEEEEA"/><circle cx="60" cy="44" r="38" fill="' + w + '"/>' +
      (jenis === 'ok' ? '<circle cx="60" cy="44" r="20" fill="#fff"/><path d="m51 44 6 6 12-12" stroke="#16A34A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' :
        '<rect x="40" y="22" width="40" height="48" rx="6" fill="#fff"/><rect x="48" y="16" width="24" height="10" rx="3" fill="#1E1B2E"/><path d="M48 38h24M48 47h24M48 56h14" stroke="#C9C5CD" stroke-width="3" stroke-linecap="round"/><circle cx="82" cy="64" r="9" fill="#D6F76B"/><path d="M82 60v8M78 64h8" stroke="#1E1B2E" stroke-width="2.4" stroke-linecap="round"/>') + '</svg>';
  },
  kosong: function (jenis, judul, teks, cta) {
    return '<div class="kosong">' + UI.ilus(jenis) + '<h4>' + e(judul) + '</h4>' + (teks ? '<p>' + e(teks) + '</p>' : '') + (cta || '') + '</div>';
  },
  kerangka: function (jenis) {
    var k = function (h, w) { return '<div class="sk" style="height:' + h + 'px;' + (w ? 'width:' + w : '') + '"></div>'; };
    if (jenis === 'tabel') return '<div class="kerangka">' + k(64) + '<div class="kartu" style="display:grid;gap:14px">' + [1, 2, 3, 4, 5, 6].map(function () { return k(36); }).join('') + '</div></div>';
    if (jenis === 'daftar') return '<div class="kerangka"><div class="grid g4 hp2">' + k(92) + k(92) + k(92) + k(92) + '</div>' + k(74) + k(74) + k(74) + '</div>';
    return '<div class="kerangka"><div class="grid g3">' + k(148) + k(148) + k(148) + '</div><div class="grid g2">' + k(330) + k(330) + '</div></div>';
  },
  bacaForm: function (f) {
    var o = {};
    $$('input,select,textarea', f).forEach(function (x) {
      if (!x.name) return;
      if (x.type === 'checkbox') { if (x.dataset.grup) { o[x.name] = o[x.name] || []; if (x.checked) o[x.name].push(x.value); } else o[x.name] = x.checked; }
      else if (x.type === 'radio') { if (x.checked) o[x.name] = x.value; }
      else o[x.name] = x.value.trim();
    });
    return o;
  },
  tandaiGalat: function (f, fields) {
    $$('.field.salah', f).forEach(function (x) { x.classList.remove('salah'); var s = x.querySelector('.err'); if (s) s.remove(); });
    if (!fields) return;
    var pertama = null;
    Object.keys(fields).forEach(function (k) {
      var x = f.querySelector('[name="' + k + '"]'); if (!x) return;
      var fd = x.closest('.field'); if (!fd) return;
      fd.classList.add('salah'); var s = document.createElement('div'); s.className = 'err'; s.textContent = fields[k]; fd.appendChild(s);
      if (!pertama) pertama = x;
    });
    if (pertama) pertama.focus();
  }
};
/* pembangun elemen formulir kecil */
var F = {
  input: function (nama, label, nilai, o) { o = o || {}; return '<div class="field"' + (o.gaya ? ' style="' + o.gaya + '"' : '') + '><label for="f-' + nama + '">' + e(label) + (o.wajib ? ' <span style="color:#DC2626">*</span>' : '') + (o.tip ? Tip(o.tip, 'Petunjuk ' + label) : '') + '</label><input class="input" id="f-' + nama + '" name="' + nama + '" type="' + (o.tipe || 'text') + '" value="' + e(nilai) + '"' + (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + (o.min ? ' min="' + o.min + '"' : '') + (o.maks ? ' max="' + o.maks + '"' : '') + (o.mati ? ' disabled' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + '>' + (o.bantu ? '<div class="bantu">' + o.bantu + '</div>' : '') + '</div>'; },
  select: function (nama, label, nilai, opsi, o) { o = o || {}; return '<div class="field"><label for="f-' + nama + '">' + e(label) + (o.tip ? Tip(o.tip, 'Petunjuk ' + label) : '') + '</label><select class="select" id="f-' + nama + '" name="' + nama + '"' + (o.mati ? ' disabled' : '') + '>' + opsi.map(function (x) { var v = typeof x === 'object' ? x.v : x, l = typeof x === 'object' ? x.l : x; return '<option value="' + e(v) + '"' + (String(v) === String(nilai) ? ' selected' : '') + '>' + e(l) + '</option>'; }).join('') + '</select>' + (o.bantu ? '<div class="bantu">' + o.bantu + '</div>' : '') + '</div>'; },
  area: function (nama, label, nilai, o) { o = o || {}; return '<div class="field"><label for="f-' + nama + '">' + e(label) + (o.wajib ? ' <span style="color:#DC2626">*</span>' : '') + (o.tip ? Tip(o.tip, 'Petunjuk ' + label) : '') + '</label><textarea class="textarea" id="f-' + nama + '" name="' + nama + '" rows="' + (o.baris || 3) + '"' + (o.ph ? ' placeholder="' + e(o.ph) + '"' : '') + (o.mati ? ' disabled' : '') + '>' + e(nilai) + '</textarea>' + (o.bantu ? '<div class="bantu">' + o.bantu + '</div>' : '') + '</div>'; },
  saklar: function (nama, nilai, o) { o = o || {}; return '<label class="saklar' + (o.gelap ? ' gelap' : '') + '" title="' + e(o.judul || '') + '"><input type="checkbox" name="' + nama + '"' + (nilai ? ' checked' : '') + (o.mati ? ' disabled' : '') + (o.data ? ' ' + o.data : '') + '><span class="jalur"></span></label>'; },
  rilis: function (nilai, o) {
    o = o || {};
    var th = (Sesi.boot && Sesi.boot.app.tahun) || 2027;
    var cepat = [[th + '-03-31', 'Akhir Triwulan I'], [th + '-06-30', 'Akhir Semester I'], [th + '-09-30', 'Akhir Triwulan III'], [th + '-12-31', 'Akhir Tahun']];
    return '<div class="field"><label for="f-rilis">Tanggal rilis ' + th + ' <span style="color:#DC2626">*</span>' + (o.tip ? Tip(o.tip, 'Petunjuk tanggal rilis') : '') + '</label><input class="input" id="f-rilis" name="rilis" type="date" min="' + th + '-01-01" max="' + th + '-12-31" value="' + e(nilai || '') + '">' +
      '<div class="chips" style="margin-top:6px">' + cepat.map(function (c) { return '<button type="button" class="chip" style="height:30px;font-size:12.5px" data-isi-rilis="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (o.bantu ? '<div class="bantu">' + o.bantu + '</div>' : '') + '</div>';
  }
};
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-isi-rilis]'); if (!b) return;
  var f = b.closest('form, .modal, .massal') || document; var i = f.querySelector('[name=rilis]'); if (i) { i.value = b.dataset.isiRilis; i.dispatchEvent(new Event('input', { bubbles: true })); }
});

/* =============== klien API (turbo2 §4.1) */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('monev.get hadir.sesi hadir.daftar hadir.form hadir.status auth.kontakWA auth.otpStatus auth.boot dash.data data.list data.kalender kak.list kak.get usulan.list rom.get rom.ringkas ba.get lap.data lap.ekspor notif.list notif.ringkas ba.cek admin.users admin.pengaturan admin.log admin.blastList admin.blastPratinjau admin.cadangan admin.rapikanImpor kak.kontak admin.deskSetelan admin.picData geo.list geo.sumber asp.list asp.get asp.templat asp.susun asp.pantau asp.kesimpulan asp.jawaban asp.form');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah && o.sesudah.length) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action.indexOf('auth.') !== 0) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this;
    if (DEMO) return Demo.kirim(req);
    var ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (x) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.putus = false; Shell.statusJaringan(true);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true; Shell.statusJaringan(false);
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons (batas waktu). Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa internet Anda.');
      });
  },
  hangatkan: function (lingkup) {
    if (DEMO) return;
    try { var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (x) { }
  }
};
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

/* =============== ajakan simpan kontak pengirim WhatsApp (agar OTP & PDF BA tidak ditahan sebagai spam) */
var KontakWA = {
  KUNCI: 'sipandu_kontak_wa',
  sudah: function (k) { var x = bacaLokal(KontakWA.KUNCI); return !!(x && k && x.nomor === k.nomor); },
  tandai: function (k, v) { if (v) simpanLokal(KontakWA.KUNCI, { nomor: k.nomor, t: Date.now() }); else try { localStorage.removeItem(KontakWA.KUNCI); } catch (x) { } },
  vcf: function (k) {
    var isi = 'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:' + k.nama + '\r\nN:' + k.nama + ';;;;\r\nORG:SIPANDU Pemkab Kediri\r\nTEL;TYPE=CELL:+' + k.intl + '\r\nNOTE:Pengirim kode masuk dan Berita Acara SIPANDU\r\nEND:VCARD\r\n';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: 'text/vcard' })); a.download = k.nama.replace(/[^\w\s-]/g, '') + '.vcf';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  wa: function (k) { return 'https://wa.me/' + k.intl + '?text=' + encodeURIComponent(k.kata); },
  /* kartu dua langkah; ringkas = tampilan satu baris setelah ditandai selesai */
  kartu: function (k) {
    if (!k || !k.ada) return '';
    var nomorTampil = k.nomor.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3');
    if (KontakWA.sudah(k)) return '<div class="kontak-wa ringkas" data-kontak-wa>' + I('checkCircle', 'kecil') + '<span>Nomor <b>' + e(nomorTampil) + '</b> sudah disimpan sebagai <b>' + e(k.nama) + '</b>.</span><button type="button" class="btn hantu k" data-kwa-ulang>Ubah</button></div>';
    return '<div class="kontak-wa" data-kontak-wa><div class="kwa-h"><b>Agar kode WhatsApp tidak tertahan</b>' + Tip('WhatsApp bisa menahan pesan otomatis dari nomor yang belum Anda simpan. Cukup sekali: simpan nomor pengirim, lalu balas satu kata. Setelah itu kode masuk dan Berita Acara SIPANDU sampai dengan lancar.', 'Mengapa perlu') + '</div>' +
      '<ol><li><span>Simpan <b>' + e(nomorTampil) + '</b> sebagai <b>' + e(k.nama) + '</b></span><button type="button" class="btn k" data-kwa-simpan>' + I('user') + 'Simpan kontak</button></li>' +
      '<li><span>Kirim <b>' + e(k.kata) + '</b> ke nomor tersebut</span><a class="btn k utama" data-kwa-kirim href="' + e(KontakWA.wa(k)) + '" target="_blank" rel="noopener">' + I('chat') + 'Balas “' + e(k.kata) + '”</a></li></ol>' +
      '<label class="baris kecil kwa-cek"><input type="checkbox" data-kwa-selesai> Sudah saya simpan dan balas</label></div>';
  },
  pasang: function (wadah, k) {
    if (!wadah) return;
    wadah.innerHTML = KontakWA.kartu(k);
    wadah.onclick = function (ev) {
      if (ev.target.closest('[data-kwa-simpan]')) { KontakWA.vcf(k); UI.toast('info', 'Kartu kontak diunduh', 'Buka berkasnya lalu pilih Simpan / Tambah ke kontak.'); }
      if (ev.target.closest('[data-kwa-ulang]')) { KontakWA.tandai(k, false); KontakWA.pasang(wadah, k); }
    };
    wadah.onchange = function (ev) { if (ev.target.matches('[data-kwa-selesai]') && ev.target.checked) { KontakWA.tandai(k, true); KontakWA.pasang(wadah, k); UI.toast('sukses', 'Terima kasih', 'Kode WhatsApp berikutnya tidak akan tertahan.'); } };
  },
  ambil: function () {                                          // layar masuk: belum ada sesi → aksi publik, disimpan lokal
    var lama = bacaLokal('sipandu_kontak_info');
    var baru = API.panggil('auth.kontakWA', {}, { diam: true }).then(function (k) { simpanLokal('sipandu_kontak_info', k); return k; });
    return lama ? Promise.resolve(lama) : baru;
  }
};

/* =============== balon info: Tip(teks) → ikon kecil; teks muncul saat kursor/fokus/sentuh (tanpa memenuhi layar) */
function Tip(teks, label) { return '<button type="button" class="tip-i" data-tip="' + e(teks) + '" aria-label="' + e(label || 'Info') + '">i</button>'; }
var Balon = {
  el: null, sumber: null,
  pasang: function () {
    if (this.el) return;
    var b = this; b.el = document.createElement('div'); b.el.id = 'balon'; b.el.setAttribute('role', 'tooltip'); document.body.appendChild(b.el);
    var cari = function (t) { return t && t.closest ? t.closest('[data-tip]') : null; };
    document.addEventListener('mouseover', function (ev) { var s = cari(ev.target); if (s) b.tampil(s); else if (b.sumber && !b.tetap) b.tutup(); });
    document.addEventListener('focusin', function (ev) { var s = cari(ev.target); if (s) b.tampil(s); });
    document.addEventListener('focusout', function () { if (!b.tetap) b.tutup(); });
    document.addEventListener('click', function (ev) { var s = cari(ev.target); if (s && s.classList.contains('tip-i')) { ev.preventDefault(); if (b.sumber === s && b.tetap) return b.tutup(); b.tampil(s); b.tetap = true; } else if (b.tetap) b.tutup(); }, true);
    window.addEventListener('scroll', function () { b.tutup(); }, true);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') b.tutup(); });
  },
  tampil: function (s) {
    var b = this, t = s.getAttribute('data-tip'); if (!t || !b.el) return;
    if (b.sumber && b.sumber !== s) b.sumber.removeAttribute('aria-expanded');
    b.sumber = s; b.tetap = false; s.setAttribute('aria-expanded', 'true');
    b.el.innerHTML = e(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
    var r = s.getBoundingClientRect(), w = b.el.offsetWidth, h = b.el.offsetHeight, vw = window.innerWidth;
    var x = Math.max(12, Math.min(vw - w - 12, r.left + r.width / 2 - w / 2)), atas = r.top > h + 16;
    b.el.style.left = x + 'px'; b.el.style.top = (atas ? r.top - h - 10 : r.bottom + 10) + 'px';
    b.el.style.setProperty('--panah', (r.left + r.width / 2 - x) + 'px');
    b.el.className = 'tampil ' + (atas ? 'atas' : 'bawah');
  },
  tutup: function () { if (this.el) this.el.className = ''; if (this.sumber) this.sumber.removeAttribute('aria-expanded'); this.sumber = null; this.tetap = false; }
};
document.addEventListener('DOMContentLoaded', function () { Balon.pasang(); });
if (document.readyState !== 'loading') setTimeout(function () { if (!Balon.el) Balon.pasang(); }, 0);

/* =============== lapisan data: SWR + dedupe + epoch + batch per tik + prefetch + sessionStorage (turbo2 §4.2) */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), en = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (en && !o.paksa && !en.tulis) {
      if (en.basi || Date.now() - en.t > segar) this._jaringan(a, p, k, true);
      return Promise.resolve(en.d);
    }
    return this._jaringan(a, p, k, false, o.diam);
  },
  ada: function (a, p) { var en = this.c[this.kunci(a, p)]; return !!(en && !en.tulis); },
  _jaringan: function (a, p, k, latar, diam) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar || diam).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanOtomatis();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message, (r.error || {}).fields)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
    this.simpanSesi();
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (x) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () {
    try { var o = {}; Object.keys(Data.c).filter(function (k) { return k.indexOf('lap.ekspor') !== 0; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; });
      sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (x) { }
  }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; delete o[k].tulis; Data.c[k] = o[k]; }); } catch (x) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* =============== sesi */
var Sesi = {
  token: '', uid: '', me: null, boot: null, opd: 'SEMUA',
  pulihkan: function () { var s = bacaLokal('sipandu_sesi'); if (s && s.token) { this.token = API.token = s.token; this.uid = s.uid; } },
  simpan: function (token, me) { this.token = API.token = token; this.uid = me.id; this.me = me; simpanLokal('sipandu_sesi', { token: token, uid: me.id }); simpanLokal('sipandu_uname', me.username); },
  simpanToken: function (t) { this.token = t; var s = bacaLokal('sipandu_sesi') || {}; s.token = t; simpanLokal('sipandu_sesi', s); },
  terapkanBoot: function (b) {
    this.boot = b; this.me = b.me; this.uid = b.me.id;
    var simpanan = bacaLokal('sipandu_opd_' + b.me.username);
    if (b.me.peran === 'OPD') this.opd = b.me.kode_opd;
    else if (simpanan && (simpanan === 'SEMUA' || b.opd.some(function (o) { return o.kode === simpanan; }))) this.opd = simpanan;
    else this.opd = 'SEMUA';
    try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (x) { }
  },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (x) { return null; } },
  /* parameter opd untuk server: OPD = '' (server memaksa OPD sendiri), Semua OPD = '' */
  p: function () { return !this.me || this.me.peran === 'OPD' || this.opd === 'SEMUA' ? '' : this.opd; },
  setOpd: function (kode) { this.opd = kode; if (this.me) simpanLokal('sipandu_opd_' + this.me.username, kode); },
  opdObj: function (kode) { kode = kode || this.opd; return ((this.boot && this.boot.opd) || []).filter(function (o) { return o.kode === kode; })[0] || null; },
  peran: function (daftar) { return !!this.me && daftar.split(' ').indexOf(this.me.peran) >= 0; },
  bisaTulis: function () { return !!this.me && this.me.peran !== 'PIMPINAN'; },
  hapus: function () {
    try { Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('sipandu_popup_') === 0) sessionStorage.removeItem(k); }); } catch (x) { }
    Data.hapusSemua();
    try { sessionStorage.removeItem('boot_' + this.uid); localStorage.removeItem('sipandu_sesi'); } catch (x) { }
    this.token = API.token = ''; this.me = null; this.boot = null; this.uid = '';
  },
  berakhir: function (pesan) { if (!this.token) return; this.hapus(); Login.tampil(pesan || 'Sesi Anda berakhir. Silakan masuk kembali.'); },
  keluar: function () { this.hapus(); UI.toast('info', 'Anda telah keluar', 'Sampai jumpa kembali.'); Login.tampil(); }
};
var K = function () { return (Sesi.boot && Sesi.boot.k) || {}; };

/* =============== router instan (turbo2 §4.5) */
var Halaman = {}, HST = {};
var Router = {
  seq: 0, r: null,
  daftar: function (id, def) { Halaman[id] = def; },
  parse: function () {
    var h = location.hash.replace(/^#\/?/, ''), bag = h.split('?'), jalur = bag[0].split('/'), q = {};
    (bag[1] || '').split('&').forEach(function (x) { if (!x) return; var kv = x.split('='); q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    return { id: jalur[0] || 'dashboard', args: jalur.slice(1), q: q };
  },
  ke: function (hash) { if (location.hash === hash) Router.tampilkan(); else location.hash = hash; },
  /* sorot item yang dituju tautan notifikasi: gulir ke sana dan beri kilau sebentar */
  sorot: function (id) {
    var coba = 0, cari = function () {
      var el = document.querySelector('[data-sorot="' + String(id).replace(/"/g, '') + '"]');
      if (!el) { if (++coba < 8) setTimeout(cari, 150); return; }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.remove('disorot'); void el.offsetWidth; el.classList.add('disorot');
      setTimeout(function () { el.classList.remove('disorot'); }, 2600);
    };
    setTimeout(cari, 60);
  },
  tampilkan: function (o) {
    o = o || {};
    var r = Router.parse(), def = Halaman[r.id];
    if (def && def.publik) { Shell.lepas(); var ap = document.getElementById('app'); if (ap) ap.className = ''; return Router._render(def, r, o, ap); }
    if (!Sesi.token) return Login.tampil();
    if (!Sesi.boot) return;
    if (!def && Shell.bolehMenu(r.id)) {                                   // menu dari server ada, tetapi berkas halamannya belum ikut terpasang di frontend
      Shell.pasang(); Router.r = r; var sv = API.versiServer || '?';
      document.getElementById('isi').innerHTML = '<div class="isi"><div class="kartu">' + UI.kosong('data', 'Tampilan aplikasi belum diperbarui', (sv !== VERSI ? 'Server sudah versi ' + sv + ', tampilan di browser ini masih versi ' + VERSI + '. ' : 'Berkas halaman ini belum ikut terkirim ke situs. ') + 'Admin perlu mengirim folder frontend terbaru ke GitHub; pengguna cukup memuat ulang.', '<button class="btn utama" data-segarkan-aplikasi>' + I('refresh') + 'Muat ulang aplikasi</button>') + '</div></div>';
      var bt = $('[data-segarkan-aplikasi]'); if (bt) bt.onclick = Router.segarkanAplikasi; return;
    }
    if (!def || !Shell.bolehMenu(r.id)) { location.replace('#/dashboard'); return; }
    if (r.q.opd && Sesi.me && Sesi.me.peran !== 'OPD' && r.q.opd !== Sesi.opd && (r.q.opd === 'SEMUA' || Sesi.opdObj(r.q.opd))) { Sesi.setOpd(r.q.opd); Shell.terpasang = false; Data.hapusSemua && Data.hapusSemua(); }   // tautan notifikasi membawa OPD-nya
    Shell.pasang(); Shell.aktifkan(r.id, def);
    Router.r = r; HST[r.id] = HST[r.id] || {};
    if (r.q.cari !== undefined) HST[r.id].cari = r.q.cari;
    var tuju = r.q.sorot || r.q.buka; if (tuju && HST[r.id]._tuju !== tuju) { HST[r.id]._tuju = tuju; HST[r.id]._sorot = tuju; HST[r.id].cari = ''; }
    Router._render(def, r, o, document.getElementById('isi'));
  },
  _render: function (def, r, o, wadah) {
    var seq = ++Router.seq;
    var ctx = { seq: seq, r: r, q: r.q, args: r.args, st: HST[r.id] = HST[r.id] || {}, _nanti: [], _on: [],
      basi: function () { return seq !== Router.seq; },
      nanti: function (fn) { this._nanti.push(fn); },
      on: function (ev, sel, fn) { this._on.push([ev, sel, fn]); },
      aksi: function (nama, fn) { this._on.push(['click', '[data-aksi="' + nama + '"]', fn]); }
    };
    if (def.opdWajib && Sesi.opd === 'SEMUA' && Sesi.me && Sesi.me.peran !== 'OPD') {
      if (!def.opdKemajuan) { Router._tukar(wadah, Shell.pilihOpdInline(def), ctx, o); return; }
      var skel0 = o.diam ? null : setTimeout(function () { if (seq === Router.seq) wadah.innerHTML = UI.kerangka('dash'); }, 90);
      Q('opd.kemajuan', {}).then(function (km) { clearTimeout(skel0); if (!ctx.basi()) Router._tukar(wadah, KartuOpd.html(ctx, km, def), ctx, o); },
        function () { clearTimeout(skel0); if (!ctx.basi()) Router._tukar(wadah, Shell.pilihOpdInline(def), ctx, o); });
      return;
    }
    var muat = def.muat ? def.muat(r.q, r) : [];
    var skel = o.diam ? null : setTimeout(function () { if (seq === Router.seq) wadah.innerHTML = UI.kerangka(def.kerangka); }, 90);
    if (o.ulang) { var lama = wadah.querySelector('.isi'); if (lama) lama.classList.add('memuat-ulang'); }
    Promise.all(muat.map(function (x) { return Q(x[0], x[1], x[2]); })).then(function (hasil) {
      clearTimeout(skel); if (ctx.basi()) return;
      var html = def.render(ctx, hasil);
      Router._tukar(wadah, html, ctx, o);
    }).catch(function (er) {
      clearTimeout(skel); if (ctx.basi()) return;
      if (er && er.code === 'AUTH_REQUIRED') return;
      Router._tukar(wadah, '<div class="kartu">' + UI.kosong('data', er.code === 'JARINGAN' ? 'Tidak dapat terhubung' : 'Gagal memuat halaman', er.message,
        '<button class="btn utama" onclick="Router.tampilkan({ulang:true})">' + I('refresh') + 'Coba lagi</button>') + '</div>', ctx, o);
    });
  },
  _tukar: function (wadah, html, ctx, o) {
    var el = document.createElement('div'); el.className = 'isi'; el.innerHTML = html; ctx.el = el;
    if (o.diam) el.style.animation = 'none';
    ctx._on.forEach(function (x) { el.addEventListener(x[0], function (ev) { var t = x[1] ? ev.target.closest(x[1]) : el; if (t && el.contains(t)) x[2].call(t, ev, t); }); });
    var y = window.scrollY;
    wadah.innerHTML = ''; wadah.appendChild(el);
    if (o.diam) window.scrollTo(0, y); else if (!o.tetapGulir) window.scrollTo(0, 0);
    ctx._nanti.forEach(function (f) { try { f(el); } catch (x) { console.error(x); } });
    if (ctx.q && ctx.q.sorot && !o.diam) Router.sorot(ctx.q.sorot);
  },
  segarkanDiam: debounce(function () { if (Sesi.token && !$('.tirai')) Router.tampilkan({ diam: true }); }, 120),
  /* penyegaran di latar (data berubah di server): ditunda selama pengguna mengetik atau punya perubahan belum disimpan */
  segarkanOtomatis: function () {
    var a = document.activeElement, isi = document.getElementById('isi');
    if (a && isi && isi.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
    if (Router.r && Router.r.id === 'kakdok' && HST.kakdok && HST.kakdok.ubah) return;
    Router.segarkanDiam();
  },
  /* buang cache service worker lalu muat ulang: dipakai saat versi tampilan tertinggal dari server */
  segarkanAplikasi: function () {
    var tugas = [];
    try { if (window.caches) tugas.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (x) { }
    try { if (navigator.serviceWorker) tugas.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (x) { }
    Promise.all(tugas).catch(function () { }).then(function () { location.reload(); });
  },
  muatUlang: function () { Router.tampilkan({ ulang: true, tetapGulir: true }); }
};
window.addEventListener('hashchange', function () { $$('.menu-pop').forEach(function (x) { x.remove(); }); Router.tampilkan(); });

/* Tulis + baca ulang halaman dalam satu panggilan (_sesudah). Selalu ada pop-up setelah aksi selesai. */
function simpan(aksi, payload, o) {
  o = o || {};
  var def = Router.r && Halaman[Router.r.id];
  /* halaman ini + lencana + dashboard (menu yang paling sering dibuka berikutnya) ikut segar dalam panggilan yang sama */
  var dash = Router.r && Router.r.id !== 'dashboard' && Halaman.dashboard ? Halaman.dashboard.muat() : [];
  var sesudah = (o.sesudah || (def && def.muat ? def.muat(Router.r.q, Router.r) : [])).concat([['notif.ringkas', {}]], dash).slice(0, 6);
  var ov = o.overlay === false ? null : UI.memuat(o.overlay || 'Menyimpan…');
  return T(aksi, payload, { sesudah: sesudah }).then(function (d) {
    if (ov) ov.selesai();
    var rk = Data.c[Data.kunci('notif.ringkas', {})]; if (rk) Shell.badge(rk.d);
    if (o.popup) UI.alert({ jenis: 'sukses', judul: o.sukses || 'Berhasil', teks: typeof o.teks === 'function' ? o.teks(d) : o.teks, otomatis: o.otomatis === false ? 0 : 2000 });
    else if (o.sukses !== false) UI.toast('sukses', o.sukses || 'Tersimpan', typeof o.teks === 'function' ? o.teks(d) : o.teks);
    if (o.render !== false) Router.tampilkan({ diam: true });
    return d;
  }, function (er) { if (ov) ov.selesai(); if (o.form && er.fields) UI.tandaiGalat(o.form, er.fields); UI.galat(er); throw er; });
}

/* =============== kerangka aplikasi */
/* lencana OPD: monogram 2–4 huruf dengan warna pastel tetap per OPD (tidak pernah meluber) */
var WARNA_OPD = [['#E3DEFF', '#3B2F8F'], ['#D7F5E9', '#0F5132'], ['#FFE1CC', '#8A3B00'], ['#DBEAFE', '#1E3A8A'], ['#FEF3C7', '#78350F'], ['#FCE7F3', '#831843'], ['#E0F2FE', '#075985'], ['#ECFCCB', '#3F6212']];
function kodeOpd(o) {
  var s = String(o.singkatan || o.kode || '').replace(/^Bag(ian)?\.?\s+/i, '').replace(/[^A-Za-z0-9 ]/g, ' ').trim(), kata = s.split(/\s+/).filter(Boolean), w = kata[0] || '';
  if (/^[A-Z0-9]{2,}$/.test(w)) return w.slice(0, 5);                                  // singkatan resmi: BKAD, PUPR, DPKP
  if (kata.length > 1) return kata.map(function (k) { return /^[A-Z0-9]{2,3}$/.test(k) ? k : k[0]; }).join('').slice(0, 4).toUpperCase();
  if (w.length <= 4) return w.toUpperCase();
  if (/^Di[sn]/.test(w)) return w.slice(3, 6).toUpperCase();                            // Diskominfo → KOM, Disdik → DIK
  return (w[0] + w.slice(1).replace(/[aeiou]/gi, '').slice(0, 2)).toUpperCase();        // Bappeda → BPP, Setwan → STW
}
function monogramOpd(o, kelas) {
  var k = kodeOpd(o), h = 0; String(o.kode || k).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
  var w = WARNA_OPD[h % WARNA_OPD.length];
  return '<span class="monogram' + (kelas ? ' ' + kelas : '') + ' n' + k.length + '" style="background:' + w[0] + ';color:' + w[1] + '" aria-hidden="true">' + e(k) + '</span>';
}

/* Kartu OPD dengan persentase Pemutakhiran Data (5 komponen) + PIC pendamping, lengkap dengan cari, saring, dan urut.
   Dipakai halaman ber-OPD (mis. Pemutakhiran Data) saat "Semua OPD" dipilih. */
var KartuOpd = {
  KAT: [['SEMUA', 'Semua'], ['BELUM', 'Belum mulai'], ['JALAN', 'Berjalan'], ['SELESAI', 'Selesai 100%']],
  URUT: [['bawaan', 'Urutan bawaan'], ['rendah', 'Capaian terendah'], ['tinggi', 'Capaian tertinggi'], ['kurang', 'Kekurangan terbanyak'], ['nama', 'Nama A–Z']],
  kat: function (p) { return p >= 100 ? 'SELESAI' : p > 0 ? 'JALAN' : 'BELUM'; },
  warna: function (p) { return p >= 100 ? '#16A34A' : p >= 70 ? '#2A78D6' : p >= 40 ? '#D99A1B' : p > 0 ? '#E8743B' : '#B9B4C7'; },
  cincin: function (p, kls) { p = Math.max(0, Math.min(100, Math.round(p || 0))); return '<span class="cincin-p' + (kls ? ' ' + kls : '') + '" style="--p:' + p + ';--w:' + KartuOpd.warna(p) + '" role="img" aria-label="Capaian ' + p + ' persen"><b>' + p + '<small>%</small></b></span>'; },
  saring: function (rows, st) {
    var q = String(st.kq || '').toLowerCase(), f = st.kf || 'SEMUA', pic = st.kpic || '', u = st.kurut || 'bawaan', me = Sesi.me;
    var urutBoot = {}; Sesi.boot.opd.forEach(function (o, i) { urutBoot[o.kode] = (o.diampu ? 0 : 1000) + i; });
    var kurang = function (r) { return r.tot - r.sel; };
    return rows.filter(function (r) {
      if (q && (r.nama + ' ' + r.singkatan + ' ' + r.kode + ' ' + r.pic.map(function (x) { return x.nama; }).join(' ')).toLowerCase().indexOf(q) < 0) return false;
      if (f !== 'SEMUA' && KartuOpd.kat(r.progres) !== f) return false;
      if (pic === '__TANPA') return !r.pic.length;
      if (pic === '__SAYA') return r.pic.some(function (x) { return x.nama === me.nama; });
      if (pic) return r.pic.some(function (x) { return x.nama === pic; });
      return true;
    }).sort(function (a, b) {
      if (u === 'rendah') return a.progres - b.progres || kurang(b) - kurang(a);
      if (u === 'tinggi') return b.progres - a.progres || kurang(a) - kurang(b);
      if (u === 'kurang') return kurang(b) - kurang(a);
      if (u === 'nama') return String(a.singkatan).localeCompare(String(b.singkatan));
      return (urutBoot[a.kode] || 0) - (urutBoot[b.kode] || 0);
    });
  },
  kartu: function (r, i) {
    var tip = r.tot ? 'Kemajuan ' + r.progres + '% · ' + angka(r.lengkap || 0) + ' dari ' + angka(r.total) + ' data sudah lengkap' + (r.kurang.length ? ' · kurang: ' + r.kurang.slice(0, 2).map(function (x) { return x.kurang + ' ' + x.pendek; }).join(', ') : '') : 'Belum ada daftar data';
    return '<button data-pilih-opd="' + e(r.kode) + '" class="opd-p' + (Sesi.opd === r.kode ? ' aktif' : '') + '" style="--i:' + Math.min(i, 30) + '" data-tip="' + e(tip) + '">' +
      '<span class="opd-p-atas">' + monogramOpd(r) + '<span class="opd-p-nm"><b>' + e(r.singkatan) + '</b><small>' + e(r.nama) + '</small></span></span>' +
      '<span class="opd-p-bawah"><span class="opd-p-pic">' + (r.pic.length ? r.pic.map(function (x) { return '<span class="pic-chip"><i>' + e(x.inisial) + '</i>' + e(String(x.nama).split(/[\s,]+/)[0]) + '</span>'; }).join('') : '<span class="pic-chip kosong">Belum ada PIC</span>') +
      (r.total ? '<em>' + angka(r.lengkap || 0) + '/' + angka(r.total) + ' data lengkap</em>' : '') + '</span>' + KartuOpd.cincin(r.progres) + '</span></button>';
  },
  grid: function (rows) { return rows.length ? rows.map(KartuOpd.kartu).join('') : '<div class="opd-p-kosong">' + UI.kosong('search', 'Tidak ada OPD yang cocok', 'Ubah kata pencarian atau saringan.') + '</div>'; },
  html: function (ctx, km, def) {
    var st = ctx.st, rows = km.rows || [], tot = km.total || { persen: 0, sel: 0, tot: 0, komp: [] };
    var namaPic = {}; rows.forEach(function (r) { r.pic.forEach(function (x) { namaPic[x.nama] = 1; }); });
    var hitung = function () { var c = { SEMUA: rows.length, BELUM: 0, JALAN: 0, SELESAI: 0 }; rows.forEach(function (r) { c[KartuOpd.kat(r.progres)]++; }); return c; }, c = hitung();
    var pilihPic = '<select class="select k" data-kpic aria-label="Saring PIC"><option value="">Semua PIC</option>' + (Sesi.me.peran === 'PIC' ? '<option value="__SAYA"' + (st.kpic === '__SAYA' ? ' selected' : '') + '>OPD dampingan saya</option>' : '') +
      Object.keys(namaPic).sort().map(function (n) { return '<option' + (st.kpic === n ? ' selected' : '') + '>' + e(n) + '</option>'; }).join('') + '<option value="__TANPA"' + (st.kpic === '__TANPA' ? ' selected' : '') + '>Belum ada PIC</option></select>';
    var alat = '<div class="opd-p-alat"><div class="input-ikon">' + I('search') + '<input class="input" data-kq placeholder="Cari OPD atau nama PIC…" value="' + e(st.kq || '') + '" autocomplete="off"></div>' +
      '<div class="chips" data-kf-wrap>' + KartuOpd.KAT.map(function (x) { return '<button type="button" class="chip' + ((st.kf || 'SEMUA') === x[0] ? ' aktif' : '') + '" data-kf="' + x[0] + '">' + (x[0] !== 'SEMUA' ? '<i class="titik-k" style="background:' + KartuOpd.warna(x[0] === 'SELESAI' ? 100 : x[0] === 'JALAN' ? 50 : 0) + '"></i>' : '') + x[1] + ' <span class="n">' + c[x[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="opd-p-pilih">' + pilihPic + '<select class="select k" data-kurut aria-label="Urutkan">' + KartuOpd.URUT.map(function (x) { return '<option value="' + x[0] + '"' + ((st.kurut || 'bawaan') === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div></div>';
    var semua = '<button data-pilih-opd="SEMUA" class="opd-p semua">' + '<span class="opd-p-atas"><span class="monogram semua">' + I('layers') + '</span><span class="opd-p-nm"><b>Semua OPD</b><small>Ringkasan seluruh perangkat daerah</small></span></span>' +
      '<span class="opd-p-bawah"><span class="opd-p-pic"><span class="pic-chip kosong">' + angka(tot.lengkap || 0) + ' / ' + angka(tot.total || 0) + ' data lengkap</span></span>' + KartuOpd.cincin(tot.persen, 'terang') + '</span></button>';
    var gambar = function () {
      var g = $('#grid-opd', ctx.el), hasil = KartuOpd.saring(rows, st); if (!g) return;
      g.innerHTML = KartuOpd.grid(hasil); $('[data-kjml]', ctx.el).textContent = hasil.length + ' dari ' + rows.length + ' OPD';
      $$('[data-kf]', ctx.el).forEach(function (b) { b.classList.toggle('aktif', b.dataset.kf === (st.kf || 'SEMUA')); });
    };
    ctx.on('input', '[data-kq]', debounce(function (ev, x) { st.kq = x.value; gambar(); }, 120));
    ctx.on('click', '[data-kf]', function (ev, b) { st.kf = b.dataset.kf; gambar(); });
    ctx.on('change', '[data-kurut]', function (ev, x) { st.kurut = x.value; gambar(); });
    ctx.on('change', '[data-kpic]', function (ev, x) { st.kpic = x.value; gambar(); });
    ctx.on('click', '[data-pilih-opd]', function (ev, b) { Shell.gantiOpd(b.dataset.pilihOpd); });
    var awal = KartuOpd.saring(rows, st);
    return '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('building') + '</div><div style="flex:1"><h3>Pilih OPD' + Tip((def.label || 'Halaman ini') + ' bekerja per perangkat daerah. Persentase di setiap kartu OPD adalah kemajuan parameter pemutakhiran data OPD tersebut: status dikonfirmasi, jadwal rilis, klasifikasi, dan verifikasi usulan (prioritas kosong tidak dihitung kekurangan). Kartu Semua OPD menghitung data yang sudah benar-benar lengkap dibagi seluruh daftar data.') + '</h3><div class="sub">Persentase = kemajuan pemutakhiran data · <span data-kjml>' + awal.length + ' dari ' + rows.length + ' OPD</span></div></div></div>' +
      alat + '<div class="opd-p-grid">' + semua + '</div><div class="opd-p-grid" id="grid-opd">' + KartuOpd.grid(awal) + '</div></div>';
  }
};

/* Jendela daftar OPD + capaian (dipakai saat irisan grafik atau kartu ringkasan diklik). rows: [{ kode, singkatan, nama, persen, ket, nilai }] */
var KemajuanPop = {
  buka: function (o) {
    var st = { q: '', u: o.urut || 'rendah', g: o.grupAwal || '' }, rows = o.rows || [], satuan = o.satuan === undefined ? '%' : o.satuan;
    var rata = rows.length ? Math.round(rows.reduce(function (a, r) { return a + (Number(r.persen) || 0); }, 0) / rows.length) : 0;
    var URUT = [['rendah', o.labelRendah || 'Terendah'], ['tinggi', o.labelTinggi || 'Tertinggi'], ['nama', 'Nama A–Z']];
    var daftar = function () {
      var q = st.q.toLowerCase(), r = rows.filter(function (x) { return (!st.g || x.grup === st.g) && (!q || (x.nama + ' ' + x.singkatan + ' ' + (x.ket || '')).toLowerCase().indexOf(q) >= 0); }).sort(function (a, b) {
        return st.u === 'tinggi' ? b.persen - a.persen || String(a.singkatan).localeCompare(b.singkatan) : st.u === 'nama' ? String(a.singkatan).localeCompare(b.singkatan) : a.persen - b.persen || String(a.singkatan).localeCompare(b.singkatan);
      });
      return r.length ? r.map(function (x, i) {
        var p = Math.max(0, Math.min(100, Math.round(x.persen || 0))), w = x.warna || KartuOpd.warna(p);
        return '<button type="button" class="kp-it" data-kp="' + e(x.kode) + '" style="--i:' + Math.min(i, 25) + ';--w:' + w + '">' + monogramOpd(x, 'kecil') + '<span class="kp-nm"><b>' + e(x.singkatan || x.kode) + '</b><small>' + e(x.ket || x.nama || '') + '</small></span>' +
          (o.tanpaBar ? '' : '<span class="kp-bar"><i style="--p:' + (o.lebarBar ? o.lebarBar(x) : p) + '%"></i></span>') + '<span class="kp-v">' + (x.nilai !== undefined ? e(String(x.nilai)) : p + satuan) + '</span>' + (o.klik ? I('chevR', 'kecil') : '') + '</button>';
      }).join('') : '<p class="redup" style="padding:18px;text-align:center">Tidak ada OPD' + (st.q ? ' yang cocok' : '') + '.</p>';
    };
    var isi = '<div class="kp-kepala">' + (o.warna ? '<span class="kp-titik" style="background:' + o.warna + '"></span>' : '') + '<div style="flex:1;min-width:0"><b class="kp-n">' + rows.length + ' OPD</b>' + (o.sub ? '<div class="redup kecil">' + o.sub + '</div>' : '') + '</div>' +
      (o.tanpaRata ? '' : '<div class="kp-rata"><small>rata-rata</small><b>' + rata + satuan + '</b></div>') + '</div>' +
      '<div class="kp-alat"><div class="input-ikon">' + I('search') + '<input class="input k" data-kpq placeholder="Cari OPD…" autocomplete="off"></div><div class="segmen k">' + URUT.map(function (x) { return '<button type="button" data-kpu="' + x[0] + '" class="' + (st.u === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (o.grup ? '<div class="chips kp-grup">' + [['', 'Semua', '']].concat(o.grup).map(function (g) { var n = g[0] ? rows.filter(function (x) { return x.grup === g[0]; }).length : rows.length; return '<button type="button" class="chip' + (st.g === g[0] ? ' aktif' : '') + '" data-kpg="' + g[0] + '">' + (g[2] ? '<i class="titik-k" style="background:' + g[2] + '"></i>' : '') + e(g[1]) + ' <span class="n">' + n + '</span></button>'; }).join('') + '</div>' : '') +
      '<div class="kp-daftar" data-kpd>' + daftar() + '</div>';
    var m = UI.modal({ judul: o.judul, ikon: o.ikon || 'chart', warna: o.warnaIkon || 'lavender', isi: isi });
    m.el.querySelector('.modal').classList.add('kp-modal');
    var gambar = function () { $('[data-kpd]', m.el).innerHTML = daftar(); $$('[data-kpu]', m.el).forEach(function (b) { b.classList.toggle('aktif', b.dataset.kpu === st.u); }); $$('[data-kpg]', m.el).forEach(function (b) { b.classList.toggle('aktif', b.dataset.kpg === st.g); }); };
    $$('[data-kpg]', m.el).forEach(function (b) { b.onclick = function () { st.g = b.dataset.kpg; gambar(); }; });
    $('[data-kpq]', m.el).oninput = function () { st.q = this.value; gambar(); };
    $$('[data-kpu]', m.el).forEach(function (b) { b.onclick = function () { st.u = b.dataset.kpu; gambar(); }; });
    $('[data-kpd]', m.el).addEventListener('click', function (ev) { var b = ev.target.closest('[data-kp]'); if (!b || !o.klik) return; m.tutup(); o.klik(b.dataset.kp); });
    return m;
  }
};

var Shell = {
  terpasang: false, pasangPrompt: null,
  bolehMenu: function (id) { if (id === 'kalender') return true; if (Halaman[id] && Halaman[id].induk) id = Halaman[id].induk; return !!(Sesi.boot && Sesi.boot.menu.some(function (m) { return m.id === id; })); },
  lepas: function () { this.terpasang = false; document.body.classList.remove('masuk'); },
  pasang: function () {
    if (this.terpasang && $('#isi')) return;
    var b = Sesi.boot, me = b.me, ciut = bacaLokal('sipandu_ciut');
    var app = document.getElementById('app');
    app.className = 'app' + (ciut ? ' ciut' : '');
    app.innerHTML =
      '<aside class="sidebar" aria-label="Navigasi utama"><div class="merek"><div class="logo">' + I('landmark') + '</div><div class="nama">SIPANDU<small>Pemkab Kediri</small></div>' +
      '<button class="btn-ciut" data-ciut title="Sembunyikan/tampilkan menu" aria-label="Ciutkan menu">' + I(ciut ? 'panelOpen' : 'panelClose') + '</button></div>' +
      '<nav class="nav">' + b.menu.map(function (m) { m.sub = null; var a = '<a href="#/' + m.id + '" data-menu="' + m.id + '" title="' + e(m.label) + '">' + I(m.ikon) + '<span>' + e(m.label) + '</span>' + (m.sub ? I('chevD', 'kecil nav-panah') : '') + (m.id === 'notifikasi' || m.id === 'usulan' || m.id === 'hadir' ? '<em class="lencana" data-badge="' + m.id + '" hidden></em><i class="titik-notif" data-titik="' + m.id + '" hidden></i>' : '') + '</a>';
        return m.sub ? '<div class="nav-grup" data-grup="' + m.id + '">' + a + '<div class="nav-sub">' + m.sub.map(function (s) { return '<a href="#/' + s.id + '" data-sub="' + s.id + '">' + e(s.label) + '</a>'; }).join('') + '</div></div>' : a; }).join('') + '</nav>' +
      '<div class="sb-kaki" id="sb-kaki"></div></aside>' +
      '<main class="konten"><div class="kepala"><div class="judul"><h1 id="judul"></h1><div class="sub" id="subjudul"></div></div><div class="alat">' +
      '<div class="cari-global">' + I('search') + '<input id="cari" type="search" placeholder="Cari…" autocomplete="off" aria-label="Cari"></div>' +
      '<button class="btn-opd" id="btn-opd">' + I('building') + '<span id="opd-label"></span>' + (me.peran !== 'OPD' ? I('chevD', 'kecil') : '') + '</button>' +
      '<div class="avatar" id="avatar" tabindex="0" role="button" aria-label="Menu profil">' + e(me.inisial) + '</div></div></div>' +
      '<div class="hp-kepala"><div style="flex:1;min-width:0"><h1 id="hp-judul"></h1><div class="sub" id="hp-sub"></div></div><button class="bel" data-ke="#/notifikasi" aria-label="Notifikasi">' + I('bell') + '<span class="n" data-badge="notifikasi" hidden></span></button><div class="avatar" data-avatar>' + e(me.inisial) + '</div></div>' +
      '<div class="hp-alat"><div class="cari-global">' + I('search') + '<input id="cari-hp" type="search" placeholder="Cari…" autocomplete="off" aria-label="Cari"></div><button class="btn-opd" data-opd>' + I('building') + '<span data-opd-label></span></button></div>' +
      '<div id="isi"></div><footer class="kaki-app">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU v' + VERSI + '</footer></main>' +
      '<nav class="nav-bawah" aria-label="Navigasi bawah">' + b.menu.filter(function (m) { return m.bawah; }).slice(0, 4).map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + I(m.ikon) + '<span>' + e(m.pendek) + '</span></a>'; }).join('') +
      '<button data-lainnya>' + I('menu') + '<span>Lainnya</span><i class="titik" data-titik-hp hidden></i></button></nav>';
    this.terpasang = true;
    document.body.classList.add('masuk');
    $('[data-ciut]').onclick = function () { var c = !app.classList.contains('ciut'); app.classList.toggle('ciut', c); simpanLokal('sipandu_ciut', c); this.innerHTML = I(c ? 'panelOpen' : 'panelClose'); };
    $('#btn-opd').onclick = $('[data-opd]').onclick = function () { if (Sesi.me.peran !== 'OPD') Shell.pilihOpd(); };
    $('#avatar').onclick = function () { Shell.menuProfil(this); };
    $('#avatar').onkeydown = function (ev) { if (ev.key === 'Enter') Shell.menuProfil(this); };
    $('[data-avatar]').onclick = function () { Shell.menuProfil(this); };
    $('[data-lainnya]').onclick = function () { Shell.lainnya(); };
    $('[data-ke]').onclick = function () { Router.ke(this.dataset.ke); };
    var cari = function (ev) {
      var id = Router.r && Router.r.id; if (!id) return;
      var v = ev.target.value; $('#cari').value = $('#cari-hp').value = v;
      if (id === 'dashboard') { if (ev.key === 'Enter' && v) { HST.data = HST.data || {}; HST.data.cari = v; HST.data.hal = 1; Router.ke(Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD' ? '#/laporan' : '#/data'); } return; }
      HST[id].cari = v; HST[id].hal = 1; Router.segarkanDiam();
    };
    ['#cari', '#cari-hp'].forEach(function (s) { var x = $(s); x.addEventListener('input', debounce(cari, 220)); x.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') cari(ev); }); });
    this.labelOpd(); this.badge(b.badge); this.kartuSidebar();
  },
  aktifkan: function (id, def) {
    var induk = def.induk || (id === 'kalender' ? 'data' : id); $$('[data-menu]').forEach(function (a) { a.classList.toggle('aktif', a.dataset.menu === induk); });
    $$('[data-grup]').forEach(function (g) { g.classList.toggle('buka', g.dataset.grup === induk); }); $$('[data-sub]').forEach(function (a) { a.classList.toggle('aktif', a.dataset.sub === id); });
    var nb = $$('.nav-bawah [data-menu]').some(function (a) { return a.classList.contains('aktif'); });
    $('[data-lainnya]').classList.toggle('aktif', !nb);
    var judul = typeof def.judul === 'function' ? def.judul() : def.judul, sub = typeof def.sub === 'function' ? def.sub() : (def.sub || '');
    $('#judul').innerHTML = judul; $('#subjudul').innerHTML = sub; $('#hp-judul').innerHTML = judul; $('#hp-sub').innerHTML = sub;
    document.title = String(judul).replace(/<[^>]+>/g, '') + ' · SIPANDU';
    var ph = def.cari || 'Cari…'; $('#cari').placeholder = $('#cari-hp').placeholder = ph;
    var v = (HST[id] && HST[id].cari) || ''; if ($('#cari').value !== v) $('#cari').value = $('#cari-hp').value = v;
    $$('.cari-global').forEach(function (c) { c.style.visibility = def.tanpaCari ? 'hidden' : ''; });
    this.labelOpd();
  },
  labelOpd: function () {
    var o = Sesi.opdObj(), teks = Sesi.opd === 'SEMUA' ? 'Semua OPD' : (o ? o.singkatan : Sesi.opd);
    if ($('#opd-label')) $('#opd-label').textContent = teks;
    if ($('[data-opd-label]')) $('[data-opd-label]').textContent = teks;
  },
  badge: function (b) {
    if (!b) return;
    var set = function (id, n) {
      $$('[data-badge="' + id + '"]').forEach(function (x) { x.hidden = !n; x.textContent = n > 99 ? '99+' : n; });
      $$('[data-titik="' + id + '"]').forEach(function (x) { x.hidden = !n; });
    };
    set('notifikasi', b.notif || 0); set('usulan', b.usulan || 0); set('hadir', b.hadir || 0);
    var t = $('[data-titik-hp]'); if (t) t.hidden = !((b.notif || 0) + (b.usulan || 0) + (b.hadir || 0));
    if (Sesi.boot) Sesi.boot.badge = { notif: b.notif || 0, usulan: b.usulan || 0, hadir: b.hadir || 0 };
  },
  kartuSidebar: function () {
    var el = $('#sb-kaki'); if (!el) return;
    var s = Sesi.boot.app.setelan || {};
    if (s.SB_AKTIF === 'TIDAK') { el.innerHTML = ''; return; }
    el.innerHTML = Pengumuman.kartu(s);
  },
  statusJaringan: function (ok) {
    var el = $('#pita-jaringan');
    if (ok) { if (el) el.remove(); return; }
    if (el) return;
    el = document.createElement('div'); el.id = 'pita-jaringan'; el.className = 'pita-demo'; el.style.background = '#991B1B'; el.style.color = '#fff';
    el.innerHTML = I('wifiOff', 'kecil') + ' Koneksi terputus — data terakhir tetap ditampilkan';
    document.body.appendChild(el);
  },
  daftarOpdHtml: function (filter) {
    var me = Sesi.me, q = String(filter || '').toLowerCase();
    var opd = Sesi.boot.opd.filter(function (o) { return !q || (o.nama + ' ' + o.singkatan + ' ' + o.kode).toLowerCase().indexOf(q) >= 0; });
    var diampu = opd.filter(function (o) { return o.diampu; }), lain = opd.filter(function (o) { return !o.diampu; });
    var it = function (o) { return '<button data-pilih-opd="' + o.kode + '" class="' + (Sesi.opd === o.kode ? 'aktif' : '') + '">' + monogramOpd(o) + '<span><b>' + e(o.singkatan) + '</b><br><span class="redup kecil">' + e(o.nama) + '</span></span></button>'; };
    return (me.peran !== 'OPD' && !q ? '<button data-pilih-opd="SEMUA" class="' + (Sesi.opd === 'SEMUA' ? 'aktif' : '') + '"><span class="singkat">' + I('layers') + '</span><span><b>Semua OPD</b><br><span class="redup kecil">Ringkasan seluruh perangkat daerah</span></span></button>' : '') +
      (diampu.length ? '<div class="redup kecil tebal" style="padding:8px 12px 2px">OPD yang Anda dampingi</div>' + diampu.map(it).join('') + '<div class="redup kecil tebal" style="padding:8px 12px 2px">OPD lainnya</div>' : '') +
      lain.map(it).join('') + (!opd.length ? '<p class="redup" style="padding:12px">Tidak ada OPD yang cocok.</p>' : '');
  },
  pilihOpd: function () {
    var m = UI.modal({ judul: 'Pilih OPD / Perangkat Daerah', ikon: 'building', isi: '<div class="input-ikon">' + I('search') + '<input class="input" id="cari-opd" placeholder="Cari nama atau singkatan OPD…" autocomplete="off"></div><div class="daftar-opd" id="daftar-opd">' + Shell.daftarOpdHtml('') + '</div>' });
    $('#cari-opd', m.el).oninput = function () { $('#daftar-opd', m.el).innerHTML = Shell.daftarOpdHtml(this.value); };
    m.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-pilih-opd]'); if (!b) return; m.tutup(); Shell.gantiOpd(b.dataset.pilihOpd); });
  },
  gantiOpd: function (kode) {
    Sesi.setOpd(kode); Shell.labelOpd(); Router.tampilkan();
    var o = Sesi.opdObj(kode); UI.toast('info', 'OPD aktif: ' + (kode === 'SEMUA' ? 'Semua OPD' : (o ? o.singkatan : kode)), 'Tanpa keluar-masuk akun.', 1800);
    Prefetch.peran(true);                                          // ikut tik yang sama dengan bacaan halaman → 1 batch, 1 perjalanan
  },
  pilihOpdInline: function (def) {
    return '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('building') + '</div><div><h3>Pilih OPD' + Tip((def.label || 'Halaman ini') + ' bekerja per perangkat daerah. Pilih OPD yang sedang Anda dampingi; OPD bisa diganti kapan saja lewat tombol OPD di kanan atas.') + '</h3></div></div>' +
      '<div class="input-ikon" style="max-width:420px;margin-bottom:12px">' + I('search') + '<input class="input" placeholder="Cari OPD…" oninput="document.getElementById(\'grid-opd\').innerHTML=Shell.daftarOpdHtml(this.value)"></div>' +
      '<div class="daftar-opd grid-opd" id="grid-opd" style="max-height:none" onclick="var b=event.target.closest(\'[data-pilih-opd]\');if(b)Shell.gantiOpd(b.dataset.pilihOpd)">' + Shell.daftarOpdHtml('') + '</div></div>';
  },
  menuProfil: function (el) {
    var me = Sesi.me;
    UI.menu(el, [
      { label: me.nama + ' · ' + me.peranLabel, ikon: 'user', aksi: function () { Profil.buka(); } },
      { label: 'Profil & ganti sandi', ikon: 'key', aksi: function () { Profil.buka(); } },
      Shell.pasangPrompt ? { label: 'Pasang aplikasi di perangkat', ikon: 'install', aksi: Shell.pasangPwa } : null,
      { label: 'Segarkan data', ikon: 'refresh', aksi: function () { Data.hapusSemua(); Router.muatUlang(); UI.toast('info', 'Data dimuat ulang dari server'); } },
      { garis: true }, { label: 'Keluar', ikon: 'logout', bahaya: true, aksi: function () { UI.konfirmasi({ judul: 'Keluar dari SIPANDU?', teks: 'Anda perlu masuk kembali untuk melanjutkan.', ya: 'Keluar', ikon: 'logout', jenis: 'info' }).then(function (y) { if (y) Sesi.keluar(); }); } }
    ]);
  },
  lainnya: function () {
    var b = Sesi.boot, bawah = b.menu.filter(function (m) { return m.bawah; }).slice(0, 4).map(function (m) { return m.id; });
    var sisa = b.menu.filter(function (m) { return bawah.indexOf(m.id) < 0; });
    var m = UI.modal({ judul: 'Menu lainnya', ikon: 'menu', isi: '<div class="daftar-opd" style="max-height:none">' + sisa.map(function (x) {
      var n = x.id === 'notifikasi' ? b.badge.notif : x.id === 'usulan' ? b.badge.usulan : x.id === 'hadir' ? b.badge.hadir || 0 : 0;
      return '<button data-ke-menu="' + x.id + '"><span class="singkat">' + I(x.ikon) + '</span><span style="flex:1"><b>' + e(x.label) + '</b></span>' + (n ? '<span class="pill p-merah k">' + n + '</span>' : '') + '</button>';
    }).join('') + (Sesi.me.peran !== 'OPD' ? '<button data-ganti-opd><span class="singkat">' + I('building') + '</span><span><b>Ganti OPD</b><br><span class="redup kecil">Aktif: ' + e(Sesi.opd === 'SEMUA' ? 'Semua OPD' : Sesi.opd) + '</span></span></button>' : '') +
      '<button data-profil><span class="singkat">' + I('user') + '</span><span><b>Profil & sandi</b></span></button>' + (Shell.pasangPrompt ? '<button data-pasang><span class="singkat">' + I('install') + '</span><span><b>Pasang aplikasi</b></span></button>' : '') +
      '<button data-keluar><span class="singkat" style="color:#991B1B">' + I('logout') + '</span><span><b style="color:#991B1B">Keluar</b></span></button></div>' });
    m.el.addEventListener('click', function (ev) {
      var t = ev.target.closest('button'); if (!t) return;
      if (t.dataset.keMenu) { m.tutup(); Router.ke('#/' + t.dataset.keMenu); }
      else if (t.hasAttribute('data-ganti-opd')) { m.tutup(); Shell.pilihOpd(); }
      else if (t.hasAttribute('data-profil')) { m.tutup(); Profil.buka(); }
      else if (t.hasAttribute('data-pasang')) { m.tutup(); Shell.pasangPwa(); }
      else if (t.hasAttribute('data-keluar')) { m.tutup(); Sesi.keluar(); }
    });
  },
  pasangPwa: function () {
    var p = Shell.pasangPrompt; if (!p) return;
    p.prompt(); p.userChoice.then(function (c) { if (c.outcome === 'accepted') UI.toast('sukses', 'SIPANDU terpasang', 'Buka dari layar utama perangkat Anda.'); Shell.pasangPrompt = null; });
  }
};

/* =============== prefetch: per peran (idle) + per niat (kursor/jari mendekat) — turbo2 §4.4 */
var Prefetch = {
  peran: function (segera) {
    var menu = (Sesi.boot && Sesi.boot.menu) || [];
    var daftar = [];
    menu.slice(0, 6).forEach(function (m) { var d = Halaman[m.id]; if (d && d.muat && !(d.opdWajib && Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD')) daftar = daftar.concat(d.muat({}, { q: {}, args: [] })); });
    Data.prefetch(daftar, segera);
  }
};
var niatTerakhir = {};
['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e2) {
    var a = e2.target.closest && e2.target.closest('a[href^="#/"]'); if (!a || !Sesi.boot) return;
    var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], d = Halaman[id];
    if (!d || !d.muat || Date.now() - (niatTerakhir[id] || 0) < 30000) return;
    if (d.opdWajib && Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD') return;
    niatTerakhir[id] = Date.now(); Data.prefetch(d.muat({}, { q: {}, args: [] }), true);
  }, { passive: true });
});

/* =============== pengumuman: kartu pojok kiri bawah + pop-up setelah masuk (diatur Super Admin di Pengaturan → Pengumuman) */
var Pengumuman = {
  nilai: function (s) {                                       // nilai variabel; kosong di Pengaturan = otomatis
    var batas = s.SB_BATAS || s.BATAS_DESK || '';
    return { tahun: s.SB_TAHUN || (Sesi.boot ? String(Sesi.boot.app.tahun) : ''), batas: batas, sisa: hariMenuju(batas) };
  },
  isi: function (t, s) {                                        // {sisa} {batas} {tahun} → nilai; **tebal**
    var n = Pengumuman.nilai(s), sisa = n.sisa;
    var teks = String(t || '').replace(/\{tahun\}/g, n.tahun).replace(/\{batas\}/g, n.batas ? tglPendek(n.batas) : '-')
      .replace(/\{sisa\}/g, sisa === null ? '-' : String(Math.max(0, sisa)));
    return e(teks).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  },
  kartu: function (s, pratinjau) {
    var judul = s.SB_JUDUL || 'Desk Data {tahun}', isi = s.SB_ISI || '', sisa = Pengumuman.nilai(s).sisa;
    if (!s.SB_ISI && sisa !== null && sisa < 0) isi = 'Batas desk telah lewat ' + Math.abs(sisa) + ' hari.';
    var tautan = s.SB_TAUTAN || '#/data', luar = /^https?:/i.test(tautan);
    return '<a class="kartu-sb w-' + e(s.SB_WARNA || 'lime') + '" href="' + e(pratinjau ? '#' : tautan) + '"' + (luar && !pratinjau ? ' target="_blank" rel="noopener"' : '') + (pratinjau ? ' onclick="return false"' : '') + '><b>' + Pengumuman.isi(judul, s) + '</b><p>' + Pengumuman.isi(isi, s).replace(/(\d+) hari/, '<b>$1 hari</b>') + '</p><span class="pojok">' + I('arrowUR', 'kecil') + '</span></a>';
  },
  sasaran: function (s) { var pr = s.POPUP_PERAN || 'SEMUA', p = Sesi.me && Sesi.me.peran; return pr === 'SEMUA' || (pr === 'OPD' ? p === 'OPD' : p !== 'OPD'); },
  popup: function (paksa, sOverride) {
    var s = sOverride || (Sesi.boot && Sesi.boot.app.setelan) || {};
    if (!paksa) {
      if (s.POPUP_AKTIF !== 'YA' || !s.POPUP_ISI || !Pengumuman.sasaran(s)) return;
      if (s.POPUP_SAMPAI && isoHari() > s.POPUP_SAMPAI) return;
      var kunci = 'sipandu_popup_' + (Sesi.me && Sesi.me.id) + '_' + (s.POPUP_VERSI || '1');
      try { if (sessionStorage.getItem(kunci)) return; sessionStorage.setItem(kunci, '1'); } catch (x) { }
    }
    var tautan = s.POPUP_TAUTAN, luar = /^https?:/i.test(tautan || '');
    var m = UI.modal({ sempit: true, polos: true, isi: '<div class="swal popup-umum"><div class="ikon-besar info">' + I('megaphone') + '</div><h3>' + Pengumuman.isi(s.POPUP_JUDUL || 'Pengumuman', s) + '</h3><p style="text-align:left">' + Pengumuman.isi(s.POPUP_ISI, s) + '</p>' +
      '<div class="tombol">' + (tautan ? '<a class="btn utama" data-ok href="' + e(tautan) + '"' + (luar ? ' target="_blank" rel="noopener"' : '') + '>' + e(s.POPUP_TOMBOL || 'Buka') + '</a><button class="btn" data-tutup-p>Tutup</button>' : '<button class="btn utama" data-tutup-p>Mengerti</button>') + '</div></div>' });
    $$('[data-tutup-p]', m.el).forEach(function (b) { b.onclick = m.tutup; });
    var ok = $('a[data-ok]', m.el); if (ok && !luar) ok.addEventListener('click', function () { setTimeout(m.tutup, 0); });
  }
};

/* =============== halaman tabel (pagination): 25 / 50 / 75 / 100 baris, pilihan diingat di perangkat ini */
var Hal = {
  UKURAN: [25, 50, 75, 100],
  per: function (o) { o = o || {}; var uk = o.ukuran || Hal.UKURAN, n = +bacaLokal(o.simpan || 'sipandu_per'); return uk.indexOf(n) >= 0 ? n : (o.bawaan || (o.ukuran ? uk[0] : 25)); },
  /* o (opsional): { ukuran: [5, 10, …], simpan: kunci localStorage, bawaan: n } */
  potong: function (rows, st, kunci, o) {
    o = o || {}; kunci = kunci || 'hal'; var per = Hal.per(o);
    if (st._sorot) { var ix = -1; rows.some(function (r, i) { if (r && r.id === st._sorot) { ix = i; return true; } }); if (ix >= 0) { st[kunci] = Math.floor(ix / per) + 1; delete st._sorot; } }   // halaman yang memuat item tautan notifikasi
    var n = Math.max(1, Math.ceil(rows.length / per)), hal = Math.min(Math.max(1, st[kunci] || 1), n); st[kunci] = hal;
    return { rows: rows.slice((hal - 1) * per, hal * per), hal: hal, n: n, per: per, total: rows.length, dari: rows.length ? (hal - 1) * per + 1 : 0, sampai: Math.min(hal * per, rows.length), kunci: kunci,
      ukuran: o.ukuran || Hal.UKURAN, simpan: o.simpan || 'sipandu_per' };
  },
  kaki: function (h, satuan) {
    if (!h.total) return '';
    var no = [], tambah = function (i) { if (no.indexOf(i) < 0 && i >= 1 && i <= h.n) no.push(i); };
    tambah(1); for (var i = h.hal - 1; i <= h.hal + 1; i++) tambah(i); tambah(h.n); no.sort(function (a, b) { return a - b; });
    var tombol = '', sebelum = 0;
    no.forEach(function (i) { if (i - sebelum > 1) tombol += '<span class="hal-titik">…</span>'; tombol += '<button class="' + (i === h.hal ? 'aktif' : '') + '" data-hal-ke="' + h.kunci + ':' + i + '"' + (i === h.hal ? ' aria-current="page"' : '') + '>' + i + '</button>'; sebelum = i; });
    return '<div class="hal-kaki"><span class="kecil redup">Menampilkan <b>' + h.dari + '–' + h.sampai + '</b> dari <b>' + angka(h.total) + '</b> ' + e(satuan || 'baris') + '</span>' +
      '<label class="kecil redup hal-per">Tampilkan <select class="select k" data-hal-per="' + h.simpan + '">' + h.ukuran.map(function (n) { return '<option' + (n === h.per ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select> per halaman</label>' +
      (h.n > 1 ? '<div class="hal-nomor"><button data-hal-ke="' + h.kunci + ':' + (h.hal - 1) + '"' + (h.hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + I('chevL', 'kecil') + '</button>' + tombol + '<button data-hal-ke="' + h.kunci + ':' + (h.hal + 1) + '"' + (h.hal >= h.n ? ' disabled' : '') + ' aria-label="Berikutnya">' + I('chevR', 'kecil') + '</button></div>' : '') + '</div>';
  },
  pasang: function (ctx, st) {
    ctx.on('click', '[data-hal-ke]', function (ev, b) { var x = b.dataset.halKe.split(':'); st[x[0]] = +x[1]; Router.tampilkan({ diam: true }); var t = $('.hal-kaki', ctx.el); var a = t && t.closest('.kartu, .tabel-wrap'); if (a) a.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    ctx.on('change', '[data-hal-per]', function (ev, x) { simpanLokal(x.dataset.halPer || 'sipandu_per', +x.value); Object.keys(st).forEach(function (k) { if (/^hal/.test(k)) st[k] = 1; }); Router.segarkanDiam(); });
  }
};

/* =============== jadwal rilis: bebas (tidak mundur dari hari ini), harian / terintegrasi IOP tanpa tanggal, beberapa tanggal untuk triwulanan, semesteran, bulanan */
var RilisForm = {
  KALI: { Triwulanan: 4, Semesteran: 2, Bulanan: 12 },
  akhir: function (th, bln) { return th + '-' + ('0' + bln).slice(-2) + '-' + ('0' + new Date(th, bln, 0).getDate()).slice(-2); },
  html: function (jadwal, nilai, iop, o) {
    o = o || {}; nilai = (nilai || []).filter(Boolean); var n = RilisForm.KALI[jadwal] || 1, hari = isoHari(), th = Sesi.boot.app.tahun;
    var harian = iop || jadwal === 'Harian';
    var cepat = n === 4 ? [['Akhir tiap triwulan ' + th, [3, 6, 9, 12]]] : n === 2 ? [['Akhir tiap semester ' + th, [6, 12]]] : n === 12 ? [['Akhir tiap bulan ' + th, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]] :
      [['Akhir Triwulan I', [3]], ['Akhir Semester I', [6]], ['Akhir Triwulan III', [9]], ['Akhir Tahun', [12]]];
    var kotak = '';
    for (var i = 0; i < n; i++) kotak += '<label class="rilis-ke"><span>' + (n > 1 ? (n === 4 ? 'Triwulan ' + ['I', 'II', 'III', 'IV'][i] : n === 2 ? 'Semester ' + ['I', 'II'][i] : BULAN[i]) : 'Tanggal rilis') + '</span><input class="input" type="date" name="rilis_' + (i + 1) + '" min="' + hari + '" value="' + e(nilai[i] || '') + '"></label>';
    return '<div class="rilis-form" data-rilis-form data-jadwal="' + e(jadwal || '') + '">' +
      '<label class="cek-iop"><input type="checkbox" name="iop"' + (iop ? ' checked' : '') + '> <span><b>Terintegrasi IOP</b> · data dirilis setiap hari (interoperabilitas), tidak perlu tanggal</span></label>' +
      '<div data-rilis-tgl' + (harian ? ' hidden' : '') + '><div class="rilis-grid n' + n + '">' + kotak + '</div>' +
      '<div class="chips" style="margin-top:8px">' + cepat.filter(function (c) { return RilisForm.akhir(th, c[1][c[1].length - 1]) >= hari; }).map(function (c, i) { return '<button type="button" class="chip" style="height:30px;font-size:12.5px" data-rilis-cepat-i="' + i + '" data-bln="' + c[1].join(',') + '">' + e(c[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="bantu">' + (n > 1 ? 'Jadwal ' + e(jadwal.toLowerCase()) + ': isi ' + n + ' tanggal rilis (minimal satu). ' : '') + 'Tanggal bebas, asal tidak mundur dari hari ini.' + (o.bantu ? ' ' + o.bantu : '') + '</div></div>' +
      '<div class="bantu" data-rilis-harian' + (harian ? '' : ' hidden') + '>' + I('info', 'kecil') + ' Rilis setiap hari' + (iop ? ' melalui interoperabilitas (IOP)' : '') + ', tanggal rilis tidak diperlukan.</div></div>';
  },
  baca: function (root) {
    var f = $('[data-rilis-form]', root); if (!f) return {};
    var iop = $('[name=iop]', f).checked, d = [];
    $$('input[type=date]', f).forEach(function (x) { if (x.value && d.indexOf(x.value) < 0) d.push(x.value); });
    return { iop: iop, rilis_daftar: iop ? [] : d.sort(), rilis: iop ? '' : d.sort().join(','), harian: iop || f.dataset.jadwal === 'Harian' };
  },
  cek: function (root) {                                         // galat isian atau null
    var v = RilisForm.baca(root), hari = isoHari();
    if (v.harian) return null;
    if (!v.rilis_daftar.length) return 'Pilih tanggal rilis.';
    if (v.rilis_daftar.some(function (t) { return t < hari; })) return 'Tanggal rilis tidak boleh mundur dari hari ini.';
    return null;
  }
};
document.addEventListener('change', function (ev) {
  var f = ev.target.closest && ev.target.closest('[data-rilis-form]'); if (!f || ev.target.name !== 'iop') return;
  var on = ev.target.checked || f.dataset.jadwal === 'Harian'; $('[data-rilis-tgl]', f).hidden = on; $('[data-rilis-harian]', f).hidden = !on;
});
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-rilis-form] [data-bln]'); if (!b) return;
  var f = b.closest('[data-rilis-form]'), th = Sesi.boot.app.tahun, bl = b.dataset.bln.split(',').map(Number), kotak = $$('input[type=date]', f);
  if (kotak.length === 1) kotak[0].value = RilisForm.akhir(th, bl[0]); else bl.forEach(function (m, i) { if (kotak[i]) kotak[i].value = RilisForm.akhir(th, m); });
  kotak.forEach(function (x) { if (x.value && x.value < isoHari()) x.value = ''; x.dispatchEvent(new Event('input', { bubbles: true })); });
});

/* =============== ikon mata di setiap isian sandi (otomatis, termasuk modal & halaman yang dimuat belakangan) */
var Mata = {
  pasang: function (root) {
    $$('input[type=password]:not([data-mata-ok])', root || document).forEach(function (x) {
      x.setAttribute('data-mata-ok', '1');
      if (x.parentNode && x.parentNode.querySelector('[data-mata]')) return;                 // layar masuk sudah punya tombolnya sendiri
      var w = document.createElement('span'); w.className = 'sandi-bungkus'; x.parentNode.insertBefore(w, x); w.appendChild(x);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mata-sandi'; b.setAttribute('aria-label', 'Tampilkan sandi'); b.innerHTML = I('eye');
      b.onclick = function () { var buka = x.type === 'password'; x.type = buka ? 'text' : 'password'; b.innerHTML = I(buka ? 'eyeOff' : 'eye'); b.setAttribute('aria-label', buka ? 'Sembunyikan sandi' : 'Tampilkan sandi'); b.setAttribute('aria-pressed', buka); x.focus(); };
      w.appendChild(b);
    });
  },
  mulai: function () {
    Mata.pasang();
    if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { Mata.pasang(); return; } }).observe(document.body, { childList: true, subtree: true });
  }
};

/* =============== sesi berakhir setelah 30 menit tanpa aktivitas (berlaku lintas tab lewat localStorage) */
var Diam = {
  KUNCI: 'sipandu_aktif', t: null, peringatan: null,
  baca: function () { try { return localStorage.getItem(Diam.KUNCI); } catch (x) { return null; } },
  menit: function () { return (Sesi.boot && Sesi.boot.k && Sesi.boot.k.sesiMenit) || 30; },
  tandai: function () { var n = Date.now(), lama = +(Diam.baca() || 0); if (n - lama > 15000) try { localStorage.setItem(Diam.KUNCI, String(n)); } catch (x) { } },
  terakhir: function () { return +(Diam.baca() || 0) || Date.now(); },
  lewat: function () { return Sesi.token && Date.now() - Diam.terakhir() > Diam.menit() * 60e3; },
  cek: function () {
    if (!Sesi.token) return;
    var sisa = Diam.menit() * 60e3 - (Date.now() - Diam.terakhir());
    if (sisa <= 0) { Diam.akhiri(); return; }
    if (sisa < 120e3 && !Diam.peringatan) Diam.peringatan = UI.toast('peringatan', 'Sesi hampir berakhir', 'Tidak ada aktivitas hampir ' + Diam.menit() + ' menit. Gerakkan kursor atau sentuh layar untuk tetap masuk.', 110000) || 1;
    if (sisa >= 120e3) Diam.peringatan = null;
  },
  akhiri: function () { Diam.peringatan = null; Sesi.berakhir('Sesi berakhir karena tidak ada aktivitas selama ' + Diam.menit() + ' menit. Silakan masuk kembali.'); },
  mulai: function () {
    Diam.tandai();
    ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove'].forEach(function (ev) { document.addEventListener(ev, Diam.tandai, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) Diam.cek(); });
    setInterval(Diam.cek, 20000);
  }
};

/* =============== pilihan dengan pencarian (combobox): ketik untuk menyaring, panah atas/bawah, Enter memilih */
F.cari = function (nama, label, nilai, opsi, o) {
  o = o || {}; var dipilih = opsi.filter(function (x) { return String(x.v) === String(nilai); })[0];
  return '<div class="field combo" data-combo><label for="f-' + nama + '-cari">' + e(label) + (o.wajib ? ' <span style="color:#DC2626">*</span>' : '') + '</label>' +
    '<div class="combo-kotak">' + I('search', 'kecil') + '<input class="input" id="f-' + nama + '-cari" type="text" role="combobox" aria-expanded="false" aria-controls="f-' + nama + '-daftar" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="' + e(o.ph || 'Ketik untuk mencari…') + '" value="' + e(dipilih ? dipilih.l : '') + '">' +
    '<input type="hidden" id="f-' + nama + '" name="' + nama + '" value="' + e(dipilih ? dipilih.v : '') + '">' +
    '<button type="button" class="combo-panah" tabindex="-1" aria-label="Tampilkan semua pilihan">' + I('chevD', 'kecil') + '</button>' +
    '<ul class="combo-daftar" id="f-' + nama + '-daftar" role="listbox" hidden>' + opsi.map(function (x) {
      return '<li role="option" data-v="' + e(x.v) + '" data-l="' + e(x.l) + '" data-cari="' + e(Combo.norm(x.l + ' ' + (x.cari || ''))) + '"><span>' + e(x.l) + '</span>' + (x.sub ? '<small>' + e(x.sub) + '</small>' : '') + '</li>';
    }).join('') + '<li class="combo-kosong" hidden>Tidak ada yang cocok</li></ul></div></div>';
};
var Combo = {
  norm: function (v) { return String(v == null ? '' : v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); },
  akar: function (el) { return el && el.closest ? el.closest('[data-combo]') : null; },
  buka: function (c, semua) {
    var inp = $('[role=combobox]', c), ul = $('.combo-daftar', c), kata = semua ? [] : Combo.norm(inp.value).split(' ').filter(String), n = 0;
    $$('li[data-v]', ul).forEach(function (li) {
      var cocok = kata.every(function (k) { return li.dataset.cari.indexOf(k) >= 0; });
      li.hidden = !cocok; li.classList.remove('aktif'); if (cocok) n++;
      var sp = li.firstChild, lbl = li.dataset.l;
      sp.innerHTML = kata.length && cocok ? e(lbl).replace(new RegExp('(' + kata.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'gi'), '<mark>$1</mark>') : e(lbl);
    });
    $('.combo-kosong', ul).hidden = n > 0; ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); c.classList.add('buka');
    var pertama = $('li[data-v]:not([hidden])', ul); if (pertama && kata.length) Combo.sorot(c, pertama);
  },
  tutup: function (c, kembalikan) {
    var ul = $('.combo-daftar', c), inp = $('[role=combobox]', c), hid = $('input[type=hidden]', c);
    ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); c.classList.remove('buka');
    if (kembalikan) { var li = hid.value ? $('li[data-v="' + CSS.escape(hid.value) + '"]', c) : null; inp.value = li ? li.dataset.l : ''; }
  },
  sorot: function (c, li) { $$('li.aktif', c).forEach(function (x) { x.classList.remove('aktif'); }); if (!li) return; li.classList.add('aktif'); $('[role=combobox]', c).setAttribute('aria-activedescendant', li.id || ''); li.scrollIntoView({ block: 'nearest' }); },
  pilih: function (c, li) {
    var hid = $('input[type=hidden]', c); hid.value = li.dataset.v; $('[role=combobox]', c).value = li.dataset.l;
    Combo.tutup(c); hid.dispatchEvent(new Event('change', { bubbles: true }));
    var f = c.closest('.field'); if (f && f.classList.contains('salah')) { f.classList.remove('salah'); var er = f.querySelector('.err'); if (er) er.remove(); }
  }
};
document.addEventListener('focusin', function (ev) { var c = Combo.akar(ev.target); if (c && ev.target.getAttribute('role') === 'combobox') { ev.target.select(); Combo.buka(c, true); } });
document.addEventListener('input', function (ev) { var c = Combo.akar(ev.target); if (c && ev.target.getAttribute('role') === 'combobox') { $('input[type=hidden]', c).value = ''; Combo.buka(c); } });
document.addEventListener('mousedown', function (ev) {
  var c = Combo.akar(ev.target);
  $$('[data-combo].buka').forEach(function (x) { if (x !== c) Combo.tutup(x, true); });
  if (!c) return;
  var li = ev.target.closest('li[data-v]'); if (li) { ev.preventDefault(); Combo.pilih(c, li); return; }
  if (ev.target.closest('.combo-panah')) { ev.preventDefault(); var inp = $('[role=combobox]', c); if (c.classList.contains('buka')) Combo.tutup(c, true); else { inp.focus(); Combo.buka(c, true); } }
});
document.addEventListener('keydown', function (ev) {
  var c = Combo.akar(ev.target); if (!c || ev.target.getAttribute('role') !== 'combobox') return;
  var vis = $$('li[data-v]:not([hidden])', c), cur = $('li.aktif', c), i = vis.indexOf(cur);
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); if (!c.classList.contains('buka')) Combo.buka(c, true); vis = $$('li[data-v]:not([hidden])', c); i = vis.indexOf($('li.aktif', c)); Combo.sorot(c, vis[Math.max(0, Math.min(vis.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)))]); }
  else if (ev.key === 'Enter' && c.classList.contains('buka')) { ev.preventDefault(); if (cur) Combo.pilih(c, cur); else if (vis.length === 1) Combo.pilih(c, vis[0]); }
  else if (ev.key === 'Escape') { if (c.classList.contains('buka')) { ev.stopPropagation(); Combo.tutup(c, true); } }
  else if (ev.key === 'Tab') { if (cur && c.classList.contains('buka') && $('[role=combobox]', c).value) Combo.pilih(c, cur); else Combo.tutup(c, true); }
});

/* =============== SelectCari: semua <select> bawaan diganti dropdown modern yang bisa diketik untuk menyaring.
   <select> asli tetap ada (tersembunyi) sebagai sumber nilai, jadi formulir, onchange, dan UI.bacaForm tetap bekerja. */
var SelectCari = {
  norm: function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); },
  pasang: function (sel) {
    if (sel.dataset.cari || sel.multiple || sel.size > 1 || sel.closest('[data-polos]')) return;
    sel.dataset.cari = '1';
    var w = document.createElement('div'); w.className = 'sc' + (sel.classList.contains('k') ? ' k' : '');
    if (sel.style.cssText) w.style.cssText = sel.style.cssText;
    sel.parentNode.insertBefore(w, sel); w.appendChild(sel); sel.classList.add('sc-asli'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sc-tombol ' + sel.className.replace(/\bsc-asli\b/, '');
    b.setAttribute('role', 'combobox'); b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-expanded', 'false');
    var lbl = sel.id && document.querySelector('label[for="' + sel.id + '"]'); if (lbl) { b.id = sel.id + '-sc'; lbl.htmlFor = b.id; } else if (sel.getAttribute('aria-label')) b.setAttribute('aria-label', sel.getAttribute('aria-label'));
    b.innerHTML = '<span class="sc-teks"></span>'; w.appendChild(b);
    sel._sc = b; SelectCari.sinkron(sel);
    sel.addEventListener('change', function () { SelectCari.sinkron(sel); });
    b.addEventListener('click', function () { SelectCari.panel ? SelectCari.tutup() : SelectCari.buka(sel, ''); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); SelectCari.buka(sel, ''); }
      else if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); SelectCari.buka(sel, ev.key); }
    });
  },
  sinkron: function (sel) {
    var b = sel._sc; if (!b) return;
    var o = sel.options[sel.selectedIndex];
    $('.sc-teks', b).textContent = o ? o.text : '';
    b.classList.toggle('sc-belum', !o || o.value === '');
    b.disabled = sel.disabled;
  },
  buka: function (sel, awal) {
    SelectCari.tutup();
    if (sel.disabled) return;
    var b = sel._sc, p = document.createElement('div'), banyak = sel.options.length > 5 || awal;
    p.className = 'sc-panel'; p.setAttribute('role', 'presentation');
    p.innerHTML = (banyak ? '<div class="sc-cari">' + I('search', 'kecil') + '<input type="text" placeholder="Ketik untuk mencari…" aria-label="Cari pilihan" autocomplete="off"></div>' : '') + '<ul role="listbox"></ul><div class="sc-kosong" hidden>Tidak ada yang cocok</div>';
    var ul = $('ul', p), item = [];
    Array.prototype.forEach.call(sel.children, function (ch) {
      var tambah = function (o, grup) {
        if (o.hidden) return;
        var li = document.createElement('li'); li.setAttribute('role', 'option'); li.dataset.i = o.index; li.textContent = o.text;
        if (o.disabled) li.className = 'mati'; if (o.index === sel.selectedIndex) { li.classList.add('dipilih'); li.setAttribute('aria-selected', 'true'); }
        li._k = SelectCari.norm(o.text + ' ' + o.value + ' ' + (grup || '')); ul.appendChild(li); item.push(li);
      };
      if (ch.tagName === 'OPTGROUP') { var g = document.createElement('li'); g.className = 'sc-grup'; g.textContent = ch.label; g._grup = 1; ul.appendChild(g); Array.prototype.forEach.call(ch.children, function (o) { tambah(o, ch.label); }); }
      else tambah(ch);
    });
    document.body.appendChild(p); SelectCari.panel = p; SelectCari.sel = sel; b.setAttribute('aria-expanded', 'true'); b.classList.add('buka');
    SelectCari.posisi();
    var cari = $('input', p), aktif = null;
    var sorot = function (li) { if (aktif) aktif.classList.remove('aktif'); aktif = li; if (li) { li.classList.add('aktif'); li.scrollIntoView({ block: 'nearest' }); } };
    var tampak = function () { return item.filter(function (li) { return !li.hidden && !li.classList.contains('mati'); }); };
    var saring = function () {
      var kata = SelectCari.norm(cari ? cari.value : '').split(' ').filter(String), n = 0;
      item.forEach(function (li) { var ok = kata.every(function (k) { return li._k.indexOf(k) >= 0; }); li.hidden = !ok; if (ok) n++; });
      $$('.sc-grup', ul).forEach(function (g) { var x = g.nextElementSibling, ada = false; while (x && !x._grup) { if (!x.hidden) ada = true; x = x.nextElementSibling; } g.hidden = !ada; });
      $('.sc-kosong', p).hidden = n > 0; sorot(kata.length ? tampak()[0] : ($('.dipilih', ul) || tampak()[0]));
    };
    var pilih = function (li) {
      if (!li || li.classList.contains('mati')) return;
      var lama = sel.selectedIndex; sel.selectedIndex = Number(li.dataset.i); SelectCari.tutup(); b.focus();
      if (lama !== sel.selectedIndex) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); } else SelectCari.sinkron(sel);
    };
    if (cari) { cari.value = awal || ''; cari.addEventListener('input', saring); setTimeout(function () { cari.focus(); var n = cari.value.length; cari.setSelectionRange(n, n); }, 0); }
    else setTimeout(function () { ul.tabIndex = -1; ul.focus(); }, 0);
    saring();
    ul.addEventListener('mousedown', function (ev) { ev.preventDefault(); });
    ul.addEventListener('click', function (ev) { var li = ev.target.closest('li[role=option]'); if (li) pilih(li); });
    ul.addEventListener('mousemove', function (ev) { var li = ev.target.closest('li[role=option]'); if (li && li !== aktif && !li.classList.contains('mati')) sorot(li); });
    p.addEventListener('keydown', function (ev) {
      var v = tampak(), i = v.indexOf(aktif);
      if (ev.key === 'ArrowDown') { ev.preventDefault(); sorot(v[Math.min(v.length - 1, i + 1)]); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); sorot(v[Math.max(0, i - 1)]); }
      else if (ev.key === 'Home' && !cari) { ev.preventDefault(); sorot(v[0]); }
      else if (ev.key === 'End' && !cari) { ev.preventDefault(); sorot(v[v.length - 1]); }
      else if (ev.key === 'Enter') { ev.preventDefault(); pilih(aktif); }
      else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); SelectCari.tutup(); b.focus(); }
      else if (ev.key === 'Tab') SelectCari.tutup();
      else if (!cari && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey) { var h = SelectCari.norm(ev.key), j = v.filter(function (li) { return li._k.indexOf(h) === 0; }); if (j.length) sorot(j[(j.indexOf(aktif) + 1) % j.length]); }
    });
  },
  posisi: function () {
    var p = SelectCari.panel; if (!p) return;
    var r = SelectCari.sel._sc.getBoundingClientRect(), w = Math.max(r.width, 240), bawah = window.innerHeight - r.bottom - 12, atas = r.top - 12;
    p.style.width = Math.min(w, window.innerWidth - 16) + 'px'; p.style.left = Math.max(8, Math.min(window.innerWidth - Math.min(w, window.innerWidth - 16) - 8, r.left)) + 'px';
    var naik = bawah < 260 && atas > bawah, maks = Math.max(160, Math.min(360, naik ? atas : bawah));
    p.style.maxHeight = maks + 'px';
    if (naik) { p.style.top = ''; p.style.bottom = (window.innerHeight - r.top + 6) + 'px'; p.classList.add('naik'); } else { p.style.bottom = ''; p.style.top = (r.bottom + 6) + 'px'; p.classList.remove('naik'); }
  },
  tutup: function () {
    var p = SelectCari.panel; if (!p) return;
    p.remove(); SelectCari.panel = null;
    var b = SelectCari.sel && SelectCari.sel._sc; if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('buka'); }
    SelectCari.sel = null;
  },
  pindai: function (akar) { $$('select', akar || document).forEach(SelectCari.pasang); $$('select[data-cari]', akar || document).forEach(SelectCari.sinkron); }
};
document.addEventListener('mousedown', function (ev) { if (SelectCari.panel && !SelectCari.panel.contains(ev.target) && !(SelectCari.sel && SelectCari.sel._sc.contains(ev.target))) SelectCari.tutup(); }, true);
window.addEventListener('resize', function () { SelectCari.tutup(); });
document.addEventListener('scroll', function (ev) { if (SelectCari.panel && !SelectCari.panel.contains(ev.target)) SelectCari.posisi(); }, true);
(function () {
  var jadwal = null, mulai = function () {
    SelectCari.pindai(document);
    new MutationObserver(function () { if (jadwal) return; jadwal = setTimeout(function () { jadwal = null; SelectCari.pindai(document); if (SelectCari.sel && !document.body.contains(SelectCari.sel)) SelectCari.tutup(); }, 0); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
})();

/* =============== Ingatkan (seragam di semua halaman): pilih nomor pengelola data → WhatsApp terbuka dengan pesan dari template.
   o: { jenis: 'KAK' | 'DATA', opd, id, judul, ringkas, vars: {…}, tplAwal: RegExp judul template bawaan } */
var Ingatkan = {
  tombol: function (attr, label, kecil) { return '<button type="button" class="btn btn-wa' + (kecil ? ' k' : '') + '" ' + attr + '>' + I('wa') + e(label || 'Ingatkan OPD') + '</button>'; },
  isiPesan: function (t, v) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined && v[k] !== '' ? v[k] : m; }); },
  /* variabel bersama yang dapat diatur Admin (Pengaturan → Desk & Romantik → Isian variabel pesan) */
  VAR: [['tanggal', 'tanggal hari ini'], ['batas', 'batas waktu'], ['sisa', 'sisa hari'], ['link', 'tautan'], ['instansi', 'nama instansi']],
  FORMAT_TGL: { hari: 'Kamis, 10 Desember 2026', panjang: '10 Desember 2026', pendek: '10 Des 2026', angka: '10/12/2026' },
  tgl: function (iso, f) {
    var d = keTgl(iso); if (!d) return '-';
    if (f === 'hari') return HARI[d.getDay()] + ', ' + tglPanjang(iso);
    if (f === 'pendek') return tglPendek(iso);
    if (f === 'angka') return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
    return tglPanjang(iso);
  },
  varBersama: function (k) {
    k = k || {}; var tv = k.vars || {}, f = tv.formatTanggal || 'panjang', batas = tv.batas || k.batas || '', sisa = tv.sisa !== undefined ? tv.sisa : k.sisa;
    var v = { tanggal: Ingatkan.tgl(isoHari(), f), batas: batas ? Ingatkan.tgl(batas, f) : '-', sisa: String(sisa) === '0' && tv.sisaLewat ? tv.sisaLewat : (sisa === '' || sisa === undefined || sisa === null ? '-' : String(sisa)),
      link: tv.link || k.link || (location.origin + location.pathname), instansi: tv.instansi || k.instansi || '' };
    (tv.tambahan || []).forEach(function (x) { if (x.kode) v[x.kode] = x.nilai; });
    return v;
  },
  buka: function (o) {
    var ov = UI.memuat('Memuat kontak pengelola data…');
    T('kak.kontak', { opd: o.opd, jenis: o.jenis || 'KAK' }).then(function (k) { ov.selesai(); Ingatkan.modal(o, k); }, function (er) { ov.selesai(); UI.galat(er); });
  },
  modal: function (o, k) {
    var v = Object.assign({ opd: k.opd_nama }, Ingatkan.varBersama(k), o.vars || {}), tambahan = ((k.vars || {}).tambahan || []).filter(function (x) { return x.kode; });
    var tplAwal = Math.max(0, k.tpl.map(function (t) { return o.tplAwal ? o.tplAwal.test(t.judul) : false; }).indexOf(true));
    var orang = function (c, i) { return '<label class="ingat-org"><input type="checkbox" data-org="' + i + '" checked><span class="ingat-av">' + e((c.nama || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase()) + '</span><span class="ingat-nm"><b>' + e(c.nama) + '</b><small>' + e((c.jabatan ? c.jabatan + ' · ' : '') + c.hp) + '</small></span>' + I('wa', 'kecil') + '</label>'; };
    var kontak = k.kontak.length ? '<div class="ingat-daftar">' + (k.kontak.length > 1 ? '<label class="cek kecil" style="margin:0 0 4px"><input type="checkbox" data-semua checked><span><b>Pilih semua</b> (' + k.kontak.length + ' nomor)</span></label>' : '') + k.kontak.map(orang).join('') + '</div>'
      : '<div class="kak-jdw-kosong">' + I('phone') + '<span>' + (o.kosongTeks || 'Belum ada nomor WhatsApp pengelola data ' + e(k.opd_nama) + '. ' + (Sesi.me.peran === 'SUPER_ADMIN' ? 'Lengkapi di <a href="#/pengaturan?tab=hp">Pengaturan → Nomor HP</a>.' : 'Minta Super Admin melengkapi nomor pengelola data.')) + '</span></div>';
    var isi = '<div class="form"><div class="ingat-kegiatan">' + I(o.ikon || (o.jenis === 'DATA' ? 'database' : 'clipboard')) + '<div><b>' + e(o.judul) + '</b><small>' + e(k.opd_nama + (o.ringkas ? ' · ' + o.ringkas : '')) + '</small></div></div>' +
      '<div class="field"><label>' + e(o.labelKirim || 'Kirim ke pengelola data') + '</label>' + kontak + '</div>' +
      '<div class="field"><label>Template pesan</label><div class="chips">' + k.tpl.map(function (t, i) { return '<button type="button" class="chip" data-tpl="' + i + '">' + e(t.judul) + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label for="ingat-teks">Isi pesan (boleh diubah)</label><div class="ingat-tulis"><textarea class="textarea" id="ingat-teks" rows="' + (o.baris || 9) + '"></textarea><div class="tpl-pratinjau"><small>Pratinjau WhatsApp</small><div data-pra></div></div></div>' +
      '<div class="bantu"><code>{nama}</code> diganti nama tiap penerima saat WhatsApp dibuka. Template diatur di Pengaturan → Desk &amp; Romantik.</div></div>' +
      '<details class="ingat-var"><summary>' + I('pencil', 'kecil') + '<b>Sesuaikan isian</b><span class="redup kecil">' + Ingatkan.VAR.concat(tambahan.map(function (x) { return [x.kode]; })).map(function (x) { return '{' + x[0] + '}'; }).join(' ') + '</span></summary>' +
      '<div class="ingat-var-grid">' + Ingatkan.VAR.map(function (x) { return [x[0], x[1]]; }).concat(tambahan.map(function (x) { return [x.kode, x.ket || 'variabel buatan sendiri']; })).map(function (x) {
        return '<label class="ingat-var-it"><span><code>{' + e(x[0]) + '}</code><small>' + e(x[1]) + '</small></span><input class="input k" data-var="' + e(x[0]) + '" value="' + e(v[x[0]] !== undefined ? v[x[0]] : '') + '"></label>';
      }).join('') + '</div><div class="bantu">Berlaku untuk pesan ini saja. Nilai bawaan diatur di <a href="#/pengaturan?tab=desk">Pengaturan → Desk &amp; Romantik → Isian variabel pesan</a>.</div></details></div>';
    var m = UI.modal({ judul: o.judulModal || 'Ingatkan OPD lewat WhatsApp', ikon: 'wa', warna: 'mint', lebar: true, isi: isi, tanpaFokus: true,
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn btn-wa" data-kirim' + (k.kontak.length ? '' : ' disabled') + '>' + I('wa') + 'Buka WhatsApp</button>' });
    var ta = $('#ingat-teks', m.el), pra = $('[data-pra]', m.el);
    var gambarPra = function () { pra.innerHTML = e(ta.value.replace(/\{nama\}/g, k.kontak[0] ? k.kontak[0].nama : 'Bapak/Ibu')).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); };
    var cur = tplAwal, diubah = false;
    var pilihTpl = function (i) { cur = i; diubah = false; ta.value = Ingatkan.isiPesan(k.tpl[i].isi, v); gambarPra(); $$('[data-tpl]', m.el).forEach(function (b) { b.classList.toggle('aktif', +b.dataset.tpl === i); }); };
    pilihTpl(tplAwal); ta.addEventListener('input', function () { diubah = true; gambarPra(); });
    $$('[data-var]', m.el).forEach(function (x) { x.addEventListener('input', function () {
      var kd = x.dataset.var, lama = String(v[kd] === undefined ? '' : v[kd]); v[kd] = x.value;
      if (!diubah) { var simpanD = diubah; pilihTpl(cur); diubah = simpanD; return; }
      if (lama.length >= 1 && ta.value.indexOf(lama) >= 0) { ta.value = ta.value.split(lama).join(x.value); gambarPra(); }
    }); });
    $$('[data-tpl]', m.el).forEach(function (b) { b.onclick = function () { pilihTpl(+b.dataset.tpl); }; });
    var semua = $('[data-semua]', m.el);
    if (semua) semua.onchange = function () { $$('[data-org]', m.el).forEach(function (c) { c.checked = semua.checked; }); };
    $$('[data-org]', m.el).forEach(function (c) { c.onchange = function () { if (semua) semua.checked = $$('[data-org]', m.el).every(function (x) { return x.checked; }); }; });
    $('[data-kirim]', m.el).onclick = function () {
      var pilih = $$('[data-org]', m.el).filter(function (c) { return c.checked; }).map(function (c) { return k.kontak[+c.dataset.org]; });
      if (!pilih.length) return UI.toast('peringatan', 'Pilih penerima', 'Centang minimal satu nomor pengelola data.');
      if (!ta.value.trim()) return UI.toast('peringatan', 'Pesan kosong', 'Tulis isi pesan pengingat.');
      var antre = pilih.map(function (c) { return { c: c, url: 'https://wa.me/' + c.intl + '?text=' + encodeURIComponent(ta.value.replace(/\{nama\}/g, c.nama)) }; });
      window.open(antre[0].url, '_blank', 'noopener'); antre[0].buka = true;
      (o.catat ? o.catat(antre.length) : T('kak.ingatCatat', { opd: o.opd, id: o.id || '', judul: o.judul, jumlah: antre.length, jenis: o.jenis || 'KAK' })).catch(function () { });
      if (antre.length === 1) { m.tutup(); UI.toast('sukses', 'WhatsApp dibuka', 'Pesan untuk ' + antre[0].c.nama + ' siap dikirim. Tekan kirim di WhatsApp.'); return; }
      var gambar = function () {
        $('.modal-b', m.el).innerHTML = '<p style="margin:0 0 12px">WhatsApp untuk <b>' + e(antre[0].c.nama) + '</b> sudah dibuka. Browser hanya mengizinkan satu jendela per klik, jadi buka nomor berikutnya satu per satu:</p><div class="ingat-daftar">' +
          antre.map(function (a, i) { return '<a class="ingat-org' + (a.buka ? ' sudah' : '') + '" href="' + e(a.url) + '" target="_blank" rel="noopener" data-antre="' + i + '"><span class="ingat-av">' + (i + 1) + '</span><span class="ingat-nm"><b>' + e(a.c.nama) + '</b><small>' + e(a.c.hp) + '</small></span><span class="pill k ' + (a.buka ? 'p-hijau' : 'p-lime') + '">' + (a.buka ? I('check', 'kecil') + 'Dibuka' : I('wa', 'kecil') + 'Buka WhatsApp') + '</span></a>'; }).join('') + '</div>';
        $$('[data-antre]', m.el).forEach(function (a) { a.onclick = function () { antre[+a.dataset.antre].buka = true; setTimeout(gambar, 50); }; });
      };
      gambar();
      $('.modal-k', m.el).innerHTML = '<span class="redup kecil" style="margin-right:auto">' + antre.length + ' penerima</span><button class="btn utama" data-selesai>' + I('check') + 'Selesai</button>';
      $('[data-selesai]', m.el).onclick = m.tutup;
    };
  }
};

/* =============== polling adaptif (hanya saat tab terlihat): 60 dtk aktif, 180 dtk diam */
var Polling = {
  aktifTerakhir: Date.now(), t: null,
  mulai: function () {
    var self = this;
    ['mousemove', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) { document.addEventListener(ev, function () { self.aktifTerakhir = Date.now(); }, { passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) self.cek(); });
    this.jadwal();
  },
  jadwal: function () { var self = this; clearTimeout(this.t); this.t = setTimeout(function () { self.cek(); }, Date.now() - this.aktifTerakhir > 120000 ? 180000 : 60000); },
  cek: function () {
    var self = this;
    if (!Sesi.token || document.hidden) return this.jadwal();
    API.panggil('notif.ringkas', {}, { diam: true }).then(function (b) {
      var lama = Sesi.boot && Sesi.boot.badge;
      Shell.badge(b);
      if (lama && b.notif > lama.notif) UI.toast('info', 'Notifikasi baru', 'Ada ' + (b.notif - lama.notif) + ' pemberitahuan baru untuk Anda.');
      if (lama && (b.hadir || 0) > (lama.hadir || 0)) UI.toast('info', 'Kehadiran menunggu persetujuan', (b.hadir - (lama.hadir || 0)) + ' perwakilan baru mengisi daftar hadir. Buka menu Daftar Hadir.');
    }).catch(function () { }).then(function () { self.jadwal(); });
  }
};

/* =============== grafik SVG buatan sendiri */
var Grafik = {
  donat: function (seg, o) {
    o = o || {};
    var r = 70, c = 2 * Math.PI * r, total = seg.reduce(function (a, s) { return a + s.nilai; }, 0), jalan = 0;
    var busur = total ? seg.filter(function (s) { return s.nilai > 0; }).map(function (s) {
      var pjg = s.nilai / total * c, gap = seg.length > 1 ? Math.min(4, pjg / 3) : 0;
      var x = '<circle cx="90" cy="90" r="' + r + '" fill="none" stroke="' + s.warna + '" stroke-width="22" stroke-dasharray="' + Math.max(0, pjg - gap).toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-jalan).toFixed(1) + '" transform="rotate(-90 90 90)" stroke-linecap="butt"><title>' + e(s.label) + ': ' + s.nilai + '</title></circle>';
      jalan += pjg; return x;
    }).join('') : '';
    return '<svg class="grafik" viewBox="0 0 180 180" style="max-width:' + (o.ukuran || 200) + 'px" role="img" aria-label="' + e(o.label || 'Diagram donat') + '"><circle cx="90" cy="90" r="' + r + '" fill="none" stroke="#F1F1EE" stroke-width="22"/>' + busur +
      '<text x="90" y="88" text-anchor="middle" style="font:800 28px var(--f-judul);fill:#1A1A2E">' + e(o.tengah || '') + '</text><text x="90" y="110" text-anchor="middle" style="font:500 12px var(--f-isi);fill:#48464C">' + e(o.sub || '') + '</text></svg>';
  },
  /* diagram pai: tiap irisan punya balon info saat kursor diarahkan */
  pai: function (seg, o) {
    o = o || {};
    var total = seg.reduce(function (a, x) { return a + x.nilai; }, 0), R = 80, cx = 90, cy = 90, sudut = -Math.PI / 2;
    var isi = seg.filter(function (x) { return x.nilai > 0; });
    var irisan = !total ? '<circle cx="90" cy="90" r="80" fill="#F1F1EE"/>' : isi.length === 1
      ? '<circle cx="90" cy="90" r="80" class="iris' + (o.klik ? ' klik' : '') + '" fill="' + isi[0].warna + '"' + (o.klik ? ' data-pai="' + e(isi[0].kunci || isi[0].label) + '" tabindex="0" role="button"' : '') + ' data-tip="' + e(isi[0].label + ': ' + isi[0].nilai + ' (100%)') + '"/>'
      : isi.map(function (x) {
        var a0 = sudut, a1 = sudut + x.nilai / total * 2 * Math.PI; sudut = a1;
        var p0 = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], p1 = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)], besar = a1 - a0 > Math.PI ? 1 : 0;
        return '<path class="iris' + (o.klik ? ' klik' : '') + '" d="M90 90 L' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A80 80 0 ' + besar + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Z" fill="' + x.warna + '"' + (o.klik ? ' data-pai="' + e(x.kunci || x.label) + '" tabindex="0" role="button"' : '') + ' data-tip="' + e(x.label + ': ' + angka(x.nilai) + ' (' + persen(x.nilai, total) + '%)' + (o.klik ? ' · klik untuk daftar OPD' : '')) + '"/>';
      }).join('');
    var leg = '<div class="pai-leg' + (o.klik ? ' klik' : '') + '">' + seg.map(function (x) { var t = o.klik && x.nilai ? 'button type="button" class="klik" data-pai="' + e(x.kunci || x.label) + '"' : 'div'; return '<' + t + '><i style="background:' + x.warna + '"></i><span>' + e(x.label) + '</span><b>' + angka(x.nilai) + '</b><em>' + persen(x.nilai, total) + '%</em>' + (o.klik ? (x.nilai ? I('chevR', 'kecil') : '<s></s>') : '') + '</' + t.split(' ')[0] + '>'; }).join('') + '</div>';
    return '<div class="pai-wrap"><svg class="grafik pai" viewBox="0 0 180 180" style="max-width:' + (o.ukuran || 180) + 'px" role="img" aria-label="' + e(o.label || 'Diagram pai') + '">' + irisan + '</svg>' + leg + '</div>';
  },
  batang: function (items, o) {
    o = o || {};
    var n = items.length || 1, W = Math.max(320, n * 58), H = 210, pad = 26, lebar = Math.min(40, (W - pad) / n * 0.55), maks = o.maks || Math.max(1, Math.max.apply(null, items.map(function (x) { return x.nilai; })));
    var bar = items.map(function (it, i) {
      var cx = pad / 2 + (i + 0.5) * ((W - pad) / n), h = Math.max(4, it.nilai / maks * (H - 64)), y = H - 30 - h;
      return '<g><rect x="' + (cx - lebar / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + lebar.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(10, lebar / 2) + '" fill="' + (it.sorot ? '#D6F76B' : '#1E1B2E') + '"><title>' + e(it.judul || it.label) + ': ' + it.nilai + (o.satuan || '') + '</title></rect>' +
        (it.sorot || o.semuaLabel ? '<text x="' + cx.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" text-anchor="middle" style="font:700 12px var(--f-isi);fill:#1A1A2E">' + it.nilai + (o.satuan || '') + '</text>' : '') +
        '<text x="' + cx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" style="font:' + (it.sorot ? '700' : '500') + ' 11.5px var(--f-isi);fill:' + (it.sorot ? '#1A1A2E' : '#48464C') + '">' + e(String(it.label).slice(0, 11)) + '</text></g>';
    }).join('');
    return '<div style="overflow-x:auto"><svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" style="min-width:' + Math.min(W, 640) + 'px" role="img" aria-label="' + e(o.label || 'Diagram batang') + '">' + bar + '</svg></div>';
  },
  garis: function (seri, label, o) {
    o = o || {};
    var W = 560, H = o.tinggi || 230, kiri = 34, kanan = 14, atas = 14, bawah = 28, n = label.length;
    var semua = []; seri.forEach(function (s) { semua = semua.concat(s.nilai); });
    var maks = Math.max(1, Math.max.apply(null, semua)), langkah = Math.pow(10, Math.floor(Math.log10(maks))) || 1; maks = Math.ceil(maks / langkah) * langkah;
    var x = function (i) { return kiri + (n <= 1 ? 0 : i * (W - kiri - kanan) / (n - 1)); }, y = function (v) { return atas + (1 - v / maks) * (H - atas - bawah); };
    var grid = [0, .5, 1].map(function (f) { var yy = y(maks * f); return '<line x1="' + kiri + '" x2="' + (W - kanan) + '" y1="' + yy + '" y2="' + yy + '" stroke="#E5E7EB" stroke-dasharray="4 4"/><text x="' + (kiri - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + Math.round(maks * f) + '</text>'; }).join('');
    var lab = label.map(function (l, i) { var tampil = n <= 8 || i % Math.ceil(n / 7) === 0 || i === n - 1; return tampil ? '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle"' + (i === n - 1 ? ' style="font-weight:700;fill:#1A1A2E"' : '') + '>' + e(l) + '</text>' : ''; }).join('');
    var gar = seri.map(function (s) {
      var pts = s.nilai.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); });
      var area = o.area ? '<path d="M' + x(0) + ',' + y(0) + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + 'Z" fill="' + s.warna + '" opacity=".12"/>' : '';
      var akhir = s.nilai.length ? '<circle cx="' + x(n - 1) + '" cy="' + y(s.nilai[n - 1]) + '" r="' + (o.area ? 6 : 4) + '" fill="' + (o.area ? '#D6F76B' : s.warna) + '" stroke="' + s.warna + '" stroke-width="2"><title>' + e(s.nama) + ': ' + s.nilai[n - 1] + '</title></circle>' : '';
      return area + '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s.warna + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + akhir;
    }).join('');
    return '<svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e(o.label || 'Diagram garis') + '">' + grid + gar + lab + '</svg>';
  },
  legenda: function (items) { return '<div class="legenda">' + items.map(function (x) { return '<span><i style="background:' + x[1] + '"></i>' + e(x[0]) + '</span>'; }).join('') + '</div>'; }
};
var WARNA = { TETAP: '#1E1B2E', BARU: '#526600', DIUBAH: '#A16207', DIHAPUS: '#991B1B', HIJAU: '#16A34A', KUNING: '#A16207', MERAH: '#991B1B', BELUM: '#C9C5CD' };

/* =============== label & pil status */
var Label = {
  status: function (s, v) {
    var m = { BELUM: ['p-garis', 'Belum'], TETAP: ['', 'Tetap'], BARU: ['p-lavender', 'Baru'], DIUBAH: ['p-kuning', I('pencil') + 'Diubah'], DIHAPUS: ['p-merah', 'Dihapus'] }[s || 'BELUM'] || ['', s];
    return '<span class="pill ' + m[0] + '">' + m[1] + '</span>' + (v === 'MENUNGGU' ? ' <span class="pill k p-sky" title="Menunggu verifikasi PIC">' + I('clock') + 'Verifikasi</span>' : v === 'DISETUJUI' ? ' <span class="pill k p-hijau" title="Disetujui PIC">' + I('check') + '</span>' : '');
  },
  lampu: function (l) { var m = { HIJAU: ['p-hijau', 'Dokumen lengkap'], KUNING: ['p-kuning', 'Sebagian'], MERAH: ['p-merah', 'Baru dimulai'] }[l] || ['', '-']; return '<span class="pill ' + m[0] + '">' + m[1] + '</span>'; },
  usulan: function (s) { var m = { MENUNGGU: ['p-kuning', 'Menunggu'], DISETUJUI: ['p-hijau', 'Disetujui'], DITOLAK: ['p-merah', 'Ditolak'], DIBATALKAN: ['', 'Dibatalkan'] }[s] || ['', s]; return '<span class="pill ' + m[0] + '">' + m[1] + '</span>'; },
  ba: function (s) { var m = { FINAL: ['p-hijau', 'Final'], DRAF: ['p-kuning', 'Draf'], BELUM: ['p-garis', 'Belum'] }[s || 'BELUM']; return '<span class="pill ' + m[0] + '">' + m[1] + '</span>'; },
  prioritas: function (p) { return p ? '<span class="pill ' + (/^prioritas/i.test(p) ? 'p-lavender' : '') + '">' + e(/^prioritas/i.test(p) ? p : 'Non Prioritas') + '</span>' : '<span class="redup">-</span>'; },
  klasifikasi: function (k) { if (!k) return '<span class="redup">-</span>'; var c = /terbuka/i.test(k) ? 'p-mint' : /tertutup/i.test(k) ? 'p-merah' : 'p-kuning'; return '<span class="pill ' + c + '">' + e(k.replace(/^Data /, '')) + '</span>'; }
};
var PASTEL = ['peach', 'lavender', 'mint', 'sky'];

/* =============== ekspor Excel (xlsx tanpa pustaka luar) & cetak/PDF lewat pratinjau */
var Ekspor = {
  excel: function (nama, sheets) {
    var ov = UI.memuat('Menyiapkan Excel…');
    return muatSkrip('js/xlsx.js').then(function () {
      var blob = XlsxMini.buat(sheets);
      Ekspor.unduh(blob, nama.replace(/[^\w .-]+/g, '-') + '.xlsx');
      ov.selesai(); UI.toast('sukses', 'Excel diunduh', nama + '.xlsx');
    }).catch(function (er) { ov.selesai(); UI.galat({ message: er.message }); });
  },
  unduh: function (blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); },
  dariServer: function (jenis, opd, judul) {
    var ov = UI.memuat('Mengambil data…');
    return T('lap.ekspor', { jenis: jenis, opd: opd }, { diam: true }).then(function (d) { ov.selesai(); return Ekspor.excel(judul || d.judul, [{ nama: d.judul, kolom: d.kolom, baris: d.baris }]); }, function (er) { ov.selesai(); UI.galat(er); });
  },
  logika: function () { return DEMO ? Promise.resolve() : muatSkrip('js/logika.js'); },
  pratinjau: function (html, judul) {
    var m = UI.modal({ judul: judul || 'Pratinjau dokumen', ikon: 'printer', lebar: true, tanpaFokus: true,
      isi: '<iframe class="pratinjau-bingkai" title="Pratinjau"></iframe><p class="redup kecil" style="margin:8px 0 0">Pilih <b>Simpan sebagai PDF</b> pada jendela cetak untuk mengunduh berkas PDF.</p>',
      kaki: '<button class="btn" data-tutup>Tutup</button><button class="btn utama" data-cetak>' + I('printer') + 'Cetak / Simpan PDF</button>' });
    var f = $('iframe', m.el); f.srcdoc = html;
    $('[data-cetak]', m.el).onclick = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (x) { var w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); w.print(); } } };
    $$('[data-tutup]', m.el).forEach(function (b) { b.onclick = m.tutup; });
    return m;
  },
  tabelHtml: function (judul, kolom, baris, sub) {
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + e(judul) + '</title><style>@page{size:A4 landscape;margin:14mm}body{font:10pt Arial,sans-serif;color:#111}h1{font-size:14pt;margin:0 0 2px}p{margin:0 0 10px;color:#444}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px 6px;font-size:9pt;text-align:left;vertical-align:top}th{background:#1E1B2E;color:#fff}tr:nth-child(even) td{background:#F7F7F5}</style></head><body><h1>' + e(judul) + '</h1><p>' + e(sub || '') + ' · Dicetak ' + e(tglPanjang(isoHari())) + ' dari SIPANDU</p><table><thead><tr>' +
      kolom.map(function (k) { return '<th>' + e(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + baris.map(function (b) { return '<tr>' + b.map(function (v) { return '<td>' + e(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></body></html>';
  }
};

/* =============== profil & ganti sandi */
var Profil = {
  buka: function () {
    var me = Sesi.me;
    var m = UI.modal({ judul: 'Profil saya', ikon: 'user', isi:
      '<div class="baris" style="margin-bottom:16px"><div class="avatar" style="width:56px;height:56px;font-size:19px">' + e(me.inisial) + '</div><div><b style="font:700 17px var(--f-judul)">' + e(me.nama) + '</b><div class="redup">' + e(me.peranLabel) + (me.nama_opd ? ' · ' + e(me.nama_opd) : '') + '</div><div class="redup kecil">Username: ' + e(me.username) + (me.hp ? ' · WA ' + e(me.hp) : '') + '</div></div></div>' +
      '<div data-kontak-profil style="margin-bottom:16px"></div>' +
      (me.id === 'darurat' ? '<p class="redup">Akun darurat tidak memiliki sandi di sini. Gunakan fungsi <code>resetAksesDarurat</code> di editor Apps Script.</p>' :
        '<form class="form" id="f-sandi"><h4 style="font-size:15px">' + (me.punyaSandi ? 'Ganti sandi' : 'Buat sandi (opsional)') + '</h4>' + (me.punyaSandi ? F.input('lama', 'Sandi lama', '', { tipe: 'password', auto: 'current-password' }) : '<p class="redup kecil" style="margin:0">Akun Anda masuk dengan OTP WhatsApp. Sandi memudahkan saat WhatsApp tidak tersedia.</p>') +
        F.input('baru', 'Sandi baru', '', { tipe: 'password', auto: 'new-password', bantu: 'Minimal 8 karakter, berisi huruf dan angka.' }) + F.input('ulang', 'Ulangi sandi baru', '', { tipe: 'password', auto: 'new-password' }) + '</form>'),
      kaki: '<button class="btn" data-tutup>Tutup</button>' + (me.id === 'darurat' ? '' : '<button class="btn utama" data-simpan>' + I('save') + 'Simpan sandi</button>') });
    KontakWA.pasang($('[data-kontak-profil]', m.el), Sesi.boot.k.kontakWA);
    var b = $('[data-simpan]', m.el); if (!b) return;
    b.onclick = function () {
      var f = $('#f-sandi', m.el), d = UI.bacaForm(f);
      if (d.baru !== d.ulang) return UI.tandaiGalat(f, { ulang: 'Sandi tidak sama.' });
      T('auth.gantiSandi', { lama: d.lama, baru: d.baru }).then(function (r) {
        Sesi.simpanToken(r.token); API.token = r.token; Sesi.me.punyaSandi = true; m.tutup();
        UI.alert({ jenis: 'sukses', judul: 'Sandi diperbarui', teks: 'Sesi lain pada akun ini telah diakhiri.', otomatis: 2200 });
      }, function (er) { if (er.fields) UI.tandaiGalat(f, er.fields); UI.galat(er); });
    };
  }
};

/* =============== PWA */
window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); Shell.pasangPrompt = ev; var b = $('#btn-pasang'); if (b) b.hidden = false; });
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && location.hostname !== 'localhost') {
  window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
}

/* =============== mulai */
function mulaiAplikasi() {
  var r = Router.parse();
  var siap = DEMO ? muatSkrip('js/logika.js').then(function () { return muatSkrip('js/demo.js'); }).then(function () { return Demo.siap(); }) : Promise.resolve();
  siap.then(function () {
    if (Halaman[r.id] && Halaman[r.id].publik) return Router.tampilkan();
    Sesi.pulihkan();
    if (!Sesi.token) { API.hangatkan('login'); return Login.tampil(); }
    if (Diam.lewat()) { Sesi.hapus(); API.hangatkan('login'); return Login.tampil('Sesi berakhir karena tidak ada aktivitas selama 30 menit. Silakan masuk kembali.'); }
    var bootLama = Sesi.bootTersimpan();
    if (bootLama) {                                                // F5: tampil seketika dari boot & cache tersimpan, segarkan di latar
      Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); Router.tampilkan(); pascaMasuk();
      Data._antre('auth.boot', {}, true).then(function (b) {        // ikut batch yang sama dengan penyegaran halaman
        if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); Shell.terpasang = false; Router.tampilkan({ diam: true }); }
      }).catch(function () { });
    } else {
      document.getElementById('app').innerHTML = '<div class="layar-login"><div class="kartu-login" style="text-align:center"><div class="logo-l">' + I('landmark') + '</div><h1>SIPANDU</h1><p class="tagline">Menyiapkan ruang kerja Anda…</p><div class="putar" style="margin:0 auto"></div></div></div>';
      API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); Router.tampilkan(); pascaMasuk(); },
        function (er) { if (er.code === 'AUTH_REQUIRED') return; Sesi.hapus(); Login.tampil(er.message); });
    }
  }).catch(function (er) { document.getElementById('app').innerHTML = '<div class="kartu" style="margin:40px">' + UI.kosong('data', 'Gagal memulai', er.message) + '</div>'; });
}
function pascaMasuk() {
  Diam.tandai();
  setTimeout(function () { try { Pengumuman.popup(); } catch (x) { } }, 700);   // pengumuman pop-up setelah masuk (sekali per sesi masuk)
  if (pascaMasuk.sudah) { Prefetch.peran(); return; }
  pascaMasuk.sudah = true;
  Prefetch.peran(); Polling.mulai(); Diam.mulai();
}
document.addEventListener('DOMContentLoaded', mulaiAplikasi);
document.addEventListener('DOMContentLoaded', function () { Mata.mulai(); });
