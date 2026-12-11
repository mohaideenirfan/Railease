import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { User, Plus, Trash2, ShieldAlert, CheckSquare, Wallet, ArrowRight, Train, Info } from 'lucide-react';
import api from '../utils/api';
import { ID_PROOF_CONFIGS, sanitizeIdInput, validateIdProof } from '../utils/idProofValidator';
import { calculateFareBreakdown } from '../utils/fareCalculator';
import { validateDateRange } from '../utils/dateUtils';

export default function BookingPage({ user, toast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);

  const trainId = searchParams.get('train_id');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const date = searchParams.get('date');
  const travelClass = searchParams.get('class');
  const quota = searchParams.get('quota');

  const [train, setTrain] = useState(null);
  const [passengers, setPassengers] = useState([
    {
      name: user ? user.full_name || '' : '',
      age: '',
      gender: 'Male',
      berth_preference: 'No Preference',
      id_proof_type: 'Aadhaar',
      id_proof_number: '',
      errors: {}
    }
  ]);
  const [autoUpgradation, setAutoUpgradation] = useState(true);
  const [useWallet, setUseWallet] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [gstRate, setGstRate] = useState(5.0);
  const [passengerWarning, setPassengerWarning] = useState('');

  useEffect(() => {
    if (!trainId) {
      navigate('/search');
      return;
    }

    // Fetch Train Details
    api.get(`/trains/${trainId}`)
      .then(res => setTrain(res.data))
      .catch(() => toast('Failed to load train details', 'error'));

    // Fetch User Wallet & GST Config
    if (user) {
      api.get('/wallet')
        .then(res => setWalletBalance(res.data.balance))
        .catch(() => {});
    }

    api.get('/admin/gst')
      .then(res => {
        if (res.data.config) setGstRate(res.data.config.gst_percentage);
      })
      .catch(() => {});
  }, [trainId, user]);

  // STRICT 4 PASSENGERS RULE
  const handleAddPassenger = () => {
    if (passengers.length >= 4) {
      const msg = 'Maximum 4 passengers can be booked in a single transaction.';
      setPassengerWarning(msg);
      toast(msg, 'warning');
      return;
    }
    setPassengerWarning('');
    setPassengers([
      ...passengers,
      {
        name: '',
        age: '',
        gender: 'Male',
        berth_preference: 'No Preference',
        id_proof_type: 'Aadhaar',
        id_proof_number: '',
        errors: {}
      }
    ]);
  };

  const handleRemovePassenger = (index) => {
    if (passengers.length === 1) {
      toast('At least 1 passenger is required for booking.', 'warning');
      return;
    }
    setPassengerWarning('');
    setPassengers(passengers.filter((_, i) => i !== index));
  };

  const handleNameChange = (index, value) => {
    const updated = [...passengers];
    const currentPass = updated[index];
    currentPass.name = value;

    const nameRegex = /^[a-zA-Z\s\-'.]+$/;
    let nameError = '';
    if (!value || !value.trim()) {
      nameError = 'Full Name is required.';
    } else if (!nameRegex.test(value.trim())) {
      nameError = 'Enter a valid name with letters, spaces, hyphens or apostrophes only.';
    }
    currentPass.errors = {
      ...currentPass.errors,
      name: nameError
    };
    setPassengers(updated);
  };

  const handleProofTypeChange = (index, newType) => {
    const updated = [...passengers];
    const currentPass = updated[index];
    currentPass.id_proof_type = newType;
    currentPass.id_proof_number = '';
    currentPass.errors = { ...currentPass.errors, id_proof_number: '' };
    setPassengers(updated);
  };

  const handleIdNumberChange = (index, rawValue) => {
    const updated = [...passengers];
    const currentPass = updated[index];
    const cleaned = sanitizeIdInput(currentPass.id_proof_type, rawValue);
    currentPass.id_proof_number = cleaned;

    const validation = validateIdProof(currentPass.id_proof_type, cleaned);
    currentPass.errors = {
      ...currentPass.errors,
      id_proof_number: validation.valid ? '' : validation.error
    };
    setPassengers(updated);
  };

  const handleAgeChange = (index, value) => {
    const updated = [...passengers];
    const currentPass = updated[index];
    // Allow typing only numbers, max 3 digits
    const cleaned = String(value).replace(/\D/g, '').slice(0, 3);
    currentPass.age = cleaned;

    let ageError = '';
    if (cleaned !== '') {
      const num = parseInt(cleaned, 10);
      if (num > 100) {
        ageError = 'Age must be between 5 and 100 years.';
        if (toast) toast(`Passenger ${index + 1}: Age must be between 5 and 100 years.`, 'error');
      } else if (cleaned.length >= 2 && num < 5) {
        ageError = 'Age must be between 5 and 100 years.';
        if (toast) toast(`Passenger ${index + 1}: Age must be between 5 and 100 years.`, 'error');
      }
    }

    currentPass.errors = {
      ...currentPass.errors,
      age: ageError
    };
    setPassengers(updated);
  };

  const handleAgeBlur = (index) => {
    const updated = [...passengers];
    const currentPass = updated[index];
    const val = String(currentPass.age || '').trim();
    let ageError = '';
    if (!val) {
      ageError = 'Age is required (5 to 100 years).';
      if (toast) toast(`Passenger ${index + 1}: Please enter age (must be 5 to 100 years).`, 'error');
    } else {
      const num = parseInt(val, 10);
      if (isNaN(num) || num < 5 || num > 100) {
        ageError = 'Age must be between 5 and 100 years.';
        if (toast) toast(`Passenger ${index + 1}: Age must be between 5 and 100 years.`, 'error');
      }
    }
    currentPass.errors = {
      ...currentPass.errors,
      age: ageError
    };
    setPassengers(updated);
  };

  const handlePassengerFieldChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  // Dynamic Fare Calculation using reusable fare calculator
  const selectedClassObj = train && train.classes ? train.classes.find(c => c.class_code === travelClass) : null;
  const baseFarePerPass = selectedClassObj ? selectedClassObj.base_fare : 850;

  const fareDetails = calculateFareBreakdown({
    trainType: train ? train.train_type : 'Superfast',
    travelClass: travelClass || '3A',
    baseFare: baseFarePerPass,
    distanceKm: 0,
    quota: quota || 'General',
    passengerCount: passengers.length,
    configuredGstRate: gstRate
  });

  const totalBaseFare = fareDetails.total_base_fare;
  const reservationCharge = fareDetails.total_reservation_charge;
  const superfastCharge = fareDetails.total_superfast_charge;
  const cateringCharge = fareDetails.total_catering_charge;
  const convenienceFee = fareDetails.convenience_fee;
  const subtotal = fareDetails.subtotal;
  const appliedGstRate = fareDetails.gst_rate;
  const gstAmount = fareDetails.gst_amount;
  const totalAmount = fareDetails.total_fare;

  let walletDeduction = 0.0;
  let finalPayable = totalAmount;

  if (useWallet && walletBalance > 0) {
    walletDeduction = Math.min(walletBalance, totalAmount);
    finalPayable = parseFloat((totalAmount - walletDeduction).toFixed(2));
  }

  const handleProceedToPayment = () => {
    if (!user) {
      toast('Please login to proceed with booking', 'info');
      navigate('/auth');
      return;
    }

    if (passengers.length > 4) {
      toast('Maximum 4 passengers allowed per booking.', 'error');
      return;
    }

    const dateCheck = validateDateRange(date);
    if (!dateCheck.valid) {
      toast(dateCheck.error, 'error');
      return;
    }

    const nameRegex = /^[a-zA-Z\s\-'.]+$/;
    let hasError = false;
    const updated = [...passengers];

    let firstAgeError = '';
    for (let i = 0; i < updated.length; i++) {
      const p = updated[i];
      const errors = {};

      if (!p.name || !p.name.trim()) {
        errors.name = 'Full Name is required.';
        hasError = true;
      } else if (!nameRegex.test(p.name.trim())) {
        errors.name = 'Enter a valid name with letters, spaces, hyphens or apostrophes only.';
        hasError = true;
      }

      const ageStr = String(p.age || '').trim();
      const ageNum = parseInt(ageStr, 10);
      if (!ageStr) {
        errors.age = 'Age is required (5 to 100 years).';
        hasError = true;
        if (!firstAgeError) firstAgeError = `Passenger ${i + 1}: Please enter age (5 to 100 years).`;
      } else if (isNaN(ageNum) || ageNum < 5 || ageNum > 100) {
        errors.age = 'Age must be between 5 and 100 years.';
        hasError = true;
        if (!firstAgeError) firstAgeError = `Passenger ${i + 1}: Age must be between 5 and 100 years.`;
      }

      const idCheck = validateIdProof(p.id_proof_type, p.id_proof_number);
      if (!idCheck.valid) {
        errors.id_proof_number = idCheck.error;
        hasError = true;
      }

      updated[i].errors = errors;
    }

    if (hasError) {
      setPassengers(updated);
      if (firstAgeError) {
        toast(firstAgeError, 'error');
      } else {
        toast('Please correct invalid passenger details before proceeding.', 'error');
      }
      return;
    }

    const bookingPayload = {
      train_id: parseInt(trainId),
      from_station: from,
      to_station: to,
      journey_date: date,
      quota,
      travel_class: travelClass,
      passengers: updated.map(p => ({
        name: p.name.trim(),
        age: parseInt(p.age, 10),
        gender: p.gender,
        berth_preference: p.berth_preference,
        id_proof_type: p.id_proof_type,
        id_proof_number: p.id_proof_number.trim()
      })),
      auto_upgradation: autoUpgradation ? 1 : 0,
      use_wallet: useWallet,
      total_amount: totalAmount,
      wallet_deduction: walletDeduction,
      final_payable: finalPayable,
      fare_breakdown: fareDetails
    };

    navigate('/payment', { state: { bookingPayload, train } });
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Passenger & Booking Details</h1>
        <p style={{ color: 'var(--text-muted)' }}>Provide passenger details and review itemized fare breakup.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
        
        {/* Left Column: Passenger Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Train Summary Card */}
          {train && (
            <div className="glass-card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem' }}>{train.train_name} ({train.train_number})</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {from} → {to} | Date: <strong style={{ color: 'var(--text-main)' }}>{date}</strong> | Class: <strong style={{ color: 'var(--accent-cyan)' }}>{travelClass}</strong>
                  </div>
                </div>
                <span className="badge badge-info">{quota} Quota</span>
              </div>
            </div>
          )}

          {/* Warning Banner if 5th passenger attempted */}
          {passengerWarning && (
            <div style={{
              background: 'rgba(244, 63, 94, 0.15)',
              border: '1px solid rgba(244, 63, 94, 0.4)',
              color: '#f43f5e',
              padding: '1rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              fontWeight: '600'
            }}>
              <ShieldAlert size={20} />
              {passengerWarning}
            </div>
          )}

          {/* Passenger Cards */}
          {passengers.map((p, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <div style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={18} /> Passenger {idx + 1}
                </div>
                {passengers.length > 1 && (
                  <button type="button" onClick={() => handleRemovePassenger(idx)} className="btn btn-danger btn-sm">
                    <Trash2 size={15} /> Remove
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Rahul Sharma"
                    value={p.name}
                    onChange={e => handleNameChange(idx, e.target.value)}
                    style={{ borderColor: p.errors?.name ? '#f43f5e' : undefined }}
                  />
                  {p.errors?.name && (
                    <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                      {p.errors.name}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={3}
                    className="form-input"
                    placeholder="Enter age"
                    value={p.age}
                    onChange={e => handleAgeChange(idx, e.target.value)}
                    onBlur={() => handleAgeBlur(idx)}
                    style={{ borderColor: p.errors?.age ? '#f43f5e' : undefined }}
                  />
                  {p.errors?.age && (
                    <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                      {p.errors.age}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={p.gender} onChange={e => handlePassengerFieldChange(idx, 'gender', e.target.value)}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Transgender">Transgender</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Berth Preference</label>
                  <select className="form-select" value={p.berth_preference} onChange={e => handlePassengerFieldChange(idx, 'berth_preference', e.target.value)}>
                    <option value="No Preference">No Preference</option>
                    <option value="Lower">Lower Berth</option>
                    <option value="Middle">Middle Berth</option>
                    <option value="Upper">Upper Berth</option>
                    <option value="Side Lower">Side Lower</option>
                    <option value="Side Upper">Side Upper</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">ID Proof Type *</label>
                  <select
                    className="form-select"
                    value={p.id_proof_type}
                    onChange={e => handleProofTypeChange(idx, e.target.value)}
                  >
                    <option value="Aadhaar">Aadhaar Card</option>
                    <option value="PAN Card">PAN Card</option>
                    <option value="Passport">Passport</option>
                    <option value="Voter ID">Voter ID</option>
                    <option value="Driving License">Driving License</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">ID Proof Number *</label>
                  {(() => {
                    const config = ID_PROOF_CONFIGS[p.id_proof_type] || ID_PROOF_CONFIGS['Aadhaar'];
                    return (
                      <>
                        <input
                          type="text"
                          className="form-input"
                          placeholder={config.placeholder}
                          maxLength={config.maxLength}
                          value={p.id_proof_number}
                          onChange={e => handleIdNumberChange(idx, e.target.value)}
                          style={{ borderColor: p.errors?.id_proof_number ? '#f43f5e' : undefined }}
                        />
                        {p.errors?.id_proof_number && (
                          <div style={{ color: '#f43f5e', fontSize: '0.78rem', marginTop: '4px' }}>
                            {p.errors.id_proof_number}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

              </div>
            </div>
          ))}

          {/* Add Passenger Action Button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              type="button"
              onClick={handleAddPassenger}
              className="btn btn-secondary"
              disabled={passengers.length >= 4}
            >
              <Plus size={18} /> Add Passenger ({passengers.length}/4)
            </button>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Maximum 4 passengers per booking</span>
          </div>

          {/* Auto Upgradation Card */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoUpgradation}
                onChange={e => setAutoUpgradation(e.target.checked)}
                style={{ width: '20px', height: '20px', marginTop: '2px', accentColor: 'var(--primary)' }}
              />
              <div>
                <div style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  Consider for Auto-Upgradation
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  If a higher class becomes available, your ticket may be automatically upgraded according to Indian Railway rules and availability at no extra charge.
                </p>
              </div>
            </label>
          </div>

        </div>

        {/* Right Column: Dynamic Fare Breakup */}
        <div>
          <div className="glass-card" style={{ padding: '1.75rem', position: 'sticky', top: '100px' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Fare Breakdown
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Base Fare ({passengers.length} Passenger{passengers.length > 1 ? 's' : ''})</span>
                <span>₹{totalBaseFare}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Reservation Charge</span>
                <span>₹{reservationCharge}</span>
              </div>

              {superfastCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Superfast Charge</span>
                  <span>₹{superfastCharge}</span>
                </div>
              )}

              {cateringCharge > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Catering Charge</span>
                  <span>₹{cateringCharge}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Convenience Fee</span>
                <span>₹{convenienceFee}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent-cyan)' }}>
                <span>GST ({appliedGstRate}%) {appliedGstRate === 0 && <span style={{ fontSize: '0.75rem', color: '#34d399' }}>(Exempt)</span>}</span>
                <span>₹{gstAmount}</span>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.1rem' }}>
                <span>Total Amount</span>
                <span>₹{totalAmount}</span>
              </div>
            </div>

            {/* Wallet Toggle Option */}
            {walletBalance > 0 && (
              <div style={{
                marginTop: '1.5rem',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={e => setUseWallet(e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--accent-emerald)' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--accent-emerald)' }}>
                      Use Refund Wallet Balance
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Available: ₹{walletBalance}</div>
                  </div>
                </label>

                {useWallet && (
                  <div style={{ marginTop: '0.75rem', paddingTop: '0.5rem', borderTop: '1px dashed rgba(16, 185, 129, 0.3)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Wallet Deduction:</span>
                      <strong style={{ color: '#34d399' }}>-₹{walletDeduction}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem', fontWeight: '700' }}>
                      <span>Net Payable:</span>
                      <strong style={{ color: 'var(--text-main)' }}>₹{finalPayable}</strong>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={handleProceedToPayment}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '1.75rem' }}
            >
              Proceed to Payment <ArrowRight size={18} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
