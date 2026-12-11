import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, ShieldCheck, Percent, HelpCircle, CheckCircle2 } from 'lucide-react';

export default function GstCompliancePage() {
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
            <Percent size={14} /> TAXATION & COMPLIANCE
          </div>
          <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Goods & Services Tax (GST) Compliance</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Statutory tax framework for rail passenger transport services under Indian GST regulations.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '0.92rem', lineHeight: '1.7', color: 'var(--silver-primary)' }}>
          
          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={20} color="var(--accent-cyan)" /> 1. Regulatory Framework & Service Classification
            </h2>
            <p>
              Under the Indian Goods and Services Tax (GST) law, passenger transportation by railways is classified under Services Accounting Code (SAC) <strong>996411</strong> ("Local transport services of passengers") and <strong>9964</strong> ("Passenger transport services"). RailEase computes, displays, and records applicable taxes strictly in accordance with Ministry of Finance and Railway Board tax circulars.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>2. Class-Wise GST Tax Slabs</h2>
            <div style={{ overflowX: 'auto', marginTop: '0.75rem', marginBottom: '0.75rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem' }}>Travel Class</th>
                    <th style={{ padding: '0.75rem' }}>Class Codes</th>
                    <th style={{ padding: '0.75rem' }}>Applicable GST Rate</th>
                    <th style={{ padding: '0.75rem' }}>Tax Treatment</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>Air-Conditioned Classes</td>
                    <td style={{ padding: '0.75rem' }}>1A, 2A, 3A, 3E, CC, EC, EA</td>
                    <td style={{ padding: '0.75rem', color: 'var(--accent-cyan)', fontWeight: '700' }}>5.0%</td>
                    <td style={{ padding: '0.75rem' }}>CGST 2.5% + SGST 2.5% (or 5% IGST)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>Non-AC Sleeper</td>
                    <td style={{ padding: '0.75rem' }}>SL</td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '700' }}>0.0%</td>
                    <td style={{ padding: '0.75rem' }}>Exempted passenger service</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: '600' }}>Second Sitting / Unreserved</td>
                    <td style={{ padding: '0.75rem' }}>2S, GN</td>
                    <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: '700' }}>0.0%</td>
                    <td style={{ padding: '0.75rem' }}>Exempted passenger service</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Note: Fares for non-air-conditioned rail classes are fully exempt from GST as per GST Council notifications.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>3. Dynamic Itemized Tax Computation</h2>
            <p>
              On RailEase, every booking calculation is executed on the server to prevent client-side tampering. The 5% GST is computed over the taxable total comprising:
            </p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Base Travel Fare:</strong> Distance-based standard passenger tariff.</li>
              <li><strong>Reservation Fee:</strong> Statutory reservation charges per berth.</li>
              <li><strong>Superfast Surcharge:</strong> Applied to designated Superfast and Express trains.</li>
              <li><strong>Catering Charges:</strong> Optional or mandatory meal charges where configured.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>4. Invoicing & Tax Breakdown Transparency</h2>
            <p>
              Each confirmed booking issues a digital tax breakdown containing the PNR, passenger manifest, gross fare, itemized GST amount, and net payable. In case of ticket cancellation, refund computations reverse applicable tax proportions after adjusting standard cancellation processing fees.
            </p>
          </section>

          <section>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>5. Administrative Configurability</h2>
            <p>
              In compliance with fiscal policy revisions, system administrators can calibrate the system GST percentage via the authenticated Admin Dashboard, ensuring zero downtime when tax circulars are updated.
            </p>
          </section>

        </div>

      </div>

    </div>
  );
}
