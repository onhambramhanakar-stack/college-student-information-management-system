import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get fee records
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { student_id, status, search, semester } = req.query;
    const pool = getPool();

    let query = `
      SELECT f.*, s.first_name, s.last_name, s.roll_no, s.department, s.course, s.phone as student_phone, s.email as student_email
      FROM fees f
      JOIN students s ON f.student_id = s.student_id
      WHERE 1=1
    `;
    const params = [];

    if (student_id) {
      query += ` AND f.student_id = ?`;
      params.push(student_id);
    }
    if (status && status !== 'All') {
      query += ` AND f.status = ?`;
      params.push(status);
    }
    if (semester && semester !== 'All') {
      query += ` AND f.semester = ?`;
      params.push(Number(semester));
    }
    if (search) {
      query += ` AND (f.invoice_no LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? OR s.roll_no LIKE ? OR s.student_id LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s, s);
    }

    query += ' ORDER BY f.id DESC';

    const [fees] = await pool.query(query, params);

    // Compute summary metrics
    const totalBilled = fees.reduce((sum, f) => sum + Number(f.total_amount || 0), 0);
    const totalCollected = fees.reduce((sum, f) => sum + Number(f.paid_amount || 0), 0);
    const totalPending = totalBilled - totalCollected;

    res.json({
      success: true,
      count: fees.length,
      summary: {
        totalBilled,
        totalCollected,
        totalPending,
        totalInvoices: fees.length
      },
      fees
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new fee invoice for a student (Clerk, Admin)
router.post('/create', authenticateToken, authorizeRoles('admin', 'clerk'), async (req, res) => {
  try {
    const { student_id, semester, total_amount, due_date } = req.body;
    if (!student_id || !total_amount) {
      return res.status(400).json({ success: false, message: 'Student ID and Total Amount are required.' });
    }

    const pool = getPool();
    // Verify student exists
    const [students] = await pool.query('SELECT student_id, first_name, last_name FROM students WHERE student_id = ?', [student_id]);
    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const invoice_no = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    await pool.query(`
      INSERT INTO fees (student_id, invoice_no, semester, total_amount, paid_amount, due_date, status)
      VALUES (?, ?, ?, ?, 0, ?, 'Pending')
    `, [student_id, invoice_no, Number(semester) || 1, Number(total_amount), due_date || null]);

    res.status(201).json({
      success: true,
      message: `Fee invoice ${invoice_no} created for ${students[0].first_name} ${students[0].last_name}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Record fee payment (Clerk, Admin)
router.post('/pay', authenticateToken, authorizeRoles('admin', 'clerk'), async (req, res) => {
  try {
    const { fee_id, payment_amount, payment_method } = req.body;
    const pool = getPool();

    const [feeRows] = await pool.query('SELECT * FROM fees WHERE id = ?', [fee_id]);
    if (feeRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee invoice not found' });
    }

    const fee = feeRows[0];
    const newPaid = Number(fee.paid_amount) + Number(payment_amount);
    const newStatus = newPaid >= Number(fee.total_amount) ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

    await pool.query(`
      UPDATE fees SET 
        paid_amount = ?,
        status = ?,
        payment_date = CURDATE(),
        payment_method = ?
      WHERE id = ?
    `, [newPaid, newStatus, payment_method || 'Online/UPI', fee_id]);

    // Also update student's general fee_status
    await pool.query('UPDATE students SET fee_status = ? WHERE student_id = ?', [newStatus, fee.student_id]);

    res.json({ success: true, message: 'Payment recorded successfully', newPaid, newStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete fee record (Admin, Clerk)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'clerk'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query('DELETE FROM fees WHERE id = ?', [id]);
    res.json({ success: true, message: 'Fee record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
