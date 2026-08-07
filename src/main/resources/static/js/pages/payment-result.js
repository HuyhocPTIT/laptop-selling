/**
 * ============================================================
 * PAYMENT RESULT PAGE — JavaScript
 * Handles VNPay Callback URL Params
 * ============================================================
 */

import { formatCurrency } from '../utils/format.util.js';

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const responseCode = params.get('vnp_ResponseCode');
  const amount = params.get('vnp_Amount');
  const txnRef = params.get('vnp_TxnRef') || params.get('vnp_OrderInfo');
  const transNo = params.get('vnp_TransactionNo');

  document.getElementById('payment-spinner').style.display = 'none';

  if (responseCode === '00') {
    document.getElementById('result-success').style.display = 'block';
    
    if (txnRef) document.getElementById('res-order-id').textContent = `#${txnRef}`;
    if (amount) {
      const parsedAmount = parseFloat(amount) / 100;
      document.getElementById('res-amount').textContent = formatCurrency(parsedAmount);
    }
    if (transNo) document.getElementById('res-vnpay-trans').textContent = transNo;

  } else {
    document.getElementById('result-failed').style.display = 'block';
    const failedMsg = document.getElementById('failed-message');
    if (responseCode === '24') {
      failedMsg.textContent = 'Giao dịch bị hủy bởi người dùng.';
    } else if (responseCode) {
      failedMsg.textContent = `Giao dịch không thành công. Mã lỗi: ${responseCode}`;
    }
  }
});
