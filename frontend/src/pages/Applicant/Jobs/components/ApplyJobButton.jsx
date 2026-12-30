import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Send, X } from "lucide-react";

import { useAuth } from "../../../../context/AuthContext";
import applicationService from "../../../../services/applicationService";

const ApplyJobButton = ({ jobId }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleApply = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await applicationService.applyForJob(jobId, {
        cover_letter: coverLetter.trim() || null,
      });

      setSuccess(response.message || "Application submitted successfully!");
      setShowForm(false);
      setCoverLetter("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your application. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <button
        onClick={() => navigate("/login")}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
      >
        Login to Apply
      </button>
    );
  }

  if (user?.role !== "applicant") {
    return null;
  }

  return (
    <div className="space-y-3">
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
          <button
            onClick={() => navigate("/my-applications")}
            className="ml-2 font-semibold underline"
          >
            View applications
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
          {error.toLowerCase().includes("resume") && (
            <button
              onClick={() => navigate("/applicant/profile")}
              className="ml-2 font-semibold underline"
            >
              Upload resume
            </button>
          )}
        </div>
      )}

      {!showForm ? (
        <button
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
        >
          <Send size={18} />
          Apply Now
        </button>
      ) : (
        <form
          onSubmit={handleApply}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              Submit your application
            </h3>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              aria-label="Close application form"
            >
              <X size={20} />
            </button>
          </div>

          <div>
            <label
              htmlFor="coverLetter"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Cover Letter (Optional)
            </label>

            <textarea
              id="coverLetter"
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Tell the recruiter why you're a good fit for this role..."
              className="w-full resize-y rounded-lg border border-slate-300 p-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <p className="flex items-center gap-2 text-xs text-slate-500">
            <FileText size={15} />
            Your currently uploaded resume will be attached automatically.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ApplyJobButton;
