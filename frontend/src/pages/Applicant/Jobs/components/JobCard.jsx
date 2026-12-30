import { Link } from "react-router-dom";
import {
  MapPin,
  BriefcaseBusiness,
  Clock3,
  ArrowUpRight,
  Building2,
} from "lucide-react";

const JobCard = ({ job }) => {
  const formatSalary = () => {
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

  const companyInitial = job.company_name?.charAt(0)?.toUpperCase() || "C";

  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-indigo-50 text-xl font-bold text-indigo-600">
            {job.company_logo ? (
              <img
                src={job.company_logo}
                alt={job.company_name}
                className="h-full w-full object-contain"
              />
            ) : (
              companyInitial
            )}
          </div>

          <div className="min-w-0">
            <h3 className="break-words font-bold text-slate-900">
              {job.company_name}
            </h3>

            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <Building2 size={13} />
              Hiring organization
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
          Active
        </span>
      </div>

      <h2 className="mt-6 break-words text-lg font-bold text-slate-900 transition group-hover:text-indigo-600">
        {job.title}
      </h2>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
          {job.job_type}
        </span>

        {job.work_mode && (
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            {job.work_mode}
          </span>
        )}
      </div>

      <div className="mt-5 space-y-3 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="shrink-0 text-slate-400" />
          {job.location || "Location not specified"}
        </div>

        <div className="flex items-center gap-2">
          <BriefcaseBusiness size={16} className="shrink-0 text-slate-400" />
          {Number(job.experience_min || 0)}+
          {job.experience_max != null
            ? ` - ${Number(job.experience_max)} years`
            : " years"}
        </div>

        <div className="flex items-center gap-2">
          <Clock3 size={16} className="shrink-0 text-slate-400" />
          {formatSalary()}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
        <span className="text-xs text-slate-400">
          {job.openings || 1} opening(s)
        </span>

        <Link
          to={`/jobs/${job.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:gap-3"
        >
          View Details
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
