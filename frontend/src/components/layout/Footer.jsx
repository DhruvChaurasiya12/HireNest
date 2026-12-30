import { Link } from "react-router-dom";
import { BriefcaseBusiness, Mail, MapPin, ArrowUpRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Footer = () => {
  const { user, isAuthenticated } = useAuth();

  const isApplicant = isAuthenticated && user?.role === "applicant";
  const isRecruiter = isAuthenticated && user?.role === "recruiter";

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8 lg:px-10">
        <div
          className={`grid gap-10 sm:grid-cols-2 ${
            isAuthenticated ? "lg:grid-cols-3" : "lg:grid-cols-4"
          }`}
        >
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <BriefcaseBusiness size={21} />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                Hire<span className="text-indigo-600">Nest</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-500">
              Find opportunities, build your career, and connect with the right
              people. Your next career move starts with HireNest.
            </p>
          </div>

          {/* Job Seekers */}
          {(!isAuthenticated || isApplicant) && (
            <div>
              <ul className="mt-5 space-y-3 text-sm text-slate-500">
                <li>
                  <Link to="/jobs" className="transition hover:text-indigo-600">
                    Explore Jobs
                  </Link>
                </li>

                <li>
                  <Link
                    to="/career-guidance"
                    className="transition hover:text-indigo-600"
                  >
                    Career Guidance
                  </Link>
                </li>

                <li>
                  <Link
                    to="/ats-score"
                    className="transition hover:text-indigo-600"
                  >
                    ATS Resume Score
                  </Link>
                </li>

                <li>
                  <Link
                    to="/my-applications"
                    className="transition hover:text-indigo-600"
                  >
                    My Applications
                  </Link>
                </li>
              </ul>
            </div>
          )}

          {/* Recruiters */}
          {(!isAuthenticated || isRecruiter) && (
            <div>
              <ul className="mt-5 space-y-3 text-sm text-slate-500">
                {!isAuthenticated && (
                  <li>
                    <Link
                      to="/register?role=recruiter"
                      className="transition hover:text-indigo-600"
                    >
                      Create Recruiter Account
                    </Link>
                  </li>
                )}

                <li>
                  <Link
                    to="/recruiter/jobs"
                    className="transition hover:text-indigo-600"
                  >
                    Manage Jobs
                  </Link>
                </li>

                <li>
                  <Link
                    to="/recruiter/companies"
                    className="transition hover:text-indigo-600"
                  >
                    Manage Companies
                  </Link>
                </li>

                <li>
                  <Link
                    to="/recruiter/applications"
                    className="transition hover:text-indigo-600"
                  >
                    Manage Applications
                  </Link>
                </li>

                <li>
                  <Link
                    to="/recruiter/interviews"
                    className="transition hover:text-indigo-600"
                  >
                    Manage Interviews
                  </Link>
                </li>
              </ul>
            </div>
          )}

          {/* Contact */}
          <div>
            <h3 className="font-bold text-slate-900">Get in Touch</h3>

            <div className="mt-5 space-y-4 text-sm text-slate-500">
              <a
                href="mailto:hirenest@gmail.com"
                className="flex items-start gap-3 transition hover:text-indigo-600"
              >
                <Mail size={18} className="mt-0.5 shrink-0 text-indigo-600" />
                <span>hirenest@gmail.com</span>
              </a>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-indigo-600" />
                <span>India</span>
              </div>
            </div>

            <Link
              to="/jobs"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Find your next opportunity
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} HireNest. All rights reserved.</p>

          <p>Built to connect talent with opportunity.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
