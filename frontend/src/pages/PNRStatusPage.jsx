import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Train, Calendar, CheckCircle2, User, MapPin, Archive, Activity } from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

export default function PNRStatusPage({ toast }) {
  const { t } = useLanguage();
  const [pnrInput, setPnrInput] = useState('');
  const [pnrData, setPnrData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearchPNR = (e) => {
    e.preventDefault();
    if (!pnrInput || pnrInput.length < 10) {
      toast('Please enter a valid 10-digit PNR number', 'warning');
      return;
    }

    setLoading(true);
    api.get(`/pnr/${pnrInput}`)
      .then(res => {
        setPnrData(res.data);
        setLoading(false);
      })
      .catch(err => {
        setLoading(false);
        setPnrData(null);
        toast('Invalid PNR Number or booking not found', 'error');
      });
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '850px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
          {t('pnr_title', 'PNR Status Enquiry')}
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {t('pnr_subtitle', 'Enter your 10-digit PNR number to check real-time booking and current coach status.')}
        </p>
      </div>

      {/* PNR Search Card */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
        <form onSubmit={handleSearchPNR} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '240px' }}>
            <input
              type="text"
              maxLength="10"
              className="form-input"
              style={{ fontSize: '1.2rem', letterSpacing: '0.1em', fontWeight: '700', textAlign: 'center' }}
              placeholder={t('pnr_input_placeholder', 'Enter 10-Digit PNR Number')}
              value={pnrInput}
              onChange={e => setPnrInput(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
            <Search size={18} /> {loading ? 'Checking...' : t('pnr_check_btn', 'Check Status')}
          </button>
        </form>
      </div>

      {/* PNR Status Display */}
      {pnrData && (
        <div className="glass-card" style={{ padding: '2.25rem' }}>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid var(--border-color, #343B46)',
            paddingBottom: '1.25rem',
            marginBottom: '1.5rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>PNR NUMBER</div>
              <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-main)' }}>{pnrData.pnr}</div>
            </div>

            <div style={{ textAlign: 'right' }}>
              {pnrData.is_completed || pnrData.booking_status === 'COMPLETED' ? (
                <span className="badge badge-silver" style={{ padding: '0.4rem 0.8rem' }}>
                  <Archive size={14} /> JOURNEY COMPLETED (ARCHIVED)
                </span>
              ) : pnrData.booking_status === 'CANCELLED' ? (
                <span className="badge badge-danger">CANCELLED</span>
              ) : (
                <span className="badge badge-success">CONFIRMED (CNF)</span>
              )}
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Class: <strong style={{ color: 'var(--text-main)' }}>{pnrData.travel_class}</strong> | Quota: <strong style={{ color: 'var(--text-main)' }}>{pnrData.quota}</strong>
              </div>
            </div>
          </div>

          {/* Train & Journey details */}
          <div style={{
            background: 'var(--bg-secondary)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-color)',
            marginBottom: '1.75rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>
                  {pnrData.train_name} ({pnrData.train_number})
                </h3>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  From <strong style={{ color: 'var(--text-main)' }}>{pnrData.from_station_name} ({pnrData.from_station})</strong> to <strong style={{ color: 'var(--text-main)' }}>{pnrData.to_station_name} ({pnrData.to_station})</strong>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--silver-primary)', marginTop: '0.35rem' }}>
                  Date of Journey: <strong style={{ color: 'var(--text-main)' }}>{pnrData.journey_date}</strong> | Dep: {pnrData.departure_time} — Arr: {pnrData.arrival_time}
                </div>
              </div>

              <div>
                <Link to={`/track?train_id=${pnrData.train_id}`} className="btn btn-secondary btn-sm" style={{ borderColor: 'var(--border-color)' }}>
                  <Activity size={14} color="var(--accent-cyan)" /> Track Live Train
                </Link>
              </div>
            </div>
          </div>

          {/* Passenger Status Table */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem', color: 'var(--text-main)' }}>
              Passenger Booking & Coach Allocation
            </h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-secondary)', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Passenger Name</th>
                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Identity Proof</th>
                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Booking Status</th>
                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Current Status</th>
                    <th style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Allocated Coach & Berth</th>
                  </tr>
                </thead>
                <tbody>
                  {pnrData.passengers.map((p, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
                        Passenger {idx + 1}: {p.passenger_name} ({p.gender || 'M'}, {p.age || '—'})
                      </td>
                      <td style={{ padding: '0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <div>{p.id_proof_type || 'ID Proof'}</div>
                        <div style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)', fontWeight: '600' }}>{p.id_proof_number || 'Verified'}</div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span className="badge badge-success">CNF</span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span className={pnrData.is_completed ? 'badge badge-silver' : p.status === 'CAN' ? 'badge badge-danger' : 'badge badge-success'}>
                          {pnrData.is_completed ? 'COMPLETED' : p.status || 'CNF'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem', fontWeight: '700', color: 'var(--text-main)' }}>
                        Coach {p.allocated_coach || 'B2'}, Berth {p.allocated_berth}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
