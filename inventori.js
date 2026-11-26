let inventoriData = [];

function simpanInventori() {
  const kod = document.getElementById('iv-kod').value.trim();
  const nama = document.getElementById('iv-nama').value.trim();
  const tarikh = document.getElementById('iv-tarikh').value;
  const pembekal = document.getElementById('iv-pembekal').value.trim();
  const qtyIn = parseFloat(document.getElementById('iv-in').value) || 0;
  const qtyOut = parseFloat(document.getElementById('iv-out').value) || 0;
  const deposit = parseFloat(document.getElementById('iv-deposit').value) || 0;
  const jumlah = parseFloat(document.getElementById('iv-jumlah').value) || 0;

  if (!kod || !nama || !tarikh) return alert("Sila isi Kod, Nama, dan Tarikh.");
  
  db.collection("inventori").add({ kod, nama, tarikh, pembekal, qtyIn, qtyOut, deposit, jumlah, date: new Date().toISOString() })
    .then(() => { 
      ['iv-kod', 'iv-nama', 'iv-tarikh', 'iv-pembekal', 'iv-in', 'iv-out', 'iv-deposit', 'iv-jumlah'].forEach(id => document.getElementById(id).value = '');
    });
}

function loadInventori() {
  return db.collection("inventori").orderBy("tarikh", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-inventori tbody');
    const rows = []; inventoriData = [];
    snapshot.forEach((doc) => {
      const data = doc.data(); inventoriData.push(data);
      rows.push(`<tr>
        <td>${esc(data.kod)}</td>
        <td>${esc(data.nama)}</td>
        <td>${new Date(data.tarikh).toLocaleDateString('ms-MY')}</td>
        <td>${esc(data.pembekal)}</td>
        <td class="text-success">${data.qtyIn}</td>
        <td class="text-danger">${data.qtyOut}</td>
        <td>RM ${data.deposit.toFixed(2)}</td>
        <td>RM ${data.jumlah.toFixed(2)}</td>
        <td><button class="btn-print" style="background:var(--danger)" onclick="padamInventori('${doc.id}')">Buang</button></td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Inventori:", err));
}

function padamInventori(id) {
  if (confirm("Padam rekod stok ini?")) db.collection("inventori").doc(id).delete();
}
