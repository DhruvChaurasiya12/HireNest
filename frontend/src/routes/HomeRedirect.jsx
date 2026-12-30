import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Home from "../pages/Home/Home";
import MainLayout from "../components/layout/MainLayout";

const HomeRedirect = () => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated && user?.role === "recruiter") {
    return <Navigate to="/recruiter/jobs" replace />;
  }

  return (
    <MainLayout>
      <Home />
    </MainLayout>
  );
};

export default HomeRedirect;
