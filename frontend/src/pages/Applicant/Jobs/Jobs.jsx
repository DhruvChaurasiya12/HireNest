import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BriefcaseBusiness,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import jobService from "../../../services/jobService";
import JobCard from "./components/JobCard";
import JobFilters from "./components/JobFilters";
import JobSearchBar from "./components/JobSearchBar";

const initialFilters = {
  job_type: "",
  work_mode: "",
  experience: "",
  min_salary: "",
  max_salary: "",
};

const LIMIT = 10;

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");

  const [filters, setFilters] = useState({
    job_type: searchParams.get("job_type") || "",
    work_mode: searchParams.get("work_mode") || "",
    experience: searchParams.get("experience") || "",
    min_salary: searchParams.get("min_salary") || "",
    max_salary: searchParams.get("max_salary") || "",
  });

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);
  
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1),
  );

  // Fetch jobs only once
  useEffect(() => {
    const fetchJobs = async (pageNumber = 1) => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: pageNumber,
          limit: LIMIT,
        };

        if (keyword.trim()) params.search = keyword.trim();
        if (location.trim()) params.location = location.trim();

        Object.entries(filters).forEach(([key, value]) => {
          if (value !== "") {
            params[key] = value;
          }
        });

        const data = await jobService.getJobs(params);

        setJobs(data.jobs || []);
        setCount(data.count || 0);
        setPage(pageNumber);

        const urlParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
          urlParams.set(key, String(value));
        });

        setSearchParams(urlParams, { replace: true });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load jobs. Please try again.",
        );
        setJobs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // Frontend filtering
  const filteredJobs = useMemo(() => {
    let result = [...jobs];

    if (keyword.trim()) {
      const search = keyword.toLowerCase().trim();

      result = result.filter((job) =>
        [job.title, job.company_name, job.description, job.location]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search)),
      );
    }

    if (location.trim()) {
      const searchLocation = location.toLowerCase().trim();

      result = result.filter((job) =>
        job.location?.toLowerCase().includes(searchLocation),
      );
    }

    if (filters.job_type) {
      result = result.filter((job) => job.job_type === filters.job_type);
    }

    if (filters.work_mode) {
      result = result.filter((job) => job.work_mode === filters.work_mode);
    }

    if (filters.experience !== "") {
      result = result.filter(
        (job) => Number(job.experience_min || 0) <= Number(filters.experience),
      );
    }

    if (filters.min_salary !== "") {
      result = result.filter((job) => {
        const salary = Number(
          job.salary_max || job.salary_min || job.stipend || 0,
        );
        return salary >= Number(filters.min_salary);
      });
    }

    if (filters.max_salary !== "") {
      result = result.filter((job) => {
        const salary = Number(
          job.salary_min || job.salary_max || job.stipend || 0,
        );
        return salary <= Number(filters.max_salary);
      });
    }

    return result;
  }, [jobs, keyword, location, filters]);

  // Frontend pagination
  const totalPages = Math.ceil(filteredJobs.length / LIMIT);

  const paginatedJobs = useMemo(() => {
    const start = (page - 1) * LIMIT;
    return filteredJobs.slice(start, start + LIMIT);
  }, [filteredJobs, page]);

  const updateURL = (nextPage = 1) => {
    const params = new URLSearchParams();

    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "") params.set(key, value);
    });

    params.set("page", String(nextPage));

    setSearchParams(params, { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    updateURL(1);
  };

  const handleApplyFilters = () => {
    setPage(1);
    updateURL(1);
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
    setKeyword("");
    setLocation("");
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setPage(nextPage);
    updateURL(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-[#F8F9FF]">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
          <div className="mb-7">
            <div className="flex items-center gap-2 text-sm font-semibold text-indigo-600">
              <BriefcaseBusiness size={17} />
              EXPLORE OPPORTUNITIES
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Find your next opportunity.
            </h1>

            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Discover jobs that match your skills, experience and ambitions.
            </p>
          </div>

          <JobSearchBar
            keyword={keyword}
            location={location}
            setKeyword={setKeyword}
            setLocation={setLocation}
            onSearch={handleSearch}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="grid items-start gap-7 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <JobFilters
                filters={filters}
                setFilters={setFilters}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
              />
            </div>
          </aside>

          <details className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Filter jobs
            </summary>

            <div className="mt-5">
              <JobFilters
                filters={filters}
                setFilters={setFilters}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
              />
            </div>
          </details>

          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Available Opportunities
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {loading
                    ? "Finding relevant opportunities..."
                    : `${count} jobs found`}
                </p>
              </div>

              <div className="text-xs text-slate-500">
                Page {page} of {Math.max(totalPages, 1)}
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
                <p className="font-semibold text-red-600">{error}</p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white"
                >
                  Try Again
                </button>
              </div>
            ) : paginatedJobs.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Search size={27} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  No jobs found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-500">
                  We couldn't find jobs matching your search. Try changing your
                  keywords or filters.
                </p>

                <button
                  onClick={handleClearFilters}
                  className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {paginatedJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>

                <div className="mt-9 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span className="text-sm text-slate-500">
                    Page {page} of {Math.max(totalPages, 1)}
                  </span>

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page >= Math.ceil(count / LIMIT)}
                    className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Jobs;
