import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Search,
  Users,
  FileText,
  ExternalLink,
  Mail,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Crown,
  LoaderCircle,
  Download,
} from "lucide-react";

import { FaLinkedin as Linkedin } from "react-icons/fa";

import jobService from "../../services/jobService";
import applicationService from "../../services/applicationService";
import userService from "../../services/userService";
import { toast } from "react-toastify";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-700",
  shortlisted: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  selected: "bg-green-100 text-green-700",
  interview_invited: "bg-purple-100 text-purple-700",
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

function Applications() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [applications, setApplications] = useState([]);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [inviteApplication, setInviteApplication] = useState(null);
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);

  const [error, setError] = useState("");

  // Fetch recruiter's jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoadingJobs(true);

        const response = await jobService.getRecruiterJobs();

        const recruiterJobs = response.jobs || [];
        setJobs(recruiterJobs);

        if (recruiterJobs.length > 0) {
          setSelectedJob(String(recruiterJobs[0].id));
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch your jobs");
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchJobs();
  }, []);

  // Fetch applications whenever selected job changes
  useEffect(() => {
    if (!selectedJob) {
      setApplications([]);
      return;
    }

    const fetchApplications = async () => {
      try {
        setLoadingApplications(true);
        setError("");

        const response =
          await applicationService.getJobApplications(selectedJob);

        setApplications(response.applications || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch applications");
        setApplications([]);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchApplications();
  }, [selectedJob]);

  // Filter applications
  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        application.name?.toLowerCase().includes(search.toLowerCase()) ||
        application.email?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // Update application status
  const handleStatusUpdate = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      const response = await applicationService.updateApplicationStatus(
        applicationId,
        status,
      );

      setApplications((prev) =>
        prev.map((application) =>
          application.application_id === applicationId
            ? {
                ...application,
                status: response.application.status,
              }
            : application,
        ),
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update application status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Send interview invitation

  const handleSendInvite = async (e) => {
    e.preventDefault();

    if (!inviteApplication) return;

    try {
      setSendingInvite(true);

      const response = await applicationService.inviteForInterview(
        inviteApplication.application_id,
        inviteMessage,
      );

      setApplications((prev) =>
        prev.map((application) =>
          application.application_id === inviteApplication.application_id
            ? { ...application, status: "interview_invited" }
            : application,
        ),
      );

      setInviteApplication(null);
      setInviteMessage("");

      toast.success(
        response.message || "Interview invitation sent successfully",
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to send interview invitation",
      );
    } finally {
      setSendingInvite(false);
    }
  };

  const handleViewApplicantResume = async (applicantId) => {
    const newWindow = window.open("", "_blank");

    try {
      const blob = await userService.getApplicantResume(applicantId);
      const url = URL.createObjectURL(blob);

      if (newWindow) {
        newWindow.location.href = url;
      } else {
        window.location.href = url;
      }

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      newWindow?.close();
      toast.error("Unable to open applicant resume");
    }
  };

  const handleDownloadApplicantResume = async (applicantId, name) => {
    try {
      const blob = await userService.getApplicantResume(applicantId, true);
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${name || "Applicant"}-Resume.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error("Unable to download applicant resume");
    }
  };

  if (loadingJobs) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-blue-600">
            Recruiter Dashboard
          </p>

          <h1 className="text-3xl font-bold text-slate-900">Applications</h1>

          <p className="mt-2 text-slate-500">
            Review applicants and manage your hiring process.
          </p>
        </div>

        {/* Job selection */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Select Job
          </label>

          <div className="flex items-center gap-3">
            <BriefcaseBusiness className="text-slate-400" size={20} />

            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 outline-none focus:border-blue-500 sm:max-w-xl"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} - {job.company_name}
                </option>
              ))}
            </select>
          </div>

          {jobs.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">
              You haven't posted any jobs yet.
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            title="Total"
            value={applications.length}
            icon={<Users size={20} />}
            color="blue"
          />

          <StatCard
            title="Shortlisted"
            value={
              applications.filter((a) => a.status === "shortlisted").length
            }
            icon={<CheckCircle size={20} />}
            color="green"
          />

          <StatCard
            title="Rejected"
            value={applications.filter((a) => a.status === "rejected").length}
            icon={<XCircle size={20} />}
            color="red"
          />

          <StatCard
            title="Interview Invited"
            value={
              applications.filter((a) => a.status === "interview_invited")
                .length
            }
            icon={<Clock size={20} />}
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
              placeholder="Search applicant by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="all">All Applications</option>
            <option value="pending">Pending</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="selected">Selected</option>
            <option value="interview_invited">Interview Invited</option>
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Applications */}
        {loadingApplications ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="animate-spin text-blue-600" size={32} />
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white py-16 text-center">
            <Users className="mx-auto mb-3 text-slate-300" size={40} />

            <h3 className="font-semibold text-slate-800">
              No applications found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Applications will appear here when candidates apply.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredApplications.map((application) => {
              const isUpdating = updatingId === application.application_id;

              return (
                <div
                  key={application.application_id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  {/* Applicant details */}
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="flex items-start gap-4">
                      {application.profile_image ? (
                        <img
                          src={application.profile_image}
                          alt={application.name}
                          className="h-14 w-14 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
                          {application.name?.charAt(0)?.toUpperCase() || "A"}
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">
                            {application.name}
                          </h3>

                          {application.is_pro && (
                            <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
                              <Crown size={12} />
                              Pro
                            </span>
                          )}
                        </div>

                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                          <Mail size={14} />
                          {application.email}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          Applied:{" "}
                          {application.applied_at
                            ? new Date(
                                application.applied_at,
                              ).toLocaleDateString("en-IN")
                            : "N/A"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[application.status] ||
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {formatStatus(application.status)}
                      </span>
                    </div>
                  </div>

                  {/* Bio */}
                  {application.bio && (
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {application.bio}
                    </p>
                  )}

                  {/* Links */}

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {application.has_resume && (
                      <>
                        <button
                          onClick={() =>
                            handleViewApplicantResume(application.applicant_id)
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200 transition-all duration-200 hover:bg-indigo-100 hover:ring-indigo-300 active:scale-[0.98]"
                        >
                          <FileText size={16} strokeWidth={2} />
                          View Resume
                        </button>

                        <button
                          onClick={() =>
                            handleDownloadApplicantResume(
                              application.applicant_id,
                              application.applicant_name,
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-inset ring-slate-200 transition-all duration-200 hover:bg-slate-100 hover:ring-slate-300 active:scale-[0.98]"
                        >
                          <Download size={16} strokeWidth={2} />
                          Download Resume
                        </button>
                      </>
                    )}

                    {application.linkedin_url && (
                      <a
                        href={application.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 ring-1 ring-inset ring-blue-200 transition-all duration-200 hover:bg-blue-100 hover:ring-blue-300 active:scale-[0.98]"
                      >
                        <Linkedin size={16} strokeWidth={2} />
                        LinkedIn Profile
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    {/* Shortlist */}
                    {application.status !== "shortlisted" &&
                      application.status !== "interview_invited" &&
                      application.status !== "selected" && (
                        <button
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusUpdate(
                              application.application_id,
                              "shortlisted",
                            )
                          }
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {isUpdating ? "Updating..." : "Shortlist"}
                        </button>
                      )}

                    {/* Reject */}
                    {application.status !== "rejected" &&
                      application.status !== "interview_invited" &&
                      application.status !== "selected" && (
                        <button
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusUpdate(
                              application.application_id,
                              "rejected",
                            )
                          }
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      )}

                    {/* Select */}
                    {application.status !== "selected" &&
                      application.status !== "rejected" &&
                      application.status !== "interview_invited" && (
                        <button
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusUpdate(
                              application.application_id,
                              "selected",
                            )
                          }
                          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          Select
                        </button>
                      )}

                    {/* Interview invitation */}
                    {application.status === "shortlisted" && (
                      <button
                        onClick={() => {
                          setInviteApplication(application);
                          setInviteMessage("");
                        }}
                        className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
                      >
                        <Send size={15} className="mr-2 inline" />
                        Invite for Interview
                      </button>
                    )}

                    {application.status === "interview_invited" && (
                      <span className="text-sm font-medium text-purple-700">
                        Interview invitation sent
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interview invitation modal */}
      {inviteApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSendInvite}
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-900">
              Send Interview Invitation
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Invite {inviteApplication.name} for an interview.
            </p>

            <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
              Message (optional)
            </label>

            <textarea
              rows={4}
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              placeholder="We would like to invite you for an interview..."
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
            />

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={sendingInvite}
                onClick={() => setInviteApplication(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={sendingInvite}
                className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-50"
              >
                {sendingInvite && (
                  <LoaderCircle size={15} className="animate-spin" />
                )}
                Send Invitation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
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

export default Applications;
