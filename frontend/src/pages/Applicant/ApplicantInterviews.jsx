import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Building2,
  BriefcaseBusiness,
  MessageSquare,
  Video,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import interviewService from "../../services/interviewService";

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const toLocalDateTime = (date) => {
  if (!date) return "";

  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;

  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
};

const statusStyles = {
  invited: "bg-blue-50 text-blue-700",
  scheduled: "bg-green-50 text-green-700",
  completed: "bg-slate-100 text-slate-700",
  cancelled: "bg-red-50 text-red-700",
};

const ApplicantInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [preferredTimes, setPreferredTimes] = useState({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState("");

  const loadInterviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await interviewService.getMyInterviews();

      if (!response.success) {
        throw new Error(response.message || "Unable to load interviews");
      }

      const data = response.interviews || [];
      setInterviews(data);

      const initialTimes = {};
      data.forEach((interview) => {
        initialTimes[interview.id] = toLocalDateTime(interview.preferred_at);
      });

      setPreferredTimes(initialTimes);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load interviews";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handlePreferredTime = async (interviewId) => {
    const selectedTime = preferredTimes[interviewId];

    if (!selectedTime) {
      toast.error("Please select your preferred date and time");
      return;
    }

    const preferredDate = new Date(selectedTime);

    if (preferredDate <= new Date()) {
      toast.error("Please select a future date and time");
      return;
    }

    try {
      setSubmittingId(interviewId);

      const response = await interviewService.submitPreferredTime(
        interviewId,
        preferredDate.toISOString(),
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to submit preferred time");
      }

      toast.success("Preferred interview time submitted");
      await loadInterviews();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to submit preferred time",
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const getStatusLabel = (status) => {
    return status?.replaceAll("_", " ") || "Unknown";
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600 mb-2">
            APPLICANT DASHBOARD
          </p>

          <h1 className="text-3xl font-bold text-slate-900">My Interviews</h1>

          <p className="text-slate-500 mt-2">
            Manage your interview invitations and preferred time slots.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>

            <button
              onClick={loadInterviews}
              className="ml-auto text-sm font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!error && interviews.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="text-blue-600" size={30} />
            </div>

            <h2 className="text-xl font-semibold text-slate-900">
              No interviews yet
            </h2>

            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              When a recruiter invites you for an interview, it will appear
              here.
            </p>
          </div>
        )}

        {/* Interview cards */}
        <div className="space-y-5">
          {interviews.map((interview) => {
            const interviewId = interview.id;
            const status = interview.status?.toLowerCase();
            const canSubmitTime =
              status === "invited" && !interview.preferred_at;

            return (
              <div
                key={interviewId}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
              >
                {/* Card heading */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      {interview.job_title || "Interview"}
                    </h2>

                    <div className="flex items-center gap-2 text-slate-500 mt-2">
                      <Building2 size={16} />
                      <span>{interview.company_name || "Company"}</span>
                    </div>
                  </div>

                  <span
                    className={`capitalize px-3 py-1.5 rounded-full text-sm font-medium w-fit ${
                      statusStyles[status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {getStatusLabel(status)}
                  </span>
                </div>

                {/* Interview details */}
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                  <div className="flex gap-3 items-start">
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">Scheduled date</p>
                      <p className="font-medium text-slate-800 mt-1">
                        {formatDate(interview.scheduled_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                      <Clock size={18} />
                    </div>

                    <div>
                      <p className="text-sm text-slate-500">
                        Your preferred time
                      </p>
                      <p className="font-medium text-slate-800 mt-1">
                        {formatDate(interview.preferred_at)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recruiter message */}
                {interview.message && (
                  <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-700 font-medium mb-2">
                      <MessageSquare size={17} />
                      Recruiter's message
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {interview.message}
                    </p>
                  </div>
                )}

                {/* Preferred time submission */}
                {canSubmitTime && (
                  <div className="mt-6 pt-5 border-t border-slate-100">
                    <h3 className="font-semibold text-slate-900 mb-2">
                      Submit your preferred interview time
                    </h3>

                    <p className="text-sm text-slate-500 mb-4">
                      Select a future date and time when you are available.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="datetime-local"
                        value={preferredTimes[interviewId] || ""}
                        min={toLocalDateTime(new Date())}
                        onChange={(e) =>
                          setPreferredTimes((current) => ({
                            ...current,
                            [interviewId]: e.target.value,
                          }))
                        }
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />

                      <button
                        onClick={() => handlePreferredTime(interviewId)}
                        disabled={submittingId === interviewId}
                        className="px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
                      >
                        {submittingId === interviewId ? (
                          <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={18} />
                        )}
                        Submit time
                      </button>
                    </div>
                  </div>
                )}

                {/* Preferred time already submitted */}
                {status === "invited" && interview.preferred_at && (
                  <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4">
                    <div className="flex items-center gap-2 font-semibold text-green-800">
                      <CheckCircle2 size={19} />
                      Preferred time submitted
                    </div>

                    <p className="mt-2 text-sm text-green-700">
                      Your preferred interview time has been submitted
                      successfully. You cannot change it once submitted.
                    </p>

                    <p className="mt-2 text-sm font-semibold text-green-800">
                      {formatDate(interview.preferred_at)}
                    </p>

                    <p className="mt-2 text-xs text-green-700">
                      Waiting for the recruiter to confirm the interview
                      schedule.
                    </p>
                  </div>
                )}

                {/* Scheduled state */}
                {status === "scheduled" && (
                  <div className="mt-5 p-4 rounded-xl bg-green-50 text-green-800 flex items-center gap-3">
                    <Video size={20} />
                    <p className="text-sm font-medium">
                      Your interview has been scheduled. Check the scheduled
                      date above.
                    </p>
                  </div>
                )}

                {status === "completed" && (
                  <div className="mt-5 p-4 rounded-xl bg-slate-50 text-slate-700 flex items-center gap-3">
                    <CheckCircle2 size={20} />
                    <p className="text-sm font-medium">
                      This interview has been completed.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ApplicantInterviews;
