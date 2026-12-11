import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Train, Ticket, Search, Wallet, MapPin, User, LogOut, Bell, Menu, X, ShieldAlert, HelpCircle, Sun, Moon } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import api from '../utils/api';

export default function Navbar({ user, setUser, toast }) {
  const { t } = useLanguage();
  const { theme, toggleTheme, isDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      api.get('/notifications')
        .then(res => setNotifications(res.data || []))
        .catch(() => setNotifications([]));
    } else {
      setNotifications([]);
    }
  }, [user]);

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('railease_token');
    localStorage.removeItem('railease_user');
    setUser(null);
    toast('Logged out successfully', 'info');
    navigate('/');
  };

  const navLinks = [
    { name: t('nav_home', 'Home'), path: '/', icon: Train },
    { name: t('nav_book', 'Book Ticket'), path: '/search', icon: Ticket },
    { name: t('nav_pnr', 'PNR Status'), path: '/pnr', icon: Search },
    { name: t('nav_my_tickets', 'My Tickets'), path: '/my-tickets', icon: Ticket, authRequired: true },
    { name: t('nav_wallet', 'Refund Wallet'), path: '/wallet', icon: Wallet, authRequired: true },
    { name: t('nav_track', 'Track Train'), path: '/track', icon: MapPin },
    { name: t('nav_help', 'Help & Support'), path: '/help', icon: HelpCircle }
  ];

  return (
    <nav style={{
      background: 'var(--bg-navbar, #151922)',
      borderBottom: '1px solid var(--border-color, #343B46)',
      position: 'sticky',
      top: 0,
      zIndex: 900,
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '75px' }}>
        
        {/* Brand Logo with Silver Luxury Finish */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #D5DAE2 50%, #8E98A5 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(199, 205, 214, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.6)'
          }}>
            <Train size={24} color="#101318" />
          </div>
          <div>
            <div style={{ fontSize: '1.4rem', fontWeight: '800', lineHeight: '1' }} className="gradient-text">
              RailEase
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--silver-muted, #929BA8)', fontWeight: '700', letterSpacing: '0.08em', marginTop: '2px' }}>
              SMART RAILWAY BOOKING
            </div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <div className="nav-links-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          {navLinks.map((link) => {
            if (link.authRequired && !user) return null;
            const Icon = link.icon;
            const isActive = location.pathname === link.path;

            return (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.85rem',
                  borderRadius: 'var(--radius-sm, 8px)',
                  fontSize: '0.88rem',
                  fontWeight: '600',
                  color: isActive
                    ? (isDark ? '#FFFFFF' : '#0F172A')
                    : (isDark ? 'var(--silver-primary, #C7CDD6)' : '#475569'),
                  background: isActive
                    ? (isDark ? 'rgba(199, 205, 214, 0.14)' : 'rgba(15, 23, 42, 0.08)')
                    : 'transparent',
                  border: isActive
                    ? (isDark ? '1px solid rgba(199, 205, 214, 0.3)' : '1px solid rgba(15, 23, 42, 0.15)')
                    : '1px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={15} color={isActive ? (isDark ? '#E8ECF2' : '#0F172A') : (isDark ? 'var(--silver-muted, #929BA8)' : '#64748B')} />
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Action Controls & User Auth & Language Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Theme Mode Toggle (White / Dark) */}
          <button
            type="button"
            onClick={toggleTheme}
            style={{
              background: 'var(--bg-card, rgba(255, 255, 255, 0.05))',
              border: '1px solid var(--border-color, #343B46)',
              borderRadius: '8px',
              width: '38px',
              height: '38px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: isDark ? '#FBBF24' : '#4F46E5',
              boxShadow: isDark ? '0 0 12px rgba(251, 191, 36, 0.15)' : '0 2px 8px rgba(0, 0, 0, 0.08)',
              transition: 'all 0.25s ease'
            }}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Multi-Language Selector Dropdown */}
          <LanguageSelector />

          {/* Notifications Bell */}
          {user && (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                style={{
                  background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
                  border: `1px solid ${isDark ? 'var(--border-color, #343B46)' : '#CBD5E1'}`,
                  borderRadius: '8px',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: isDark ? 'var(--silver-primary, #C7CDD6)' : '#334155',
                  position: 'relative'
                }}
                title="Notifications"
              >
                <Bell size={17} />
                {notifications.some(n => n.unread || !n.is_read) && (
                  <span style={{
                    position: 'absolute',
                    top: '6px',
                    right: '6px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#EF4444',
                    boxShadow: '0 0 6px #EF4444'
                  }} />
                )}
              </button>

              {/* Notifications Dropdown */}
              {notificationsOpen && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '46px',
                  width: '320px',
                  padding: '1rem',
                  zIndex: 1000,
                  background: isDark ? '#1B2029' : '#FFFFFF',
                  border: `1px solid ${isDark ? '#343B46' : '#CBD5E1'}`,
                  borderRadius: '10px',
                  boxShadow: isDark ? '0 12px 32px rgba(0, 0, 0, 0.8)' : '0 12px 32px rgba(15, 23, 42, 0.15)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: `1px solid ${isDark ? '#343B46' : '#E2E8F0'}` }}>
                    <div style={{ fontWeight: '700', fontSize: '0.9rem', color: isDark ? '#F8FAFC' : '#0F172A' }}>Notifications</div>
                    <span className="badge badge-silver" style={{ fontSize: '0.65rem' }}>{notifications.length} Alerts</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '280px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ textAlign: 'center', color: '#64748B', fontSize: '0.8rem', padding: '1rem 0' }}>
                        No new notifications
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} style={{
                          padding: '0.65rem',
                          borderRadius: '6px',
                          background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                          fontSize: '0.8rem',
                          border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.05)' : '#E2E8F0'}`
                        }}>
                          <div style={{ fontWeight: '700', color: isDark ? '#E8ECF2' : '#0F172A' }}>{n.title}</div>
                          <div style={{ color: isDark ? '#929BA8' : '#475569', fontSize: '0.75rem', marginTop: '2px' }}>{n.message}</div>
                          <div style={{ color: '#64748B', fontSize: '0.65rem', marginTop: '0.2rem' }}>
                            {n.created_at ? new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (n.time || 'Recent')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Profile / Admin / Login Button */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="btn btn-sm" style={{
                  background: isDark ? 'rgba(199, 205, 214, 0.15)' : '#0F172A',
                  color: '#FFFFFF',
                  border: isDark ? '1px solid #C7CDD6' : '1px solid #0F172A'
                }}>
                  <ShieldAlert size={14} /> Admin
                </Link>
              )}

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 0.75rem',
                background: isDark ? 'rgba(255,255,255,0.05)' : '#F1F5F9',
                borderRadius: '8px',
                border: `1px solid ${isDark ? 'var(--border-color, #343B46)' : '#CBD5E1'}`
              }}>
                <User size={15} color={isDark ? 'var(--silver-primary, #C7CDD6)' : '#334155'} />
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  {user.full_name ? user.full_name.split(' ')[0] : user.username}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-sm btn-secondary"
                style={{ padding: '0.45rem', borderRadius: '8px' }}
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              <User size={15} /> {t('nav_login', 'Login / Register')}
            </Link>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              display: 'none',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: '0.3rem'
            }}
            className="mobile-toggle"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          background: 'var(--bg-card, #151922)',
          borderTop: '1px solid var(--border-color, #343B46)',
          padding: '1rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem'
        }}>
          {navLinks.map((link) => {
            if (link.authRequired && !user) return null;
            const Icon = link.icon;
            const isActive = location.pathname === link.path;

            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: isActive
                    ? (isDark ? '#FFFFFF' : '#0F172A')
                    : (isDark ? '#C7CDD6' : '#475569'),
                  background: isActive
                    ? (isDark ? 'rgba(199, 205, 214, 0.12)' : 'rgba(15, 23, 42, 0.08)')
                    : 'transparent'
                }}
              >
                <Icon size={16} />
                {link.name}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              toggleTheme();
              setMobileMenuOpen(false);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              padding: '0.7rem',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: '600',
              background: 'transparent',
              border: '1px solid var(--border-color)',
              color: 'var(--text-main)',
              cursor: 'pointer',
              marginTop: '0.5rem'
            }}
          >
            {isDark ? <Sun size={16} color="#FBBF24" /> : <Moon size={16} color="#4F46E5" />}
            {isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          </button>
        </div>
      )}
    </nav>
  );
}
