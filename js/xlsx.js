/* xlsx.js — Penulis & pembaca .xlsx mini tanpa pustaka luar (ZIP STORE + CRC32; baca DEFLATE lewat DecompressionStream). Header tebal navy, baris pertama dibekukan, lebar kolom otomatis.
   Pakai: XlsxMini.buat([{ nama, kolom: [...], baris: [[...], ...] }]) → Blob */
var XlsxMini = (function () {
  'use strict';
  var T = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  var enc = new TextEncoder();
  function esc(s) { return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function kol(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function namaSheet(s, i) { s = String(s || 'Sheet' + (i + 1)).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31).trim(); return s || 'Sheet' + (i + 1); }
  function sel(v, ref, gaya) {
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + gaya + '><v>' + v + '</v></c>';
    return '<c r="' + ref + '" t="inlineStr"' + gaya + '><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
  }
  function sheetXml(sh) {
    var kolom = sh.kolom || [], baris = sh.baris || [], lebar = kolom.map(function (k) { return Math.max(8, String(k).length + 2); });
    baris.forEach(function (b) { b.forEach(function (v, j) { var p = String(v === null || v === undefined ? '' : v).length; if (p + 2 > (lebar[j] || 0)) lebar[j] = Math.min(60, p + 2); }); });
    var x = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
      '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>'];
    lebar.forEach(function (w, j) { x.push('<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + w + '" customWidth="1"/>'); });
    x.push('</cols><sheetData><row r="1">');
    kolom.forEach(function (k, j) { x.push(sel(String(k), kol(j) + '1', ' s="1"')); });
    x.push('</row>');
    baris.forEach(function (b, i) {
      x.push('<row r="' + (i + 2) + '">');
      b.forEach(function (v, j) { x.push(sel(typeof v === 'number' ? v : (v === null || v === undefined ? '' : String(v)), kol(j) + (i + 2), ' s="2"')); });
      x.push('</row>');
    });
    x.push('</sheetData></worksheet>');
    return x.join('');
  }
  function zip(files) {
    var lokal = [], pusat = [], offset = 0, d = new Date();
    var waktu = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), tgl = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var nama = enc.encode(f.nama), data = enc.encode(f.isi), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, waktu, true); h.setUint16(12, tgl, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nama.length, true); h.setUint16(28, 0, true);
      lokal.push(new Uint8Array(h.buffer), nama, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, waktu, true); c.setUint16(14, tgl, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nama.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true);
      c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, offset, true);
      pusat.push(new Uint8Array(c.buffer), nama);
      offset += 30 + nama.length + data.length;
    });
    var ukPusat = pusat.reduce(function (a, b) { return a + b.length; }, 0);
    var akhir = new DataView(new ArrayBuffer(22));
    akhir.setUint32(0, 0x06054b50, true); akhir.setUint16(4, 0, true); akhir.setUint16(6, 0, true); akhir.setUint16(8, files.length, true); akhir.setUint16(10, files.length, true);
    akhir.setUint32(12, ukPusat, true); akhir.setUint32(16, offset, true); akhir.setUint16(20, 0, true);
    return lokal.concat(pusat).concat([new Uint8Array(akhir.buffer)]);
  }
  function buat(sheets) {
    var NS = 'http://schemas.openxmlformats.org/', PKG = NS + 'package/2006/relationships', OFF = NS + 'officeDocument/2006/relationships';
    var files = [
      { nama: '[Content_Types].xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { nama: '_rels/.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + PKG + '"><Relationship Id="rId1" Type="' + OFF + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { nama: 'xl/workbook.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + OFF + '"><sheets>' +
        sheets.map(function (s, i) { return '<sheet name="' + esc(namaSheet(s.nama, i)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { nama: 'xl/_rels/workbook.xml.rels', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + PKG + '">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + OFF + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + OFF + '/styles" Target="styles.xml"/></Relationships>' },
      { nama: 'xl/styles.xml', isi: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFD6F76B"/><name val="Calibri"/></font></fonts>' +
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1E1B2E"/><bgColor indexed="64"/></patternFill></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>' +
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    sheets.forEach(function (s, i) { files.push({ nama: 'xl/worksheets/sheet' + (i + 1) + '.xml', isi: sheetXml(s) }); });
    return new Blob(zip(files), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  /* ---------- Pembaca .xlsx: ZIP (STORE/DEFLATE via DecompressionStream) → [{ nama, sel: [[...]] }]. Sel teks/angka apa adanya,
     sel gabungan (merge) dibiarkan kosong kecuali sel kiri-atasnya. Maks. 2000 baris × 60 kolom per sheet. */
  function bukaZip(buf) {
    var u8 = new Uint8Array(buf), dv = new DataView(buf), i = u8.length - 22, isi = {};
    while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) throw new Error('Berkas bukan .xlsx yang valid.');
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), dec = new TextDecoder();
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var metode = dv.getUint16(p + 10, true), uk = dv.getUint32(p + 20, true), ln = dv.getUint16(p + 28, true), le = dv.getUint16(p + 30, true), lk = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var nama = dec.decode(u8.subarray(p + 46, p + 46 + ln)), mulai = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      isi[nama] = { metode: metode, data: u8.subarray(mulai, mulai + uk) };
      p += 46 + ln + le + lk;
    }
    return isi;
  }
  function teksBerkas(f) {
    if (!f) return Promise.resolve('');
    if (f.metode === 0) return Promise.resolve(new TextDecoder().decode(f.data));
    if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Browser ini belum bisa membaca .xlsx. Gunakan Chrome/Edge/Safari versi terbaru.'));
    return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function tag(el, n) { return Array.prototype.slice.call(el.getElementsByTagName(n)); }
  function kolomKe(ref) { var m = /^([A-Z]+)/.exec(ref || ''), n = 0; if (!m) return -1; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }
  function baca(buf) {
    var z;
    try { z = bukaZip(buf); } catch (er) { return Promise.reject(er); }
    if (!z['xl/workbook.xml']) return Promise.reject(new Error('Berkas bukan buku kerja Excel (.xlsx). Simpan ulang sebagai .xlsx lalu coba lagi.'));
    return Promise.all([teksBerkas(z['xl/workbook.xml']), teksBerkas(z['xl/_rels/workbook.xml.rels']), teksBerkas(z['xl/sharedStrings.xml'])]).then(function (t) {
      var wb = xml(t[0]), rel = {}, ss = [];
      if (t[1]) tag(xml(t[1]), 'Relationship').forEach(function (r) { rel[r.getAttribute('Id')] = String(r.getAttribute('Target') || '').replace(/^\/?xl\//, '').replace(/^\//, ''); });
      if (t[2]) tag(xml(t[2]), 'si').forEach(function (si) { ss.push(tag(si, 't').map(function (x) { return x.textContent; }).join('')); });
      var daftar = tag(wb, 'sheet').map(function (s, i) { var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); return { nama: s.getAttribute('name') || 'Sheet' + (i + 1), jalur: 'xl/' + (rel[rid] || 'worksheets/sheet' + (i + 1) + '.xml') }; });
      return Promise.all(daftar.map(function (d) { return teksBerkas(z[d.jalur]); })).then(function (isi) {
        return daftar.map(function (d, i) {
          var sel = [];
          if (isi[i]) tag(xml(isi[i]), 'row').forEach(function (row) {
            var r = Number(row.getAttribute('r')) - 1; if (!(r >= 0) || r >= 2000) return;
            tag(row, 'c').forEach(function (c) {
              var j = kolomKe(c.getAttribute('r')); if (j < 0 || j >= 60) return;
              var t = c.getAttribute('t'), v = tag(c, 'v')[0], val = '';
              if (t === 's') val = v ? ss[Number(v.textContent)] || '' : '';
              else if (t === 'inlineStr') val = tag(c, 't').map(function (x) { return x.textContent; }).join('');
              else if (t === 'b') val = v && v.textContent === '1' ? 'TRUE' : 'FALSE';
              else if (v) { val = v.textContent; if (t !== 'str' && t !== 'e' && val !== '' && isFinite(Number(val))) val = Number(val); }
              if (val === '' || val === null) return;
              while (sel.length <= r) sel.push([]);
              while (sel[r].length < j) sel[r].push('');
              sel[r][j] = val;
            });
          });
          while (sel.length && !sel[sel.length - 1].some(function (x) { return x !== ''; })) sel.pop();
          return { nama: d.nama, sel: sel };
        });
      });
    });
  }
  return { buat: buat, baca: baca, _zip: zip, _sheetXml: sheetXml };
})();
