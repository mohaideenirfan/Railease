import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Lock, Mail, Phone, Calendar, MapPin, Eye, EyeOff, RotateCw, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

export default function AuthPage({ setUser, toast }) {
  const { t } = useLanguage();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State: Login
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Form State: Register
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // CAPTCHA State (dynamic & server-validated)
  const [captchaChallenge, setCaptchaChallenge] = useState({ id: '', question: 'Loading security question...' });
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaLoading, setCaptchaLoading] = useState(false);

  // Inline Validation Error Messages
  const [fullNameError, setFullNameError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [dobError, setDobError] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const navigate = useNavigate();

  // Dynamic maximum permitted date of birth (Today minus 18 years)
  const today = new Date();
  const maxPermittedDob = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()).toISOString().split('T')[0];

  const fetchCaptcha = async () => {
    setCaptchaLoading(true);
    setCaptchaInput('');
    try {
      const res = await api.get('/auth/captcha');
      setCaptchaChallenge({ id: res.data.captcha_id, question: res.data.question });
      setCaptchaLoading(false);
    } catch (e) {
      setCaptchaLoading(false);
      setCaptchaChallenge({ id: '', question: 'What is 8 + 4 ?' });
    }
  };

  useEffect(() => {
    if (isRegister) {
      fetchCaptcha();
    }
  }, [isRegister]);

  // Client Validation Functions
  const validateFullName = (val) => {
    const trimmed = String(val || '').trim();
    if (!trimmed) {
      setFullNameError('Full Name is required.');
      return false;
    }
    if (trimmed.length < 2) {
      setFullNameError('Full Name must be at least 2 characters long.');
      return false;
    }
    const nameRegex = /^[A-Za-z\s'.-]+$/;
    if (!nameRegex.test(trimmed) || /\d/.test(trimmed) || /@|http|www|\.com/i.test(trimmed)) {
      setFullNameError('Full Name can only contain letters, spaces, hyphens, and apostrophes.');
      return false;
    }
    setFullNameError('');
    return true;
  };

  const validateUsername = (val) => {
    const trimmed = String(val || '').trim();
    if (!trimmed) {
      setUsernameError('Username is required.');
      return false;
    }
    const usernameRegex = /^[A-Za-z0-9]{3,20}$/;
    if (!usernameRegex.test(trimmed)) {
      setUsernameError('Username must contain only letters and numbers (3 to 20 characters).');
      return false;
    }
    setUsernameError('');
    return true;
  };

  const validateDob = (val) => {
    if (!val) {
      setDobError('Date of Birth is required.');
      return false;
    }
    const bDate = new Date(val);
    const now = new Date();
    if (isNaN(bDate.getTime()) || bDate > now) {
      setDobError('Please enter a valid date of birth.');
      return false;
    }
    let age = now.getFullYear() - bDate.getFullYear();
    const m = now.getMonth() - bDate.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < bDate.getDate())) {
      age--;
    }
    if (age < 18) {
      setDobError('You must be at least 18 years old to register.');
      return false;
    }
    setDobError('');
    return true;
  };

  const validateMobile = (val) => {
    const clean = String(val || '').replace(/\D/g, '');
    if (clean.length !== 10) {
      setMobileError('Enter a valid 10-digit Indian mobile number.');
      return false;
    }
    setMobileError('');
    return true;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { usernameOrEmail, password });
      localStorage.setItem('railease_token', res.data.token);
      localStorage.setItem('railease_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      setLoading(false);
      toast('Welcome back to RailEase!', 'success');
      navigate(res.data.user.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setLoading(false);
      const msg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Login failed';
      toast(msg, 'error');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    const isNameValid = validateFullName(fullName);
    const isUserValid = validateUsername(username);
    const isDobValid = validateDob(dob);
    const isMobileValid = validateMobile(mobile);

    if (registerPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    } else {
      setPasswordError('');
    }

    if (registerPassword !== confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      return;
    } else {
      setConfirmPasswordError('');
    }

    if (!isNameValid || !isUserValid || !isDobValid || !isMobileValid) {
      toast('Please correct the validation errors in the form.', 'error');
      return;
    }

    if (!captchaInput.trim()) {
      toast('Please answer the security CAPTCHA question.', 'error');
      return;
    }

    if (!termsAccepted) {
      toast('Please accept the Terms & Conditions and Privacy Policy to proceed.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/auth/register', {
        full_name: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        mobile: mobile.replace(/\D/g, ''),
        dob,
        gender,
        address,
        password: registerPassword,
        confirm_password: confirmPassword,
        terms_accepted: termsAccepted,
        captcha_id: captchaChallenge.id,
        captcha_answer: captchaInput.trim()
      });

      localStorage.setItem('railease_token', res.data.token);
      localStorage.setItem('railease_user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      setLoading(false);
      toast('Account created successfully!', 'success');
      navigate('/');
    } catch (err) {
      setLoading(false);
      const msg = err.response && err.response.data && err.response.data.error ? err.response.data.error : 'Registration failed.';
      toast(msg, 'error');
      // Automatically refresh CAPTCHA on error
      fetchCaptcha();
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', maxWidth: '580px' }}>
      
      <div className="glass-card" style={{ padding: '2.5rem', border: '1px solid var(--border-color, #343B46)' }}>
        
        {/* Toggle Switch */}
        <div style={{
          display: 'flex',
          background: 'var(--bg-secondary, #111318)',
          padding: '0.35rem',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '2rem',
          border: '1px solid var(--border-color, #343B46)'
        }}>
          <button
            type="button"
            onClick={() => setIsRegister(false)}
            style={{
              flex: 1,
              padding: '0.65rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: !isRegister ? 'var(--primary, #D5DAE2)' : 'transparent',
              color: !isRegister ? '#101318' : 'var(--text-muted, #929BA8)',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {t('auth_login', 'User Login')}
          </button>
          <button
            type="button"
            onClick={() => setIsRegister(true)}
            style={{
              flex: 1,
              padding: '0.65rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: isRegister ? 'var(--primary, #D5DAE2)' : 'transparent',
              color: isRegister ? '#101318' : 'var(--text-muted, #929BA8)',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            {t('auth_register', 'New Registration')}
          </button>
        </div>

        {!isRegister ? (
          /* LOGIN FORM (Forgot Password link removed, eye toggle added) */
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ fontSize: '1.6rem', textAlign: 'center', color: 'var(--text-main)' }}>
              {t('auth_welcome_back', 'Welcome Back')}
            </h2>

            <div className="form-group">
              <label className="form-label">Username or Email</label>
              <input
                type="text"
                className="form-input"
                placeholder="Enter username or email"
                value={usernameOrEmail}
                onChange={e => setUsernameOrEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Enter password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ paddingRight: '2.5rem' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted, #929BA8)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0
                  }}
                >
                  {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', fontSize: '0.85rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', color: 'var(--silver-primary)' }}>
                <input type="checkbox" defaultChecked style={{ accentColor: '#C7CDD6' }} /> {t('auth_remember_me', 'Remember Me')}
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ marginTop: '0.5rem' }}>
              {loading ? 'Authenticating...' : t('auth_login', 'Login to Account')}
            </button>
          </form>
        ) : (
          /* REGISTER FORM */
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.6rem', textAlign: 'center', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              {t('auth_create_account', 'Create RailEase Account')}
            </h2>

            {/* Full Name */}
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Rahul Sharma"
                value={fullName}
                onChange={e => {
                  setFullName(e.target.value);
                  if (fullNameError) validateFullName(e.target.value);
                }}
                onBlur={e => validateFullName(e.target.value)}
                style={{ borderColor: fullNameError ? 'var(--accent-rose, #EF4444)' : undefined }}
                required
              />
              {fullNameError && (
                <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <AlertCircle size={13} /> {fullNameError}
                </div>
              )}
            </div>

            {/* Username & Email */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Username *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="rahul123"
                  value={username}
                  onChange={e => {
                    const clean = e.target.value.replace(/[^A-Za-z0-9]/g, '');
                    setUsername(clean);
                    if (usernameError) validateUsername(clean);
                  }}
                  onBlur={e => validateUsername(e.target.value)}
                  style={{ borderColor: usernameError ? 'var(--accent-rose, #EF4444)' : undefined }}
                  required
                />
                {usernameError && (
                  <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertCircle size={13} /> {usernameError}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="user@domain.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Mobile (+91 separated) & DOB (18+ max limit) */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Mobile Number *</label>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span style={{
                    background: 'var(--bg-secondary, #111318)',
                    border: '1px solid var(--border-color, #343B46)',
                    padding: '0.75rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    color: 'var(--silver-bright, #E8ECF2)'
                  }}>
                    +91
                  </span>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="9876543210"
                    maxLength={10}
                    value={mobile}
                    onChange={e => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setMobile(digits);
                      if (mobileError) validateMobile(digits);
                    }}
                    onBlur={e => validateMobile(e.target.value)}
                    style={{ flex: 1, borderColor: mobileError ? 'var(--accent-rose, #EF4444)' : undefined }}
                    required
                  />
                </div>
                {mobileError && (
                  <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertCircle size={13} /> {mobileError}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Date of Birth (18+ only) *</label>
                <input
                  type="date"
                  max={maxPermittedDob}
                  className="form-input"
                  value={dob}
                  onChange={e => {
                    setDob(e.target.value);
                    validateDob(e.target.value);
                  }}
                  onBlur={e => validateDob(e.target.value)}
                  style={{ borderColor: dobError ? 'var(--accent-rose, #EF4444)' : undefined }}
                  required
                />
                {dobError && (
                  <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <AlertCircle size={13} /> {dobError}
                  </div>
                )}
              </div>
            </div>

            {/* Password & Confirm Password with Eye Toggles */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showRegisterPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="At least 6 chars"
                    value={registerPassword}
                    onChange={e => {
                      setRegisterPassword(e.target.value);
                      if (passwordError) setPasswordError('');
                    }}
                    style={{ paddingRight: '2.5rem', borderColor: passwordError ? 'var(--accent-rose, #EF4444)' : undefined }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                    aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted, #929BA8)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0
                    }}
                  >
                    {showRegisterPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordError && (
                  <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                    {passwordError}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={e => {
                      setConfirmPassword(e.target.value);
                      if (confirmPasswordError) setConfirmPasswordError('');
                    }}
                    style={{ paddingRight: '2.5rem', borderColor: confirmPasswordError ? 'var(--accent-rose, #EF4444)' : undefined }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted, #929BA8)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 0
                    }}
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {confirmPasswordError && (
                  <div style={{ color: 'var(--accent-rose, #EF4444)', fontSize: '0.78rem', marginTop: '0.2rem' }}>
                    {confirmPasswordError}
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Security CAPTCHA Challenge */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                <label className="form-label" style={{ fontWeight: '700', color: 'var(--silver-bright, #E8ECF2)' }}>
                  Security Verification: {captchaChallenge.question} *
                </label>
                <button
                  type="button"
                  onClick={fetchCaptcha}
                  disabled={captchaLoading}
                  aria-label="Generate new captcha"
                  title="Generate new arithmetic question"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--silver-primary, #C7CDD6)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.75rem',
                    padding: '0.2rem 0.4rem',
                    borderRadius: '4px'
                  }}
                >
                  <RotateCw size={13} className={captchaLoading ? 'spin' : ''} /> New Question
                </button>
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Enter numerical answer"
                value={captchaInput}
                onChange={e => setCaptchaInput(e.target.value.replace(/[^\d-]/g, ''))}
                required
              />
            </div>

            {/* Terms Checkbox with separate clickable links */}
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.65rem',
              fontSize: '0.85rem',
              padding: '0.5rem 0',
              marginTop: '0.25rem'
            }}>
              <input
                id="terms_checkbox"
                type="checkbox"
                checked={termsAccepted}
                onChange={e => setTermsAccepted(e.target.checked)}
                required
                style={{ marginTop: '3px', cursor: 'pointer', accentColor: '#C7CDD6', width: '16px', height: '16px' }}
              />
              <label htmlFor="terms_checkbox" style={{ cursor: 'pointer', color: 'var(--silver-primary, #C7CDD6)', lineHeight: '1.5' }}>
                I accept the{' '}
                <Link
                  to="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: 'var(--text-main)', textDecoration: 'underline', fontWeight: '700' }}
                >
                  Terms & Conditions
                </Link>
                {' '}and{' '}
                <Link
                  to="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: 'var(--text-main)', textDecoration: 'underline', fontWeight: '700' }}
                >
                  Privacy Policy
                </Link>.
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary btn-lg" style={{ marginTop: '0.5rem' }}>
              {loading ? 'Creating Account...' : t('auth_create_account', 'Create Account')}
            </button>
          </form>
        )}

      </div>

    </div>
  );
}
