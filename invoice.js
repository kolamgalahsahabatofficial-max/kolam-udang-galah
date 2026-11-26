let invoiceData = [];

async function uploadInvoice() {
  const company = document.getElementById('inv-company').value.trim();
  const desc = document.getElementById('inv-desc').value.trim();
  const amount = parseFloat(document.getElementById('inv-amount').value) || 0;
  const fileInput = document.getElementById('inv-file');
  const file = fileInput.files[0];

  if (!company || !file) return alert("Sila isi Nama Syarikat dan pilih fail.");

  // Had saiz fail (Firestore ada limit 1MB per document)
  if (file.size > 800000) {
    return alert("Saiz fail terlalu besar. Sila pastikan gambar/PDF bawah 800KB.");
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64File = e.target.result;
    
    db.collection("invoices").add({
      company, desc, amount,
      fileData: base64File,
      fileName: file.name,
      fileType: file.type,
      date: new Date().toISOString()
    }).then(() => {
      alert("Invois berjaya di-upload!");
      fileInput.value = '';
      document.getElementById('inv-company').value = '';
      document.getElementById('inv-desc').value = '';
      document.getElementById('inv-amount').value = '';
    }).catch(err => {
      console.error(err);
      alert("Gagal upload. Sila pastikan saiz fail kecil.");
    });
  };
  reader.readAsDataURL(file);
}

function loadInvoice() {
  return db.collection("invoices").orderBy("date", "desc").onSnapshot((snapshot) => {
    const tbody = document.querySelector('#table-invoice tbody');
    const rows = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      const dateStr = new Date(data.date).toLocaleDateString('ms-MY');
      // Butang untuk buka fail (Base64 dalam tab baru)
      const btnView = `<a href="${data.fileData}" target="_blank" style="background:var(--primary); color:white; padding:6px 10px; border-radius:6px; text-decoration:none; font-size:12px;">Buka Fail</a>`;
      
      rows.push(`<tr>
        <td>${dateStr}</td>
        <td>${esc(data.company)}</td>
        <td>${esc(data.desc)}</td>
        <td>RM ${Number(data.amount).toFixed(2)}</td>
        <td>${btnView}</td>
      </tr>`);
    });
    tbody.innerHTML = rows.join('');
  }, (err) => console.error("Invoice:", err));
}
