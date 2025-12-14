function openPaymentModal() {
  const modalEl = new bootstrap.Modal(document.getElementById('paymentModal'));
  document.getElementById('paymentResult').style.display = 'none';
  modalEl.show();
}

// Payment helper membaca window.selectedTopup.amount (di-set dari MLTopup.html)
function _getTx() {
  return JSON.parse(localStorage.getItem('transactions') || '[]');
}
function _saveTx(list) {
  localStorage.setItem('transactions', JSON.stringify(list));
}
function _createTx({amount, label, method}) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2,6);
  const tx = { id, amount: Number(amount), label: label||'', method: method||'', status: 'pending', createdAt: Date.now() };
  const list = _getTx();
  list.unshift(tx);
  _saveTx(list);
  return tx;
}
function _updateTxStatus(id, status) {
  const list = _getTx();
  const idx = list.findIndex(t=>t.id===id);
  if (idx !== -1) { list[idx].status = status; list[idx].updatedAt = Date.now(); _saveTx(list); return list[idx]; }
  return null;
}

function startPayment(method) {
  const selected = window.selectedTopup;
  if (!selected || !selected.amount) { alert('Pilih nominal terlebih dahulu.'); return; }

  // buat transaksi pending dan simpan
  const tx = _createTx({ amount: selected.amount, label: selected.label, method });
  window.currentOrder = tx;

  // tampilkan UI (mock)
  if (method === 'qris') {
    const payload = `PAY|id:${tx.id}|method:${method}|amount:${tx.amount}`;
    document.getElementById('qrImage').src = 'https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=' + encodeURIComponent(payload);
    document.getElementById('infoText').textContent = `Scan QR untuk membayar Rp ${tx.amount.toLocaleString('id-ID')}`;
  } else {
    const deeplink = `https://example-payment-redirect.local/${method}?order=${tx.id}&amount=${tx.amount}`;
    document.getElementById('qrImage').src = '';
    document.getElementById('infoText').innerHTML = `Buka: <a href="${deeplink}" target="_blank" rel="noopener">Bayar via ${method.toUpperCase()}</a>`;
  }
  document.getElementById('paymentResult').style.display = 'block';
}

// panggil ketika user menekan "Saya Sudah Bayar"
function confirmPaid() {
  const order = window.currentOrder;
  if (!order) { alert('Tidak ada order aktif. Silakan mulai pembayaran terlebih dahulu.'); return; }
  _updateTxStatus(order.id, 'paid');
  // buka riwayat di tab baru agar user melihat transaksi
  window.open('history.html', '_blank');
}

// buka riwayat tanpa konfirmasi
function openHistory() {
  window.open('history.html', '_blank');
}

// optional: helper untuk open modal jika dipanggil dari luar
function openPaymentModalFallback() {
  const modalEl = new bootstrap.Modal(document.getElementById('paymentModal'));
  modalEl.show();
}