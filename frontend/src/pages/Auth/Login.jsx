import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiArrowRight } from "react-icons/fi";

import AuthLayout from "./components/AuthLayout";
import PasswordInput from "./components/PasswordInput";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const { login, loading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      toast.success("Welcome to HireNest!");

      const defaultPath =
        data.user.role === "recruiter" ? "/recruiter/applications" : "/jobs";

      const requestedPath = location.state?.from?.pathname;

      const destination =
        data.user.role === "recruiter"
          ? "/recruiter/jobs"
          : requestedPath === "/ats-score" ||
              requestedPath === "/career-guidance"
            ? requestedPath
            : "/jobs";

      navigate(destination, { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Login failed",
      );
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your journey with HireNest."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Email address
          </label>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            autoComplete="email"
            className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-slate-700">
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              Forgot password?
            </Link>
          </div>

          <PasswordInput value={formData.password} onChange={handleChange} />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
          {!loading && <FiArrowRight />}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-indigo-600 font-semibold hover:underline"
        >
          Create account
        </Link>
      </div>
    </AuthLayout>
  );
};

export default Login;
