import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiUser, FiBriefcase } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";

import AuthLayout from "./components/AuthLayout";
import PasswordInput from "./components/PasswordInput";
import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  // Inside Register component
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: searchParams.get("role") === "recruiter" ? "recruiter" : "applicant",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      return toast.error("Password must contain at least 8 characters");
    }

    try {
      const data = await register(formData);

      toast.success(data.message || "Registration successful!");

      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || "Registration failed",
      );
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join HireNest and take the next step in your career."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Full Name
          </label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Email Address
          </label>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Password
          </label>

          <PasswordInput
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
          />
        </div>

        {/* Role selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            I want to join as
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: "applicant" })}
              className={`p-4 rounded-xl border text-left transition ${
                formData.role === "applicant"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <FiUser size={22} className="mb-2" />
              <p className="font-semibold text-sm">Applicant</p>
              <p className="text-xs mt-1 opacity-70">Find your next job</p>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, role: "recruiter" })}
              className={`p-4 rounded-xl border text-left transition ${
                formData.role === "recruiter"
                  ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <FiBriefcase size={22} className="mb-2" />
              <p className="font-semibold text-sm">Recruiter</p>
              <p className="text-xs mt-1 opacity-70">Hire great talent</p>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold transition disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-indigo-600 font-semibold hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
};

export default Register;
