import React, { useState, useEffect } from 'react';
import { Wallet, ArrowDownLeft, ArrowUpRight, Clock, ShieldCheck, Ticket } from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';

export default function RefundWalletPage({ toast }) {
  const { isDark } = useTheme();
  const [wallet, setWallet] = useState({ balance: 0, transactions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/wallet')
      .then(res => {
        setWallet(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        toast('Failed to load wallet details', 'error');
      });
  }, []);

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem', maxWidth: '900px' }}>
      
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>Refund Wallet</h1>
        <p style={{ color: 'var(--text-muted)' }}>Use your instant refund credits for future ticket bookings with zero payment gateway fees.</p>
      </div>

      {/* Balance Card */}
      <div style={{
        padding: '2rem',
        marginBottom: '2.5rem',
        background: isDark
          ? 'linear-gradient(135deg, #151B26 0%, #0F172A 100%)'
          : '#FFFFFF',
        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
        borderLeft: `5px solid ${isDark ? '#10B981' : '#059669'}`,
        borderRadius: '12px',
        boxShadow: isDark ? '0 8px 24px rgba(0, 0, 0, 0.4)' : '0 4px 20px rgba(15, 23, 42, 0.06)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div>
          <div style={{
            fontSize: '0.82rem',
            color: isDark ? '#94A3B8' : '#475569',
            fontWeight: '700',
            letterSpacing: '0.05em'
          }}>
            AVAILABLE REFUND WALLET BALANCE
          </div>
          <div style={{
            fontSize: '2.6rem',
            fontWeight: '900',
            color: isDark ? '#34D399' : '#059669',
            margin: '0.2rem 0'
          }}>
            ₹{wallet.balance}
          </div>
          <div style={{ fontSize: '0.85rem', color: isDark ? '#64748B' : '#64748B', fontWeight: '500' }}>
            Ready to use automatically on checkout
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{
            background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
            padding: '0.85rem 1.4rem',
            borderRadius: '8px',
            border: `1px solid ${isDark ? '#334155' : '#CBD5E1'}`
          }}>
            <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: '700', letterSpacing: '0.05em' }}>
              PENDING REFUNDS
            </div>
            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: isDark ? '#F8FAFC' : '#0F172A', marginTop: '2px' }}>
              ₹0.00
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="glass-card" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', color: 'var(--text-main)' }}>
          Wallet Transaction History
        </h3>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading history...</div>
        ) : wallet.transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            No wallet transactions recorded yet.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{
                background: isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9',
                textAlign: 'left',
                borderBottom: `1px solid ${isDark ? 'var(--border-color)' : '#CBD5E1'}`
              }}>
                <th style={{ padding: '0.75rem', color: isDark ? '#E8ECF2' : '#0F172A' }}>Date</th>
                <th style={{ padding: '0.75rem', color: isDark ? '#E8ECF2' : '#0F172A' }}>Description / PNR</th>
                <th style={{ padding: '0.75rem', color: isDark ? '#E8ECF2' : '#0F172A' }}>Type</th>
                <th style={{ padding: '0.75rem', textAlign: 'right', color: isDark ? '#E8ECF2' : '#0F172A' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {wallet.transactions.map((t, idx) => (
                <tr key={idx} style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9'}` }}>
                  <td style={{ padding: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                    {new Date(t.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem', fontWeight: '600', color: isDark ? '#F8FAFC' : '#0F172A' }}>
                    {t.description}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span className={t.type === 'CREDIT' ? 'badge badge-success' : 'badge badge-danger'}>
                      {t.type === 'CREDIT' ? <ArrowDownLeft size={12} inline /> : <ArrowUpRight size={12} inline />} {t.type}
                    </span>
                  </td>
                  <td style={{
                    padding: '0.75rem',
                    textAlign: 'right',
                    fontWeight: '800',
                    color: t.type === 'CREDIT' ? (isDark ? '#34d399' : '#059669') : '#f43f5e'
                  }}>
                    {t.type === 'CREDIT' ? '+' : '-'}₹{t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
