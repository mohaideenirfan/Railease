import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock, UserCheck, AlertOctagon, KeyRound, Database } from 'lucide-react';

export default function SecurityPolicyPage() {
  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '880px' }}>
      
      {/* Back link */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--silver-primary, #C7CDD6)', fontSize: '0.9rem', fontWeight: '600' }}>
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>

      <div className="glass-card" style={{ padding: '2.5rem 3rem' }}>
        
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          <div className="badge badge-silver" style={{ marginBottom: '0.75rem' }}>
            <ShieldCheck size={14} /> SECURITY & DEFENSE ARCHITECTURE
          </div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Security & Anti-Fraud Policy</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Multi-layered defense, identity verification, and anti-fraud protocols protecting RailEase users and reservations.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '0.92rem', lineHeight: '1.7', color: 'var(--silver-primary)' }}>
          
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Lock size={20} color="var(--accent-cyan)" /> 1. Authentication & Cryptographic Hashing
            </h2>
            <p>
              User account passwords are treated with zero-knowledge protocols. Passwords are never stored in plain text and are salted and hashed utilizing modern <strong>bcrypt</strong> algorithm before entering database persistence. Authentication tokens are issued as cryptographically signed JSON Web Tokens (JWT) with strict time-to-live expiration rules and validated on every protected API call.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCheck size={20} color="#34d399" /> 2. Passenger Identity Verification & Proof Validation
            </h2>
            <p>
              To eliminate ghost passenger reservations and ticket touting, RailEase enforces strict format verification on passenger identification documents:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Aadhaar Card:</strong> Exactly 12 numeric digits with Luhn compliance checks.</li>
              <li><strong>PAN Card:</strong> 10-character alphanumeric pattern (5 letters, 4 numbers, 1 letter).</li>
              <li><strong>Passport:</strong> 1 letter followed by 7 digits in Indian passport format.</li>
              <li><strong>Voter ID (EPIC):</strong> 3 uppercase alphabetic series code followed by 7 digits.</li>
              <li><strong>Driving License:</strong> 12–16 alphanumeric characters initiating with a valid 2-letter Indian State/UT code.</li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>
              For passenger privacy, all ID proof numbers are masked in public enquiry views (e.g. <code>XXXXXXXX9012</code>).
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertOctagon size={20} color="#f59e0b" /> 3. Fair-Use Booking Quota & Bot Defense
            </h2>
            <p>
              To ensure equitable ticket distribution across travelers:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>4-Passenger Limit:</strong> A maximum limit of 4 passengers per booking is strictly enforced at both the client layer and backend API controllers.</li>
              <li><strong>Dynamic Arithmetic CAPTCHA:</strong> Registration and critical operations require solving server-generated mathematical challenges with single-use cryptographic tokens.</li>
              <li><strong>Rate Limiting:</strong> High-frequency automated scrapers and brute-force login attempts are automatically throttled.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={20} color="var(--accent-cyan)" /> 4. Transaction Atomicity & Inventory Integrity
            </h2>
            <p>
              Double bookings and seat over-allocation are prevented through atomic database operations:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li>Seat inventory is decremented atomically inside SQL transactions immediately upon booking validation.</li>
              <li>Unique 10-digit PNR numbers are generated with collision detection and database uniqueness constraints.</li>
              <li>Payment callbacks cannot execute duplicate confirmations or issue duplicate tickets.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <KeyRound size={20} color="#34d399" /> 5. Payment Isolation & Wallet Security
            </h2>
            <p>
              RailEase does not store sensitive cardholder details, debit/credit CVVs, or bank net banking credentials. The payment processing engine operates with sandboxed isolation. All wallet debits and refund credits maintain an immutable transaction audit log matching every user booking reference.
            </p>
          </section>

        </div>

      </div>

    </div>
  );
}
