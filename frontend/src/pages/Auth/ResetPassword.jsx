import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import AuthLayout from "./components/AuthLayout";
import PasswordInput from "./components/PasswordInput";
import authService from "../../services/authService";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      return toast.error("Password reset token is missing");
    }

    if (password.length < 8) {
      return toast.error("Password must contain at least 8 characters");
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    try {
      setLoading(true);

      const data = await authService.resetPassword(token, password);

      setSuccess(true);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Choose a new password for your HireNest account."
    >
      {success ? (
        <div className="text-center space-y-4">
          <p className="text-green-600 font-medium">
            Password updated successfully!
          </p>

          <Link
            to="/login"
            className="block bg-indigo-600 text-white py-3 rounded-lg font-semibold"
          >
            Continue to Login
          </Link>
        </div>
      ) : !token ? (
        <div className="text-center space-y-4">
          <p className="text-red-500 text-sm">
            Invalid or missing reset token.
          </p>

          <Link to="/forgot-password" className="text-indigo-600 font-semibold">
            Request another reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              New Password
            </label>

            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Confirm Password
            </label>

            <PasswordInput
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>

          <button
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold disabled:opacity-60"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPassword;
