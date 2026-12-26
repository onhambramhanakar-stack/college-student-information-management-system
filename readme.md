# College of Management and Computer Science (CMCS)
## Student Information Management System (SIMS)

A responsive, high-performance web application designed for the **College of Management and Computer Science**. The system enables **clerks** and administrators to securely manage student admissions, maintain academic records, inspect department/course hierarchies, and export structured departmental Excel reports with dedicated course worksheets.

---

### Key System Capabilities

1. **Clerk Authentication & Portal Access**
   - Secure JWT-based authentication with session management and clear validation alerts.
   - Dedicated Clerk workspace with role-tailored navigation and fast 1-click test credentials.

2. **Clerk Dashboard**
   - Real-time institutional counters for **Total Students**, **Total Departments**, and **Total Courses**.
   - Direct 1-click quick access tools:
     - ➕ **Add Student** (Admission modal with dynamic course population)
     - 👥 **View Students** (Paginated searchable registry)
     - 🏛️ **Departments** (Department profiles & course offerings)
     - 📚 **Courses & Enrollments** (Course breakdown & enrolled student roster)
     - 📊 **Excel Export** (Multi-sheet Excel workbook generator)
   - Visual department cards showing student enrollment distribution.
   - Recent student admissions overview.

3. **Complete Student Management**
   - **Student Record Attributes**: Student ID, Roll Number, Full Name, Department, Course, Academic Year, Semester, Mobile Phone, Email, Residential Address, Admission Date, Gender, DOB, Blood Group, Guardian Name, Guardian Phone, Enrollment Status, and Fee Status.
   - **Interactive Registry**: Live search across Student ID, Roll No, Name, Mobile, and Email.
   - **Multi-Level Filters**:
     - Department (*Computer Science, Management Studies, Information Technology, Commerce & Finance*)
     - Course (*Dynamically filtered based on chosen department*)
     - Academic Year (*2026-2027, 2025-2026, 2024-2025*)
     - Semester (*Semester 1 through Semester 8*)
     - Enrollment Status (*Active / Inactive*)
   - **Pagination**: Configurable 5, 10, 20, or 50 records per page with Previous/Next controls and page indicators.
   - **Record Operations**:
     - 👁️ **View Details**: Full academic dossier, documents, and fee reconciliation.
     - ✏️ **Edit Student**: Prefilled modal with dynamic department-course syncing, saving directly to MySQL.
     - 🗑️ **Delete Student**: Secured deletion with explicit confirmation dialog protecting against accidental removal.
     - 🔄 **Status Toggle**: 1-click badge button to switch between Active and Inactive.

4. **Department and Course Directory**
   - Separate, categorized display of each college department:
     - **Department of Computer Science**: BCA, B.Sc. Computer Science, MCA, M.Sc. Computer Science
     - **Department of Management Studies**: BBA, MBA, BMS, Executive MBA
     - **Department of Information Technology**: B.Sc. Information Technology, M.Sc. Information Technology, PGDCA
     - **Department of Commerce & Finance**: B.Com (Computer Applications), M.Com (E-Commerce), B.Com (Banking & Insurance)
   - Selecting a course displays its enrolled students list.
   - Export single course or entire department to Excel directly from the department view.

5. **Multi-Sheet Departmental Excel Export (.xlsx)**
   - Exports native `.xlsx` workbooks using SheetJS (`xlsx`) with auto-calculated column widths.
   - **Separate Excel File per Department**:
     - Export all courses into a single multi-sheet workbook where **each course has its own dedicated worksheet tab** (plus a consolidated master roster).
     - Export an individual selected course.
   - **Filter Application**: Exports automatically apply the active Academic Year, Semester, and Status filters.
   - **Standardized Descriptive Filenames**:
     - e.g., `Computer_Science_2026-27.xlsx`
     - e.g., `Management_Studies_BBA_2026-27.xlsx`
     - e.g., `Information_Technology_Sem1_2026-27.xlsx`
   - **Data Privacy**: Strictly contains student academic and contact records; passwords, password hashes, and authentication tokens are strictly excluded.

---

### Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, SheetJS (`xlsx`), QRCode.react
- **Backend**: Node.js, Express.js (ES Modules), JWT, Multer, bcryptjs
- **Database**: MySQL / MariaDB (via `mysql2/promise` connection pool)

---

### Default Login Accounts

| Role | Username | Password | Access Privileges |
| :--- | :--- | :--- | :--- |
| **Clerk** | `clerk` | `admin123` | Student admissions, full CRUD, department/course views, Excel export |
| **Administrator** | `admin` | `admin123` | Full system access, staff account management, password resets |
| **Principal** | `principal` | `admin123` | Institutional overview, faculty rosters, reports |
| **Teacher** | `teacher` | `admin123` | Student directory & academic course view |

---

### Local Installation & Setup Instructions

#### 1. Prerequisites
- **Node.js** (v18.0 or higher)
- **MySQL Server** (Running locally on port 3306, e.g., via XAMPP, WampServer, or native MySQL Windows Service)

#### 2. Database Setup
The database and tables are created **automatically** on first backend run!
1. Start your local MySQL service (e.g., in XAMPP or Windows Services).
2. The backend connects to `localhost:3306`, creates database `college_sims_db` if it does not exist, creates all required tables (`departments`, `courses`, `students`, `users`, `staff`, `student_documents`, `fees`), and seeds initial sample records for all 4 departments.

To manually configure database credentials, check `backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=college_sims_db
DB_PORT=3306
JWT_SECRET=college_sims_super_secret_jwt_key_2026
```

#### 3. Backend Setup & Startup
```powershell
# Navigate to backend directory
cd backend

# Install dependencies (if not already installed)
npm install

# Start backend server
node server.js
```
*Backend runs on: `http://localhost:5000`*

#### 4. Frontend Setup & Startup
```powershell
# In a separate terminal, navigate to frontend directory
cd frontend

# Install dependencies (if not already installed)
npm install

# Start frontend development server
npm run dev
```
*Frontend runs on: `http://localhost:5173/`*

#### 5. Production Build
```powershell
cd frontend
npm run build
```
*Compiled static assets are saved to `frontend/dist` and automatically served by Express at `http://localhost:5000/`.*
