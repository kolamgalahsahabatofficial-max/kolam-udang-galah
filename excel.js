async function exportSemuaExcel() {
  if (typeof XLSX === 'undefined') return alert("Library Excel belum dimuatkan. Sila refresh.");
  if (inventoriData.length === 0 && cashflowData.length === 0) {
    return alert("Tiada data untuk di-export.");
  }
  
  const wb = XLSX.utils.book_new();

  // --- SHEET 1: INVENTORI (Format Ezi-Akaun) ---
  if (inventoriData.length > 0) {
    const dataInv = inventoriData.map(i => ({
      'KOD PRODUK': i.kod,
      'NAMA PRODUK': i.nama,
      'TARIKH': new Date(i.tarikh).toLocaleDateString('en-GB'),
      'PEMBEKAL': i.pembekal,
      'KUANTITI (IN)': i.qtyIn,
      'KUANTITI (OUT)': i.qtyOut,
      'DEPOSIT BELIAN': i.deposit,
      'JUMLAH BELIAN': i.jumlah
    }));
    const wsInv = XLSX.utils.json_to_sheet(dataInv);
    XLSX.utils.book_append_sheet(wb, wsInv, "Inventori (Stok)");
  }

  // --- SHEET 2: CASHFLOW ---
  if (cashflowData.length > 0) {
    const dataCf = cashflowData.map(r => ({
      Tarikh: new Date(r.date).toLocaleDateString('ms-MY'),
      Jenis: r.type === 'masuk' ? 'Masuk' : 'Keluar',
      Keterangan: r.desc,
      'Jumlah (RM)': r.amount
    }));
    const wsCf = XLSX.utils.json_to_sheet(dataCf);
    XLSX.utils.book_append_sheet(wb, wsCf, "Cashflow");
  }

  // --- SHEET 3: PELANGGAN ---
  if (pelangganData.length > 0) {
    const dataPlg = pelangganData.map(p => ({
      Nama: p.name,
      Telefon: p.phone,
      Status: p.status
    }));
    const wsPlg = XLSX.utils.json_to_sheet(dataPlg);
    XLSX.utils.book_append_sheet(wb, wsPlg, "Pelanggan");
  }

  // --- SHEET 4: SESI MANCING ---
  if (sesiData.length > 0) {
    const dataSesi = sesiData.map(s => ({
      Tarikh: new Date(s.date).toLocaleDateString('ms-MY'),
      Nama: s.nama,
      Kolam: s.kolam,
      'Harga (RM)': s.harga
    }));
    const wsSesi = XLSX.utils.json_to_sheet(dataSesi);
    XLSX.utils.book_append_sheet(wb, wsSesi, "Sesi Mancing");
  }

  // === GUNAKAN FILE SYSTEM ACCESS API (CHROME / EDGE) ===
  if (window.showSaveFilePicker) {
    try {
      // Minta kebenaran dari user untuk pilih fail asal
      const handle = await window.showSaveFilePicker({
        suggestedName: '2026 Ezi-Akaun XLS + Inventori X (BACKUP).xlsx',
        types: [{
          description: 'Excel Workbook',
          accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] },
        }],
      });
      
      // Tulis data baru terus ke dalam fail yang dipilih
      const writable = await handle.createWritable();
      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      await writable.write(excelBuffer);
      await writable.close();
      
      alert("🔥 BERJAYA! Fail Excel kau dah di-update terus tanpa perlu copy-paste.");
      
    } catch (err) {
      console.error(err);
      if (err.name !== 'AbortError') {
        alert("Gagal mengemaskini fail. Pastikan guna Google Chrome atau Microsoft Edge.");
      }
    }
  } else {
    // Fallback (Kalau guna Firefox atau browser lama)
    XLSX.writeFile(wb, '2026 Ezi-Akaun XLS + Inventori X (BACKUP).xlsx');
    alert("Browser kau tak support auto-overwrite. Fail dah didownload, sila replace manual.");
  }
}
