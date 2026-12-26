import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get attendance for a class or student
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, department, semester, date } = req.query;
    const pool = getPool();

    let query = `
      SELECT a.*, s.first_name, s.last_name, s.roll_no, s.department, s.course
      FROM attendance a
      JOIN students s ON a.student_id = s.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      query += ` AND a.student_id = ?`;
      params.push(student_id);
    }

    if (department && department !== 'All') {
      const cleanDept = department.trim();
      const prefix = cleanDept.split('&')[0].trim();
      query += ` AND (s.department = ? OR s.department LIKE ? OR s.department LIKE ?)`;
      params.push(cleanDept, `${cleanDept}%`, `${prefix}%`);
    }

    if (semester && semester !== 'All') {
      query += ` AND s.semester = ?`;
      params.push(Number(semester));
    }

    if (date) {
      query += ` AND a.date = ?`;
      params.push(date);
    }

    query += ' ORDER BY a.date DESC, s.roll_no ASC';

    const [attendance] = await pool.query(query, params);
    res.json({ success: true, count: attendance.length, attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Mark / Batch update attendance (Teacher, Admin, Principal)
router.post('/batch', authenticateToken, authorizeRoles('admin', 'teacher', 'principal'), async (req, res) => {
  try {
    const { date, subject, semester, records } = req.body;
    // records: [ { student_id: 'STU2026001', status: 'Present' }, ... ]

    if (!date || !records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Date and records array are required' });
    }

    const pool = getPool();
    const markedBy = req.user ? req.user.name : 'Faculty';

    for (const item of records) {
      // Check if attendance already exists for this student on this date & subject
      const [existing] = await pool.query(
        'SELECT id FROM attendance WHERE student_id = ? AND date = ? AND (subject = ? OR subject IS NULL)',
        [item.student_id, date, subject || null]
      );

      if (existing.length > 0) {
        await pool.query(
          'UPDATE attendance SET status = ?, subject = ?, semester = ?, marked_by = ? WHERE id = ?',
          [item.status, subject || 'General', semester || 1, markedBy, existing[0].id]
        );
      } else {
        await pool.query(
          'INSERT INTO attendance (student_id, date, status, subject, semester, marked_by) VALUES (?, ?, ?, ?, ?, ?)',
          [item.student_id, date, item.status, subject || 'General', semester || 1, markedBy]
        );
      }
    }

    res.json({ success: true, message: `Attendance recorded for ${records.length} students on ${date}` });
  } catch (error) {
    console.error('Batch attendance error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
