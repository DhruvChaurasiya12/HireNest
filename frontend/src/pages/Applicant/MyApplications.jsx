import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  Building2,
  LoaderCircle,
  FileText,
} from "lucide-react";

import applicationService from "../../services/applicationService";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  shortlisted: "bg-blue-50 text-blue-700 border-blue-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  selected: "bg-green-50 text-green-700 border-green-200",
  interview_invited: "bg-purple-50 text-purple-700 border-purple-200",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await applicationService.getMyApplications();

        setApplications(response.applications || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your applications.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold text-indigo-600">
            APPLICANT DASHBOARD
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            My Applications
          </h1>

          <p className="mt-2 text-slate-500">
            Track the progress of jobs you've applied for.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!error && applications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <BriefcaseBusiness size={26} />
            </div>

            <h2 className="text-xl font-semibold text-slate-900">
              No applications yet
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Explore available opportunities and submit your first application.
            </p>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore Jobs
              <ArrowUpRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                {applications.length} application
                {applications.length !== 1 ? "s" : ""}
              </p>
            </div>

            {applications.map((application) => {
              const status = application.status?.toLowerCase() || "pending";

              return (
                <article
                  key={application.application_id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="flex gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                        {application.company_logo ? (
                          <img
                            src={application.company_logo}
                            alt={application.company_name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Building2 size={25} className="text-slate-400" />
                        )}
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          {application.job_title}
                        </h2>

                        <p className="mt-1 text-sm font-medium text-slate-600">
                          {application.company_name}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {application.location || "Location not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={14} />
                            {application.job_type}
                          </span>

                          <span>{application.work_mode}</span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                          statusStyles[status] ||
                          "border-slate-200 bg-slate-50 text-slate-600"
                        }`}
                      >
                        {formatStatus(status)}
                      </span>

                      <p className="mt-3 flex items-center gap-1 text-xs text-slate-500 sm:justify-end">
                        <CalendarDays size={14} />
                        Applied {formatDate(application.applied_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <FileText size={15} />
                      Resume submitted
                    </div>

                    <div className="flex items-center gap-3">
                      {application.job_status === "active" ? (
                        <Link
                          to={`/jobs/${application.job_id}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          View Job
                          <ArrowUpRight size={15} />
                        </Link>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Job no longer active
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyApplications;
