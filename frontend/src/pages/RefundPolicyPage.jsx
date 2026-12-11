import React from 'react';
import { Link } from 'react-router-dom';
import { Wallet, ArrowLeft, Clock, ShieldCheck, AlertTriangle, FileText, CheckCircle2, XCircle, ArrowRight, RefreshCw } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '920px' }}>
      
      {/* Back navigation */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--silver-primary, #C7CDD6)', fontSize: '0.9rem', fontWeight: '600' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem 3rem' }}>
        
        {/* Header */}
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          <div className="badge badge-silver" style={{ marginBottom: '0.75rem' }}>
            <Wallet size={14} color="#34d399" /> REFUND & CANCELLATION RULES
          </div>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Ticket Cancellation & Refund Policy</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Official terms, cancellation time slabs, processing charges, and instant Refund Wallet credit rules.
          </p>
        </div>

        {/* Quick Highlights Alert */}
        <div style={{
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '10px',
          padding: '1.25rem',
          marginBottom: '2.5rem',
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-start'
        }}>
          <ShieldCheck size={24} color="#38bdf8" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-main)' }}>
            <strong style={{ color: '#38bdf8' }}>Instant Wallet Refund Guarantee:</strong> When you cancel an eligible ticket on RailEase, standard processing deductions are computed atomically, and your net refund is credited <strong>instantaneously</strong> to your RailEase Refund Wallet without waiting for multi-day interbank settlements.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.25rem', fontSize: '0.92rem', lineHeight: '1.7', color: 'var(--silver-primary)' }}>
          
          {/* Section 1 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="var(--accent-cyan)" /> 1. Cancellation Time Windows & Deduction Slabs
            </h2>
            <p>
              Cancellation processing charges on confirmed tickets are determined by the time remaining before the scheduled departure of the train from the origin station:
            </p>

            <div style={{ overflowX: 'auto', marginTop: '1rem', marginBottom: '1rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem' }}>Cancellation Timeframe</th>
                    <th style={{ padding: '0.75rem' }}>Travel Class</th>
                    <th style={{ padding: '0.75rem' }}>Deduction / Processing Charge</th>
                    <th style={{ padding: '0.75rem' }}>Refund Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }} rowSpan="3">
                      More than 48 hours<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>prior to scheduled departure</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>1A / EC (Executive)</td>
                    <td style={{ padding: '0.75rem', color: '#fbbf24', fontWeight: '700' }}>₹240 per passenger</td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '600' }}>Balance Fare (100% minus flat fee)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem' }}>2A / 3A / 3E / CC</td>
                    <td style={{ padding: '0.75rem', color: '#fbbf24', fontWeight: '700' }}>₹180–₹200 per passenger</td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '600' }}>Balance Fare (100% minus flat fee)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem' }}>SL (Sleeper) / 2S</td>
                    <td style={{ padding: '0.75rem', color: '#fbbf24', fontWeight: '700' }}>₹60–₹120 per passenger</td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '600' }}>Balance Fare (100% minus flat fee)</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>
                      Between 48 hours and 12 hours<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>prior to scheduled departure</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>All Travel Classes</td>
                    <td style={{ padding: '0.75rem', color: '#fbbf24', fontWeight: '700' }}>25% of Gross Fare<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>subject to minimum flat fee</span></td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '600' }}>75% of Gross Fare</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>
                      Between 12 hours and 4 hours<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>up to chart preparation</span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>All Travel Classes</td>
                    <td style={{ padding: '0.75rem', color: '#fbbf24', fontWeight: '700' }}>50% of Gross Fare<br /><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>subject to minimum flat fee</span></td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '600' }}>50% of Gross Fare</td>
                  </tr>

                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>
                      Less than 4 hours /<br />After Chart Preparation
                    </td>
                    <td style={{ padding: '0.75rem' }}>All Travel Classes</td>
                    <td style={{ padding: '0.75rem', color: '#f43f5e', fontWeight: '700' }}>100% of Fare (No Refund)</td>
                    <td style={{ padding: '0.75rem', color: '#f43f5e', fontWeight: '600' }}>0% (Nil)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>2. Special Quotas & Specific Ticket Scenarios</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', color: '#fbbf24', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <AlertTriangle size={16} /> Tatkal Reservations
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--silver-primary)' }}>
                  Confirmed Tatkal tickets are non-refundable upon passenger cancellation. A 100% refund is granted only if the train is cancelled by Railways or delayed by over 3 hours at the origin station.
                </p>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', color: '#38bdf8', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} /> RAC & Waitlisted Tickets
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--silver-primary)' }}>
                  RAC and waitlisted passengers can cancel up to 30 minutes before departure. A nominal clerkage processing charge of ₹60 per passenger is deducted, and the remaining amount is refunded.
                </p>
              </div>

              <div className="glass-card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1rem', color: '#34d399', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={16} /> Railway Train Cancellations
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--silver-primary)' }}>
                  If a scheduled train service is cancelled by the railway administration due to operational, technical, or weather contingencies, a 100% full refund with zero deductions is credited automatically.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Wallet size={18} color="#34d399" /> 3. How the RailEase Refund Wallet Works
            </h2>
            <p>
              RailEase eliminates the traditional 5–7 day banking refund delay through its integrated smart wallet:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Zero Wait Time:</strong> The net refundable sum is credited to your wallet balance within milliseconds of completing the cancellation transaction.</li>
              <li><strong>Immediate Re-usability:</strong> You can apply your wallet credit to pay for any new train reservation directly on the checkout screen.</li>
              <li><strong>No Expiration:</strong> Refund credits stored in your RailEase Refund Wallet remain active indefinitely without forfeiture or expiry dates.</li>
              <li><strong>Full Audit Trail:</strong> Every credit and debit transaction generates an immutable ledger record linked to the specific PNR and cancellation ID.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>4. How to Cancel Your Ticket Online</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span className="badge badge-silver" style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</span>
                <div>
                  <strong>Go to My Bookings:</strong> Log in to your RailEase account and navigate to <Link to="/my-tickets" style={{ color: 'var(--accent-cyan)' }}>My Tickets</Link> from the navigation bar.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span className="badge badge-silver" style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</span>
                <div>
                  <strong>Locate Your Ticket:</strong> Find the active confirmed journey in your Upcoming Journeys list.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span className="badge badge-silver" style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</span>
                <div>
                  <strong>Click "Cancel Ticket":</strong> Review the itemized cancellation deduction and net refund estimate.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span className="badge badge-silver" style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>4</span>
                <div>
                  <strong>Instant Confirmation:</strong> Confirm the action. Your PNR transitions to <code>CANCELLED</code>, seats are returned to inventory, and your refund appears in your <Link to="/wallet" style={{ color: '#34d399' }}>Refund Wallet</Link> instantly.
                </div>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>5. Completed Journeys Notice</h2>
            <p>
              Once a train reaches its destination and the journey duration has elapsed, the PNR is marked as <strong>COMPLETED</strong>. Archived and completed bookings represent concluded passenger transport contracts and cannot be cancelled or refunded retrospectively.
            </p>
          </section>

          {/* Section 6 */}
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>6. Customer Support & Refund Queries</h2>
            <p>
              If you have questions regarding a specific cancellation charge or need assistance, submit a query via our <Link to="/help" style={{ color: 'var(--accent-cyan)' }}>Customer Support Center</Link> or contact our 24/7 passenger helpline at <strong>1800-111-RAIL</strong>.
            </p>
          </section>

        </div>

      </div>

    </div>
  );
}
