(function () {
  let pekerja = {}, gajiList = [], unsubsGaji = [];
  const val = id => document.getElementById(id).value;
  const num = id => parseFloat(val(id)) || 0;
  const rm = n => 'RM ' + (Number(n) || 0).toFixed(2);

  const menu = document.createElement('div');
  menu.className = 'menu-item bos-only';
  menu.style.display = 'none';
  menu.textContent = '💵 Gaji & Pekerja';
  menu.onclick = () => tukarPage('gaji', menu);
  document.querySelector('.sidebar').appendChild(menu);

  const page = document.createElement('div');
  page.id = 'page-gaji';
  page.className = 'page-section';
  page.innerHTML = `
    <div class="card-panel">
      <h2>Daftar Pekerja</h2>
      <div class="form-row">
        <input type="text" id="g-nama" placeholder="Nama Pekerja">
        <input type="text" id="g-jawatan" placeholder="Jawatan">
        <input type="text" id="g-tel" placeholder="No. Telefon">
        <input type="number" id="g-pokok" placeholder="Gaji Pokok (RM)">
        <button class="btn-save" onclick="gaji.simpanPekerja()">Daftar</button>
      </div>
      <div class="table-responsive">
        <table id="table-pekerja">
          <thead><tr><th>Nama</th><th>Jawatan</th><th>Telefon</th><th>Gaji Pokok</th><th>Tindakan</th></tr></thead>
          <tbody></tbody>
        </table>
      </div>
    </div>

    <div class="card-panel">
      <h2>Proses Gaji Bulanan</h2>
      <div class="form-row">
        <select id="g-pilih" onchange="gaji.isiPokok()"></select>
        <input type="month" id="g-bulan">
        <input type="number" id="g-pokok2" placeholder="Gaji Pokok" oninput="gaji.kira()">
        <input type="number" id="g-elaun" placeholder="Elaun" oninput="gaji.kira()">
        <input type="number" id="g-ot" placeholder="OT / Bonus" oninput="gaji.kira()">
      </div>
      <div class="form-row">
        <input type="number" id="g-kwsp" placeholder="Potongan KWSP" oninput="gaji.kira()">
        <input type="number" id="g-perkeso" placeholder="Potongan PERKESO" oninput="gaji.kira()">
        <input type="number" id="g-lain" placeholder="Potongan Lain" oninput="gaji.kira()">
      </div>
      <div class="flex-between">
        <label style="font-size:14px;font-weight:500;">
          <input type="checkbox" id="g-cf" checked> Rekod dalam Cashflow (Duit Keluar)
        </label>
        <h3>Gaji Bersih: <span id="g-bersih" style="color:var(--primary);">RM 0.00</span></h3>
      </div>
      <button class="btn-save" onclick="gaji.simpanGaji()">Simpan Gaji</button>
    </div>

    <div class="card-panel">
      <div class="flex-between">
        <h2>Rekod Gaji</h2>
        <button class="btn-excel" onclick="gaji.exportCSV()">📥 Export Excel</button>
      </div>
      <div class="form-row">
        <input type="month" id="g-tapis" onchange="gaji.papar()">
        <button class="btn-print" onclick="document.getElementById('g-tapis').value='';gaji.papar()">Semua Bulan</button>
      </div>
      <h3 style="margin-bottom:10px;">Jumlah: <span id="g-jumlah" style="color:var(--primary);">RM 0.00</span></h3>
      <div class="table-responsive">
        <table id="table-gaji">
          <thead><tr><th>Bulan</th><th>Nama</th><th>Pokok</th><th>Elaun+OT</th><th>Potongan</th><th>Bersih</th><th>Tindakan</th></tr></thead>
          <tbody></tbody>
        </table>
      </div>
    </div>`;
  document.querySelector('.main-content').appendChild(page);
  document.getElementById('g-bulan').value = new Date().toISOString().slice(0, 7);

  const asal = window.tukarPage;
  window.tukarPage = function (nama, el) {
    asal(nama, el);
    if (nama === 'gaji') document.getElementById('page-title').innerText = 'Gaji & Pekerja';
  };

  function simpanPekerja() {
    const nama = val('g-nama').trim(), jawatan = val('g-jawatan').trim();
    const tel = val('g-tel').trim(), pokok = num('g-pokok');
    if (!nama || !pokok) return alert('Sila isi nama dan gaji pokok.');
    db.collection('pekerja').add({ nama, jawatan, tel, pokok, date: new Date().toISOString() })
      .then(() => ['g-nama', 'g-jawatan', 'g-tel', 'g-pokok'].forEach(i => document.getElementById(i).value = ''));
  }
  function padamPekerja(id) {
    if (confirm('Buang pekerja ini? (Rekod gaji lama kekal)')) db.collection('pekerja').doc(id).delete();
  }
  function loadPekerja() {
    return db.collection('pekerja').orderBy('date').onSnapshot(snap => {
      pekerja = {}; const rows = [], opts = ['<option value="">-- Pilih Pekerja --</option>'];
      snap.forEach(d => {
        const p = d.data(); pekerja[d.id] = p;
        rows.push(`<tr><td>${esc(p.nama)}</td><td>${esc(p.jawatan)}</td><td>${esc(p.tel)}</td><td>${rm(p.pokok)}</td>
          <td><button class="btn-print" style="background:var(--danger)" onclick="gaji.padamPekerja('${d.id}')">Buang</button></td></tr>`);
        opts.push(`<option value="${d.id}">${esc(p.nama)}</option>`);
      });
      document.querySelector('#table-pekerja tbody').innerHTML = rows.join('');
      const sel = document.getElementById('g-pilih'), lama = sel.value;
      sel.innerHTML = opts.join(''); sel.value = lama;
    }, e => console.error('Pekerja:', e));
  }

  function isiPokok() {
    const p = pekerja[val('g-pilih')];
    document.getElementById('g-pokok2').value = p ? p.pokok : '';
    kira();
  }
  function jumlahBersih() {
    return num('g-pokok2') + num('g-elaun') + num('g-ot') - num('g-kwsp') - num('g-perkeso') - num('g-lain');
  }
  function kira() { document.getElementById('g-bersih').innerText = rm(jumlahBersih()); }

  function simpanGaji() {
    const id = val('g-pilih'), p = pekerja[id], bulan = val('g-bulan');
    if (!p || !bulan) return alert('Sila pilih pekerja dan bulan.');
    const rekod = {
      pekerjaId: id, nama: p.nama, jawatan: p.jawatan || '', bulan,
      pokok: num('g-pokok2'), elaun: num('g-elaun'), ot: num('g-ot'),
      kwsp: num('g-kwsp'), perkeso: num('g-perkeso'), lain: num('g-lain'),
      bersih: jumlahBersih(), date: new Date().toISOString()
    };
    if (gajiList.some(g => g.pekerjaId === id && g.bulan === bulan) &&
        !confirm('Gaji pekerja ni untuk bulan tersebut dah ada. Simpan lagi?')) return;
    db.collection('gaji').add(rekod).then(() => {
      if (document.getElementById('g-cf').checked) {
        db.collection('cashflow').add({ type: 'keluar', desc: `Gaji ${p.nama} (${bulan})`, amount: rekod.bersih, date: rekod.date });
      }
      ['g-elaun', 'g-ot', 'g-kwsp', 'g-perkeso', 'g-lain'].forEach(i => document.getElementById(i).value = '');
      kira(); alert('Gaji disimpan.');
    });
  }
  function padamGaji(id) {
    if (confirm('Buang rekod gaji ini? (Entri Cashflow kekal, buang manual jika perlu)')) db.collection('gaji').doc(id).delete();
  }
  function loadGaji() {
    return db.collection('gaji').orderBy('date', 'desc').onSnapshot(snap => {
      gajiList = []; snap.forEach(d => gajiList.push({ id: d.id, ...d.data() })); papar();
    }, e => console.error('Gaji:', e));
  }
  function senarai() {
    const b = val('g-tapis');
    return b ? gajiList.filter(g => g.bulan === b) : gajiList;
  }
  function papar() {
    let jumlah = 0;
    const rows = senarai().map(g => {
      jumlah += g.bersih;
      return `<tr><td>${esc(g.bulan)}</td><td>${esc(g.nama)}</td><td>${rm(g.pokok)}</td><td>${rm(g.elaun + g.ot)}</td>
        <td class="text-danger">${rm(g.kwsp + g.perkeso + g.lain)}</td><td class="text-success">${rm(g.bersih)}</td>
        <td><button class="btn-print" onclick="gaji.slip('${g.id}')">🖨️ Slip</button>
        <button class="btn-print" style="background:var(--danger)" onclick="gaji.padamGaji('${g.id}')">Buang</button></td></tr>`;
    });
    document.querySelector('#table-gaji tbody').innerHTML = rows.join('');
    document.getElementById('g-jumlah').innerText = rm(jumlah);
  }

  function slip(id) {
    const g = gajiList.find(x => x.id === id); if (!g) return;
    const baris = (a, b) => `<tr><td style="padding:6px 0;border-bottom:1px solid #000;color:#000;">${a}</td>
      <td style="padding:6px 0;border-bottom:1px solid #000;text-align:right;color:#000;">${rm(b)}</td></tr>`;
    
    document.getElementById('print-area').innerHTML = `
      <h2 style="text-align:center;margin-bottom:5px;color:#000;">SLIP GAJI</h2>
      <p style="text-align:center;font-size:12px;margin-bottom:20px;color:#333;">Bulan: ${esc(g.bulan)}</p>
      <p style="color:#000;"><strong>Nama:</strong> ${esc(g.nama)}</p>
      <p style="color:#000;"><strong>Jawatan:</strong> ${esc(g.jawatan)}</p>
      <hr style="margin:15px 0;border-top:1px dashed #000;">
      <table style="width:100%;font-size:13px;border-collapse:collapse;">
        ${baris('Gaji Pokok', g.pokok)}${baris('Elaun', g.elaun)}${baris('OT / Bonus', g.ot)}
        ${baris('Potongan KWSP', -g.kwsp)}${baris('Potongan PERKESO', -g.perkeso)}${baris('Potongan Lain', -g.lain)}
      </table>
      <h3 style="text-align:right;margin-top:15px;color:#000;">GAJI BERSIH: ${rm(g.bersih)}</h3>
      <p style="margin-top:50px;font-size:12px;color:#000;">Tandatangan Pekerja: ____________________</p>`;
      
    window.print();
  }

  function exportCSV() {
    const data = senarai();
    if (!data.length) return alert('Tiada data.');
    let csv = '\uFEFFBulan,Nama,Jawatan,Gaji Pokok,Elaun,OT/Bonus,KWSP,PERKESO,Lain,Gaji Bersih\n';
    data.forEach(g => {
      csv += `"${g.bulan}","${String(g.nama).replace(/"/g, '""')}","${String(g.jawatan).replace(/"/g, '""')}",${g.pokok},${g.elaun},${g.ot},${g.kwsp},${g.perkeso},${g.lain},${g.bersih}\n`;
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `Gaji_${val('g-tapis') || 'Semua'}.csv`; a.click();
  }

  auth.onAuthStateChanged(user => {
    unsubsGaji.forEach(u => u && u()); unsubsGaji = [];
    if (user && BOS_UIDS.includes(user.uid)) {
      menu.style.display = 'flex';
      unsubsGaji.push(loadPekerja(), loadGaji());
    }
  });

  window.gaji = { simpanPekerja, padamPekerja, isiPokok, kira, simpanGaji, padamGaji, papar, slip, exportCSV };
})();
