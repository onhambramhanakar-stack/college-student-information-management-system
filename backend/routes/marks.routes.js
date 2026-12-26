import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get marks with filters
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, semester, subject, exam_type } = req.query;
    const pool = getPool();

    let query = `
      SELECT m.*, s.first_name, s.last_name, s.roll_no, s.department, s.course
      FROM marks m
      JOIN students s ON m.student_id = s.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      query += ` AND m.student_id = ?`;
      params.push(student_id);
    }
    if (semester && semester !== 'All') {
      query += ` AND m.semester = ?`;
      params.push(Number(semester));
    }
    if (subject && subject !== 'All') {
      query += ` AND m.subject LIKE ?`;
      params.push(`%${subject}%`);
    }
    if (exam_type && exam_type !== 'All') {
      query += ` AND m.exam_type = ?`;
      params.push(exam_type);
    }

    query += ' ORDER BY m.id DESC';

    const [marks] = await pool.query(query, params);
    res.json({ success: true, count: marks.length, marks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add marks entry (Teacher, Admin)
router.post('/', authenticateToken, authorizeRoles('admin', 'teacher'), async (req, res) => {
  try {
    const pool = getPool();
    const { student_id, subject, exam_type, max_marks, obtained_marks, semester, remarks } = req.body;

    if (!student_id || !subject || !exam_type || obtained_marks === undefined) {
      return res.status(400).json({ success: false, message: 'Student ID, subject, exam type, and obtained marks are required' });
    }

    const [result] = await pool.query(`
      INSERT INTO marks (student_id, subject, exam_type, max_marks, obtained_marks, semester, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      student_id, subject, exam_type,
      max_marks || 100, obtained_marks, semester || 1, remarks || null
    ]);

    res.status(201).json({ success: true, message: 'Marks entry added successfully', id: result.insertId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
