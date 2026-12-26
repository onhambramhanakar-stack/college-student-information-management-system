import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Clerks from './pages/Clerks';
import IDCardStudio from './pages/IDCardStudio';
import StaffDirectory from './pages/StaffDirectory';
import DocumentUpload from './pages/DocumentUpload';
import Fees from './pages/Fees';
import UserManagement from './pages/UserManagement';
import PublicVerify from './pages/PublicVerify';
import DepartmentsCourses from './pages/DepartmentsCourses';
import ExcelExportCenter from './pages/ExcelExportCenter';

import IDCardModal from './components/IDCardModal';
import StudentDetailModal from './components/StudentDetailModal';
import AddStudentModal from './components/AddStudentModal';
import EditStudentModal from './components/EditStudentModal';
import AddStaffModal from './components/AddStaffModal';
import AddUserModal from './components/AddUserModal';
import UploadDocModal from './components/UploadDocModal';

function MainApp() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Modal states
  const [selectedStudentForID, setSelectedStudentForID] = useState(null);
  const [detailStudentId, setDetailStudentId] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffModalRole, setStaffModalRole] = useState('Teacher');
  const [showAddUser, setShowAddUser] = useState(false);
  const [uploadDocStudentId, setUploadDocStudentId] = useState(null);
  const [showUploadDoc, setShowUploadDoc] = useState(false);

  // Flexible URL parsing for QR verification across different mobile phone cameras and browsers
  const path = window.location.pathname || '';
  const search = window.location.search || '';
  const hash = window.location.hash || '';

  let verifyStudentId = null;

  if (path.includes('/verify')) {
    const match = path.match(/\/verify\/([^/?#]+)/i);
    if (match) verifyStudentId = decodeURIComponent(match[1]).trim();
  }

  if (!verifyStudentId && (search || hash)) {
    const searchParams = new URLSearchParams(search);
    const qId = searchParams.get('verify') || searchParams.get('id');
    if (qId) {
      verifyStudentId = qId.trim();
    } else {
      const hashMatch = hash.match(/\/verify\/([^/?#]+)/i);
      if (hashMatch) verifyStudentId = decodeURIComponent(hashMatch[1]).trim();
    }
  }

  if (verifyStudentId) {
    return (
      <PublicVerify
        studentId={verifyStudentId}
        onBack={() => {
          window.history.pushState({}, '', '/');
          window.location.href = '/';
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center text-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-sm font-semibold tracking-wide">Loading College Management System...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex overflow-hidden">
        {/* Role-adaptive Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(100vh-4.75rem)]">
          <div className="max-w-7xl mx-auto">
            
            {activeTab === 'dashboard' && (
              <Dashboard
                setActiveTab={setActiveTab}
                onOpenAddStudent={() => setShowAddStudent(true)}
                onOpenUploadDoc={() => {
                  setUploadDocStudentId('');
                  setShowUploadDoc(true);
                }}
                onOpenAddUser={() => setShowAddUser(true)}
              />
            )}

            {activeTab === 'users' && (
              <UserManagement
                onOpenAddUser={() => setShowAddUser(true)}
              />
            )}

            {activeTab === 'students' && (
              <Students
                onOpenIDCard={(stu) => setSelectedStudentForID(stu)}
                onOpenDetails={(id) => setDetailStudentId(id)}
                onOpenAddStudent={() => setShowAddStudent(true)}
                onOpenEditStudent={(stu) => setEditingStudent(stu)}
                onOpenUploadDoc={(id) => {
                  setUploadDocStudentId(id);
                  setShowUploadDoc(true);
                }}
              />
            )}

            {activeTab === 'departments' && (
              <DepartmentsCourses
                onOpenDetails={(id) => setDetailStudentId(id)}
                onOpenEditStudent={(stu) => setEditingStudent(stu)}
              />
            )}

            {activeTab === 'export' && (
              <ExcelExportCenter />
            )}

            {activeTab === 'idcards' && (
              <IDCardStudio
                onSelectStudent={(stu) => setSelectedStudentForID(stu)}
              />
            )}

            {activeTab === 'teachers' && (
              <Teachers
                onOpenAddTeacher={() => {
                  setStaffModalRole('Teacher');
                  setShowAddStaff(true);
                }}
              />
            )}

            {activeTab === 'clerks' && (
              <Clerks
                onOpenAddClerk={() => {
                  setStaffModalRole('Clerk');
                  setShowAddStaff(true);
                }}
              />
            )}

            {activeTab === 'staff' && (
              <Teachers
                onOpenAddTeacher={() => {
                  setStaffModalRole('Teacher');
                  setShowAddStaff(true);
                }}
              />
            )}

            {activeTab === 'documents' && (
              <DocumentUpload
                onOpenUploadDoc={(stuId) => {
                  setUploadDocStudentId(stuId || '');
                  setShowUploadDoc(true);
                }}
              />
            )}

            {activeTab === 'fees' && <Fees />}

          </div>
        </main>
      </div>

      {/* Global Modals */}
      {selectedStudentForID && (
        <IDCardModal
          student={selectedStudentForID}
          onClose={() => setSelectedStudentForID(null)}
        />
      )}

      {detailStudentId && (
        <StudentDetailModal
          studentId={detailStudentId}
          onClose={() => setDetailStudentId(null)}
          onOpenIDCard={(stu) => {
            setDetailStudentId(null);
            setSelectedStudentForID(stu);
          }}
        />
      )}

      {showAddStudent && (
        <AddStudentModal
          onClose={() => setShowAddStudent(false)}
          onSuccess={() => {
            setActiveTab('students');
          }}
        />
      )}

      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
          onSuccess={() => {
            setEditingStudent(null);
            setActiveTab('students');
          }}
        />
      )}

      {showAddStaff && (
        <AddStaffModal
          defaultRole={staffModalRole}
          onClose={() => setShowAddStaff(false)}
          onSuccess={() => {
            setActiveTab(staffModalRole === 'Clerk' ? 'clerks' : 'teachers');
          }}
        />
      )}

      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onSuccess={() => {
            setActiveTab('users');
          }}
        />
      )}

      {showUploadDoc && (
        <UploadDocModal
          defaultStudentId={uploadDocStudentId}
          onClose={() => setShowUploadDoc(false)}
          onSuccess={() => {
            setActiveTab('documents');
          }}
        />
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
