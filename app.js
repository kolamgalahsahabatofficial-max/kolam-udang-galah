const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const BOS_UIDS = ["3Ah8hKjH6Qc54WKIfZN9rTighIO2", "lR7GhSu7HOfQLCEQqBTgXTv7ONm2"]; 

let cashflowData = [];
let pelangganData = [];
let sesiData = [];
let pembekalData = {};

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function prosesLogin() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  auth.signInWithEmailAndPassword(email, password)
    .then(() => { document.getElementById('login-error').style.display = 'none'; })
    .catch(() => { document.getElementById('login-error').style.display = 'block'; });
}
function prosesLogout() { auth.signOut(); }
document.getElementById('login-password').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') prosesLogin();
});

let unsubs = [];
function stopAllData() { unsubs.forEach(u => u && u()); unsubs = []; }
function loadAllData() {
  stopAllData();
  unsubs.push(
    loadCashflow(), loadPelanggan(), loadSesi(), loadPembekal(), 
    loadSyif(), loadInventori(), loadGaji(), loadInvoice() // tambah loadInvoice
  );
}

auth.onAuthStateChanged((user) => {
  if (user) {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-dashboard').style.display = 'flex';
    
    if (BOS_UIDS.includes(user.uid)) {
      document.getElementById('user-role').innerText = "👑 Bos";
      document.querySelectorAll('.bos-only').forEach(el => el.style.display = 'flex');
    } else {
      document.getElementById('user-role').innerText = "👤 Staff";
      document.querySelectorAll('.bos-only').forEach(el => el.style.display = 'none');
      tukarPage('dashboard', document.querySelector('.menu-item'));
    }
    loadAllData(); 
  } else {
    stopAllData();
    document.getElementById('login-screen').style.display = 'block';
    document.getElementById('app-dashboard').style.display = 'none';
  }
});

function tukarPage(pageName, element) {
  document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
  document.getElementById('page-' + pageName).classList.add('active');
  document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
  if(element) element.classList.add('active');

  let title = "Dashboard";
  if(pageName === 'cashflow') title = "Cashflow";
  if(pageName === 'pelanggan') title = "Pelanggan";
  if(pageName === 'kolam') title = "Kolam & Sesi";
  if(pageName === 'pembekal') title = "Pembekal";
  if(pageName === 'inventori') title = "Inventori (Stok)";
  if(pageName === 'resit') title = "Resit";
  if(pageName === 'invoice') title = "Upload Invois";
  if(pageName === 'syif') title = "Syif & Tugasan";
  document.getElementById('page-title').innerText = title;
}

let isOpen = true;
function tukarStatus() {
  isOpen = !isOpen;
  const card = document.getElementById('kolam-status-card');
  const text = document.getElementById('status-text');
  const btn = document.getElementById('btn-toggle-status');
  if (isOpen) {
    card.classList.remove('closed'); text.innerHTML = "🟢 NOW WE ARE OPEN"; btn.innerHTML = "🔴 Tutup Kolam";
  } else {
    card.classList.add('closed'); text.innerHTML = "🔴 NOW WE ARE CLOSED"; btn.innerHTML = "🟢 Buka Kolam";
  }
}

// CASHFLOW (DIKEMASKINI DENGAN BUTIRAN BARU)
function simpanCashflow() {
  const type = document.getElementById('cf-type').value;
  const desc = document.getElementById('cf-desc').value;
  const payment = document.getElementById('cf-payment').value;
  const bank = document.getElementById('cf-bank').value;
  const salesperson = document.getElementById('cf-salesperson').value;
  const amount = parseFloat(document.getElementById('cf-amount').value);
  
  if (!desc || isNaN(amount)) return alert("Sila isi keterangan & jumlah.");
  
  db.collection("cashflow").add({ 
    type, desc, payment, bank, salesperson, amount, 
    date: new Date().toISOString() 
  }).then(() => { 
    document.getElementById('cf-amount').value = ''; 
  });
}

function loadCashflow() {
  return db.collection("cashflow").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-cashflow tbody');
    const rows = []; cashflowData = [];
    snapshot.forEach((doc) => {
      const data = doc.data(); cashflowData.push(data);
      const dateStr = new Date(data.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', hour: '2-digit', minute:'2-digit' });
      const sign = data.type === 'masuk' ? '+' : '-';
      const color = data.type === 'masuk' ? 'text-success' : 'text-danger';
      const bankStr = data.bank && data.bank !== '-' ? ` (${data.bank})` : '';
      
      rows.push(`<tr>
        <td>${dateStr}</td>
        <td>${esc(data.desc)}</td>
        <td>${esc(data.payment || '-')}${bankStr}</td>
        <td>${esc(data.salesperson || '-')}</td>
        <td class="${color}">${sign} RM ${Number(data.amount).toFixed(2)}</td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Cashflow:", err));
}

// PELANGGAN
function simpanPelanggan() {
  const name = document.getElementById('plg-name').value.trim();
  const phone = document.getElementById('plg-phone').value.trim();
  const status = document.getElementById('plg-status').value;
  if (!name) return alert("Sila isi nama.");
  db.collection("pelanggan").add({ name, phone, status })
    .then(() => { document.getElementById('plg-name').value = ''; document.getElementById('plg-phone').value = ''; });
}
function loadPelanggan() {
  return db.collection("pelanggan").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-pelanggan tbody');
    const rows = []; let count = 0; pelangganData = [];
    snapshot.forEach((doc) => {
      const data = doc.data(); count++; pelangganData.push(data);
      rows.push(`<tr><td>${esc(data.name)}</td><td>${esc(data.phone)}</td><td>${esc(data.status)}</td></tr>`);
    });
    tbody.innerHTML = rows.join('');
    document.getElementById('dash-pelanggan').innerText = count;
  }, (err) => console.error("Pelanggan:", err));
}

// SESI KOLAM
function simpanSesi() {
  const nama = document.getElementById('sesi-nama').value.trim();
  const kolam = document.getElementById('sesi-kolam').value;
  const harga = parseFloat(document.getElementById('sesi-harga').value);
  if (!nama || isNaN(harga)) return alert("Sila isi nama & harga.");
  db.collection("sesi").add({ nama, kolam, harga, date: new Date().toISOString() })
    .then(() => { document.getElementById('sesi-nama').value = ''; document.getElementById('sesi-harga').value = ''; });
}
function loadSesi() {
  return db.collection("sesi").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-sesi tbody');
    const rows = []; sesiData = [];
    const todayStr = new Date().toDateString();
    let sesiHariIni = 0, hasilHariIni = 0;
    snapshot.forEach((doc) => {
      const data = doc.data(); sesiData.push(data);
      const d = new Date(data.date);
      if (d.toDateString() === todayStr) { sesiHariIni++; hasilHariIni += Number(data.harga) || 0; }
      const timeStr = d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute:'2-digit' });
      rows.push(`<tr><td>${timeStr}</td><td>${esc(data.nama)}</td><td>${esc(data.kolam)}</td><td>RM ${Number(data.harga).toFixed(2)}</td></tr>`);
    });
    tbody.innerHTML = rows.join('');
    document.getElementById('dash-sesi').innerText = sesiHariIni;
    document.getElementById('dash-hasil').innerText = 'RM ' + hasilHariIni.toFixed(2);
  }, (err) => console.error("Sesi:", err));
}

// PEMBEKAL
function simpanPembekal() {
  const nama = document.getElementById('pb-nama').value.trim();
  const barang = document.getElementById('pb-barang').value.trim();
  if (!nama || !barang) return alert("Sila isi nama & barang.");
  db.collection("pembekal").add({ nama, barang, date: new Date().toISOString() })
    .then(() => { document.getElementById('pb-nama').value = ''; document.getElementById('pb-barang').value = ''; });
}
function loadPembekal() {
  return db.collection("pembekal").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-pembekal tbody');
    const rows = []; pembekalData = {};
    snapshot.forEach((doc) => {
      const data = doc.data();
      pembekalData[doc.id] = data;
      rows.push(`<tr>
        <td>${esc(data.nama)}</td><td>${esc(data.barang)}</td>
        <td><button class="btn-print" onclick="printResit('${doc.id}')">🖨️ Cetak</button></td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Pembekal:", err));
}

function printResit(id) {
  const d = pembekalData[id];
  if (!d) return;
  const html = `
    <div style="font-family: Arial, sans-serif; color:#000; padding: 20px;">
      <h2 style="text-align:center; margin-bottom:5px;">RESIT PEMBELIAN STOK</h2>
      <p style="text-align:center; font-size:12px; margin-bottom:20px;">Dijana pada: ${new Date().toLocaleDateString('ms-MY')}</p>
      <p><strong>Pembekal:</strong> ${esc(d.nama)}</p>
      <p><strong>Barang:</strong> ${esc(d.barang)}</p>
      <hr style="margin:15px 0; border-top:1px solid #000;">
      <p style="text-align:center; margin-top:30px; font-size:12px;">Terima Kasih.</p>
    </div>
  `;
  document.getElementById('print-area').innerHTML = html;
  window.print();
}

// SYIF
function simpanSyif() {
  const nama = document.getElementById('syif-nama').value.trim();
  const tugas = document.getElementById('syif-tugas').value.trim();
  if (!nama || !tugas) return alert("Sila isi nama & tugas.");
  db.collection("syif").add({ nama, tugas, status: "Belum Siap", date: new Date().toISOString() })
    .then(() => { document.getElementById('syif-tugas').value = ''; });
}
function tukarStatusSyif(id, statusSemasa) {
  const baru = statusSemasa === 'Siap' ? 'Belum Siap' : 'Siap';
  db.collection("syif").doc(id).update({ status: baru });
}
function loadSyif() {
  return db.collection("syif").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-syif tbody');
    const rows = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      const color = data.status === 'Siap' ? 'text-success' : 'text-danger';
      const labelBtn = data.status === 'Siap' ? '↩️ Batal' : '✅ Tanda Siap';
      rows.push(`<tr>
        <td>${esc(data.nama)}</td><td>${esc(data.tugas)}</td>
        <td class="${color}">${esc(data.status)}</td>
        <td><button class="btn-print" onclick="tukarStatusSyif('${doc.id}', '${data.status}')">${labelBtn}</button></td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Syif:", err));
}
