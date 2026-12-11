import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Calendar, Train, MapPin, Download, Mail, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../utils/api';

export default function MyTicketsPage({ toast }) {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('UPCOMING'); // UPCOMING, COMPLETED, CANCELLED, REFUNDS
  const [loading, setLoading] = useState(true);
  const [cancelModalBooking, setCancelModalBooking] = useState(null);

  const navigate = useNavigate();

  const fetchBookings = () => {
    setLoading(true);
    api.get('/bookings')
      .then(res => {
        setBookings(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        toast('Failed to load tickets', 'error');
      });
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleResendEmail = (bookingId) => {
    api.post(`/tickets/${bookingId}/email`)
      .then(res => toast(res.data.message || 'Ticket email resent!', 'success'))
      .catch(() => toast('Failed to resend ticket email', 'error'));
  };

  const handleCancelTicketSubmit = () => {
    if (!cancelModalBooking) return;
    api.post(`/bookings/${cancelModalBooking.id}/cancel`)
      .then(res => {
        toast(`Ticket PNR ${cancelModalBooking.pnr} cancelled. ₹${res.data.refund_amount} credited to Refund Wallet!`, 'success');
        setCancelModalBooking(null);
        fetchBookings();
      })
      .catch(err => {
        const msg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Failed to cancel ticket';
        toast(msg, 'error');
      });
  };

  // Tab Filtering
  const filteredBookings = bookings.filter(b => {
    if (activeTab === 'CANCELLED') return b.booking_status === 'CANCELLED';
    if (activeTab === 'REFUNDS') return b.payment_status === 'REFUNDED';
    if (activeTab === 'UPCOMING') return b.booking_status === 'CONFIRMED';
    if (activeTab === 'COMPLETED') return b.booking_status === 'COMPLETED';
    return true;
  });

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem' }}>
      
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>My Train Tickets</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your active bookings, view e-tickets, track trains, or process cancellations.</p>
        </div>

        <button onClick={() => navigate('/search')} className="btn btn-primary btn-sm">
          <Ticket size={16} /> Book New Ticket
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <button
          className={`btn btn-sm ${activeTab === 'UPCOMING' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('UPCOMING')}
        >
          Upcoming Journeys
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'COMPLETED' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('COMPLETED')}
        >
          Completed
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'CANCELLED' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('CANCELLED')}
        >
          Cancelled Tickets
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'REFUNDS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('REFUNDS')}
        >
          Refund History
        </button>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Loading tickets...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <Ticket size={48} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
          <h3>No tickets found in this tab.</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>You don't have any bookings matching this criteria.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {filteredBookings.map((b) => (
            <div key={b.id} className="glass-card" style={{ padding: '1.75rem' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>PNR:</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent-cyan)' }}>{b.pnr}</span>
                    <span className={b.booking_status === 'CONFIRMED' ? 'badge badge-success' : b.booking_status === 'COMPLETED' ? 'badge badge-silver' : 'badge badge-danger'}>
                      {b.booking_status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.2rem' }}>{b.train_name} ({b.train_number})</h3>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)' }}>₹{b.total_fare}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.passenger_count} Passenger{b.passenger_count > 1 ? 's' : ''} | Class {b.travel_class}</div>
                </div>
              </div>

              {/* Journey details bar */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                background: 'rgba(15, 23, 42, 0.6)',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                marginBottom: '1.25rem',
                fontSize: '0.85rem'
              }}>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Date of Journey</div>
                  <div style={{ fontWeight: '700' }}>{b.journey_date}</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>From Station</div>
                  <div style={{ fontWeight: '700' }}>{b.from_station_name} ({b.from_station})</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>To Station</div>
                  <div style={{ fontWeight: '700' }}>{b.to_station_name} ({b.to_station})</div>
                </div>
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>Quota & Upgrade</div>
                  <div style={{ fontWeight: '700' }}>{b.quota} | {b.auto_upgradation ? 'Auto-Upgrade ON' : 'No Upgrade'}</div>
                </div>
              </div>

              {/* Passengers preview */}
              <div style={{ marginBottom: '1.25rem', fontSize: '0.85rem' }}>
                <div style={{ fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Passengers:</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {b.passengers && b.passengers.map((p, idx) => (
                    <span key={idx} style={{ padding: '0.3rem 0.6rem', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                      {p.passenger_name} ({p.allocated_coach || 'B2'}-{p.allocated_berth || 'CNF'})
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Toolbar */}
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <button onClick={() => navigate(`/track?train_id=${b.train_id}`)} className="btn btn-secondary btn-sm">
                  <MapPin size={15} color="var(--accent-cyan)" /> Track Train
                </button>

                <button onClick={() => handleResendEmail(b.id)} className="btn btn-secondary btn-sm">
                  <Mail size={15} /> Resend Ticket Email
                </button>

                {b.booking_status === 'CONFIRMED' && (
                  <button onClick={() => setCancelModalBooking(b)} className="btn btn-danger btn-sm">
                    <XCircle size={15} /> Cancel Ticket
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelModalBooking && (
        <div className="modal-overlay" onClick={() => setCancelModalBooking(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#f43f5e' }}>
              <AlertCircle size={28} />
              <h3 style={{ fontSize: '1.3rem' }}>Confirm Ticket Cancellation</h3>
            </div>

            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Are you sure you want to cancel ticket for <strong>{cancelModalBooking.train_name}</strong> (PNR: <strong style={{ color: 'var(--accent-cyan)' }}>{cancelModalBooking.pnr}</strong>)?
            </p>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span>Original Fare Paid:</span>
                <span>₹{cancelModalBooking.total_fare}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#f43f5e', marginBottom: '0.4rem' }}>
                <span>Cancellation Fee (₹120/pass):</span>
                <span>-₹{120 * cancelModalBooking.passenger_count}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', fontWeight: '800', fontSize: '1rem', color: '#34d399' }}>
                <span>Net Refund to Wallet:</span>
                <span>₹{Math.max(0, cancelModalBooking.total_fare - (120 * cancelModalBooking.passenger_count))}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setCancelModalBooking(null)}>Keep Ticket</button>
              <button className="btn btn-danger btn-sm" onClick={handleCancelTicketSubmit}>Yes, Cancel Ticket</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
