// routes/routes.tsx
import { RouteObject } from "react-router-dom";
import Login from "../pages/PublicPages/Login/Login";
import Register from "../pages/PublicPages/Register/Register";
import ForgotPassword from "../pages/PublicPages/ForgotPassword/ForgotPassword";
import MainContent from "../layouts/PublicLayout/MainContent/MainContent";
import HomePage from "../pages/PublicPages/HomePage/HomePage";
import Translation from "../pages/PublicPages/Translation/Translation";
import ProfilePage from "../pages/PublicPages/ProfilePage/ProfilePage";
import TeacherContent from "../layouts/TeacherLayout/TeacherContent/TeacherContent";
import ForumPage from "../pages/PublicPages/Forum/ForumPage";
import AllNotifications from "../pages/PublicPages/Notification/AllNotifications";

import QuestionBank from "../pages/TeacherPages/Assignment/QuestionBank/QuestionBank";
import AllTab from "../pages/TeacherPages/Assignment/AllTab";
import ExamManagement from "../pages/TeacherPages/Assignment/ExamManagement/ExamManagement";
import Students from "../pages/TeacherPages/Students/Students";
import LearnerContent from "../layouts/LearnerLayout/LearnerContent/LearnerContent";
import LearnerCalendar from "../pages/LearnerPages/LearnerCalendar/LearnerCalendar";
import LearnerExams from "../pages/LearnerPages/LearnerExams/LearnerExams";
import UpcomingExams from "../pages/LearnerPages/LearnerExams/UpcomingExams";
import ExamDetail from "../pages/LearnerPages/ExamDetail/ExamDetail";
import TakeExam from "../pages/LearnerPages/TakeExam/TakeExam";
import ExamResults from "../pages/LearnerPages/LearnerExams/ExamResults";

import Notebook from "../pages/PublicPages/Notebook/Notebook";
import NotebookDetail from "../pages/PublicPages/NotebookDetail/NotebookDetail";
import AdminContent from "../layouts/AdminLayout/AdminContent/AdminContent";
import Dashboard from "../pages/AdminPages/Dashboard/Dashboard";
import LearnerManage from "../pages/AdminPages/LearnerManage/LearnerManage";
import TeacherManage from "../pages/AdminPages/TeacherManage/TeacherManage";
import PaymentManage from "../pages/AdminPages/PaymentManage/PaymentManage";
import RequestPaymentManage from "../pages/AdminPages/PaymentManage/RequestPaymentManage";

import ProtectedRoute from "./ProtectRoute";
import { Role } from "../constants/roles";
import PackagesTeacher from "../pages/TeacherPages/PackagesTeacher/PackageTeacher";
import RoomGrid from "../pages/TeacherPages/Students/RoomGrid/RoomGrid";
import LearnerRoomGrid from "../pages/LearnerPages/LearnerRoom/Room/LearnerRoomGrid";
import LearnerRooms from "../pages/LearnerPages/LearnerRoom/Rooms";
import NotebookDetailPage from "../pages/PublicPages/ExploreDetail/ExploreDetail";
import BecomeTeacher from "../pages/PublicPages/BecomeTeacher/BecomeTeacher";
import DetailExamResult from "../pages/TeacherPages/Students/Result/DetailExamResult";
import ViewDetailTeacher from "../pages/PublicPages/ViewDetailTeacher/ViewDetailTeacher";
import WalletTeacher from "../pages/TeacherPages/WalletTeacher/WalletTeacher";
import LearnerExamDetailResult from "../pages/LearnerPages/LearnerRoom/Result/LearnerExamDetailResult";
import WalletLearner from "../pages/LearnerPages/Wallet/Wallet";
import TransactionStatusPage from "../pages/LearnerPages/StatusPayment/CheckStatusPayment";
import HolidayManage from "../pages/AdminPages/HolidayManage/HolidayManage";
import HistoryCourse from "../pages/AdminPages/HistoryCourses/HistoryCourses";
import Reading from "../pages/PublicPages/Reading/Reading";
import ProfileTeacher from "../pages/TeacherPages/ProfileTeacher/ProfileTeacher";
import TeacherCalendar from "../pages/TeacherPages/Schedule/TeacherCalendar";
import { OnlineRoom } from "../pages/PublicPages/OnlineRoom/OnlineRoom";

const routesMain: RouteObject[] = [
  {
    path: "/",
    element: <MainContent />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "teachers/:id", element: <ViewDetailTeacher /> },
      { path: "register", element: <Register /> },
      { path: "login", element: <Login /> },
      { path: "translation", element: <Translation /> },
      { path: "reading", element: <Reading /> },
      { path: "user-profile", element: <ProfilePage /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "community", element: <ForumPage /> },
      { path: "meeting", element: <OnlineRoom /> },
      { path: "flashcards", element: <Notebook /> },
      { path: "flashcards/:notebookId", element: <NotebookDetail /> },
      { path: "flashcards/explore/:keyword", element: <NotebookDetailPage /> },
      { path: "become-teacher", element: <BecomeTeacher /> },
      { path: "wallet-learner", element: <WalletLearner /> },
      { path: "bill-payments", element: <TransactionStatusPage /> },
      { path: "notifications", element: <AllNotifications /> },
    ],
  },
];

const routesTeacher: RouteObject[] = [
  {
    path: "/",
    element: (
      <ProtectedRoute roles={[Role.TEACHER, Role.ADMIN]}>
        <TeacherContent />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <ProfileTeacher /> },
      { path: "profile", element: <ProfileTeacher /> },
      { path: "students", element: <Students /> },
      { path: "wallet", element: <WalletTeacher /> },
      { path: "students/results/:submissionId", element: <DetailExamResult /> }, // Add this direct route
      { path: "packages", element: <PackagesTeacher /> },
      { path: "schedules/:userId", element: <TeacherCalendar /> },
      {
        path: "students",
        element: <Students />,
        children: [
          { index: true, element: <RoomGrid /> },
          { path: ":roomId", element: <RoomGrid /> },
        ],
      },
      {
        path: "assignments",
        element: <AllTab />,
        children: [
          { path: "question-bank", element: <QuestionBank /> },
          { path: "exam-management", element: <ExamManagement /> },
          { index: true, element: <QuestionBank /> },
        ],
      },
    ],
  },
];

const routesLearner: RouteObject[] = [
  {
    path: "/",
    element: (
      <ProtectedRoute roles={[Role.LEARNER, Role.ADMIN]}>
        <LearnerContent />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <LearnerCalendar /> },
      { path: "calendar/:userId", element: <LearnerCalendar /> },
      { path: "results/:submissionId", element: <LearnerExamDetailResult /> },
      {
        path: "class-rooms",
        element: <LearnerRooms />,
        children: [
          { index: true, element: <LearnerRoomGrid /> },
          { path: ":roomId", element: <LearnerRoomGrid /> },
        ],
      },
      {
        path: "exams",
        element: <LearnerExams />,
        children: [
          { path: "take-exam/:examId", element: <ExamDetail /> },
          { path: "take-exam/:examId/start", element: <TakeExam /> },
          { path: "take-exam/:examId/results", element: <ExamResults /> },
          { path: "upcoming", element: <UpcomingExams /> },
          { index: true, element: <UpcomingExams /> },
        ],
      },
    ],
  },
];

const routesAdmin: RouteObject[] = [
  {
    path: "/",
    element: (
      <ProtectedRoute roles={[Role.ADMIN]}>
        <AdminContent />
      </ProtectedRoute>
    ),
    children: [
      { index: true, path: "dashboard", element: <Dashboard /> },
      { path: "learner-management", element: <LearnerManage /> },
      { path: "teacher-management", element: <TeacherManage /> },
      { path: "payment-management", element: <PaymentManage /> },
      { path: "request-payment-management", element: <RequestPaymentManage /> },
      { path: "holiday-management", element: <HolidayManage /> },
      { path: "history-course", element: <HistoryCourse /> },
    ],
  },
];

export { routesMain, routesTeacher, routesAdmin, routesLearner };
