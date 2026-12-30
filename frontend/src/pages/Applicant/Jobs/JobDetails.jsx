import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Clock3,
  Building2,
  CalendarDays,
  Users,
  FileText,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import jobService from "../../../services/jobService";
import ApplyJobButton from "./components/ApplyJobButton";

const JobDetails = () => {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await jobService.getJobById(jobId);
        setJob(data.job);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load job details.");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const formatSalary = () => {
    if (!job) return "";

    if (job.stipend) {
      return `₹${Number(job.stipend).toLocaleString("en-IN")} stipend`;
    }

    if (job.salary_min && job.salary_max) {
      return `₹${Number(job.salary_min).toLocaleString("en-IN")} - ₹${Number(job.salary_max).toLocaleString("en-IN")}`;
    }

    if (job.salary_min) {
      return `From ₹${Number(job.salary_min).toLocaleString("en-IN")}`;
    }

    if (job.salary_max) {
      return `Up to ₹${Number(job.salary_max).toLocaleString("en-IN")}`;
    }

    return "Salary not disclosed";
  };

  const formatText = (value) => {
    if (!value) return null;

    return value
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FF] px-5 py-12">
        <div className="mx-auto max-w-5xl animate-pulse space-y-5">
          <div className="h-10 w-40 rounded-lg bg-slate-200" />
          <div className="h-64 rounded-3xl bg-white" />
          <div className="h-80 rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F8F9FF] px-5">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <AlertCircle size={38} className="mx-auto text-red-500" />

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Job unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "This job could not be found."}
          </p>

          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Back to Jobs
          </Link>
        </div>
      </div>
    );
  }

  const requirements = formatText(job.requirements);
  const responsibilities = formatText(job.responsibilities);

  return (
    <main className="min-h-screen bg-[#F8F9FF] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/jobs"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </Link>

        {/* JOB HEADER */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-indigo-50 text-2xl font-bold text-indigo-600">
                {job.company_logo ? (
                  <img
                    src={job.company_logo}
                    alt={job.company_name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  job.company_name?.charAt(0)?.toUpperCase() || "C"
                )}
              </div>

              <div className="min-w-0">
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {job.title}
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-500">
                  <Building2 size={16} />
                  {job.company_name}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                    {job.job_type}
                  </span>

                  {job.work_mode && (
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {job.work_mode}
                    </span>
                  )}

                  <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    Active
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-4 sm:items-end">
              <div className="sm:text-right">
                <p className="text-xs font-medium text-slate-400">
                  COMPENSATION
                </p>

                <p className="mt-2 text-lg font-bold text-slate-900">
                  {formatSalary()}
                </p>
              </div>

              <ApplyJobButton jobId={job.id} />
            </div>
          </div>

          <div className="mt-8 grid gap-5 border-t border-slate-100 pt-7 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: MapPin,
                label: "Location",
                value: job.location || "Not specified",
              },
              {
                icon: BriefcaseBusiness,
                label: "Experience",
                value: `${Number(job.experience_min || 0)} - ${job.experience_max != null ? Number(job.experience_max) : "Not specified"} years`,
              },
              {
                icon: Users,
                label: "Openings",
                value: job.openings || 1,
              },
              {
                icon: CalendarDays,
                label: "Application deadline",
                value: job.application_deadline
                  ? new Date(job.application_deadline).toLocaleDateString(
                      "en-IN",
                    )
                  : "Not specified",
              },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                  <item.icon size={19} />
                </div>

                <div>
                  <p className="text-xs text-slate-400">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* JOB DESCRIPTION */}
        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <FileText size={21} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Job Description
            </h2>
          </div>

          <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
            {job.description}
          </p>

          {responsibilities?.length > 0 && (
            <div className="mt-9">
              <h3 className="text-lg font-bold text-slate-900">
                Responsibilities
              </h3>

              <ul className="mt-5 space-y-3">
                {responsibilities.map((item, index) => (
                  <li
                    key={index}
                    className="flex gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={18}
                      className="mt-1 shrink-0 text-emerald-500"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {requirements?.length > 0 && (
            <div className="mt-9">
              <h3 className="text-lg font-bold text-slate-900">Requirements</h3>

              <ul className="mt-5 space-y-3">
                {requirements.map((item, index) => (
                  <li
                    key={index}
                    className="flex gap-3 text-sm leading-7 text-slate-600"
                  >
                    <CheckCircle2
                      size={18}
                      className="mt-1 shrink-0 text-indigo-500"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* COMPANY WEBSITE */}
        {job.company_website && (
          <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="font-bold text-slate-900">About the company</h3>

            <a
              href={job.company_website}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Visit company website
            </a>
          </section>
        )}
      </div>
    </main>
  );
};

export default JobDetails;
