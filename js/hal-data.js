/* hal-data.js — Modul B: Pemutakhiran Daftar Data 2027 (konfirmasi tetap massal, jadwal rilis, usulan), Kalender Publikasi, Usulan Perubahan. */
'use strict';

var JENIS_USUL = { BARU: 'Data baru', UBAH: 'Perubahan', HAPUS: 'Penghapusan' };
var Usul = {
  /* Form usulan: BARU (data baru), UBAH (nama/atribut), HAPUS */
  form: function (jenis, row, kodeOpd) {
    var k = K(), r = row || {}, th = Sesi.boot.app.tahun, ubah = jenis === 'UBAH', baru = jenis === 'BARU', hapus = jenis === 'HAPUS';
    var judul = baru ? 'Usulan Data Baru' : ubah ? 'Usulan Perubahan Data' : 'Usulan Penghapusan Data';
    var ATR = [['nama_usulan', 'Nama data', r.nama], ['prioritas', 'Prioritas', r.prioritas], ['jadwal', 'Jadwal pemutakhiran', r.jadwal], ['satuan', 'Satuan', r.satuan], ['klasifikasi', 'Klasifikasi', r.klasifikasi], ['dasar_hukum', 'Dasar hukum', r.dasar_hukum]];
    var ALASAN = hapus ? ['Data tidak lagi dihasilkan OPD', 'Kegiatan penghasil data dihentikan', 'Duplikat dengan data lain', 'Kewenangan berpindah ke OPD lain']
      : ubah ? ['Nomenklatur berubah', 'Penyesuaian RPJMD / Renstra', 'Perubahan periode pemutakhiran', 'Perbaikan klasifikasi data']
        : ['Kebutuhan indikator RPJMD', 'Program / kegiatan baru', 'Permintaan Walidata', 'Data rutin yang belum terdaftar'];
    var pilih = function (nama, nilai, opsi) { return '<div class="pilih-chip" data-pilih="' + nama + '">' + opsi.map(function (o) { return '<button type="button" class="' + (o === nilai ? 'aktif' : '') + '" data-v="' + e(o) + '">' + e(o) + '</button>'; }).join('') + '<input type="hidden" name="' + nama + '" value="' + e(nilai || '') + '"></div>'; };
    var medan = function (a) {                                    // isian "baru" untuk satu atribut
      if (a[0] === 'nama_usulan') return '<input class="input" name="nama_usulan" placeholder="Nama data yang baru">';
      if (a[0] === 'satuan') return '<input class="input" name="satuan" placeholder="mis. persen, indeks, orang">';
      if (a[0] === 'dasar_hukum') return '<textarea class="textarea" name="dasar_hukum" rows="2" placeholder="Dasar hukum yang baru"></textarea>';
      if (a[0] === 'jadwal') return '<select class="select" name="jadwal"><option value="">Pilih jadwal</option>' + k.jadwal.map(function (o) { return '<option>' + e(o) + '</option>'; }).join('') + '</select>';
      return pilih(a[0], '', k[a[0]] || []);
    };
    var nomor = 0, bagian = function (judulB, isiB, tip) { nomor++; return '<section class="usul-bag"><div class="usul-bag-h"><span class="no">' + nomor + '</span><h4>' + judulB + (tip ? Tip(tip) : '') + '</h4></div>' + isiB + '</section>'; };
    var kartuData = row ? '<div class="usul-data' + (hapus ? ' hapus' : '') + '"><div class="kecil redup">Data saat ini' + (r.no ? ' · No. ' + e(r.no) : '') + '</div><b>' + e(r.nama) + '</b><div class="usul-atr">' +
      [r.prioritas, r.jadwal, r.klasifikasi, r.satuan].filter(Boolean).map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + (r.rilis ? '<span>Rilis ' + e(tglPendek(r.rilis)) + '</span>' : '') + '</div></div>' : '';
    var isi = '<form class="form usul" id="f-usul">' + kartuData;
    if (ubah) {
      isi += bagian('Pilih yang berubah', '<div class="usul-toggle">' + ATR.map(function (a) { return '<button type="button" data-atr="' + a[0] + '">' + I('plus', 'kecil') + e(a[1]) + '</button>'; }).join('') + '</div>' +
        '<div class="usul-banding" data-banding>' + ATR.map(function (a) {
          return '<div class="usul-baris" data-baris="' + a[0] + '" hidden><div class="lama"><small>' + e(a[1]) + ' sekarang</small><span>' + e(a[2] || '—') + '</span></div><div class="panah">' + I('arrowR') + '</div><div class="baru"><small>' + e(a[1]) + ' baru</small>' + medan(a) + '</div></div>';
        }).join('') + '<p class="usul-kosong redup kecil" data-kosong>Klik atribut di atas untuk mengusulkan perubahan.</p></div>', 'Hanya atribut yang Anda pilih yang ikut diusulkan. Nama lama tetap tampil di daftar dengan penanda usulan sampai PIC memverifikasi.');
    } else if (baru) {
      isi += bagian('Identitas data', F.input('nama_usulan', 'Nama data statistik sektoral', '', { wajib: true, ph: 'mis. Indeks Kepuasan Masyarakat terhadap Layanan Digital' }) +
        '<div class="grid g2" style="gap:14px">' + F.input('satuan', 'Satuan data', '', { ph: 'mis. persen, indeks, orang' }) + F.select('jadwal', 'Jadwal pemutakhiran', 'Tahunan', k.jadwal) + '</div>');
      isi += bagian('Atribut', '<div class="field"><label>Prioritas</label>' + pilih('prioritas', 'Non Prioritas', k.prioritas) + '</div><div class="field"><label>Klasifikasi data' + Tip('**Data Terbuka**: boleh dipublikasikan. **Terbatas**: hanya untuk instansi tertentu. **Tertutup**: dikecualikan sesuai peraturan.') + '</label>' + pilih('klasifikasi', 'Data Terbuka', k.klasifikasi) + '</div>' +
        F.area('dasar_hukum', 'Dasar hukum / keterangan', '', { baris: 2 }));
    }
    if (!hapus) isi += bagian('Jadwal rilis', '<div data-rilis-wadah>' + RilisForm.html(baru ? 'Tahunan' : r.jadwal, r.rilis_jadwal || (r.rilis ? [r.rilis] : []), !!r.iop) + '</div>', 'Tanggal bebas asal tidak mundur dari hari ini. Data harian atau terintegrasi IOP tidak memerlukan tanggal. Triwulanan, semesteran, dan bulanan dapat memiliki beberapa tanggal rilis.');
    else isi += '<div class="usul-peringatan">' + I('alert') + '<span>Data akan bertanda <b>Dihapus</b> setelah usulan diajukan. Nama lama tetap tampil sampai PIC memverifikasi.</span></div>';
    isi += bagian('Alasan', '<div class="usul-alasan">' + ALASAN.map(function (x) { return '<button type="button" data-alasan="' + e(x) + '">' + e(x) + '</button>'; }).join('') + '</div>' +
      '<textarea class="textarea" name="alasan" rows="3" placeholder="Tulis alasan singkat untuk PIC"></textarea>', 'Pilih alasan cepat lalu lengkapi bila perlu. Alasan dibaca PIC saat memverifikasi.');
    isi += '<div class="usul-ringkas" data-ringkas hidden></div></form>';
    var m = UI.modal({ judul: judul, ikon: hapus ? 'trash' : baru ? 'plusCircle' : 'pencil', warna: hapus ? 'rose' : 'lavender', isi: isi, lebar: true,
      kaki: '<button class="btn" data-tutup>Batal</button><button class="btn ' + (hapus ? 'bahaya' : 'utama') + '" data-kirim>' + I('send') + 'Ajukan usulan</button>' });
    var el = m.el, fm = $('#f-usul', el);
    var ringkas = function () {                                     // ringkasan langsung sebelum diajukan
      var v = UI.bacaForm(fm), it = [];
      if (ubah) ATR.forEach(function (a) { if (v[a[0]]) it.push('<li><span class="redup">' + e(a[1]) + ':</span> ' + e(a[2] || '—') + ' → <b>' + e(v[a[0]]) + '</b></li>'); });
      if (!hapus) { var rv = RilisForm.baca(fm); if (rv.iop) it.push('<li><span class="redup">Rilis:</span> <b>setiap hari (IOP)</b></li>'); else if (rv.rilis_daftar.length) it.push('<li><span class="redup">Rilis:</span> <b>' + rv.rilis_daftar.map(function (t) { return e(tglPanjang(t)); }).join(', ') + '</b></li>'); }
      var rg = $('[data-ringkas]', el); rg.hidden = !it.length; rg.innerHTML = '<div class="kecil tebal">Ringkasan usulan</div><ul>' + it.join('') + '</ul>';
    };
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('[data-atr],[data-pilih] button,[data-alasan]'); if (!t) return;
      if (t.dataset.atr) {
        var bar = $('[data-baris="' + t.dataset.atr + '"]', el), on = bar.hidden; bar.hidden = !on; t.classList.toggle('aktif', on); t.innerHTML = I(on ? 'check' : 'plus', 'kecil') + e(t.textContent);
        if (!on) $$('input,select,textarea', bar).forEach(function (x) { x.value = ''; }), $$('.pilih-chip button', bar).forEach(function (x) { x.classList.remove('aktif'); });
        else { var f1 = $('input:not([type=hidden]),select,textarea', bar); if (f1) f1.focus(); }
        $('[data-kosong]', el).hidden = !!$('[data-baris]:not([hidden])', el);
      } else if (t.dataset.alasan) {
        var ta = $('[name=alasan]', el); ta.value = ta.value.trim() ? ta.value.trim() + '; ' + t.dataset.alasan : t.dataset.alasan; t.classList.add('aktif'); ta.focus();
      } else {
        var grup = t.closest('[data-pilih]'); $$('button', grup).forEach(function (x) { x.classList.toggle('aktif', x === t); }); $('input', grup).value = t.dataset.v;
      }
      ringkas();
    });
    fm.addEventListener('input', ringkas); fm.addEventListener('change', ringkas);
    var gantiJadwal = function (j) {                              // jumlah kotak tanggal mengikuti jenis jadwal pemutakhiran
      var w = $('[data-rilis-wadah]', el); if (!w) return; var lama = RilisForm.baca(fm);
      w.innerHTML = RilisForm.html(j || (baru ? 'Tahunan' : r.jadwal), lama.rilis_daftar, lama.iop); ringkas();
    };
    fm.addEventListener('change', function (ev) {
      if (ev.target.name === 'jadwal') gantiJadwal(ev.target.value);
      if (ev.target.name === 'iop' && ev.target.checked) { var js = $('[name=jadwal]', fm); if (js && baru) { js.value = 'Harian'; gantiJadwal('Harian'); $('[name=iop]', fm).checked = true; $('[data-rilis-tgl]', fm).hidden = true; $('[data-rilis-harian]', fm).hidden = false; } }
    });
    $('[data-kirim]', el).onclick = function () {
      var v = UI.bacaForm(fm);
      var rv = hapus ? {} : RilisForm.baca(fm), galatRilis = hapus ? null : RilisForm.cek(fm);
      if (ubah && !ATR.some(function (a) { return v[a[0]]; }) && !(rv.iop && !r.iop)) return UI.toast('peringatan', 'Belum ada perubahan', 'Pilih atribut yang berubah, lalu isi nilai barunya.');
      if (galatRilis) { UI.toast('peringatan', 'Jadwal rilis', galatRilis); var rf = $('[data-rilis-form]', fm); if (rf) rf.scrollIntoView({ block: 'center' }); return; }
      Object.keys(v).forEach(function (k2) { if (/^rilis_\d+$/.test(k2)) delete v[k2]; });
      if (!hapus) { v.rilis_daftar = rv.rilis_daftar; v.rilis = rv.rilis; v.iop = rv.iop; }
      if (!String(v.alasan || '').trim()) return UI.tandaiGalat(fm, { alasan: 'Alasan wajib diisi.' });
      v.opd = kodeOpd; v.jenis = jenis; if (row) v.id_data = row.id;
      simpan('usulan.ajukan', v, { form: fm, popup: true, sukses: 'Usulan diajukan', teks: 'Menunggu verifikasi PIC. Status baris ditandai ' + (baru ? 'Baru' : ubah ? 'Diubah' : 'Dihapus') + '.' }).then(function () { m.tutup(); });
    };
  },
  /* Laci rincian usulan: nama lama tetap ditampilkan, usulan di bawahnya */
  laci: function (u, row) {
    var rc = u.rincian || {}, seb = rc.sebelum || {}, atribut = [['prioritas', 'Prioritas'], ['jadwal', 'Jadwal'], ['satuan', 'Satuan'], ['klasifikasi', 'Klasifikasi'], ['dasar_hukum', 'Dasar hukum']];
    var beda = atribut.filter(function (a) { return rc[a[0]] && (u.jenis === 'BARU' || rc[a[0]] !== (seb[a[0]] || '')); });
    var isi = '<div style="display:grid;gap:14px"><div class="baris">' + Label.usulan(u.status) + '<span class="pill">' + e(JENIS_USUL[u.jenis]) + '</span><span class="spasi"></span><span class="redup kecil">' + e(u.opd) + '</span></div>' +
      '<div class="banding">' + (u.jenis !== 'BARU' ? '<div class="bk"><div class="redup kecil">Nama data (lama, tetap ditampilkan)</div><b>' + e(u.nama_lama) + '</b>' +
        (u.jenis === 'UBAH' ? atribut.filter(function (a) { return seb[a[0]]; }).map(function (a) { return '<div class="kecil" style="margin-top:4px"><span class="redup">' + a[1] + ':</span> ' + e(seb[a[0]]) + '</div>'; }).join('') : '') + '</div><div class="garis-v"></div>' : '') +
        '<div class="bk baru"><div class="redup kecil">' + (u.jenis === 'HAPUS' ? 'Usulan' : 'Usulan ' + (u.jenis === 'BARU' ? 'data baru' : 'perubahan')) + '</div><b>' + (u.jenis === 'HAPUS' ? 'Hapus data ini dari daftar ' + Sesi.boot.app.tahun : e(u.nama_usulan)) + '</b>' +
        beda.map(function (a) { return '<div class="kecil" style="margin-top:4px"><span class="redup">' + a[1] + ':</span> <b>' + e(rc[a[0]]) + '</b></div>'; }).join('') +
        (rc.iop === 'YA' || rc.iop === true ? '<div class="kecil" style="margin-top:4px"><span class="redup">Jadwal rilis:</span> <b>setiap hari (IOP)</b></div>' : rc.rilis ? '<div class="kecil" style="margin-top:4px"><span class="redup">Jadwal rilis:</span> <b>' + String(rc.rilis_jadwal || rc.rilis).split(',').filter(Boolean).map(function (t) { return e(tglPanjang(t)); }).join(', ') + '</b></div>' : '') + '</div></div>' +
      '<div><div class="redup kecil">Alasan</div><p style="margin:4px 0 0">' + e(u.alasan || '-') + '</p></div>' +
      '<div class="baris kecil"><div class="avatar kecil">' + e(String(u.pengaju_nama || '?').slice(0, 2).toUpperCase()) + '</div><div><b>' + e(u.pengaju_nama) + '</b><br><span class="redup">diajukan ' + e(waktuLalu(u.dibuat)) + '</span></div></div>' +
      (u.status !== 'MENUNGGU' ? '<div class="kartu" style="background:#F7F7F5;box-shadow:none"><div class="redup kecil">' + (u.status === 'DIBATALKAN' ? 'Dibatalkan oleh' : 'Diverifikasi oleh') + '</div><b>' + e(u.verifikator_nama || '-') + '</b> <span class="redup kecil">' + e(waktuLalu(u.diverifikasi)) + '</span>' + (u.catatan_verifikator ? '<p style="margin:6px 0 0">' + e(u.catatan_verifikator) + '</p>' : '') + '</div>' : '') + '</div>';
    var pic = Sesi.peran('SUPER_ADMIN PIC'), bisaBatal = u.status === 'MENUNGGU' && Sesi.bisaTulis() && (u.milikSaya || pic);
    var l = UI.laci({ judul: 'Usulan Perubahan', isi: isi, kaki: (u.status === 'MENUNGGU' && pic ? '<button class="btn garis-merah" data-tolak>' + I('xCircle') + 'Tolak</button><button class="btn garis-hijau" data-setuju>' + I('checkCircle') + 'Setujui</button>' : '') +
      (bisaBatal ? '<button class="btn hantu" data-batal>Batalkan usulan</button>' : '') + '<button class="btn" data-tutup>Tutup</button>' });
    var b;
    if ((b = $('[data-setuju]', l.el))) b.onclick = function () { l.tutup(); Usul.putus(u, true); };
    if ((b = $('[data-tolak]', l.el))) b.onclick = function () { l.tutup(); Usul.putus(u, false); };
    if ((b = $('[data-batal]', l.el))) b.onclick = function () { l.tutup(); Usul.batal(u); };
  },
  putus: function (u, setuju) {
    var label = u.nama_usulan || u.nama_lama;
    UI.konfirmasi({ judul: setuju ? 'Setujui usulan?' : 'Tolak usulan?', jenis: setuju ? 'sukses' : 'galat', ikon: setuju ? 'checkCircle' : 'xCircle', html: true,
      teks: e(JENIS_USUL[u.jenis]) + ': <b>' + e(label) + '</b><br>' + e(u.opd),
      tambahan: '<div class="field" style="text-align:left;width:100%"><label>' + (setuju ? 'Catatan (opsional)' : 'Alasan penolakan (wajib)') + '</label><textarea class="textarea" rows="2" data-catatan placeholder="' + (setuju ? 'Catatan untuk OPD' : 'Jelaskan agar OPD dapat memperbaiki') + '"></textarea></div>',
      ya: setuju ? 'Setujui' : 'Tolak', bahaya: !setuju, ambil: function (el) { return { catatan: $('[data-catatan]', el).value.trim() }; } })
      .then(function (r) {
        if (!r) return;
        if (!setuju && !r.catatan) return UI.toast('peringatan', 'Alasan wajib diisi', 'Tulis alasan penolakan agar OPD dapat memperbaiki.');
        simpan('usulan.verifikasi', { id: u.id, keputusan: setuju ? 'SETUJU' : 'TOLAK', catatan: r.catatan }, { popup: true, sukses: setuju ? 'Usulan disetujui' : 'Usulan ditolak', teks: 'OPD menerima pemberitahuan' + (setuju ? '.' : ' beserta alasannya.') });
      });
  },
  batal: function (u) {
    UI.konfirmasi({ judul: 'Batalkan usulan?', teks: 'Baris data kembali ke status sebelum usulan.', ya: 'Batalkan usulan', bahaya: true })
      .then(function (y) { if (y) simpan('usulan.batal', { id: u.id }, { sukses: 'Usulan dibatalkan' }); });
  }
};

/* =============== PEMUTAKHIRAN DATA */
function modalTetap(rows, kode, jenis) {
  var rilis = jenis === 'rilis';
  var jadwalSama = rows.every(function (x) { return x.jadwal === rows[0].jadwal; }) ? rows[0].jadwal : '';
  var jadwal = jadwalSama || rows.map(function (x) { return x.jadwal; }).sort(function (a, b) { return (RilisForm.KALI[b] || 1) - (RilisForm.KALI[a] || 1); })[0];
  var awal = rows.length === 1 ? (rows[0].rilis_jadwal || []) : [], iop = rows.length === 1 ? !!rows[0].iop : false;
  var m = UI.modal({ judul: rilis ? 'Atur Jadwal Rilis' : 'Konfirmasi Data Tetap', ikon: rilis ? 'calendar' : 'checkCircle', warna: 'mint',
    isi: '<form class="form" id="f-tetap"><div class="pill p-lavender" style="justify-self:start;height:auto;padding:6px 12px;white-space:normal">' + (rows.length === 1 ? e(rows[0].nama) + (rows[0].jadwal ? ' · ' + e(rows[0].jadwal) : '') : rows.length + ' data dipilih' + (jadwalSama ? ' · ' + e(jadwalSama) : '')) + '</div>' +
      RilisForm.html(jadwal, awal, iop, { bantu: (!jadwalSama && rows.length > 1 ? 'Jadwal pemutakhiran data terpilih berbeda; data tahunan memakai tanggal pertama. ' : '') + (rilis ? 'Status data tidak berubah.' : 'Data dinyatakan tetap ada di daftar ' + Sesi.boot.app.tahun + '.') }) +
      (rilis ? '' : F.area('keterangan', 'Penjelasan OPD (opsional)', rows.length === 1 ? rows[0].keterangan || '' : '', { baris: 2, ph: 'mis. data dipublikasikan di portal Satu Data' })) + '</form>',
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('check') + (rilis ? 'Simpan jadwal' : 'Konfirmasi tetap') + '</button>' });
  $('[data-ok]', m.el).onclick = function () {
    var fm = $('#f-tetap', m.el), v = UI.bacaForm(fm), rv = RilisForm.baca(fm), galat = RilisForm.cek(fm);
    var semuaHarian = rows.every(function (x) { return x.harian; });
    if (galat && !(semuaHarian && !rv.rilis_daftar.length)) return UI.toast('peringatan', 'Jadwal rilis', galat);
    var teksRilis = rv.iop ? 'Rilis setiap hari (IOP)' : rv.rilis_daftar.length ? 'Jadwal rilis ' + rv.rilis_daftar.map(tglPanjang).join(', ') : 'Rilis harian';
    simpan(rilis ? 'data.rilis' : 'data.tetap', { opd: kode, ids: rows.map(function (r) { return r.id; }), rilis_daftar: rv.rilis_daftar, iop: rv.iop, keterangan: v.keterangan }, { form: fm,
      popup: rows.length > 1, sukses: rilis ? 'Jadwal rilis disimpan' : rows.length > 1 ? rows.length + ' data dikonfirmasi tetap' : 'Data dikonfirmasi tetap',
      teks: function (r) { return teksRilis + (r && r.dilewati ? ' · ' + r.dilewati + ' data dilewati (sedang diusulkan berubah)' : ''); } })
      .then(function () { m.tutup(); var st = HST.data; if (st) st.pilih = {}; }, function () { });
  };
}
/* Ubah atribut banyak data sekaligus: centang atribut, isi nilai baru. Tanpa wajib jadwal rilis. */
function modalMassal(rows, kode) {
  var k = K(), petugas = Sesi.peran('SUPER_ADMIN PIC');
  var chip = function (nama, opsi) { return '<div class="pilih-chip" data-pilih-m="' + nama + '">' + opsi.map(function (o) { return '<button type="button" data-v="' + e(o) + '">' + e(o) + '</button>'; }).join('') + '<input type="hidden" name="' + nama + '"></div>'; };
  var ATR = [['klasifikasi', 'Klasifikasi data', chip('klasifikasi', k.klasifikasi || [])], ['prioritas', 'Prioritas', chip('prioritas', k.prioritas || [])],
    ['jadwal', 'Jadwal pemutakhiran', '<select class="select" name="jadwal"><option value="">Pilih jadwal</option>' + (k.jadwal || []).map(function (o) { return '<option>' + e(o) + '</option>'; }).join('') + '</select>'],
    ['iop', 'Terintegrasi IOP', '<div class="pilih-chip" data-pilih-m="iop"><button type="button" data-v="YA">Ya, rilis setiap hari</button><button type="button" data-v="TIDAK">Tidak</button><input type="hidden" name="iop"></div>'],
    ['satuan', 'Satuan data', '<input class="input" name="satuan" placeholder="mis. persen, orang, dokumen">'],
    ['dasar_hukum', 'Dasar hukum', '<textarea class="textarea" name="dasar_hukum" rows="2"></textarea>']];
  var isi = '<form class="form usul" id="f-massal"><div class="pill p-lavender" style="justify-self:start;height:auto;padding:6px 12px">' + rows.length + ' data dipilih</div>' +
    '<div class="field"><label>Pilih yang ingin dimutakhirkan</label><div class="usul-toggle">' + ATR.map(function (a) { return '<button type="button" data-atr-m="' + a[0] + '">' + I('plus', 'kecil') + e(a[1]) + '</button>'; }).join('') + '</div></div>' +
    ATR.map(function (a) { return '<div class="field" data-baris-m="' + a[0] + '" hidden><label>' + e(a[1]) + ' baru</label>' + a[2] + '</div>'; }).join('') +
    F.area('alasan', 'Alasan (opsional)', '', { baris: 2, ph: 'mis. penyesuaian klasifikasi sesuai SK Walidata' }) +
    '<div class="usul-peringatan" style="background:#F4F8E3;color:#3F4A00">' + I('info') + '<span>' + (petugas ? 'Akun Admin/Super Admin: perubahan <b>langsung diterapkan</b> dan tercatat sebagai usulan yang disetujui. Jadwal rilis tidak perlu diisi.' : 'Akun Pengelola Data: setiap data menjadi <b>usulan perubahan</b> yang baru berlaku setelah disetujui Admin/Super Admin (mereka menerima notifikasi verifikasi). Jadwal rilis tidak perlu diisi.') + ' Data yang sedang menunggu verifikasi dilewati.</span></div></form>';
  var m = UI.modal({ judul: petugas ? 'Ubah Atribut Massal' : 'Usulan Perubahan Atribut Massal', ikon: 'pencil', warna: 'lavender', lebar: true, isi: isi,
    kaki: '<button class="btn" data-tutup>Batal</button><button class="btn utama" data-ok>' + I('check') + (petugas ? 'Terapkan ke ' : 'Ajukan untuk ') + rows.length + ' data</button>' });
  var el = m.el, fm = $('#f-massal', el);
  el.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-atr-m],[data-pilih-m] button'); if (!t) return;
    if (t.dataset.atrM) { var bar = $('[data-baris-m="' + t.dataset.atrM + '"]', el), on = bar.hidden; bar.hidden = !on; t.classList.toggle('aktif', on); t.innerHTML = I(on ? 'check' : 'plus', 'kecil') + e(t.textContent); if (!on) $$('input,select,textarea', bar).forEach(function (x) { x.value = ''; }); return; }
    var g = t.closest('[data-pilih-m]'); $$('button', g).forEach(function (x) { x.classList.toggle('aktif', x === t); }); $('input', g).value = t.dataset.v;
  });
  $('[data-ok]', el).onclick = function () {
    var v = UI.bacaForm(fm), ubah = {};
    ATR.forEach(function (a) { if (!$('[data-baris-m="' + a[0] + '"]', el).hidden && String(v[a[0]] || '').trim()) ubah[a[0]] = v[a[0]]; });
    if (!Object.keys(ubah).length) return UI.toast('peringatan', 'Belum ada yang dipilih', 'Klik atribut yang ingin diubah, lalu isi nilai barunya.');
    simpan('data.massal', { opd: kode, ids: rows.map(function (r) { return r.id; }), ubah: ubah, alasan: v.alasan }, { form: fm, popup: true, sukses: petugas ? 'Perubahan diterapkan' : 'Usulan diajukan',
      teks: function (r) { return r.diubah + ' data ' + (r.langsung ? 'diperbarui' : 'menunggu verifikasi PIC') + (r.sama ? ' · ' + r.sama + ' sudah sesuai' : '') + (r.dilewati ? ' · ' + r.dilewati + ' dilewati' : '') + '.'; } })
      .then(function () { m.tutup(); if (HST.data) HST.data.pilih = {}; }, function () { });
  };
}
function teksRilis(x) { return x.iop ? 'Setiap hari (IOP)' : x.harian && !x.rilis ? 'Harian' : (x.rilis_jadwal && x.rilis_jadwal.length ? x.rilis_jadwal : x.rilis ? [x.rilis] : []).map(tglPanjang).join(', ') || '-'; }
function laciDetail(r) {
  var baris = [['No', r.no], ['Prioritas', /^prioritas/i.test(r.prioritas || '') ? r.prioritas : r.prioritas ? 'Non Prioritas' : ''], ['Penghasil data', r.penghasil], ['Jadwal pemutakhiran', r.jadwal], ['Satuan', r.satuan], ['Klasifikasi', r.klasifikasi], ['Dasar hukum', r.dasar_hukum],
    ['Jadwal rilis', teksRilis(r)], ['Terintegrasi IOP', r.iop ? 'Ya' : 'Tidak'], ['Keterangan OPD', r.keterangan], ['Catatan sumber', r.catatan_sumber], ['Sumber', r.sumber === 'USULAN' ? 'Usulan OPD' : 'Impor daftar data'], ['Diperbarui', r.diperbarui ? tglPendek(r.diperbarui) + (r.oleh ? ' oleh ' + r.oleh : '') : '-']];
  UI.laci({ judul: 'Rincian Data', isi: '<h3 style="font-size:17px;line-height:1.35;margin-bottom:10px">' + e(r.nama) + '</h3><div style="margin-bottom:14px">' + Label.status(r.status, r.verifikasi) + '</div>' +
    baris.map(function (x) { return '<div style="display:grid;grid-template-columns:150px 1fr;gap:10px;padding:9px 0;border-bottom:1px solid var(--garis)"><span class="redup">' + x[0] + '</span><span>' + e(x[1] || '-') + '</span></div>'; }).join(''),
    kaki: (r.usulan ? '<button class="btn" data-lihat-usul>' + I('filePen') + 'Lihat usulan</button>' : '') + '<button class="btn" data-tutup>Tutup</button>',
    saatBuka: function (l) { var b = $('[data-lihat-usul]', l.el); if (b) b.onclick = function () { l.tutup(); Usul.laci(r.usulan, r); }; } });
}

/* =============== Kemajuan pemutakhiran (gabungan) + filter & urut per kolom */
var DataProgres = {
  KOMPONEN: [
    { k: 'status', pendek: 'belum dikonfirmasi', label: 'Status dikonfirmasi', ikon: 'checkCircle', warna: '#16A34A', f: 'BELUM', ket: 'Setiap data dinyatakan Tetap, Diubah, Baru, atau Dihapus.', berlaku: function () { return true; }, ok: function (x) { return x.status !== 'BELUM'; } },
    { k: 'rilis', pendek: 'tanpa jadwal rilis', label: 'Jadwal rilis terisi', ikon: 'calendar', warna: '#2A78D6', f: 'K_RILIS', ket: 'Tanggal rilis, atau Harian/IOP, untuk setiap data yang tidak dihapus.', berlaku: function (x) { return x.status !== 'DIHAPUS'; }, ok: function (x) { return !!(x.rilis || x.harian); } },
    { k: 'klas', pendek: 'tanpa klasifikasi', label: 'Klasifikasi terisi', ikon: 'shield', warna: '#7C6FD0', f: 'K_KLAS', ket: 'Data Terbuka, Terbatas, atau Tertutup.', berlaku: function (x) { return x.status !== 'DIHAPUS'; }, ok: function (x) { return !!String(x.klasifikasi || '').trim(); } },
    { k: 'prio', pendek: 'tanpa prioritas', label: 'Prioritas terisi', ikon: 'target', warna: '#D97706', f: 'K_PRIO', ket: 'Prioritas atau Non Prioritas.', berlaku: function (x) { return x.status !== 'DIHAPUS'; }, ok: function (x) { return !!String(x.prioritas || '').trim(); } },
    { k: 'verif', pendek: 'menunggu verifikasi', label: 'Usulan terverifikasi', ikon: 'filePen', warna: '#EC4899', f: 'MENUNGGU', ket: 'Usulan perubahan OPD yang sudah disetujui/ditolak PIC.', berlaku: function (x) { return !!x.verifikasi; }, ok: function (x) { return x.verifikasi !== 'MENUNGGU'; } }
  ],
  hitung: function (rows) {
    var tot = 0, sel = 0;
    var komp = DataProgres.KOMPONEN.map(function (c) {
      var n = 0, ok = 0; rows.forEach(function (x) { if (c.berlaku(x)) { n++; if (c.ok(x)) ok++; } });
      tot += n; sel += ok; return { c: c, n: n, ok: ok, kurang: n - ok, persen: n ? Math.floor(ok / n * 100) : 100 };
    }).filter(function (x) { return x.n; });
    var lengkap = rows.filter(function (x) { return DataProgres.KOMPONEN.every(function (c) { return !c.berlaku(x) || c.ok(x); }); }).length;   // data tercapai = semua komponen yang berlaku sudah lengkap
    return { persen: rows.length ? Math.floor(lengkap / rows.length * 100) : 0, komp: komp, selesai: sel, total: tot, lengkap: lengkap, jumlah: rows.length };
  },
  /* isi variabel template pengingat Pemutakhiran Data: capaian & kekurangan */
  ingat: function (p, d) {
    var kurang = p.komp.filter(function (x) { return x.kurang; });
    return { jenis: 'DATA', tplAwal: p.persen >= 100 ? /apresiasi/i : null, opd: d.opd, judul: 'Pemutakhiran daftar data Tahun ' + Sesi.boot.app.tahun, ringkas: 'kemajuan ' + p.persen + '%' + (kurang.length ? ' · ' + kurang.length + ' komponen kurang' : ' · lengkap'),
      vars: { progres: String(p.persen), total: String(d.rows.length),
        capaian: p.komp.map(function (x) { return (x.kurang ? '⏳ ' : '✅ ') + x.c.label + ': ' + x.persen + '% (' + x.ok + '/' + x.n + ')'; }).join('\n'),
        kurang: kurang.length ? kurang.map(function (x) { return '• ' + x.kurang + ' data ' + x.c.pendek; }).join('\n') : '• Tidak ada — semua sudah lengkap, tinggal dipastikan.',
        kurang_singkat: kurang.length ? kurang.map(function (x) { return x.kurang + ' ' + x.c.pendek; }).join(', ') : 'tidak ada' } };
  },
  modal: function (p, nama, keFilter, ingat) {
    var m = UI.modal({ judul: 'Rincian kemajuan pemutakhiran', ikon: 'activity', warna: 'lime', lebar: true,
      isi: '<div class="prog-rinci"><div class="prog-atas"><div class="cincin besar" style="--p:' + p.persen + '"><b>' + p.persen + '%</b></div><div><b style="font:800 18px var(--f-judul)">' + e(nama) + '</b>' +
        '<p class="redup" style="margin:4px 0 0">Kemajuan = data tercapai dibagi seluruh data (' + angka(p.lengkap) + ' dari ' + angka(p.jumlah) + '). Data tercapai bila semua kelengkapan yang berlaku terisi: ' + p.komp.map(function (x) { return x.c.label.toLowerCase(); }).join(', ') + '. Rincian: ' + angka(p.selesai) + ' dari ' + angka(p.total) + ' butir terpenuhi.</p></div></div>' +
        '<div class="prog-daftar">' + p.komp.map(function (x, i) {
          return '<div class="prog-it" style="--w:' + x.c.warna + ';animation-delay:' + (i * 70) + 'ms"><div class="prog-it-h"><span class="prog-ik">' + I(x.c.ikon) + '</span><div style="flex:1;min-width:0"><b>' + e(x.c.label) + '</b><div class="redup kecil">' + e(x.c.ket) + '</div></div><span class="prog-n">' + x.persen + '%</span></div>' +
            '<div class="prog-bar"><i style="width:' + x.persen + '%"></i></div><div class="baris kecil" style="justify-content:space-between"><span class="redup">' + angka(x.ok) + ' dari ' + angka(x.n) + ' data</span>' +
            (x.kurang ? '<button class="btn k" data-ke-f="' + x.c.f + '">' + I('filter', 'kecil') + 'Tampilkan ' + angka(x.kurang) + ' data yang kurang</button>' : '<span class="pill k p-hijau">' + I('check', 'kecil') + 'Lengkap</span>') + '</div></div>';
        }).join('') + '</div></div>',
      kaki: (ingat ? Ingatkan.tombol('data-ingat-m', 'Ingatkan OPD') : '') + '<button class="btn utama" data-tutup>Tutup</button>' });
    if (ingat) $('[data-ingat-m]', m.el).onclick = function () { m.tutup(); ingat(); };
    $$('[data-ke-f]', m.el).forEach(function (b) { b.onclick = function () { m.tutup(); keFilter(b.dataset.keF); }; });
  }
};
var KolomF = {
  NILAI: {
    prioritas: function (x) { return /^prioritas/i.test(x.prioritas || '') ? 'Prioritas' : x.prioritas ? 'Non Prioritas' : '(kosong)'; },
    klasifikasi: function (x) { return x.klasifikasi || '(kosong)'; },
    status: function (x) { return ({ BELUM: 'Belum', TETAP: 'Tetap', BARU: 'Baru', DIUBAH: 'Diubah', DIHAPUS: 'Dihapus' })[x.status] || x.status; },
    verif: function (x) { return x.verifikasi === 'MENUNGGU' ? 'Menunggu verifikasi' : x.verifikasi === 'DISETUJUI' ? 'Disetujui' : x.verifikasi === 'DITOLAK' ? 'Ditolak' : 'Tanpa usulan'; },
    rilis: function (x) { var t = x.rilis_jadwal && x.rilis_jadwal.length ? x.rilis_jadwal[0] : x.rilis; return x.iop || (x.harian && !x.rilis) ? 'Harian / IOP' : t ? blnTahun(t) : 'Belum berjadwal'; }
  },
  KUNCI_URUT: {
    no: function (x) { return Number(x.no) || 99999; }, nama: function (x) { return String(x.nama).toLowerCase(); }, prioritas: function (x) { return KolomF.NILAI.prioritas(x); },
    klasifikasi: function (x) { return KolomF.NILAI.klasifikasi(x); }, status: function (x) { return KolomF.NILAI.status(x); },
    rilis: function (x) { var t = x.rilis_jadwal && x.rilis_jadwal.length ? x.rilis_jadwal[0] : x.rilis; return x.harian && !t ? '0000' : t || '9999'; }
  },
  JUDUL: { no: 'No', nama: 'Nama Data', prioritas: 'Prioritas', klasifikasi: 'Klasifikasi', status: 'Status', rilis: 'Jadwal Rilis' },
  cocok: function (x, st) {
    var kf = st.kf || {};
    if (kf.nama && String(x.nama + ' ' + (x.usulan ? x.usulan.nama_usulan : '')).toLowerCase().indexOf(kf.nama.toLowerCase()) < 0) return false;
    return ['prioritas', 'klasifikasi', 'status', 'verif', 'rilis'].every(function (k) { return !kf[k] || !kf[k].length || kf[k].indexOf(KolomF.NILAI[k](x)) >= 0; });
  },
  urut: function (rows, st) {
    var s = st.urut; if (!s || !KolomF.KUNCI_URUT[s.k]) return rows;
    var f = KolomF.KUNCI_URUT[s.k];
    return rows.slice().sort(function (a, b) { var p = f(a), q = f(b); return (p < q ? -1 : p > q ? 1 : 0) * s.a || (Number(a.no) || 0) - (Number(b.no) || 0); });
  },
  aktif: function (st, k) { var kf = st.kf || {}; return (k === 'nama' ? !!kf.nama : !!(kf[k] && kf[k].length)) || (k === 'status' && kf.verif && kf.verif.length) || (st.urut && st.urut.k === k); },
  th: function (k, st, gaya) {
    var on = KolomF.aktif(st, k), u = st.urut && st.urut.k === k ? st.urut.a : 0;
    return '<th' + (gaya ? ' style="' + gaya + '"' : '') + '><button type="button" class="th-f' + (on ? ' aktif' : '') + '" data-kolom="' + k + '" aria-label="Filter dan urutkan ' + KolomF.JUDUL[k] + '">' + KolomF.JUDUL[k] +
      '<span class="th-i">' + (u ? I(u > 0 ? 'chevU' : 'chevD', 'kecil') : I('filter', 'kecil')) + '</span></button></th>';
  },
  /* popover filter & urut di bawah judul kolom */
  buka: function (tombol, k, st, semuaRows, segar) {
    $$('.kolom-pop').forEach(function (x) { x.remove(); });
    var kf = st.kf = st.kf || {}, el = document.createElement('div'); el.className = 'kolom-pop'; el.setAttribute('role', 'dialog');
    var daftar = function (kunci, judul) {
      var hit = {}; semuaRows.forEach(function (x) { var v = KolomF.NILAI[kunci](x); hit[v] = (hit[v] || 0) + 1; });
      var nilai = Object.keys(hit).sort(function (a, b) { return kunci === 'rilis' ? (a === 'Harian / IOP' ? -1 : b === 'Harian / IOP' ? 1 : a === 'Belum berjadwal' ? 1 : b === 'Belum berjadwal' ? -1 : KolomF.blnUrut(a) - KolomF.blnUrut(b)) : a.localeCompare(b); });
      var pilih = kf[kunci] || [];
      return '<div class="kp-grup"><div class="kp-sub">' + judul + '</div>' + (nilai.length > 8 ? '<input class="input k kp-cari" placeholder="Cari nilai…" data-kp-cari>' : '') + '<div class="kp-nilai">' +
        nilai.map(function (v) { return '<label class="kp-cek"><input type="checkbox" data-kp="' + kunci + '" value="' + e(v) + '"' + (pilih.indexOf(v) >= 0 ? ' checked' : '') + '><span>' + e(v) + '</span><em>' + hit[v] + '</em></label>'; }).join('') + '</div></div>';
    };
    var urutLabel = k === 'no' || k === 'rilis' ? ['Terkecil/terawal dulu', 'Terbesar/terakhir dulu'] : ['A → Z', 'Z → A'];
    el.innerHTML = '<div class="kp-h"><b>' + KolomF.JUDUL[k] + '</b><button type="button" class="btn hantu ikon k" data-kp-tutup aria-label="Tutup">' + I('x') + '</button></div>' +
      '<div class="kp-urut"><button type="button" data-kp-urut="1" class="' + (st.urut && st.urut.k === k && st.urut.a > 0 ? 'aktif' : '') + '">' + I('chevU', 'kecil') + urutLabel[0] + '</button><button type="button" data-kp-urut="-1" class="' + (st.urut && st.urut.k === k && st.urut.a < 0 ? 'aktif' : '') + '">' + I('chevD', 'kecil') + urutLabel[1] + '</button></div>' +
      (k === 'nama' ? '<div class="kp-grup"><div class="kp-sub">Nama memuat</div><input class="input k" data-kp-teks value="' + e(kf.nama || '') + '" placeholder="mis. sekolah"></div>' : '') +
      (k === 'prioritas' || k === 'klasifikasi' || k === 'rilis' ? daftar(k, 'Tampilkan hanya') : '') +
      (k === 'status' ? daftar('status', 'Status') + daftar('verif', 'Verifikasi usulan') : '') +
      '<div class="kp-k"><button type="button" class="btn hantu k" data-kp-reset>Reset kolom</button><span class="spasi"></span><button type="button" class="btn utama k" data-kp-ok>' + I('check', 'kecil') + 'Terapkan</button></div>';
    document.body.appendChild(el);
    var r = tombol.getBoundingClientRect(), w = el.offsetWidth;
    el.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left)) + window.scrollX + 'px'; el.style.top = r.bottom + 6 + window.scrollY + 'px';
    var tutup = function () { el.remove(); document.removeEventListener('mousedown', luar, true); document.removeEventListener('keydown', esc); };
    var luar = function (ev) { if (!el.contains(ev.target) && !ev.target.closest('[data-kolom]')) tutup(); };
    var esc = function (ev) { if (ev.key === 'Escape') tutup(); };
    setTimeout(function () { document.addEventListener('mousedown', luar, true); document.addEventListener('keydown', esc); }, 0);
    var terap = function () {
      var grup = {}; $$('[data-kp]', el).forEach(function (c) { grup[c.dataset.kp] = grup[c.dataset.kp] || []; if (c.checked) grup[c.dataset.kp].push(c.value); });
      Object.keys(grup).forEach(function (g) { kf[g] = grup[g]; });
      var t = $('[data-kp-teks]', el); if (t) kf.nama = t.value.trim();
      st.hal = 1; tutup(); segar();
    };
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-kp-tutup')) return tutup();
      if (b.dataset.kpUrut) { var a = Number(b.dataset.kpUrut); st.urut = st.urut && st.urut.k === k && st.urut.a === a ? null : { k: k, a: a }; return terap(); }
      if (b.hasAttribute('data-kp-reset')) { if (k === 'nama') kf.nama = ''; else if (k === 'status') { kf.status = []; kf.verif = []; } else kf[k] = []; if (st.urut && st.urut.k === k) st.urut = null; st.hal = 1; tutup(); return segar(); }
      if (b.hasAttribute('data-kp-ok')) terap();
    });
    el.addEventListener('input', function (ev) { if (ev.target.hasAttribute('data-kp-cari')) { var q = ev.target.value.toLowerCase(); $$('.kp-cek', ev.target.parentNode).forEach(function (l) { l.hidden = l.textContent.toLowerCase().indexOf(q) < 0; }); } });
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.matches('[data-kp-teks]')) terap(); });
    var f0 = $('[data-kp-teks]', el); if (f0) f0.focus();
  },
  blnUrut: function (s) { var p = String(s).split(' '); return (Number(p[1]) || 0) * 100 + Math.max(0, BLN.indexOf(p[0])); },
  pita: function (st) {                                       // daftar filter kolom yang aktif
    var kf = st.kf || {}, it = [];
    if (kf.nama) it.push(['nama', 'Nama memuat "' + kf.nama + '"']);
    ['prioritas', 'klasifikasi', 'status', 'verif', 'rilis'].forEach(function (k) { if (kf[k] && kf[k].length) it.push([k, (k === 'verif' ? 'Verifikasi' : KolomF.JUDUL[k]) + ': ' + kf[k].join(', ')]); });
    if (st.urut) it.push(['urut', 'Urut ' + KolomF.JUDUL[st.urut.k] + (st.urut.a > 0 ? ' ↑' : ' ↓')]);
    return it.length ? '<div class="pita-filter">' + I('filter', 'kecil') + it.map(function (x) { return '<span class="chip k aktif">' + e(x[1]) + '<button type="button" data-hapus-kf="' + x[0] + '" aria-label="Hapus filter">' + I('x', 'kecil') + '</button></span>'; }).join('') + '<button type="button" class="tautan" data-hapus-kf="SEMUA">Hapus semua</button></div>' : '';
  }
};

Router.daftar('data', {
  judul: 'Pemutakhiran Data', sub: function () { var o = Sesi.opdObj(); return 'Daftar Data Sektoral Tahun ' + Sesi.boot.app.tahun + (o && Sesi.me.peran !== 'OPD' ? ' · <b>' + e(o.nama) + '</b>' : ''); },
  label: 'Pemutakhiran daftar data', opdWajib: true, opdKemajuan: true, cari: 'Cari nama data sektoral…', kerangka: 'tabel',
  muat: function () { return [['data.list', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, r = d.ringkas, tulis = Sesi.bisaTulis(), q = String(st.cari || '').toLowerCase(), f = st.f || 'SEMUA', fr = st.fr || '';
    st.pilih = st.pilih || {};
    var tglRilis = function (x) { return x.rilis_jadwal && x.rilis_jadwal.length ? x.rilis_jadwal : x.rilis ? [x.rilis] : []; };
    var KF_K = { K_RILIS: 'rilis', K_KLAS: 'klas', K_PRIO: 'prio' }, kompF = KF_K[f] && DataProgres.KOMPONEN.filter(function (c) { return c.k === KF_K[f]; })[0];
    var cocokF = function (x) { return f === 'SEMUA' || (kompF ? kompF.berlaku(x) && !kompF.ok(x) : f === 'TANPA_RILIS' ? (['TETAP', 'BARU', 'DIUBAH'].indexOf(x.status) >= 0 && x.verifikasi !== 'DITOLAK' && !x.rilis && !x.harian) : f === 'MENUNGGU' ? x.verifikasi === 'MENUNGGU' : x.status === f); };
    var cocokR = function (x) { return !fr || (fr === 'KOSONG' ? !x.rilis && !x.harian : fr === 'HARIAN' ? !!x.harian : tglRilis(x).indexOf(fr) >= 0); };
    var perTgl = {}, nHarian = 0, nKosong = 0;                     // pilihan filter jadwal rilis + jumlahnya
    d.rows.forEach(function (x) { if (x.status === 'DIHAPUS') return; if (x.harian) nHarian++; else if (!x.rilis) nKosong++; tglRilis(x).forEach(function (t) { perTgl[t] = (perTgl[t] || 0) + 1; }); });
    var rows = KolomF.urut(d.rows.filter(function (x) { return cocokF(x) && cocokR(x) && KolomF.cocok(x, st) && (!q || (x.nama + ' ' + (x.usulan ? x.usulan.nama_usulan : '') + ' ' + x.no).toLowerCase().indexOf(q) >= 0); }), st);
    var prog = DataProgres.hitung(d.rows), labelF = { K_RILIS: 'Jadwal rilis kosong', K_KLAS: 'Klasifikasi kosong', K_PRIO: 'Prioritas kosong', TANPA_RILIS: 'Aktif tanpa jadwal rilis' }[f];
    var hl = Hal.potong(rows, st), tampil = hl.rows;
    var dipilih = d.rows.filter(function (x) { return st.pilih[x.id]; });
    var chip = function (k, l, n) { return '<button class="chip' + (f === k ? ' aktif' : '') + '" data-f="' + k + '">' + l + (n !== undefined ? ' <span class="n">' + n + '</span>' : '') + '</button>'; };
    var alat = '<div class="kartu" style="margin-bottom:16px"><div class="baris"><div class="chips" style="flex:1">' + chip('SEMUA', 'Semua', r.total) + chip('BELUM', 'Belum', r.BELUM) + chip('TETAP', 'Tetap', r.TETAP) + chip('BARU', 'Baru', r.BARU) + chip('DIUBAH', 'Diubah', r.DIUBAH) + chip('DIHAPUS', 'Dihapus', r.DIHAPUS) +
      (r.menunggu ? chip('MENUNGGU', 'Menunggu verifikasi', r.menunggu) : '') + (labelF ? '<button class="chip aktif" data-f="' + f + '">' + I('filter', 'kecil') + labelF + ' <span class="n">' + rows.length + '</span> ' + I('x', 'kecil') + '</button>' : '') + '</div>' + (Sesi.peran('SUPER_ADMIN PIC') && d.opd !== 'SEMUA' ? Ingatkan.tombol('data-aksi="ingat-data" data-tip="Kirim pengingat WhatsApp berisi capaian dan kekurangan ke pengelola data OPD"', 'Ingatkan OPD') : '') + (tulis ? '<button class="btn utama" data-aksi="baru">' + I('plusCircle') + 'Tambah Usulan Data Baru</button>' : '') + '</div>' +
      '<div class="baris" style="margin-top:12px"><label class="kecil tebal" for="f-rilis-sama">' + I('calendar', 'kecil') + ' Jadwal rilis</label><select class="select k" id="f-rilis-sama" data-fr style="width:auto;min-width:200px"><option value="">Semua jadwal rilis</option>' +
        (nHarian ? '<option value="HARIAN"' + (fr === 'HARIAN' ? ' selected' : '') + '>Harian / IOP (' + nHarian + ')</option>' : '') + (nKosong ? '<option value="KOSONG"' + (fr === 'KOSONG' ? ' selected' : '') + '>Belum berjadwal (' + nKosong + ')</option>' : '') +
        Object.keys(perTgl).sort().map(function (t) { return '<option value="' + t + '"' + (fr === t ? ' selected' : '') + '>' + e(tglPanjang(t)) + ' (' + perTgl[t] + ')</option>'; }).join('') + '</select>' +
        (fr && tulis ? '<button class="btn k" data-aksi="pilih-tersaring">' + I('check', 'kecil') + 'Pilih semua ' + rows.length + ' data ini</button>' : '') + '</div>' +
      '<button type="button" class="prog-ringkas" data-aksi="progres" aria-label="Lihat rincian kemajuan pemutakhiran"><span class="prog-teks"><b class="tnum">Kemajuan pemutakhiran ' + prog.persen + '%</b><small>' + [angka(r.terkonfirmasi) + '/' + angka(r.total) + ' dikonfirmasi'].concat(prog.komp.filter(function (x) { return x.kurang && x.c.k !== 'status'; }).map(function (x) { return angka(x.kurang) + ' ' + x.c.pendek; }).slice(0, 3)).join(' · ') + (prog.persen >= 100 ? ' · semua lengkap' : '') + '</small></span>' +
      '<span class="prog-multi">' + prog.komp.map(function (x) { return '<i style="flex:' + x.n + ';--w:' + x.c.warna + '" title="' + e(x.c.label + ': ' + x.persen + '%') + '"><b style="width:' + x.persen + '%"></b></i>'; }).join('') + '</span><b class="tnum prog-pct">' + prog.persen + '%</b><span class="prog-lihat">Rincian' + I('chevR', 'kecil') + '</span></button>' +
      '<div class="baris" style="margin-top:10px">' +
      (r.tanpaRilis ? '<button class="pill p-kuning" style="border:0;cursor:pointer" data-f="TANPA_RILIS">' + I('alert') + r.tanpaRilis + ' data aktif belum berjadwal rilis</button>' : r.aktif && !prog.komp.some(function (x) { return x.c.k === 'rilis' && x.kurang; }) ? '<span class="pill p-hijau">' + I('calCheck') + 'Jadwal rilis lengkap</span>' : '') + '</div></div>';
    var semuaTerpilih = tampil.length && tampil.every(function (x) { return st.pilih[x.id]; });
    var semuaTersaring = rows.length && rows.every(function (x) { return st.pilih[x.id]; });
    var spanduk = tulis && semuaTerpilih && rows.length > tampil.length ? '<div class="pita-pilih">' + (semuaTersaring ? 'Semua <b>' + rows.length + '</b> data yang tersaring dipilih. <button class="tautan" data-aksi="batal-pilih">Batalkan pilihan</button>' :
      '<b>' + tampil.length + '</b> data di halaman ini dipilih. <button class="tautan" data-aksi="pilih-tersaring">Pilih semua ' + rows.length + ' data yang tersaring</button>') + '</div>' : '';
    var tabel = KolomF.pita(st) + spanduk + '<div class="tabel-wrap"><table class="tabel kartu-hp"><thead><tr>' + (tulis ? '<th style="width:44px"><label class="cek" style="padding:0"><input type="checkbox" data-pilih-semua' + (semuaTerpilih ? ' checked' : '') + ' aria-label="Pilih semua di halaman ini"></label></th>' : '') +
      KolomF.th('no', st, 'width:64px') + KolomF.th('nama', st) + KolomF.th('prioritas', st) + KolomF.th('klasifikasi', st) + KolomF.th('status', st) + KolomF.th('rilis', st) + '<th style="width:60px;text-align:right">Aksi</th></tr></thead><tbody>' +
      (tampil.length ? tampil.map(function (x) {
        var u = x.usulan, coret = x.status === 'DIHAPUS';
        return '<tr class="' + (st.pilih[x.id] ? 'pilih ' : '') + (tulis ? 'ada-cek' : '') + '">' + (tulis ? '<td class="cek-sel"><label class="cek" style="padding:0"><input type="checkbox" data-pilih="' + x.id + '"' + (st.pilih[x.id] ? ' checked' : '') + ' aria-label="Pilih ' + e(x.nama) + '"></label></td>' : '') +
          '<td class="redup tnum" data-l="No">' + e(x.no) + '</td><td><div class="nama-data">' + (u ? '<span class="titik-usul" data-usul="' + x.id + '" title="Lihat usulan perubahan"></span>' : '') + '<a href="#" data-detail="' + x.id + '" style="text-decoration:none" class="' + (coret ? 'coret' : '') + '">' + e(x.nama) + '</a>' +
          (u && u.jenis === 'UBAH' && u.nama_usulan !== x.nama ? '<small>' + I('arrowR', 'kecil') + ' Usulan: ' + e(u.nama_usulan) + '</small>' : '<small>' + e(x.penghasil || d.nama_opd) + (x.jadwal ? ' · ' + e(x.jadwal) : '') + '</small>') +
          (x.catatan_sumber && x.status === 'BELUM' ? '<small style="color:#A16207">' + I('info', 'kecil') + ' ' + e(x.catatan_sumber.slice(0, 120)) + '</small>' : '') + '</div></td>' +
          '<td data-l="Prioritas">' + Label.prioritas(x.prioritas) + '</td><td data-l="Klasifikasi">' + Label.klasifikasi(x.klasifikasi) + '</td>' +
          '<td data-l="Status"><span ' + (u ? 'data-usul="' + x.id + '" style="cursor:pointer"' : '') + '>' + Label.status(x.status, x.verifikasi) + '</span></td>' +
          '<td data-l="Rilis">' + (x.iop ? '<span class="tgl-chip iop" title="Terintegrasi IOP: rilis setiap hari">' + I('refresh', 'kecil') + 'IOP · Harian</span>' : x.harian && !x.rilis ? '<span class="tgl-chip iop">' + I('refresh', 'kecil') + 'Harian</span>' :
            x.rilis ? '<span class="tgl-chip" title="' + e(tglRilis(x).map(tglPanjang).join(', ')) + '">' + I('calendar', 'kecil') + blnTahun(tglRilis(x)[0]) + (tglRilis(x).length > 1 ? ' <b class="tgl-lain">+' + (tglRilis(x).length - 1) + '</b>' : '') + '</span>' : x.status === 'DIHAPUS' ? '<span class="tgl-chip tk">' + I('calendar', 'kecil') + '-</span>' :
            tulis && x.status !== 'BELUM' ? '<button class="tgl-chip tk" data-rilis-cepat="' + x.id + '" style="cursor:pointer">' + I('plus', 'kecil') + 'Atur</button>' : '<span class="tgl-chip tk">Belum</span>') + '</td>' +
          '<td class="aksi-sel" style="text-align:right"><button class="btn hantu ikon k" data-menu="' + x.id + '" aria-label="Aksi untuk ' + e(x.nama) + '">' + I('more') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="8">' + UI.kosong('data', d.rows.length ? 'Tidak ada data yang cocok' : 'Daftar data OPD ini masih kosong', d.rows.length ? 'Ubah filter atau kata pencarian.' : 'Admin dapat mengimpor daftar data di Pengaturan → Migrasi Data, atau tambahkan usulan data baru.') + '</td></tr>') +
      '</tbody></table><div class="kaki-tabel"><span class="kecil tebal">Ringkasan Status:</span><span class="pill">Tetap: ' + r.TETAP + '</span><span class="pill p-lavender">Baru: ' + r.BARU + '</span><span class="pill p-kuning">Diubah: ' + r.DIUBAH + '</span><span class="pill p-merah">Dihapus: ' + r.DIHAPUS + '</span><span class="pill p-garis">Belum: ' + r.BELUM + '</span><span class="spasi"></span>' +
      '<a href="#/kalender" class="tebal" style="color:#526600;text-decoration:none;display:inline-flex;gap:6px;align-items:center">' + I('calendar') + 'Lihat Kalender Publikasi ' + Sesi.boot.app.tahun + I('arrowR', 'kecil') + '</a></div>' + Hal.kaki(hl, 'data') + '</div>';
    var bisaTetap = dipilih.filter(function (x) { return (x.status === 'BELUM' || x.status === 'TETAP') && x.verifikasi !== 'MENUNGGU'; });
    var bisaRilis = dipilih.filter(function (x) { return ['TETAP', 'BARU', 'DIUBAH'].indexOf(x.status) >= 0 && x.verifikasi !== 'DITOLAK'; });
    var bisaAtr = dipilih.filter(function (x) { return x.verifikasi !== 'MENUNGGU' && x.status !== 'BARU' && x.status !== 'DIHAPUS'; });
    var massal = dipilih.length ? '<div class="massal"><b>' + dipilih.length + ' data dipilih</b><span class="spasi"></span>' +
      (bisaAtr.length ? '<button class="btn k" data-aksi="atr-massal" style="background:#D6F76B;color:#1E1B2E;border-color:#D6F76B">' + I('pencil') + (Sesi.peran('SUPER_ADMIN PIC') ? 'Ubah atribut (' : 'Usulkan ubah atribut (') + bisaAtr.length + ')</button>' : '') +
      (bisaTetap.length ? '<button class="btn utama k" data-aksi="tetap-massal">' + I('check') + 'Tandai Tetap (' + bisaTetap.length + ')</button>' : '') +
      (bisaRilis.length ? '<button class="btn k" data-aksi="rilis-massal" style="background:transparent;color:#fff;border-color:#4A4560">' + I('calendar') + 'Atur rilis (' + bisaRilis.length + ')</button>' : '') +
      '<button class="btn hantu k" data-aksi="batal-pilih" style="color:#C9C3DD">Batal</button></div>' : '';
    var cari = function (id) { return d.rows.filter(function (x) { return x.id === id; })[0]; };
    ctx.on('click', '[data-f]', function (ev, b) { st.f = st.f === b.dataset.f && b.dataset.f !== 'SEMUA' ? 'SEMUA' : b.dataset.f; st.hal = 1; Router.segarkanDiam(); });
    Hal.pasang(ctx, st);
    ctx.on('change', '[data-fr]', function (ev, x) { st.fr = x.value; st.hal = 1; Router.segarkanDiam(); });
    ctx.aksi('pilih-tersaring', function () { rows.forEach(function (x) { st.pilih[x.id] = 1; }); Router.segarkanDiam(); });
    ctx.aksi('atr-massal', function () { modalMassal(bisaAtr, d.opd); });
    var ingatData = function () { Ingatkan.buka(DataProgres.ingat(prog, d)); };
    ctx.aksi('ingat-data', ingatData);
    ctx.aksi('progres', function () { DataProgres.modal(prog, d.nama_opd, function (kf) { st.f = kf; st.hal = 1; Router.segarkanDiam(); }, Sesi.peran('SUPER_ADMIN PIC') && d.opd !== 'SEMUA' ? ingatData : null); });
    ctx.on('click', '[data-kolom]', function (ev, b) { KolomF.buka(b, b.dataset.kolom, st, d.rows, function () { Router.segarkanDiam(); }); });
    ctx.on('click', '[data-hapus-kf]', function (ev, b) { var k = b.dataset.hapusKf; if (k === 'SEMUA') { st.kf = {}; st.urut = null; } else if (k === 'urut') st.urut = null; else if (k === 'nama') st.kf.nama = ''; else st.kf[k] = []; st.hal = 1; Router.segarkanDiam(); });
    ctx.on('change', '[data-pilih]', function (ev, x) { if (x.checked) st.pilih[x.dataset.pilih] = 1; else delete st.pilih[x.dataset.pilih]; Router.segarkanDiam(); });
    ctx.on('change', '[data-pilih-semua]', function (ev, x) { tampil.forEach(function (r2) { if (x.checked) st.pilih[r2.id] = 1; else delete st.pilih[r2.id]; }); Router.segarkanDiam(); });
    ctx.aksi('batal-pilih', function () { st.pilih = {}; Router.segarkanDiam(); });
    ctx.aksi('tetap-massal', function () { modalTetap(bisaTetap, d.opd); });
    ctx.aksi('rilis-massal', function () { modalTetap(bisaRilis, d.opd, 'rilis'); });
    ctx.aksi('baru', function () { Usul.form('BARU', null, d.opd); });
    ctx.on('click', '[data-usul]', function (ev, b) { var x = cari(b.dataset.usul); if (x.usulan) Usul.laci(x.usulan, x); });
    ctx.on('click', '[data-detail]', function (ev, b) { ev.preventDefault(); laciDetail(cari(b.dataset.detail)); });
    ctx.on('click', '[data-rilis-cepat]', function (ev, b) { modalTetap([cari(b.dataset.rilisCepat)], d.opd, 'rilis'); });
    ctx.on('click', '[data-menu]', function (ev, b) {
      var x = cari(b.dataset.menu), menunggu = x.verifikasi === 'MENUNGGU', aktif = ['TETAP', 'BARU', 'DIUBAH'].indexOf(x.status) >= 0 && x.verifikasi !== 'DITOLAK';
      var bisaUbah = tulis && !menunggu && (x.status === 'BELUM' || x.status === 'TETAP' || (x.status === 'DIUBAH' && x.verifikasi === 'DISETUJUI'));
      UI.menu(b, [
        tulis && (x.status === 'BELUM' || x.status === 'TETAP') && !menunggu ? { label: x.status === 'TETAP' ? 'Ubah konfirmasi & jadwal rilis' : 'Konfirmasi tetap & jadwal rilis', ikon: 'checkCircle', aksi: function () { modalTetap([x], d.opd); } } : null,
        tulis && aktif && x.status !== 'TETAP' && !menunggu ? { label: 'Ubah jadwal rilis', ikon: 'calendar', aksi: function () { modalTetap([x], d.opd, 'rilis'); } } : null,
        bisaUbah ? { label: 'Usulkan perubahan', ikon: 'pencil', aksi: function () { Usul.form('UBAH', x, d.opd); } } : null,
        bisaUbah ? { label: 'Usulkan penghapusan', ikon: 'trash', aksi: function () { Usul.form('HAPUS', x, d.opd); } } : null,
        x.usulan ? { label: 'Lihat usulan', ikon: 'filePen', aksi: function () { Usul.laci(x.usulan, x); } } : null,
        tulis && (x.rilis || x.harian) ? { label: 'Pilih semua dengan jadwal rilis sama', ikon: 'calCheck', aksi: function () {
          var k2 = x.harian && !x.rilis ? 'HARIAN' : tglRilis(x)[0]; st.fr = k2; st.hal = 1;
          d.rows.forEach(function (y) { if (y.status !== 'DIHAPUS' && (k2 === 'HARIAN' ? y.harian : tglRilis(y).indexOf(k2) >= 0)) st.pilih[y.id] = 1; }); Router.segarkanDiam();
          UI.toast('info', 'Data dipilih', 'Semua data dengan jadwal rilis ' + (k2 === 'HARIAN' ? 'harian' : tglPanjang(k2)) + ' dipilih.'); } } : null,
        tulis && x.status === 'TETAP' ? { label: 'Batalkan konfirmasi', ikon: 'refresh', aksi: function () { simpan('data.reset', { opd: d.opd, ids: [x.id] }, { sukses: 'Konfirmasi dibatalkan', teks: 'Status kembali menjadi Belum.' }); } } : null,
        { garis: true }, { label: 'Rincian data', ikon: 'info', aksi: function () { laciDetail(x); } }
      ]);
    });
    return alat + tabel + massal;
  }
});

/* =============== KALENDER PUBLIKASI */
var ULANG = { Bulanan: 1, Triwulanan: 3, Semesteran: 6 };
Router.daftar('kalender', {
  judul: function () { return 'Kalender Publikasi ' + Sesi.boot.app.tahun; }, sub: function () { var o = Sesi.opdObj(); return 'Jadwal rilis data sektoral · ' + (Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD' ? 'Semua OPD' : e(o ? o.nama : '')); },
  cari: 'Cari data atau OPD…', kerangka: 'daftar',
  muat: function () { return [['data.kalender', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, th = d.tahun, q = String(st.cari || '').toLowerCase();
    var items = [];
    d.item.forEach(function (it) {
      if (q && (it.nama + ' ' + it.opd).toLowerCase().indexOf(q) < 0) return;
      items.push(Object.assign({ asli: true }, it));
      var n = ULANG[it.jadwal]; if (!st.ulang || !n || it.ke > 1 || d.item.some(function (y) { return y.id === it.id && y.ke > 1; })) return;
      var t = keTgl(it.rilis), hr = t.getDate();
      for (var m = t.getMonth() + n; m < 12; m += n) { var max = new Date(th, m + 1, 0).getDate(); items.push(Object.assign({}, it, { rilis: th + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + Math.min(hr, max)).slice(-2), asli: false })); }
    });
    var perBln = BLN.map(function () { return 0; }); items.forEach(function (it) { perBln[keTgl(it.rilis).getMonth()]++; });
    var bln = st.bln !== undefined ? st.bln : (function () { var now = new Date(); if (now.getFullYear() === th) return now.getMonth(); for (var i = 0; i < 12; i++) if (perBln[i]) return i; return 0; })();
    var maks = Math.max(1, Math.max.apply(null, perBln));
    var ubin = '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">' + BULAN.map(function (b, i) {
      var a = perBln[i] / maks, warna = perBln[i] ? 'rgba(214,247,107,' + (0.25 + a * 0.75).toFixed(2) + ')' : '#fff';
      return '<button class="kartu" data-bln="' + i + '" style="border:2px solid ' + (i === bln ? '#1E1B2E' : 'transparent') + ';background:' + warna + ';text-align:left;padding:14px;cursor:pointer"><div class="kecil tebal">' + b + '</div><div style="font:800 24px var(--f-judul)">' + perBln[i] + '</div><div class="redup kecil">rilis data</div></button>';
    }).join('') + '</div>';
    var diBulan = items.filter(function (it) { return keTgl(it.rilis).getMonth() === bln; }).sort(function (a, b) { return a.rilis < b.rilis ? -1 : 1; });
    var tanda = {}; diBulan.forEach(function (it) { tanda[it.rilis] = (tanda[it.rilis] || 0) + 1; });
    var grup = {}; diBulan.forEach(function (it) { (grup[it.rilis] = grup[it.rilis] || []).push(it); });
    var daftar = Object.keys(grup).length ? Object.keys(grup).map(function (t) {
      var dt = keTgl(t);
      return '<div style="display:grid;grid-template-columns:64px 1fr;gap:14px;padding:12px 0;border-top:1px solid var(--garis)" id="tgl-' + t + '"><div class="chip-ikon peach" style="width:56px;height:56px;flex-direction:column;line-height:1;font:800 20px var(--f-judul)">' + dt.getDate() + '<small style="font:600 11px var(--f-isi)">' + HARI[dt.getDay()].slice(0, 3) + '</small></div><div style="display:grid;gap:8px">' +
        grup[t].map(function (it) { return '<div class="baris" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>' + e(it.nama) + '</b><div class="redup kecil">' + e(it.opd) + ' · ' + e(it.jadwal || '-') + (it.asli ? '' : ' · pengulangan berkala') + '</div></div>' + Label.status(it.status) + '</div>'; }).join('') + '</div></div>';
    }).join('') : UI.kosong('data', 'Tidak ada rilis di bulan ini', 'Pilih bulan lain atau aktifkan pengulangan berkala.');
    var kiri = '<div class="kartu"><div class="kartu-h"><h3>' + BULAN[bln] + ' ' + th + '</h3><span class="kanan redup kecil">' + diBulan.length + ' rilis</span></div>' + kalenderMini(th, bln, tanda) +
      '<div class="baris" style="margin-top:14px;border-top:1px solid var(--garis);padding-top:12px">' + F.saklar('ulang', !!st.ulang, { data: 'data-ulang' }) + '<span class="kecil"><b>Tampilkan pengulangan berkala</b><br><span class="redup">Bulanan, triwulanan, dan semesteran</span></span></div></div>';
    ctx.on('click', '[data-bln]', function (ev, b) { st.bln = +b.dataset.bln; Router.segarkanDiam(); });
    ctx.on('change', '[data-ulang]', function (ev, x) { st.ulang = x.checked; Router.segarkanDiam(); });
    ctx.on('click', '.kal [data-tgl]', function (ev, x) { var el = document.getElementById('tgl-' + x.dataset.tgl); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    ctx.aksi('excel', function () {
      Ekspor.excel('Kalender Publikasi ' + th, [{ nama: 'Kalender ' + th, kolom: ['Tanggal Rilis', 'Bulan', 'Nama Data', 'OPD', 'Jadwal Pemutakhiran', 'Status', 'Jenis'],
        baris: items.slice().sort(function (a, b) { return a.rilis < b.rilis ? -1 : 1; }).map(function (it) { return [it.rilis, BULAN[keTgl(it.rilis).getMonth()], it.nama, it.opd, it.jadwal, it.status, it.asli ? 'Rilis utama' : 'Pengulangan'] }) }]);
    });
    ctx.aksi('cetak', function () {
      Ekspor.pratinjau(Ekspor.tabelHtml('Kalender Publikasi Data Sektoral ' + th, ['Tanggal', 'Nama Data', 'OPD', 'Jadwal', 'Status'],
        items.slice().sort(function (a, b) { return a.rilis < b.rilis ? -1 : 1; }).map(function (it) { return [tglPendek(it.rilis), it.nama, it.opd, it.jadwal, it.status]; }), Sesi.opd === 'SEMUA' ? 'Semua OPD' : (Sesi.opdObj() || {}).nama), 'Kalender Publikasi');
    });
    return (d.tanpaRilis ? '<div class="kartu baris" style="margin-bottom:16px;background:#FEF9C3;box-shadow:none"><span style="color:#A16207">' + I('alert') + '</span><b style="flex:1">' + d.tanpaRilis + ' data aktif belum memiliki jadwal rilis.</b><a class="btn k" href="#/data" onclick="(HST.data=HST.data||{}).f=\'TANPA_RILIS\'">Lengkapi ' + I('arrowR', 'kecil') + '</a></div>' : '') +
      '<div class="baris" style="margin-bottom:14px"><span class="redup">' + d.item.length + ' jadwal rilis' + (d.harian ? ' · <b>' + d.harian + ' data rilis harian / IOP</b> (tidak tampil di kalender)' : '') + (st.ulang ? ' · ' + items.length + ' jadwal termasuk pengulangan' : '') + '</span><span class="spasi"></span><button class="btn k" data-aksi="cetak">' + I('printer') + 'Cetak / PDF</button><button class="btn k" data-aksi="excel">' + I('sheet') + 'Unduh Excel</button></div>' +
      ubin + '<div class="dash" style="margin-top:20px;grid-template-columns:360px minmax(0,1fr)">' + kiri + '<div class="kartu"><div class="kartu-h"><h3>Daftar Rilis ' + BULAN[bln] + '</h3></div>' + daftar + '</div></div>';
  }
});

/* =============== USULAN PERUBAHAN */
Router.daftar('usulan', {
  judul: 'Usulan Perubahan', sub: function () { return Sesi.opd === 'SEMUA' && Sesi.me.peran !== 'OPD' ? 'Semua OPD' : e((Sesi.opdObj() || {}).nama || ''); },
  cari: 'Cari nama data atau pengaju…', kerangka: 'daftar',
  muat: function () { return [['usulan.list', { opd: Sesi.p() }]]; },
  render: function (ctx, h) {
    var d = h[0], st = ctx.st, q = String(st.cari || '').toLowerCase(), status = st.status || 'SEMUA', pic = Sesi.peran('SUPER_ADMIN PIC'), tab = st.tab || 'SEMUA';
    var diampu = Sesi.me.opd_diampu || [];
    var rows = d.rows.filter(function (u) {
      return (status === 'SEMUA' || u.status === status) && (!q || (u.nama_usulan + ' ' + u.nama_lama + ' ' + u.pengaju_nama + ' ' + u.opd).toLowerCase().indexOf(q) >= 0) &&
        (tab === 'SEMUA' || (Sesi.me.peran === 'PIC' ? diampu.indexOf(u.kode_opd) >= 0 : u.milikSaya));
    });
    if (pic) rows = rows.map(function (u, i) { return [u, i]; }).sort(function (a, b) { return (a[0].status === 'MENUNGGU' ? 0 : 1) - (b[0].status === 'MENUNGGU' ? 0 : 1) || a[1] - b[1]; }).map(function (x) { return x[0]; });   // yang perlu diverifikasi tampil dulu
    var r = d.ringkas; st.pilihU = st.pilihU || {};
    var hl = Hal.potong(rows, st), tampilU = hl.rows, bisaPilih = function (u) { return pic && u.status === 'MENUNGGU'; };
    var dipilihU = d.rows.filter(function (u) { return st.pilihU[u.id] && bisaPilih(u); });
    var menungguDiHal = tampilU.filter(bisaPilih);
    var alat = '<div class="kartu" style="margin-bottom:18px"><div class="baris">' + (Sesi.me.peran !== 'OPD' ? '<div class="segmen"><button class="' + (tab === 'SEMUA' ? 'aktif' : '') + '" data-tab="SEMUA">Semua OPD</button><button class="' + (tab === 'SAYA' ? 'aktif' : '') + '" data-tab="SAYA">' + (Sesi.me.peran === 'PIC' ? 'OPD Saya' : 'Ajuan Saya') + '</button></div>' : '<div class="segmen"><button class="' + (tab === 'SEMUA' ? 'aktif' : '') + '" data-tab="SEMUA">Semua Usulan OPD</button><button class="' + (tab === 'SAYA' ? 'aktif' : '') + '" data-tab="SAYA">Ajuan Saya</button></div>') +
      '<span class="spasi"></span><span class="kecil tebal">Status:</span><select class="select" style="width:180px" data-status>' + [['SEMUA', 'Semua Status'], ['MENUNGGU', 'Menunggu (' + r.MENUNGGU + ')'], ['DISETUJUI', 'Disetujui (' + r.DISETUJUI + ')'], ['DITOLAK', 'Ditolak (' + r.DITOLAK + ')'], ['DIBATALKAN', 'Dibatalkan']]
        .map(function (x) { return '<option value="' + x[0] + '"' + (status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      (Sesi.bisaTulis() ? '<button class="btn utama" data-aksi="ajukan">' + I('plus') + 'Ajukan Perubahan</button>' : '') + '</div>' +
      (menungguDiHal.length ? '<div class="baris" style="margin-top:12px;border-top:1px solid var(--garis);padding-top:12px"><label class="cek" style="padding:0"><input type="checkbox" data-pilih-u-semua' + (menungguDiHal.every(function (u) { return st.pilihU[u.id]; }) ? ' checked' : '') + '> <span class="kecil tebal">Pilih semua usulan menunggu di halaman ini (' + menungguDiHal.length + ')</span></label>' +
        (rows.filter(bisaPilih).length > menungguDiHal.length ? '<button class="tautan kecil" data-aksi="pilih-u-semua">Pilih semua ' + rows.filter(bisaPilih).length + ' usulan menunggu</button>' : '') + '</div>' : '') + '</div>';
    var kartu = rows.length ? '<div class="grid g3">' + tampilU.map(function (u) {
      var rc = u.rincian || {}, deskripsi = u.jenis === 'HAPUS' ? 'Usulan penghapusan: ' + u.alasan : u.jenis === 'BARU' ? 'Data baru · ' + (rc.jadwal || '') + (rc.rilis ? ' · rilis ' + tglPendek(rc.rilis) : '') + '. ' + u.alasan :
        (u.nama_usulan && u.nama_usulan !== u.nama_lama ? 'Dari "' + u.nama_lama + '". ' : '') + u.alasan;
      var aksi = u.status === 'MENUNGGU' && pic ? '<div class="grid g2" style="gap:10px;width:100%"><button class="btn garis-hijau k" data-setuju="' + u.id + '">' + I('checkCircle') + 'Setujui</button><button class="btn garis-merah k" data-tolak="' + u.id + '">' + I('xCircle') + 'Tolak</button></div>' : '';
      var kanan = u.status === 'DISETUJUI' ? '<span class="kecil" style="color:#16A34A;margin-left:auto">Terverifikasi PIC</span>' : u.status === 'DITOLAK' ? '<span class="kecil" style="color:#991B1B;margin-left:auto" title="' + e(u.catatan_verifikator) + '">Ditolak: lihat alasan</span>' :
        u.status === 'MENUNGGU' && u.milikSaya && !pic ? '<button class="btn hantu k" style="margin-left:auto" data-batal="' + u.id + '">Batalkan</button>' : '';
      var cek = bisaPilih(u) ? '<label class="cek cek-usul" style="padding:0" title="Pilih untuk verifikasi massal"><input type="checkbox" data-pilih-u="' + u.id + '"' + (st.pilihU[u.id] ? ' checked' : '') + ' aria-label="Pilih usulan ' + e(u.nama_usulan || u.nama_lama) + '"></label>' : '';
      return '<div class="kartu kartu-usul klik' + (cek ? ' ada-cek' : '') + (st.pilihU[u.id] ? ' dipilih' : '') + '" data-buka="' + u.id + '" data-sorot="' + u.id + '">' + cek + '<div class="baris">' + Label.usulan(u.status) + '<span class="pill k">' + e(JENIS_USUL[u.jenis]) + '</span><span class="spasi"></span><span class="redup kecil" style="text-align:right">' + e(u.opd) + '</span></div>' +
        '<h4>' + e(u.nama_usulan || u.nama_lama) + '</h4><p>' + e(deskripsi.slice(0, 180)) + '</p>' +
        '<div class="kaki"><div class="avatar kecil" style="background:var(--' + PASTEL[(u.pengaju_nama || '').length % 4] + ')">' + e(String(u.pengaju_nama || '?').split(/\s+/).map(function (s) { return s.charAt(0); }).join('').slice(0, 2).toUpperCase()) + '</div><div><b class="kecil">' + e(u.pengaju_nama) + '</b><div class="redup kecil">' + e(tglPendek(u.dibuat)) + '</div></div>' + kanan + aksi + '</div></div>';
    }).join('') + '</div>' + '<div class="kartu" style="margin-top:14px;padding:10px 16px">' + Hal.kaki(hl, 'usulan') + '</div>' : '<div class="kartu">' + UI.kosong('data', 'Belum ada usulan', status === 'MENUNGGU' ? 'Tidak ada usulan yang menunggu verifikasi.' : 'Usulan data baru, perubahan, dan penghapusan dari OPD tampil di sini.') + '</div>';
    var cari = function (id) { return d.rows.filter(function (u) { return u.id === id; })[0]; };
    ctx.on('click', '[data-tab]', function (ev, b) { st.tab = b.dataset.tab; Router.segarkanDiam(); });
    ctx.on('change', '[data-status]', function (ev, x) { st.status = x.value; Router.segarkanDiam(); });
    ctx.on('click', '[data-setuju]', function (ev, b) { ev.stopPropagation(); Usul.putus(cari(b.dataset.setuju), true); });
    ctx.on('click', '[data-tolak]', function (ev, b) { ev.stopPropagation(); Usul.putus(cari(b.dataset.tolak), false); });
    ctx.on('click', '[data-batal]', function (ev, b) { ev.stopPropagation(); Usul.batal(cari(b.dataset.batal)); });
    ctx.on('click', '[data-buka]', function (ev, b) { if (ev.target.closest('button,label,input')) return; Usul.laci(cari(b.dataset.buka)); });
    Hal.pasang(ctx, st);
    ctx.on('change', '[data-pilih-u]', function (ev, x) { if (x.checked) st.pilihU[x.dataset.pilihU] = 1; else delete st.pilihU[x.dataset.pilihU]; Router.segarkanDiam(); });
    ctx.on('change', '[data-pilih-u-semua]', function (ev, x) { menungguDiHal.forEach(function (u) { if (x.checked) st.pilihU[u.id] = 1; else delete st.pilihU[u.id]; }); Router.segarkanDiam(); });
    ctx.aksi('pilih-u-semua', function () { rows.filter(bisaPilih).forEach(function (u) { st.pilihU[u.id] = 1; }); Router.segarkanDiam(); });
    ctx.aksi('batal-pilih-u', function () { st.pilihU = {}; Router.segarkanDiam(); });
    ctx.aksi('verif-massal', function (ev, b) {
      var setuju = b.dataset.k === 'SETUJU', n = dipilihU.length;
      UI.konfirmasi({ judul: (setuju ? 'Setujui ' : 'Tolak ') + n + ' usulan?', ikon: setuju ? 'checkCircle' : 'xCircle',
        teks: (setuju ? 'Perubahan pada ' + n + ' data langsung diterapkan.' : 'Data kembali ke kondisi sebelum diusulkan.') + ' OPD menerima satu notifikasi ringkas.', tambahan: '<textarea class="textarea" data-catatan rows="2" style="margin:0 0 14px" placeholder="' + (setuju ? 'Catatan (opsional)' : 'Alasan penolakan (wajib)') + '"></textarea>',
        ya: setuju ? 'Setujui semua' : 'Tolak semua', bahaya: !setuju, ambil: function (el) { return { catatan: $('[data-catatan]', el).value.trim() }; } })
        .then(function (r2) {
          if (!r2) return;
          if (!setuju && !r2.catatan) return UI.toast('peringatan', 'Alasan wajib diisi', 'Tuliskan alasan penolakan agar OPD dapat memperbaiki.');
          simpan('usulan.verifikasiMassal', { ids: dipilihU.map(function (u) { return u.id; }), keputusan: setuju ? 'SETUJU' : 'TOLAK', catatan: r2.catatan }, { popup: true,
            sukses: setuju ? 'Usulan disetujui' : 'Usulan ditolak', teks: function (x) { return x.diputus + ' usulan diproses' + (x.dilewati ? ' · ' + x.dilewati + ' dilewati (sudah diputus)' : '') + '.'; } })
            .then(function () { st.pilihU = {}; }, function () { });
        });
    });
    ctx.aksi('ajukan', function (ev, b) {
      UI.menu(b, [{ label: 'Usulan data baru', ikon: 'plusCircle', aksi: function () { butuhOpd(function (k) { Usul.form('BARU', null, k); }); } },
        { label: 'Ubah / hapus data yang ada', ikon: 'database', aksi: function () { Router.ke('#/data'); UI.toast('info', 'Pilih baris data', 'Gunakan tombol ⋮ pada baris lalu pilih Usulkan perubahan / penghapusan.'); } }]);
    });
    var bar = dipilihU.length ? '<div class="massal"><b>' + dipilihU.length + ' usulan dipilih</b><span class="spasi"></span>' +
      '<button class="btn utama k" data-aksi="verif-massal" data-k="SETUJU">' + I('checkCircle') + 'Setujui</button>' +
      '<button class="btn k" data-aksi="verif-massal" data-k="TOLAK" style="background:transparent;color:#FCA5A5;border-color:#7F1D1D">' + I('xCircle') + 'Tolak</button>' +
      '<button class="btn hantu k" data-aksi="batal-pilih-u" style="color:#C9C3DD">Batal</button></div>' : '';
    return alat + kartu + bar;
  }
});
