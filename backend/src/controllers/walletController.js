const { get, query } = require('../db/database');

const getWalletDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    let wallet = await get(`SELECT balance FROM wallet WHERE user_id = ?`, [userId]);
    if (!wallet) {
      wallet = { balance: 0.0 };
    }

    const transactions = await query(`
      SELECT * FROM wallet_transactions WHERE user_id = ? ORDER BY created_at DESC
    `, [userId]);

    return res.json({
      balance: wallet.balance,
      transactions
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch refund wallet details.' });
  }
};

module.exports = { getWalletDetails };
