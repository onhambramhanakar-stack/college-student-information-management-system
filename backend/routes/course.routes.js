import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET all courses with optional department filter
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { department_id, department } = req.query;
    const pool = getPool();

    let query = `
      SELECT c.*, d.dept_name, d.dept_code,
             (SELECT COUNT(*) FROM students s WHERE s.course = c.course_name OR s.course = c.course_code) as enrolled_count
      FROM courses c
      JOIN departments d ON c.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (department_id) {
      query += ` AND c.department_id = ?`;
      params.push(department_id);
    } else if (department && department !== 'All') {
      query += ` AND (d.dept_name = ? OR d.dept_code = ?)`;
      params.push(department, department);
    }

    query += ` ORDER BY d.id ASC, c.id ASC`;

    const [courses] = await pool.query(query, params);
    res.json({
      success: true,
      count: courses.length,
      courses
    });
  } catch (error) {
    console.error('Fetch courses error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET students enrolled in a specific course by course ID or course name/code
router.get('/:identifier/students', authenticateToken, async (req, res) => {
  try {
    const { identifier } = req.params;
    const pool = getPool();

    // Check if course exists by id or code
    let courseName = identifier;
    let courseCode = identifier;

    const [courseRows] = await pool.query(
      'SELECT c.*, d.dept_name FROM courses c JOIN departments d ON c.department_id = d.id WHERE c.id = ? OR c.course_code = ? OR c.course_name = ?',
      [identifier, identifier, identifier]
    );

    if (courseRows.length > 0) {
      courseName = courseRows[0].course_name;
      courseCode = courseRows[0].course_code;
    }

    const [students] = await pool.query(`
      SELECT id, student_id, roll_no, first_name, last_name, email, phone, gender, dob, blood_group,
             department, course, semester, academic_year, address, admission_date, fee_status, status
      FROM students
      WHERE course = ? OR course = ?
      ORDER BY semester ASC, roll_no ASC
    `, [courseName, courseCode]);

    res.json({
      success: true,
      course: courseRows[0] || { course_name: courseName, course_code: courseCode },
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Fetch course students error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
