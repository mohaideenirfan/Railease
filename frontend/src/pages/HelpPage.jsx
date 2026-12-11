import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Phone, Mail, MapPin, ChevronDown, MessageSquare, Send, CheckCircle2, ShieldCheck, Ticket, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import api from '../utils/api';

export default function HelpPage({ toast }) {
  const [openFaq, setOpenFaq] = useState(0);
  const [ticketCategory, setTicketCategory] = useState('Booking & Reservation');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketPnr, setTicketPnr] = useState('');
  const [ticketEmail, setTicketEmail] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const faqs = [
    {
      q: 'How many maximum passengers can I book in a single transaction?',
      a: 'RailEase strictly enforces a maximum limit of 4 passengers per booking transaction. Requests with 5 or more passengers are automatically blocked by the system to maintain fair allocation of railway berths.'
    },
    {
      q: 'How does Live Train Tracking work and how often does it update?',
      a: 'The Live Train Tracking system provides simulated high-fidelity train coordinates, running speed, delay metrics, and station progress. The live feed refreshes automatically every 60 seconds with an active countdown timer, and you can also click "Refresh Now" for an instantaneous update.'
    },
    {
      q: 'How does Ticket Cancellation and the Refund Wallet work?',
      a: 'When you cancel an eligible confirmed ticket, the system calculates the applicable deduction (₹120 per passenger) and immediately credits the net refund amount to your RailEase Refund Wallet. Your wallet balance never expires and can be used instantly to book future journeys.'
    },
    {
      q: 'What happens to my ticket once the journey finishes?',
      a: 'Once the train arrives at its final destination and the scheduled travel time elapses, the booking lifecycle automatically updates the PNR to "COMPLETED". Completed journeys are safely archived in your "Past Journeys" tab in My Tickets and remain accessible for tax invoices.'
    },
    {
      q: 'How is GST calculated on train tickets?',
      a: 'GST is computed dynamically on taxable rail fares (base fare + reservation charges + superfast surcharges + catering fees) according to current railway tax configurations (default 5.0% for AC travel classes). Detailed GST breakdowns appear on your booking confirmation and downloadable invoices.'
    },
    {
      q: 'What is Auto-Upgradation and is there any fee for it?',
      a: 'Auto-upgradation is a complimentary service. If you select "Consider for Auto-Upgradation" during booking, the railway reservation algorithm may upgrade your berth to a higher travel class (e.g., Sleeper to 3A, or 3A to 2A) without any additional charge if seats are vacant at chart preparation time.'
    }
  ];

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!ticketEmail || !ticketEmail.trim()) {
      if (toast) toast('Please enter your email address.', 'error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(ticketEmail.trim())) {
      if (toast) toast('Please enter a valid email address.', 'error');
      return;
    }
    if (!ticketMessage || !ticketMessage.trim()) {
      if (toast) toast('Please describe your query in the message details.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const res = await api.post('/support/enquiries', {
        email: ticketEmail.trim(),
        category: ticketCategory,
        subject: ticketSubject.trim() || `${ticketCategory} Enquiry`,
        pnr: ticketPnr.trim() || null,
        message: ticketMessage.trim()
      });

      setSubmitting(false);
      setSubmittedRef(res.data.reference_id);
      if (toast) toast(`Enquiry submitted successfully! Reference: ${res.data.reference_id}`, 'success');
      // Clear inputs
      setTicketSubject('');
      setTicketPnr('');
      setTicketMessage('');
    } catch (err) {
      setSubmitting(false);
      const msg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Failed to submit enquiry. Please try again.';
      if (toast) toast(msg, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '1000px' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div className="badge badge-silver" style={{ marginBottom: '0.75rem' }}>
          <HelpCircle size={14} /> 24/7 CUSTOMER ASSISTANCE
        </div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Help & Customer Support</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '650px', margin: '0 auto' }}>
          Have questions about your train booking, live tracking, cancellation, or refund wallet? We're here to assist you 24 hours a day, 7 days a week.
        </p>
      </div>

      {/* Support Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        
        <div className="glass-card" style={{ padding: '1.75rem', textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(199, 205, 214, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem auto'
          }}>
            <Phone size={24} color="#E8ECF2" />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Toll-Free Helpline</h3>
          <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#E8ECF2', margin: '0.5rem 0' }}>
            1800-111-RAIL
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Available 24/7 for urgent booking assistance, PNR queries, and live train updates.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '1.75rem', textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(199, 205, 214, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem auto'
          }}>
            <Mail size={24} color="#E8ECF2" />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Email Support</h3>
          <div style={{ fontSize: '1rem', fontWeight: '700', color: '#E8ECF2', margin: '0.5rem 0' }}>
            support@railease.com
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Send us your query with your 10-digit PNR for fast email support within 2 hours.
          </p>
        </div>

        {/* Headquarters Card - Chennai, Tamil Nadu, India */}
        <div className="glass-card" style={{ padding: '1.75rem', textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(199, 205, 214, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem auto'
          }}>
            <MapPin size={24} color="#E8ECF2" />
          </div>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Headquarters</h3>
          <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#E8ECF2', margin: '0.5rem 0' }}>
            Chennai, Tamil Nadu, India
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Southern Railway Passenger Operations Hub, Chennai, Tamil Nadu
          </p>
        </div>

      </div>

      {/* Policy & Slabs Quick Navigation Card */}
      <div style={{
        background: 'rgba(52, 211, 153, 0.08)',
        border: '1px solid rgba(52, 211, 153, 0.3)',
        borderRadius: '10px',
        padding: '1.25rem 1.5rem',
        marginBottom: '2.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FileText size={24} color="#34d399" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '1rem' }}>
              Looking for Ticket Cancellation & Refund Rules?
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              View official deduction slabs, time windows, Tatkal rules, and instant Refund Wallet terms.
            </div>
          </div>
        </div>

        <Link to="/refund-rules" className="btn btn-secondary btn-sm" style={{ borderColor: '#34d399', color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          View Refund Rules & Slabs <ArrowRight size={14} />
        </Link>
      </div>

      {/* Main Support Content: FAQ & Ticket Form */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        
        {/* FAQs Accordion */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem', color: 'var(--text-main)' }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="glass-card"
                  style={{
                    overflow: 'hidden',
                    borderColor: isOpen ? 'var(--silver-primary)' : 'var(--border-color)',
                    transition: 'border-color 0.2s ease'
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '1.1rem 1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      background: isOpen ? 'rgba(199, 205, 214, 0.06)' : 'transparent',
                      border: 'none',
                      color: 'var(--text-main)',
                      fontWeight: '700',
                      fontSize: '0.92rem',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      color="var(--silver-primary)"
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.2s ease',
                        flexShrink: 0
                      }}
                    />
                  </button>

                  {isOpen && (
                    <div style={{
                      padding: '1rem 1.25rem 1.25rem 1.25rem',
                      fontSize: '0.88rem',
                      lineHeight: '1.6',
                      color: 'var(--silver-primary)',
                      borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                    }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Ticket Box */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <MessageSquare size={20} color="var(--accent-cyan)" />
            <h2 style={{ fontSize: '1.35rem', color: 'var(--text-main)' }}>Submit an Enquiry</h2>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Need specific assistance with a reservation, refund, or station route? Send our support team a direct message.
          </p>

          {submittedRef ? (
            <div style={{
              padding: '2rem 1.25rem',
              textAlign: 'center',
              background: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: 'var(--radius-sm)'
            }}>
              <CheckCircle2 size={44} color="#22C55E" style={{ margin: '0 auto 0.75rem auto' }} />
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '0.35rem' }}>Enquiry Submitted!</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--silver-primary)', lineHeight: '1.5' }}>
                Your enquiry has been successfully logged into our database. Reference Ticket:
              </p>
              <div style={{
                display: 'inline-block',
                background: 'rgba(232, 236, 242, 0.15)',
                border: '1px solid var(--silver-primary)',
                color: 'var(--text-main)',
                fontWeight: '800',
                fontSize: '1.1rem',
                padding: '0.35rem 1rem',
                borderRadius: '6px',
                margin: '0.75rem 0'
              }}>
                {submittedRef}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Our support team will review your enquiry and respond to your email.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedRef(null)}
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '1rem' }}
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@domain.com"
                  value={ticketEmail}
                  onChange={e => setTicketEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Enquiry Category</label>
                <select
                  className="form-select"
                  value={ticketCategory}
                  onChange={e => setTicketCategory(e.target.value)}
                >
                  <option value="Booking & Reservation">Booking & Reservation</option>
                  <option value="Cancellation & Refund">Cancellation & Refund</option>
                  <option value="PNR Status Enquiry">PNR Status Enquiry</option>
                  <option value="Live Train Tracking">Live Train Tracking</option>
                  <option value="Refund Wallet">Refund Wallet</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Refund discrepancy"
                    value={ticketSubject}
                    onChange={e => setTicketSubject(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">PNR Number (Optional)</label>
                  <input
                    type="text"
                    maxLength={10}
                    className="form-input"
                    placeholder="10-digit PNR"
                    value={ticketPnr}
                    onChange={e => setTicketPnr(e.target.value.replace(/\D/g, ''))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Message Details *</label>
                <textarea
                  className="form-textarea"
                  rows="4"
                  placeholder="Describe your query or issue in detail..."
                  value={ticketMessage}
                  onChange={e => setTicketMessage(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ marginTop: '0.5rem' }}
              >
                <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Support Request'}
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
}
