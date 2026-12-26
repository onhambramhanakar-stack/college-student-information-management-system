import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_NAME = process.env.DB_NAME || 'college_sims_db';

let pool;

export async function initDB() {
  try {
    // 1. Connect without database to ensure college_sims_db exists
    const rootConnection = await mysql.createConnection({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: DB_PORT
    });

    await rootConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await rootConnection.end();

    // 2. Initialize connection pool to college_sims_db
    pool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      port: DB_PORT,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Create tables
    await createTables();

    // 4. Seed initial default demo data if table is empty
    await seedInitialData();

    console.log(`[Database] MySQL connected and initialized successfully on ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
  } catch (error) {
    console.error('[Database Error] Failed to initialize MySQL:', error.message);
    throw error;
  }
}

async function createTables() {
  const schemaQueries = [
    // Users table for Admin, Principal, Teacher, Clerk
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100),
      role ENUM('admin', 'principal', 'teacher', 'clerk') NOT NULL,
      phone VARCHAR(20),
      avatar VARCHAR(255),
      department VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,

    // Departments table
    `CREATE TABLE IF NOT EXISTS departments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      dept_code VARCHAR(20) UNIQUE NOT NULL,
      dept_name VARCHAR(100) UNIQUE NOT NULL,
      description TEXT,
      head_of_department VARCHAR(100),
      established_year INT DEFAULT 2012,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,

    // Courses table
    `CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      department_id INT NOT NULL,
      course_code VARCHAR(30) UNIQUE NOT NULL,
      course_name VARCHAR(100) NOT NULL,
      duration_years INT DEFAULT 3,
      total_semesters INT DEFAULT 6,
      degree_type ENUM('Undergraduate', 'Postgraduate', 'Diploma') DEFAULT 'Undergraduate',
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
    );`,

    // Students table
    `CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id VARCHAR(30) UNIQUE NOT NULL,
      roll_no VARCHAR(30) UNIQUE NOT NULL,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100),
      phone VARCHAR(20),
      gender ENUM('Male', 'Female', 'Other') DEFAULT 'Male',
      dob DATE,
      blood_group VARCHAR(10) DEFAULT 'B+',
      department VARCHAR(100) NOT NULL,
      course VARCHAR(100) NOT NULL,
      semester INT DEFAULT 1,
      academic_year VARCHAR(20) DEFAULT '2025-2026',
      address TEXT,
      guardian_name VARCHAR(100),
      guardian_phone VARCHAR(20),
      admission_date DATE,
      photo_url VARCHAR(255),
      fee_status ENUM('Paid', 'Partial', 'Pending') DEFAULT 'Pending',
      status ENUM('Active', 'Inactive', 'Graduated', 'Suspended') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,

    // Staff / Teachers / Clerks information table
    `CREATE TABLE IF NOT EXISTS staff (
      id INT AUTO_INCREMENT PRIMARY KEY,
      staff_id VARCHAR(30) UNIQUE NOT NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL,
      phone VARCHAR(20),
      role ENUM('Principal', 'Teacher', 'Clerk', 'Admin', 'Staff') NOT NULL,
      department VARCHAR(50),
      designation VARCHAR(100),
      qualification VARCHAR(100),
      joining_date DATE,
      office_room VARCHAR(50),
      specialization VARCHAR(150),
      avatar_url VARCHAR(255),
      status ENUM('Active', 'On Leave', 'Resigned') DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`,

    // Student Documents uploaded by clerk
    `CREATE TABLE IF NOT EXISTS student_documents (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id VARCHAR(30) NOT NULL,
      document_name VARCHAR(100) NOT NULL,
      document_type ENUM('10th Marksheet', '12th Marksheet', 'Aadhaar / ID Proof', 'Transfer Certificate', 'Caste Certificate', 'Passport Photo', 'Migration Certificate', 'Other') NOT NULL,
      file_path VARCHAR(255) NOT NULL,
      file_name VARCHAR(255) NOT NULL,
      file_size INT,
      mime_type VARCHAR(100),
      uploaded_by VARCHAR(50) DEFAULT 'Clerk Office',
      verified BOOLEAN DEFAULT FALSE,
      uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (student_id)
    );`,

    // Attendance records
    `CREATE TABLE IF NOT EXISTS attendance (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id VARCHAR(30) NOT NULL,
      date DATE NOT NULL,
      status ENUM('Present', 'Absent', 'Late', 'Excused') NOT NULL DEFAULT 'Present',
      subject VARCHAR(100),
      semester INT,
      marked_by VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (student_id),
      INDEX (date)
    );`,

    // Marks / Grades
    `CREATE TABLE IF NOT EXISTS marks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id VARCHAR(30) NOT NULL,
      subject VARCHAR(100) NOT NULL,
      exam_type ENUM('Internal 1', 'Internal 2', 'Mid Term', 'Final Semester', 'Practical') NOT NULL,
      max_marks INT NOT NULL DEFAULT 100,
      obtained_marks DECIMAL(5,2) NOT NULL,
      semester INT,
      academic_year VARCHAR(20) DEFAULT '2025-2026',
      remarks VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (student_id)
    );`,

    // Fees
    `CREATE TABLE IF NOT EXISTS fees (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id VARCHAR(30) NOT NULL,
      invoice_no VARCHAR(50) UNIQUE,
      semester INT,
      total_amount DECIMAL(10,2) NOT NULL,
      paid_amount DECIMAL(10,2) NOT NULL,
      due_date DATE,
      payment_date DATE,
      payment_method ENUM('Cash', 'Online/UPI', 'Cheque', 'Bank Transfer') DEFAULT 'Online/UPI',
      status ENUM('Paid', 'Partial', 'Pending') NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX (student_id)
    );`,

    // Notices
    `CREATE TABLE IF NOT EXISTS notices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      content TEXT NOT NULL,
      category ENUM('Academic', 'Examination', 'Holiday', 'Sports & Cultural', 'Administrative') DEFAULT 'Academic',
      posted_by VARCHAR(100) DEFAULT 'Principal Office',
      target_audience ENUM('All', 'Students', 'Faculty', 'Clerks') DEFAULT 'All',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`
  ];

  for (const query of schemaQueries) {
    await pool.query(query);
  }
}

async function seedInitialData() {
  const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users');
  if (userCount[0].count === 0) {
    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('admin123', salt);

    // Seed default users for all 4 roles
    await pool.query(`
      INSERT INTO users (username, password, name, email, role, phone, department) VALUES
      ('admin', ?, 'System Administrator', 'admin@cmcs.edu.in', 'admin', '+91 9876543210', 'Administration'),
      ('principal', ?, 'Dr. Rajesh Sharma', 'principal@cmcs.edu.in', 'principal', '+91 9876543211', 'Principal Office'),
      ('teacher', ?, 'Prof. Ananya Sen', 'ananya.sen@cmcs.edu.in', 'teacher', '+91 9876543212', 'Department of Computer Science'),
      ('clerk', ?, 'Ramesh Verma', 'ramesh.verma@cmcs.edu.in', 'clerk', '+91 9876543213', 'Admissions & Records')
    `, [defaultPasswordHash, defaultPasswordHash, defaultPasswordHash, defaultPasswordHash]);
  }

  // Seed Departments for College of Management and Computer Science
  const [deptCount] = await pool.query('SELECT COUNT(*) as count FROM departments');
  if (deptCount[0].count === 0) {
    await pool.query(`
      INSERT INTO departments (dept_code, dept_name, description, head_of_department, established_year) VALUES
      ('CS', 'Department of Computer Science', 'Comprehensive academic department covering Computer Applications, Software Engineering, AI, and Systems.', 'Dr. Ananya Sen', 2012),
      ('MGMT', 'Department of Management Studies', 'Premier business and management education focusing on Business Administration, Leadership, HR, and Finance.', 'Dr. Rajesh Sharma', 2014),
      ('IT', 'Department of Information Technology', 'Specialized IT department covering Cloud Computing, Cyber Security, Web Technologies, and IT Systems.', 'Prof. Sunita Rao', 2015),
      ('COMM', 'Department of Commerce & Finance', 'Integrated commerce and computer applications programs covering Financial Accounting, Banking, and E-Commerce.', 'Prof. Vikramaditya Patil', 2016)
    `);
  }

  // Seed Courses for College of Management and Computer Science
  const [coursesCount] = await pool.query('SELECT COUNT(*) as count FROM courses');
  if (coursesCount[0].count === 0) {
    const [depts] = await pool.query('SELECT id, dept_code FROM departments');
    const deptMap = {};
    depts.forEach(d => { deptMap[d.dept_code] = d.id; });

    const csId = deptMap['CS'];
    const mgmtId = deptMap['MGMT'];
    const itId = deptMap['IT'];
    const commId = deptMap['COMM'];

    await pool.query(`
      INSERT INTO courses (department_id, course_code, course_name, duration_years, total_semesters, degree_type, description) VALUES
      (${csId}, 'BCA', 'Bachelor of Computer Applications', 3, 6, 'Undergraduate', '3-year professional course in computer software and application development.'),
      (${csId}, 'BSC-CS', 'B.Sc. Computer Science', 3, 6, 'Undergraduate', 'In-depth foundation in computational theory, algorithms, and data structures.'),
      (${csId}, 'MCA', 'Master of Computer Applications', 2, 4, 'Postgraduate', 'Advanced software engineering, systems design, and application architecture.'),
      (${csId}, 'MSC-CS', 'M.Sc. Computer Science', 2, 4, 'Postgraduate', 'Postgraduate studies in AI, machine learning, and advanced computing.'),

      (${mgmtId}, 'BBA', 'Bachelor of Business Administration', 3, 6, 'Undergraduate', 'Core foundational business administration, entrepreneurship, and organizational leadership.'),
      (${mgmtId}, 'MBA', 'Master of Business Administration', 2, 4, 'Postgraduate', 'Flagship MBA program with specializations in Finance, Marketing, HR, and Operations.'),
      (${mgmtId}, 'BMS', 'Bachelor of Management Studies', 3, 6, 'Undergraduate', 'Practical management skills, strategic planning, and business analysis.'),
      (${mgmtId}, 'EMBA', 'Executive MBA', 1, 2, 'Postgraduate', 'Intensive management program designed for working professionals.'),

      (${itId}, 'BSC-IT', 'B.Sc. Information Technology', 3, 6, 'Undergraduate', 'Hands-on IT systems, networking, database administration, and web applications.'),
      (${itId}, 'MSC-IT', 'M.Sc. Information Technology', 2, 4, 'Postgraduate', 'Advanced enterprise IT infrastructure, cloud computing, and cybersecurity.'),
      (${itId}, 'PGDCA', 'Post Graduate Diploma in Computer Applications', 1, 2, 'Diploma', '1-year diploma in computer programming and business IT tools.'),

      (${commId}, 'BCOM-CA', 'B.Com (Computer Applications)', 3, 6, 'Undergraduate', 'Combination of business accounting, tax laws, and enterprise IT tools.'),
      (${commId}, 'MCOM', 'M.Com (E-Commerce & Management)', 2, 4, 'Postgraduate', 'Advanced commerce, corporate financial reporting, and digital commerce.'),
      (${commId}, 'BCOM-BI', 'B.Com (Banking & Insurance)', 3, 6, 'Undergraduate', 'Specialized degree in commercial banking, investment, and financial risk.')
    `);
  }

  // Update existing students to CMCS departments and courses
  await pool.query(`
    UPDATE students SET department = 'Department of Computer Science', course = 'BCA' 
    WHERE department LIKE '%Computer Science%' AND (course LIKE '%B.Tech%' OR course = 'B.Tech CSE');
  `);
  await pool.query(`
    UPDATE students SET department = 'Department of Information Technology', course = 'B.Sc. Information Technology' 
    WHERE department LIKE '%Information Technology%' AND (course LIKE '%B.Tech%' OR course = 'B.Tech IT');
  `);
  await pool.query(`
    UPDATE students SET department = 'Department of Management Studies', course = 'BBA' 
    WHERE department LIKE '%Electronics%' OR department LIKE '%Mechanical%';
  `);

  // Ensure we have rich, diverse students for all departments and courses
  const [totalStu] = await pool.query('SELECT COUNT(*) as count FROM students');
  if (totalStu[0].count < 14) {
    await pool.query(`
      INSERT INTO students (student_id, roll_no, first_name, last_name, email, phone, gender, dob, blood_group, department, course, semester, academic_year, address, guardian_name, guardian_phone, admission_date, fee_status, status) VALUES
      ('CMCS-2026-001', 'BCA-2024-001', 'Aarav', 'Mehta', 'aarav.mehta@cmcs.edu.in', '+91 9820112233', 'Male', '2004-03-15', 'O+', 'Department of Computer Science', 'BCA', 4, '2025-2026', 'Flat 402, Green Valley Apartments, Mumbai', 'Sanjay Mehta', '+91 9811122233', '2024-07-10', 'Paid', 'Active'),
      ('CMCS-2026-002', 'BCA-2024-002', 'Diya', 'Nair', 'diya.nair@cmcs.edu.in', '+91 9820112234', 'Female', '2004-07-22', 'A+', 'Department of Computer Science', 'BCA', 4, '2025-2026', 'Villa 12, Palm Residency, Pune', 'Murali Nair', '+91 9811122244', '2024-07-11', 'Paid', 'Active'),
      ('CMCS-2026-003', 'BCS-2025-010', 'Tanvi', 'Deshmukh', 'tanvi.d@cmcs.edu.in', '+91 9820112235', 'Female', '2005-01-18', 'B+', 'Department of Computer Science', 'B.Sc. Computer Science', 2, '2025-2026', 'Plot 15, Model Town, Nashik', 'Anand Deshmukh', '+91 9811122250', '2025-07-15', 'Paid', 'Active'),
      ('CMCS-2026-004', 'MCA-2025-005', 'Aditya', 'Joshi', 'aditya.j@cmcs.edu.in', '+91 9820112236', 'Male', '2002-11-20', 'AB+', 'Department of Computer Science', 'MCA', 2, '2025-2026', 'Sector 9, Nerul, Navi Mumbai', 'Pramod Joshi', '+91 9811122251', '2025-08-01', 'Paid', 'Active'),
      
      ('CMCS-2026-005', 'BBA-2024-001', 'Kunal', 'Singhania', 'kunal.s@cmcs.edu.in', '+91 9820112237', 'Male', '2004-05-12', 'O+', 'Department of Management Studies', 'BBA', 4, '2025-2026', 'Bandra West, Hill Road, Mumbai', 'Vijay Singhania', '+91 9811122260', '2024-07-08', 'Paid', 'Active'),
      ('CMCS-2026-006', 'BBA-2025-018', 'Priya', 'Kapoor', 'priya.k@cmcs.edu.in', '+91 9820112238', 'Female', '2005-08-25', 'A-', 'Department of Management Studies', 'BBA', 2, '2025-2026', 'Juhu Tara Road, Vile Parle, Mumbai', 'Rajesh Kapoor', '+91 9811122261', '2025-07-12', 'Partial', 'Active'),
      ('CMCS-2026-007', 'MBA-2025-003', 'Vikram', 'Malhotra', 'vikram.m@cmcs.edu.in', '+91 9820112239', 'Male', '2001-09-14', 'B+', 'Department of Management Studies', 'MBA', 2, '2025-2026', 'Koregaon Park, Lane 5, Pune', 'Sunil Malhotra', '+91 9811122262', '2025-08-05', 'Paid', 'Active'),
      ('CMCS-2026-008', 'BMS-2024-012', 'Rhea', 'Pillai', 'rhea.p@cmcs.edu.in', '+91 9820112240', 'Female', '2004-12-03', 'O-', 'Department of Management Studies', 'BMS', 4, '2025-2026', 'Hiranandani Meadows, Thane', 'Gopinath Pillai', '+91 9811122263', '2024-07-14', 'Paid', 'Active'),

      ('CMCS-2026-009', 'BIT-2024-001', 'Rohan', 'Kulkarni', 'rohan.k@cmcs.edu.in', '+91 9820112241', 'Male', '2003-11-05', 'B+', 'Department of Information Technology', 'B.Sc. Information Technology', 4, '2025-2026', 'Sector 14, Vashi, Navi Mumbai', 'Girish Kulkarni', '+91 9811122255', '2024-07-12', 'Partial', 'Active'),
      ('CMCS-2026-010', 'BIT-2025-022', 'Ananya', 'Chawla', 'ananya.c@cmcs.edu.in', '+91 9820112242', 'Female', '2005-04-19', 'A+', 'Department of Information Technology', 'B.Sc. Information Technology', 2, '2025-2026', 'Lokhandwala Complex, Andheri West', 'Deepak Chawla', '+91 9811122270', '2025-07-20', 'Paid', 'Active'),
      ('CMCS-2026-011', 'MIT-2025-008', 'Siddharth', 'Bose', 'siddharth.b@cmcs.edu.in', '+91 9820112243', 'Male', '2002-02-14', 'O+', 'Department of Information Technology', 'M.Sc. Information Technology', 2, '2025-2026', 'Salt Lake Sector 3, Kolkata / Mumbai Campus', 'Subhash Bose', '+91 9811122271', '2025-08-10', 'Paid', 'Active'),

      ('CMCS-2026-012', 'BCA-2026-030', 'Harsh', 'Vardhan', 'harsh.v@cmcs.edu.in', '+91 9820112244', 'Male', '2006-06-10', 'B+', 'Department of Computer Science', 'BCA', 1, '2026-2027', 'Powai Lake View, Powai, Mumbai', 'Mahesh Vardhan', '+91 9811122280', '2026-07-05', 'Pending', 'Active'),
      ('CMCS-2026-013', 'BBA-2026-045', 'Simran', 'Kaur', 'simran.k@cmcs.edu.in', '+91 9820112245', 'Female', '2006-03-28', 'O+', 'Department of Management Studies', 'BBA', 1, '2026-2027', 'Chembur Colony, Mumbai', 'Harpreet Singh', '+91 9811122281', '2026-07-08', 'Paid', 'Active'),
      ('CMCS-2026-014', 'BCM-2025-007', 'Rahul', 'Agarwal', 'rahul.a@cmcs.edu.in', '+91 9820112246', 'Male', '2004-10-09', 'A+', 'Department of Commerce & Finance', 'B.Com (Computer Applications)', 2, '2025-2026', 'Marine Drive, Churchgate, Mumbai', 'Naresh Agarwal', '+91 9811122290', '2025-07-16', 'Paid', 'Active'),
      ('CMCS-2026-015', 'MCM-2025-002', 'Neha', 'Sharma', 'neha.s@cmcs.edu.in', '+91 9820112247', 'Female', '2002-08-15', 'AB+', 'Department of Commerce & Finance', 'M.Com (E-Commerce & Management)', 2, '2025-2026', 'Kandivali East, Thakur Village, Mumbai', 'Ashok Sharma', '+91 9811122291', '2025-08-12', 'Paid', 'Active')
    `);
  }

  // Seed Staff members
  const [staffCount] = await pool.query('SELECT COUNT(*) as count FROM staff');
  if (staffCount[0].count === 0) {
    await pool.query(`
      INSERT INTO staff (staff_id, name, email, phone, role, department, designation, qualification, joining_date, office_room, specialization) VALUES
      ('PRN001', 'Dr. Rajesh Sharma', 'principal@college.edu', '+91 9876543211', 'Principal', 'Principal Office', 'Principal & Dean', 'Ph.D in AI & Robotics', '2015-06-15', 'Main Block Room 101', 'Institutional Management, Machine Learning'),
      ('TCH101', 'Prof. Ananya Sen', 'ananya.sen@college.edu', '+91 9876543212', 'Teacher', 'Computer Science', 'Associate Professor', 'M.Tech, Ph.D (Comp Sci)', '2018-08-01', 'CS Dept Room 204', 'Database Systems, Full Stack Web Development'),
      ('TCH102', 'Dr. Vikramaditya Patil', 'vikram.patil@college.edu', '+91 9876543220', 'Teacher', 'Computer Science', 'Assistant Professor', 'M.Tech Computer Engg', '2020-01-10', 'CS Dept Room 205', 'Cloud Computing, Distributed Systems'),
      ('TCH103', 'Prof. Sunita Rao', 'sunita.rao@college.edu', '+91 9876543221', 'Teacher', 'Information Technology', 'Head of Department', 'Ph.D Information Science', '2016-03-20', 'IT Dept Room 301', 'Cyber Security, Software Engineering'),
      ('TCH104', 'Prof. Amit Joshi', 'amit.joshi@college.edu', '+91 9876543222', 'Teacher', 'Electronics', 'Associate Professor', 'M.Tech VLSI Design', '2019-07-15', 'EC Dept Room 108', 'Embedded Systems, Microcontrollers'),
      ('CLK201', 'Ramesh Verma', 'ramesh.verma@college.edu', '+91 9876543213', 'Clerk', 'Admissions & Records', 'Senior Admission Clerk', 'B.Com, Diploma in Office Admin', '2017-09-01', 'Admin Block Counter 1', 'Student Enrollment, ID Cards & Verification'),
      ('CLK202', 'Pooja Deshmukh', 'pooja.d@college.edu', '+91 9876543224', 'Clerk', 'Accounts Section', 'Fee Accounts Clerk', 'M.Com, Tally ERP', '2021-02-15', 'Admin Block Counter 3', 'Fee Reconciliation & Scholarship Records')
    `);
  }

  // Seed Students
  const [studentCount] = await pool.query('SELECT COUNT(*) as count FROM students');
  if (studentCount[0].count === 0) {
    await pool.query(`
      INSERT INTO students (student_id, roll_no, first_name, last_name, email, phone, gender, dob, blood_group, department, course, semester, academic_year, address, guardian_name, guardian_phone, admission_date, fee_status, status) VALUES
      ('STU2026001', 'CS-2024-001', 'Aarav', 'Mehta', 'aarav.mehta@student.college.edu', '+91 9123456701', 'Male', '2004-03-15', 'O+', 'Computer Science', 'B.Tech CSE', 4, '2025-2026', 'Flat 402, Green Valley Apartments, Mumbai', 'Sanjay Mehta', '+91 9811122233', '2024-07-10', 'Paid', 'Active'),
      ('STU2026002', 'CS-2024-002', 'Diya', 'Nair', 'diya.nair@student.college.edu', '+91 9123456702', 'Female', '2004-07-22', 'A+', 'Computer Science', 'B.Tech CSE', 4, '2025-2026', 'Villa 12, Palm Residency, Pune', 'Murali Nair', '+91 9811122244', '2024-07-11', 'Paid', 'Active'),
      ('STU2026003', 'IT-2024-015', 'Rohan', 'Kulkarni', 'rohan.k@student.college.edu', '+91 9123456703', 'Male', '2003-11-05', 'B+', 'Information Technology', 'B.Tech IT', 4, '2025-2026', 'Block B, Sector 14, Navi Mumbai', 'Girish Kulkarni', '+91 9811122255', '2024-07-12', 'Partial', 'Active'),
      ('STU2026004', 'EC-2024-008', 'Sneha', 'Gupta', 'sneha.g@student.college.edu', '+91 9123456704', 'Female', '2004-01-30', 'AB+', 'Electronics', 'B.Tech ECE', 4, '2025-2026', 'Plot 55, Shivaji Nagar, Thane', 'Prakash Gupta', '+91 9811122266', '2024-07-15', 'Pending', 'Active'),
      ('STU2026005', 'CS-2023-010', 'Kabir', 'Khan', 'kabir.khan@student.college.edu', '+91 9123456705', 'Male', '2003-05-18', 'O-', 'Computer Science', 'B.Tech CSE', 6, '2025-2026', 'A-301, Royal Heights, Bandra', 'Salman Khan', '+91 9811122277', '2023-07-08', 'Paid', 'Active'),
      ('STU2026006', 'ME-2024-020', 'Ishaan', 'Verma', 'ishaan.v@student.college.edu', '+91 9123456706', 'Male', '2004-09-12', 'B+', 'Mechanical', 'B.Tech ME', 2, '2025-2026', 'C-12, Orchid Park, Thane West', 'Rakesh Verma', '+91 9811122288', '2025-07-10', 'Paid', 'Active')
    `);
  }

  // Seed sample documents
  const [docCount] = await pool.query('SELECT COUNT(*) as count FROM student_documents');
  if (docCount[0].count === 0) {
    await pool.query(`
      INSERT INTO student_documents (student_id, document_name, document_type, file_path, file_name, file_size, mime_type, uploaded_by, verified) VALUES
      ('STU2026001', '10th Standard Passing Certificate', '10th Marksheet', 'sample-docs/10th_marksheet_aarav.pdf', 'aarav_10th_marksheet.pdf', 245000, 'application/pdf', 'Ramesh Verma (Clerk)', TRUE),
      ('STU2026001', '12th Standard HSC Marksheet', '12th Marksheet', 'sample-docs/12th_marksheet_aarav.pdf', 'aarav_12th_marksheet.pdf', 312000, 'application/pdf', 'Ramesh Verma (Clerk)', TRUE),
      ('STU2026001', 'Government ID Card (Aadhaar)', 'Aadhaar / ID Proof', 'sample-docs/aadhaar_aarav.pdf', 'aarav_aadhaar.pdf', 189000, 'application/pdf', 'Ramesh Verma (Clerk)', TRUE),
      ('STU2026002', '12th Higher Secondary Marksheet', '12th Marksheet', 'sample-docs/12th_marksheet_diya.pdf', 'diya_12th_marksheet.pdf', 280000, 'application/pdf', 'Ramesh Verma (Clerk)', TRUE),
      ('STU2026003', 'College Transfer Certificate', 'Transfer Certificate', 'sample-docs/tc_rohan.pdf', 'rohan_tc.pdf', 150000, 'application/pdf', 'Ramesh Verma (Clerk)', FALSE)
    `);
  }

  // Seed sample attendance
  const [attCount] = await pool.query('SELECT COUNT(*) as count FROM attendance');
  if (attCount[0].count === 0) {
    const today = new Date().toISOString().split('T')[0];
    await pool.query(`
      INSERT INTO attendance (student_id, date, status, subject, semester, marked_by) VALUES
      ('STU2026001', ?, 'Present', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
      ('STU2026002', ?, 'Present', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
      ('STU2026003', ?, 'Late', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
      ('STU2026004', ?, 'Absent', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
      ('STU2026005', ?, 'Present', 'Cloud Computing', 6, 'Dr. Vikramaditya Patil')
    `, [today, today, today, today, today]);
  }

  // Seed sample marks
  const [marksCount] = await pool.query('SELECT COUNT(*) as count FROM marks');
  if (marksCount[0].count === 0) {
    await pool.query(`
      INSERT INTO marks (student_id, subject, exam_type, max_marks, obtained_marks, semester, remarks) VALUES
      ('STU2026001', 'Database Management Systems', 'Mid Term', 100, 92.50, 4, 'Outstanding performance'),
      ('STU2026001', 'Web Technologies', 'Mid Term', 100, 88.00, 4, 'Very good design skills'),
      ('STU2026001', 'Computer Networks', 'Mid Term', 100, 85.00, 4, 'Good theoretical grasp'),
      ('STU2026002', 'Database Management Systems', 'Mid Term', 100, 95.00, 4, 'Top of class'),
      ('STU2026002', 'Web Technologies', 'Mid Term', 100, 91.00, 4, 'Excellent project execution'),
      ('STU2026003', 'Database Management Systems', 'Mid Term', 100, 78.50, 4, 'Consistent effort')
    `);
  }

  // Seed sample notices
  const [noticesCount] = await pool.query('SELECT COUNT(*) as count FROM notices');
  if (noticesCount[0].count === 0) {
    await pool.query(`
      INSERT INTO notices (title, content, category, posted_by, target_audience) VALUES
      ('Mid-Semester Examination Schedule Announced', 'The Mid-Semester exams for all 2nd, 4th, and 6th semester students will begin from the 10th of next month. Students must carry valid college ID cards.', 'Examination', 'Dr. Rajesh Sharma (Principal)', 'All'),
      ('Clerk Office Notice: Document Verification Deadline', 'All newly admitted students must submit certified copies of 10th/12th marksheets and transfer certificates to the Clerk office Counter 1 by Friday.', 'Administrative', 'Ramesh Verma (Senior Clerk)', 'Students'),
      ('Annual Tech Fest & Project Exhibition', 'Registration for Innovate2026 Hackathon and Technical Project showcase is now open. Faculty mentors are available for guidance.', 'Sports & Cultural', 'Prof. Ananya Sen', 'All')
    `);
  }

  // Seed sample fees
  const [feesCount] = await pool.query('SELECT COUNT(*) as count FROM fees');
  if (feesCount[0].count === 0) {
    await pool.query(`
      INSERT INTO fees (student_id, invoice_no, semester, total_amount, paid_amount, due_date, payment_date, payment_method, status) VALUES
      ('STU2026001', 'INV-2025-001', 4, 65000.00, 65000.00, '2025-08-30', '2025-08-20', 'Online/UPI', 'Paid'),
      ('STU2026002', 'INV-2025-002', 4, 65000.00, 65000.00, '2025-08-30', '2025-08-22', 'Bank Transfer', 'Paid'),
      ('STU2026003', 'INV-2025-003', 4, 65000.00, 35000.00, '2025-08-30', '2025-08-25', 'Online/UPI', 'Partial'),
      ('STU2026004', 'INV-2025-004', 4, 65000.00, 0.00, '2025-08-30', NULL, 'Cash', 'Pending')
    `);
  }
}

export function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initDB() first.');
  }
  return pool;
}
