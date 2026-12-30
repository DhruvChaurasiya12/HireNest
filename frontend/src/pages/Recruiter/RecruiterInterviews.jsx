import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  User,
  Mail,
  BriefcaseBusiness,
  MessageSquare,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Video,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";

import interviewService from "../../services/interviewService";
import applicationService from "../../services/applicationService";

const formatDate = (date) => {
  if (!date) return "Not provided";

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

const RecruiterInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [scheduleInterview, setScheduleInterview] = useState(null);
  const [scheduledTime, setScheduledTime] = useState("");

  const [error, setError] = useState("");

  const loadInterviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await interviewService.getRecruiterInterviews();

      if (!response.success) {
        throw new Error(response.message || "Unable to load interviews");
      }

      setInterviews(response.interviews || []);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to fetch interviews";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const hasInterviewTimePassed = (scheduledAt) => {
    if (!scheduledAt) return false;

    return new Date(scheduledAt).getTime() <= Date.now();
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  // Filter interviews
  const filteredInterviews = useMemo(() => {
    return interviews.filter((interview) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        interview.applicant_name?.toLowerCase().includes(searchValue) ||
        interview.applicant_email?.toLowerCase().includes(searchValue) ||
        interview.job_title?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" || interview.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [interviews, search, statusFilter]);

  // Schedule interview
  const handleSchedule = async (e) => {
    e.preventDefault();

    if (!scheduleInterview || !scheduledTime) {
      toast.error("Please select an interview date and time");
      return;
    }

    const selectedDate = new Date(scheduledTime);

    if (selectedDate <= new Date()) {
      toast.error("Interview date and time must be in the future");
      return;
    }

    try {
      const interviewId = scheduleInterview.id;

      setProcessingId(interviewId);

      const response = await interviewService.updateInterviewStatus(
        interviewId,
        "scheduled",
        selectedDate.toISOString(),
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to schedule interview");
      }

      setInterviews((prev) =>
        prev.map((interview) =>
          interview.id === interviewId
            ? {
                ...interview,
                ...response.interview,
              }
            : interview,
        ),
      );

      setScheduleInterview(null);
      setScheduledTime("");

      toast.success("Interview scheduled successfully");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to schedule interview",
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Cancel interview
  const handleCancel = async (interviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this interview invitation?",
    );

    if (!confirmed) return;

    try {
      setProcessingId(interviewId);

      const response = await interviewService.updateInterviewStatus(
        interviewId,
        "cancelled",
      );

      if (!response.success) {
        throw new Error(response.message || "Unable to cancel interview");
      }

      setInterviews((prev) =>
        prev.map((interview) =>
          interview.id === interviewId
            ? {
                ...interview,
                ...response.interview,
              }
            : interview,
        ),
      );

      toast.success("Interview invitation cancelled");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to cancel interview",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleUpdateStatus = async (interviewId, status) => {
    try {
      setProcessingId(interviewId);

      const response = await interviewService.updateInterviewStatus(
        interviewId,
        status,
      );

      setInterviews((prev) =>
        prev.map((item) =>
          item.id === interviewId ? { ...item, ...response.interview } : item,
        ),
      );

      toast.success(response.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update interview",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleApplicationDecision = async (applicationId, status) => {
    try {
      setProcessingId(applicationId);

      const response = await applicationService.updateApplicationStatus(
        applicationId,
        status,
      );

      setInterviews((prev) =>
        prev.map((item) =>
          item.application_id === applicationId
            ? { ...item, application_status: response.application.status }
            : item,
        ),
      );

      toast.success(response.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update application",
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle size={32} className="animate-spin text-blue-600" />
      </div>
    );
  }

  const invitedCount = interviews.filter(
    (item) => item.status === "invited",
  ).length;

  const scheduledCount = interviews.filter(
    (item) => item.status === "scheduled",
  ).length;

  const completedCount = interviews.filter(
    (item) => item.status === "completed",
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600">
            RECRUITER DASHBOARD
          </p>

          <h1 className="text-3xl font-bold text-slate-900">Interviews</h1>

          <p className="mt-2 text-slate-500">
            Review applicant availability and manage interview schedules.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard
            title="Invited"
            value={invitedCount}
            icon={<Clock size={20} />}
            color="blue"
          />

          <StatCard
            title="Scheduled"
            value={scheduledCount}
            icon={<CalendarDays size={20} />}
            color="green"
          />

          <StatCard
            title="Completed"
            value={completedCount}
            icon={<CheckCircle2 size={20} />}
            color="purple"
          />
        </div>

        {/* Search and filter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search applicant or job..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">All Interviews</option>
            <option value="invited">Invited</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <button
              onClick={loadInterviews}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!error && filteredInterviews.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <CalendarDays size={40} className="mx-auto mb-4 text-slate-300" />

            <h2 className="text-xl font-semibold text-slate-800">
              No interviews found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Interview invitations will appear here.
            </p>
          </div>
        )}

        {/* Interview cards */}
        <div className="space-y-5">
          {filteredInterviews.map((interview) => {
            const status = interview.status?.toLowerCase();
            const isProcessing = processingId === interview.id;

            return (
              <div
                key={interview.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
              >
                {/* Applicant and status */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {interview.applicant_name}
                    </h2>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                      <Mail size={15} />
                      {interview.applicant_email}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                      <BriefcaseBusiness size={15} />
                      {interview.job_title}
                    </p>
                  </div>

                  <span
                    className={`h-fit w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {status?.replaceAll("_", " ")}
                  </span>
                </div>

                {/* Interview information */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {/* Applicant preferred time */}
                  <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-800">
                      <Clock size={17} />
                      Applicant's preferred time
                    </div>

                    <p className="font-semibold text-slate-800">
                      {formatDate(interview.preferred_at)}
                    </p>

                    {!interview.preferred_at && status === "invited" && (
                      <p className="mt-2 text-xs text-slate-500">
                        Waiting for applicant to submit availability.
                      </p>
                    )}
                  </div>

                  {/* Final scheduled time */}
                  <div className="rounded-xl border border-green-100 bg-green-50/60 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-800">
                      <CalendarDays size={17} />
                      Final interview schedule
                    </div>

                    <p className="font-semibold text-slate-800">
                      {formatDate(interview.scheduled_at)}
                    </p>
                  </div>
                </div>

                {/* Recruiter message */}
                {interview.message && (
                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <MessageSquare size={16} />
                      Invitation message
                    </div>

                    <p className="text-sm leading-6 text-slate-600">
                      {interview.message}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
                  {/* Invited - Waiting for applicant */}
                  {status === "invited" && !interview.preferred_at && (
                    <p className="text-sm text-amber-600">
                      Waiting for applicant to submit preferred time.
                    </p>
                  )}

                  {/* Invited - Applicant submitted preferred time */}
                  {status === "invited" && interview.preferred_at && (
                    <>
                      <button
                        disabled={isProcessing}
                        onClick={() => {
                          setScheduleInterview(interview);
                          setScheduledTime(
                            toLocalDateTime(interview.preferred_at),
                          );
                        }}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <CalendarDays size={16} />
                        Schedule Interview
                      </button>

                      <button
                        disabled={isProcessing}
                        onClick={() => handleCancel(interview.id)}
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Cancel Invitation
                      </button>
                    </>
                  )}

                  {/* Scheduled - Upcoming */}
                  {status === "scheduled" &&
                    !hasInterviewTimePassed(interview.scheduled_at) && (
                      <>
                        <p className="text-sm font-medium text-blue-600">
                          Upcoming interview
                        </p>

                        <button
                          disabled={isProcessing}
                          onClick={() => handleCancel(interview.id)}
                          className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Cancel Interview
                        </button>
                      </>
                    )}

                  {/* Scheduled - Time has passed */}
                  {status === "scheduled" &&
                    hasInterviewTimePassed(interview.scheduled_at) && (
                      <button
                        disabled={isProcessing}
                        onClick={() =>
                          handleUpdateStatus(interview.id, "completed")
                        }
                        className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Mark as Completed
                      </button>
                    )}

                  {/* Completed - Hiring decision */}
                  {status === "completed" && (
                    <div className="flex flex-wrap items-center gap-3">
                      {interview.application_status === "selected" ? (
                        <span className="font-medium text-green-600">
                          Applicant Selected
                        </span>
                      ) : interview.application_status === "rejected" ? (
                        <span className="font-medium text-red-600">
                          Applicant Rejected
                        </span>
                      ) : (
                        <>
                          <button
                            disabled={processingId === interview.application_id}
                            onClick={() =>
                              handleApplicationDecision(
                                interview.application_id,
                                "selected",
                              )
                            }
                            className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            Select
                          </button>

                          <button
                            disabled={processingId === interview.application_id}
                            onClick={() =>
                              handleApplicationDecision(
                                interview.application_id,
                                "rejected",
                              )
                            }
                            className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  )}

                  {/* Cancelled */}
                  {status === "cancelled" && (
                    <p className="text-sm font-medium text-red-600">
                      Interview Cancelled
                    </p>
                  )}
                </div>

                {status === "invited" && !interview.preferred_at && (
                  <p className="mt-3 text-xs text-amber-700">
                    Scheduling will be available after the applicant submits
                    their preferred time.
                  </p>
                )}

                {status === "scheduled" && (
                  <div
                    className={`mt-5 flex items-center gap-2 rounded-xl p-4 text-sm font-medium ${
                      hasInterviewTimePassed(interview.scheduled_at)
                        ? "bg-amber-50 text-amber-800"
                        : "bg-green-50 text-green-800"
                    }`}
                  >
                    <CheckCircle2 size={19} />

                    {hasInterviewTimePassed(interview.scheduled_at)
                      ? "Scheduled interview time has passed. Please update its completion status."
                      : "Interview successfully scheduled."}
                  </div>
                )}

                {status === "cancelled" && (
                  <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
                    <XCircle size={19} />
                    This interview invitation has been cancelled.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Schedule modal */}
      {scheduleInterview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSchedule}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Schedule Interview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Set the final interview date and time for{" "}
              <strong>{scheduleInterview.applicant_name}</strong>.
            </p>

            <div className="mt-5 rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-semibold text-blue-700">
                APPLICANT'S PREFERRED TIME
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {formatDate(scheduleInterview.preferred_at)}
              </p>
            </div>

            <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
              Final interview date and time
            </label>

            <input
              type="datetime-local"
              required
              min={toLocalDateTime(new Date())}
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={processingId === scheduleInterview.id}
                onClick={() => {
                  setScheduleInterview(null);
                  setScheduledTime("");
                }}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={processingId === scheduleInterview.id}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {processingId === scheduleInterview.id ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                Confirm Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div
        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${colors[color]}`}
      >
        {icon}
      </div>

      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{title}</p>
    </div>
  );
}

export default RecruiterInterviews;
