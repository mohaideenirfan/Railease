const { run, get } = require('../db/database');

const processMockPayment = async (req, res) => {
  try {
    const { amount, payment_method, simulation_mode, card_details, upi_id } = req.body;

    const mode = simulation_mode || 'SUCCESS';

    if (mode === 'FAILED') {
      return res.status(400).json({
        success: false,
        status: 'FAILED',
        error: 'Payment failed: Bank server error or insufficient funds. Please try again.'
      });
    }

    if (mode === 'PENDING') {
      return res.status(202).json({
        success: false,
        status: 'PENDING',
        message: 'Payment is currently pending bank confirmation. Please wait...'
      });
    }

    if (mode === 'TIMEOUT') {
      return res.status(408).json({
        success: false,
        status: 'TIMEOUT',
        error: 'Payment gateway timeout. No funds were debited.'
      });
    }

    // Strict validation for payment method details
    if (payment_method === 'UPI') {
      const txnRef = String(req.body.transaction_id || req.body.upi_transaction_id || req.body.upi_id || req.body.upi_ref || '').trim();
      if (!txnRef) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'UPI Transaction ID / UTR Number is required.' });
      }
      if (txnRef.length < 6) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Enter a valid UPI Transaction ID / UTR (at least 6 characters).' });
      }
    } else if (payment_method === 'CARD') {
      if (!card_details) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Card details are required.' });
      }
      const rawCard = String(card_details.cardNumber || '').replace(/\s+/g, '');
      if (!rawCard || rawCard.length !== 16 || !/^\d{16}$/.test(rawCard)) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Enter a valid 16-digit card number.' });
      }
      const holder = String(card_details.cardHolder || '').trim();
      if (!holder || !/^[a-zA-Z\s\-'.]{2,}$/.test(holder)) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Enter a valid cardholder name (letters only).' });
      }
      const exp = String(card_details.expiry || '').trim();
      const expMatch = exp.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (!expMatch) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Enter expiry in MM/YY format (e.g. 12/28).' });
      }
      const expMonth = parseInt(expMatch[1], 10);
      const expYear = 2000 + parseInt(expMatch[2], 10);
      const now = new Date();
      if (expYear < now.getFullYear() || (expYear === now.getFullYear() && expMonth < (now.getMonth() + 1))) {
        return res.status(400).json({ success: false, status: 'FAILED', error: 'Card has expired. Enter a valid future expiry date.' });
      }
    }

    // SUCCESS Outcome
    const transactionId = 'TXN-' + Math.floor(1000000000 + Math.random() * 9000000000);
    const cardLast4 = card_details && card_details.cardNumber ? card_details.cardNumber.slice(-4) : null;

    return res.json({
      success: true,
      status: 'SUCCESS',
      transaction_id: transactionId,
      amount,
      payment_method: payment_method || 'UPI',
      card_last4: cardLast4,
      upi_id: String(req.body.transaction_id || req.body.upi_transaction_id || req.body.upi_id || req.body.upi_ref || '').trim() || null,
      upi_transaction_id: String(req.body.transaction_id || req.body.upi_transaction_id || req.body.upi_id || req.body.upi_ref || '').trim() || null,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return res.status(500).json({ error: 'Payment gateway processing error.' });
  }
};

module.exports = { processMockPayment };
