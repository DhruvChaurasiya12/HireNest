import { useEffect, useState } from "react";
import {
  Plus,
  BriefcaseBusiness,
  MapPin,
  Building2,
  Pencil,
  Trash2,
  Power,
  LoaderCircle,
  X,
  Search,
  CalendarDays,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import jobService from "../../services/jobService";
import companyService from "../../services/companyService";

const jobTypes = ["Full-time", "Part-time", "Internship", "Contract"];

const workModes = ["Remote", "On-site", "Hybrid"];

const EMPTY_FORM = {
  company_id: "",
  title: "",
  description: "",
  requirements: "",
  responsibilities: "",
  location: "",
  job_type: "Full-time",
  work_mode: "On-site",
  salary_min: "",
  salary_max: "",
  stipend: "",
  experience_min: "0",
  experience_max: "",
  openings: "1",
  application_deadline: "",
};

const formatSalary = (job) => {
  if (job.stipend) {
    return `₹${Number(job.stipend).toLocaleString("en-IN")} / month`;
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

  return "Not disclosed";
};

const formatExperience = (job) => {
  const min = job.experience_min ?? 0;
  const max = job.experience_max;

  if (min === 0 && (max === null || max === undefined)) {
    return "Fresher";
  }

  if (max === null || max === undefined) {
    return `${min}+ years`;
  }

  return `${min} - ${max} years`;
};

const RecruiterJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [jobsResponse, companiesResponse] = await Promise.all([
        jobService.getRecruiterJobs(),
        companyService.getCompanies(),
      ]);

      if (!jobsResponse.success) {
        throw new Error(jobsResponse.message || "Unable to load jobs");
      }

      if (!companiesResponse.success) {
        throw new Error(
          companiesResponse.message || "Unable to load companies",
        );
      }

      setJobs(jobsResponse.jobs || []);
      setCompanies(companiesResponse.companies || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load recruiter data",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    if (companies.length === 0) {
      toast.info("Please add a company before posting a job");
      return;
    }

    setEditingJob(null);
    setForm({
      ...EMPTY_FORM,
      company_id: String(companies[0].id),
    });
    setShowModal(true);
  };

  const openEditModal = (job) => {
    setEditingJob(job);

    setForm({
      company_id: String(job.company_id || ""),
      title: job.title || "",
      description: job.description || "",
      requirements: job.requirements || "",
      responsibilities: job.responsibilities || "",
      location: job.location || "",
      job_type: job.job_type || "Full-time",
      work_mode: job.work_mode || "On-site",
      salary_min: job.salary_min ?? "",
      salary_max: job.salary_max ?? "",
      stipend: job.stipend ?? "",
      experience_min: job.experience_min ?? 0,
      experience_max: job.experience_max ?? "",
      openings: job.openings ?? 1,
      application_deadline: job.application_deadline
        ? String(job.application_deadline).slice(0, 10)
        : "",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingJob(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.company_id || !form.title.trim() || !form.description.trim()) {
      toast.error("Company, job title and description are required");
      return;
    }

    if (
      form.salary_min !== "" &&
      form.salary_max !== "" &&
      Number(form.salary_min) > Number(form.salary_max)
    ) {
      toast.error("Minimum salary cannot exceed maximum salary");
      return;
    }

    if (
      form.experience_max !== "" &&
      Number(form.experience_min) > Number(form.experience_max)
    ) {
      toast.error("Minimum experience cannot exceed maximum experience");
      return;
    }

    const optionalNumber = (value) => (value === "" ? null : Number(value));

    const payload = {
      company_id: form.company_id,
      title: form.title.trim(),
      description: form.description.trim(),
      requirements: form.requirements.trim() || null,
      responsibilities: form.responsibilities.trim() || null,
      location: form.location.trim() || null,
      job_type: form.job_type,
      work_mode: form.work_mode || null,
      salary_min: optionalNumber(form.salary_min),
      salary_max: optionalNumber(form.salary_max),
      stipend: optionalNumber(form.stipend),
      experience_min: optionalNumber(form.experience_min) ?? 0,
      experience_max: optionalNumber(form.experience_max),
      openings: Number(form.openings) || 1,
      application_deadline: form.application_deadline || null,
    };

    try {
      setSaving(true);

      const response = editingJob
        ? await jobService.updateJob(editingJob.id, payload)
        : await jobService.createJob(payload);

      if (!response.success) {
        throw new Error(response.message || "Unable to save job");
      }

      toast.success(
        editingJob ? "Job updated successfully" : "Job posted successfully",
      );

      closeModal();
      await loadData();
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to save job",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (job) => {
    const nextStatus = job.status === "active" ? "inactive" : "active";

    try {
      setUpdatingId(job.id);

      const response = await jobService.updateJobStatus(job.id, nextStatus);

      if (!response.success) {
        throw new Error(response.message || "Unable to update job status");
      }

      setJobs((current) =>
        current.map((item) =>
          item.id === job.id ? { ...item, status: nextStatus } : item,
        ),
      );

      toast.success(
        nextStatus === "active"
          ? "Job activated successfully"
          : "Job deactivated successfully",
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update job status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(job.id);

      const response = await jobService.deleteJob(job.id);

      if (!response.success) {
        throw new Error(response.message || "Unable to delete job");
      }

      setJobs((current) => current.filter((item) => item.id !== job.id));

      toast.success("Job deleted successfully");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to delete job",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = filter === "all" || job.status === filter;

    const query = search.trim().toLowerCase();

    const matchesSearch =
      !query ||
      job.title?.toLowerCase().includes(query) ||
      job.company_name?.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const activeCount = jobs.filter((job) => job.status === "active").length;
  const inactiveCount = jobs.filter((job) => job.status === "inactive").length;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-2">
              RECRUITER WORKSPACE
            </p>
            <h1 className="text-3xl font-bold text-slate-900">Manage Jobs</h1>
            <p className="text-slate-500 mt-2">
              Create, update and manage your job postings.
            </p>
          </div>

          <button
            onClick={openCreateModal}
            disabled={loading || companies.length === 0}
            className="px-5 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Plus size={19} />
            Post a Job
          </button>
        </div>

        {/* Summary */}
        <div className="grid sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-sm text-slate-500">Total jobs</p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {jobs.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-sm text-slate-500">Active jobs</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {activeCount}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <p className="text-sm text-slate-500">Inactive jobs</p>
            <p className="text-3xl font-bold text-slate-500 mt-2">
              {inactiveCount}
            </p>
          </div>
        </div>

        {/* Company prerequisite */}
        {!loading && companies.length === 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-7 flex items-start gap-3 text-amber-800">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Add a company first</p>
              <p className="text-sm mt-1">
                You need at least one company before you can post a job.
              </p>
              <a
                href="/recruiter/companies"
                className="inline-block mt-2 text-sm font-semibold underline"
              >
                Manage companies
              </a>
            </div>
          </div>
        )}

        {/* Search and filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by job title, company or location..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2">
              {["all", "active", "inactive"].map((value) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold capitalize ${
                    filter === value
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-24 flex justify-center">
            <LoaderCircle size={34} className="animate-spin text-blue-600" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-5 rounded-xl flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button
              onClick={loadData}
              className="ml-auto underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <BriefcaseBusiness size={30} />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">
              {jobs.length === 0 ? "No jobs posted yet" : "No matching jobs"}
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              {jobs.length === 0
                ? "Create your first job posting to start receiving applications."
                : "Try changing your search or status filter."}
            </p>
            {jobs.length === 0 && companies.length > 0 && (
              <button
                onClick={openCreateModal}
                className="mt-6 px-5 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 inline-flex items-center gap-2"
              >
                <Plus size={18} />
                Post your first job
              </button>
            )}
          </div>
        )}

        {/* Job cards */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border border-slate-200 rounded-2xl p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-xl font-bold text-slate-900">
                        {job.title}
                      </h2>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          job.status === "active"
                            ? "bg-green-50 text-green-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-2">
                        <Building2 size={16} />
                        {job.company_name}
                      </span>

                      {job.location && (
                        <span className="inline-flex items-center gap-2">
                          <MapPin size={16} />
                          {job.location}
                        </span>
                      )}

                      <span className="capitalize">
                        {job.job_type}
                      </span>

                      <span className="capitalize">
                        {job.work_mode}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-slate-600">
                      <span>
                        <strong>Compensation:</strong> {formatSalary(job)}
                      </span>
                      <span>
                        <strong>Experience:</strong> {formatExperience(job)}
                      </span>
                      <span>
                        <strong>Openings:</strong> {job.openings}
                      </span>
                    </div>

                    {job.application_deadline && (
                      <p className="text-xs text-slate-400 mt-4 flex items-center gap-2">
                        <CalendarDays size={14} />
                        Deadline:{" "}
                        {new Date(job.application_deadline).toLocaleDateString(
                          "en-IN",
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap lg:flex-col gap-2">
                    <button
                      onClick={() => openEditModal(job)}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 flex items-center justify-center gap-2"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleStatusChange(job)}
                      disabled={updatingId === job.id}
                      className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {updatingId === job.id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Power size={16} />
                      )}
                      {job.status === "active" ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      onClick={() => handleDelete(job)}
                      disabled={deletingId === job.id}
                      className="px-4 py-2.5 rounded-lg text-red-600 text-sm font-semibold hover:bg-red-50 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {deletingId === job.id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 bg-white z-10 flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingJob ? "Edit Job" : "Post a New Job"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Provide the job details below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Company *
                  </label>
                  <select
                    name="company_id"
                    value={form.company_id}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select company</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Job title *
                  </label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Backend Developer"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Job description *
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Describe the role, responsibilities and expectations..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Requirements
                  </label>
                  <textarea
                    name="requirements"
                    value={form.requirements}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Required qualifications and skills..."
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Responsibilities
                  </label>
                  <textarea
                    name="responsibilities"
                    value={form.responsibilities}
                    onChange={handleChange}
                    rows={4}
                    placeholder="What will the candidate do?"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Job type *
                  </label>
                  <select
                    name="job_type"
                    value={form.job_type}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {jobTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Work mode
                  </label>
                  <select
                    name="work_mode"
                    value={form.work_mode}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {workModes.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Location
                  </label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Bhopal"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-semibold text-slate-900 mb-4">
                  Compensation
                </h3>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Minimum salary (₹ / year)
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="salary_min"
                      value={form.salary_min}
                      onChange={handleChange}
                      placeholder="e.g. 300000"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Maximum salary (₹ / year)
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="salary_max"
                      value={form.salary_max}
                      onChange={handleChange}
                      placeholder="e.g. 600000"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Stipend (₹ / month)
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="stipend"
                      value={form.stipend}
                      onChange={handleChange}
                      placeholder="Internship stipend"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="font-semibold text-slate-900 mb-4">
                  Experience and openings
                </h3>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Minimum experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="experience_min"
                      value={form.experience_min}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Maximum experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      name="experience_max"
                      value={form.experience_max}
                      onChange={handleChange}
                      placeholder="No maximum"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Number of openings
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="openings"
                      value={form.openings}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Application deadline
                </label>
                <input
                  type="date"
                  name="application_deadline"
                  value={form.application_deadline}
                  onChange={handleChange}
                  min={new Date().toISOString().slice(0, 10)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingJob
                      ? "Save changes"
                      : "Publish job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterJobs;
