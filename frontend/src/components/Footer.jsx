import React from 'react';
import { Link } from 'react-router-dom';
import { Train, ShieldCheck, Mail, Phone, MapPin, Heart } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function Footer() {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const linkColor = isDark ? '#C7CDD6' : '#334155';
  const linkHoverColor = isDark ? '#FFFFFF' : '#0F172A';

  return (
    <footer style={{
      background: 'var(--bg-secondary, #111318)',
      borderTop: '1px solid var(--border-color, #343B46)',
      padding: '4rem 0 2rem 0',
      marginTop: 'auto',
      fontSize: '0.9rem',
      color: 'var(--text-muted)'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '2.5rem',
          marginBottom: '3rem'
        }}>
          
          {/* Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                background: isDark
                  ? 'linear-gradient(135deg, #FFFFFF 0%, #D5DAE2 50%, #8E98A5 100%)'
                  : 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 10px rgba(0, 0, 0, 0.15)'
              }}>
                <Train size={20} color={isDark ? '#101318' : '#FFFFFF'} />
              </div>
              <span className="gradient-text" style={{ fontSize: '1.3rem', fontWeight: '800' }}>RailEase</span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              {t('footer_desc', 'RailEase is an advanced next-generation smart railway booking platform designed for seamless booking, simulated live train tracking, and automated refund processing.')}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-cyan)', fontSize: '0.8rem', fontWeight: '700' }}>
              <ShieldCheck size={16} /> Verified Railway Reservation Platform
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1rem', fontWeight: '700' }}>
              {t('footer_quick_links', 'Quick Links')}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><Link to="/search" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_book', 'Book Train Ticket')}</Link></li>
              <li><Link to="/pnr" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_pnr', 'PNR Enquiry Status')}</Link></li>
              <li><Link to="/track" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_track', 'Live Train Location')}</Link></li>
              <li><Link to="/my-tickets" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_my_tickets', 'My Bookings')}</Link></li>
              <li><Link to="/wallet" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_wallet', 'Refund Wallet')}</Link></li>
              <li><Link to="/admin" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_admin', 'Admin Portal')}</Link></li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div>
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1rem', fontWeight: '700' }}>
              {t('footer_legal', 'Legal & Policies')}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><Link to="/privacy" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_privacy', 'Privacy Policy')}</Link></li>
              <li><Link to="/terms" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>{t('nav_terms', 'Terms & Conditions')}</Link></li>
              <li><Link to="/refund-rules" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>Refund & Cancellation Rules</Link></li>
              <li><Link to="/gst-compliance" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>GST Tax Compliance</Link></li>
              <li><Link to="/security-policy" style={{ color: linkColor, fontWeight: '500', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = linkHoverColor} onMouseLeave={e => e.target.style.color = linkColor}>Security & Anti-Fraud</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 style={{ color: 'var(--text-main)', marginBottom: '1rem', fontSize: '1rem', fontWeight: '700' }}>
              {t('footer_support', 'Customer Support')}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Phone size={16} color="var(--accent-cyan)" />
                <Link to="/help" style={{ color: 'var(--text-main)', fontWeight: '700' }}>1800-111-RAIL (24/7 Helpline)</Link>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Mail size={16} color="var(--accent-cyan)" />
                <a href="mailto:support@railease.com" style={{ color: 'var(--text-main)', fontWeight: '600' }}>support@railease.com</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <MapPin size={16} color="var(--accent-cyan)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'var(--text-muted)' }}>RailEase Central Headquarters, Anna Salai, Chennai, Tamil Nadu, India</span>
              </div>
              <div style={{ marginTop: '0.5rem' }}>
                <Link to="/help" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                  Visit Support Center
                </Link>
              </div>
            </div>
          </div>

        </div>

        <div style={{
          borderTop: '1px solid var(--border-color, #343B46)',
          paddingTop: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: 'var(--text-muted)'
        }}>
          <div>© 2026 RailEase Technologies Ltd. All rights reserved. Original Railway Brand.</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            Built with <Heart size={14} color="#EF4444" fill="#EF4444" /> for Modern Railway Travelers.
          </div>
        </div>

      </div>
    </footer>
  );
}
