import pool from '../config/db.js';

export const sendRequest = async (req, res) => {
  const { offered_item_id, requested_item_id } = req.body;
  try {
   
    const offered = await pool.query('SELECT * FROM items WHERE id=$1', [offered_item_id]);
    const requested = await pool.query('SELECT * FROM items WHERE id=$1', [requested_item_id]);
    if (offered.rows.length === 0 || requested.rows.length === 0) 
      return res.status(404).json({ error: 'One or both items not found' });
    if (offered.rows[0].user_id !== req.userId) 
      return res.status(400).json({ error: 'You must own the offered item' });
    if (requested.rows[0].user_id === req.userId) 
      return res.status(400).json({ error: 'Cannot request your own item' });

    const result = await pool.query(
      `INSERT INTO barter_requests (sender_id, receiver_id, offered_item_id, requested_item_id, status)
       VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
      [req.userId, requested.rows[0].user_id, offered_item_id, requested_item_id]
    );
    res.status(201).json({ request: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const respondRequest = async (req, res) => {
  const { id } = req.params;
  const { action } = req.body; 
  try {
    const reqRow = await pool.query('SELECT * FROM barter_requests WHERE id=$1', [id]);
    if (reqRow.rows.length === 0) return res.status(404).json({ error: 'Request not found' });
    const request = reqRow.rows[0];
    if (request.receiver_id !== req.userId) return res.status(403).json({ error: 'Only receiver can respond' });
    if (!['accept','reject'].includes(action)) return res.status(400).json({ error: 'Invalid action' });

    const status = action === 'accept' ? 'accepted' : 'rejected';
    await pool.query('UPDATE barter_requests SET status=$1 WHERE id=$2', [status, id]);

    if (status === 'accepted') {
      // Swap ownership of items
      await pool.query('UPDATE items SET user_id=$1 WHERE id=$2', [request.sender_id, request.requested_item_id]);
      await pool.query('UPDATE items SET user_id=$1 WHERE id=$2', [request.receiver_id, request.offered_item_id]);
    }

    res.json({ message: `Request ${status}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getRequestsForUser = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT br.id, br.sender_id, br.receiver_id, br.offered_item_id, br.requested_item_id, br.status,
              s.name as sender_name, r.name as receiver_name,
              oi.title as offered_title, ri.title as requested_title
       FROM barter_requests br
       JOIN users s ON br.sender_id = s.id
       JOIN users r ON br.receiver_id = r.id
       JOIN items oi ON br.offered_item_id = oi.id
       JOIN items ri ON br.requested_item_id = ri.id
       WHERE br.sender_id=$1 OR br.receiver_id=$1
       ORDER BY br.id DESC`, [req.userId]
    );
    res.json({ requests: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
