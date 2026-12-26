-- ====================================================================
-- College Student Information Management System (SIMS)
-- Database Schema & Comprehensive Demo Data for XAMPP MySQL
-- Compatible with: MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+ (XAMPP default)
-- Host: localhost:3306 | Database: college_sims_db
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `college_sims_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `college_sims_db`;

-- --------------------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `notices`;
DROP TABLE IF EXISTS `fees`;
DROP TABLE IF EXISTS `marks`;
DROP TABLE IF EXISTS `attendance`;
DROP TABLE IF EXISTS `student_documents`;
DROP TABLE IF EXISTS `staff`;
DROP TABLE IF EXISTS `students`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `role` ENUM('admin', 'principal', 'teacher', 'clerk') NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `department` VARCHAR(50) DEFAULT 'General Administration',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `students`
-- --------------------------------------------------------------------
CREATE TABLE `students` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(30) NOT NULL UNIQUE,
  `roll_no` VARCHAR(30) NOT NULL UNIQUE,
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `gender` ENUM('Male', 'Female', 'Other') DEFAULT 'Male',
  `dob` DATE DEFAULT NULL,
  `blood_group` VARCHAR(10) DEFAULT 'B+',
  `department` VARCHAR(50) NOT NULL,
  `course` VARCHAR(50) NOT NULL,
  `semester` INT DEFAULT 1,
  `academic_year` VARCHAR(20) DEFAULT '2025-2026',
  `address` TEXT DEFAULT NULL,
  `guardian_name` VARCHAR(100) DEFAULT NULL,
  `guardian_phone` VARCHAR(20) DEFAULT NULL,
  `admission_date` DATE DEFAULT NULL,
  `photo_url` VARCHAR(255) DEFAULT NULL,
  `fee_status` ENUM('Paid', 'Partial', 'Pending') DEFAULT 'Pending',
  `status` ENUM('Active', 'Inactive', 'Graduated', 'Suspended') DEFAULT 'Active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_dept_sem` (`department`, `semester`),
  INDEX `idx_roll` (`roll_no`),
  INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `staff`
-- --------------------------------------------------------------------
CREATE TABLE `staff` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `staff_id` VARCHAR(30) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `role` ENUM('Principal', 'Teacher', 'Clerk', 'Admin', 'Staff') NOT NULL,
  `department` VARCHAR(50) DEFAULT NULL,
  `designation` VARCHAR(100) DEFAULT NULL,
  `qualification` VARCHAR(100) DEFAULT NULL,
  `joining_date` DATE DEFAULT NULL,
  `office_room` VARCHAR(50) DEFAULT NULL,
  `specialization` VARCHAR(150) DEFAULT NULL,
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Active', 'On Leave', 'Resigned') DEFAULT 'Active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_staff_role` (`role`),
  INDEX `idx_staff_dept` (`department`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `student_documents`
-- --------------------------------------------------------------------
CREATE TABLE `student_documents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(30) NOT NULL,
  `document_name` VARCHAR(120) NOT NULL,
  `document_type` ENUM('10th Marksheet', '12th Marksheet', 'Aadhaar / ID Proof', 'Transfer Certificate', 'Caste Certificate', 'Passport Photo', 'Migration Certificate', 'Entrance Exam Score Card', 'Other') NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `file_size` INT DEFAULT 0,
  `mime_type` VARCHAR(100) DEFAULT 'application/pdf',
  `uploaded_by` VARCHAR(100) DEFAULT 'Clerk Office',
  `verified` TINYINT(1) DEFAULT 0,
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_doc_student` (`student_id`),
  INDEX `idx_doc_type` (`document_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `attendance`
-- --------------------------------------------------------------------
CREATE TABLE `attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(30) NOT NULL,
  `date` DATE NOT NULL,
  `status` ENUM('Present', 'Absent', 'Late', 'Excused') NOT NULL DEFAULT 'Present',
  `subject` VARCHAR(100) DEFAULT NULL,
  `semester` INT DEFAULT 1,
  `marked_by` VARCHAR(100) DEFAULT 'Faculty',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_att_stu_date` (`student_id`, `date`),
  INDEX `idx_att_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `marks`
-- --------------------------------------------------------------------
CREATE TABLE `marks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(30) NOT NULL,
  `subject` VARCHAR(100) NOT NULL,
  `exam_type` ENUM('Internal 1', 'Internal 2', 'Mid Term', 'Final Semester', 'Practical') NOT NULL,
  `max_marks` INT NOT NULL DEFAULT 100,
  `obtained_marks` DECIMAL(5,2) NOT NULL,
  `semester` INT DEFAULT 1,
  `academic_year` VARCHAR(20) DEFAULT '2025-2026',
  `remarks` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_marks_student` (`student_id`),
  INDEX `idx_marks_subject` (`subject`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `fees`
-- --------------------------------------------------------------------
CREATE TABLE `fees` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` VARCHAR(30) NOT NULL,
  `invoice_no` VARCHAR(50) NOT NULL UNIQUE,
  `semester` INT DEFAULT 1,
  `total_amount` DECIMAL(10,2) NOT NULL,
  `paid_amount` DECIMAL(10,2) NOT NULL,
  `due_date` DATE DEFAULT NULL,
  `payment_date` DATE DEFAULT NULL,
  `payment_method` ENUM('Cash', 'Online/UPI', 'Cheque', 'Bank Transfer') DEFAULT 'Online/UPI',
  `status` ENUM('Paid', 'Partial', 'Pending') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_fees_student` (`student_id`),
  INDEX `idx_fees_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- Table structure for table `notices`
-- --------------------------------------------------------------------
CREATE TABLE `notices` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `content` TEXT NOT NULL,
  `category` ENUM('Academic', 'Examination', 'Holiday', 'Sports & Cultural', 'Administrative') DEFAULT 'Academic',
  `posted_by` VARCHAR(100) DEFAULT 'Principal Office',
  `target_audience` ENUM('All', 'Students', 'Faculty', 'Clerks') DEFAULT 'All',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- SEED DATA (Default passwords are 'admin123')
-- ====================================================================

-- Users
INSERT INTO `users` (`id`, `username`, `password`, `name`, `email`, `role`, `phone`, `department`) VALUES
(1, 'admin', '$2b$10$wT9tD00u6k9tN6xJm.bF2OQkR4L15u2yIuLpQ4m1kL.YQ2cE8Yj/G', 'System Administrator', 'admin@mit.edu.in', 'admin', '+91 9820011223', 'Central Administration'),
(2, 'principal', '$2b$10$wT9tD00u6k9tN6xJm.bF2OQkR4L15u2yIuLpQ4m1kL.YQ2cE8Yj/G', 'Dr. Rajeshwar Sharma', 'principal@mit.edu.in', 'principal', '+91 9820022334', 'Office of the Principal'),
(3, 'teacher', '$2b$10$wT9tD00u6k9tN6xJm.bF2OQkR4L15u2yIuLpQ4m1kL.YQ2cE8Yj/G', 'Prof. Ananya Sen', 'ananya.sen@mit.edu.in', 'teacher', '+91 9820033445', 'Computer Science & Engg'),
(4, 'clerk', '$2b$10$wT9tD00u6k9tN6xJm.bF2OQkR4L15u2yIuLpQ4m1kL.YQ2cE8Yj/G', 'Ramesh Verma', 'ramesh.verma@mit.edu.in', 'clerk', '+91 9820044556', 'Student Records & Admissions');

-- Staff Members Directory
INSERT INTO `staff` (`id`, `staff_id`, `name`, `email`, `phone`, `role`, `department`, `designation`, `qualification`, `joining_date`, `office_room`, `specialization`) VALUES
(1, 'PRN001', 'Dr. Rajeshwar Sharma', 'principal@mit.edu.in', '+91 9820022334', 'Principal', 'Office of the Principal', 'Principal & Professor', 'Ph.D. in Computer Engg, Post-Doc (IIT Bombay)', '2014-06-15', 'Main Heritage Block, R-101', 'Institutional Governance, Distributed Computing'),
(2, 'TCH101', 'Prof. Ananya Sen', 'ananya.sen@mit.edu.in', '+91 9820033445', 'Teacher', 'Computer Science & Engg', 'Head of Department & Associate Professor', 'M.Tech, Ph.D. (Comp Sci), B.E.', '2017-08-01', 'CS Block, Room 204', 'Database Management Systems, Cloud Infrastructure'),
(3, 'TCH102', 'Dr. Vikramaditya Patil', 'vikram.patil@mit.edu.in', '+91 9820055667', 'Teacher', 'Computer Science & Engg', 'Associate Professor', 'Ph.D. (AI & Robotics), M.Tech CSE', '2019-01-10', 'CS Block, Room 208', 'Artificial Intelligence, Machine Learning, Deep Neural Networks'),
(4, 'TCH103', 'Prof. Sunita Deshmukh', 'sunita.d@mit.edu.in', '+91 9820066778', 'Teacher', 'Information Technology', 'Head of Department & Professor', 'Ph.D. (Cyber Security), M.Tech IT', '2015-03-20', 'IT Complex, Room 301', 'Information & Network Security, Cryptography, Blockchain'),
(5, 'TCH104', 'Prof. Amit K. Joshi', 'amit.joshi@mit.edu.in', '+91 9820077889', 'Teacher', 'Electronics & Telecom', 'Assistant Professor Grade-I', 'M.Tech (VLSI & Embedded Systems)', '2020-07-15', 'ECE Block, Room 112', 'Embedded Systems, IoT, Microcontroller Architecture'),
(6, 'TCH105', 'Dr. Meera Nambiar', 'meera.n@mit.edu.in', '+91 9820088990', 'Teacher', 'Mechanical Engineering', 'Associate Professor', 'Ph.D. (Thermal Engg), M.Tech', '2018-11-05', 'Workshop Wing, Room 004', 'Fluid Dynamics, Thermodynamics & Renewable Energy'),
(7, 'CLK201', 'Ramesh Verma', 'ramesh.verma@mit.edu.in', '+91 9820044556', 'Clerk', 'Student Records & Admissions', 'Senior Registrar & Admission Clerk', 'B.Com, Diploma in Secretarial Practice', '2016-09-01', 'Admin Counter #1, Ground Floor', 'Student Enrollment, Identity Cards & Document Verification'),
(8, 'CLK202', 'Pooja Deshmukh', 'pooja.d@mit.edu.in', '+91 9820099001', 'Clerk', 'Accounts Section', 'Head Cashier & Fee Accounts Clerk', 'M.Com, Certified Tally ERP Specialist', '2020-02-15', 'Fee Counter #3, Admin Block', 'Fee Reconciliation, Receipts & Scholarship Auditing');

-- Students Records
INSERT INTO `students` (`id`, `student_id`, `roll_no`, `first_name`, `last_name`, `email`, `phone`, `gender`, `dob`, `blood_group`, `department`, `course`, `semester`, `academic_year`, `address`, `guardian_name`, `guardian_phone`, `admission_date`, `photo_url`, `fee_status`, `status`) VALUES
(1, 'STU2024001', '2024BCS001', 'Aarav', 'Mehta', 'aarav.mehta@student.mit.edu.in', '+91 9123456701', 'Male', '2004-03-15', 'O+', 'Computer Science & Engg', 'B.Tech CSE', 4, '2025-2026', 'Flat 402, Green Valley Apartments, Andheri East, Mumbai 400069', 'Sanjay Mehta', '+91 9811122233', '2024-07-10', '/uploads/photos/photo_aarav.jpg', 'Paid', 'Active'),
(2, 'STU2024002', '2024BCS002', 'Diya', 'Nair', 'diya.nair@student.mit.edu.in', '+91 9123456702', 'Female', '2004-07-22', 'A+', 'Computer Science & Engg', 'B.Tech CSE', 4, '2025-2026', 'Villa 12, Palm Residency, Model Colony, Pune 411016', 'Murali Nair', '+91 9811122244', '2024-07-11', '/uploads/photos/photo_diya.jpg', 'Paid', 'Active'),
(3, 'STU2024015', '2024BIT015', 'Rohan', 'Kulkarni', 'rohan.k@student.mit.edu.in', '+91 9123456703', 'Male', '2003-11-05', 'B+', 'Information Technology', 'B.Tech IT', 4, '2025-2026', 'B-304, Neelkanth Heights, Sector 14, Vashi, Navi Mumbai 400703', 'Girish Kulkarni', '+91 9811122255', '2024-07-12', '/uploads/photos/photo_rohan.jpg', 'Partial', 'Active'),
(4, 'STU2024028', '2024BEC008', 'Sneha', 'Gupta', 'sneha.g@student.mit.edu.in', '+91 9123456704', 'Female', '2004-01-30', 'AB+', 'Electronics & Telecom', 'B.Tech ECE', 4, '2025-2026', 'Plot 55, Shivaji Nagar, Naupada, Thane West 400602', 'Prakash Gupta', '+91 9811122266', '2024-07-15', '/uploads/photos/photo_sneha.jpg', 'Pending', 'Active'),
(5, 'STU2023010', '2023BCS010', 'Kabir', 'Khan', 'kabir.khan@student.mit.edu.in', '+91 9123456705', 'Male', '2003-05-18', 'O-', 'Computer Science & Engg', 'B.Tech CSE', 6, '2025-2026', 'A-301, Royal Heights, Bandra West, Mumbai 400050', 'Dr. Salman Khan', '+91 9811122277', '2023-07-08', '/uploads/photos/photo_kabir.jpg', 'Paid', 'Active'),
(6, 'STU2025004', '2025BME004', 'Ishaan', 'Verma', 'ishaan.v@student.mit.edu.in', '+91 9123456706', 'Male', '2005-09-12', 'B+', 'Mechanical Engineering', 'B.Tech ME', 2, '2025-2026', 'C-12, Orchid Park, Ghodbunder Road, Thane 400607', 'Rakesh Verma', '+91 9811122288', '2025-07-10', '/uploads/photos/photo_ishaan.jpg', 'Paid', 'Active');

-- Uploaded Student Documents (Clerk Document Management)
INSERT INTO `student_documents` (`id`, `student_id`, `document_name`, `document_type`, `file_path`, `file_name`, `file_size`, `mime_type`, `uploaded_by`, `verified`) VALUES
(1, 'STU2024001', 'SSC 10th Standard Board Marksheet', '10th Marksheet', '/uploads/documents/sample-docs/10th_marksheet_aarav.pdf', 'aarav_10th_marksheet.pdf', 245760, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 1),
(2, 'STU2024001', 'HSC 12th Standard Science Marksheet', '12th Marksheet', '/uploads/documents/sample-docs/12th_marksheet_aarav.pdf', 'aarav_12th_marksheet.pdf', 312320, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 1),
(3, 'STU2024001', 'Government Identity Proof (Aadhaar Card)', 'Aadhaar / ID Proof', '/uploads/documents/sample-docs/aadhaar_aarav.pdf', 'aarav_aadhaar.pdf', 189440, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 1),
(4, 'STU2024002', '12th HSC Marksheet & Passing Certificate', '12th Marksheet', '/uploads/documents/sample-docs/12th_marksheet_diya.pdf', 'diya_12th_marksheet.pdf', 280576, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 1),
(5, 'STU2024015', 'Original College Leaving & Transfer Certificate', 'Transfer Certificate', '/uploads/documents/sample-docs/tc_rohan.pdf', 'rohan_tc.pdf', 153600, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 0),
(6, 'STU2024028', 'JEE Main Entrance Examination Score Card', 'Entrance Exam Score Card', '/uploads/documents/sample-docs/10th_marksheet_aarav.pdf', 'sneha_jee_score.pdf', 215040, 'application/pdf', 'Ramesh Verma (Senior Clerk)', 0);

-- Attendance Records
INSERT INTO `attendance` (`student_id`, `date`, `status`, `subject`, `semester`, `marked_by`) VALUES
('STU2024001', CURDATE(), 'Present', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
('STU2024002', CURDATE(), 'Present', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
('STU2024015', CURDATE(), 'Late', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
('STU2024028', CURDATE(), 'Absent', 'Database Management Systems', 4, 'Prof. Ananya Sen'),
('STU2023010', CURDATE(), 'Present', 'Distributed Cloud Computing', 6, 'Dr. Vikramaditya Patil'),
('STU2025004', CURDATE(), 'Present', 'Engineering Thermodynamics', 2, 'Dr. Meera Nambiar');

-- Marks and Academic Evaluations
INSERT INTO `marks` (`student_id`, `subject`, `exam_type`, `max_marks`, `obtained_marks`, `semester`, `academic_year`, `remarks`) VALUES
('STU2024001', 'Database Management Systems', 'Mid Term', 100, 92.50, 4, '2025-2026', 'Excellent grasp of relational schemas & normalization'),
('STU2024001', 'Operating Systems & Concurrency', 'Mid Term', 100, 88.00, 4, '2025-2026', 'Strong analytical understanding of process scheduling'),
('STU2024001', 'Computer Networks & TCP/IP', 'Mid Term', 100, 85.50, 4, '2025-2026', 'Good theoretical and practical packet analysis skills'),
('STU2024002', 'Database Management Systems', 'Mid Term', 100, 96.00, 4, '2025-2026', 'Department topper in Mid-Term exam'),
('STU2024002', 'Operating Systems & Concurrency', 'Mid Term', 100, 91.50, 4, '2025-2026', 'Superb performance in memory management questions'),
('STU2024015', 'Database Management Systems', 'Mid Term', 100, 78.50, 4, '2025-2026', 'Consistent progress, needs more practice in SQL subqueries'),
('STU2023010', 'Distributed Cloud Computing', 'Final Semester', 100, 89.00, 6, '2025-2026', 'Successfully deployed microservices cluster in lab');

-- Student Fees and Invoicing (Clerk Billing Counter)
INSERT INTO `fees` (`student_id`, `invoice_no`, `semester`, `total_amount`, `paid_amount`, `due_date`, `payment_date`, `payment_method`, `status`) VALUES
('STU2024001', 'INV-2025-001', 4, 75000.00, 75000.00, '2025-08-30', '2025-08-20', 'Online/UPI', 'Paid'),
('STU2024002', 'INV-2025-002', 4, 75000.00, 75000.00, '2025-08-30', '2025-08-22', 'Bank Transfer', 'Paid'),
('STU2024015', 'INV-2025-003', 4, 75000.00, 40000.00, '2025-08-30', '2025-08-25', 'Online/UPI', 'Partial'),
('STU2024028', 'INV-2025-004', 4, 75000.00, 0.00, '2025-08-30', NULL, 'Cash', 'Pending'),
('STU2023010', 'INV-2025-005', 6, 75000.00, 75000.00, '2025-08-30', '2025-08-18', 'Online/UPI', 'Paid'),
('STU2025004', 'INV-2025-006', 2, 80000.00, 80000.00, '2025-08-30', '2025-08-28', 'Cheque', 'Paid');

-- Campus Circulars & Official Notices
INSERT INTO `notices` (`title`, `content`, `category`, `posted_by`, `target_audience`) VALUES
('Mid-Semester Theory & Practical Examination Schedule (Term II)', 'All enrolled undergraduate students (Semesters 2, 4, 6) are hereby notified that the Mid-Semester Examination will commence from 15th October. Strict adherence to the exam hall dress code and mandatory display of verified Student ID Cards with scannable QR is required.', 'Examination', 'Dr. Rajeshwar Sharma (Principal)', 'All'),
('Mandatory Document Submission Notice: Clerk Admission Counter 1', 'Students who took admission under quota or lateral entry must submit hardcopies of verified 10th, 12th, and Transfer Certificates to Shri Ramesh Verma at Admission Counter #1 before the 30th of this month for board enrollment registration.', 'Administrative', 'Ramesh Verma (Senior Registrar)', 'Students'),
('Annual National Technical Symposium & Hackathon - Innovate2026', 'Registrations are invited for the upcoming IEEE & CSI sponsored 36-hour National Hackathon. Interested student teams should register through their departmental faculty mentors by end of the week.', 'Sports & Cultural', 'Prof. Ananya Sen (HOD CS)', 'All');

-- End of SQL Dump
