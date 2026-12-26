const DEMO_DB_KEY = 'college_sims_demo_db_v1';

const SEED_DEPARTMENTS = [
  {
    id: 1,
    dept_code: 'CS',
    dept_name: 'Computer Science & Engg',
    head_of_department: 'Prof. Ananya Sen',
    courses: [
      { id: 1, department_id: 1, course_code: 'BTECH-CSE', course_name: 'B.Tech CSE', duration_years: 4 },
      { id: 2, department_id: 1, course_code: 'BCA', course_name: 'BCA', duration_years: 3 },
      { id: 3, department_id: 1, course_code: 'MCA', course_name: 'MCA', duration_years: 2 },
      { id: 4, department_id: 1, course_code: 'BSC-CS', course_name: 'B.Sc. CS', duration_years: 3 }
    ]
  },
  {
    id: 2,
    dept_code: 'IT',
    dept_name: 'Information Technology',
    head_of_department: 'Prof. Sunita Deshmukh',
    courses: [
      { id: 5, department_id: 2, course_code: 'BTECH-IT', course_name: 'B.Tech IT', duration_years: 4 },
      { id: 6, department_id: 2, course_code: 'BSC-IT', course_name: 'B.Sc. IT', duration_years: 3 },
      { id: 7, department_id: 2, course_code: 'MSC-IT', course_name: 'M.Sc. IT', duration_years: 2 }
    ]
  },
  {
    id: 3,
    dept_code: 'ECE',
    dept_name: 'Electronics & Telecom',
    head_of_department: 'Prof. Amit K. Joshi',
    courses: [
      { id: 8, department_id: 3, course_code: 'BTECH-ECE', course_name: 'B.Tech ECE', duration_years: 4 },
      { id: 9, department_id: 3, course_code: 'MTECH-VLSI', course_name: 'M.Tech VLSI', duration_years: 2 },
      { id: 10, department_id: 3, course_code: 'DIP-ECE', course_name: 'Diploma ECE', duration_years: 3 }
    ]
  },
  {
    id: 4,
    dept_code: 'ME',
    dept_name: 'Mechanical Engineering',
    head_of_department: 'Dr. Meera Nambiar',
    courses: [
      { id: 11, department_id: 4, course_code: 'BTECH-ME', course_name: 'B.Tech ME', duration_years: 4 },
      { id: 12, department_id: 4, course_code: 'BBA', course_name: 'BBA', duration_years: 3 },
      { id: 13, department_id: 4, course_code: 'MBA', course_name: 'MBA', duration_years: 2 },
      { id: 14, department_id: 4, course_code: 'BCOM', course_name: 'B.Com', duration_years: 3 }
    ]
  }
];

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function createSeedDb() {
  const today = todayStr();
  return {
    users: [
      { id: 1, username: 'admin', password_demo: 'admin123', name: 'System Administrator', email: 'admin@mit.edu.in', role: 'admin', phone: '+91 9820011223', department: 'Central Administration' },
      { id: 2, username: 'principal', password_demo: 'admin123', name: 'Dr. Rajeshwar Sharma', email: 'principal@mit.edu.in', role: 'principal', phone: '+91 9820022334', department: 'Office of the Principal' },
      { id: 3, username: 'teacher', password_demo: 'admin123', name: 'Prof. Ananya Sen', email: 'ananya.sen@mit.edu.in', role: 'teacher', phone: '+91 9820033445', department: 'Computer Science & Engg' },
      { id: 4, username: 'clerk', password_demo: 'admin123', name: 'Ramesh Verma', email: 'ramesh.verma@mit.edu.in', role: 'clerk', phone: '+91 9820044556', department: 'Student Records & Admissions' }
    ],
    staff: [
      { id: 1, staff_id: 'PRN001', name: 'Dr. Rajeshwar Sharma', email: 'principal@mit.edu.in', phone: '+91 9820022334', role: 'Principal', department: 'Office of the Principal', designation: 'Principal & Professor', qualification: 'Ph.D. in Computer Engg', joining_date: '2014-06-15', office_room: 'Main Heritage Block, R-101', specialization: 'Institutional Governance', status: 'Active' },
      { id: 2, staff_id: 'TCH101', name: 'Prof. Ananya Sen', email: 'ananya.sen@mit.edu.in', phone: '+91 9820033445', role: 'Teacher', department: 'Computer Science & Engg', designation: 'HOD & Associate Professor', qualification: 'M.Tech, Ph.D. (Comp Sci)', joining_date: '2017-08-01', office_room: 'CS Block, Room 204', specialization: 'DBMS, Cloud Infrastructure', status: 'Active' },
      { id: 3, staff_id: 'TCH102', name: 'Dr. Vikramaditya Patil', email: 'vikram.patil@mit.edu.in', phone: '+91 9820055667', role: 'Teacher', department: 'Computer Science & Engg', designation: 'Associate Professor', qualification: 'Ph.D. (AI & Robotics)', joining_date: '2019-01-10', office_room: 'CS Block, Room 208', specialization: 'AI, Machine Learning', status: 'Active' },
      { id: 4, staff_id: 'TCH103', name: 'Prof. Sunita Deshmukh', email: 'sunita.d@mit.edu.in', phone: '+91 9820066778', role: 'Teacher', department: 'Information Technology', designation: 'HOD & Professor', qualification: 'Ph.D. (Cyber Security)', joining_date: '2015-03-20', office_room: 'IT Complex, Room 301', specialization: 'Network Security, Cryptography', status: 'Active' },
      { id: 5, staff_id: 'TCH104', name: 'Prof. Amit K. Joshi', email: 'amit.joshi@mit.edu.in', phone: '+91 9820077889', role: 'Teacher', department: 'Electronics & Telecom', designation: 'Assistant Professor Grade-I', qualification: 'M.Tech (VLSI)', joining_date: '2020-07-15', office_room: 'ECE Block, Room 112', specialization: 'Embedded Systems, IoT', status: 'Active' },
      { id: 6, staff_id: 'TCH105', name: 'Dr. Meera Nambiar', email: 'meera.n@mit.edu.in', phone: '+91 9820088990', role: 'Teacher', department: 'Mechanical Engineering', designation: 'Associate Professor', qualification: 'Ph.D. (Thermal Engg)', joining_date: '2018-11-05', office_room: 'Workshop Wing, Room 004', specialization: 'Fluid Dynamics, Renewable Energy', status: 'Active' },
      { id: 7, staff_id: 'CLK201', name: 'Ramesh Verma', email: 'ramesh.verma@mit.edu.in', phone: '+91 9820044556', role: 'Clerk', department: 'Student Records & Admissions', designation: 'Senior Registrar & Admission Clerk', qualification: 'B.Com', joining_date: '2016-09-01', office_room: 'Admin Counter #1', specialization: 'Enrollment & Verification', status: 'Active' },
      { id: 8, staff_id: 'CLK202', name: 'Pooja Deshmukh', email: 'pooja.d@mit.edu.in', phone: '+91 9820099001', role: 'Clerk', department: 'Accounts Section', designation: 'Head Cashier & Fee Clerk', qualification: 'M.Com', joining_date: '2020-02-15', office_room: 'Fee Counter #3', specialization: 'Fee Reconciliation & Auditing', status: 'Active' }
    ],
    students: [
      { id: 1, student_id: 'STU2024001', roll_no: '2024BCS001', first_name: 'Aarav', last_name: 'Mehta', email: 'aarav.mehta@student.mit.edu.in', phone: '+91 9123456701', gender: 'Male', dob: '2004-03-15', blood_group: 'O+', department: 'Computer Science & Engg', course: 'B.Tech CSE', semester: 4, academic_year: '2025-2026', address: 'Andheri East, Mumbai 400069', guardian_name: 'Sanjay Mehta', guardian_phone: '+91 9811122233', admission_date: '2024-07-10', fee_status: 'Paid', status: 'Active' },
      { id: 2, student_id: 'STU2024002', roll_no: '2024BCS002', first_name: 'Diya', last_name: 'Nair', email: 'diya.nair@student.mit.edu.in', phone: '+91 9123456702', gender: 'Female', dob: '2004-07-22', blood_group: 'A+', department: 'Computer Science & Engg', course: 'B.Tech CSE', semester: 4, academic_year: '2025-2026', address: 'Model Colony, Pune 411016', guardian_name: 'Murali Nair', guardian_phone: '+91 9811122244', admission_date: '2024-07-11', fee_status: 'Paid', status: 'Active' },
      { id: 3, student_id: 'STU2024015', roll_no: '2024BIT015', first_name: 'Rohan', last_name: 'Kulkarni', email: 'rohan.k@student.mit.edu.in', phone: '+91 9123456703', gender: 'Male', dob: '2003-11-05', blood_group: 'B+', department: 'Information Technology', course: 'B.Tech IT', semester: 4, academic_year: '2025-2026', address: 'Vashi, Navi Mumbai 400703', guardian_name: 'Girish Kulkarni', guardian_phone: '+91 9811122255', admission_date: '2024-07-12', fee_status: 'Partial', status: 'Active' },
      { id: 4, student_id: 'STU2024028', roll_no: '2024BEC008', first_name: 'Sneha', last_name: 'Gupta', email: 'sneha.g@student.mit.edu.in', phone: '+91 9123456704', gender: 'Female', dob: '2004-01-30', blood_group: 'AB+', department: 'Electronics & Telecom', course: 'B.Tech ECE', semester: 4, academic_year: '2025-2026', address: 'Thane West 400602', guardian_name: 'Prakash Gupta', guardian_phone: '+91 9811122266', admission_date: '2024-07-15', fee_status: 'Pending', status: 'Active' },
      { id: 5, student_id: 'STU2023010', roll_no: '2023BCS010', first_name: 'Kabir', last_name: 'Khan', email: 'kabir.khan@student.mit.edu.in', phone: '+91 9123456705', gender: 'Male', dob: '2003-05-18', blood_group: 'O-', department: 'Computer Science & Engg', course: 'B.Tech CSE', semester: 6, academic_year: '2025-2026', address: 'Bandra West, Mumbai 400050', guardian_name: 'Dr. Salman Khan', guardian_phone: '+91 9811122277', admission_date: '2023-07-08', fee_status: 'Paid', status: 'Active' },
      { id: 6, student_id: 'STU2025004', roll_no: '2025BME004', first_name: 'Ishaan', last_name: 'Verma', email: 'ishaan.v@student.mit.edu.in', phone: '+91 9123456706', gender: 'Male', dob: '2005-09-12', blood_group: 'B+', department: 'Mechanical Engineering', course: 'B.Tech ME', semester: 2, academic_year: '2025-2026', address: 'Ghodbunder Road, Thane 400607', guardian_name: 'Rakesh Verma', guardian_phone: '+91 9811122288', admission_date: '2025-07-10', fee_status: 'Paid', status: 'Active' }
    ],
    documents: [
      { id: 1, student_id: 'STU2024001', document_name: 'SSC 10th Board Marksheet', document_type: '10th Marksheet', file_name: 'aarav_10th_marksheet.pdf', file_size: 245760, mime_type: 'application/pdf', uploaded_by: 'Ramesh Verma', verified: 1, uploaded_at: '2024-07-11' },
      { id: 2, student_id: 'STU2024001', document_name: 'HSC 12th Science Marksheet', document_type: '12th Marksheet', file_name: 'aarav_12th_marksheet.pdf', file_size: 312320, mime_type: 'application/pdf', uploaded_by: 'Ramesh Verma', verified: 1, uploaded_at: '2024-07-11' },
      { id: 3, student_id: 'STU2024002', document_name: '12th HSC Marksheet', document_type: '12th Marksheet', file_name: 'diya_12th_marksheet.pdf', file_size: 280576, mime_type: 'application/pdf', uploaded_by: 'Ramesh Verma', verified: 1, uploaded_at: '2024-07-12' },
      { id: 4, student_id: 'STU2024015', document_name: 'Transfer Certificate', document_type: 'Transfer Certificate', file_name: 'rohan_tc.pdf', file_size: 153600, mime_type: 'application/pdf', uploaded_by: 'Ramesh Verma', verified: 0, uploaded_at: '2024-07-13' }
    ],
    attendance: [
      { id: 1, student_id: 'STU2024001', date: today, status: 'Present', subject: 'Database Management Systems', semester: 4, marked_by: 'Prof. Ananya Sen' },
      { id: 2, student_id: 'STU2024002', date: today, status: 'Present', subject: 'Database Management Systems', semester: 4, marked_by: 'Prof. Ananya Sen' },
      { id: 3, student_id: 'STU2024015', date: today, status: 'Late', subject: 'Database Management Systems', semester: 4, marked_by: 'Prof. Ananya Sen' },
      { id: 4, student_id: 'STU2024028', date: today, status: 'Absent', subject: 'Database Management Systems', semester: 4, marked_by: 'Prof. Ananya Sen' },
      { id: 5, student_id: 'STU2023010', date: today, status: 'Present', subject: 'Distributed Cloud Computing', semester: 6, marked_by: 'Dr. Vikramaditya Patil' },
      { id: 6, student_id: 'STU2025004', date: today, status: 'Present', subject: 'Engineering Thermodynamics', semester: 2, marked_by: 'Dr. Meera Nambiar' }
    ],
    marks: [
      { id: 1, student_id: 'STU2024001', subject: 'Database Management Systems', exam_type: 'Mid Term', max_marks: 100, obtained_marks: 92.5, semester: 4, academic_year: '2025-2026', remarks: 'Excellent grasp of relational schemas' },
      { id: 2, student_id: 'STU2024001', subject: 'Operating Systems & Concurrency', exam_type: 'Mid Term', max_marks: 100, obtained_marks: 88, semester: 4, academic_year: '2025-2026', remarks: 'Strong analytical understanding' },
      { id: 3, student_id: 'STU2024002', subject: 'Database Management Systems', exam_type: 'Mid Term', max_marks: 100, obtained_marks: 96, semester: 4, academic_year: '2025-2026', remarks: 'Department topper' },
      { id: 4, student_id: 'STU2024015', subject: 'Database Management Systems', exam_type: 'Mid Term', max_marks: 100, obtained_marks: 78.5, semester: 4, academic_year: '2025-2026', remarks: 'Consistent progress' },
      { id: 5, student_id: 'STU2023010', subject: 'Distributed Cloud Computing', exam_type: 'Final Semester', max_marks: 100, obtained_marks: 89, semester: 6, academic_year: '2025-2026', remarks: 'Deployed microservices lab cleanly' }
    ],
    fees: [
      { id: 1, student_id: 'STU2024001', invoice_no: 'INV-2025-001', semester: 4, total_amount: 75000, paid_amount: 75000, due_date: '2025-08-30', payment_date: '2025-08-20', payment_method: 'Online/UPI', status: 'Paid' },
      { id: 2, student_id: 'STU2024002', invoice_no: 'INV-2025-002', semester: 4, total_amount: 75000, paid_amount: 75000, due_date: '2025-08-30', payment_date: '2025-08-22', payment_method: 'Bank Transfer', status: 'Paid' },
      { id: 3, student_id: 'STU2024015', invoice_no: 'INV-2025-003', semester: 4, total_amount: 75000, paid_amount: 40000, due_date: '2025-08-30', payment_date: '2025-08-25', payment_method: 'Online/UPI', status: 'Partial' },
      { id: 4, student_id: 'STU2024028', invoice_no: 'INV-2025-004', semester: 4, total_amount: 75000, paid_amount: 0, due_date: '2025-08-30', payment_date: null, payment_method: 'Cash', status: 'Pending' },
      { id: 5, student_id: 'STU2023010', invoice_no: 'INV-2025-005', semester: 6, total_amount: 75000, paid_amount: 75000, due_date: '2025-08-30', payment_date: '2025-08-18', payment_method: 'Online/UPI', status: 'Paid' },
      { id: 6, student_id: 'STU2025004', invoice_no: 'INV-2025-006', semester: 2, total_amount: 80000, paid_amount: 80000, due_date: '2025-08-30', payment_date: '2025-08-28', payment_method: 'Cheque', status: 'Paid' }
    ]
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted cache
  }
  const seeded = createSeedDb();
  saveDb(seeded);
  return seeded;
}

function saveDb(db) {
  localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
}

function nextId(rows) {
  return rows.reduce((m, r) => Math.max(m, Number(r.id || 0)), 0) + 1;
}

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return {}; }
  }
  if (body instanceof FormData) {
    const obj = {};
    for (const [k, v] of body.entries()) {
      obj[k] = typeof v === 'string' ? v : v.name;
    }
    return obj;
  }
  return body;
}

function stripPass(u) {
  const { password_demo, ...rest } = u;
  return rest;
}

function enrichStudent(db, s) {
  return {
    ...s,
    full_name: `${s.first_name} ${s.last_name}`.trim()
  };
}

export async function demoApiRequest(endpoint, options = {}) {
  const db = loadDb();
  const method = (options.method || 'GET').toUpperCase();
  const body = parseBody(options.body);
  const [path, queryStr] = endpoint.split('?');
  const params = new URLSearchParams(queryStr || '');

  // Auth routes
  if (path === '/auth/login' && method === 'POST') {
    const uname = String(body.username || '').trim().toLowerCase();
    const user = db.users.find((u) => u.username.toLowerCase() === uname || u.email.toLowerCase() === uname);
    if (!user || (user.password_demo && body.password !== user.password_demo)) {
      throw new Error('Invalid username or password. Use admin / admin123 or clerk / admin123.');
    }
    return { success: true, token: `demo-sims-${user.username}-${Date.now()}`, user: stripPass(user) };
  }

  if (path === '/auth/demo-login' && method === 'POST') {
    const role = String(body.role || 'admin').toLowerCase();
    const user = db.users.find((u) => u.role === role) || db.users[0];
    return { success: true, token: `demo-sims-${user.username}-${Date.now()}`, user: stripPass(user) };
  }

  if (path === '/auth/me') {
    const saved = localStorage.getItem('college_sims_user');
    const parsed = saved ? JSON.parse(saved) : stripPass(db.users[0]);
    return { success: true, user: parsed };
  }

  if (path === '/auth/users') {
    if (method === 'GET') {
      return { success: true, count: db.users.length, users: db.users.map(stripPass) };
    }
    if (method === 'POST') {
      const u = {
        id: nextId(db.users),
        username: body.username || `user${nextId(db.users)}`,
        password_demo: body.password || 'admin123',
        name: body.name || 'New Staff',
        email: body.email || `${body.username || 'staff'}@college.edu`,
        role: body.role || 'clerk',
        phone: body.phone || '',
        department: body.department || 'General Administration'
      };
      db.users.push(u);
      saveDb(db);
      return { success: true, user: stripPass(u), message: 'User created (demo mode).' };
    }
  }

  const userPassMatch = path.match(/^\/auth\/users\/(\d+)\/password$/);
  if (userPassMatch && (method === 'PUT' || method === 'POST')) {
    const u = db.users.find((row) => Number(row.id) === Number(userPassMatch[1]));
    if (u) {
      u.password_demo = body.newPassword || body.password || 'admin123';
      saveDb(db);
    }
    return { success: true, message: 'Password updated in Demo Mode.' };
  }

  const userDelMatch = path.match(/^\/auth\/users\/(\d+)$/);
  if (userDelMatch && method === 'DELETE') {
    db.users = db.users.filter((u) => Number(u.id) !== Number(userDelMatch[1]));
    saveDb(db);
    return { success: true, message: 'User removed.' };
  }

  // Students
  if (path === '/students/stats') {
    const deptCounts = SEED_DEPARTMENTS.map((d) => ({
      department: d.dept_name,
      count: db.students.filter((s) => s.department === d.dept_name).length
    }));
    return {
      success: true,
      stats: {
        totalStudents: db.students.length,
        activeStudents: db.students.filter((s) => s.status === 'Active').length,
        inactiveStudents: db.students.filter((s) => s.status !== 'Active').length,
        totalDepartments: SEED_DEPARTMENTS.length,
        totalCourses: SEED_DEPARTMENTS.reduce((sum, d) => sum + d.courses.length, 0),
        totalStaff: db.staff.length,
        clerkCount: db.staff.filter((s) => s.role === 'Clerk').length,
        totalDocuments: db.documents.length,
        departments: deptCounts
      }
    };
  }

  if (path === '/students') {
    if (method === 'GET') {
      let rows = [...db.students];
      const search = (params.get('search') || '').trim().toLowerCase();
      const dept = params.get('department');
      const course = params.get('course');
      const sem = params.get('semester');
      const status = params.get('status');
      const feeStatus = params.get('fee_status');
      const limit = Number(params.get('limit') || 0);
      if (search) {
        rows = rows.filter((s) =>
          [s.first_name, s.last_name, s.roll_no, s.student_id, s.email, s.phone]
            .join(' ')
            .toLowerCase()
            .includes(search)
        );
      }
      if (dept && dept !== 'All') {
        rows = rows.filter((s) => s.department.toLowerCase().includes(dept.toLowerCase()));
      }
      if (course && course !== 'All') {
        rows = rows.filter((s) => s.course.toLowerCase().includes(course.toLowerCase()));
      }
      if (sem && sem !== 'All') {
        rows = rows.filter((s) => Number(s.semester) === Number(sem));
      }
      if (status && status !== 'All') {
        rows = rows.filter((s) => s.status === status);
      }
      if (feeStatus && feeStatus !== 'All') {
        rows = rows.filter((s) => s.fee_status === feeStatus);
      }
      const total = rows.length;
      if (limit > 0) rows = rows.slice(0, limit);
      return { success: true, total, count: rows.length, students: rows.map((s) => enrichStudent(db, s)) };
    }
    if (method === 'POST') {
      const id = nextId(db.students);
      const stu = {
        id,
        student_id: body.student_id || `STU2026${String(id).padStart(3, '0')}`,
        roll_no: body.roll_no || `2026BCS${String(id).padStart(3, '0')}`,
        first_name: body.first_name || 'Student',
        last_name: body.last_name || '',
        email: body.email || '',
        phone: body.phone || '',
        gender: body.gender || 'Male',
        dob: body.dob || '2005-01-01',
        blood_group: body.blood_group || 'B+',
        department: body.department || SEED_DEPARTMENTS[0].dept_name,
        course: body.course || 'B.Tech CSE',
        semester: Number(body.semester || 1),
        academic_year: body.academic_year || '2025-2026',
        address: body.address || '',
        guardian_name: body.guardian_name || '',
        guardian_phone: body.guardian_phone || '',
        admission_date: body.admission_date || todayStr(),
        fee_status: body.fee_status || 'Pending',
        status: 'Active'
      };
      db.students.unshift(stu);
      saveDb(db);
      return { success: true, student: enrichStudent(db, stu), message: 'Student added (demo mode).' };
    }
  }

  const stuStatusMatch = path.match(/^\/students\/(\d+)\/status$/);
  if (stuStatusMatch && (method === 'PATCH' || method === 'PUT')) {
    const stu = db.students.find((s) => Number(s.id) === Number(stuStatusMatch[1]));
    if (stu) {
      stu.status = body.status || (stu.status === 'Active' ? 'Inactive' : 'Active');
      saveDb(db);
    }
    return { success: true, student: stu, message: 'Status updated.' };
  }

  const stuMatch = path.match(/^\/students\/(\d+)$/);
  if (stuMatch) {
    const id = Number(stuMatch[1]);
    const idx = db.students.findIndex((s) => Number(s.id) === id);
    if (method === 'GET' && idx !== -1) {
      const stu = db.students[idx];
      return {
        success: true,
        student: enrichStudent(db, stu),
        documents: db.documents.filter((d) => d.student_id === stu.student_id),
        attendance: db.attendance.filter((a) => a.student_id === stu.student_id),
        marks: db.marks.filter((m) => m.student_id === stu.student_id),
        fees: db.fees.filter((f) => f.student_id === stu.student_id)
      };
    }
    if (method === 'PUT' && idx !== -1) {
      db.students[idx] = { ...db.students[idx], ...body };
      saveDb(db);
      return { success: true, student: enrichStudent(db, db.students[idx]) };
    }
    if (method === 'DELETE' && idx !== -1) {
      db.students.splice(idx, 1);
      saveDb(db);
      return { success: true, message: 'Student deleted.' };
    }
  }

  // Departments & Courses
  if (path === '/departments') {
    const depts = SEED_DEPARTMENTS.map((dept) => {
      const courses = dept.courses.map((c) => ({
        ...c,
        enrolled_count: db.students.filter((s) => s.course === c.course_name || s.course === c.course_code).length
      }));
      const total_students = db.students.filter((s) => s.department === dept.dept_name).length;
      return { ...dept, courses, total_courses: courses.length, total_students };
    });
    return { success: true, count: depts.length, departments: depts };
  }

  const courseStuMatch = path.match(/^\/courses\/([^/]+)\/students$/);
  if (courseStuMatch) {
    const name = decodeURIComponent(courseStuMatch[1]);
    const students = db.students.filter((s) => s.course.toLowerCase() === name.toLowerCase());
    return { success: true, count: students.length, course: { course_name: name }, students };
  }

  // Staff
  if (path === '/staff') {
    if (method === 'GET') {
      let rows = [...db.staff];
      const role = params.get('role');
      const search = (params.get('search') || '').trim().toLowerCase();
      if (role && role !== 'All') {
        rows = rows.filter((s) => s.role.toLowerCase() === role.toLowerCase());
      }
      if (search) {
        rows = rows.filter((s) => [s.name, s.staff_id, s.email, s.department, s.designation].join(' ').toLowerCase().includes(search));
      }
      return { success: true, count: rows.length, staff: rows };
    }
    if (method === 'POST') {
      const id = nextId(db.staff);
      const row = { id, staff_id: body.staff_id || `STF${id}`, status: 'Active', ...body };
      db.staff.unshift(row);
      saveDb(db);
      return { success: true, staff: row };
    }
  }
  const staffMatch = path.match(/^\/staff\/(\d+)$/);
  if (staffMatch && method === 'DELETE') {
    db.staff = db.staff.filter((s) => Number(s.id) !== Number(staffMatch[1]));
    saveDb(db);
    return { success: true, message: 'Staff member removed.' };
  }

  // Attendance
  if (path === '/attendance') {
    const date = params.get('date');
    let rows = [...db.attendance];
    if (date) rows = rows.filter((a) => a.date === date);
    return { success: true, attendance: rows };
  }
  if (path === '/attendance/batch' && method === 'POST') {
    const records = body.records || [];
    for (const r of records) {
      db.attendance.push({ id: nextId(db.attendance), date: body.date || todayStr(), subject: body.subject || 'General', ...r });
    }
    saveDb(db);
    return { success: true, message: 'Attendance saved (demo mode).' };
  }

  // Documents
  if (path === '/documents') {
    const docs = db.documents.map((d) => {
      const s = db.students.find((st) => st.student_id === d.student_id);
      return { ...d, student_name: s ? `${s.first_name} ${s.last_name}` : d.student_id };
    });
    return { success: true, documents: docs };
  }
  if (path === '/documents/upload' && method === 'POST') {
    const doc = {
      id: nextId(db.documents),
      student_id: body.student_id || 'STU2024001',
      document_name: body.document_name || 'Uploaded Document',
      document_type: body.document_type || 'Other',
      file_name: body.file || 'document.pdf',
      file_size: 120000,
      mime_type: 'application/pdf',
      uploaded_by: 'Demo Clerk',
      verified: 0,
      uploaded_at: todayStr()
    };
    db.documents.unshift(doc);
    saveDb(db);
    return { success: true, document: doc };
  }
  const docVerifyMatch = path.match(/^\/documents\/(\d+)\/verify$/);
  if (docVerifyMatch) {
    const doc = db.documents.find((d) => Number(d.id) === Number(docVerifyMatch[1]));
    if (doc) {
      doc.verified = doc.verified ? 0 : 1;
      saveDb(db);
    }
    return { success: true, document: doc };
  }
  const docDelMatch = path.match(/^\/documents\/(\d+)$/);
  if (docDelMatch && method === 'DELETE') {
    db.documents = db.documents.filter((d) => Number(d.id) !== Number(docDelMatch[1]));
    saveDb(db);
    return { success: true };
  }

  // Fees
  if (path === '/fees') {
    let rows = db.fees.map((f) => {
      const s = db.students.find((st) => st.student_id === f.student_id);
      return { ...f, student_name: s ? `${s.first_name} ${s.last_name}` : f.student_id, roll_no: s?.roll_no || '', course: s?.course || '' };
    });
    const status = params.get('status');
    if (status && status !== 'All') rows = rows.filter((r) => r.status === status);
    return { success: true, fees: rows };
  }
  if (path === '/fees/create' && method === 'POST') {
    const id = nextId(db.fees);
    const total = Number(body.total_amount || 0);
    const paid = Number(body.paid_amount || 0);
    const fee = {
      id,
      student_id: body.student_id,
      invoice_no: body.invoice_no || `INV-2026-${String(id).padStart(3, '0')}`,
      semester: Number(body.semester || 1),
      total_amount: total,
      paid_amount: paid,
      due_date: body.due_date || todayStr(),
      payment_date: paid > 0 ? todayStr() : null,
      payment_method: body.payment_method || 'Online/UPI',
      status: paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Pending'
    };
    db.fees.unshift(fee);
    saveDb(db);
    return { success: true, fee };
  }
  if (path === '/fees/pay' && method === 'POST') {
    const fee = db.fees.find((f) => Number(f.id) === Number(body.fee_id || body.id));
    if (fee) {
      fee.paid_amount = Number(fee.paid_amount || 0) + Number(body.amount || 0);
      fee.payment_date = todayStr();
      fee.status = fee.paid_amount >= fee.total_amount ? 'Paid' : 'Partial';
      saveDb(db);
    }
    return { success: true, fee };
  }
  const feeDelMatch = path.match(/^\/fees\/(\d+)$/);
  if (feeDelMatch && method === 'DELETE') {
    db.fees = db.fees.filter((f) => Number(f.id) !== Number(feeDelMatch[1]));
    saveDb(db);
    return { success: true };
  }

  // Marks
  if (path === '/marks') {
    if (method === 'GET') {
      const marks = db.marks.map((m) => {
        const s = db.students.find((st) => st.student_id === m.student_id);
        return { ...m, student_name: s ? `${s.first_name} ${s.last_name}` : m.student_id, roll_no: s?.roll_no || '' };
      });
      return { success: true, marks };
    }
    if (method === 'POST') {
      const row = { id: nextId(db.marks), ...body };
      db.marks.unshift(row);
      saveDb(db);
      return { success: true, mark: row };
    }
  }

  // Verify fallback
  if (path.startsWith('/verify/')) {
    const id = decodeURIComponent(path.replace('/verify/', ''));
    const stu = db.students.find((s) => s.student_id === id || s.roll_no === id) || db.students[0];
    return { success: true, student: stu };
  }

  return { success: true, data: [] };
}
