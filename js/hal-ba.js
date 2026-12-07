/* hal-ba.js — Berita Acara Desk (draf, syarat finalisasi, finalisasi → PDF + WhatsApp) dan Laporan (grafik, rekap, ekspor). */
'use strict';

/* =============== BERITA ACARA */
function barisTl(t) {
  t = t || {};
  return '<div class="grid tl-baris" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) 150px 40px;gap:8px;align-items:center">' +
    '<input class="input" data-tl="aksi" placeholder="Tindak lanjut" value="' + e(t.aksi || '') + '"><input class="input" data-tl="pj" placeholder="Penanggung jawab" value="' + e(t.pj || '') + '">' +
    '<input class="input" data-tl="tenggat" type="date" value="' + e(t.tenggat || '') + '"><button type="button" class="btn hantu ikon k" data-hapus-tl aria-label="Hapus baris">' + I('x') + '</button></div>';
}
function urlCekBA(ba) { return ba && ba.kode_cek ? location.origin + location.pathname.replace(/index\.html$/, '') + '#/cek/' + ba.id + '/' + ba.kode_cek : ''; }

Router.daftar('ba', {
  judul: 'Berita Acara Desk', sub: function () { var o = Sesi.opdObj(Sesi.me.peran === 'OPD' ? Sesi.me.kode_opd : Sesi.opd); return o ? e(o.nama) : ''; },
  label: 'Berita Acara Desk', opdWajib: true, tanpaCari: true, kerangka: 'dash',
  muat: function () { return [['ba.get', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], ba = d.ba, pic = Sesi.peran('SUPER_ADMIN PIC'), final = ba && ba.status === 'FINAL', bisaEdit = pic && !final;
    var isi = final && ba.ringkasan ? ba.ringkasan : d.isi, dt = isi.data, kk = isi.kak, c = d.cek;
    var status = ba ? ba.status : 'BELUM';
    var kepala = '<div class="kartu"><div class="kartu-h" style="margin:0"><div class="chip-ikon ' + (final ? 'mint' : 'peach') + '">' + I(final ? 'shield' : 'fileText') + '</div><div style="flex:1;min-width:220px"><h3>' + (final ? 'Berita Acara Final' : ba ? 'Draf Berita Acara' : 'Berita Acara belum dibuat') + '</h3>' +
      '<div class="sub">' + (ba && ba.nomor ? 'Nomor <b>' + e(ba.nomor) + '</b> · ' : '') + (ba && ba.tanggal_desk ? 'Desk ' + e(tglPanjang(ba.tanggal_desk)) : 'Isi data desk lalu simpan draf') + (final ? ' · difinalkan ' + e(waktuLalu(ba.difinalkan)) : '') + '</div></div>' +
      '<div class="kanan">' + Label.ba(status) + '<button class="btn k" data-aksi="pratinjau">' + I('eye') + 'Pratinjau</button>' +
      (final && ba.url_pdf ? '<a class="btn k" href="' + e(ba.url_pdf) + '" target="_blank" rel="noopener">' + I('download') + 'Unduh PDF</a>' : '') +
      (final && !ba.url_pdf ? (DEMO ? '<span class="pill p-sky" title="Di mode demo PDF dibuat lewat Pratinjau → Simpan PDF">' + I('info') + 'PDF Drive aktif setelah backend terpasang</span>' : '<button class="btn hantu k" data-aksi="cek-pdf">' + I('refresh') + 'PDF sedang dibuat…</button>') : '') +
      (bisaEdit && ba ? '<button class="btn utama k" data-aksi="final"' + (c.siap ? '' : ' disabled title="Lengkapi syarat finalisasi"') + '>' + I('send') + 'Finalkan & Kirim WA</button>' : '') +
      (pic && final ? '<button class="btn hantu k" data-aksi="buka">' + I('refresh') + 'Buka kembali</button>' : '') + '</div></div></div>';
    var syarat = [
      [c.belum === 0, 'Semua data dikonfirmasi', c.belum ? c.belum + ' data belum dikonfirmasi' : 'Lengkap', '#/data', 'BELUM'],
      [c.tanpaRilis === 0, 'Setiap data aktif punya jadwal rilis', c.tanpaRilis ? c.tanpaRilis + ' data belum berjadwal' : 'Lengkap', '#/data', 'TANPA_RILIS'],
      [c.menunggu === 0, 'Usulan perubahan sudah diverifikasi', c.menunggu ? c.menunggu + ' menunggu verifikasi' : 'Tuntas', '#/usulan', ''],
      [!!isi.romantikAda, 'Pertanyaan penyaring Romantik dijawab', isi.romantikAda ? (isi.romantikAda === 'YA' ? 'Ada pengumpulan data' : 'Tidak ada pengumpulan data') : 'Belum dijawab', '#/romantik', '']];
    var kartuSyarat = final ? '' : '<div class="kartu"><div class="kartu-h"><h3>Syarat Finalisasi</h3><span class="kanan pill ' + (c.siap ? 'p-hijau' : 'p-kuning') + '">' + syarat.filter(function (s) { return s[0]; }).length + ' / 4 terpenuhi</span></div><div style="display:grid;gap:4px">' +
      syarat.map(function (s) { return '<a href="' + s[3] + '" data-f-data="' + s[4] + '" class="baris" style="text-decoration:none;padding:9px 6px;border-radius:10px;flex-wrap:nowrap"><span class="chip-ikon k ' + (s[0] ? 'mint' : 'rose') + '">' + I(s[0] ? 'check' : 'x') + '</span><span style="flex:1"><b>' + s[1] + '</b><br><span class="redup kecil">' + s[2] + '</span></span>' + (s[0] ? '' : I('chevR', 'kecil')) + '</a>'; }).join('') + '</div></div>';
    var b = ba || {}, hp = d.pengelola.filter(function (p) { return p.adaHp; });
    var form = '<div class="kartu"><div class="kartu-h"><h3>Data Desk</h3>' + (bisaEdit ? '<button class="kanan btn utama k" data-aksi="simpan">' + I('save') + 'Simpan Draf</button>' : '') + '</div>' +
      '<form class="form" id="f-ba"><div class="grid g2" style="gap:14px">' + F.input('tanggal_desk', 'Tanggal desk', b.tanggal_desk || isoHari(), { tipe: 'date', mati: !bisaEdit, wajib: true }) +
      '<div class="field"><label>PIC SIPANDU</label><input class="input" value="' + e(b.pic_nama || d.saya.nama) + '" disabled></div>' +
      ((bisaEdit && (d.hadir || []).length) ? '<div class="field" style="grid-column:1/-1"><div class="lbl">Dari daftar hadir <span class="redup kecil">· klik untuk mengisi</span></div><div class="baris" style="gap:8px">' + d.hadir.map(function (h, i) { return '<button type="button" class="chip" data-aksi="pakai-hadir" data-i="' + i + '" title="' + e(h.sesi) + '">' + I('user', 'kecil') + e(h.nama) + ' <span class="redup kecil">' + (h.jenis === 'PERWAKILAN' ? 'perwakilan' : 'sendiri') + '</span></button>'; }).join('') + '</div></div>' : '') +
      F.input('perwakilan_nama', 'Nama perwakilan OPD yang hadir', b.perwakilan_nama || '', { mati: !bisaEdit, wajib: true }) + F.input('perwakilan_jabatan', 'Jabatan perwakilan', b.perwakilan_jabatan || '', { mati: !bisaEdit }) +
      F.input('perwakilan_hp', 'Nomor WhatsApp perwakilan', b.perwakilan_hp || '', { tipe: 'tel', mati: !bisaEdit, ph: '08…', tip: 'PDF final dikirim ke nomor ini dan ke pengelola data OPD.' }) + '</div>' +
      F.area('catatan', 'Catatan hasil desk', b.catatan || '', { mati: !bisaEdit, baris: 3 }) +
      '<div class="field"><div class="lbl">Tindak lanjut</div><div id="tl" style="display:grid;gap:8px">' + ((b.tindak_lanjut || []).length ? b.tindak_lanjut.map(barisTl).join('') : bisaEdit ? barisTl() : '<span class="redup kecil">Tidak ada.</span>') + '</div>' +
      (bisaEdit ? '<button type="button" class="btn hantu k" data-aksi="tambah-tl" style="justify-self:start">' + I('plus') + 'Tambah tindak lanjut</button>' : '') + '</div></form></div>';
    var tile = function (l, n, w) { return '<div class="tile ' + w + '"><b>' + (n || 0) + '</b><span class="kecil">' + l + '</span></div>'; };
    var ringkas = '<div class="kartu"><div class="kartu-h"><h3>Ringkasan Desk</h3><span class="kanan redup kecil">' + (final ? 'Dibekukan saat final' : 'Data langsung') + '</span></div>' +
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:10px">' + tile('Total data', dt.total, 'abu') + tile('Tetap', dt.TETAP, 'lavender') + tile('Baru', dt.BARU, 'mint') + tile('Diubah', dt.DIUBAH, 'peach') + tile('Dihapus', dt.DIHAPUS, 'rose') + tile('Belum', dt.BELUM, 'abu') + '</div>' +
      '<div class="baris" style="margin-top:14px;gap:8px"><b>KAK:</b> ' + kk.total + ' sub kegiatan ' + Label.lampu('HIJAU') + ' ' + kk.HIJAU + ' ' + Label.lampu('KUNING') + ' ' + kk.KUNING + ' ' + Label.lampu('MERAH') + ' ' + kk.MERAH + '</div>' +
      '<div class="baris" style="margin-top:8px"><b>Romantik:</b> ' + (isi.romantikAda === 'YA' ? (isi.romList || []).length + ' kegiatan pengumpulan data' : isi.romantikAda === 'TIDAK' ? 'tidak ada pengumpulan data sendiri' : '<span class="redup">belum dijawab</span>') + '</div></div>';
    var rinc = isi.rincian || [];
    var rincian = '<div class="kartu" style="padding:0;overflow:hidden"><div class="kartu-h" style="padding:20px 20px 0"><h3>Rincian Data Baru, Diubah & Dihapus</h3><span class="kanan pill">' + rinc.length + ' baris</span></div>' +
      (rinc.length ? '<div style="overflow-x:auto"><table class="tabel kartu-hp"><thead><tr><th>No</th><th>Nama data</th><th>Status</th><th>Usulan / alasan</th><th>Rilis</th></tr></thead><tbody>' + rinc.map(function (r) {
        return '<tr><td class="redup" data-l="No">' + e(r.no) + '</td><td><span class="' + (r.status === 'DIHAPUS' ? 'coret' : '') + '">' + e(r.nama) + '</span></td><td data-l="Status">' + Label.status(r.status, r.verifikasi) + '</td><td class="kecil">' + (r.nama_usulan ? '<b>' + e(r.nama_usulan) + '</b><br>' : '') + e(r.alasan) + '</td><td data-l="Rilis">' + (r.rilis ? tglPendek(r.rilis) : '-') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="redup" style="padding:0 20px 20px">Seluruh daftar data dinyatakan tetap.</p>') + '</div>';
    var penerima = '<div class="kartu"><div class="kartu-h"><h3>Penerima PDF via WhatsApp</h3></div><div style="display:grid;gap:10px">' +
      (b.perwakilan_nama ? '<div class="baris"><div class="avatar kecil">' + I('user', 'kecil') + '</div><div><b>' + e(b.perwakilan_nama) + '</b><br><span class="redup kecil">Perwakilan · ' + e(b.perwakilan_hp || 'tanpa nomor') + '</span></div></div>' : '') +
      d.pengelola.map(function (p) { return '<div class="baris"><div class="avatar kecil">' + e(String(p.nama).charAt(0)) + '</div><div style="flex:1"><b>' + e(p.nama) + '</b><br><span class="redup kecil">' + e(p.jabatan || 'Pengelola Data') + ' · ' + (p.adaHp ? e(p.hp) : 'tanpa nomor WA') + '</span></div>' + (p.adaHp ? '<span class="pill p-hijau k">WA</span>' : '<span class="pill k">-</span>') + '</div>'; }).join('') +
      (!d.pengelola.length && !b.perwakilan_nama ? '<p class="redup kecil" style="margin:0">Belum ada pengelola data OPD terdaftar.</p>' : '') +
      (b.kirim_wa === 'TERKIRIM' ? '<span class="pill p-hijau">' + I('checkCheck') + 'PDF terkirim ke WhatsApp</span>' : '') + '</div></div>';

    var bacaFormBA = function () {
      var f = $('#f-ba', ctx.el), v = UI.bacaForm(f);
      v.tindak_lanjut = $$('.tl-baris', ctx.el).map(function (row) { var o = {}; $$('[data-tl]', row).forEach(function (x) { o[x.dataset.tl] = x.value.trim(); }); return o; }).filter(function (t) { return t.aksi; });
      v.opd = d.opd.kode; return v;
    };
    ctx.aksi('pakai-hadir', function (ev, btn) { var h = d.hadir[+btn.dataset.i], fm = $('#f-ba', ctx.el); if (!h || !fm) return; fm.perwakilan_nama.value = h.nama; if (h.jabatan) fm.perwakilan_jabatan.value = h.jabatan; if (h.hp && h.hp.indexOf('•') < 0) fm.perwakilan_hp.value = h.hp; UI.toast('sukses', 'Diisi dari daftar hadir', h.nama); });
    ctx.aksi('tambah-tl', function () { $('#tl', ctx.el).insertAdjacentHTML('beforeend', barisTl()); $$('.tl-baris', ctx.el).pop().querySelector('input').focus(); });
    ctx.on('click', '[data-hapus-tl]', function (ev, b2) { b2.closest('.tl-baris').remove(); });
    ctx.on('click', '[data-f-data]', function (ev, a) { if (a.dataset.fData) { HST.data = HST.data || {}; HST.data.f = a.dataset.fData; } });
    ctx.aksi('simpan', function () { var v = bacaFormBA(); simpan('ba.simpan', v, { form: $('#f-ba', ctx.el), sukses: 'Draf berita acara tersimpan', teks: c.siap ? 'Syarat lengkap — siap difinalkan.' : 'Lengkapi syarat finalisasi.' }); });
    ctx.aksi('pratinjau', function () {
      Ekspor.logika().then(function () {
        var v = bisaEdit ? bacaFormBA() : {}, baV = Object.assign({ status: status, nomor: '', pic_nama: d.saya.nama, pic_jabatan: d.saya.jabatan }, b, bisaEdit ? v : {});
        var url = urlCekBA(ba), pengelola = d.pengelola.map(function (p) { return p.nama + (p.jabatan ? ' (' + p.jabatan + ')' : ''); });
        Ekspor.pratinjau(CC.htmlBA(baV, isi, d.template, d.opd, { pengelola: pengelola, urlCek: final ? url : '', qr: final && url ? 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=' + encodeURIComponent(url) : '' }), 'Berita Acara — ' + d.opd.nama);
      });
    });
    ctx.aksi('final', function () {
      var v = bacaFormBA();
      var tujuan = [v.perwakilan_hp ? v.perwakilan_nama + ' (' + v.perwakilan_hp + ')' : ''].concat(hp.map(function (p) { return p.nama + ' (' + p.hp + ')'; })).filter(String);
      UI.konfirmasi({ judul: 'Finalkan Berita Acara?', jenis: 'info', ikon: 'shield', html: true,
        teks: 'Nomor BA diberikan otomatis dan ringkasan dibekukan. PDF dibuat di Google Drive.',
        tambahan: '<label class="baris" style="text-align:left;width:100%;border:1px solid var(--garis);border-radius:12px;padding:12px;flex-wrap:nowrap">' + F.saklar('kirim', true, { data: 'data-kirim' }) + '<span class="kecil"><b>Kirim PDF ke WhatsApp</b><br><span class="redup">' + (tujuan.length ? e(tujuan.join(', ')) : 'Belum ada nomor tujuan') + '</span></span></label>',
        ya: 'Finalkan', ambil: function (el) { return { kirim: $('[data-kirim]', el).checked }; } }).then(function (r) {
        if (!r) return;
        T('ba.simpan', v, { diam: true }).then(function () {
          simpan('ba.finalkan', { opd: d.opd.kode, kirim_wa: r.kirim }, { popup: true, otomatis: 3000, sukses: 'Berita Acara final', overlay: 'Memfinalkan…', teks: function (x) { return 'Nomor ' + x.ba.nomor + '. PDF sedang dibuat' + (r.kirim ? ' dan dikirim ke WhatsApp.' : '.'); } })
            .then(function () { if (!DEMO) setTimeout(function () { Q('ba.get', { opd: Sesi.p() }, { paksa: true, diam: true }).then(function () { Router.segarkanDiam(); }, function () { }); }, 8000); }, function () { });
        }, function (er) { if (er && er.fields) UI.tandaiGalat($('#f-ba', ctx.el), er.fields); UI.galat(er); });
      });
    });
    ctx.aksi('cek-pdf', function () { Q('ba.get', { opd: Sesi.p() }, { paksa: true }).then(function (x) { Router.segarkanDiam(); if (!x.ba.url_pdf) UI.toast('info', 'PDF masih diproses', 'Biasanya selesai dalam 1 menit.'); }); });
    ctx.aksi('buka', function () {
      UI.konfirmasi({ judul: 'Buka kembali berita acara?', teks: 'Status kembali menjadi draf. Nomor tetap sama; PDF lama tidak berlaku setelah difinalkan ulang.', ya: 'Buka kembali',
        tambahan: '<div class="field" style="text-align:left;width:100%"><label>Alasan (wajib)</label><textarea class="textarea" rows="2" data-alasan></textarea></div>', ambil: function (el) { return { alasan: $('[data-alasan]', el).value.trim() }; } })
        .then(function (r) { if (!r) return; if (!r.alasan) return UI.toast('peringatan', 'Alasan wajib diisi'); simpan('ba.bukaKembali', { opd: d.opd.kode, alasan: r.alasan }, { sukses: 'Berita acara dibuka kembali' }); });
    });
    return '<div style="display:grid;gap:20px">' + kepala + '<div class="dash"><div class="kolom">' + form + ringkas + rincian + '</div><div class="kolom kolom-kanan">' + kartuSyarat + penerima + '</div></div></div>';
  }
});

/* =============== LAPORAN */
Router.daftar('laporan', {
  judul: 'Laporan Data Sektoral', sub: 'Rekapitulasi kesiapan KAK, pemutakhiran data, dan status konfirmasi OPD', cari: 'Cari laporan atau OPD…', kerangka: 'dash',
  muat: function () { return [['lap.data', {}]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, t = d.total, q = String(st.cari || '').toLowerCase(), fba = st.fba || 'SEMUA', urut = st.urut || { k: 'persen', arah: 1 }, PER = 10;
    var rows = d.rows.filter(function (r) { return (fba === 'SEMUA' || r.baStatus === fba) && (!q || (r.nama + ' ' + r.singkatan).toLowerCase().indexOf(q) >= 0); });
    var nilai = { nama: function (r) { return r.nama; }, total: function (r) { return r.data.total; }, persen: function (r) { return r.data.persen; }, kak: function (r) { return r.kak.persen + r.kak.total / 1000; }, usulan: function (r) { return r.usulan.MENUNGGU; }, ba: function (r) { return { FINAL: 2, DRAF: 1, BELUM: 0 }[r.baStatus]; }, terakhir: function (r) { return r.terakhir || ''; } };
    rows.sort(function (a, b) { var x = nilai[urut.k](a), y = nilai[urut.k](b); return (x < y ? -1 : x > y ? 1 : 0) * urut.arah; });
    var hal = Math.min(st.hal || 1, Math.max(1, Math.ceil(rows.length / PER))), tampil = rows.slice((hal - 1) * PER, hal * PER);
    var mode = st.grafik || 'rendah', urutG = d.rows.filter(function (r) { return r.data.total; }).slice().sort(function (a, b) { return (a.data.persen - b.data.persen) * (mode === 'rendah' ? 1 : -1); }).slice(0, 8);
    var maksP = Math.max.apply(null, urutG.map(function (r) { return r.data.persen; }).concat([0]));
    var filter = '<div class="kartu" style="margin-bottom:20px"><div class="baris"><select class="select" style="width:220px" data-fba>' + [['SEMUA', 'Semua OPD (' + d.rows.length + ' instansi)'], ['FINAL', 'BA final (' + t.ba.FINAL + ')'], ['DRAF', 'BA draf (' + t.ba.DRAF + ')'], ['BELUM', 'BA belum dibuat (' + t.ba.BELUM + ')']]
      .map(function (x) { return '<option value="' + x[0] + '"' + (fba === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<span class="pill">' + I('database') + angka(t.data.total) + ' data · ' + t.data.persen + '% terkonfirmasi</span><span class="pill">' + I('clipCheck') + t.kak.total + ' KAK · ' + t.kak.persen + '% hijau</span><span class="spasi"></span>' +
      '<button class="btn k" data-aksi="excel">' + I('sheet') + 'Unduh Excel ' + I('chevD', 'kecil') + '</button><button class="btn k" data-aksi="pdf">' + I('printer') + 'Unduh PDF</button></div></div>';
    var tr = d.tren, lab = tr.map(function (x) { var dd = keTgl(x.tgl); return dd.getDate() + ' ' + BLN[dd.getMonth()]; });
    var grafik = '<div class="grid" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr) minmax(0,1.2fr);margin-bottom:20px" id="grafik-lap">' +
      '<div class="kartu"><div class="kartu-h"><div class="chip-ikon peach">' + I('chart') + '</div><div><h3>Konfirmasi per OPD</h3><div class="sub">Persentase daftar data terkonfirmasi</div></div><div class="kanan segmen" style="padding:3px"><button class="' + (mode === 'rendah' ? 'aktif' : '') + '" data-g="rendah" style="height:28px;padding:0 10px;font-size:12px">Terendah</button><button class="' + (mode === 'tinggi' ? 'aktif' : '') + '" data-g="tinggi" style="height:28px;padding:0 10px;font-size:12px">Tertinggi</button></div></div>' +
      (urutG.length ? Grafik.batang(urutG.map(function (r) { return { label: r.singkatan.replace(/^Bag\. /, ''), judul: r.nama, nilai: r.data.persen, sorot: r.data.persen === maksP && maksP > 0 }; }), { maks: 100, satuan: '%', semuaLabel: true, label: 'Konfirmasi per OPD' }) : UI.kosong('data', 'Belum ada data', 'Impor daftar data terlebih dahulu.')) + '</div>' +
      '<div class="kartu"><div class="kartu-h"><div class="chip-ikon lavender">' + I('target') + '</div><div><h3>Status Berita Acara</h3><div class="sub">Total ' + t.opd + ' OPD</div></div></div><div class="donat-wrap">' +
      Grafik.donat([{ nilai: t.ba.FINAL, warna: '#16A34A', label: 'Final' }, { nilai: t.ba.DRAF, warna: '#B45309', label: 'Draf' }, { nilai: t.ba.BELUM, warna: '#C9C5CD', label: 'Belum' }], { tengah: persen(t.ba.FINAL, t.opd) + '%', sub: 'Final', ukuran: 170 }) +
      Grafik.legenda([['Final (' + t.ba.FINAL + ')', '#16A34A'], ['Draf (' + t.ba.DRAF + ')', '#B45309'], ['Belum (' + t.ba.BELUM + ')', '#C9C5CD']]) + '</div></div>' +
      '<div class="kartu"><div class="kartu-h"><div class="chip-ikon mint">' + I('trendUp') + '</div><div><h3>Tren Konfirmasi Data</h3><div class="sub">Kumulatif 30 hari</div></div><span class="kanan pill p-lime">' + Sesi.boot.app.tahun + '</span></div>' +
      Grafik.garis([{ nama: 'Terkonfirmasi', warna: '#526600', nilai: tr.map(function (x) { return x.TETAP + x.BARU + x.DIUBAH + x.DIHAPUS; }) }], lab, { area: true, tinggi: 210, label: 'Tren konfirmasi data' }) + '</div></div>';
    var th = function (k, l) { return '<th class="urut" data-urut="' + k + '">' + l + ' ' + I(urut.k === k ? (urut.arah > 0 ? 'chevU' : 'chevD') : 'sliders', 'kecil') + '</th>'; };
    var tabel = '<div class="tabel-wrap"><div class="kartu-h" style="padding:20px 20px 0"><div><h3>Daftar Rekapitulasi OPD</h3><div class="sub">Klik judul kolom untuk mengurutkan</div></div></div><table class="tabel kartu-hp"><thead><tr>' +
      th('nama', 'Nama OPD') + th('total', 'Total Data') + th('persen', 'Konfirmasi') + th('kak', 'Kesiapan KAK') + th('usulan', 'Usulan') + '<th>Romantik</th>' + th('ba', 'Berita Acara') + th('terakhir', 'Pembaruan Terakhir') + '<th style="text-align:right">Aksi</th></tr></thead><tbody>' +
      (tampil.length ? tampil.map(function (r) {
        return '<tr><td><b>' + e(r.nama) + '</b></td><td data-l="Total" class="tnum">' + r.data.total + ' data</td><td data-l="Konfirmasi"><div class="baris" style="flex-wrap:nowrap"><div class="bilah" style="width:110px"><i style="width:' + r.data.persen + '%"></i></div><b class="tnum">' + r.data.persen + '%</b></div></td>' +
          '<td data-l="KAK">' + (r.kak.total ? '<span class="kecil tnum"><b style="color:#16A34A">' + r.kak.HIJAU + '</b> / <b style="color:#A16207">' + r.kak.KUNING + '</b> / <b style="color:#991B1B">' + r.kak.MERAH + '</b></span>' : '<span class="redup">-</span>') + '</td>' +
          '<td data-l="Usulan">' + (r.usulan.MENUNGGU ? '<span class="pill p-kuning k">' + r.usulan.MENUNGGU + ' menunggu</span>' : '<span class="redup">-</span>') + '</td>' +
          '<td data-l="Romantik">' + (r.romantik.ada === 'YA' ? '<span class="pill p-sky k">' + r.romantik.kegiatan + ' kegiatan</span>' : r.romantik.ada === 'TIDAK' ? '<span class="pill p-hijau k">Tidak ada</span>' : '<span class="pill p-garis k">Belum</span>') + '</td>' +
          '<td data-l="BA">' + Label.ba(r.baStatus) + (r.ba && r.ba.url_pdf ? ' <a href="' + e(r.ba.url_pdf) + '" target="_blank" rel="noopener" title="Unduh PDF">' + I('download', 'kecil') + '</a>' : '') + '</td>' +
          '<td data-l="Update" class="redup">' + (r.terakhir ? e(tglPendek(r.terakhir)) : '-') + '</td><td class="aksi-sel" style="text-align:right"><button class="btn hantu ikon k" data-lihat="' + r.kode + '" title="Buka dashboard OPD">' + I('eye') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="9">' + UI.kosong('data', 'Tidak ada OPD yang cocok') + '</td></tr>') + '</tbody></table>' +
      '<div class="kaki-tabel"><span class="redup">Menampilkan ' + (rows.length ? (hal - 1) * PER + 1 : 0) + '–' + Math.min(hal * PER, rows.length) + ' dari ' + rows.length + ' OPD</span><span class="spasi"></span><div class="halaman"><button data-hal="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' +
      Array.apply(null, { length: Math.ceil(rows.length / PER) }).map(function (x, i) { return '<button data-hal="' + (i + 1) + '" class="' + (i + 1 === hal ? 'aktif' : '') + '">' + (i + 1) + '</button>'; }).join('') +
      '<button data-hal="' + (hal + 1) + '"' + (hal * PER >= rows.length ? ' disabled' : '') + '>Berikutnya</button></div></div></div>';
    ctx.on('change', '[data-fba]', function (ev, x) { st.fba = x.value; st.hal = 1; Router.segarkanDiam(); });
    ctx.on('click', '[data-g]', function (ev, b) { st.grafik = b.dataset.g; Router.segarkanDiam(); });
    ctx.on('click', '[data-urut]', function (ev, b) { var k = b.dataset.urut; st.urut = { k: k, arah: urut.k === k ? -urut.arah : 1 }; Router.segarkanDiam(); });
    ctx.on('click', '[data-hal]', function (ev, b) { if (b.disabled) return; st.hal = +b.dataset.hal; Router.segarkanDiam(); });
    ctx.on('click', '[data-lihat]', function (ev, b) { Sesi.setOpd(b.dataset.lihat); Router.ke('#/dashboard'); });
    ctx.aksi('excel', function (ev, b) {
      UI.menu(b, [{ label: 'Rekap per OPD', ikon: 'sheet', aksi: function () { Ekspor.dariServer('rekap', '', 'Rekap Desk Data Sektoral per OPD'); } },
        { label: 'Daftar data lengkap (semua OPD)', ikon: 'database', aksi: function () { Ekspor.dariServer('data', '', 'Daftar Data Sektoral ' + Sesi.boot.app.tahun); } },
        { label: 'Hasil Desk KAK', ikon: 'clipCheck', aksi: function () { Ekspor.dariServer('kak', '', 'Hasil Desk KAK'); } }]);
    });
    ctx.aksi('pdf', function () {
      Ekspor.pratinjau(Ekspor.tabelHtml('Rekapitulasi Desk Data Sektoral ' + Sesi.boot.app.tahun, ['OPD', 'Total', 'Konfirmasi', 'Belum', 'Tanpa rilis', 'KAK (H/K/M)', 'Usulan menunggu', 'Romantik', 'BA', 'Update'],
        rows.map(function (r) { return [r.nama, r.data.total, r.data.persen + '%', r.data.BELUM, r.data.tanpaRilis, r.kak.HIJAU + '/' + r.kak.KUNING + '/' + r.kak.MERAH, r.usulan.MENUNGGU, r.romantik.ada || 'Belum', r.baStatus, r.terakhir ? tglPendek(r.terakhir) : '-']; }),
        Sesi.boot.app.setelan.NAMA_INSTANSI), 'Laporan Rekapitulasi');
    });
    ctx.nanti(function (el) { if (window.innerWidth < 1100) { var g = $('#grafik-lap', el); if (g) g.style.gridTemplateColumns = window.innerWidth < 768 ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))'; } });
    return filter + grafik + tabel;
  }
});
