import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// List all staff / teachers with fast search and department/role filtering
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, department, role } = req.query;
    const pool = getPool();

    let query = 'SELECT * FROM staff WHERE 1=1';
    const params = [];

    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR designation LIKE ? OR specialization LIKE ? OR staff_id LIKE ?)`;
      const s = `%${search}%`;
      params.push(s, s, s, s, s, s);
    }

    if (department && department !== 'All') {
      query += ` AND department = ?`;
      params.push(department);
    }

    if (role && role !== 'All') {
      query += ` AND role = ?`;
      params.push(role);
    }

    query += ' ORDER BY role DESC, name ASC';

    const [staffList] = await pool.query(query, params);
    res.json({ success: true, count: staffList.length, staff: staffList });
  } catch (error) {
    console.error('Staff fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Single staff member details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    const [staff] = await pool.query('SELECT * FROM staff WHERE id = ? OR staff_id = ?', [id, id]);

    if (staff.length === 0) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.json({ success: true, staff: staff[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add new Teacher / Staff member (Admin or Principal)
router.post('/', authenticateToken, authorizeRoles('admin', 'principal'), async (req, res) => {
  try {
    const pool = getPool();
    const {
      name,
      email,
      phone,
      role,
      department,
      designation,
      qualification,
      office_room,
      specialization,
      joining_date
    } = req.body;

    if (!name || !email || !role || !department) {
      return res.status(400).json({ success: false, message: 'Name, email, role, and department are required.' });
    }

    // Generate unique staff ID based on role prefix
    const prefix = role === 'Teacher' ? 'TCH' : role === 'Clerk' ? 'CLK' : role === 'Principal' ? 'PRN' : 'STF';
    const [lastStaff] = await pool.query('SELECT id FROM staff ORDER BY id DESC LIMIT 1');
    const nextId = (lastStaff[0]?.id || 0) + 1;
    const staff_id = `${prefix}${String(nextId).padStart(3, '0')}`;

    const [result] = await pool.query(`
      INSERT INTO staff (
        staff_id, name, email, phone, role, department, designation,
        qualification, joining_date, office_room, specialization, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')
    `, [
      staff_id, name, email, phone || null, role, department,
      designation || role, qualification || null,
      joining_date || new Date().toISOString().split('T')[0],
      office_room || 'Main Block', specialization || null
    ]);

    res.status(201).json({
      success: true,
      message: `${role} added to staff directory successfully`,
      staff_id,
      id: result.insertId
    });
  } catch (error) {
    console.error('Add staff error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update staff details
router.put('/:id', authenticateToken, authorizeRoles('admin', 'principal'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    const {
      name,
      email,
      phone,
      role,
      department,
      designation,
      qualification,
      office_room,
      specialization,
      status
    } = req.body;

    await pool.query(`
      UPDATE staff SET
        name = ?, email = ?, phone = ?, role = ?, department = ?,
        designation = ?, qualification = ?, office_room = ?, specialization = ?,
        status = ?
      WHERE id = ? OR staff_id = ?
    `, [
      name, email, phone, role, department,
      designation, qualification, office_room, specialization,
      status || 'Active', id, id
    ]);

    res.json({ success: true, message: 'Staff profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete staff member (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query('DELETE FROM staff WHERE id = ? OR staff_id = ?', [id, id]);
    res.json({ success: true, message: 'Staff record removed from directory' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
