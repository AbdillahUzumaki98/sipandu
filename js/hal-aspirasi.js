/* hal-aspirasi.js — Penjaringan aspirasi pengelola data (khusus Super Admin).
   - #/aspirasi                 : daftar formulir · Pantau langsung · Kesimpulan · Jawaban · Susun formulir · QR & bagikan
   - mode presentasi            : layar penuh untuk proyektor (pantau langsung → kesimpulan)
   - #/aspirasi-isi/TOKEN       : formulir publik dari QR, tanpa login, nyaman di HP (langkah per bagian, draf tersimpan otomatis) */

var Asp = {
  TAB: [['pantau', 'Pantau langsung', 'activity'], ['kesimpulan', 'Kesimpulan', 'target'], ['jawaban', 'Jawaban', 'list'], ['susun', 'Susun formulir', 'sliders'], ['bagikan', 'QR & bagikan', 'qr']],
  WARNA_N: { 3: '#16A34A', 2: '#2A78D6', 1: '#D99A1B', 0: '#DC2626' },
  PIHAK: { Instansi: ['building', 'peach'], Walidata: ['database', 'lavender'], Bappeda: ['landmark', 'sky'], BPS: ['chart', 'mint'] },
  tautan: function (f) { return location.href.split('#')[0].replace(/index\.html$/, '') + '#/aspirasi-isi/' + f.token; },
  qr: function (teks) { return muatSkrip('js/qr.js').then(function () { return window.QRBuat(teks); }); },
  warna: function (v) { return v === null || v === undefined ? '#B9B4C7' : v >= 80 ? '#16A34A' : v >= 60 ? '#2A78D6' : v >= 40 ? '#D99A1B' : '#DC2626'; },
  kat: function (v) { return v === null || v === undefined ? 'Belum ada' : v >= 80 ? 'Baik' : v >= 60 ? 'Cukup' : v >= 40 ? 'Perlu penguatan' : 'Kritis'; },
  pillKat: function (v) { var c = v === null || v === undefined ? '' : v >= 80 ? 'p-hijau' : v >= 60 ? 'p-sky' : v >= 40 ? 'p-kuning' : 'p-merah'; return '<span class="pill k ' + c + '">' + e(Asp.kat(v)) + '</span>'; },
  status: function (s) { return s === 'BUKA' ? '<span class="pill k p-hijau">Terbuka</span>' : '<span class="pill k">Ditutup</span>'; },
  bar: function (p, warna, kunci) { return '<span class="asp-bar"><i' + (kunci ? ' data-w="' + kunci + '"' : '') + ' style="width:' + Math.max(0, Math.min(100, p || 0)) + '%;background:' + (warna || 'var(--navy)') + '"></i></span>'; },
  /* indikator setengah lingkaran untuk indeks 0–100 */
  gauge: function (v, o) {
    o = o || {}; var p = v === null || v === undefined ? 0 : Math.max(0, Math.min(100, v)), r = 80, c = Math.PI * r;
    return '<svg class="asp-gauge" viewBox="0 0 200 118" role="img" aria-label="Indeks ' + (v === null ? 'belum ada' : v) + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="' + (o.panggung ? 'rgba(255,255,255,.12)' : '#EEECE6') + '" stroke-width="16" stroke-linecap="round"/>' +
      '<path data-gauge d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="' + Asp.warna(v) + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p / 100)).toFixed(1) + '" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1),stroke .6s"/>' +
      '<text x="100" y="92" text-anchor="middle" class="asp-gauge-n" data-v="indeks">' + (v === null || v === undefined ? '–' : v) + '</text><text x="100" y="114" text-anchor="middle" class="asp-gauge-s">dari 100</text></svg>';
  },
  lalu: function (s) { if (!s) return 'belum ada'; var d = keTgl(s); if (!d) return ''; var dt = Math.max(0, (Date.now() - d.getTime()) / 1000); return dt < 15 ? 'baru saja' : dt < 60 ? Math.floor(dt) + ' detik lalu' : waktuLalu(s); },

  /* ================= PAPAN PANTAU LANGSUNG ================= */
  sig: function (d) { return (d.mode || '') + (d.kel || []).length + '|' + d.bagian.map(function (b) { return b.id; }).join(',') + '|' + d.soal.map(function (q) { return q.id + ':' + (q.opsi ? q.opsi.length : 'e'); }).join(','); },
  papanHtml: function (d, o) {
    o = o || {}; var pg = d.soal.filter(function (q) { return q.jenis !== 'ESAI'; }), umum = d.mode === 'UMUM', kel = d.kel || []; Asp.umum = umum;
    var kpi = umum ? '<div class="asp-kpi">' +
      '<div class="kartu asp-kpi-k utama"><span class="lbl">Responden</span><b data-v="total" class="asp-angka">' + d.total + '</b><small>Terakhir masuk <span data-v="terakhir">' + e(Asp.lalu(d.terakhir)) + '</span></small></div>' +
      '<div class="kartu asp-kpi-k"><span class="lbl">Perusahaan / instansi</span><b data-v="unit" class="asp-angka">' + d.unit + '</b><small>nama instansi berbeda yang sudah mengisi</small></div>' +
      (kel.length ? '<div class="kartu asp-kpi-k asp-kpi-kel"><span class="lbl">Kelompok peserta</span><div class="asp-kel">' + kel.map(function (k, i) { return '<div class="asp-kel-r"><span title="' + e(k.l) + '">' + e(k.l) + '</span>' + Asp.bar(k.persen, 'var(--lime-2)', 'kw:' + i) + '<b data-v="kn:' + i + '">' + k.n + '</b></div>'; }).join('') + '</div></div>' : '') +
      '<div class="kartu asp-kpi-k asp-kpi-d"><span class="lbl">Denyut isian · 60 menit</span><div class="asp-denyut" data-denyut>' + Asp.denyutHtml(d.denyut) + '</div></div></div>'
      : '<div class="asp-kpi">' +
      '<div class="kartu asp-kpi-k utama"><span class="lbl">Responden</span><b data-v="total" class="asp-angka">' + d.total + '</b><small>Terakhir masuk <span data-v="terakhir">' + e(Asp.lalu(d.terakhir)) + '</span></small></div>' +
      '<div class="kartu asp-kpi-k"><span class="lbl">Instansi mengisi</span><b data-v="unit" class="asp-angka">' + d.unit + '</b><small>OPD <span data-v="opd">' + d.grup.OPD + '</span>/' + d.totOpd + ' · Kecamatan <span data-v="kec">' + d.grup.KEC + '</span>/' + d.totKec + (d.grup.LAIN ? ' · lain <span data-v="lain">' + d.grup.LAIN + '</span>' : '') + '</small>' +
        '<div class="asp-kpi-bar">' + Asp.bar(persen(d.grup.OPD + d.grup.KEC, d.totOpd + d.totKec), 'var(--lime-2)', 'cakupan') + '</div></div>' +
      '<div class="kartu asp-kpi-k asp-kpi-g"><div>' + Asp.gauge(d.indeks, o) + '</div><div><span class="lbl">Indeks kesiapan</span><b data-v="kategori" class="asp-kat">' + e(Asp.kat(d.indeks)) + '</b><small>rata-rata ' + pg.filter(function (q) { return q.dinilai; }).length + ' soal berskor</small></div></div>' +
      '<div class="kartu asp-kpi-k asp-kpi-d"><span class="lbl">Denyut isian · 60 menit</span><div class="asp-denyut" data-denyut>' + Asp.denyutHtml(d.denyut) + '</div></div></div>';
    var bag = umum ? '' : '<div class="kartu asp-bag-kartu"><div class="kartu-h"><h3>Indeks per bagian</h3><span class="kanan langsung"><i></i>Langsung</span></div>' + d.bagian.map(function (b) {
      return '<div class="asp-bag"><div class="asp-bag-t"><b>' + e(b.judul) + '</b><span class="redup kecil">Soal ' + e(b.no) + '</span></div>' +
        (b.jenis === 'ESAI' ? '<div class="asp-bag-v redup kecil">Esai · <b class="asp-bag-esai" data-v="qn:' + b.id + '">' + Asp.nEsai(d, b) + '</b> responden menulis aspirasi</div>' :
          '<div class="asp-bag-v">' + Asp.bar(b.indeks || 0, Asp.warna(b.indeks), 'bw:' + b.id) + '<b data-v="b:' + b.id + '" style="color:' + Asp.warna(b.indeks) + '">' + (b.indeks === null ? '–' : b.indeks) + '</b></div>') + '</div>';
    }).join('') + '</div>';
    var soal = '<div class="asp-soal-grid">' + d.soal.map(function (q) { return Asp.soalKartu(q); }).join('') + '</div>';
    var qrK = o.tautan ? '<div class="kartu asp-qr-mini"><div class="asp-qr-mini-g" data-qr-papan><div class="sk" style="width:100%;height:100%"></div></div><div><b>Pindai untuk mengisi</b><span>Arahkan kamera HP ke kode QR. ±' + d.form.menit + ' menit, tanpa login.</span>' + (d.form.status !== 'BUKA' ? '<span class="pill k p-merah" style="margin-top:6px">Formulir ditutup</span>' : '') + '</div></div>' : '';
    var samping = '<div class="kolom asp-samping">' + qrK +
      '<div class="kartu"><div class="kartu-h" style="margin-bottom:8px"><h3>Baru masuk</h3></div><div class="asp-baru" data-baru>' + Asp.baruHtml(d.terbaru) + '</div></div>' +
      '<div class="kartu asp-feed-kartu"><div class="kartu-h" style="margin-bottom:8px"><h3>Suara peserta</h3><span class="kanan redup kecil">tanpa nama</span></div><div class="asp-feed" data-feed>' + Asp.feedHtml(d.feed) + '</div></div></div>';
    return '<div class="asp-papan' + (o.panggung ? ' panggung' : '') + (umum ? ' umum' : '') + '" data-papan data-sig="' + e(Asp.sig(d)) + '">' + kpi + '<div class="asp-papan-grid"><div class="kolom">' + bag + soal + '</div>' + samping + '</div></div>';
  },
  nEsai: function (d, b) { return d.soal.filter(function (q) { return q.jenis === 'ESAI' && q.bagian === d.bagian.indexOf(b); }).reduce(function (a, q) { return Math.max(a, q.n); }, 0); },
  soalKartu: function (q) {
    if (q.jenis === 'ESAI') return '<div class="asp-soal esai"><div class="asp-soal-h"><span class="asp-no">' + q.no + '</span><b>' + e(q.pendek) + '</b><span class="kanan pill k p-lavender">Esai</span></div><p class="redup kecil" style="margin:4px 0 0">' + e(q.teks) + '</p><div class="asp-esai-n"><b data-v="qn:' + q.id + '">' + q.n + '</b> jawaban</div></div>';
    return '<div class="asp-soal"><div class="asp-soal-h"><span class="asp-no">' + q.no + '</span><b title="' + e(q.teks) + '">' + e(q.pendek) + '</b><span class="kanan asp-soal-i">' + (q.jenis === 'CENTANG' ? '<span class="pill k p-sky">boleh &gt;1</span>' : q.dinilai ? '<b data-v="qi:' + q.id + '" style="color:' + Asp.warna(q.indeks) + '">' + (q.indeks === null ? '–' : q.indeks) + '</b>' : (Asp.umum ? '' : '<span class="redup kecil">deskriptif</span>')) + '</span></div>' +
      '<div class="asp-opsi">' + q.opsi.map(function (x, i) {
        var w = x.n === null ? ['#7C6FD6', '#9B8FE6', '#B6ACF0', '#CFC8F6', '#DDD8F8', '#E8E5FA', '#EFEDFB', '#F4F3FC'][i] : Asp.WARNA_N[x.n];
        return '<div class="asp-o"><span class="asp-o-t" title="' + e(x.t) + '">' + e(x.t) + '</span>' + Asp.bar(x.persen, w, 'qw:' + q.id + ':' + i) + '<span class="asp-o-p"><b data-v="qp:' + q.id + ':' + i + '">' + x.persen + '</b>%</span></div>';
      }).join('') + '</div><div class="redup kecil asp-soal-k"><span data-v="qn:' + q.id + '">' + q.n + '</span> ' + (q.jenis === 'CENTANG' ? 'responden · persen dari responden' : 'jawaban') + '</div></div>';
  },
  denyutHtml: function (dd) { var m = Math.max(1, Math.max.apply(null, dd)); return dd.map(function (v, i) { return '<i style="height:' + Math.max(6, v / m * 100) + '%;opacity:' + (v ? 1 : .35) + '" title="' + v + ' isian"' + (i === dd.length - 1 ? ' class="kini"' : '') + '></i>'; }).join(''); },
  baruHtml: function (rows, baru) { return rows.length ? rows.map(function (r) { return '<span class="asp-chip ' + (r.grup === 'KEC' ? 'kec' : r.grup === 'LAIN' ? 'lain' : '') + ((baru || {})[r.id] ? ' baru' : '') + '">' + e(r.instansi) + '<small>' + e(Asp.lalu(r.w)) + '</small></span>'; }).join('') : '<p class="redup kecil" style="margin:0">Menunggu isian pertama…</p>'; },
  feedHtml: function (rows, baru) { return rows.length ? rows.map(function (r) { return '<blockquote class="asp-kutip' + ((baru || {})[r.t] ? ' baru' : '') + '"><p>' + e(r.t) + '</p><cite>' + e(r.pendek) + ' · ' + e(Asp.lalu(r.w)) + '</cite></blockquote>'; }).join('') : '<p class="redup kecil" style="margin:0">Aspirasi peserta akan muncul di sini.</p>'; },
  nilai: function (d) {
    var m = { total: d.total, unit: d.unit, opd: d.grup.OPD, kec: d.grup.KEC, lain: d.grup.LAIN, indeks: d.indeks === null ? '–' : d.indeks, kategori: Asp.kat(d.indeks), terakhir: Asp.lalu(d.terakhir) }, w = { cakupan: persen(d.grup.OPD + d.grup.KEC, d.totOpd + d.totKec) };
    d.bagian.forEach(function (b) { m['b:' + b.id] = b.indeks === null ? '–' : b.indeks; w['bw:' + b.id] = b.indeks || 0; if (b.jenis === 'ESAI') m['qn:' + b.id] = Asp.nEsai(d, b); });
    (d.kel || []).forEach(function (k, i) { m['kn:' + i] = k.n; w['kw:' + i] = k.persen; });
    d.soal.forEach(function (q) { m['qn:' + q.id] = q.n; if (q.jenis !== 'ESAI') { m['qi:' + q.id] = q.indeks === null ? '–' : q.indeks; q.opsi.forEach(function (x, i) { m['qp:' + q.id + ':' + i] = x.persen; w['qw:' + q.id + ':' + i] = x.persen; }); } });
    return { teks: m, lebar: w };
  },
  /* perbarui papan di tempat: angka berganti, batang bergeser halus, entri baru menyala */
  terapkan: function (root, d, lama, o) {
    if (!root) return;
    if (root.dataset.sig !== Asp.sig(d)) { var t = document.createElement('div'); t.innerHTML = Asp.papanHtml(d, o); root.replaceWith(t.firstChild); Asp.pasangQrPapan(o); return; }
    var n = Asp.nilai(d);
    $$('[data-v]', root).forEach(function (x) { var k = x.dataset.v; if (n.teks[k] === undefined) return; var v = String(n.teks[k]); if (x.textContent !== v) { x.textContent = v; if (/^(total|unit|qn:|b:)/.test(k)) { x.classList.remove('naik'); void x.offsetWidth; x.classList.add('naik'); } } });
    $$('[data-w]', root).forEach(function (x) { var k = x.dataset.w; if (n.lebar[k] !== undefined) x.style.width = Math.max(0, Math.min(100, n.lebar[k])) + '%'; });
    $$('[data-v^="b:"]', root).forEach(function (x) { var b = d.bagian.filter(function (y) { return 'b:' + y.id === x.dataset.v; })[0]; if (b) { x.style.color = Asp.warna(b.indeks); var bw = $('[data-w="bw:' + b.id + '"]', root); if (bw) bw.style.background = Asp.warna(b.indeks); } });
    $$('[data-v^="qi:"]', root).forEach(function (x) { var q = d.soal.filter(function (y) { return 'qi:' + y.id === x.dataset.v; })[0]; if (q) x.style.color = Asp.warna(q.indeks); });
    var g = $('[data-gauge]', root); if (g) { var c = Math.PI * 80; g.setAttribute('stroke-dashoffset', (c * (1 - (d.indeks || 0) / 100)).toFixed(1)); g.setAttribute('stroke', Asp.warna(d.indeks)); }
    var baruId = {}, adaId = {}; ((lama && lama.terbaru) || []).forEach(function (r) { adaId[r.id] = 1; }); d.terbaru.forEach(function (r) { if (lama && !adaId[r.id]) baruId[r.id] = 1; });
    var baruT = {}, adaT = {}; ((lama && lama.feed) || []).forEach(function (r) { adaT[r.t] = 1; }); d.feed.forEach(function (r) { if (lama && !adaT[r.t]) baruT[r.t] = 1; });
    var x1 = $('[data-baru]', root); if (x1) x1.innerHTML = Asp.baruHtml(d.terbaru, baruId);
    var x2 = $('[data-feed]', root); if (x2) x2.innerHTML = Asp.feedHtml(d.feed, baruT);
    var x3 = $('[data-denyut]', root); if (x3) x3.innerHTML = Asp.denyutHtml(d.denyut);
  },
  pasangQrPapan: function (o) {
    if (!o || !o.tautan) return;
    Asp.qr(o.tautan).then(function (svg) { $$('[data-qr-papan]').forEach(function (w) { w.innerHTML = svg; }); }, function () { });
  },
  /* pemantauan: tanya server tiap 4 detik (hanya saat layar terlihat), perbarui papan di tempat */
  pantau: function (id, o) {
    clearTimeout(Asp._t); Asp._id = id; Asp._o = o;
    var langkah = function () {
      var aktif = (Router.r && Router.r.id === 'aspirasi' && (HST.aspirasi || {}).tab === 'pantau') || $('.asp-panggung[data-mode="pantau"]');
      if (!aktif || Asp._id !== id || !Sesi.token) return;
      if (document.hidden) { Asp._t = setTimeout(langkah, 4000); return; }
      var p = { id: id }, k = Data.kunci('asp.pantau', p), lama = Data.c[k];
      API.panggil('asp.pantau', p, { diam: true }).then(function (d) {
        var h = hashData(d);
        Data.c[k] = { d: d, t: Date.now(), h: h };
        var root = $('.asp-panggung [data-papan]') || $('[data-papan]');
        if (root) Asp.terapkan(root, d, lama && lama.d, Asp._o); else return;
        if (lama && lama.d && d.total > lama.d.total && !$('.asp-panggung')) UI.toast('info', '+' + (d.total - lama.d.total) + ' jawaban baru', d.terbaru.slice(0, d.total - lama.d.total).map(function (r) { return r.instansi; }).slice(0, 3).join(' · '));
        if (lama && lama.d && d.total !== lama.d.total) { var kl = Data.kunci('asp.list', {}); if (Data.c[kl]) Data.c[kl].basi = true; var kk = Data.kunci('asp.kesimpulan', p); if (Data.c[kk]) Data.c[kk].basi = true; }
      }).catch(function () { }).then(function () { Asp._t = setTimeout(langkah, 4000); });
    };
    Asp._t = setTimeout(langkah, 4000);
  },

  /* ================= KESIMPULAN ================= */
  /* kesimpulan formulir tanpa skor (mis. Forum TSLP): sebaran jawaban, isian lainnya, tema masukan, peserta */
  kesUmum: {
    WARNA: ['#2A78D6', '#7C6FD6', '#16A34A', '#D99A1B', '#DB5B8A', '#0E9F9A', '#8A6D3B', '#5B6B7F'],
    html: function (k, o) {
      o = o || {};
      if (!k.total) return '<div class="kartu">' + UI.kosong('data', 'Belum ada jawaban', 'Kesimpulan tersusun otomatis begitu peserta mulai mengisi. Tampilkan QR di tab QR & bagikan.') + '</div>';
      var kel = (k.kel || []).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
      var hero = '<div class="kartu asp-kes-hero asp-kes-hero-u"><div class="asp-kes-angka"><div><b>' + k.total + '</b><span>responden</span></div><div><b>' + k.unit + '</b><span>perusahaan / instansi</span></div>' +
        (kel.length ? '<div class="asp-kes-kel">' + kel.map(function (x) { return '<span class="asp-chip">' + e(x.l) + ' <b>' + x.n + '</b></span>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="asp-kes-narasi"><div class="lbl">' + I('target', 'kecil') + ' Kesimpulan otomatis</div>' + k.narasi.map(function (p, i) { return '<p' + (i === 0 ? ' class="lead"' : '') + '>' + e(p) + '</p>'; }).join('') +
        '<div class="redup kecil">Disusun sistem ' + e(tglPanjang(k.dibuat)) + ' pukul ' + e(String(k.dibuat).slice(11, 16)) + ' WIB dari ' + k.total + ' jawaban</div></div></div>';
      var W = Asp.kesUmum.WARNA;
      var soal = '<div class="asp-kes-u">' + k.soal.map(function (q) {
        var urut = q.opsi.map(function (x, i) { return Object.assign({ i: i }, x); }); if (q.jenis === 'CENTANG') urut.sort(function (a, b) { return b.jml - a.jml; });
        return '<div class="kartu asp-kes-q"><div class="asp-kes-q-h"><span class="asp-no">' + q.no + '</span><div><b>' + e(q.pendek) + '</b><span class="redup kecil">' + q.n + ' responden' + (q.jenis === 'CENTANG' ? ' · boleh memilih lebih dari satu' : '') + '</span></div></div>' +
          '<div class="asp-kes-q-o">' + urut.map(function (x) { return '<div class="asp-kes-o"><div class="asp-kes-o-t"><span title="' + e(x.t) + '">' + e(x.pendek) + '</span><b>' + x.persen + '%</b></div>' + Asp.bar(x.persen, W[x.i % W.length]) + '<small class="redup">' + x.jml + ' responden</small></div>'; }).join('') + '</div>' +
          (q.lain && q.lain.length ? '<div class="asp-kes-lain"><span class="lbl">Isian "Lainnya"</span><div class="chips">' + q.lain.map(function (t) { return '<span class="asp-chip lain">' + e(t) + '</span>'; }).join('') + '</div></div>' : '') + '</div>';
      }).join('') + '</div>';
      var esai = k.esai.map(function (q) {
        var maks = q.tema.length ? q.tema[0].n : 1;
        return '<div class="kartu asp-kes-esai"><div class="kartu-h"><div class="chip-ikon lavender k">' + I('megaphone') + '</div><div><h3>' + e(q.pendek) + '</h3><div class="sub">' + q.n + ' responden menulis · soal ' + q.no + '</div></div></div>' +
          (q.n ? '<div class="asp-kes-esai-g"><div>' + (q.tema.length ? '<div class="lbl" style="margin-bottom:6px">Tema yang paling sering muncul</div>' + q.tema.slice(0, 6).map(function (t) { return '<div class="asp-tema-r"><div class="asp-tema-t"><b>' + e(t.label) + '</b><span>' + t.n + ' responden</span></div>' + Asp.bar(t.n / maks * 100, 'var(--navy)') + '</div>'; }).join('') : '<p class="redup kecil" style="margin:0">Belum ada tema yang menonjol.</p>') + '</div>' +
            '<div>' + q.kutipan.slice(0, o.panggung ? 4 : 8).map(function (t) { return '<blockquote class="asp-kutip kecil"><p>' + e(t) + '</p></blockquote>'; }).join('') + '</div></div>' : '<p class="redup" style="margin:0">Belum ada jawaban untuk soal opsional ini.</p>') + '</div>';
      }).join('');
      var maksK = k.kata.length ? k.kata[0][1] : 1;
      var awan = k.kata.length ? '<div class="kartu"><div class="kartu-h"><h3>Kata yang paling sering muncul</h3><span class="kanan redup kecil">dari seluruh jawaban uraian</span></div><div class="asp-awan">' +
        k.kata.map(function (w, i) { var sz = .85 + w[1] / maksK * 1.35; return '<span style="font-size:' + sz.toFixed(2) + 'em;opacity:' + (.55 + w[1] / maksK * .45).toFixed(2) + '" class="w' + (i % 4) + '">' + e(w[0]) + '<sup>' + w[1] + '</sup></span>'; }).join('') + '</div></div>' : '';
      var peserta = '<div class="kartu"><details class="asp-belum"><summary><b>Perusahaan / instansi yang mengisi</b> <span class="pill k">' + k.peserta.length + '</span></summary><div class="chips" style="margin-top:10px">' +
        k.peserta.map(function (x) { return '<span class="asp-chip lain" title="' + e(x.kel) + '">' + e(x.nama) + '</span>'; }).join('') + '</div></details></div>';
      return '<div class="asp-kes' + (o.panggung ? ' panggung' : '') + '">' + hero + soal + esai + awan + (o.panggung ? '' : peserta) + '</div>';
    },
    teks: function (k) {
      var s = [k.form.judul.toUpperCase(), 'Kesimpulan otomatis SIPANDU · ' + tglPanjang(k.dibuat), ''];
      k.narasi.forEach(function (p) { s.push(p); });
      k.soal.forEach(function (q) { s.push('', String(q.no) + '. ' + q.pendek.toUpperCase() + ' (' + q.n + ' responden)'); q.opsi.slice().sort(function (a, b) { return b.jml - a.jml; }).forEach(function (x) { s.push('• ' + x.pendek + ': ' + x.jml + ' (' + x.persen + '%)'); }); if (q.lain.length) s.push('  Lainnya: ' + q.lain.join('; ')); });
      k.esai.forEach(function (q) { if (!q.n) return; s.push('', String(q.no) + '. ' + q.pendek.toUpperCase() + ' (' + q.n + ' responden)'); q.tema.slice(0, 5).forEach(function (t) { s.push('• ' + t.label + ' — ' + t.n + ' responden'); }); q.kutipan.slice(0, 4).forEach(function (t) { s.push('  "' + t + '"'); }); });
      return s.join('\n');
    },
    cetak: function (k) {
      var css = '@page{size:A4;margin:16mm}body{font:11pt/1.5 Arial,sans-serif;color:#1A1A2E}h1{font-size:18pt;margin:0}h2{font-size:12.5pt;margin:18px 0 6px;border-bottom:2px solid #1E1B2E;padding-bottom:3px}.sub{color:#555;margin:2px 0 12px}' +
        '.tbl{width:100%;border-collapse:collapse}.tbl td,.tbl th{border:1px solid #ccc;padding:5px 7px;text-align:left;font-size:10pt;vertical-align:top}.tbl th{background:#F1F1EE}.tbl td.n{text-align:right;white-space:nowrap}blockquote{margin:4px 0 4px 10px;padding-left:8px;border-left:3px solid #ccc;color:#333;font-size:10pt}';
      var kel = (k.kel || []).filter(function (x) { return x.n; });
      var h = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Kesimpulan ' + e(k.form.judul) + '</title><style>' + css + '</style></head><body>' +
        '<h1>' + e(k.form.judul) + '</h1><div class="sub">Kesimpulan otomatis SIPANDU · ' + e(tglPanjang(k.dibuat)) + ' · ' + k.total + ' responden dari ' + k.unit + ' perusahaan/instansi</div>' +
        '<h2>Ringkasan</h2>' + k.narasi.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') +
        (kel.length ? '<h2>Kelompok peserta</h2><table class="tbl"><tr><th>Kelompok</th><th>Responden</th></tr>' + kel.map(function (x) { return '<tr><td>' + e(x.l) + '</td><td class="n">' + x.n + ' (' + x.persen + '%)</td></tr>'; }).join('') + '</table>' : '') +
        k.soal.map(function (q) { return '<h2>' + q.no + '. ' + e(q.pendek) + '</h2><div class="sub">' + e(q.teks) + ' · ' + q.n + ' responden</div><table class="tbl"><tr><th>Pilihan</th><th>Responden</th></tr>' + q.opsi.slice().sort(function (a, b) { return q.jenis === 'CENTANG' ? b.jml - a.jml : 0; }).map(function (x) { return '<tr><td>' + e(x.t) + '</td><td class="n">' + x.jml + ' (' + x.persen + '%)</td></tr>'; }).join('') + '</table>' + (q.lain.length ? '<p><b>Isian lainnya:</b> ' + e(q.lain.join('; ')) + '</p>' : ''); }).join('') +
        k.esai.map(function (q) { return '<h2>' + q.no + '. ' + e(q.pendek) + '</h2><div class="sub">' + q.n + ' responden menulis</div>' + (q.tema.length ? '<table class="tbl"><tr><th>Tema</th><th>Responden</th></tr>' + q.tema.slice(0, 6).map(function (t) { return '<tr><td>' + e(t.label) + '</td><td class="n">' + t.n + '</td></tr>'; }).join('') + '</table>' : '') + q.kutipan.map(function (t) { return '<blockquote>“' + e(t) + '”</blockquote>'; }).join(''); }).join('') +
        '<h2>Perusahaan / instansi yang mengisi</h2><p>' + k.peserta.map(function (x) { return e(x.nama); }).join(' · ') + '</p></body></html>';
      Ekspor.pratinjau(h, 'Kesimpulan ' + k.form.judul);
    }
  },
  kesimpulanHtml: function (k, o) {
    if (k.mode === 'UMUM') return Asp.kesUmum.html(k, o);
    o = o || {}; var cak = persen(k.grup.OPD + k.grup.KEC, k.totOpd + k.totKec);
    if (!k.total) return '<div class="kartu">' + UI.kosong('data', 'Belum ada jawaban', 'Kesimpulan tersusun otomatis begitu peserta mulai mengisi. Tampilkan QR di tab QR & bagikan.') + '</div>';
    var hero = '<div class="kartu asp-kes-hero"><div class="asp-kes-skor">' + Asp.gauge(k.indeks, o) + '<span class="lbl">Indeks kesiapan pengelolaan data</span>' + Asp.pillKat(k.indeks) +
      '<div class="asp-kes-meta"><span><b>' + k.total + '</b> responden</span><span><b>' + k.unit + '</b> instansi</span><span>OPD <b>' + k.grup.OPD + '</b>/' + k.totOpd + '</span><span>Kecamatan <b>' + k.grup.KEC + '</b>/' + k.totKec + '</span></div></div>' +
      '<div class="asp-kes-narasi"><div class="lbl">' + I('target', 'kecil') + ' Kesimpulan otomatis</div>' + k.narasi.map(function (p, i) { return '<p' + (i === 0 ? ' class="lead"' : '') + '>' + e(p) + '</p>'; }).join('') +
      '<div class="redup kecil">Disusun sistem ' + e(tglPanjang(k.dibuat)) + ' pukul ' + e(String(k.dibuat).slice(11, 16)) + ' WIB dari ' + k.total + ' jawaban · cakupan instansi ' + cak + '%</div></div></div>';
    var bag = '<div class="asp-kes-bagian">' + k.bagian.map(function (b, i) {
      var qs = k.soal.filter(function (q) { return q.bagian === i && q.indeks !== null && q.n; }).sort(function (a, c) { return c.indeks - a.indeks; });
      return '<div class="kartu asp-kes-b"><div class="asp-kes-b-h"><span class="redup kecil">Bagian ' + (i + 1) + ' · Soal ' + e(b.no) + '</span><b>' + e(b.judul) + '</b></div>' +
        (b.jenis === 'ESAI' ? '<div class="asp-kes-b-n redup">Esai</div><p class="kecil" style="margin:0">' + k.esai.reduce(function (a, q) { return Math.max(a, q.n); }, 0) + ' responden menulis aspirasi. Tema hambatan dan rekomendasi per pihak ada di bawah.</p>' :
          '<div class="asp-kes-b-n" style="color:' + Asp.warna(b.indeks) + '">' + (b.indeks === null ? '–' : b.indeks) + '<small>' + e(Asp.kat(b.indeks)) + '</small></div>' + Asp.bar(b.indeks, Asp.warna(b.indeks)) +
          (qs.length ? '<div class="asp-kes-b-x"><span>' + I('trendUp', 'kecil') + 'Terkuat: <b>' + e(qs[0].pendek) + '</b> (' + qs[0].indeks + ')</span>' + (qs.length > 1 ? '<span>' + I('trendDown', 'kecil') + 'Perlu diperkuat: <b>' + e(qs[qs.length - 1].pendek) + '</b> (' + qs[qs.length - 1].indeks + ')</span>' : '') + '</div>' : '<p class="redup kecil" style="margin:8px 0 0">Soal di bagian ini deskriptif (tidak berskor).</p>')) + '</div>';
    }).join('') + '</div>';
    var prio = '<div class="kartu asp-prio"><div class="kartu-h"><div class="chip-ikon peach k">' + I('target') + '</div><div><h3>Prioritas tindak lanjut</h3><div class="sub">Dari soal dengan indeks terendah</div></div></div>' +
      (k.prioritas.length ? '<ol class="asp-prio-l">' + k.prioritas.map(function (p) { return '<li><div><b>' + e(p.teks) + '</b><div class="baris kecil" style="gap:6px;margin-top:6px"><span class="pill k ' + Asp.PIHAK[p.pihak][1] + '">' + e(k.pihakLabel[p.pihak] || p.pihak) + '</span><span class="redup">' + e(p.dasar) + ' · indeks ' + p.indeks + (p.persenLemah ? ' · ' + p.persenLemah + '% kondisi lemah' : '') + '</span></div></div></li>'; }).join('') + '</ol>'
        : '<p class="redup" style="margin:0">Semua aspek berskor sudah di atas 70. Pertahankan dan dokumentasikan praktik baiknya.</p>') + '</div>';
    var maksT = k.tema.length ? k.tema[0].n : 1;
    var tema = '<div class="kartu asp-tema"><div class="kartu-h"><div class="chip-ikon lavender k">' + I('alertCircle') + '</div><div><h3>Hambatan yang paling sering disebut</h3><div class="sub">Dikelompokkan otomatis dari jawaban esai</div></div></div>' +
      (k.tema.length ? k.tema.slice(0, 6).map(function (t) { return '<div class="asp-tema-r"><div class="asp-tema-t"><b>' + e(t.label) + '</b><span>' + t.n + ' responden · ' + t.persen + '%</span></div>' + Asp.bar(t.n / maksT * 100, 'var(--navy)') + (t.contoh.length ? '<p class="asp-tema-c">“' + e(t.contoh[0]) + '”</p>' : '') + '</div>'; }).join('')
        : '<p class="redup" style="margin:0">Belum ada jawaban esai yang bisa dikelompokkan.</p>') + '</div>';
    var rek = '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint k">' + I('megaphone') + '</div><div><h3>Rekomendasi per pihak</h3><div class="sub">Gabungan aturan dari skor rendah dan suara peserta</div></div></div><div class="asp-rek">' +
      ['Walidata', 'Bappeda', 'BPS', 'Instansi'].map(function (p) {
        var r = k.rekomendasi[p] || { aturan: [], suara: [], n: 0 };
        return '<div class="asp-rek-k"><div class="asp-rek-h"><span class="chip-ikon k ' + Asp.PIHAK[p][1] + '">' + I(Asp.PIHAK[p][0]) + '</span><div><b>' + e(k.pihakLabel[p]) + '</b><span class="redup kecil">' + (p === 'Instansi' ? 'rekomendasi umum' : r.n + ' peserta menyebut') + '</span></div></div>' +
          (r.aturan.length ? '<ul class="asp-rek-a">' + r.aturan.map(function (a) { return '<li>' + e(a.teks) + ' <span class="redup kecil">(' + e(a.dasar) + ' · ' + a.indeks + ')</span></li>'; }).join('') + '</ul>' : '') +
          (r.suara.length ? r.suara.map(function (s) { return '<blockquote class="asp-kutip kecil"><p>' + e(s) + '</p></blockquote>'; }).join('') : (r.aturan.length ? '' : '<p class="redup kecil" style="margin:0">Belum ada masukan khusus.</p>')) + '</div>';
      }).join('') + '</div></div>';
    var maksK = k.kata.length ? k.kata[0][1] : 1;
    var awan = k.kata.length ? '<div class="kartu"><div class="kartu-h"><h3>Kata yang paling sering muncul</h3><span class="kanan redup kecil">dari seluruh jawaban esai</span></div><div class="asp-awan">' +
      k.kata.map(function (w, i) { var s = .85 + w[1] / maksK * 1.35; return '<span style="font-size:' + s.toFixed(2) + 'em;opacity:' + (.55 + w[1] / maksK * .45).toFixed(2) + '" class="w' + (i % 4) + '">' + e(w[0]) + '<sup>' + w[1] + '</sup></span>'; }).join('') + '</div></div>' : '';
    var rinci = '<div class="kartu"><div class="kartu-h"><h3>Rincian jawaban per soal</h3><span class="kanan redup kecil">' + k.soal.length + ' pilihan ganda · ' + k.esai.length + ' esai</span></div><div class="asp-rinci">' +
      k.soal.map(function (q) {
        return '<details class="asp-rinci-d"><summary><span class="asp-no">' + q.no + '</span><span class="asp-rinci-t">' + e(q.teks) + '</span>' + (q.indeks === null ? '<span class="pill k">' + (q.dominan ? e(q.dominan.persen + '% ' + q.dominan.t).slice(0, 34) + '…' : 'deskriptif') + '</span>' : '<b style="color:' + Asp.warna(q.indeks) + '">' + q.indeks + '</b>') + '</summary>' +
          '<div class="asp-opsi">' + q.opsi.map(function (x) { return '<div class="asp-o"><span class="asp-o-t">' + e(x.t) + '</span>' + Asp.bar(x.persen, x.n === null ? '#9B8FE6' : Asp.WARNA_N[x.n]) + '<span class="asp-o-p"><b>' + x.persen + '</b>% <small class="redup">(' + x.jml + ')</small></span></div>'; }).join('') + '</div></details>';
      }).join('') + k.esai.map(function (q) {
        return '<details class="asp-rinci-d"><summary><span class="asp-no">' + q.no + '</span><span class="asp-rinci-t">' + e(q.teks) + '</span><span class="pill k p-lavender">' + q.n + ' esai</span></summary>' +
          (q.kutipan.length ? q.kutipan.map(function (s) { return '<blockquote class="asp-kutip kecil"><p>' + e(s) + '</p></blockquote>'; }).join('') : '<p class="redup kecil">Belum ada jawaban.</p>') + '</details>';
      }).join('') + '</div></div>';
    var belumOpd = k.belum.filter(function (x) { return !x.kec; }), belumKec = k.belum.filter(function (x) { return x.kec; });
    var belum = '<div class="kartu"><details class="asp-belum"><summary><b>Instansi yang belum mengisi</b> <span class="pill k">' + belumOpd.length + ' OPD</span> <span class="pill k">' + belumKec.length + ' kecamatan</span></summary>' +
      '<div class="asp-belum-g"><div><div class="lbl">Perangkat daerah</div><div class="chips">' + (belumOpd.map(function (x) { return '<span class="asp-chip">' + e(x.singkatan) + '</span>'; }).join('') || '<span class="redup kecil">Semua sudah mengisi</span>') + '</div></div>' +
      '<div><div class="lbl">Kecamatan</div><div class="chips">' + (belumKec.map(function (x) { return '<span class="asp-chip kec">' + e(x.singkatan.replace(/^Kec\. /, '')) + '</span>'; }).join('') || '<span class="redup kecil">Semua sudah mengisi</span>') + '</div></div></div></details></div>';
    return '<div class="asp-kes' + (o.panggung ? ' panggung' : '') + '">' + hero + bag + '<div class="asp-kes-2">' + prio + tema + '</div>' + rek + awan + (o.panggung ? '' : rinci + belum) + '</div>';
  },
  teksRingkas: function (k) {
    if (k.mode === 'UMUM') return Asp.kesUmum.teks(k);
    var s = [k.form.judul.toUpperCase(), 'Kesimpulan otomatis SIPANDU · ' + tglPanjang(k.dibuat), ''];
    k.narasi.forEach(function (p) { s.push(p); });
    if (k.bagian.length) { s.push('', 'INDEKS PER BAGIAN'); k.bagian.forEach(function (b) { if (b.indeks !== null) s.push('• ' + b.judul + ': ' + b.indeks + ' (' + Asp.kat(b.indeks) + ')'); }); }
    if (k.prioritas.length) { s.push('', 'PRIORITAS TINDAK LANJUT'); k.prioritas.forEach(function (p, i) { s.push((i + 1) + '. ' + p.teks + ' [' + (k.pihakLabel[p.pihak] || p.pihak) + ']'); }); }
    if (k.tema.length) { s.push('', 'HAMBATAN UTAMA'); k.tema.slice(0, 5).forEach(function (t) { s.push('• ' + t.label + ' — ' + t.n + ' responden (' + t.persen + '%)'); }); }
    ['Walidata', 'Bappeda', 'BPS'].forEach(function (p) { var r = k.rekomendasi[p]; if (r && (r.suara.length || r.aturan.length)) { s.push('', 'MASUKAN UNTUK ' + (k.pihakLabel[p] || p).toUpperCase()); r.aturan.forEach(function (a) { s.push('• ' + a.teks); }); r.suara.slice(0, 3).forEach(function (q) { s.push('• "' + q + '"'); }); } });
    return s.join('\n');
  },
  cetak: function (k) {
    if (k.mode === 'UMUM') return Asp.kesUmum.cetak(k);
    var css = '@page{size:A4;margin:16mm}body{font:11pt/1.5 Arial,sans-serif;color:#1A1A2E}h1{font-size:18pt;margin:0}h2{font-size:12.5pt;margin:18px 0 6px;border-bottom:2px solid #1E1B2E;padding-bottom:3px}.sub{color:#555;margin:2px 0 12px}' +
      '.skor{display:flex;gap:18px;align-items:center;margin:10px 0}.skor b{font-size:34pt}.tbl{width:100%;border-collapse:collapse}.tbl td,.tbl th{border:1px solid #ccc;padding:5px 7px;text-align:left;font-size:10pt}.tbl th{background:#F1F1EE}blockquote{margin:4px 0 4px 10px;padding-left:8px;border-left:3px solid #ccc;color:#333;font-size:10pt}';
    var h = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Kesimpulan ' + e(k.form.judul) + '</title><style>' + css + '</style></head><body>' +
      '<h1>' + e(k.form.judul) + '</h1><div class="sub">Kesimpulan otomatis SIPANDU · ' + e(tglPanjang(k.dibuat)) + ' · ' + k.total + ' responden dari ' + k.unit + ' instansi (OPD ' + k.grup.OPD + '/' + k.totOpd + ', kecamatan ' + k.grup.KEC + '/' + k.totKec + ')</div>' +
      '<div class="skor"><b>' + (k.indeks === null ? '–' : k.indeks) + '</b><div>Indeks kesiapan pengelolaan data<br><b style="font-size:13pt">' + e(Asp.kat(k.indeks)) + '</b></div></div>' +
      '<h2>Ringkasan</h2>' + k.narasi.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') +
      '<h2>Indeks per bagian</h2><table class="tbl"><tr><th>Bagian</th><th>Soal</th><th>Indeks</th><th>Kategori</th></tr>' + k.bagian.map(function (b) { return '<tr><td>' + e(b.judul) + '</td><td>' + e(b.no) + '</td><td>' + (b.indeks === null ? '–' : b.indeks) + '</td><td>' + (b.jenis === 'ESAI' ? 'Esai' : e(Asp.kat(b.indeks))) + '</td></tr>'; }).join('') + '</table>' +
      (k.prioritas.length ? '<h2>Prioritas tindak lanjut</h2><ol>' + k.prioritas.map(function (p) { return '<li>' + e(p.teks) + ' <i>(' + e(k.pihakLabel[p.pihak] || p.pihak) + '; ' + e(p.dasar) + ', indeks ' + p.indeks + ')</i></li>'; }).join('') + '</ol>' : '') +
      (k.tema.length ? '<h2>Hambatan utama</h2><table class="tbl"><tr><th>Tema</th><th>Responden</th><th>Contoh</th></tr>' + k.tema.slice(0, 6).map(function (t) { return '<tr><td>' + e(t.label) + '</td><td>' + t.n + ' (' + t.persen + '%)</td><td>' + e(t.contoh[0] || '') + '</td></tr>'; }).join('') + '</table>' : '') +
      '<h2>Rekomendasi per pihak</h2>' + ['Walidata', 'Bappeda', 'BPS', 'Instansi'].map(function (p) { var r = k.rekomendasi[p]; if (!r || !(r.aturan.length || r.suara.length)) return ''; return '<p><b>' + e(k.pihakLabel[p]) + '</b></p><ul>' + r.aturan.map(function (a) { return '<li>' + e(a.teks) + '</li>'; }).join('') + '</ul>' + r.suara.map(function (s) { return '<blockquote>“' + e(s) + '”</blockquote>'; }).join(''); }).join('') +
      '<h2>Rincian jawaban pilihan ganda</h2><table class="tbl"><tr><th>No</th><th>Soal</th><th>Indeks</th><th>Jawaban terbanyak</th></tr>' + k.soal.map(function (q) { return '<tr><td>' + q.no + '</td><td>' + e(q.teks) + '</td><td>' + (q.indeks === null ? '–' : q.indeks) + '</td><td>' + (q.dominan ? e(q.dominan.t) + ' (' + q.dominan.persen + '%)' : '–') + '</td></tr>'; }).join('') + '</table></body></html>';
    Ekspor.pratinjau(h, 'Kesimpulan ' + k.form.judul);
  },

  /* ================= MODE PRESENTASI (proyektor) ================= */
  panggung: {
    buka: function (f, mode) {
      Asp.panggung.tutup(); var el = document.createElement('div'); el.className = 'asp-panggung'; el.dataset.mode = mode; Asp.panggung.f = f;
      el.innerHTML = '<div class="asp-pg-h"><div class="asp-pg-judul"><span>SIPANDU · Penjaringan Aspirasi</span><b>' + e(f.judul) + '</b></div><div class="segmen gelap asp-pg-seg"><button data-pg="pantau">' + I('activity', 'kecil') + ' Pantau langsung</button><button data-pg="kesimpulan">' + I('target', 'kecil') + ' Kesimpulan</button></div>' +
        '<div class="asp-pg-aksi"><button class="btn hantu k" data-pg-penuh title="Layar penuh">' + I('panelOpen', 'kecil') + '</button><button class="btn hantu k" data-pg-tutup title="Keluar (Esc)">' + I('x') + '</button></div></div><div class="asp-pg-b" data-pg-isi></div>';
      document.body.appendChild(el); document.body.classList.add('asp-pg-on');
      el.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-pg]'); if (b) return Asp.panggung.ke(b.dataset.pg);
        if (ev.target.closest('[data-pg-tutup]')) return Asp.panggung.tutup();
        if (ev.target.closest('[data-pg-penuh]')) { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (x) { } }
        if (ev.target.closest('[data-pg-tutup-form]')) {
          UI.konfirmasi({ judul: 'Tutup formulir & tampilkan kesimpulan?', teks: 'Peserta tidak bisa mengirim jawaban lagi. Formulir bisa dibuka kembali kapan saja.', ya: 'Tutup & lihat kesimpulan', jenis: 'peringatan' })
            .then(function (ya) { if (ya) T('asp.status', { id: f.id, aksi: 'TUTUP' }).then(function () { Asp.panggung.f.status = 'TUTUP'; Asp.panggung.ke('kesimpulan'); }, UI.galat); });
        }
      });
      Asp.panggung._esc = function (ev) { if (ev.key === 'Escape' && !$('.tirai') && !document.fullscreenElement) Asp.panggung.tutup(); };
      document.addEventListener('keydown', Asp.panggung._esc);
      try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () { }); } catch (x) { }
      Asp.panggung.ke(mode);
    },
    ke: function (mode) {
      var el = $('.asp-panggung'); if (!el) return; var f = Asp.panggung.f; el.dataset.mode = mode;
      $$('[data-pg]', el).forEach(function (b) { b.classList.toggle('aktif', b.dataset.pg === mode); });
      var isi = $('[data-pg-isi]', el); isi.innerHTML = '<div class="asp-pg-muat"><div class="putar"></div></div>';
      var o = { panggung: true, tautan: Asp.tautan(f) };
      if (mode === 'pantau') {
        Q('asp.pantau', { id: f.id }, { paksa: true }).then(function (d) {
          isi.innerHTML = Asp.papanHtml(d, o) + (d.form.status === 'BUKA' ? '<div class="asp-pg-kaki"><button class="btn utama l" data-pg-tutup-form>' + I('lock') + 'Tutup formulir & tampilkan kesimpulan</button></div>' : '<div class="asp-pg-kaki"><button class="btn utama l" data-pg="kesimpulan">' + I('target') + 'Tampilkan kesimpulan</button></div>');
          Asp.pasangQrPapan(o); Asp.pantau(f.id, o);
        }, function (er) { isi.innerHTML = '<div class="kartu">' + UI.kosong('data', 'Gagal memuat', er.message) + '</div>'; });
      } else {
        Q('asp.kesimpulan', { id: f.id }, { paksa: true }).then(function (k) { isi.innerHTML = Asp.kesimpulanHtml(k, { panggung: true }); isi.scrollTop = 0; }, function (er) { isi.innerHTML = '<div class="kartu">' + UI.kosong('data', 'Gagal memuat', er.message) + '</div>'; });
      }
    },
    tutup: function () {
      var el = $('.asp-panggung'); if (!el) return;
      try { if (document.fullscreenElement) document.exitFullscreen(); } catch (x) { }
      el.remove(); document.body.classList.remove('asp-pg-on'); document.removeEventListener('keydown', Asp.panggung._esc);
      if (Router.r && Router.r.id === 'aspirasi') Router.tampilkan({ diam: true, tetapGulir: true });
    }
  },

  /* ================= PENYUSUN FORMULIR ================= */
  ed: {
    salin: function (f) { return JSON.parse(JSON.stringify({ id: f.id, judul: f.judul, deskripsi: f.deskripsi || '', tanggal: f.tanggal || isoHari(), bagian: f.bagian || [], setelan: f.setelan || { analisis: 'DATA', instansi: 'OPD', daftar: [], kelompok: [], labelInstansi: '' } })); },
    nomor: function (bagian) { var n = 0, out = []; bagian.forEach(function (b) { var a = n + 1; n += b.soal.length; out.push(b.soal.length ? (a === n ? String(a) : a + '–' + n) : '–'); }); return out; },
    html: function (st, jumlah) {
      var d = st.draf, no = Asp.ed.nomor(d.bagian), n = 0, PIL = [['3', 'Skor 3 · terbaik'], ['2', 'Skor 2'], ['1', 'Skor 1'], ['0', 'Skor 0 · terlemah'], ['', 'Tidak dinilai']];
      var total = d.bagian.reduce(function (a, b) { return a + b.soal.length; }, 0), pg = d.bagian.reduce(function (a, b) { return a + b.soal.filter(function (q) { return q.jenis !== 'ESAI'; }).length; }, 0), S = d.setelan, umum = S.analisis === 'UMUM';
      var kepala = '<div class="kartu asp-ed-kepala"><div class="grid g2" style="gap:14px"><div class="field"><label>Judul formulir <span style="color:#DC2626">*</span></label><input class="input" data-ed="judul" value="' + e(d.judul) + '"></div>' +
        '<div class="field"><label>Tanggal kegiatan</label><input class="input" type="date" data-ed="tanggal" value="' + e(d.tanggal) + '"></div></div>' +
        '<div class="field" style="margin-top:12px"><label>Pengantar untuk peserta</label><textarea class="textarea" rows="2" data-ed="deskripsi">' + e(d.deskripsi) + '</textarea></div>' +
        '<div class="asp-ed-set"><div class="grid g2" style="gap:14px">' +
          '<div class="field"><label>Identitas instansi peserta</label><select class="select" data-ed-set="setelan.instansi">' + [['OPD', 'Pilih dari daftar perangkat daerah & kecamatan'], ['DAFTAR', 'Pilih dari daftar yang saya tulis sendiri'], ['BEBAS', 'Peserta menulis nama instansinya sendiri']].map(function (x) { return '<option value="' + x[0] + '"' + (S.instansi === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label>Cara menyimpulkan</label><select class="select" data-ed-set="setelan.analisis">' + [['DATA', 'Indeks kesiapan data (skor 0–3, rekomendasi Walidata/Bappeda/BPS)'], ['UMUM', 'Sebaran jawaban & tema masukan (tanpa skor)']].map(function (x) { return '<option value="' + x[0] + '"' + (S.analisis === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div></div>' +
          (S.instansi !== 'OPD' ? '<div class="field" style="margin-top:12px"><label>Label kolom instansi</label><input class="input" data-ed="setelan.labelInstansi" value="' + e(S.labelInstansi || '') + '" placeholder="mis. Nama perusahaan / instansi"></div>' : '') +
          '<div class="grid g2" style="gap:14px;margin-top:12px">' +
          (S.instansi === 'DAFTAR' ? '<div class="field"><label>Daftar instansi peserta <span style="color:#DC2626">*</span></label><textarea class="textarea" rows="5" data-ed-baris="setelan.daftar" placeholder="Satu nama per baris">' + e((S.daftar || []).join('\n')) + '</textarea><div class="bantu">' + (S.daftar || []).length + ' nama. Peserta tetap bisa memilih "Lainnya".</div></div>' : '') +
          '<div class="field"><label>Kelompok peserta (opsional)</label><textarea class="textarea" rows="5" data-ed-baris="setelan.kelompok" placeholder="Satu kelompok per baris, mis. Perusahaan swasta">' + e((S.kelompok || []).join('\n')) + '</textarea><div class="bantu">Bila diisi, peserta wajib memilih satu kelompok dan statistiknya tampil di layar pantau.</div></div></div></div>' +
        '<div class="asp-ed-ring"><span><b>' + d.bagian.length + '</b> bagian</span><span><b>' + pg + '</b> pilihan ganda</span><span><b>' + (total - pg) + '</b> esai</span><span>±<b>' + Math.max(2, Math.round(pg * 0.4 + (total - pg) * 1.5 + 1)) + '</b> menit</span>' +
        '<button class="btn k kanan" data-ed-aksi="susun-semua">' + I('refresh', 'kecil') + 'Susun soal semua bagian</button></div>' +
        (jumlah ? '<div class="usul-peringatan" style="margin-top:12px;background:var(--kuning-bg);color:var(--kuning)">' + I('alert') + '<span>Formulir ini sudah punya <b>' + jumlah + ' jawaban</b>. Mengubah teks aman; menghapus soal atau mengubah urutan pilihan membuat jawaban lama untuk soal itu ikut berubah arti.</span></div>' : '') + '</div>';
      var bag = d.bagian.map(function (b, i) {
        return '<div class="kartu asp-ed-b" data-b="' + i + '"><div class="asp-ed-b-h"><span class="asp-ed-lencana">Bagian ' + (i + 1) + '<small>Soal ' + no[i] + '</small></span>' +
          '<input class="input asp-ed-judul" data-ed="b.' + i + '.judul" value="' + e(b.judul) + '" placeholder="Judul bagian">' +
          '<div class="segmen k" data-polos><button class="' + (b.jenis !== 'ESAI' ? 'aktif' : '') + '" data-ed-aksi="jenis" data-v="PILIHAN">Pilihan ganda</button><button class="' + (b.jenis === 'ESAI' ? 'aktif' : '') + '" data-ed-aksi="jenis" data-v="ESAI">Esai</button></div>' +
          '<div class="asp-ed-alat"><button class="btn hantu ikon k" data-ed-aksi="b-naik" title="Naikkan"' + (i ? '' : ' disabled') + '>' + I('chevU') + '</button><button class="btn hantu ikon k" data-ed-aksi="b-turun" title="Turunkan"' + (i < d.bagian.length - 1 ? '' : ' disabled') + '>' + I('chevD') + '</button><button class="btn hantu ikon k" data-ed-aksi="b-hapus" title="Hapus bagian">' + I('trash') + '</button></div></div>' +
          '<div class="asp-ed-kriteria"><div class="lbl">Kriteria / poin yang ditanyakan ' + Tip('Satu kriteria = satu soal. Soal untuk kriteria yang dikenali (mis. SOP internal, metadata, KAK) disusun dari bank soal; kriteria lain memakai pola umum. Setelah disusun, teks soal dan pilihannya tetap bisa diedit.') + '</div><div class="asp-ed-chips">' +
          b.kriteria.map(function (k, j) { return '<span class="asp-ed-chip">' + e(k) + '<button type="button" data-ed-aksi="k-hapus" data-j="' + j + '" aria-label="Hapus kriteria">' + I('x', 'kecil') + '</button></span>'; }).join('') +
          '<input class="input k asp-ed-kin" data-ed-kriteria placeholder="Ketik kriteria lalu Enter"></div>' +
          '<div class="baris" style="margin-top:10px"><button class="btn utama k" data-ed-aksi="susun">' + I('refresh', 'kecil') + 'Susun soal otomatis</button><button class="btn hantu k" data-ed-aksi="susun-ulang">Susun ulang dari awal</button><button class="btn hantu k kanan" data-ed-aksi="q-tambah">' + I('plus', 'kecil') + 'Soal manual</button></div></div>' +
          '<div class="asp-ed-soal">' + b.soal.map(function (q, j) {
            n++;
            return '<div class="asp-ed-q" data-q="' + j + '"><div class="asp-ed-q-h"><span class="asp-no">' + n + '</span>' + (q.kriteria ? '<span class="pill k p-lime">' + e(q.kriteria) + '</span>' : '<span class="pill k">manual</span>') + '<span class="pill k ' + (q.jenis === 'ESAI' ? 'p-lavender' : q.jenis === 'CENTANG' ? 'p-sky' : '') + '">' + (q.jenis === 'ESAI' ? 'Esai' : q.jenis === 'CENTANG' ? 'Kotak centang' : 'Pilihan ganda') + '</span>' +
              (q.jenis !== 'ESAI' ? '<label class="baris kecil" style="gap:6px">' + F.saklar('centang', q.jenis === 'CENTANG', { data: 'data-ed-centang="b.' + i + '.soal.' + j + '"' }) + 'Boleh pilih lebih dari satu</label>' : '') +
              '<label class="baris kecil kanan" style="gap:6px">' + F.saklar('wajib', q.wajib !== false, { data: 'data-ed-cek="b.' + i + '.soal.' + j + '.wajib"' }) + 'Wajib</label>' +
              '<div class="asp-ed-alat"><button class="btn hantu ikon k" data-ed-aksi="q-naik"' + (j ? '' : ' disabled') + ' title="Naikkan">' + I('chevU') + '</button><button class="btn hantu ikon k" data-ed-aksi="q-turun"' + (j < b.soal.length - 1 ? '' : ' disabled') + ' title="Turunkan">' + I('chevD') + '</button><button class="btn hantu ikon k" data-ed-aksi="q-hapus" title="Hapus soal">' + I('trash') + '</button></div></div>' +
              '<textarea class="textarea asp-ed-teks" rows="2" data-ed="b.' + i + '.soal.' + j + '.teks" placeholder="Teks soal">' + e(q.teks) + '</textarea>' +
              (q.jenis === 'ESAI' ? '<input class="input k" data-ed="b.' + i + '.soal.' + j + '.bantu" value="' + e(q.bantu || '') + '" placeholder="Petunjuk singkat untuk peserta (opsional)">' :
                '<div class="asp-ed-opsi" data-polos>' + (q.opsi || []).map(function (x, m) {
                  return '<div class="asp-ed-o"><span class="asp-ed-o-b">' + String.fromCharCode(65 + m) + '</span><input class="input k" data-ed="b.' + i + '.soal.' + j + '.opsi.' + m + '.t" value="' + e(x.t) + '" placeholder="Pilihan jawaban">' +
                    (q.jenis === 'CENTANG' || umum ? '' : '<select class="select k" data-ed-n="b.' + i + '.soal.' + j + '.opsi.' + m + '.n" aria-label="Skor pilihan">' + PIL.map(function (p) { return '<option value="' + p[0] + '"' + (String(x.n === null || x.n === undefined ? '' : x.n) === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>') +
                    '<label class="asp-ed-lain" title="Peserta menulis isian bila memilih ini">' + '<input type="checkbox" data-ed-cek="b.' + i + '.soal.' + j + '.opsi.' + m + '.lain"' + (x.lain ? ' checked' : '') + '>isian</label>' +
                    '<button class="btn hantu ikon k" data-ed-aksi="o-hapus" data-m="' + m + '" aria-label="Hapus pilihan"' + (q.opsi.length > 2 ? '' : ' disabled') + '>' + I('x', 'kecil') + '</button></div>';
                }).join('') + (q.opsi.length < 8 ? '<button class="btn hantu k" data-ed-aksi="o-tambah">' + I('plus', 'kecil') + 'Tambah pilihan</button>' : '') + '</div>' +
                (umum || q.jenis === 'CENTANG' ? '' : '<details class="asp-ed-rek"><summary>Rekomendasi bila skor rendah' + (q.pihak ? ' · ' + e(q.pihak) : '') + '</summary><div class="asp-ed-rek-g" data-polos><select class="select k" data-ed="b.' + i + '.soal.' + j + '.pihak">' + [['', '— pihak —']].concat(['Instansi', 'Walidata', 'Bappeda', 'BPS'].map(function (p) { return [p, p]; })).map(function (p) { return '<option value="' + p[0] + '"' + (q.pihak === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>' +
                '<input class="input k" data-ed="b.' + i + '.soal.' + j + '.rek" value="' + e(q.rek || '') + '" placeholder="Masuk ke kesimpulan bila indeks soal ini di bawah 70"></div></details>')) + '</div>';
          }).join('') + (b.soal.length ? '' : '<p class="redup kecil" style="margin:0 4px">Belum ada soal. Isi kriteria lalu tekan Susun soal otomatis.</p>') + '</div></div>';
      }).join('');
      return '<div class="asp-ed" data-ed-root>' + kepala + bag + '<button class="btn blok asp-ed-tambah" data-ed-aksi="b-tambah">' + I('plus') + 'Tambah bagian</button>' +
        '<div class="asp-ed-simpan' + (st.ubah ? ' tampil' : '') + '"><span>' + I('alertCircle', 'kecil') + 'Ada perubahan yang belum disimpan</span><button class="btn hantu k" data-ed-aksi="batal">Batalkan</button><button class="btn utama" data-ed-aksi="simpan">' + I('save') + 'Simpan formulir</button></div></div>';
    },
    ambil: function (obj, path) { var p = path.split('.'), o = obj; for (var i = 0; i < p.length - 1; i++) { o = o[p[i] === 'b' ? 'bagian' : p[i]]; if (!o) return null; } return { o: o, k: p[p.length - 1] }; },
    set: function (st, path, v) { var x = Asp.ed.ambil(st.draf, path); if (x) { x.o[x.k] = v; Asp.ed.kotor(st); } },
    kotor: function (st) { if (!st.ubah) { st.ubah = true; var s = $('.asp-ed-simpan'); if (s) s.classList.add('tampil'); } },
    gambar: function (ctx, st, jumlah) {
      var w = $('[data-ed-wadah]', ctx.el), y = window.scrollY; if (!w) return;
      w.innerHTML = Asp.ed.html(st, jumlah); window.scrollTo(0, y);
    },
    pasang: function (ctx, st, jumlah) {
      var cariB = function (t) { var b = t.closest('[data-b]'); return b ? +b.dataset.b : -1; }, cariQ = function (t) { var q = t.closest('[data-q]'); return q ? +q.dataset.q : -1; };
      var ulang = function () { Asp.ed.kotor(st); Asp.ed.gambar(ctx, st, jumlah); };
      ctx.on('input', '[data-ed]', function (ev, x) { Asp.ed.set(st, x.dataset.ed, x.value); });
      ctx.on('change', '[data-ed]', function (ev, x) { if (x.tagName === 'SELECT') Asp.ed.set(st, x.dataset.ed, x.value); });
      ctx.on('change', '[data-ed-n]', function (ev, x) { Asp.ed.set(st, x.dataset.edN, x.value === '' ? null : Number(x.value)); });
      ctx.on('change', '[data-ed-cek]', function (ev, x) { Asp.ed.set(st, x.dataset.edCek, x.checked); });
      ctx.on('change', '[data-ed-set]', function (ev, x) { Asp.ed.set(st, x.dataset.edSet, x.value); ulang(); });
      ctx.on('input', '[data-ed-baris]', function (ev, x) { Asp.ed.set(st, x.dataset.edBaris, x.value.split('\n').map(function (z) { return z.trim(); }).filter(String)); });
      ctx.on('change', '[data-ed-centang]', function (ev, x) { var q = Asp.ed.ambil(st.draf, x.dataset.edCentang + '.jenis'); if (!q) return; q.o.jenis = x.checked ? 'CENTANG' : 'PILIHAN'; if (x.checked) q.o.opsi.forEach(function (o) { o.n = null; }); ulang(); });
      ctx.on('keydown', '[data-ed-kriteria]', function (ev, x) {
        if (ev.key !== 'Enter' && ev.key !== ',') return; ev.preventDefault();
        var v = x.value.trim(), i = cariB(x); if (!v) return;
        v.split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(String).forEach(function (s) { if (st.draf.bagian[i].kriteria.indexOf(s) < 0) st.draf.bagian[i].kriteria.push(s); });
        ulang(); var baru = $('[data-b="' + i + '"] [data-ed-kriteria]', ctx.el); if (baru) baru.focus();
      });
      var susun = function (idx, mode) {
        var minta = idx.map(function (i) { var b = st.draf.bagian[i], ks = $('[data-b="' + i + '"] [data-ed-kriteria]', ctx.el); if (ks && ks.value.trim()) { b.kriteria.push(ks.value.trim()); } return b; });
        T('asp.susun', { bagian: minta, mode: mode }).then(function (r) {
          idx.forEach(function (i, n) { st.draf.bagian[i] = r.bagian[n]; }); ulang();
          var soal = r.bagian.reduce(function (a, b) { return a + b.soal.length; }, 0);
          UI.toast('sukses', 'Soal tersusun', soal + ' soal dari kriteria. Periksa lalu tekan Simpan formulir.');
        }, UI.galat);
      };
      ctx.on('click', '[data-ed-aksi]', function (ev, x) {
        var a = x.dataset.edAksi, i = cariB(x), j = cariQ(x), B = st.draf.bagian, b = B[i], tukar = function (arr, p, q) { var t = arr[p]; arr[p] = arr[q]; arr[q] = t; };
        if (a === 'susun') return susun([i], 'lengkapi');
        if (a === 'susun-ulang') return UI.konfirmasi({ judul: 'Susun ulang soal bagian ini?', teks: 'Soal dari kriteria disusun ulang dari bank soal. Suntingan teks pada soal tersebut hilang; soal manual tetap ada.', ya: 'Susun ulang' }).then(function (ya) { if (ya) susun([i], 'ulang'); });
        if (a === 'susun-semua') return susun(B.map(function (z, n) { return n; }), 'lengkapi');
        if (a === 'jenis') { if (b.jenis === x.dataset.v) return; var ganti = function () { b.jenis = x.dataset.v; b.soal = b.soal.filter(function (q) { return !q.kriteria; }); susun([i], 'ulang'); }; return b.soal.some(function (q) { return q.kriteria; }) ? UI.konfirmasi({ judul: 'Ganti jenis bagian?', teks: 'Soal dari kriteria disusun ulang sesuai jenis baru.', ya: 'Ganti' }).then(function (ya) { if (ya) ganti(); }) : ganti(); }
        if (a === 'k-hapus') { b.kriteria.splice(+x.dataset.j, 1); return ulang(); }
        if (a === 'b-naik') { tukar(B, i, i - 1); return ulang(); }
        if (a === 'b-turun') { tukar(B, i, i + 1); return ulang(); }
        if (a === 'b-hapus') return UI.konfirmasi({ judul: 'Hapus bagian "' + b.judul + '"?', teks: b.soal.length + ' soal di dalamnya ikut terhapus setelah disimpan.', ya: 'Hapus', bahaya: true }).then(function (ya) { if (ya) { B.splice(i, 1); ulang(); } });
        if (a === 'b-tambah') { B.push({ id: '', judul: 'Bagian baru', jenis: 'PILIHAN', kriteria: [], soal: [] }); ulang(); setTimeout(function () { var t = $$('.asp-ed-judul', ctx.el).pop(); if (t) { t.focus(); t.select(); t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 30); return; }
        if (a === 'q-tambah') { b.soal.push(b.jenis === 'ESAI' ? { id: '', kriteria: '', jenis: 'ESAI', teks: '', bantu: '', wajib: true, opsi: [] } : (st.draf.setelan.analisis === 'UMUM' ? { id: '', kriteria: '', jenis: 'PILIHAN', teks: '', wajib: true, pihak: '', rek: '', opsi: [{ t: '', n: null }, { t: '', n: null }, { t: '', n: null }] } : { id: '', kriteria: '', jenis: 'PILIHAN', teks: '', wajib: true, pihak: 'Instansi', rek: '', opsi: [{ t: '', n: 3 }, { t: '', n: 2 }, { t: '', n: 1 }, { t: '', n: 0 }] })); ulang(); setTimeout(function () { var t = $$('[data-b="' + i + '"] .asp-ed-teks', ctx.el).pop(); if (t) t.focus(); }, 30); return; }
        if (a === 'q-naik') { tukar(b.soal, j, j - 1); return ulang(); }
        if (a === 'q-turun') { tukar(b.soal, j, j + 1); return ulang(); }
        if (a === 'q-hapus') { b.soal.splice(j, 1); return ulang(); }
        if (a === 'o-hapus') { b.soal[j].opsi.splice(+x.dataset.m, 1); return ulang(); }
        if (a === 'o-tambah') { b.soal[j].opsi.push({ t: '', n: null }); ulang(); setTimeout(function () { var t = $$('[data-b="' + i + '"] [data-q="' + j + '"] .asp-ed-o input', ctx.el).pop(); if (t) t.focus(); }, 30); return; }
        if (a === 'batal') return UI.konfirmasi({ judul: 'Batalkan perubahan?', teks: 'Formulir kembali ke versi tersimpan.', ya: 'Batalkan perubahan' }).then(function (ya) { if (ya) { st.draf = null; st.ubah = false; Router.tampilkan({ diam: true, tetapGulir: true }); } });
        if (a === 'simpan') {
          var d = st.draf;
          simpan('asp.simpan', { id: d.id, judul: d.judul, deskripsi: d.deskripsi, tanggal: d.tanggal, bagian: d.bagian, setelan: d.setelan }, { sukses: 'Formulir disimpan', teks: 'Peserta langsung melihat versi terbaru.', render: false })
            .then(function (r) { st.draf = Asp.ed.salin(r.form); st.ubah = false; Router.tampilkan({ diam: true, tetapGulir: true }); }, function () { });
        }
      });
    }
  },

  PRESET: {
    DATA: { judul: function () { return 'Penjaringan Aspirasi Pengelola Data ' + ((Sesi.boot && Sesi.boot.app.tahun) || 2027); }, label: 'Aspirasi pengelola data', ikon: 'database',
      isi: '4 bagian, 13 pilihan ganda + 2 esai. Peserta memilih OPD/kecamatan. Kesimpulan: indeks kesiapan dan rekomendasi Walidata, Bappeda, BPS.' },
    TSLP: { judul: function () { return 'Forum TSLP Kabupaten Kediri ' + new Date().getFullYear() + ': Pemetaan Program & Aspirasi'; }, label: 'Forum TSLP / CSR', ikon: 'building',
      isi: '2 bagian: 1 pilihan ganda, 2 kotak centang (ada isian "Lainnya"), 2 uraian opsional. Peserta menulis nama perusahaan/instansi dan memilih kelompok. Kesimpulan: sebaran jawaban dan tema usulan.' }
  },
  formBaru: function () {
    var pilih = 'TSLP';
    var kartu = function () { return '<div class="asp-preset">' + Object.keys(Asp.PRESET).map(function (k) { var p = Asp.PRESET[k]; return '<label class="asp-preset-k' + (k === pilih ? ' aktif' : '') + '"><input type="radio" name="preset" value="' + k + '"' + (k === pilih ? ' checked' : '') + '><span class="chip-ikon k ' + (k === 'TSLP' ? 'peach' : 'lavender') + '">' + I(p.ikon) + '</span><span><b>' + e(p.label) + '</b><small>' + e(p.isi) + '</small></span></label>'; }).join('') + '</div>'; };
    var m = UI.modal({ judul: 'Formulir baru', ikon: 'megaphone', warna: 'lime', isi: '<form class="form" id="f-asp"><div class="field"><label>Mulai dari templat</label>' + kartu() + '</div>' +
      F.input('judul', 'Judul formulir', Asp.PRESET[pilih].judul(), { wajib: true }) +
      F.input('tanggal', 'Tanggal kegiatan', isoHari(), { tipe: 'date' }) +
      '<p class="redup kecil" style="margin:0">Semua soal, pilihan, peserta, dan cara menyimpulkan bisa diubah di tab <b>Susun formulir</b>.</p></form>',
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('save') + 'Buat formulir & QR</button>' });
    m.el.addEventListener('change', function (ev) {
      if (ev.target.name !== 'preset') return;
      var lama = Asp.PRESET[pilih].judul(), j = $('[name=judul]', m.el); pilih = ev.target.value;
      $$('.asp-preset-k', m.el).forEach(function (x) { x.classList.toggle('aktif', x.contains(ev.target)); });
      if (j && (!j.value.trim() || j.value === lama)) j.value = Asp.PRESET[pilih].judul();
    });
    $('[data-ok]', m.el).onclick = function () {
      var fm = $('#f-asp', m.el), v = UI.bacaForm(fm); v.preset = pilih;
      simpan('asp.simpan', v, { form: fm, sukses: 'Formulir dibuat', teks: 'QR siap ditampilkan.', render: false }).then(function (r) { m.tutup(); var st = HST.aspirasi = HST.aspirasi || {}; st.id = r.form.id; st.tab = 'bagikan'; st.draf = null; Router.tampilkan({ diam: true }); }, function () { });
    };
  },
  poster: function (f, svg) {
    var html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>QR ' + e(f.judul) + '</title><style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;text-align:center;color:#1E1B2E;margin:0}' +
      '.pita{background:#1E1B2E;color:#D6F76B;border-radius:6mm;padding:7mm 8mm;margin-bottom:8mm}.pita small{display:block;letter-spacing:.25em;font-size:10pt;color:#C9C3DD}.pita h1{margin:3mm 0 0;font-size:24pt;color:#fff}' +
      '.qr{width:118mm;margin:0 auto;padding:6mm;border:2mm solid #1E1B2E;border-radius:8mm}.qr svg{width:100%;height:auto;display:block}.cara{display:flex;gap:6mm;justify-content:center;margin:9mm 0 0}.cara div{flex:1;max-width:52mm;background:#F4F4F2;border-radius:4mm;padding:4mm;font-size:11pt}.cara b{display:block;font-size:20pt;color:#1E1B2E}.kaki{margin-top:8mm;font-size:9.5pt;color:#555}</style></head><body>' +
      '<div class="pita"><small>SIPANDU · PENJARINGAN ASPIRASI</small><h1>' + e(f.judul) + '</h1></div><div class="qr">' + svg + '</div>' +
      '<div class="cara"><div><b>1</b>Pindai QR dengan kamera HP</div><div><b>2</b>Pilih instansi & isi ' + (f.pg + f.esai) + ' soal (±' + f.menit + ' menit)</div><div><b>3</b>Kirim. Hasil langsung tampil di layar</div></div>' +
      '<div class="kaki">' + e(tglPanjang(f.tanggal)) + ' · Tanpa login · Nama Anda tidak ditampilkan di layar presentasi</div></body></html>';
    Ekspor.pratinjau(html, 'QR ' + f.judul);
  },
  /* jawaban satu soal jadi teks: pilihan, kotak centang (dipisah ;), isian "Lainnya", atau uraian */
  teksJawab: function (q, j) {
    var v = j[q.id], l = j[q.id + '_l'];
    if (q.jenis === 'ESAI') return v || '';
    if (v === undefined || v === null || v === '') return '';
    return (Array.isArray(v) ? v : [v]).map(function (i) { return q.opsi[i] || ''; }).filter(String).join('; ') + (l ? ' — ' + l : '');
  },
  excel: function (j) {
    var umum = j.setelan && j.setelan.instansi !== 'OPD';
    var kol = ['Waktu', 'Nama', 'Jabatan', 'Instansi', 'Kelompok'].concat(j.soal.map(function (q) { return q.no + '. ' + q.teks; }));
    Ekspor.excel('Jawaban ' + j.form.judul, [{ nama: 'Jawaban', kolom: kol, baris: j.rows.map(function (r) {
      return [r.waktu, r.nama, r.jabatan, r.instansi, umum ? (r.kel || '') : r.grup === 'KEC' ? 'Kecamatan' : r.grup === 'LAIN' ? 'Lainnya' : 'Perangkat daerah'].concat(j.soal.map(function (q) { return Asp.teksJawab(q, r.j); }));
    }) }]);
  }
};

/* ================= HALAMAN SUPER ADMIN ================= */
Router.daftar('aspirasi', {
  judul: 'Penjaringan Aspirasi', kerangka: 'daftar',
  sub: function () { return 'Formulir QR, pantauan langsung, dan kesimpulan otomatis' + Tip('Peserta mengisi lewat QR tanpa login. Statistik diperbarui tiap beberapa detik. Kesimpulan, indeks per bagian, tema hambatan, dan rekomendasi per pihak disusun otomatis dari jawaban.'); },
  muat: function (q) {
    var st = HST.aspirasi = HST.aspirasi || {};
    if (q.id) st.id = q.id; if (q.tab) st.tab = q.tab;
    var b = [['asp.list', {}]];
    if (st.id) {
      var tab = st.tab || 'pantau'; b.push(['asp.get', { id: st.id }]);
      if (tab === 'pantau') b.push(['asp.pantau', { id: st.id }]); else if (tab === 'kesimpulan') b.push(['asp.kesimpulan', { id: st.id }]); else if (tab === 'jawaban') b.push(['asp.jawaban', { id: st.id }]);
    }
    return b;
  },
  render: function (ctx, h) {
    var st = ctx.st, daftar = h[0];
    if (!daftar.length) return '<div class="kartu">' + UI.kosong('data', 'Belum ada formulir aspirasi', 'Buat formulir untuk mendapatkan QR. Soal tersusun otomatis dari templat 4 bagian dan bisa diubah.', '<button class="btn utama" data-aksi="baru">' + I('plus') + 'Buat formulir</button>') + '</div>' + (ctx.aksi('baru', Asp.formBaru) || '');
    if (!st.id || !daftar.some(function (x) { return x.id === st.id; })) { st.id = (daftar.filter(function (x) { return x.status === 'BUKA'; })[0] || daftar[0]).id; st.draf = null; Router.tampilkan({ diam: true }); return UI.kerangka('daftar'); }
    var f = h[1], tab = st.tab || 'pantau';
    if (!f || f.id !== st.id) { Router.tampilkan({ diam: true }); return UI.kerangka('daftar'); }
    var pilih = '<div class="sesi-pilih">' + daftar.map(function (x) {
      return '<button class="sesi-kartu' + (x.id === f.id ? ' aktif' : '') + '" data-form="' + x.id + '"><b>' + e(x.judul) + '</b><span>' + e(tglPendek(x.tanggal)) + ' · ' + (x.pg + x.esai) + ' soal</span><span class="baris">' + Asp.status(x.status) + '<span class="redup kecil">' + x.jumlah + ' jawaban</span></span></button>';
    }).join('') + '<button class="sesi-kartu baru" data-aksi="baru">' + I('plus') + '<b>Formulir baru</b></button></div>';
    var tautan = Asp.tautan(f);
    var kepala = '<div class="kartu asp-kepala"><div class="asp-kepala-t"><div class="chip-ikon lime">' + I('megaphone') + '</div><div><h2>' + e(f.judul) + '</h2><div class="baris kecil redup" style="gap:8px;margin-top:4px">' + Asp.status(f.status) + '<span>' + e(tglPanjang(f.tanggal)) + '</span><span>·</span><span>' + f.bagianN + ' bagian · ' + f.pg + ' pilihan ganda + ' + f.esai + ' esai · ±' + f.menit + ' menit</span></div></div></div>' +
      '<div class="asp-kepala-a"><button class="btn" data-aksi="layar">' + I('panelOpen') + 'Mode presentasi</button>' + (f.status === 'BUKA' ? '<button class="btn" data-aksi="tutup">' + I('lock') + 'Tutup formulir</button>' : '<button class="btn" data-aksi="buka">' + I('unlock') + 'Buka lagi</button>') + '</div></div>';
    var tabs = '<div class="chips asp-tab">' + Asp.TAB.map(function (t) { return '<button class="chip' + (t[0] === tab ? ' aktif' : '') + '" data-tab="' + t[0] + '">' + I(t[2], 'kecil') + t[1] + (t[0] === 'jawaban' ? ' <span class="n">' + f.jumlah + '</span>' : '') + '</button>'; }).join('') + '</div>';
    var isi = '';
    if (tab === 'pantau') {
      var o = { tautan: tautan };
      isi = Asp.papanHtml(h[2], o) + (f.status === 'BUKA' && h[2].total ? '<div class="asp-ajak"><div><b>Pengisian sudah cukup?</b><span>Tutup formulir lalu tampilkan kesimpulan otomatis di layar.</span></div><button class="btn utama" data-aksi="selesai">' + I('target') + 'Tutup & lihat kesimpulan</button></div>' : '');
      ctx.nanti(function () { Asp.pasangQrPapan(o); Asp.pantau(f.id, o); });
    } else if (tab === 'kesimpulan') {
      var k = h[2];
      isi = '<div class="asp-kes-alat"><span class="redup kecil">' + (f.status === 'BUKA' ? I('activity', 'kecil') + ' Formulir masih terbuka; kesimpulan ikut berubah saat jawaban bertambah.' : I('lock', 'kecil') + ' Formulir ditutup ' + e(f.diperbarui ? String(f.diperbarui).slice(0, 16) : '') + '.') + '</span>' +
        '<div class="kanan baris"><button class="btn k" data-aksi="segar">' + I('refresh', 'kecil') + 'Segarkan</button><button class="btn k" data-aksi="salin-kes">' + I('fileText', 'kecil') + 'Salin ringkasan</button><button class="btn k" data-aksi="cetak-kes">' + I('printer', 'kecil') + 'Cetak / PDF</button><button class="btn utama k" data-aksi="layar-kes">' + I('panelOpen', 'kecil') + 'Presentasikan</button></div></div>' + Asp.kesimpulanHtml(k);
      ctx.aksi('segar', function () { Q('asp.kesimpulan', { id: f.id }, { paksa: true }).then(function () { Router.tampilkan({ diam: true, tetapGulir: true }); }); });
      ctx.aksi('salin-kes', function () { var t = Asp.teksRingkas(k); try { navigator.clipboard.writeText(t).then(function () { UI.toast('sukses', 'Ringkasan disalin', 'Tempel ke WhatsApp, laporan, atau notulen.'); }, function () { UI.alert({ judul: 'Salin manual', teks: t }); }); } catch (x) { UI.alert({ judul: 'Salin manual', teks: t }); } });
      ctx.aksi('cetak-kes', function () { Asp.cetak(k); });
      ctx.aksi('layar-kes', function () { Asp.panggung.buka(f, 'kesimpulan'); });
    } else if (tab === 'jawaban') {
      var j = h[2], cari = String(st.cari || '').toLowerCase();
      var rows = j.rows.filter(function (r) { return !cari || (r.nama + ' ' + r.instansi + ' ' + r.singkatan + ' ' + r.jabatan).toLowerCase().indexOf(cari) >= 0; });
      isi = '<div class="kartu" style="padding:0;overflow:hidden"><div class="kartu-h" style="padding:16px 18px 0"><div><h3>' + j.rows.length + ' jawaban</h3><div class="sub">Nama peserta hanya terlihat di sini (tidak di layar presentasi).</div></div><div class="kanan baris"><input class="input k" type="search" placeholder="Cari nama atau instansi" value="' + e(st.cari || '') + '" data-cari style="width:220px"><button class="btn k" data-aksi="excel">' + I('download', 'kecil') + 'Excel</button></div></div>' +
        (rows.length ? '<div class="tabel-wrap" style="box-shadow:none;border-radius:0"><table class="tabel kartu-hp"><thead><tr><th>Waktu</th><th>Nama</th><th>Instansi</th><th>Jabatan</th><th></th></tr></thead><tbody>' + (st._hl = Hal.potong(rows, st)).rows.map(function (r) {
          return '<tr><td data-l="Waktu" class="nowrap">' + e(String(r.waktu).slice(11, 16)) + (r.diubah ? '<div class="kecil redup">diubah ' + e(String(r.diubah).slice(11, 16)) + '</div>' : '') + '</td><td data-l="Nama"><b>' + e(r.nama) + '</b></td><td data-l="Instansi">' + e(r.singkatan) + (r.grup === 'KEC' ? ' <span class="pill k p-mint">Kecamatan</span>' : r.grup === 'LAIN' ? ' <span class="pill k">' + e(r.kel || 'Lainnya') + '</span>' : '') + '</td><td data-l="Jabatan" class="kecil">' + e(r.jabatan || '-') + '</td>' +
            '<td class="aksi-sel"><button class="btn k" data-lihat="' + r.id + '">' + I('eye', 'kecil') + 'Lihat</button><button class="btn hantu ikon k" data-hapus="' + r.id + '" title="Hapus jawaban (mis. isian uji coba)">' + I('trash') + '</button></td></tr>';
        }).join('') + '</tbody></table></div><div style="padding:0 16px">' + Hal.kaki(st._hl, 'jawaban') + '</div>' : UI.kosong('data', cari ? 'Tidak ada yang cocok' : 'Belum ada jawaban', cari ? '' : 'Tampilkan QR agar peserta mulai mengisi.')) + '</div>';
      Hal.pasang(ctx, st);
      ctx.on('input', '[data-cari]', debounce(function (ev, x) { st.cari = x.value; st.hal = 1; Router.tampilkan({ diam: true, tetapGulir: true }); var c = $('[data-cari]'); if (c) { c.focus(); c.setSelectionRange(c.value.length, c.value.length); } }, 250));
      ctx.aksi('excel', function () { Asp.excel(j); });
      ctx.on('click', '[data-lihat]', function (ev, b) {
        var r = j.rows.filter(function (x) { return x.id === b.dataset.lihat; })[0]; if (!r) return;
        UI.modal({ judul: r.nama, ikon: 'user', lebar: true, isi: '<p class="redup" style="margin:0 0 12px">' + e(r.instansi) + (r.kel ? ' · ' + e(r.kel) : '') + (r.jabatan ? ' · ' + e(r.jabatan) : '') + ' · ' + e(r.waktu) + '</p><div class="asp-lihat">' + j.soal.map(function (q) { var v = r.j[q.id]; return '<div><span class="asp-no">' + q.no + '</span><div><div class="kecil redup">' + e(q.teks) + '</div><b>' + e(Asp.teksJawab(q, r.j) || '–') + '</b></div></div>'; }).join('') + '</div>' });
      });
      ctx.on('click', '[data-hapus]', function (ev, b) {
        var r = j.rows.filter(function (x) { return x.id === b.dataset.hapus; })[0];
        UI.konfirmasi({ judul: 'Hapus jawaban ' + r.nama + '?', teks: 'Jawaban tidak dihitung lagi di pantauan dan kesimpulan. Gunakan untuk isian uji coba atau ganda.', ya: 'Hapus', bahaya: true }).then(function (ya) { if (ya) simpan('asp.hapusJawaban', { id: r.id }, { sukses: 'Jawaban dihapus' }).catch(function () { }); });
      });
    } else if (tab === 'susun') {
      if (!st.draf || st.draf.id !== f.id) { st.draf = Asp.ed.salin(f); st.ubah = false; }
      isi = '<div data-ed-wadah>' + Asp.ed.html(st, f.jumlah) + '</div>';
      Asp.ed.pasang(ctx, st, f.jumlah);
    } else if (tab === 'bagikan') {
      isi = '<div class="asp-bagi"><div class="kartu asp-bagi-qr"><div class="qr-gambar' + (f.status === 'BUKA' ? '' : ' mati') + '" data-qr-besar><div class="sk" style="height:100%;width:100%"></div></div>' +
        '<div class="qr-link"><code>' + e(tautan) + '</code><button class="btn hantu ikon k" data-aksi="salin" data-tip="Salin tautan">' + I('fileText') + '</button></div>' +
        '<div class="baris qr-aksi"><button class="btn utama" data-aksi="poster">' + I('printer') + 'Cetak poster</button><button class="btn" data-aksi="png">' + I('download') + 'Unduh PNG</button><a class="btn" href="' + e(tautan) + '" target="_blank" rel="noopener">' + I('external') + 'Buka formulir</a></div></div>' +
        '<div class="kolom"><div class="kartu"><div class="kartu-h"><h3>Cara membagikan</h3></div><ol class="asp-cara"><li><b>Tampilkan di layar.</b> Tekan Mode presentasi: QR besar muncul berdampingan dengan statistik langsung.</li><li><b>Cetak poster</b> untuk meja registrasi, atau unduh PNG untuk slide paparan (mis. kotak "Tempel kode QR").</li><li><b>Kirim tautan</b> lewat grup WhatsApp pengelola data bila peserta mengikuti daring.</li></ol></div>' +
        '<div class="kartu"><div class="kartu-h"><h3>Pengaturan formulir</h3></div><div class="baris">' + (f.status === 'BUKA' ? '<button class="btn" data-aksi="tutup">' + I('lock') + 'Tutup formulir</button>' : '<button class="btn" data-aksi="buka">' + I('unlock') + 'Buka lagi</button>') +
        '<button class="btn" data-aksi="qrbaru">' + I('refresh') + 'QR baru</button><button class="btn hantu" data-aksi="arsip" style="color:#991B1B">' + I('trash') + 'Hapus formulir</button></div><p class="redup kecil" style="margin:10px 0 0">QR baru membuat tautan lama tidak berlaku. Hapus formulir menyembunyikan formulir beserta jawabannya dari daftar.</p></div></div></div>';
      ctx.nanti(function (el) { var w = $('[data-qr-besar]', el); Asp.qr(tautan).then(function (svg) { if (w) w.innerHTML = svg; }, function () { if (w) w.innerHTML = '<p class="redup kecil">QR gagal dibuat. Gunakan tautan.</p>'; }); });
    }
    var pindah = function (aksi) { if (st.ubah && tab === 'susun') return UI.konfirmasi({ judul: 'Tinggalkan perubahan?', teks: 'Perubahan formulir yang belum disimpan akan hilang.', ya: 'Tinggalkan' }).then(function (ya) { if (ya) { st.ubah = false; st.draf = null; aksi(); } }); aksi(); };
    ctx.on('click', '[data-tab]', function (ev, b) { pindah(function () { st.tab = b.dataset.tab; Router.tampilkan({ diam: true, tetapGulir: true }); }); });
    ctx.on('click', '[data-form]', function (ev, b) { pindah(function () { st.id = b.dataset.form; st.draf = null; Router.tampilkan({ diam: true }); }); });
    ctx.aksi('baru', Asp.formBaru);
    ctx.aksi('layar', function () { Asp.panggung.buka(f, 'pantau'); });
    var status = function (aksi, judul, teks, lanjut) { UI.konfirmasi({ judul: judul, teks: teks, jenis: 'peringatan', ya: 'Lanjutkan' }).then(function (ya) { if (ya) simpan('asp.status', { id: f.id, aksi: aksi }, { sukses: 'Formulir diperbarui', teks: '', render: !lanjut }).then(lanjut || function () { }, function () { }); }); };
    ctx.aksi('tutup', function () { status('TUTUP', 'Tutup formulir?', 'Peserta tidak bisa mengirim atau mengubah jawaban lagi. Bisa dibuka kembali.'); });
    ctx.aksi('buka', function () { status('BUKA', 'Buka formulir lagi?', 'Peserta bisa kembali mengirim jawaban lewat QR yang sama.'); });
    ctx.aksi('selesai', function () { status('TUTUP', 'Tutup formulir & lihat kesimpulan?', 'Peserta tidak bisa mengirim jawaban lagi. Kesimpulan disusun dari ' + h[2].total + ' jawaban.', function () { st.tab = 'kesimpulan'; Router.tampilkan({ diam: true }); }); });
    ctx.aksi('qrbaru', function () { status('QR_BARU', 'Ganti QR?', 'QR dan tautan lama langsung tidak berlaku. Cetak ulang poster setelah ini.'); });
    ctx.aksi('arsip', function () { UI.konfirmasi({ judul: 'Hapus formulir "' + f.judul + '"?', teks: 'Formulir dan ' + f.jumlah + ' jawabannya disembunyikan dari daftar. QR langsung tidak berlaku.', ya: 'Hapus', bahaya: true }).then(function (ya) { if (ya) simpan('asp.status', { id: f.id, aksi: 'ARSIP' }, { sukses: 'Formulir dihapus', render: false }).then(function () { st.id = ''; st.tab = 'pantau'; Router.tampilkan({ diam: true }); }, function () { }); }); });
    ctx.aksi('salin', function () { try { navigator.clipboard.writeText(tautan).then(function () { UI.toast('sukses', 'Tautan disalin', ''); }); } catch (x) { UI.toast('info', 'Salin manual', tautan); } });
    ctx.aksi('poster', function () { Asp.qr(tautan).then(function (svg) { Asp.poster(f, svg); }); });
    ctx.aksi('png', function () {
      Asp.qr(tautan).then(function (svg) {
        var img = new Image(), url = URL.createObjectURL(new Blob([svg.indexOf('xmlns=') < 0 ? svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"') : svg], { type: 'image/svg+xml' }));
        img.onload = function () { var c = document.createElement('canvas'), n = 1200; c.width = n; c.height = n; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, n, n); URL.revokeObjectURL(url);
          var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'QR-Aspirasi.png'; document.body.appendChild(a); a.click(); a.remove(); UI.toast('sukses', 'QR diunduh', 'QR-Aspirasi.png (1200 × 1200)'); };
        img.src = url;
      });
    });
    return '<div class="asp">' + pilih + kepala + tabs + '<div class="asp-isi-tab">' + isi + '</div></div>';
  }
});

/* ================= FORMULIR PUBLIK (dari QR) ================= */
var AspIsi = {
  perangkat: function () { var p = bacaLokal('sipandu_perangkat'); if (!p || !/^[A-Za-z0-9-]{8,64}$/.test(p)) { p = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); simpanLokal('sipandu_perangkat', p); } return p; },
  render: function (ctx, d) {
    var t = ctx.args[0] || '', KUNCI = 'sipandu_asp_' + d.form.id, st = bacaLokal(KUNCI) || { langkah: 0, id: {}, j: {} };
    var soalSemua = [], no = 0; d.bagian.forEach(function (b, i) { b.soal.forEach(function (q) { no++; q.no = no; q.b = i; soalSemua.push(q); }); });
    var simpanSt = function () { simpanLokal(KUNCI, st); };
    var P = d.peserta || { instansi: 'OPD', daftar: [], kelompok: [], labelInstansi: '' }, labelInst = P.labelInstansi || 'Nama instansi';
    var dipilih = function (q) { var v = st.j[q.id]; return v === undefined || v === null || v === '' ? [] : (Array.isArray(v) ? v : [v]).map(Number); };
    var pakaiLain = function (q) { return (q.lain || []).some(function (i) { return dipilih(q).indexOf(i) >= 0; }); };
    var terjawab = function (q) { if (q.jenis === 'ESAI') return String(st.j[q.id] || '').trim().length >= 3; return dipilih(q).length > 0 && (!pakaiLain(q) || String(st.j[q.id + '_l'] || '').trim().length >= 2); };
    var opsiInst = d.instansi.filter(function (o) { return !o.kec; }).sort(function (a, b) { return a.nama.localeCompare(b.nama); }).map(function (o) { return { v: o.kode, l: o.nama, sub: o.singkatan !== o.nama ? o.singkatan : '', cari: o.singkatan + ' ' + o.kode }; })
      .concat(d.instansi.filter(function (o) { return o.kec; }).map(function (o) { return { v: o.kode, l: o.nama, sub: 'Kecamatan', cari: 'kec ' + o.singkatan }; }))
      .concat([{ v: 'LAINNYA', l: 'Instansi lain', sub: 'BPS, instansi vertikal, dll.', cari: 'lain bps vertikal' }]);
    if (P.instansi === 'DAFTAR') opsiInst = P.daftar.map(function (n) { return { v: n, l: n, sub: '', cari: n }; }).concat([{ v: 'LAINNYA', l: 'Lainnya', sub: 'Tidak ada di daftar', cari: 'lain' }]);
    var B = d.bagian.length, wadah;
    var kemajuan = function () { var wj = soalSemua.filter(function (q) { return q.wajib; }), n = wj.filter(terjawab).length; return wj.length ? Math.round(n / wj.length * 100) : 0; };
    var kepala = function () {
      return '<header class="aspi-h"><div class="aspi-h-in"><div class="aspi-merk"><span class="aspi-logo">' + I('megaphone') + '</span><span>SIPANDU · ' + e(d.penyelenggara || 'Diskominfo Kabupaten Kediri') + '</span></div>' +
        '<h1>' + e(d.form.judul) + '</h1>' + (d.form.deskripsi ? '<p>' + e(d.form.deskripsi) + '</p>' : '') +
        '<div class="aspi-fakta"><span>' + I('clock', 'kecil') + '±' + d.form.menit + ' menit</span><span>' + I('list', 'kecil') + soalSemua.length + ' soal</span><span>' + I('lock', 'kecil') + 'Tanpa login</span></div></div></header>';
    };
    var progres = function () {
      var p = kemajuan();
      return '<div class="aspi-prog"><div class="aspi-prog-in"><div class="aspi-langkah">' + ['Identitas'].concat(d.bagian.map(function (b) { return b.judul; })).map(function (l, i) { return '<span class="' + (i === st.langkah ? 'kini' : i < st.langkah ? 'lewat' : '') + '" title="' + e(l) + '"></span>'; }).join('') + '</div>' +
        '<div class="aspi-prog-t"><b>' + (st.langkah === 0 ? 'Identitas' : 'Bagian ' + st.langkah + ' dari ' + B) + '</b><span data-persen>' + p + '% terjawab</span></div><div class="aspi-prog-bar"><i data-prog style="width:' + p + '%"></i></div></div></div>';
    };
    var langkahIdentitas = function () {
      var inst = P.instansi === 'BEBAS' ? F.input('instansi_lain', labelInst, st.id.instansi_lain || '', { wajib: true, ph: 'Tulis nama lengkap perusahaan / instansi', auto: 'organization' })
        : F.cari('opd', P.instansi === 'DAFTAR' ? labelInst : 'Instansi', st.id.opd || '', opsiInst, { wajib: true, ph: P.instansi === 'DAFTAR' ? 'Ketik untuk mencari' : 'Ketik nama instansi atau kecamatan' }) +
          '<div data-lain' + (st.id.opd === 'LAINNYA' ? '' : ' hidden') + '>' + F.input('instansi_lain', labelInst, st.id.opd === 'LAINNYA' ? st.id.instansi_lain || '' : '', { wajib: true, ph: P.instansi === 'DAFTAR' ? 'Tulis nama perusahaan / instansi' : 'mis. BPS Kabupaten Kediri' }) + '</div>';
      var kel = P.kelompok && P.kelompok.length ? '<div class="field"><label>Kelompok <span style="color:#DC2626">*</span></label><div class="aspi-kel" role="radiogroup">' + P.kelompok.map(function (k) { return '<label class="aspi-kel-o' + (st.id.kelompok === k ? ' pilih' : '') + '"><input type="radio" name="kelompok" value="' + e(k) + '"' + (st.id.kelompok === k ? ' checked' : '') + '>' + e(k) + '</label>'; }).join('') + '</div></div>' : '';
      return '<section class="aspi-kartu"><h2>Kenalan dulu</h2><p class="aspi-sub">Nama Anda <b>tidak ditampilkan</b> di layar presentasi. Data ini hanya dipakai panitia untuk merekap per instansi.</p>' +
        '<form class="form" id="f-aspi" novalidate>' + inst + kel +
        F.input('nama', 'Nama lengkap', st.id.nama || '', { wajib: true, ph: 'Nama Anda', auto: 'name' }) +
        F.input('jabatan', 'Jabatan / peran', st.id.jabatan || '', { ph: P.instansi === 'OPD' ? 'mis. Pengelola Data, Walidata Pendukung (opsional)' : 'mis. Manajer CSR (opsional)' }) + '</form></section>';
    };
    var langkahBagian = function (i) {
      var b = d.bagian[i];
      return '<section class="aspi-bag"><div class="aspi-bag-h"><span>Bagian ' + (i + 1) + ' · Soal ' + b.soal[0].no + (b.soal.length > 1 ? '–' + b.soal[b.soal.length - 1].no : '') + '</span><h2>' + e(b.judul) + '</h2>' +
        (b.kriteria && b.kriteria.length ? '<div class="aspi-krit">' + b.kriteria.map(function (k) { return '<span>' + e(k) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
        b.soal.map(function (q) {
          var ok = terjawab(q);
          return '<div class="aspi-q' + (ok ? ' ok' : '') + '" data-q="' + q.id + '" id="q-' + q.id + '"><div class="aspi-q-h"><span class="aspi-no">' + q.no + '</span><div><b>' + e(q.teks) + (q.wajib ? '' : ' <small>(opsional)</small>') + '</b>' + (q.bantu ? '<span>' + e(q.bantu) + '</span>' : '') + '</div></div>' +
            (q.jenis !== 'ESAI' ? '<div class="aspi-opsi' + (q.jenis === 'CENTANG' ? ' centang' : '') + '" role="' + (q.jenis === 'CENTANG' ? 'group' : 'radiogroup') + '">' + q.opsi.map(function (x, m) {
              var on = dipilih(q).indexOf(m) >= 0;
              return '<label class="aspi-o' + (on ? ' pilih' : '') + '"><input type="' + (q.jenis === 'CENTANG' ? 'checkbox' : 'radio') + '" name="' + q.id + '" value="' + m + '"' + (on ? ' checked' : '') + '><span class="aspi-o-b">' + (q.jenis === 'CENTANG' ? '' : String.fromCharCode(65 + m)) + '</span><span class="aspi-o-t">' + e(x) + '</span>' + I('check', 'kecil') + '</label>';
            }).join('') + '</div>' + ((q.lain || []).length ? '<div class="aspi-lain" data-lain-box="' + q.id + '"' + (pakaiLain(q) ? '' : ' hidden') + '><input class="input" maxlength="160" data-lain-q="' + q.id + '" value="' + e(st.j[q.id + '_l'] || '') + '" placeholder="Sebutkan lainnya…"></div>' : '') :
              '<div class="aspi-esai"><textarea class="textarea" rows="4" maxlength="2000" data-esai="' + q.id + '" placeholder="Tulis jawaban Anda…">' + e(st.j[q.id] || '') + '</textarea><span class="aspi-hitung" data-hitung="' + q.id + '">' + String(st.j[q.id] || '').length + '/2000</span></div>') +
            '<div class="aspi-q-err">Soal ini belum dijawab.</div></div>';
        }).join('') + '</section>';
    };
    var selesai = function () {
      return '<section class="aspi-kartu aspi-selesai"><div class="aspi-centang">' + I('checkCircle') + '</div><h2>Terima kasih, ' + e(String(st.id.nama || '').split(' ')[0]) + '!</h2><p>Aspirasi Anda untuk <b>' + e(st.namaInst || '') + '</b> sudah tercatat dan langsung masuk ke statistik di layar.</p>' +
        (d.form.terbuka ? '<div class="aspi-selesai-a"><button class="btn l blok" data-aspi="ubah">' + I('pencil') + 'Ubah jawaban saya</button><button class="btn hantu blok" data-aspi="lain">Isi untuk orang lain di HP ini</button></div>' : '') + '</section>';
    };
    var kaki = function () {
      if (st.langkah === 'selesai') return '';
      var akhir = st.langkah === B;
      return '<div class="aspi-kaki"><div class="aspi-kaki-in">' + (st.langkah > 0 ? '<button class="btn l" data-aspi="kembali">' + I('chevL') + 'Kembali</button>' : '<span></span>') +
        '<button class="btn utama l" data-aspi="' + (akhir ? 'kirim' : 'lanjut') + '">' + (akhir ? I('send') + 'Kirim jawaban' : (st.langkah === 0 ? 'Mulai mengisi' : 'Lanjut') + I('chevR')) + '</button></div></div>';
    };
    var gambar = function (gulir) {
      if (!wadah) return;
      var isi = st.langkah === 'selesai' ? selesai() : st.langkah === 0 ? langkahIdentitas() : langkahBagian(st.langkah - 1);
      wadah.innerHTML = (st.langkah === 'selesai' ? '' : progres()) + '<main class="aspi-isi">' + isi + '<p class="aspi-catatan">' + I('lock', 'kecil') + 'Draf tersimpan otomatis di HP ini sampai Anda menekan Kirim.</p></main>' + kaki();
      if (gulir !== false) window.scrollTo({ top: st.langkah === 0 || st.langkah === 'selesai' ? 0 : Math.max(0, ($('.aspi-prog', wadah) || wadah).offsetTop - 0), behavior: 'smooth' });
    };
    var perbaruiProgres = function () { var p = kemajuan(), b = $('[data-prog]', wadah), s = $('[data-persen]', wadah); if (b) b.style.width = p + '%'; if (s) s.textContent = p + '% terjawab'; };
    var bacaIdentitas = function () { var fm = $('#f-aspi', wadah); if (!fm) return; var v = UI.bacaForm(fm); st.id = { opd: P.instansi === 'BEBAS' ? 'LAINNYA' : v.opd, instansi_lain: v.instansi_lain || '', nama: v.nama, jabatan: v.jabatan, kelompok: v.kelompok || '' }; simpanSt(); return fm; };
    var namaInstansi = function () { return P.instansi === 'OPD' || st.id.opd === 'LAINNYA' ? st.id.instansi_lain : st.id.opd; };
    var cekLangkah = function () {
      if (st.langkah === 0) {
        var fm = bacaIdentitas(), f = {};
        if (!st.id.opd) f.opd = 'Pilih instansi Anda.'; if (st.id.opd === 'LAINNYA' && st.id.instansi_lain.length < (P.instansi === 'OPD' ? 3 : 2)) f.instansi_lain = 'Tulis nama ' + (P.instansi === 'OPD' ? 'instansi' : labelInst.toLowerCase()) + '.';
        if (P.kelompok && P.kelompok.length && !st.id.kelompok) f.kelompok = 'Pilih kelompok.'; if (String(st.id.nama || '').length < 3) f.nama = 'Tulis nama Anda.';
        if (Object.keys(f).length) { UI.tandaiGalat(fm, f); return false; } return true;
      }
      var kurang = d.bagian[st.langkah - 1].soal.filter(function (q) { return q.wajib && !terjawab(q); });
      $$('.aspi-q', wadah).forEach(function (x) { x.classList.remove('kurang'); });
      if (!kurang.length) return true;
      kurang.forEach(function (q) { var x = $('[data-q="' + q.id + '"]', wadah); if (x) x.classList.add('kurang'); });
      var p = $('[data-q="' + kurang[0].id + '"]', wadah); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'center' });
      UI.toast('peringatan', kurang.length === 1 ? 'Soal ' + kurang[0].no + ' belum dijawab' : kurang.length + ' soal belum dijawab', 'Soal nomor ' + kurang.map(function (q) { return q.no; }).join(', '));
      return false;
    };
    var kirim = function (b) {
      b.disabled = true; b.innerHTML = '<span class="putar" style="width:18px;height:18px;border-width:2px"></span> Mengirim…';
      var inst = d.instansi.filter(function (o) { return o.kode === st.id.opd; })[0];
      var jw = {}; soalSemua.forEach(function (q) { if (st.j[q.id] !== undefined) jw[q.id] = st.j[q.id]; if (pakaiLain(q)) jw[q.id + '_l'] = st.j[q.id + '_l']; });
      API.panggil('asp.isi', { t: t, nama: st.id.nama, opd: P.instansi === 'OPD' ? st.id.opd : 'LAINNYA', instansi_lain: P.instansi === 'OPD' ? st.id.instansi_lain : namaInstansi(), kelompok: st.id.kelompok || '', jabatan: st.id.jabatan, jawaban: jw, perangkat: AspIsi.perangkat() }).then(function (r) {
        st.langkah = 'selesai'; st.ref = r.ref; st.namaInst = P.instansi !== 'OPD' ? namaInstansi() : st.id.opd === 'LAINNYA' ? st.id.instansi_lain : inst ? inst.nama : ''; simpanSt(); gambar();
      }, function (er) {
        b.disabled = false; b.innerHTML = I('send') + 'Kirim jawaban';
        if (er.fields && (er.fields.opd || er.fields.nama || er.fields.instansi_lain || er.fields.kelompok)) { st.langkah = 0; gambar(); var fm = $('#f-aspi', wadah); if (fm) UI.tandaiGalat(fm, er.fields); }
        UI.galat(er);
      });
    };
    ctx.nanti(function (el) {
      wadah = $('[data-aspi-wadah]', el); if (!d.form.terbuka && st.langkah !== 'selesai') return;
      gambar(false);
      el.addEventListener('change', function (ev) {
        var x = ev.target;
        if (x.name === 'opd' && x.type === 'hidden') { var l = $('[data-lain]', el); if (l) l.hidden = x.value !== 'LAINNYA'; bacaIdentitas(); return; }
        if (x.name === 'kelompok' && x.closest('#f-aspi')) { $$('.aspi-kel-o', el).forEach(function (o) { o.classList.toggle('pilih', o.contains(x)); }); bacaIdentitas(); var fk = x.closest('.field'); if (fk) { fk.classList.remove('salah'); var er0 = fk.querySelector('.err'); if (er0) er0.remove(); } return; }
        if (x.closest('#f-aspi')) return;
        if (x.type === 'checkbox' && x.closest('.aspi-q')) {
          var qc = x.closest('.aspi-q'), qd = soalSemua.filter(function (z) { return z.id === x.name; })[0];
          st.j[x.name] = $$('input[type=checkbox]', qc).filter(function (c) { return c.checked; }).map(function (c) { return Number(c.value); }); simpanSt();
          $$('.aspi-o', qc).forEach(function (o) { o.classList.toggle('pilih', $('input', o).checked); });
          var lb = $('[data-lain-box]', qc); if (lb) { lb.hidden = !pakaiLain(qd); if (!lb.hidden && x.checked && (qd.lain || []).indexOf(Number(x.value)) >= 0) $('input', lb).focus(); }
          qc.classList.toggle('ok', terjawab(qd)); if (terjawab(qd)) qc.classList.remove('kurang'); perbaruiProgres(); return;
        }
        if (x.type === 'radio') {
          st.j[x.name] = Number(x.value); simpanSt();
          var q = x.closest('.aspi-q'), qr = soalSemua.filter(function (z) { return z.id === x.name; })[0]; $$('.aspi-o', q).forEach(function (o) { o.classList.toggle('pilih', o.contains(x)); });
          var lb2 = $('[data-lain-box]', q); if (lb2) lb2.hidden = !pakaiLain(qr);
          q.classList.toggle('ok', terjawab(qr)); if (!terjawab(qr)) { if (lb2 && !lb2.hidden) $('input', lb2).focus(); perbaruiProgres(); return; }
          q.classList.remove('kurang'); perbaruiProgres();
          var semua = $$('.aspi-q', wadah), i = semua.indexOf(q), lanjut = semua.slice(i + 1).filter(function (z) { return !z.classList.contains('ok'); })[0];
          setTimeout(function () { (lanjut || $('.aspi-kaki .btn.utama', wadah)).scrollIntoView({ behavior: 'smooth', block: lanjut ? 'center' : 'end' }); }, 280);
        }
      });
      el.addEventListener('input', function (ev) {
        var x = ev.target;
        if (x.dataset.esai) { st.j[x.dataset.esai] = x.value; simpanSt(); var h2 = $('[data-hitung="' + x.dataset.esai + '"]', wadah); if (h2) h2.textContent = x.value.length + '/2000'; x.style.height = 'auto'; x.style.height = Math.min(420, x.scrollHeight + 2) + 'px'; var q = x.closest('.aspi-q'); q.classList.toggle('ok', x.value.trim().length >= 3); if (x.value.trim().length >= 3) q.classList.remove('kurang'); perbaruiProgres(); }
        else if (x.dataset.lainQ) { st.j[x.dataset.lainQ + '_l'] = x.value; simpanSt(); var ql = x.closest('.aspi-q'), qq = soalSemua.filter(function (z) { return z.id === x.dataset.lainQ; })[0]; ql.classList.toggle('ok', terjawab(qq)); if (terjawab(qq)) ql.classList.remove('kurang'); perbaruiProgres(); }
        else if (x.closest('#f-aspi')) bacaIdentitas();
      });
      el.addEventListener('submit', function (ev) { ev.preventDefault(); });
      el.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-aspi]'); if (!b) return; var a = b.dataset.aspi;
        if (a === 'lanjut') { if (cekLangkah()) { st.langkah++; simpanSt(); gambar(); } }
        else if (a === 'kembali') { if (st.langkah === 0) return; if (st.langkah > 0) { st.langkah--; simpanSt(); gambar(); } }
        else if (a === 'kirim') { if (!cekLangkah()) return; var kosong = soalSemua.filter(function (q) { return q.wajib && !terjawab(q); }); if (kosong.length) { st.langkah = kosong[0].b + 1; gambar(); setTimeout(cekLangkah, 400); return; } kirim(b); }
        else if (a === 'ubah') { st.langkah = 1; simpanSt(); gambar(); }
        else if (a === 'lain') { st = { langkah: 0, id: {}, j: {} }; simpanLokal('sipandu_perangkat', ''); AspIsi.perangkat(); simpanSt(); gambar(); }
      });
    });
    var tutupHtml = !d.form.terbuka && st.langkah !== 'selesai' ? '<main class="aspi-isi"><section class="aspi-kartu aspi-selesai"><div class="aspi-centang tutup">' + I('lock') + '</div><h2>Formulir sudah ditutup</h2><p>Terima kasih atas perhatian Anda. Hasil penjaringan aspirasi sedang dipaparkan panitia.</p></section></main>' : '';
    return '<div class="aspi">' + kepala() + '<div data-aspi-wadah>' + tutupHtml + '</div><footer class="aspi-f">© ' + new Date().getFullYear() + ' Dinas Komunikasi dan Informatika Kabupaten Kediri · SIPANDU</footer></div>';
  }
};
Router.daftar('aspirasi-isi', {
  publik: true, judul: 'Penjaringan Aspirasi',
  muat: function (q, r) { return [['asp.form', { t: r.args[0] || '' }, { ttl: 15000 }]]; },
  render: function (ctx, h) { document.title = h[0].form.judul + ' · SIPANDU'; return AspIsi.render(ctx, h[0]); }
});
