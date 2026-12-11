const { get, run } = require('../db/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { JWT_SECRET } = require('../middleware/authMiddleware');

/**
 * Generate a new server-verifiable arithmetic CAPTCHA challenge
 */
const generateCaptcha = async (req, res) => {
  try {
    const ops = ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b, answer, question;

    if (op === '+') {
      a = Math.floor(Math.random() * 12) + 3; // 3 to 14
      b = Math.floor(Math.random() * 12) + 2; // 2 to 13
      answer = a + b;
      question = `What is ${a} + ${b} ?`;
    } else if (op === '-') {
      a = Math.floor(Math.random() * 12) + 10; // 10 to 21
      b = Math.floor(Math.random() * 8) + 1;  // 1 to 8
      answer = a - b;
      question = `What is ${a} - ${b} ?`;
    } else {
      a = Math.floor(Math.random() * 7) + 2; // 2 to 8
      b = Math.floor(Math.random() * 7) + 2; // 2 to 8
      answer = a * b;
      question = `What is ${a} × ${b} ?`;
    }

    const token = crypto.randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 minutes

    await run(`
      INSERT INTO captcha_challenges (token, question, answer, expires_at, used)
      VALUES (?, ?, ?, ?, 0)
    `, [token, question, answer, expiresAt]);

    return res.json({
      captcha_id: token,
      question
    });
  } catch (err) {
    console.error('Error generating CAPTCHA:', err);
    return res.status(500).json({ error: 'Failed to generate CAPTCHA challenge.' });
  }
};

const registerUser = async (req, res) => {
  try {
    let { full_name, username, email, mobile, dob, gender, address, password, confirm_password, terms_accepted, captcha_id, captcha_answer } = req.body;

    // 1. Full Name Validation
    if (!full_name || typeof full_name !== 'string') {
      return res.status(400).json({ error: 'Full Name is required.' });
    }
    full_name = full_name.trim();
    if (full_name.length < 2) {
      return res.status(400).json({ error: 'Full Name must be at least 2 characters long.' });
    }
    // Reject numbers, emails, URLs, and arbitrary special chars
    const nameRegex = /^[A-Za-z\s'.-]+$/;
    if (!nameRegex.test(full_name) || /\d/.test(full_name) || /@|http|www|\.com/i.test(full_name)) {
      return res.status(400).json({ error: 'Full Name can only contain letters, spaces, hyphens, and apostrophes.' });
    }

    // 2. Username Validation (letters and numbers only, 3 to 20 chars)
    if (!username || typeof username !== 'string') {
      return res.status(400).json({ error: 'Username is required.' });
    }
    username = username.trim();
    const usernameRegex = /^[A-Za-z0-9]{3,20}$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).json({ error: 'Username must contain only letters and numbers (3 to 20 characters).' });
    }

    // Check username uniqueness
    const existingUsername = await get(`SELECT id FROM users WHERE username = ?`, [username]);
    if (existingUsername) {
      return res.status(400).json({ error: 'Username is already taken. Please choose another.' });
    }

    // 3. Email Validation
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email address is required.' });
    }
    email = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const existingEmail = await get(`SELECT id FROM users WHERE email = ?`, [email]);
    if (existingEmail) {
      return res.status(400).json({ error: 'Email address is already registered.' });
    }

    // 4. Mobile Number Validation (Indian 10-digit)
    if (!mobile) {
      return res.status(400).json({ error: 'Mobile number is required.' });
    }
    const cleanMobile = String(mobile).replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number.' });
    }

    const existingMobile = await get(`SELECT id FROM users WHERE mobile = ? OR mobile = ?`, [cleanMobile, `+91${cleanMobile}`]);
    if (existingMobile) {
      return res.status(400).json({ error: 'Mobile number is already registered.' });
    }

    // 5. Date of Birth Validation (Minimum age of 18)
    if (!dob) {
      return res.status(400).json({ error: 'Date of Birth is required.' });
    }
    const birthDate = new Date(dob);
    const today = new Date();
    if (isNaN(birthDate.getTime()) || birthDate > today) {
      return res.status(400).json({ error: 'Please enter a valid date of birth.' });
    }
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 18) {
      return res.status(400).json({ error: 'You must be at least 18 years old to register.' });
    }

    // 6. Password and Confirm Password Validation
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (password !== confirm_password) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // 7. CAPTCHA Validation
    if (!captcha_id || captcha_answer === undefined || captcha_answer === null || String(captcha_answer).trim() === '') {
      return res.status(400).json({ error: 'Please solve the security CAPTCHA question.' });
    }

    const challenge = await get(`
      SELECT * FROM captcha_challenges 
      WHERE token = ? AND used = 0 AND datetime(expires_at) > datetime('now')
    `, [captcha_id]);

    if (!challenge) {
      return res.status(400).json({ error: 'CAPTCHA challenge has expired or is invalid. Please solve the new question.' });
    }

    // Mark as used immediately to prevent replay
    await run(`UPDATE captcha_challenges SET used = 1 WHERE id = ?`, [challenge.id]);

    if (parseInt(captcha_answer, 10) !== parseInt(challenge.answer, 10)) {
      return res.status(400).json({ error: 'Incorrect CAPTCHA answer. Please try again with the new question.' });
    }

    // 8. Terms Acceptance
    if (!terms_accepted) {
      return res.status(400).json({ error: 'You must accept the Terms and Conditions to create an account.' });
    }

    // Hash password securely
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await run(`
      INSERT INTO users (full_name, username, email, mobile, dob, gender, address, password_hash, role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'USER')
    `, [full_name, username, email, cleanMobile, dob, gender || '', address || '', passwordHash]);

    // Create wallet for user
    await run(`INSERT OR IGNORE INTO wallet (user_id, balance) VALUES (?, 0.0)`, [result.id]);

    const token = jwt.sign(
      { id: result.id, username, email, full_name, role: 'USER' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: { id: result.id, full_name, username, email, mobile: cleanMobile, role: 'USER' }
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

const loginUser = async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Please provide both username/email and password.' });
    }

    const user = await get(`SELECT * FROM users WHERE username = ? OR email = ?`, [usernameOrEmail, usernameOrEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. User not found.' });
    }

    if (user.status === 'INACTIVE') {
      return res.status(403).json({ error: 'Your account is deactivated. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials. Incorrect password.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, full_name: user.full_name, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

const adminLogin = async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Admin username/email and password required.' });
    }

    const user = await get(`SELECT * FROM users WHERE (username = ? OR email = ?) AND role = 'ADMIN'`, [usernameOrEmail, usernameOrEmail]);
    if (!user) {
      return res.status(401).json({ error: 'Admin credentials not found or unauthorized.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email, full_name: user.full_name, role: 'ADMIN' },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      message: 'Admin authentication successful!',
      token,
      user: { id: user.id, full_name: user.full_name, username: user.username, email: user.email, role: 'ADMIN' }
    });
  } catch (err) {
    console.error('Admin login error:', err);
    return res.status(500).json({ error: 'Admin authentication error.' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await get(`SELECT id, full_name, username, email, mobile, dob, gender, address, role, created_at FROM users WHERE id = ?`, [req.user.id]);
    if (!user) return res.status(404).json({ error: 'User profile not found.' });
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

module.exports = { generateCaptcha, registerUser, loginUser, adminLogin, getProfile };
