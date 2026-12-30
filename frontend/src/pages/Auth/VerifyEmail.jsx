import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FiMail, FiCheckCircle } from "react-icons/fi";

import AuthLayout from "./components/AuthLayout";
import authService from "../../services/authService";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    if (!token) {
      return toast.error("Verification token is missing");
    }

    try {
      setLoading(true);

      const data = await authService.verifyEmail(token);

      setVerified(true);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Email verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="One last step before getting started with HireNest."
    >
      <div className="text-center">
        {verified ? (
          <FiCheckCircle size={55} className="mx-auto text-green-500 mb-4" />
        ) : (
          <FiMail size={55} className="mx-auto text-indigo-500 mb-4" />
        )}

        <p className="text-sm text-slate-600 mb-6">
          {verified
            ? "Your email has been successfully verified."
            : token
              ? "Click below to verify your email address."
              : "The verification token is missing or invalid."}
        </p>

        {verified ? (
          <Link
            to="/login"
            className="block w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold"
          >
            Continue to Login
          </Link>
        ) : token ? (
          <button
            onClick={handleVerify}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-semibold disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        ) : (
          <Link to="/login" className="text-indigo-600 font-semibold">
            Back to Login
          </Link>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmail;
