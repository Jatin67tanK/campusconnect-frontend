import { BrowserRouter, Routes, Route } from "react-router-dom";

/* ===== Layouts ===== */
import LoginLayout from "../Layout/LoginLayout";
import HodLayout from "../Layout/HodLayout";
import AdminLayout from "../Layout/AdminLayout";
import StudentLayout from "../Layout/StudentLayout";



/* ===== Public / Landing ===== */
import UniversityPortal from "../Landing/LandingPage";
import Signin from "../Utils/Signin";
import HelpCenter from "../Utils/HelpCenter";
import Privacy from "../Utils/Privacy";
import Terms from "../Utils/Terms";
import Support from "../Utils/Support";

/* ===== Auth ===== */
import StudentLogin from "../Auth/StudentLogin";
import FacultyLogin from "../Auth/FacultyLogin";
import HodLogin from "../Auth/HodLogin";
import AdminLogin from "../Auth/AdminLogin";

/* ===== HOD Pages ===== */
import Dashboard from "../Hod/Dashboard";
import AdminManagement from "../Hod/AdminManagement";
import Reports from "../Hod/Reports";


/* ===== Admin Pages ===== */
import AdminDashboard from "../Admin/AdminDashboard";
import FacultyManagement from "../Admin/FacultyManagement";
import SubjectManagement from "../Admin/SubjectManagement";
import NoticeManagement from "../Admin/NoticeManagement";
import ReportsManagement from "../Admin/Reports";
import FeedbackComplaints from "../Admin/Feedback";
import FeeManagement from "../Admin/FeeManagement";
import StudentManagement from "../Admin/StudentManagement";
import AcademicStructure from '../Admin/AcademicStructure';
import ClassManagement from '../Admin/ClassManagement';
/* ===== Faculty Pages ===== */
import FacultyLayout from "../Layout/FacultyLayout";
import FacultyDashboard from "../Faculty/Dashboard";
import Profile from "../Faculty/Profile";
import Subjects from "../Faculty/Subject";
import Attendance from "../Faculty/Attendance";
import Assignments from "../Faculty/Assignment";
import StudyMaterial from "../Faculty/StudyMaterial";
import Notice from "../Faculty/Notice";
import Timetable from "../Faculty/TimeTable";
import StudentDashboard from "../Student/Dashboard";
import StudentProfile from "../Student/Profile";
import StudentAttendance from "../Student/Attendance";
import StudentNotices from "../Student/Notice";
import StudentFees from "../Student/Fee";
import StudentAssignments from "../Student/Assignment";
import StudentResults from "../Student/Results";
import StudentTimetable from "../Student/TimeTable";
import StudentStudyMaterial from "../Student/StudyMaterial";
import StudentFeedback from "../Student/Feedback";
import FacultyDetails from "../Student/Faculty";
import PaymentReceipt from "../Student/Payment";
import HelpSupport from "../Student/Support";
import AboutCampusConnect from "../Student/Aboutus";
import PrivacyPolicy from "../Student/Privacy";
import TimetableManagement from "../Admin/TimetableManagement";
import AddTimeTable from "../Admin/AddTimeTable";
import EditTimeTable from "../Admin/EditTimeTable";
import DepartmentManagement from "../Admin/DepartmentManagement";
import AdminInternalMarks from "../Admin/AdminInternalMarks";
import StudentInternalMarks from "../Student/InternalMarks";
import MyTimetable from "../Student/MyTimetable";
import FacultyInternalMarks from "../Faculty/InternalMarks";
import HODInternalMarks from "../Hod/HODInternalMarks";
/* ===== Student Pages ===== */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC / LANDING ================= */}
        <Route element={<LoginLayout />}>
          <Route path="/" element={<UniversityPortal />} />

          <Route path="/signin" element={<Signin />} />

          <Route path="/student-login" element={<StudentLogin />} />
          <Route path="/faculty-login" element={<FacultyLogin />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/Hodlogin" element={<HodLogin />} />

          <Route path="/help-center" element={<HelpCenter />} />
          <Route path="/support" element={<Support />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
        </Route>

        {/* ================= HOD DASHBOARD ================= */}

        <Route path="/hod" element={<HodLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="adminmanagement" element={<AdminManagement />} />
          {/* <Route path="notices" element={<Notices />} /> */}
          <Route path="notices" element={<StudentNotices />} />
          <Route path="reports" element={<Reports />} />
          <Route path="internalmarks" element={<HODInternalMarks />} />
          
        </Route>
        {/* <Route path="/" element={<Dashboard />} /> */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="studentmanagement" element={<StudentManagement />} />
          <Route path="facultymanagement" element={<FacultyManagement />} />
          <Route path="subjectmanagement" element={<SubjectManagement />} />
          <Route path="noticemanagement" element={<NoticeManagement />} />

          <Route path="academic-structure" element={<AcademicStructure />} />
          <Route path="class-management" element={<ClassManagement />} />
          <Route path="reportsmanagement" element={<ReportsManagement />} />
          <Route path="feedback&complaints" element={<FeedbackComplaints />} />
          <Route path="feemanagement" element={<FeeManagement />} />
          <Route path="timetablemanagement" element={<TimetableManagement />} />
          <Route path="add-timetable" element={<AddTimeTable />} />
          <Route path="edit-timetable" element={<EditTimeTable />} />
          <Route path="department" element={<DepartmentManagement />} />
          <Route path="internalmarks" element={<AdminInternalMarks />} />
        </Route>

        <Route path="/faculty" element={<FacultyLayout />}>
          <Route index element={<FacultyDashboard />} />
          <Route path="dashboard" element={<FacultyDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="subject" element={<Subjects />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="assignment" element={<Assignments />} />
          <Route path="studymaterial" element={<StudyMaterial />} />
          <Route path="notice" element={<Notice />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="internalmarks" element={<FacultyInternalMarks />} />
        </Route>

        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="assignment" element={<StudentAssignments />} />
          <Route path="studymaterial" element={<StudentStudyMaterial />} />
          <Route path="notice" element={<StudentNotices />} />
          <Route path="timetable" element={<StudentTimetable />} />
          <Route path="feedback" element={<StudentFeedback />} />
          <Route path="faculty" element={<FacultyDetails />} />
          <Route path="payment" element={<PaymentReceipt />} />
          <Route path="support" element={<HelpSupport />} />
          <Route path="about" element={<AboutCampusConnect />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="internalmarks" element={<StudentInternalMarks />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}
