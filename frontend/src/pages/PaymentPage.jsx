import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreditCard, QrCode, Building, Wallet, ShieldCheck, AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';

export default function PaymentPage({ toast }) {
  const { isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const { bookingPayload, train } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [upiTransactionId, setUpiTransactionId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState({});

  if (!bookingPayload) {
    navigate('/search');
    return null;
  }

  const validateCardNumber = (value) => {
    const raw = String(value || '').replace(/\s+/g, '');
    if (!raw) return 'Card number is required.';
    if (!/^\d+$/.test(raw)) return 'Card number must contain digits only.';
    if (raw.length !== 16) return 'Card number must be exactly 16 digits.';
    return '';
  };

  const validateCardHolder = (value) => {
    const val = String(value || '').trim();
    if (!val) return 'Cardholder name is required.';
    if (!/^[a-zA-Z\s\-'.]{2,}$/.test(val)) return 'Enter a valid cardholder name (letters only).';
    return '';
  };

  const validateExpiry = (value) => {
    const val = String(value || '').trim();
    if (!val) return 'Expiry date is required.';
    const match = val.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!match) return 'Enter expiry in MM/YY format (e.g. 12/28).';
    const month = parseInt(match[1], 10);
    const year = 2000 + parseInt(match[2], 10);
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return 'Card has expired. Enter a valid future expiry date.';
    }
    return '';
  };

  const validateCvv = (value) => {
    const val = String(value || '').trim();
    if (!val) return 'CVV is required.';
    if (!/^\d{3}$/.test(val)) return 'CVV must be exactly 3 digits.';
    return '';
  };

  const validateUpiTransactionId = (value) => {
    const val = String(value || '').trim();
    if (!val) return 'UPI Transaction ID / UTR Number is required.';
    if (val.length < 6) return 'Please enter or paste a valid UPI Transaction ID / UTR (minimum 6 digits).';
    if (!/^[a-zA-Z0-9_\-\.\/@]+$/.test(val)) return 'Transaction ID contains invalid characters.';
    return '';
  };

  const handleCardNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.match(/.{1,4}/g)?.join(' ') || digits;
    setCardNumber(formatted);
    if (errors.cardNumber) {
      setErrors(prev => ({ ...prev, cardNumber: '' }));
    }
  };

  const handleCardHolderChange = (e) => {
    const val = e.target.value.replace(/[^a-zA-Z\s\-'.]/g, '').slice(0, 50);
    setCardHolder(val);
    if (errors.cardHolder) {
      setErrors(prev => ({ ...prev, cardHolder: '' }));
    }
  };

  const handleExpiryChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    let formatted = digits;
    if (digits.length >= 3) {
      formatted = digits.slice(0, 2) + '/' + digits.slice(2);
    }
    setExpiry(formatted);
    if (errors.expiry) {
      setErrors(prev => ({ ...prev, expiry: '' }));
    }
  };

  const handleCvvChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 3);
    setCvv(val);
    if (errors.cvv) {
      setErrors(prev => ({ ...prev, cvv: '' }));
    }
  };

  const handleUpiTxnChange = (e) => {
    const val = e.target.value;
    setUpiTransactionId(val);
    if (errors.upiTransactionId) {
      setErrors(prev => ({ ...prev, upiTransactionId: '' }));
    }
  };

  const handleBlur = (field) => {
    let err = '';
    if (field === 'cardNumber') err = validateCardNumber(cardNumber);
    else if (field === 'cardHolder') err = validateCardHolder(cardHolder);
    else if (field === 'expiry') err = validateExpiry(expiry);
    else if (field === 'cvv') err = validateCvv(cvv);
    else if (field === 'upiTransactionId') err = validateUpiTransactionId(upiTransactionId);

    if (err) {
      setErrors(prev => ({ ...prev, [field]: err }));
      toast(err, 'error');
    }
  };

  const handleMethodSwitch = (method) => {
    setPaymentMethod(method);
    setErrors({});
  };

  const handlePayNow = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (paymentMethod === 'CARD') {
      const errCardNum = validateCardNumber(cardNumber);
      if (errCardNum) newErrors.cardNumber = errCardNum;

      const errHolder = validateCardHolder(cardHolder);
      if (errHolder) newErrors.cardHolder = errHolder;

      const errExp = validateExpiry(expiry);
      if (errExp) newErrors.expiry = errExp;

      const errCvv = validateCvv(cvv);
      if (errCvv) newErrors.cvv = errCvv;
    } else if (paymentMethod === 'UPI') {
      const errUpi = validateUpiTransactionId(upiTransactionId);
      if (errUpi) newErrors.upiTransactionId = errUpi;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstErr = Object.values(newErrors)[0];
      toast(firstErr, 'error');
      return;
    }

    setProcessing(true);

    try {
      // 1. Process Gateway Mock Payment
      const payRes = await api.post('/payments/process', {
        amount: bookingPayload.final_payable,
        payment_method: paymentMethod,
        simulation_mode: 'SUCCESS',
        upi_id: upiTransactionId.trim(),
        transaction_id: upiTransactionId.trim(),
        upi_transaction_id: upiTransactionId.trim(),
        card_details: {
          cardNumber: cardNumber.replace(/\s+/g, ''),
          cardHolder: cardHolder.trim(),
          expiry: expiry.trim()
        } // NEVER SEND OR STORE CVV
      });

      if (payRes.data.success) {
        // 2. Submit Booking to Backend API
        const bookingRes = await api.post('/bookings', {
          ...bookingPayload,
          payment_method: paymentMethod
        });

        setProcessing(false);
        toast('Payment & Booking Confirmed!', 'success');
        navigate('/confirmation', { state: { bookingResult: bookingRes.data, train } });
      } else {
        setProcessing(false);
        toast(payRes.data.error || 'Payment failed.', 'error');
      }
    } catch (err) {
      setProcessing(false);
      const errMsg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Payment gateway failed. Please try again.';
      toast(errMsg, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '900px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Secure Payment Gateway</h1>
        <p style={{ color: 'var(--text-muted)' }}>Complete payment to generate your 10-digit PNR ticket.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem' }}>
        
        {/* Payment Form Column */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          
          {/* Method Select Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === 'CARD' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleMethodSwitch('CARD')}
            >
              <CreditCard size={16} /> Credit/Debit Card
            </button>

            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === 'UPI' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleMethodSwitch('UPI')}
            >
              <QrCode size={16} /> UPI / QR
            </button>

            <button
              type="button"
              className={`btn btn-sm ${paymentMethod === 'NETBANKING' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleMethodSwitch('NETBANKING')}
            >
              <Building size={16} /> Net Banking
            </button>
          </div>

          <form onSubmit={handlePayNow} noValidate>
            
            {/* Card View */}
            {paymentMethod === 'CARD' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Card Number *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={19}
                    className="form-input"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    onBlur={() => handleBlur('cardNumber')}
                    placeholder="Enter card number"
                    style={{ borderColor: errors.cardNumber ? '#f43f5e' : undefined }}
                  />
                  {errors.cardNumber && (
                    <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                      {errors.cardNumber}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Cardholder Name *</label>
                  <input
                    type="text"
                    maxLength={50}
                    className="form-input"
                    value={cardHolder}
                    onChange={handleCardHolderChange}
                    onBlur={() => handleBlur('cardHolder')}
                    placeholder="Enter cardholder name"
                    style={{ borderColor: errors.cardHolder ? '#f43f5e' : undefined }}
                  />
                  {errors.cardHolder && (
                    <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                      {errors.cardHolder}
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Expiry (MM/YY) *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      className="form-input"
                      value={expiry}
                      onChange={handleExpiryChange}
                      onBlur={() => handleBlur('expiry')}
                      placeholder="MM/YY"
                      style={{ borderColor: errors.expiry ? '#f43f5e' : undefined }}
                    />
                    {errors.expiry && (
                      <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                        {errors.expiry}
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label">CVV / CVC *</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={3}
                      className="form-input"
                      value={cvv}
                      onChange={handleCvvChange}
                      onBlur={() => handleBlur('cvv')}
                      placeholder="Enter CVV"
                      style={{ borderColor: errors.cvv ? '#f43f5e' : undefined }}
                    />
                    {errors.cvv && (
                      <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                        {errors.cvv}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* UPI View */}
            {paymentMethod === 'UPI' && (
              <div>
                {/* QR Code Presentation */}
                <div style={{
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-md)',
                  background: isDark ? 'rgba(15, 23, 42, 0.8)' : '#F8FAFC',
                  border: isDark ? '1px solid var(--border-color)' : '1px solid #E2E8F0',
                  textAlign: 'center',
                  marginBottom: '1.25rem'
                }}>
                  <div style={{ fontSize: '0.85rem', color: isDark ? 'var(--text-muted)' : '#64748B', marginBottom: '0.75rem', fontWeight: '500' }}>
                    Scan Google Pay QR Code with Any UPI App
                  </div>
                  <div style={{
                    maxWidth: '220px',
                    margin: '0 auto',
                    background: '#ffffff',
                    padding: '8px',
                    borderRadius: '12px',
                    boxShadow: '0 4px 14px rgba(0,0,0,0.15)'
                  }}>
                    <img
                      src="/assets/upi-qr.png"
                      alt="Google Pay UPI QR Code - Irfan Irfan"
                      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px' }}
                    />
                  </div>
                  <div style={{ marginTop: '0.75rem', fontSize: '0.95rem', fontWeight: '700', color: isDark ? 'var(--text-main)' : '#0F172A' }}>
                    Irfan Irfan
                  </div>
                  <div style={{ fontSize: '0.82rem', color: isDark ? 'var(--accent-cyan)' : '#0284C7', fontFamily: 'monospace' }}>
                    irfanirfz1357-2@okicici
                  </div>

                  {/* Instructions */}
                  <div style={{
                    marginTop: '1rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '8px',
                    background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#EFF6FF',
                    border: isDark ? '1px dashed #334155' : '1px dashed #BFDBFE',
                    fontSize: '0.8rem',
                    color: isDark ? '#94A3B8' : '#1E40AF',
                    textAlign: 'left',
                    lineHeight: '1.5'
                  }}>
                    <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: isDark ? '#E2E8F0' : '#1E3A8A' }}>
                      Instructions:
                    </div>
                    1. Scan QR and pay <strong>₹{bookingPayload.final_payable}</strong> on Google Pay / PhonePe / Paytm.<br/>
                    2. Copy the 12-digit <strong>UPI Transaction ID / UTR</strong> from your payment receipt.
                  </div>
                </div>

                {/* Transaction ID / UTR Input */}
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ marginBottom: '0.5rem', fontWeight: '600', color: isDark ? 'var(--text-main)' : '#0F172A' }}>
                    UPI Transaction ID / UTR Number *
                  </label>

                  <input
                    type="text"
                    className="form-input"
                    value={upiTransactionId}
                    onChange={handleUpiTxnChange}
                    onBlur={() => handleBlur('upiTransactionId')}
                    placeholder="Enter or paste 12-digit UPI Transaction ID / UTR (e.g. 429810385921)"
                    style={{
                      borderColor: errors.upiTransactionId ? '#f43f5e' : undefined,
                      letterSpacing: upiTransactionId ? '0.5px' : 'normal',
                      fontFamily: upiTransactionId ? 'monospace' : 'inherit'
                    }}
                  />

                  {errors.upiTransactionId && (
                    <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                      {errors.upiTransactionId}
                    </div>
                  )}
                  <div style={{ fontSize: '0.75rem', color: isDark ? 'var(--text-muted)' : '#64748B', marginTop: '4px' }}>
                    12-digit UTR or Reference number is available on your UPI payment confirmation.
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking View */}
            {paymentMethod === 'NETBANKING' && (
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Select Bank</label>
                <select className="form-select">
                  <option>State Bank of India (SBI)</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Punjab National Bank</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '1rem' }}
            >
              {processing ? 'Processing Payment...' : `Pay ₹${bookingPayload.final_payable} Now`}
            </button>
          </form>
        </div>

        {/* Amount Summary Column */}
        <div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Order Summary
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div>Train: <strong style={{ color: 'var(--text-main)' }}>{train ? train.train_name : 'Express'}</strong></div>
              <div>Route: <strong style={{ color: 'var(--text-main)' }}>{bookingPayload.from_station} → {bookingPayload.to_station}</strong></div>
              <div>Date: <strong style={{ color: 'var(--text-main)' }}>{bookingPayload.journey_date}</strong></div>
              <div>Passengers: <strong style={{ color: 'var(--accent-cyan)' }}>{bookingPayload.passengers.length}</strong></div>
              
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Ticket Fare:</span>
                  <span>₹{bookingPayload.total_amount}</span>
                </div>
                {bookingPayload.wallet_deduction > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34d399' }}>
                    <span>Wallet Credit:</span>
                    <span>-₹{bookingPayload.wallet_deduction}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '1.1rem', marginTop: '0.5rem' }}>
                  <span>Net Amount:</span>
                  <span style={{ color: 'var(--accent-cyan)' }}>₹{bookingPayload.final_payable}</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={16} color="var(--accent-emerald)" /> Encrypted Payment Processing
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
