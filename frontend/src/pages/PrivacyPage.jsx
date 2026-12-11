import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock, Database, EyeOff } from 'lucide-react';

export default function PrivacyPage() {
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
            <ShieldCheck size={14} /> USER DATA PROTECTION
          </div>
          <h1 style={{ fontSize: '2.4rem', marginBottom: '0.5rem' }}>Privacy Policy</h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '0.92rem', lineHeight: '1.7', color: 'var(--silver-primary)' }}>
          
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>1. Information Collected During Registration</h2>
            <p>
              When registering for a RailEase account, we collect personal information necessary to identify you and fulfill railway reservations: your full legal name, preferred username, active email address, contact telephone number, date of birth, gender, and residential address.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>2. Passenger and Booking Information</h2>
            <p>
              When booking train tickets, you submit passenger names, age categories, berth preferences, and identity document types (such as Aadhaar, Voter Card, or Passport numbers). This data is strictly associated with your 10-digit PNR record.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>3. Account Authentication and Cryptographic Security</h2>
            <p>
              We treat user credentials with high security. Passwords are never stored in plaintext; they are hashed using salted <strong>bcrypt</strong> (cost factor 10) prior to database persistence. Authenticated sessions rely on secure, signed JSON Web Tokens (JWT) with 24-hour expiration periods.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>4. How Booking Information is Used</h2>
            <p>
              Your personal and passenger data is processed solely for:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li>Allocating coach berths and generating verifiable E-Tickets.</li>
              <li>Providing real-time PNR journey status and simulated live train tracking.</li>
              <li>Calculating accurate GST invoices and issuing dynamic tax receipts.</li>
              <li>Processing cancellation refunds to your integrated refund wallet.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>5. Database Storage and Retention</h2>
            <p>
              RailEase stores application data locally in structured SQLite relational databases (`railease.db`) protected by server-side query parameterization to prevent SQL injection vulnerabilities.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>6. Payment Simulation and Wallet Transaction Records</h2>
            <p>
              <strong>CVV and sensitive card data are never stored or transmitted to backend databases.</strong> In our mock payment simulation, only transaction identifiers, amounts, and last 4 card digits are preserved for invoice reconciliation. Wallet transactions (credits and debits) are logged with unique audit timestamps.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>7. Browser Local Storage and Cookies</h2>
            <p>
              We use browser <code>localStorage</code> solely to preserve your active session token (`railease_token`), user profile preview (`railease_user`), and language preferences (`railease_lang`). No invasive tracking cookies or third-party marketing beacons are installed.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>8. Data Sharing and Third-Party Services</h2>
            <p>
              RailEase does not sell, rent, monetize, or trade your personal information to third-party data brokers, marketers, or advertisers.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>9. Data Protection Measures</h2>
            <p>
              We enforce role-based access control (RBAC) ensuring that regular travelers cannot inspect other passengers' bookings, wallet balances, or private travel records. Administrative access requires elevated privileges verified on each API request.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>10. Account Deletion and Privacy Requests</h2>
            <p>
              Users may request account deactivation or data removal by contacting support. Once deactivated, access to active booking tools is blocked immediately.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>11. Data Retention for Completed and Cancelled Bookings</h2>
            <p>
              Completed and cancelled bookings are retained in an archived status to provide historical travel records and tax invoice retrieval.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>12. Contact Information and Policy Updates</h2>
            <p>
              For privacy inquiries, contact our Privacy Compliance Officer at <strong>privacy@railease.com</strong> or write to <strong>RailEase Central Headquarters, Anna Salai, Chennai, Tamil Nadu, India</strong>.
            </p>
          </section>

        </div>

      </div>

    </div>
  );
}
