const { get, run, query } = require('../db/database');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/authMiddleware');

/**
 * Submit a customer support enquiry
 * Accessible to public & authenticated users
 */
const submitEnquiry = async (req, res) => {
  try {
    const { email, category, subject, pnr, message } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message details are required.' });
    }

    // Check optional authenticated user from header
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
        userId = decoded.id;
      } catch (e) {
        // Continue as guest
      }
    }

    // Generate unique 6-digit enquiry reference ID
    let referenceId = '';
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 10) {
      attempts++;
      const num = Math.floor(100000 + Math.random() * 900000);
      referenceId = `ENQ-${num}`;
      const existing = await get(`SELECT id FROM enquiries WHERE reference_id = ?`, [referenceId]);
      if (!existing) isUnique = true;
    }

    const result = await run(`
      INSERT INTO enquiries (reference_id, user_id, email, category, subject, pnr, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Open')
    `, [
      referenceId,
      userId,
      email.trim(),
      category || 'General Enquiry',
      subject ? subject.trim() : 'Customer Support Request',
      pnr ? String(pnr).trim() : null,
      message.trim()
    ]);

    return res.status(201).json({
      success: true,
      reference_id: referenceId,
      enquiry_id: result.id,
      message: `Enquiry submitted successfully! Reference ID: ${referenceId}`
    });
  } catch (err) {
    console.error('Submit enquiry error:', err);
    return res.status(500).json({ error: 'Failed to submit enquiry. Please try again later.' });
  }
};

/**
 * Admin: View all support enquiries with filtering and search
 */
const getAdminEnquiries = async (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = `
      SELECT e.*, u.full_name as user_full_name, u.username as user_username
      FROM enquiries e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'ALL') {
      sql += ` AND e.status = ?`;
      params.push(status);
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      sql += ` AND (e.reference_id LIKE ? OR e.email LIKE ? OR e.pnr LIKE ? OR e.subject LIKE ?)`;
      params.push(q, q, q, q);
    }

    sql += ` ORDER BY e.created_at DESC`;

    const enquiries = await query(sql, params);
    return res.json(enquiries);
  } catch (err) {
    console.error('Fetch enquiries error:', err);
    return res.status(500).json({ error: 'Failed to fetch customer enquiries.' });
  }
};

/**
 * Admin: Update status and response for an enquiry
 */
const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_response } = req.body;

    const validStatuses = ['Open', 'In Progress', 'Resolved'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be Open, In Progress, or Resolved.' });
    }

    const enquiry = await get(`SELECT * FROM enquiries WHERE id = ? OR reference_id = ?`, [id, id]);
    if (!enquiry) {
      return res.status(404).json({ error: 'Enquiry record not found.' });
    }

    await run(`
      UPDATE enquiries 
      SET status = ?, admin_response = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [status, admin_response || enquiry.admin_response, enquiry.id]);

    return res.json({
      message: `Enquiry ${enquiry.reference_id} status updated to ${status}.`,
      status
    });
  } catch (err) {
    console.error('Update enquiry status error:', err);
    return res.status(500).json({ error: 'Failed to update enquiry status.' });
  }
};

module.exports = {
  submitEnquiry,
  getAdminEnquiries,
  updateEnquiryStatus
};
