import express from 'express';
import QRCode from 'qrcode';
import { getPool } from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Get institutional student statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();

    const [totalStudents] = await pool.query('SELECT COUNT(*) as count FROM students');
    const [activeStudents] = await pool.query("SELECT COUNT(*) as count FROM students WHERE status = 'Active'");
    const [inactiveStudents] = await pool.query("SELECT COUNT(*) as count FROM students WHERE status = 'Inactive'");
    
    // Departments count & list
    const [totalDepts] = await pool.query('SELECT COUNT(*) as count FROM departments');
    const [deptCounts] = await pool.query('SELECT department, COUNT(*) as count FROM students GROUP BY department');
    
    // Courses count & list
    const [totalCourses] = await pool.query('SELECT COUNT(*) as count FROM courses');
    const [courseCounts] = await pool.query('SELECT course, COUNT(*) as count FROM students GROUP BY course');
    
    const [feeCounts] = await pool.query('SELECT fee_status, COUNT(*) as count FROM students GROUP BY fee_status');
    const [genderCounts] = await pool.query('SELECT gender, COUNT(*) as count FROM students GROUP BY gender');
    const [totalStaff] = await pool.query('SELECT COUNT(*) as count FROM staff');
    const [clerkCount] = await pool.query("SELECT COUNT(*) as count FROM staff WHERE role = 'Clerk'");
    const [docCount] = await pool.query('SELECT COUNT(*) as count FROM student_documents');

    res.json({
      success: true,
      stats: {
        totalStudents: totalStudents[0].count,
        activeStudents: activeStudents[0].count,
        inactiveStudents: inactiveStudents[0].count,
        totalDepartments: totalDepts[0]?.count || deptCounts.length,
        totalCourses: totalCourses[0]?.count || courseCounts.length,
        totalStaff: totalStaff[0].count,
        clerkCount: clerkCount[0].count,
        totalDocuments: docCount[0].count,
        departments: deptCounts,
        courses: courseCounts,
        fees: feeCounts,
        gender: genderCounts
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// List all students with search, filters & pagination
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, department, course, academic_year, semester, fee_status, status, page, limit } = req.query;
    const pool = getPool();

    let query = 'SELECT * FROM students WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM students WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      const searchClause = ` AND (first_name LIKE ? OR last_name LIKE ? OR roll_no LIKE ? OR student_id LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      query += searchClause;
      countQuery += searchClause;
      const searchWildcard = `%${search.trim()}%`;
      for (let i = 0; i < 6; i++) {
        params.push(searchWildcard);
        countParams.push(searchWildcard);
      }
    }

    if (department && department !== 'All') {
      const cleanDept = department.trim();
      const prefix = cleanDept.replace('Department of', '').trim();
      const deptClause = ` AND (department = ? OR department LIKE ? OR department LIKE ?)`;
      query += deptClause;
      countQuery += deptClause;
      params.push(cleanDept, `%${cleanDept}%`, `%${prefix}%`);
      countParams.push(cleanDept, `%${cleanDept}%`, `%${prefix}%`);
    }

    if (course && course !== 'All') {
      const cleanCourse = course.trim();
      const courseClause = ` AND (course = ? OR course LIKE ?)`;
      query += courseClause;
      countQuery += courseClause;
      params.push(cleanCourse, `%${cleanCourse}%`);
      countParams.push(cleanCourse, `%${cleanCourse}%`);
    }

    if (academic_year && academic_year !== 'All') {
      query += ` AND academic_year = ?`;
      countQuery += ` AND academic_year = ?`;
      params.push(academic_year.trim());
      countParams.push(academic_year.trim());
    }

    if (semester && semester !== 'All') {
      query += ` AND semester = ?`;
      countQuery += ` AND semester = ?`;
      params.push(Number(semester));
      countParams.push(Number(semester));
    }

    if (fee_status && fee_status !== 'All') {
      query += ` AND fee_status = ?`;
      countQuery += ` AND fee_status = ?`;
      params.push(fee_status);
      countParams.push(fee_status);
    }

    if (status && status !== 'All') {
      query += ` AND status = ?`;
      countQuery += ` AND status = ?`;
      params.push(status);
      countParams.push(status);
    }

    // Get total matching count
    const [countResult] = await pool.query(countQuery, countParams);
    const total = countResult[0].total;

    query += ' ORDER BY id DESC';

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    if (pageNum > 0 && limitNum > 0) {
      const offset = (pageNum - 1) * limitNum;
      query += ` LIMIT ? OFFSET ?`;
      params.push(limitNum, offset);
    }

    const [students] = await pool.query(query, params);
    res.json({
      success: true,
      count: students.length,
      total,
      page: pageNum || 1,
      totalPages: limitNum > 0 ? Math.ceil(total / limitNum) : 1,
      students
    });
  } catch (error) {
    console.error('Fetch students error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get single student full profile
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [students] = await pool.query(
      'SELECT * FROM students WHERE id = ? OR student_id = ? OR roll_no = ?',
      [id, id, id]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const student = students[0];

    // Fetch related records
    const [documents] = await pool.query('SELECT * FROM student_documents WHERE student_id = ? ORDER BY id DESC', [student.student_id]);
    const [fees] = await pool.query('SELECT * FROM fees WHERE student_id = ? ORDER BY id DESC', [student.student_id]);

    res.json({
      success: true,
      student,
      documents,
      fees
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create new student (Clerk and Admin)
router.post('/', authenticateToken, authorizeRoles('admin', 'clerk'), upload.single('photo'), async (req, res) => {
  try {
    const pool = getPool();
    const {
      first_name,
      last_name,
      email,
      phone,
      gender,
      dob,
      blood_group,
      department,
      course,
      semester,
      academic_year,
      address,
      guardian_name,
      guardian_phone,
      admission_date,
      fee_status
    } = req.body;

    if (!first_name || !last_name || !department || !course) {
      return res.status(400).json({ success: false, message: 'First name, last name, department and course are required.' });
    }

    // Auto-generate student_id and roll_no
    const year = new Date().getFullYear();
    const [lastStu] = await pool.query('SELECT id FROM students ORDER BY id DESC LIMIT 1');
    const nextNum = (lastStu[0]?.id || 0) + 1;
    const student_id = `STU${year}${String(nextNum).padStart(3, '0')}`;
    const deptPrefix = department.substring(0, 2).toUpperCase();
    const roll_no = `${deptPrefix}-${year}-${String(nextNum).padStart(3, '0')}`;

    const photo_url = req.file ? `/uploads/photos/${req.file.filename}` : null;

    const [result] = await pool.query(`
      INSERT INTO students (
        student_id, roll_no, first_name, last_name, email, phone, gender, dob, blood_group,
        department, course, semester, academic_year, address, guardian_name, guardian_phone,
        admission_date, photo_url, fee_status, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      student_id, roll_no, first_name, last_name, email || null, phone || null,
      gender || 'Male', dob || null, blood_group || 'O+',
      department, course, semester || 1, academic_year || `${year}-${year + 1}`,
      address || null, guardian_name || null, guardian_phone || null,
      admission_date || new Date().toISOString().split('T')[0],
      photo_url, fee_status || 'Pending',
      req.body.status || 'Active'
    ]);

    // Create initial fee invoice record for new student
    await pool.query(`
      INSERT INTO fees (student_id, invoice_no, semester, total_amount, paid_amount, due_date, status)
      VALUES (?, ?, ?, 65000.00, ?, DATE_ADD(CURDATE(), INTERVAL 30 DAY), ?)
    `, [
      student_id,
      `INV-${year}-${String(nextNum).padStart(3, '0')}`,
      semester || 1,
      fee_status === 'Paid' ? 65000.00 : 0.00,
      fee_status || 'Pending'
    ]);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      student_id,
      roll_no,
      id: result.insertId
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update student record
router.put('/:id', authenticateToken, authorizeRoles('admin', 'clerk', 'teacher'), upload.single('photo'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    const {
      first_name,
      last_name,
      roll_no,
      email,
      phone,
      gender,
      dob,
      blood_group,
      department,
      course,
      semester,
      academic_year,
      address,
      guardian_name,
      guardian_phone,
      admission_date,
      fee_status,
      status
    } = req.body;

    let updateQuery = `
      UPDATE students SET 
        first_name = ?, last_name = ?, roll_no = COALESCE(?, roll_no), email = ?, phone = ?, gender = ?,
        dob = ?, blood_group = ?, department = ?, course = ?, semester = ?,
        academic_year = ?, address = ?, guardian_name = ?, guardian_phone = ?,
        admission_date = COALESCE(?, admission_date), fee_status = ?, status = ?
    `;
    const params = [
      first_name, last_name, roll_no || null, email, phone, gender || 'Male',
      dob ? (dob.split('T')[0]) : null, blood_group || 'B+', department, course, Number(semester) || 1,
      academic_year || '2025-2026', address || '', guardian_name || '', guardian_phone || '',
      admission_date ? (admission_date.split('T')[0]) : null, fee_status || 'Pending', status || 'Active'
    ];

    if (req.file) {
      updateQuery += `, photo_url = ?`;
      params.push(`/uploads/photos/${req.file.filename}`);
    }

    updateQuery += ` WHERE id = ? OR student_id = ?`;
    params.push(id, id);

    await pool.query(updateQuery, params);
    res.json({ success: true, message: 'Student updated successfully' });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Quick toggle or update student status (Active / Inactive) - supports both PATCH and PUT
const handleStatusUpdate = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const pool = getPool();
    if (!['Active', 'Inactive', 'Graduated', 'Suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value. Must be Active, Inactive, Graduated, or Suspended.' });
    }
    await pool.query('UPDATE students SET status = ? WHERE id = ? OR student_id = ?', [status, id, id]);
    res.json({ success: true, message: `Student status changed to ${status}`, status });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

router.patch('/:id/status', authenticateToken, authorizeRoles('admin', 'clerk'), handleStatusUpdate);
router.put('/:id/status', authenticateToken, authorizeRoles('admin', 'clerk'), handleStatusUpdate);

// Delete student (Admin and Clerk authorized)
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'clerk'), async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [stu] = await pool.query('SELECT student_id FROM students WHERE id = ? OR student_id = ?', [id, id]);
    if (stu.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const student_id = stu[0].student_id;
    await pool.query('DELETE FROM student_documents WHERE student_id = ?', [student_id]);
    await pool.query('DELETE FROM marks WHERE student_id = ?', [student_id]);
    await pool.query('DELETE FROM attendance WHERE student_id = ?', [student_id]);
    await pool.query('DELETE FROM fees WHERE student_id = ?', [student_id]);
    await pool.query('DELETE FROM students WHERE id = ? OR student_id = ?', [id, id]);

    res.json({ success: true, message: 'Student record and associated data removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Dynamic QR Code generation for Student ID Card
router.get('/:id/qr', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [students] = await pool.query('SELECT * FROM students WHERE id = ? OR student_id = ?', [id, id]);
    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const student = students[0];
    const clientHost = req.headers.host || 'localhost:5000';
    // Verification URL encoded in QR Code
    const verificationUrl = `http://${clientHost.split(':')[0]}:5173/verify/${student.student_id}`;

    // Payload data encoded for offline readers as well
    const qrData = JSON.stringify({
      system: 'College Student Information Management System',
      student_id: student.student_id,
      roll_no: student.roll_no,
      name: `${student.first_name} ${student.last_name}`,
      department: student.department,
      course: student.course,
      blood_group: student.blood_group,
      verify_url: verificationUrl
    });

    const qrImageBase64 = await QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 250,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    });

    res.json({
      success: true,
      student_id: student.student_id,
      verificationUrl,
      qrImageBase64,
      payload: qrData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
