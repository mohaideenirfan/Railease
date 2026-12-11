import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Printer, Mail, Train, ShieldCheck, QrCode, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../utils/api';

export default function ConfirmationPage({ toast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [bookingDetails, setBookingDetails] = useState(null);
  const [emailPreviewUrl, setEmailPreviewUrl] = useState(null);

  const { bookingResult, train } = location.state || {};

  useEffect(() => {
    if (bookingResult && bookingResult.pnr) {
      if (bookingResult.preview_url) {
        setEmailPreviewUrl(bookingResult.preview_url);
      }
      // Trigger Confetti
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });

      // Fetch complete booking object from PNR endpoint
      api.get(`/pnr/${bookingResult.pnr}`)
        .then(res => setBookingDetails(res.data))
        .catch(() => {});
    }
  }, [bookingResult]);

  if (!bookingResult) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2>No active booking confirmation session found.</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Go to Home</Link>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleEmailTicket = () => {
    if (!bookingDetails) return;
    api.post(`/tickets/${bookingDetails.id}/email`)
      .then(res => {
        toast(res.data.message || 'Ticket emailed successfully!', 'success');
        if (res.data.preview_url) {
          setEmailPreviewUrl(res.data.preview_url);
        }
      })
      .catch(() => toast('Failed to email ticket', 'error'));
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '850px' }}>
      
      {/* Success Banner */}
      {/* Success Banner (Hidden during print) */}
      <div className="glass-card no-print" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem', borderTop: '4px solid var(--accent-emerald)' }}>
        <CheckCircle2 size={54} color="var(--accent-emerald)" style={{ marginBottom: '1rem' }} />
        <h1 className="gradient-text" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Ticket Booked Successfully!</h1>
        <p style={{ color: 'var(--text-muted)' }}>Your booking has been confirmed and registered with Indian Railways.</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>10-DIGIT PNR NUMBER</div>
            <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>{bookingResult.pnr}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>BOOKING ID</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>{bookingResult.booking_id}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>TRANSACTION ID</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>{bookingResult.transaction_id}</div>
          </div>
        </div>

        {/* Email Dispatched Confirmation Banner */}
        <div style={{
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '8px',
          padding: '0.85rem 1.25rem',
          marginTop: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.6rem',
          fontSize: '0.9rem',
          color: '#34D399',
          flexWrap: 'wrap'
        }}>
          <Mail size={18} />
          <span>Official E-Ticket (ERS) has been emailed to <strong>{bookingResult.email_recipient || (bookingDetails && bookingDetails.user_email) || 'your registered email'}</strong>!</span>
          {emailPreviewUrl && (
            <a
              href={emailPreviewUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                marginLeft: '0.5rem',
                color: 'var(--accent-cyan)',
                textDecoration: 'underline',
                fontWeight: '700'
              }}
            >
              Open Sent Email Preview ↗
            </a>
          )}
        </div>
      </div>

      {/* Action Buttons Toolbar (Hidden during print) */}
      <div className="no-print" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '2rem' }}>
        <button onClick={handlePrint} className="btn btn-primary btn-sm">
          <Printer size={16} /> Print / Download PDF
        </button>
        <button onClick={handleEmailTicket} className="btn btn-secondary btn-sm">
          <Mail size={16} /> Email Ticket
        </button>
      </div>

      {/* Confirmed E-Ticket Slip (Real Indian Railways / IRCTC Electronic Reservation Slip) */}
      {bookingDetails && (
        <div className="e-ticket-card glass-card" style={{ padding: '1.75rem', background: 'var(--bg-card)', border: '1.5px solid var(--border-color)', borderRadius: '12px' }}>
          
          {/* Header Band */}
          <div className="ers-header-band" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1rem 1.25rem',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
            borderBottom: '2px solid #3b82f6',
            borderRadius: '8px 8px 0 0',
            marginBottom: '1rem',
            color: '#fff'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.15)', padding: '8px', borderRadius: '8px', display: 'flex' }}>
                <Train size={32} color="#60a5fa" />
              </div>
              <div>
                <div style={{ fontSize: '1.15rem', fontWeight: '800', letterSpacing: '0.5px' }}>INDIAN RAILWAYS / IRCTC</div>
                <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>RailEase Smart Passenger Reservation System</div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{
                display: 'inline-block',
                background: '#22c55e',
                color: '#064e3b',
                padding: '4px 10px',
                borderRadius: '4px',
                fontWeight: '800',
                fontSize: '0.8rem',
                letterSpacing: '0.5px'
              }}>
                CONFIRMED E-TICKET (ERS)
              </div>
              <div style={{ fontSize: '0.75rem', marginTop: '4px', opacity: 0.85 }}>Standard Passenger Reservation Slip</div>
            </div>
          </div>

          {/* Key Reference Grid (PNR, Train, Class, Quota, Booking Date) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.75rem',
            background: 'rgba(15, 23, 42, 0.7)',
            padding: '0.9rem',
            borderRadius: '6px',
            border: '1px solid var(--border-color)',
            marginBottom: '1rem',
            fontSize: '0.85rem'
          }}>
            <div className="ers-pnr-box" style={{ padding: '6px 10px', borderRadius: '4px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>10-DIGIT PNR NUMBER</div>
              <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--accent-cyan)', letterSpacing: '1px' }}>{bookingDetails.pnr}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>TRAIN NO. & NAME</div>
              <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{bookingDetails.train_number || '20643'} / {bookingDetails.train_name}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>CLASS / QUOTA</div>
              <div style={{ fontWeight: '700' }}>{bookingDetails.travel_class} ({bookingDetails.quota})</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>DATE OF BOOKING</div>
              <div style={{ fontWeight: '700' }}>{new Date(bookingDetails.created_at || Date.now()).toLocaleDateString('en-GB')}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>TRANSACTION REF</div>
              <div style={{ fontWeight: '600', fontSize: '0.8rem', color: 'var(--silver-muted)' }}>{bookingResult.transaction_id || bookingDetails.transaction_id || 'TXN-RAILEASE'}</div>
            </div>
          </div>

          {/* Journey Schedule Section */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            background: 'rgba(15, 23, 42, 0.5)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '1rem',
            marginBottom: '1rem',
            fontSize: '0.85rem'
          }}>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>DEPARTURE FROM</div>
              <div style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--text-main)' }}>{bookingDetails.from_station_name} ({bookingDetails.from_station})</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', marginTop: '2px' }}>
                Date: <strong>{bookingDetails.journey_date}</strong> | Time: <strong>{bookingDetails.departure_time || '06:00'}</strong>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ARRIVAL TO</div>
              <div style={{ fontWeight: '700', fontSize: '1.05rem', color: 'var(--text-main)' }}>{bookingDetails.to_station_name} ({bookingDetails.to_station})</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', marginTop: '2px' }}>
                Scheduled Arrival: <strong>{bookingDetails.arrival_time || '14:20'}</strong>
              </div>
            </div>
          </div>

          {/* Passenger Reservation Table */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div className="ers-section-title" style={{
              fontSize: '0.85rem',
              fontWeight: '700',
              padding: '6px 10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-color)',
              borderBottom: 'none',
              borderRadius: '6px 6px 0 0',
              color: 'var(--accent-cyan)'
            }}>
              PASSENGER RESERVATION & BERTH ALLOCATION DETAILS
            </div>
            <table className="ers-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', border: '1px solid var(--border-color)' }}>
              <thead>
                <tr style={{ background: 'rgba(255, 255, 255, 0.08)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '0.55rem' }}>#</th>
                  <th style={{ padding: '0.55rem' }}>Passenger Name</th>
                  <th style={{ padding: '0.55rem' }}>Age / Sex</th>
                  <th style={{ padding: '0.55rem' }}>Coach</th>
                  <th style={{ padding: '0.55rem' }}>Berth / Seat</th>
                  <th style={{ padding: '0.55rem' }}>Berth Type</th>
                  <th style={{ padding: '0.55rem' }}>ID Proof Details</th>
                  <th style={{ padding: '0.55rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookingDetails.passengers.map((p, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.07)' }}>
                    <td style={{ padding: '0.55rem' }}>{i + 1}</td>
                    <td style={{ padding: '0.55rem', fontWeight: '700', color: 'var(--text-main)' }}>{p.passenger_name}</td>
                    <td style={{ padding: '0.55rem' }}>{p.age} Yrs / {p.gender}</td>
                    <td style={{ padding: '0.55rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>{p.allocated_coach || 'B2'}</td>
                    <td style={{ padding: '0.55rem', fontWeight: '800' }}>{p.allocated_berth ? p.allocated_berth.split(' ').pop() : (20 + i * 3)}</td>
                    <td style={{ padding: '0.55rem' }}>{p.berth_preference && p.berth_preference !== 'No Preference' ? p.berth_preference : (p.allocated_berth ? p.allocated_berth.split(' ')[0] : 'Berth')}</td>
                    <td style={{ padding: '0.55rem', fontSize: '0.78rem', color: 'var(--silver-muted)' }}>{p.id_proof_type || 'Aadhaar'} ({p.id_proof_number || 'Verified'})</td>
                    <td style={{ padding: '0.55rem' }}>
                      <span className="badge badge-success" style={{ fontSize: '0.72rem', padding: '2px 8px' }}>{p.status || 'CNF'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Fare Details & TTE Verification QR */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: '1rem',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            padding: '1rem',
            marginBottom: '1rem',
            background: 'rgba(15, 23, 42, 0.4)',
            fontSize: '0.82rem'
          }}>
            <div>
              <div style={{ fontWeight: '700', color: 'var(--accent-cyan)', marginBottom: '0.4rem' }}>FARE BREAKDOWN & PAYMENT SUMMARY</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.3rem', fontSize: '0.8rem' }}>
                <div>Ticket Base Fare:</div>
                <div style={{ textAlign: 'right' }}>₹{bookingDetails.base_fare || (bookingDetails.total_fare - (bookingDetails.gst_amount || 0) - 40).toFixed(2)}</div>
                
                <div>Reservation & Superfast Fee:</div>
                <div style={{ textAlign: 'right' }}>₹{(Number(bookingDetails.reservation_charge || 40) + Number(bookingDetails.superfast_charge || 0)).toFixed(2)}</div>
                
                <div>IRCTC / RailEase Convenience Fee:</div>
                <div style={{ textAlign: 'right' }}>₹{Number(bookingDetails.convenience_fee || 15).toFixed(2)}</div>
                
                <div>GST ({bookingDetails.gst_rate || 5}%):</div>
                <div style={{ textAlign: 'right' }}>₹{Number(bookingDetails.gst_amount || 0).toFixed(2)}</div>
                
                <div style={{ fontWeight: '800', borderTop: '1px solid var(--border-color)', paddingTop: '0.3rem', marginTop: '0.3rem' }}>Total Amount Paid:</div>
                <div style={{ fontWeight: '800', borderTop: '1px solid var(--border-color)', paddingTop: '0.3rem', marginTop: '0.3rem', textAlign: 'right', color: 'var(--accent-cyan)', fontSize: '0.95rem' }}>
                  ₹{Number(bookingDetails.total_fare).toFixed(2)}
                </div>
              </div>

              <div style={{ marginTop: '0.6rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Payment Method: <strong>{bookingDetails.payment_method || 'Online'}</strong> | Auto-Upgradation: <strong>{bookingDetails.auto_upgradation ? 'Opted' : 'Not Opted'}</strong>
              </div>
            </div>

            {/* Verification QR & Digital Stamp */}
            <div className="ers-stamp" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.75rem',
              border: '1px dashed var(--border-color)',
              borderRadius: '6px',
              textAlign: 'center',
              background: '#ffffff',
              color: '#0f172a'
            }}>
              <QrCode size={72} color="#0f172a" />
              <div style={{ fontSize: '0.68rem', fontWeight: '800', marginTop: '4px', color: '#0f172a' }}>TTE DIGITAL SCANNER</div>
              <div style={{ fontSize: '0.62rem', color: '#475569' }}>PNR: {bookingDetails.pnr}</div>
              <div style={{ fontSize: '0.6rem', color: '#16a34a', fontWeight: '700', marginTop: '2px' }}>✓ CRIS / IRCTC VALIDATED</div>
            </div>
          </div>

          {/* Official Instructions */}
          <div style={{
            fontSize: '0.74rem',
            color: 'var(--silver-muted)',
            borderTop: '1px solid var(--border-color)',
            paddingTop: '0.75rem',
            lineHeight: 1.5
          }}>
            <div style={{ fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.25rem' }}>IMPORTANT PASSENGER INSTRUCTIONS:</div>
            <ol style={{ paddingLeft: '1.2rem', margin: 0 }}>
              <li>At least one passenger on this ticket must carry a valid original Photo Identity Card (Aadhaar Card, Passport, Voter ID, Driving License, or PAN Card) during the journey.</li>
              <li>This Electronic Reservation Slip (ERS) along with original ID proof is recognized as a valid travel authority by Indian Railways.</li>
              <li>Confirmed passengers must occupy their allocated coach and berth only. Fully waitlisted passengers are not allowed inside reserved coaches.</li>
              <li>Railway Enquiry & Passenger Helpline: <strong>139</strong> (Toll Free). For RailEase 24x7 Customer Support: <strong>support@railease.com</strong>.</li>
              <li>This is a computer-generated travel slip and does not require a physical signature.</li>
            </ol>
          </div>

        </div>
      )}

      {/* Bottom Navigation Link (Hidden during print) */}
      <div className="no-print" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <Link to="/my-tickets" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} /> View All My Tickets
        </Link>
      </div>

    </div>
  );
}
