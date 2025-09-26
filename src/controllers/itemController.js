import pool from '../config/db.js';

export const createItem = async (req, res) => {
  const { title, description, category } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO items (user_id, title, description, category) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.userId, title, description, category]
    );
    res.status(201).json({ item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getItems = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT items.id, items.user_id, items.title, items.description, items.category, items.status,
              users.name as owner_name, users.email as owner_email
       FROM items
       JOIN users ON items.user_id = users.id
       ORDER BY items.id DESC` // Using id to sort newest first
    );
    res.json({ items: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getItem = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT items.id, items.user_id, items.title, items.description, items.category, items.status,
              users.name as owner_name, users.email as owner_email
       FROM items
       JOIN users ON items.user_id = users.id
       WHERE items.id=$1`, [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateItem = async (req, res) => {
  const { title, description, category } = req.body;
  try {
    const check = await pool.query('SELECT * FROM items WHERE id=$1', [req.params.id]);
    if (check.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    if (check.rows[0].user_id !== req.userId) return res.status(403).json({ error: 'Forbidden' });

    const result = await pool.query(
      'UPDATE items SET title=$1, description=$2, category=$3 WHERE id=$4 RETURNING *',
      [title || check.rows[0].title, description || check.rows[0].description, category || check.rows[0].category, req.params.id]
    );
    res.json({ item: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteItem = async (req, res) => {
  try {
    const check = await pool.query('SELECT * FROM items WHERE id=$1', [req.params.id]);
    if (check.rows.length === 0) return res.status(404).json({ error: 'Item not found' });
    if (check.rows[0].user_id !== req.userId) return res.status(403).json({ error: 'Forbidden' });

    await pool.query('DELETE FROM items WHERE id=$1', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
