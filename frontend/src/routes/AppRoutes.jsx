import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import RoleBasedRoute from "./RoleBasedRoute";

import Login from "../pages/Auth/Login";
import Register from "../pages/Auth/Register";
import VerifyEmail from "../pages/Auth/VerifyEmail";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import ResetPassword from "../pages/Auth/ResetPassword";
import Home from "../pages/Home/Home";
import Jobs from "../pages/Applicant/Jobs/Jobs";
import JobDetails from "../pages/Applicant/Jobs/JobDetails";
import MyApplications from "../pages/Applicant/MyApplications";
import MainLayout from "../components/layout/MainLayout";
import ApplicantProfile from "../pages/Applicant/ApplicantProfile";
import ApplicantInterviews from "../pages/Applicant/ApplicantInterviews";
import ATSScore from "../pages/Applicant/ATSScore";
import CareerGuidance from "../pages/Applicant/CareerGuidance";
import RecruiterProfile from "../pages/Recruiter/RecruiterProfile";
import Companies from "../pages/Recruiter/Companies";
import RecruiterJobs from "../pages/Recruiter/RecruiterJobs";
import Applications from "../pages/Recruiter/Applications";
import RecruiterInterviews from "../pages/Recruiter/RecruiterInterviews";

const Page = ({ title }) => (
  <div className="min-h-screen flex items-center justify-center">
    <h1 className="text-3xl font-bold">{title}</h1>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <MainLayout>
            <Home />
          </MainLayout>
        }
      />
      <Route
        path="/jobs"
        element={
          <MainLayout>
            <Jobs />
          </MainLayout>
        }
      />
      <Route
        path="/jobs/:jobId"
        element={
          <MainLayout>
            <JobDetails />
          </MainLayout>
        }
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Authenticated applicant routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute allowedRoles={["applicant"]} />}>
          <Route
            path="/ats-score"
            element={
              <MainLayout>
                <ATSScore />
              </MainLayout>
            }
          />

          <Route
            path="/career-guidance"
            element={
              <MainLayout>
                <CareerGuidance />
              </MainLayout>
            }
          />

          <Route
            path="/applicant/profile"
            element={
              <MainLayout>
                <ApplicantProfile />
              </MainLayout>
            }
          />

          <Route
            path="/my-applications"
            element={
              <MainLayout>
                <MyApplications />
              </MainLayout>
            }
          />

          <Route
            path="/applicant/interviews"
            element={
              <MainLayout>
                <ApplicantInterviews />
              </MainLayout>
            }
          />
        </Route>
      </Route>

      {/* Authenticated recruiter routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute allowedRoles={["recruiter"]} />}>
          <Route
            path="/recruiter/dashboard"
            element={<Page title="Recruiter Dashboard" />}
          />

          <Route
            path="/recruiter/profile"
            element={
              <MainLayout>
                <RecruiterProfile />
              </MainLayout>
            }
          />

          <Route
            path="/recruiter/companies"
            element={
              <MainLayout>
                <Companies />
              </MainLayout>
            }
          />

          <Route
            path="/recruiter/jobs"
            element={
              <MainLayout>
                <RecruiterJobs />
              </MainLayout>
            }
          />

          <Route
            path="/recruiter/applications"
            element={
              <MainLayout>
                <Applications />
              </MainLayout>
            }
          />
        </Route>

        <Route
          path="/recruiter/interviews"
          element={
            <MainLayout>
              <RecruiterInterviews />
            </MainLayout>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Page title="404 - Page Not Found" />} />
    </Routes>
  );
};

export default AppRoutes;
