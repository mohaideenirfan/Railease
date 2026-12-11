import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, CheckCircle2, FileText, AlertTriangle } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '880px' }}>
      
      {/* Back link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/auth" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--silver-primary, #C7CDD6)', fontSize: '0.9rem', fontWeight: '600' }}>
          <ArrowLeft size={16} /> Back to Registration / Login
        </Link>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem 3rem' }}>
        
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          <div className="badge badge-silver" style={{ marginBottom: '0.75rem' }}>
            <FileText size={14} /> LEGAL POLICIES & TERMS
          </div>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Terms & Conditions</h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '0.92rem', lineHeight: '1.7', color: 'var(--silver-primary)' }}>
          
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>1. Introduction and Acceptance of Terms</h2>
            <p>
              By accessing, browsing, registering an account, or using the RailEase platform, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions in full. If you do not agree with any part of these terms, you must discontinue the use of our services immediately.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>2. Eligibility and Account Registration</h2>
            <p>
              To create an account and make reservations, you must provide true, accurate, and current information, including your full legal name, valid mobile number, and active email address. Each individual user may maintain only one active personal account. Accounts created using automated scripts or disposable credentials are strictly prohibited.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>3. User Account Security and Password Responsibility</h2>
            <p>
              You are solely responsible for maintaining the confidentiality of your login credentials and authentication tokens. Passwords must meet modern security standards and are stored hashed using industry-standard bcrypt. RailEase personnel will never ask for your password.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>4. Railway Search and Journey Information</h2>
            <p>
              Timetables, train routes, intermediate stations, and running schedules across South Indian (Tamil Nadu, Kerala) and North Indian corridors are curated for high-fidelity demonstration. Departures, arrival estimates, and platform allocations reflect simulated operational timetables.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>5. Ticket Booking and Strict Passenger Limits</h2>
            <p>
              To ensure equitable seat access and prevent artificial quota hoarding:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Maximum Passenger Rule:</strong> A maximum of four (4) passengers can be booked in any single booking transaction.</li>
              <li>Requests attempting to book 5 or more passengers will be rejected by both the client and server validation layers.</li>
              <li>Valid passenger identity details (Aadhaar, Passport, Voter ID) and berth preferences must be accurate at the time of reservation.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>6. Fare Calculation, Applicable Taxes, and Payment Simulation</h2>
            <p>
              Total fares are calculated on the backend incorporating Base Fare, Reservation Fee (₹40), Superfast Surcharges (₹45), Catering Charges (where applicable), Convenience Fee (₹20), and dynamic Goods and Services Tax (GST, configured at 5% for AC classes). The checkout gateway operates in a sandboxed mock mode to demonstrate credit/debit card, UPI, net banking, and wallet transactions without debiting real bank accounts. CVVs are never saved to our database.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>7. Booking Confirmation and Unique 10-Digit PNR Generation</h2>
            <p>
              Upon successful payment authorization, the system atomically decrements seat inventory and issues a verified, unique 10-digit Passenger Name Record (PNR) number along with coach and berth assignments.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>8. Ticket Cancellation and Refund Wallet Rules</h2>
            <p>
              Confirmed tickets may be cancelled prior to journey completion. Standard cancellation processing fees (₹120 per passenger) are deducted, and remaining net refunds are credited instantaneously to your RailEase Refund Wallet for immediate utilization on future reservations.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>9. Journey Completion and Archived PNR Records</h2>
            <p>
              Once a train reaches its scheduled destination and the journey timeframe has passed, the system automatically transitions the PNR status to <strong>COMPLETED</strong>. Archived bookings remain permanently visible in your ticket history and cannot be re-cancelled.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>10. Prohibited Use and Platform Misuse</h2>
            <p>
              Users agree not to attempt unauthorized API access, penetrate backend endpoints, inject malicious SQL payloads, scrape train inventory, or manipulate wallet balances. Violations result in immediate account deactivation.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>11. Service Availability and Limitations</h2>
            <p>
              RailEase is provided "as is" and "as available". While we strive for high uptime and smooth simulated real-time updates, we do not warrant uninterrupted operation during scheduled maintenance.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>12. Intellectual Property</h2>
            <p>
              All software design, original themes, algorithms, UI components, and branding are the property of RailEase Technologies.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>13. Changes to the Terms</h2>
            <p>
              We reserve the right to revise these Terms and Conditions periodically to reflect regulatory adjustments or platform enhancements. Continued use constitutes acceptance.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>14. Customer Support Contact</h2>
            <p>
              For queries or assistance, contact customer support at <strong>support@railease.com</strong> or our 24/7 helpline at <strong>1800-111-RAIL</strong>.
            </p>
          </section>

        </div>

      </div>

    </div>
  );
}
