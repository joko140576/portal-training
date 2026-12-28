const SHEET = 'Hasil';
const HEADER = ['Waktu','ID','Nama','NPP','Region','Divisi','COU','Benar','Nilai','Status'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    const benar = Number(d.benar);
    if (!d.id || !d.nama || !d.npp || !(benar >= 0 && benar <= 20)) throw new Error('Data tidak lengkap');

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) sh.appendRow(HEADER);

    // Kiriman ulang dengan ID yang sama tidak dicatat dua kali
    const ada = sh.getRange(1, 2, sh.getLastRow(), 1).createTextFinder(String(d.id)).matchEntireCell(true).findNext();
    if (!ada) {
      // Tanda ' membuat isian disimpan sebagai teks (NPP berawalan 0 utuh, rumus tidak jalan)
      const teks = v => "'" + String(v || '').slice(0, 100);
      const nilai = benar * 5;
      sh.appendRow([new Date(), teks(d.id), teks(d.nama), teks(d.npp), teks(d.region),
        teks(d.divisi), teks(d.cou), benar, nilai, nilai >= 70 ? 'LULUS' : 'TIDAK LULUS']);
    }
    return jawab({ ok: true });
  } catch (err) {
    return jawab({ ok: false, pesan: err.message });
  } finally {
    lock.releaseLock();
  }
}

function jawab(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
