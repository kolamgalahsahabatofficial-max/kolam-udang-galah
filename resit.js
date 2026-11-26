let resitItems = [];

function tambahItemResit() {
  const item = document.getElementById('rs-item').value.trim();
  const harga = parseFloat(document.getElementById('rs-harga').value);
  const qty = parseFloat(document.getElementById('rs-qty').value);
  
  if (!item || isNaN(harga) || isNaN(qty)) return alert("Sila isi item, harga dan kuantiti yang betul.");
  
  resitItems.push({ item, harga, qty });
  document.getElementById('rs-item').value = '';
  document.getElementById('rs-harga').value = '';
  document.getElementById('rs-qty').value = '1';
  paparItemResit();
}

function paparItemResit() {
  const tbody = document.querySelector('#table-resit tbody');
  const rows = [];
  let total = 0;
  
  resitItems.forEach((data, index) => {
    const subtotal = data.harga * data.qty;
    total += subtotal;
    rows.push(`
      <tr>
        <td>${esc(data.item)}</td>
        <td>RM ${data.harga.toFixed(2)}</td>
        <td>${data.qty}</td>
        <td>RM ${subtotal.toFixed(2)}</td>
        <td><button class="btn-print" style="background:var(--danger)" onclick="padamItemResit(${index})">Buang</button></td>
      </tr>
    `);
  });
  tbody.innerHTML = rows.join('');
  
  const discount = parseFloat(document.getElementById('rs-discount').value) || 0;
  const shipping = parseFloat(document.getElementById('rs-shipping').value) || 0;
  const sst = parseFloat(document.getElementById('rs-sst').value) || 0;
  const deposit = parseFloat(document.getElementById('rs-deposit').value) || 0;
  const grandTotal = total - discount + shipping + sst;
  const balance = grandTotal - deposit;

  document.getElementById('resit-grandtotal').innerText = `RM ${grandTotal.toFixed(2)}`;
}

['rs-discount', 'rs-shipping', 'rs-sst', 'rs-deposit'].forEach(id => {
  document.getElementById(id).addEventListener('input', paparItemResit);
});

function padamItemResit(index) {
  resitItems.splice(index, 1);
  paparItemResit();
}

function cetakResitPelanggan() {
  const nama = document.getElementById('rs-nama').value.trim();
  const company = document.getElementById('rs-company').value.trim();
  const phone = document.getElementById('rs-phone').value.trim();
  const email = document.getElementById('rs-email').value.trim();
  const alamat = document.getElementById('rs-alamat').value.trim();
  const ref = document.getElementById('rs-ref').value.trim() || '100001';
  const saleType = document.getElementById('rs-sale-type').value;
  const salesperson = document.getElementById('rs-salesperson').value.trim() || 'Admin';
  const discount = parseFloat(document.getElementById('rs-discount').value) || 0;
  const shipping = parseFloat(document.getElementById('rs-shipping').value) || 0;
  const sst = parseFloat(document.getElementById('rs-sst').value) || 0;
  const deposit = parseFloat(document.getElementById('rs-deposit').value) || 0;

  if (!nama) return alert("Sila masukkan nama pelanggan.");
  if (resitItems.length === 0) return alert("Sila tambah item dulu.");

  let tableRows = '';
  let subtotal = 0;
  resitItems.forEach(data => {
    const totalItem = data.harga * data.qty;
    subtotal += totalItem;
    tableRows += `
      <tr>
        <td style="padding: 4px; border-bottom: 1px solid #ddd;"></td>
        <td style="padding: 4px; border-bottom: 1px solid #ddd;">${esc(data.item)}</td>
        <td style="padding: 4px; border-bottom: 1px solid #ddd; text-align:center;">${data.qty}</td>
        <td style="padding: 4px; border-bottom: 1px solid #ddd; text-align:right;">RM ${data.harga.toFixed(2)}</td>
        <td style="padding: 4px; border-bottom: 1px solid #ddd; text-align:right;">RM ${totalItem.toFixed(2)}</td>
      </tr>
    `;
  });

  const grandTotal = subtotal - discount + shipping + sst;
  const balance = grandTotal - deposit;
  const tarikh = new Date().toLocaleDateString('en-GB');

  const html = `
    <div style="font-family: Arial, sans-serif; font-size: 11px; color: #000; line-height: 1.4; max-width: 800px; margin: auto;">
      
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
        <div>
          <img src="./847a8651-252b-49c7-a5d9-71d8ee8d3ffa.jpeg" style="height: 70px; margin-bottom: 10px;">
          <h2 style="margin: 0; font-size: 16px;">KOLAM PANCING UDANG GALAH SAHABAT</h2>
          <p style="margin: 2px 0;">(346783411-A)</p>
          <p style="margin: 2px 0;">PT3285-1, Simpang Empat Chendering, Kampung Binjai, 21070 Kuala Terengganu, Terengganu</p>
          <p style="margin: 2px 0;">+60 16 504 0049</p>
          <p style="margin: 2px 0;">contact@ezi-payroll.com</p>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
        <tr>
          <td style="width: 15%; padding: 4px; font-weight: bold;">NAME :</td>
          <td style="width: 35%; padding: 4px;">${esc(nama)}</td>
          <td style="width: 20%; padding: 4px; font-weight: bold;">DOCUMENT TYPE :</td>
          <td style="width: 30%; padding: 4px; font-weight: bold;">RECEIPT</td>
        </tr>
        <tr>
          <td style="padding: 4px; font-weight: bold;">COMPANY :</td>
          <td style="padding: 4px;">${esc(company)}</td>
          <td style="padding: 4px; font-weight: bold;">DATE :</td>
          <td style="padding: 4px;">${tarikh}</td>
        </tr>
        <tr>
          <td style="padding: 4px; font-weight: bold;">ADDRESS :</td>
          <td style="padding: 4px;">${esc(alamat)}</td>
          <td style="padding: 4px; font-weight: bold;">REFERENCE NO. :</td>
          <td style="padding: 4px;">${esc(ref)}</td>
        </tr>
        <tr>
          <td style="padding: 4px; font-weight: bold;">CONTACT NO. :</td>
          <td style="padding: 4px;">${esc(phone)}</td>
          <td style="padding: 4px; font-weight: bold;">SALE TYPE :</td>
          <td style="padding: 4px;">${esc(saleType)}</td>
        </tr>
        <tr>
          <td style="padding: 4px; font-weight: bold;">EMAIL :</td>
          <td style="padding: 4px;">${esc(email)}</td>
          <td style="padding: 4px; font-weight: bold;">SALESPERSON :</td>
          <td style="padding: 4px;">${esc(salesperson)}</td>
        </tr>
      </table>

      <div style="margin-bottom: 10px; font-weight: bold;">BILL TO</div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 15px;">
        <thead>
          <tr style="border-bottom: 2px solid #000;">
            <th style="text-align: left; padding: 6px 4px; width: 10%;">NO/ITEM</th>
            <th style="text-align: left; padding: 6px 4px; width: 40%;">DESCRIPTION</th>
            <th style="text-align: center; padding: 6px 4px; width: 10%;">QTY</th>
            <th style="text-align: right; padding: 6px 4px; width: 20%;">UNIT PRICE</th>
            <th style="text-align: right; padding: 6px 4px; width: 20%;">TOTAL</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
        </tbody>
      </table>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
        <tr>
          <td style="width: 60%; vertical-align: top; padding-right: 20px;">
            <p style="margin: 0 0 10px 0;">1. Method Of Payment : Cash / Debit & Credit Card / Cheque / Bank in / Online Transfer.</p>
            <p style="margin: 0 0 5px 0;">2. Any indirect transaction, payment must be made into HS&J Management Bank Account. The details of the account are as follow:</p>
            <p style="margin: 0;">HS&J Management (CIMB):</p>
          </td>
          <td style="width: 40%; vertical-align: top;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 4px; font-weight: bold;">Subtotal</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right;">${subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px; font-weight: bold;">Discount</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right;">${discount.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px; font-weight: bold;">Shipping</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right;">${shipping.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px; font-weight: bold;">SST 8%</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right;">${sst.toFixed(2)}</td>
              </tr>
              <tr style="border-top: 1px solid #000; border-bottom: 1px solid #000;">
                <td style="padding: 6px 4px; font-weight: bold;">Total</td>
                <td style="padding: 6px 4px; text-align: right;">RM</td>
                <td style="padding: 6px 4px; text-align: right; font-weight: bold;">${grandTotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px; font-weight: bold;">Deposit</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right;">${deposit.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding: 4px; font-weight: bold;">Balance</td>
                <td style="padding: 4px; text-align: right;">RM</td>
                <td style="padding: 4px; text-align: right; font-weight: bold;">${balance.toFixed(2)}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <div style="display: flex; justify-content: space-between; margin-top: 50px; margin-bottom: 30px;">
        <div style="text-align: center; width: 40%;">
          <div style="border-bottom: 1px dotted #000; height: 30px; margin-bottom: 5px;"></div>
          <p style="margin: 0;">Authorised Signature</p>
        </div>
        <div style="text-align: center; width: 40%;">
          <div style="border-bottom: 1px dotted #000; height: 30px; margin-bottom: 5px;"></div>
          <p style="margin: 0;">Customer Signature</p>
        </div>
      </div>

      <div style="border-top: 1px solid #ccc; padding-top: 5px; font-size: 9px; color: #555; display: flex; justify-content: space-between;">
        <span>For questions concerning this receipt please contact 016-504 0049 | https://ezi-payroll.com/ | https://eziakaun.com/</span>
        <span>Page 1 of 1</span>
      </div>

    </div>
  `;

  document.getElementById('print-area').innerHTML = html;
  
  const img = document.querySelector('#print-area img');
  const siap = (img && img.decode ? img.decode() : Promise.resolve()).catch(() => {});
  siap.then(() => requestAnimationFrame(() => window.print()));
}
