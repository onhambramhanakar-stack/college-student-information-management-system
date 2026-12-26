import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get recent college notices
router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const [notices] = await pool.query('SELECT * FROM notices ORDER BY id DESC LIMIT 20');
    res.json({ success: true, notices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create notice (Principal, Admin)
router.post('/', authenticateToken, authorizeRoles('admin', 'principal'), async (req, res) => {
  try {
    const { title, content, category, target_audience } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const pool = getPool();
    const posted_by = req.user ? `${req.user.name} (${req.user.role})` : 'College Administration';

    const [result] = await pool.query(`
      INSERT INTO notices (title, content, category, posted_by, target_audience)
      VALUES (?, ?, ?, ?, ?)
    `, [title, content, category || 'Academic', posted_by, target_audience || 'All']);

    res.status(201).json({ success: true, message: 'Notice posted successfully', id: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
