import express from 'express';
import { getPool } from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET all departments with nested courses and enrolled student count
router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();

    // 1. Get departments
    const [departments] = await pool.query('SELECT * FROM departments ORDER BY id ASC');

    // 2. Get courses
    const [courses] = await pool.query('SELECT * FROM courses ORDER BY department_id ASC, id ASC');

    // 3. Get student counts grouped by department and by course
    const [deptStudentCounts] = await pool.query(`
      SELECT department, COUNT(*) as count 
      FROM students 
      GROUP BY department
    `);

    const [courseStudentCounts] = await pool.query(`
      SELECT course, COUNT(*) as count 
      FROM students 
      GROUP BY course
    `);

    const deptCountMap = {};
    deptStudentCounts.forEach(r => {
      deptCountMap[r.department] = r.count;
    });

    const courseCountMap = {};
    courseStudentCounts.forEach(r => {
      courseCountMap[r.course] = r.count;
    });

    // Assemble hierarchical structure
    const results = departments.map(dept => {
      const deptCourses = courses
        .filter(c => c.department_id === dept.id)
        .map(c => ({
          ...c,
          enrolled_count: courseCountMap[c.course_name] || courseCountMap[c.course_code] || 0
        }));

      // Find total enrolled students for this department
      // Match exact name or partial prefix
      let totalStudents = deptCountMap[dept.dept_name] || 0;
      if (totalStudents === 0) {
        Object.keys(deptCountMap).forEach(key => {
          if (key.toLowerCase().includes(dept.dept_code.toLowerCase()) || 
              dept.dept_name.toLowerCase().includes(key.toLowerCase())) {
            totalStudents += deptCountMap[key];
          }
        });
      }

      return {
        ...dept,
        courses: deptCourses,
        total_courses: deptCourses.length,
        total_students: totalStudents
      };
    });

    res.json({
      success: true,
      count: results.length,
      departments: results
    });
  } catch (error) {
    console.error('Fetch departments error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single department by ID with courses and enrolled students
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [deptRows] = await pool.query('SELECT * FROM departments WHERE id = ? OR dept_code = ?', [id, id]);
    if (deptRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const dept = deptRows[0];
    const [courses] = await pool.query('SELECT * FROM courses WHERE department_id = ? ORDER BY id ASC', [dept.id]);

    const [students] = await pool.query(`
      SELECT id, student_id, roll_no, first_name, last_name, email, phone, gender,
             course, semester, academic_year, fee_status, status, admission_date
      FROM students 
      WHERE department = ? OR department LIKE ?
      ORDER BY course ASC, roll_no ASC
    `, [dept.dept_name, `%${dept.dept_code}%`]);

    res.json({
      success: true,
      department: {
        ...dept,
        courses,
        students,
        total_courses: courses.length,
        total_students: students.length
      }
    });
  } catch (error) {
    console.error('Fetch department detail error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
