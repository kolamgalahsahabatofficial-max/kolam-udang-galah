const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const BOS_UIDS = ["3Ah8hKjH6Qc54WKIfZN9rTighIO2", "lR7GhSu7HOfQLCEQqBTgXTv7ONm2"]; 

let cashflowData = [];
let pelangganData = [];
let sesiData = [];
let pembekalData = {};

// Simpan state tab semasa (default: masuk)
let currentTabCf = 'masuk'; 

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const p2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + p2(d.getMonth()+1) + '-' + p2(d.getDate());
const today = () => ymd(new Date());

const KATEGORI_IN = [
  "Servis Memancing", "Sewa Rod Pancing", "Beli Umpan Punpun", 
  "Jualan Udang Galah", "Deposit Pelanggan", "Lain-lain (Pendapatan)"
];
const KATEGORI_OUT = [
  "Lain-Lain Perbelanjaan", "Gaji dan Upah", "Sewa/Pajakan", "Derma", 
  "Komisen", "Hutang Lapuk", "Perjalanan dan Pengangkutan", 
  "Pembaikan dan Penyelenggaraan", "Promosi dan Iklan", "Bekalan Elektrik", 
  "Minyak dan Tol", "Pembungkusan", "Lesen", "Latihan", "Internet", 
  "Fotostat", "Kelengkapan pejabat", "KWSP", "Alat Tulis", "Zakat", 
  "EPF", "SOCSO", "Kos Udang Galah"
];

// === FUNGSI TUKAR TAB JUALAN / BELANJA ===
function tukarTabCf(type) {
  currentTabCf = type;
  
  // Tukar warna butang
  const btnJualan = document.getElementById('tab-jualan');
  const btnBelanja = document.getElementById('tab-belanja');
  
  if (type === 'masuk') {
    btnJualan.style.opacity = '1'; btnJualan.style.transform = 'scale(1)';
    btnBelanja.style.opacity = '0.5'; btnBelanja.style.transform = 'scale(0.95)';
    document.getElementById('box-total-jualan').style.display = 'block';
    document.getElementById('box-total-belanja').style.display = 'none';
    document.getElementById('tajuk-form-cf').innerText = "Rekod Jualan Baru";
    document.getElementById('btn-simpan-cf').innerText = "Simpan Jualan";
    document.getElementById('btn-simpan-cf').style.backgroundColor = "var(--success)";
  } else {
    btnBelanja.style.opacity = '1'; btnBelanja.style.transform = 'scale(1)';
    btnJualan.style.opacity = '0.5'; btnJualan.style.transform = 'scale(0.95)';
    document.getElementById('box-total-jualan').style.display = 'none';
    document.getElementById('box-total-belanja').style.display = 'block';
    document.getElementById('tajuk-form-cf').innerText = "Rekod Perbelanjaan Baru";
    document.getElementById('btn-simpan-cf').innerText = "Simpan Belanja";
    document.getElementById('btn-simpan-cf').style.backgroundColor = "var(--danger)";
  }

  // Update senarai kategori
  const select = document.getElementById('cf-category');
  const list = type === 'masuk' ? KATEGORI_IN : KATEGORI_OUT;
  select.innerHTML = list.map(k => `<option value="${k}">${k}</option>`).join('');
  cekLain();
  
  // Reload table dengan filter baru
  renderCashflowTable();
}

function cekLain() {
  const val = document.getElementById('cf-category').value;
  const otherInput = document.getElementById('cf-other');
  if (val.includes("Lain-lain") || val.includes("Lain-Lain")) {
    otherInput.style.display = 'block';
  } else {
    otherInput.style.display = 'none';
    otherInput.value = '';
  }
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
    loadSyif(), loadInventori(), loadGaji(), loadInvoice()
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
    
    ['cf-date', 'sesi-date', 'pb-date', 'iv-tarikh', 'rs-date', 'inv-date', 'syif-date'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = today();
    });

    tukarTabCf('masuk'); // Set default tab ke Jualan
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

// ================= CASHFLOW (DIKEMASKINI) =================
function simpanCashflow() {
  const dateInput = document.getElementById('cf-date').value;
  let desc = document.getElementById('cf-category').value;
  const other = document.getElementById('cf-other').value.trim();
  const payment = document.getElementById('cf-payment').value;
  const bank = document.getElementById('cf-bank').value;
  const salesperson = document.getElementById('cf-salesperson').value;
  const amount = parseFloat(document.getElementById('cf-amount').value);
  
  if (desc.includes("Lain-lain") || desc.includes("Lain-Lain")) {
    if (!other) return alert("Sila nyatakan kategori Lain-lain.");
    desc = other;
  }

  if (!desc || isNaN(amount)) return alert("Sila isi keterangan & jumlah.");
  
  db.collection("cashflow").add({ 
    type: currentTabCf, // Guna tab semasa
    desc, payment, bank, salesperson, amount, 
    date: dateInput ? new Date(dateInput + 'T12:00:00').toISOString() : new Date().toISOString() 
  }).then(() => { 
    document.getElementById('cf-amount').value = ''; 
    document.getElementById('cf-other').value = '';
  });
}

// Simpan data mentah dulu
function loadCashflow() {
  return db.collection("cashflow").orderBy("date", "desc").onSnapshot((snapshot) => {
    cashflowData = [];
    snapshot.forEach((doc) => {
      cashflowData.push(doc.data());
    });
    renderCashflowTable();
  }, (err) => console.error("Cashflow:", err));
}

// Render jadual & kira total
function renderCashflowTable() {
  const tbody = document.querySelector('#table-cashflow tbody');
  const rows = [];
  
  let totalJualan = 0;
  let totalBelanja = 0;
  
  // Kira total keseluruhan dari semua data
  cashflowData.forEach(data => {
    if (data.type === 'masuk') totalJualan += Number(data.amount);
    else totalBelanja += Number(data.amount);
  });

  // Update teks total besar
  document.getElementById('total-jualan-teks').innerText = `RM ${totalJualan.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  document.getElementById('total-belanja-teks').innerText = `RM ${totalBelanja.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;

  // Tapis data ikut tab semasa
  const filteredData = cashflowData.filter(d => d.type === currentTabCf);

  filteredData.forEach((data) => {
    const dateStr = new Date(data.date).toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' });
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
}

// ================= PELANGGAN =================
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

// ================= SESI KOLAM =================
function simpanSesi() {
  const dateInput = document.getElementById('sesi-date').value;
  const nama = document.getElementById('sesi-nama').value.trim();
  const kolam = document.getElementById('sesi-kolam').value;
  const harga = parseFloat(document.getElementById('sesi-harga').value);
  if (!nama || isNaN(harga)) return alert("Sila isi nama & harga.");
  db.collection("sesi").add({ nama, kolam, harga, date: dateInput ? new Date(dateInput + 'T12:00:00').toISOString() : new Date().toISOString() })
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
      const dateStr = d.toLocaleDateString('ms-MY', {day:'2-digit', month:'short'});
      const timeStr = d.toLocaleTimeString('ms-MY', { hour: '2-digit', minute:'2-digit' });
      rows.push(`<tr><td>${dateStr}</td><td>${timeStr}</td><td>${esc(data.nama)}</td><td>${esc(data.kolam)}</td><td>RM ${Number(data.harga).toFixed(2)}</td></tr>`);
    });
    tbody.innerHTML = rows.join('');
    document.getElementById('dash-sesi').innerText = sesiHariIni;
    document.getElementById('dash-hasil').innerText = 'RM ' + hasilHariIni.toFixed(2);
  }, (err) => console.error("Sesi:", err));
}

// ================= PEMBEKAL =================
function simpanPembekal() {
  const dateInput = document.getElementById('pb-date').value;
  const nama = document.getElementById('pb-nama').value.trim();
  const barang = document.getElementById('pb-barang').value.trim();
  if (!nama || !barang) return alert("Sila isi nama & barang.");
  db.collection("pembekal").add({ nama, barang, date: dateInput ? new Date(dateInput + 'T12:00:00').toISOString() : new Date().toISOString() })
    .then(() => { document.getElementById('pb-nama').value = ''; document.getElementById('pb-barang').value = ''; });
}
function loadPembekal() {
  return db.collection("pembekal").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-pembekal tbody');
    const rows = []; pembekalData = {};
    snapshot.forEach((doc) => {
      const data = doc.data();
      pembekalData[doc.id] = data;
      const dateStr = new Date(data.date).toLocaleDateString('ms-MY');
      rows.push(`<tr>
        <td>${dateStr}</td>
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

// ================= SYIF =================
function simpanSyif() {
  const dateInput = document.getElementById('syif-date').value;
  const nama = document.getElementById('syif-nama').value.trim();
  const tugas = document.getElementById('syif-tugas').value.trim();
  const desc = document.getElementById('syif-desc').value.trim();
  
  if (!nama || !tugas) return alert("Sila isi nama & tugas.");
  
  db.collection("syif").add({ 
    nama, tugas, desc, status: "Belum Siap", 
    date: dateInput ? new Date(dateInput + 'T12:00:00').toISOString() : new Date().toISOString() 
  }).then(() => { 
    document.getElementById('syif-tugas').value = ''; 
    document.getElementById('syif-desc').value = ''; 
  });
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
      const dateStr = new Date(data.date).toLocaleDateString('ms-MY');
      
      rows.push(`<tr>
        <td>${dateStr}</td>
        <td>${esc(data.nama)}</td>
        <td>${esc(data.tugas)}</td>
        <td>${esc(data.desc || '-')}</td>
        <td class="${color}">${esc(data.status)}</td>
        <td><button class="btn-print" onclick="tukarStatusSyif('${doc.id}', '${data.status}')">${labelBtn}</button></td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Syif:", err));
}
