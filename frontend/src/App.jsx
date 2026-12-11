import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

// Pages
import HomePage from './pages/HomePage';
import SearchResultsPage from './pages/SearchResultsPage';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import ConfirmationPage from './pages/ConfirmationPage';
import MyTicketsPage from './pages/MyTicketsPage';
import PNRStatusPage from './pages/PNRStatusPage';
import LiveTrackingPage from './pages/LiveTrackingPage';
import RefundWalletPage from './pages/RefundWalletPage';
import AuthPage from './pages/AuthPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import HelpPage from './pages/HelpPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import GstCompliancePage from './pages/GstCompliancePage';
import SecurityPolicyPage from './pages/SecurityPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('railease_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <div className="app-container">
          
          {/* Navigation Header */}
          <Navbar user={user} setUser={setUser} toast={addToast} />

          {/* Dynamic Route Content */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HomePage toast={addToast} />} />
              <Route path="/search" element={<SearchResultsPage toast={addToast} />} />
              <Route path="/booking" element={<BookingPage user={user} toast={addToast} />} />
              <Route path="/payment" element={<PaymentPage toast={addToast} />} />
              <Route path="/confirmation" element={<ConfirmationPage toast={addToast} />} />
              <Route path="/my-tickets" element={user ? <MyTicketsPage toast={addToast} /> : <Navigate to="/auth" />} />
              <Route path="/pnr" element={<PNRStatusPage toast={addToast} />} />
              <Route path="/track" element={<LiveTrackingPage toast={addToast} />} />
              <Route path="/wallet" element={user ? <RefundWalletPage toast={addToast} /> : <Navigate to="/auth" />} />
              <Route path="/help" element={<HelpPage toast={addToast} />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/gst-compliance" element={<GstCompliancePage />} />
              <Route path="/security-policy" element={<SecurityPolicyPage />} />
              <Route path="/refund-rules" element={<RefundPolicyPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/cancellation-rules" element={<RefundPolicyPage />} />
              <Route path="/auth" element={<AuthPage setUser={setUser} toast={addToast} />} />
              <Route path="/admin" element={user && user.role === 'ADMIN' ? <AdminDashboardPage user={user} toast={addToast} /> : <Navigate to="/auth" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>

          {/* Global Footer */}
          <Footer />

          {/* Toast Container */}
          <div className="toast-container">
            {toasts.map(t => (
              <div key={t.id} className="toast">
                <div>{t.message}</div>
              </div>
            ))}
          </div>

        </div>
      </Router>
    </LanguageProvider>
  </ThemeProvider>
);
}
