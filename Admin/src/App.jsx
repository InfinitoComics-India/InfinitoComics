import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Body from './components/Body';
import ProtectedRoute from './components/ProtectedRoute';
import CreateBlog from './Pages/Blogs/CreateBlog.jsx';
import User from './Pages/UserList/UserList';
import Home from './Pages/Home/home.jsx';
import FAQManager from './Pages/Faq/FaqManager';
import Login from "./Auth/login";
import Characters from './Pages/Characters/CharacterManager.jsx';
import Career from './Pages/career/career';
import Comic from './Pages/Comic/Comic.jsx';
import ChapterDashboard from './Pages/Comic/ChapterDashboard.jsx';
import PaperCreate from "./Pages/Research/PaperCreate";
import TimeLine from './Pages/TimeLine/timeline';
import ResearchManager from './Pages/Research/ResearchManager.jsx';
import ComicChap from './Pages/Comic/comicChapters.jsx';
import AdminManagement from './Pages/AdminManagement/AdminManagement.jsx';
import Unauthorized from './Pages/Unauthorized/Unauthorized.jsx';
import ContactQueries from './Pages/ContactQueries/ContactQueries.jsx';

// ── HR System imports ─────────────────────────────────────────
import EmployeeList from './Pages/HR/EmployeeList.jsx';
import HRDashboard from './Pages/HR/HRDashboard.jsx';
import EmployeeForm from './Pages/HR/EmployeeForm.jsx';
import EmployeeProfile from './Pages/HR/EmployeeProfile.jsx';
import NotificationsPage from './Pages/HR/Notifications.jsx';
import AuditLogPage from './Pages/HR/AuditLog.jsx';
import AttendanceManager from './Pages/HR/AttendanceManager.jsx';
import LeaveManagement from './Pages/HR/LeaveManagement.jsx';
import CompanyCalendar from './Pages/HR/CompanyCalendar.jsx';
import KanbanBoard from './Pages/HR/KanbanBoard.jsx';
import WorkAssignment from './Pages/HR/WorkAssignment.jsx';
import ProjectManager from './Pages/HR/ProjectManager.jsx';
import PerformanceDashboard from './Pages/HR/PerformanceDashboard.jsx';
import GoalTracker from './Pages/HR/GoalTracker.jsx';
import RecognitionWall from './Pages/HR/RecognitionWall.jsx';
import PayrollManager from './Pages/HR/PayrollManager.jsx';
import OnboardingManager from './Pages/HR/OnboardingManager.jsx';
import MeetingManager from './Pages/HR/MeetingManager.jsx';
import DocumentManager from './Pages/HR/DocumentManager.jsx';
import RecruitmentPipeline from './Pages/HR/RecruitmentPipeline.jsx';
import InternalChat from './Pages/HR/InternalChat.jsx';
import KnowledgeBase from './Pages/HR/KnowledgeBase.jsx';
import SelfServicePortal from './Pages/HR/SelfServicePortal.jsx';
import AIAssistant from './Pages/HR/AIAssistant.jsx';
import DailyWorkLog from './Pages/HR/DailyWorkLog.jsx';
import DirectMessages from './Pages/Messages/DirectMessages.jsx';
import EmployeePortal from './Pages/Employee/EmployeePortal.jsx';
import EmployeeDataExport from './Pages/HR/EmployeeDataExport.jsx';
import { isEmployee } from './Utils/auth.js';

// ── Shop imports ──────────────────────────────────────────────
import AllProducts from './Pages/Shop/AllProducts.jsx';
import ProductForm from './Pages/Shop/ProductForm.jsx';
import AllCategories from './Pages/Shop/AllCategories.jsx';
import CategoryForm from './Pages/Shop/CategoryForm.jsx';
import Inventory from './Pages/Shop/Inventory.jsx';
import AllOrders from './Pages/Shop/Orders/AllOrders.jsx';
import OrderDetail from './Pages/Shop/Orders/OrderDetail.jsx';
import AnalyticsDashboard from './Pages/Shop/Analytics/AnalyticsDashboard.jsx';
import MarketingDashboard from './Pages/Shop/Marketing/MarketingDashboard.jsx';
import ShopManagement from './Pages/Shop/ShopManagement.jsx';
import CompanyProfile from './Pages/Shop/CompanyProfile.jsx';
import UltimateKitManager from './Pages/Shop/UltimateKit/UltimateKitManager.jsx';

// Role constants
const SUPER = ["superadmin"];
const COMICS = ["superadmin", "comics_admin"];
const CHARS = ["superadmin", "character_admin"];
const RESEARCH = ["superadmin", "research_admin"];
const BLOG = ["superadmin", "blog_admin"];
const CAREER = ["superadmin", "career_admin"];
const ALL_AUTH = ["superadmin", "shop_admin", "employee", "comics_admin", "character_admin", "research_admin", "blog_admin", "career_admin"];

// ── HR Role constants ─────────────────────────────────────────
const HR = ["superadmin", "hr_manager"];
const HR_VIEW = ["superadmin", "hr_manager", "manager", "team_lead"];
const AUDIT = ["superadmin", "hr_manager"];
const EMP = ["employee", "superadmin"];

// ── Shop Role constants ───────────────────────────────────────
const SHOP = ["superadmin", "shop_admin", "employee", "admin", "comics_admin", "character_admin", "research_admin", "blog_admin", "career_admin", "manager", "team_lead"];

function App() {
  const basename = import.meta.env.MODE === 'production' ? '/admin' : '';

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/" element={<Body />}>

          {/* Dev redirect: If user visits /admin directly on localhost */}
          <Route path="/admin" element={<Navigate to="/" replace />} />
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          <Route path="/admin/employee-portal" element={<Navigate to="/employee-portal" replace />} />

          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Employee Portal — for employees only */}
          <Route path="/employee-portal" element={
            <ProtectedRoute allowedRoles={EMP}><EmployeePortal /></ProtectedRoute>
          } />

          {/* Dashboard — any logged-in admin */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={ALL_AUTH}><Home /></ProtectedRoute>
          } />

          {/* Comics */}
          <Route path="/comic" element={
            <ProtectedRoute allowedRoles={COMICS}><Comic /></ProtectedRoute>
          } />
          <Route path="/comic/:comicId/chapters" element={
            <ProtectedRoute allowedRoles={COMICS}><ChapterDashboard /></ProtectedRoute>
          } />
          <Route path="/chapters/:chapId/open" element={
            <ProtectedRoute allowedRoles={COMICS}><ChapterDashboard /></ProtectedRoute>
          } />
          <Route path="/chapters/:chapId/edit" element={
            <ProtectedRoute allowedRoles={COMICS}><ChapterDashboard /></ProtectedRoute>
          } />
          <Route path="/comicChap/:comicId/chapters" element={
            <ProtectedRoute allowedRoles={COMICS}><ComicChap /></ProtectedRoute>
          } />

          {/* Characters */}
          <Route path="/characters" element={
            <ProtectedRoute allowedRoles={CHARS}><Characters /></ProtectedRoute>
          } />

          {/* Research */}
          <Route path="/research" element={
            <ProtectedRoute allowedRoles={RESEARCH}><ResearchManager /></ProtectedRoute>
          } />
          <Route path="/research/create" element={
            <ProtectedRoute allowedRoles={RESEARCH}><PaperCreate /></ProtectedRoute>
          } />

          {/* Blog / FAQ / Timeline */}
          <Route path="/createblog" element={
            <ProtectedRoute allowedRoles={BLOG}><CreateBlog /></ProtectedRoute>
          } />
          <Route path="/createfaq" element={
            <ProtectedRoute allowedRoles={BLOG}><FAQManager /></ProtectedRoute>
          } />
          <Route path="/timeline" element={
            <ProtectedRoute allowedRoles={BLOG}><TimeLine /></ProtectedRoute>
          } />

          {/* Career */}
          <Route path="/career" element={
            <ProtectedRoute allowedRoles={CAREER}><Career /></ProtectedRoute>
          } />

          {/* Users — superadmin only */}
          <Route path="/users" element={
            <ProtectedRoute allowedRoles={SUPER}><User /></ProtectedRoute>
          } />

          {/* Admin Management — superadmin only */}
          <Route path="/admin-management" element={
            <ProtectedRoute allowedRoles={SUPER}><AdminManagement /></ProtectedRoute>
          } />

          {/* Contact Queries — superadmin only */}
          <Route path="/contact-queries" element={
            <ProtectedRoute allowedRoles={SUPER}><ContactQueries /></ProtectedRoute>
          } />

          {/* ── HR System ──────────────────────────────────── */}

          {/* HR Dashboard / landing */}
          <Route path="/hr" element={<Navigate to="/hr/employees" replace />} />

          {/* Employee Management */}
          <Route path="/hr/employees" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><EmployeeList /></ProtectedRoute>
          } />
          <Route path="/hr/employees/new" element={
            <ProtectedRoute allowedRoles={HR}><EmployeeForm /></ProtectedRoute>
          } />
          <Route path="/hr/employees/:id" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><EmployeeProfile /></ProtectedRoute>
          } />
          <Route path="/hr/employees/:id/edit" element={
            <ProtectedRoute allowedRoles={HR}><EmployeeForm /></ProtectedRoute>
          } />

          {/* Notifications — all admins */}
          <Route path="/hr/notifications" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><NotificationsPage /></ProtectedRoute>
          } />

          {/* Audit Log — HR + superadmin only */}
          <Route path="/hr/audit" element={
            <ProtectedRoute allowedRoles={AUDIT}><AuditLogPage /></ProtectedRoute>
          } />

          {/* ── HR Phase 2 ─────────────────────────────────── */}

          {/* Attendance */}
          <Route path="/hr/attendance" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><AttendanceManager /></ProtectedRoute>
          } />

          {/* Leave Management */}
          <Route path="/hr/leaves" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><LeaveManagement /></ProtectedRoute>
          } />

          {/* Company Calendar */}
          <Route path="/hr/calendar" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><CompanyCalendar /></ProtectedRoute>
          } />

          {/* ── HR Phase 3 ─────────────────────────────────── */}

          {/* Job Tracking — Kanban Board */}
          <Route path="/hr/tasks" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><KanbanBoard /></ProtectedRoute>
          } />

          {/* Work Assignment */}
          <Route path="/hr/assignments" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><WorkAssignment /></ProtectedRoute>
          } />

          {/* Project Management */}
          <Route path="/hr/projects" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><ProjectManager /></ProtectedRoute>
          } />

          {/* ── HR Phase 4 ─────────────────────────────────── */}
          <Route path="/hr/performance" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><PerformanceDashboard /></ProtectedRoute>
          } />
          <Route path="/hr/goals" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><GoalTracker /></ProtectedRoute>
          } />
          <Route path="/hr/recognition" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><RecognitionWall /></ProtectedRoute>
          } />

          {/* ── HR Phase 5 ─────────────────────────────────── */}
          <Route path="/hr/payroll" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><PayrollManager /></ProtectedRoute>
          } />
          <Route path="/hr/onboarding" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><OnboardingManager /></ProtectedRoute>
          } />
          <Route path="/hr/meetings" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><MeetingManager /></ProtectedRoute>
          } />
          <Route path="/hr/documents" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><DocumentManager /></ProtectedRoute>
          } />

          {/* ── HR Phase 6 ─────────────────────────────────── */}
          <Route path="/hr/recruitment" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><RecruitmentPipeline /></ProtectedRoute>
          } />
          <Route path="/hr/chat" element={
            <ProtectedRoute allowedRoles={[...HR_VIEW, "employee"]}><InternalChat /></ProtectedRoute>
          } />

          {/* ── HR Phase 7 ─────────────────────────────────── */}
          <Route path="/hr/wiki" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><KnowledgeBase /></ProtectedRoute>
          } />
          <Route path="/hr/self-service" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><SelfServicePortal /></ProtectedRoute>
          } />

          {/* ── HR Phase 8 ─────────────────────────────────── */}
          <Route path="/hr/ai" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><AIAssistant /></ProtectedRoute>
          } />
          <Route path="/hr/worklog" element={
            <ProtectedRoute allowedRoles={HR_VIEW}><DailyWorkLog /></ProtectedRoute>
          } />
          <Route path="/messages" element={
            <ProtectedRoute allowedRoles={[...HR_VIEW, "employee"]}><DirectMessages /></ProtectedRoute>
          } />

          {/* ── Shop System ────────────────────────────────── */}

          {/* Products Management */}
          <Route path="/shop/products" element={
            <ProtectedRoute allowedRoles={SHOP}><AllProducts /></ProtectedRoute>
          } />
          <Route path="/shop/products/new" element={
            <ProtectedRoute allowedRoles={SHOP}><ProductForm /></ProtectedRoute>
          } />
          <Route path="/shop/products/:id" element={
            <ProtectedRoute allowedRoles={SHOP}><ProductForm /></ProtectedRoute>
          } />

          {/* Categories Management */}
          <Route path="/shop/categories" element={
            <ProtectedRoute allowedRoles={SHOP}><AllCategories /></ProtectedRoute>
          } />
          <Route path="/shop/categories/new" element={
            <ProtectedRoute allowedRoles={SHOP}><CategoryForm /></ProtectedRoute>
          } />
          <Route path="/shop/categories/:id" element={
            <ProtectedRoute allowedRoles={SHOP}><CategoryForm /></ProtectedRoute>
          } />

          {/* Inventory Management */}
          <Route path="/shop/inventory" element={
            <ProtectedRoute allowedRoles={SHOP}><Inventory /></ProtectedRoute>
          } />

          {/* Orders Management */}
          <Route path="/shop/orders" element={
            <ProtectedRoute allowedRoles={SHOP}><AllOrders /></ProtectedRoute>
          } />
          <Route path="/shop/orders/:orderId" element={
            <ProtectedRoute allowedRoles={SHOP}><OrderDetail /></ProtectedRoute>
          } />

          {/* Section 3: Analytics & Reports */}
          <Route path="/shop/analytics" element={
            <ProtectedRoute allowedRoles={SHOP}><AnalyticsDashboard /></ProtectedRoute>
          } />
          <Route path="/shop/analytics/:subTab" element={
            <ProtectedRoute allowedRoles={SHOP}><AnalyticsDashboard /></ProtectedRoute>
          } />

          {/* Section 4: Marketing & Promotions */}
          <Route path="/shop/marketing" element={
            <ProtectedRoute allowedRoles={SHOP}><MarketingDashboard /></ProtectedRoute>
          } />
          <Route path="/shop/marketing/:subTab" element={
            <ProtectedRoute allowedRoles={SHOP}><MarketingDashboard /></ProtectedRoute>
          } />

          {/* Shop Staff Access Management (Super Admin only) */}
          <Route path="/shop/management" element={
            <ProtectedRoute allowedRoles={SUPER}><ShopManagement /></ProtectedRoute>
          } />

          {/* Company Profile (Legal, GST, Bank Details, etc.) */}
          <Route path="/shop/company-profile" element={
            <ProtectedRoute allowedRoles={SHOP}><CompanyProfile /></ProtectedRoute>
          } />

          {/* Section: Ultimate Kit Manager */}
          <Route path="/shop/ultimate-kit" element={
            <ProtectedRoute allowedRoles={SHOP}><UltimateKitManager /></ProtectedRoute>
          } />

          {/* Catch-all: redirect any unknown route to home */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
