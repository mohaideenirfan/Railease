import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRightLeft, Calendar, ShieldCheck, Zap, Award, Train, MapPin, Clock, ChevronDown } from 'lucide-react';
import api from '../utils/api';
import StationAutocomplete from '../components/StationAutocomplete';
import DatePicker from '../components/DatePicker';
import TrainAnimationBackground from '../components/TrainAnimationBackground';
import { useLanguage } from '../context/LanguageContext';
import { validateDateRange } from '../utils/dateUtils';

export default function HomePage({ toast }) {
  const { t } = useLanguage();
  const [stations, setStations] = useState([]);
  const [fromStation, setFromStation] = useState('MAS'); // Default to Chennai Central
  const [toStation, setToStation] = useState('CBE');   // Default to Coimbatore
  const [journeyDate, setJourneyDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [travelClass, setTravelClass] = useState('3A');
  const [quota, setQuota] = useState('General');
  const [openFaq, setOpenFaq] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    api.get('/stations')
      .then(res => setStations(res.data))
      .catch(() => {});
  }, []);

  const handleSwap = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!fromStation || !toStation) {
      toast('Please select both Source and Destination stations', 'error');
      return;
    }
    if (fromStation.toUpperCase() === toStation.toUpperCase()) {
      toast('Source and Destination stations cannot be the same', 'error');
      return;
    }
    const dateCheck = validateDateRange(journeyDate);
    if (!dateCheck.valid) {
      toast(dateCheck.error, 'error');
      return;
    }
    navigate(`/search?from=${fromStation}&to=${toStation}&date=${journeyDate}&class=${travelClass}&quota=${quota}`);
  };

  const popularRoutes = [
    { from: 'Chennai (MAS)', to: 'Coimbatore (CBE)', fromCode: 'MAS', toCode: 'CBE', train: 'Vande Bharat Express', time: '5h 50m', price: '₹1,365' },
    { from: 'Chennai (MS)', to: 'Puducherry (PDY)', fromCode: 'MS', toCode: 'PDY', train: 'Chennai - Puducherry Express', time: '4h 05m', price: '₹175' },
    { from: 'Puducherry (PDY)', to: 'Bengaluru (SBC)', fromCode: 'PDY', toCode: 'SBC', train: 'Puducherry - KSR Bengaluru Express', time: '8h 45m', price: '₹310' },
    { from: 'Chennai (MS)', to: 'Madurai (MDU)', fromCode: 'MS', toCode: 'MDU', train: 'Pandian Superfast Express', time: '7h 55m', price: '₹980' },
    { from: 'Coimbatore (CBE)', to: 'Ernakulam (ERS)', fromCode: 'CBE', toCode: 'ERS', train: 'Ernad Superfast Express', time: '4h 00m', price: '₹650' },
    { from: 'Kasaragod (KGQ)', to: 'Thiruvananthapuram (TVC)', fromCode: 'KGQ', toCode: 'TVC', train: 'Kerala Vande Bharat', time: '8h 05m', price: '₹1,520' }
  ];

  const faqs = [
    { q: 'How many maximum passengers can I book in a single transaction?', a: 'You can book a maximum of 4 passengers per booking transaction on RailEase. Attempting to add a 5th passenger will be prevented by the system to maintain fair ticket allocation.' },
    { q: 'What is Auto-Upgradation and how does it work?', a: 'If you check "Consider for Auto-Upgradation", your ticket may be upgraded to a higher class (e.g. 3A to 2A) for free if vacant berths are available at chart preparation.' },
    { q: 'How does the Refund Wallet balance work?', a: 'When you cancel an eligible ticket, refund funds are instantly credited to your RailEase Refund Wallet. You can use this balance immediately for future ticket bookings.' },
    { q: 'How is GST calculated on train tickets?', a: 'GST is calculated dynamically on taxable fare components according to configured railway tax categories (5.0% for AC classes). Itemized invoices are downloadable after payment.' }
  ];

  return (
    <div>
      {/* Hero Section with Cinematic Train Background Animation */}
      <section style={{
        position: 'relative',
        padding: '5.5rem 0 6.5rem 0',
        overflow: 'visible',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-primary, #090B10)'
      }}>
        
        {/* Animated Realistic Moving Passenger Train Background */}
        <TrainAnimationBackground />

        <div className="container" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          
          {/* Badge: THE NEXT STANDARD IN RAIL TRAVEL */}
          <div className="badge badge-silver" style={{ marginBottom: '1.5rem', padding: '0.45rem 1.1rem', letterSpacing: '0.12em' }}>
            <Zap size={14} /> {t('hero_badge', 'THE NEXT STANDARD IN RAIL TRAVEL')}
          </div>

          {/* Main Heading: Your Journey. Elevated. */}
          <h1 style={{
            fontSize: 'clamp(2.8rem, 6vw, 4.4rem)',
            marginBottom: '1.25rem',
            lineHeight: '1.1',
            letterSpacing: '-0.03em',
            color: 'var(--text-main)'
          }}>
            {t('hero_title_1', 'Your Journey.')} <span className="hero-gradient-text">{t('hero_title_2', 'Elevated.')}</span>
          </h1>

          {/* Subtitle */}
          <p style={{
            fontSize: '1.15rem',
            color: 'var(--text-muted)',
            maxWidth: '720px',
            margin: '0 auto 3rem auto',
            lineHeight: '1.7',
            fontWeight: '500'
          }}>
            {t('hero_subtitle', 'Experience smarter railway booking with seamless reservations, instant PNR access, live journey tracking, and effortless ticket management.')}
          </p>

          {/* Premium Glass-Style Train Search Card */}
          <div
            className="glass-card"
            style={{
              padding: '2.25rem',
              maxWidth: '1060px',
              margin: '0 auto',
              textAlign: 'left',
              background: 'var(--bg-card)',
              backdropFilter: 'blur(20px)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-md)',
              position: 'relative',
              zIndex: 50,
              overflow: 'visible'
            }}
          >
            <form onSubmit={handleSearch} style={{ position: 'relative', zIndex: 60, overflow: 'visible' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(220px, 1.2fr) 48px minmax(220px, 1.2fr) minmax(140px, 0.9fr) minmax(130px, 0.8fr) minmax(120px, 0.8fr)',
                gap: '1rem',
                alignItems: 'end',
                overflow: 'visible'
              }}>
                
                {/* Searchable Autocomplete Source Station */}
                <StationAutocomplete
                  label={t('from_station_label', 'From Station')}
                  value={fromStation}
                  onChange={setFromStation}
                  stations={stations}
                  disabledStationCode={toStation}
                  placeholder="e.g. Chennai (MAS)"
                  required
                />

                {/* Animated Swap Station Button */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4px' }}>
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="btn btn-secondary"
                    style={{
                      borderRadius: '50%',
                      width: '44px',
                      height: '44px',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderColor: 'var(--border-color)',
                      transition: 'transform 0.3s ease, border-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'rotate(180deg)';
                      e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'rotate(0deg)';
                      e.currentTarget.style.borderColor = 'var(--border-color)';
                    }}
                    title={t('swap_stations', 'Swap Stations')}
                  >
                    <ArrowRightLeft size={16} color="var(--accent-cyan)" />
                  </button>
                </div>

                {/* Searchable Autocomplete Destination Station */}
                <StationAutocomplete
                  label={t('to_station_label', 'To Station')}
                  value={toStation}
                  onChange={setToStation}
                  stations={stations}
                  disabledStationCode={fromStation}
                  placeholder="e.g. Coimbatore (CBE)"
                  required
                />

                {/* Journey Date with 12-Month Advance Booking Restriction */}
                <DatePicker
                  label={t('journey_date_label', 'Journey Date')}
                  value={journeyDate}
                  onChange={setJourneyDate}
                  required
                />

                {/* Class */}
                <div className="form-group">
                  <label className="form-label">{t('class_label', 'Class')}</label>
                  <select className="form-select" value={travelClass} onChange={e => setTravelClass(e.target.value)}>
                    <option value="1A">1A – First AC</option>
                    <option value="2A">2A – AC 2 Tier</option>
                    <option value="3A">3A – AC 3 Tier</option>
                    <option value="3E">3E – AC Economy</option>
                    <option value="SL">SL – Sleeper</option>
                    <option value="CC">CC – Chair Car</option>
                    <option value="EC">EC – Executive CC</option>
                    <option value="2S">2S – Second Sitting</option>
                  </select>
                </div>

                {/* Quota */}
                <div className="form-group">
                  <label className="form-label">{t('quota_label', 'Quota')}</label>
                  <select className="form-select" value={quota} onChange={e => setQuota(e.target.value)}>
                    <option value="General">General</option>
                    <option value="Ladies">Ladies</option>
                    <option value="Senior Citizen">Senior Citizen</option>
                    <option value="Tatkal">Tatkal</option>
                    <option value="Premium Tatkal">Premium Tatkal</option>
                  </select>
                </div>

              </div>

              {/* Submit CTA with Silver Gradient */}
              <div style={{ marginTop: '1.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{
                    minWidth: '260px',
                    boxShadow: '0 4px 20px rgba(232, 236, 242, 0.2)'
                  }}
                >
                  <Search size={18} /> {t('search_trains_btn', 'Search Trains')}
                </button>
              </div>
            </form>
          </div>

        </div>
      </section>

      {/* Popular Railway Corridors (with South Indian & North Indian Highlights) */}
      <section style={{ padding: '5rem 0', background: 'var(--bg-primary)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.1rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Popular Railway Corridors
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Explore India's most booked train corridors across South and North India with fast, reliable services.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {popularRoutes.map((r, i) => (
              <div
                key={i}
                className="corridor-card"
                style={{ padding: '1.75rem' }}
                onClick={() => navigate(`/search?from=${r.fromCode}&to=${r.toCode}&date=${journeyDate}&class=${travelClass}&quota=${quota}`)}
                title={`Search trains for ${r.from} to ${r.to}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="train-badge">{r.train}</span>
                  <span className="corridor-price">{r.price}</span>
                </div>
                <h3 className="route-name" style={{ fontSize: '1.25rem', marginBottom: '0.6rem', fontWeight: '700' }}>
                  {r.from} → {r.to}
                </h3>
                <div className="duration" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem' }}>
                  <Clock size={16} /> Duration: {r.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights with Metallic Accents */}
      <section style={{ padding: '5rem 0', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.1rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Why Choose RailEase?
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Built with precision engineering, cinematic aesthetics, and real-time responsiveness.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            
            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Zap size={24} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Strict 4-Passenger Cap</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Prevents quota monopolization with an enforced maximum of 4 passengers per booking transaction, backed by server-side verification.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <MapPin size={24} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Live Train Map Tracking</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Simulated real-time GPS coordinates, running speed, station timeline, and automatic 60-second refreshes with live countdown.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Award size={24} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Automated Refund Wallet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Cancel tickets with transparent fee deductions and receive instantaneous refund credits into your wallet for future reservations.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section style={{ padding: '5rem 0', background: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.1rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>Frequently Asked Questions</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>Quick answers to common questions about booking and policies.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {faqs.map((f, idx) => (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '1.25rem 1.5rem',
                  cursor: 'pointer',
                  borderColor: openFaq === idx ? 'var(--accent-cyan)' : 'var(--border-color)'
                }}
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '700', color: 'var(--text-main)' }}>
                  <span>{f.q}</span>
                  <ChevronDown
                    size={18}
                    color="var(--accent-cyan)"
                    style={{
                      transform: openFaq === idx ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </div>
                {openFaq === idx && (
                  <p style={{ marginTop: '0.75rem', color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: '1.6' }}>
                    {f.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
