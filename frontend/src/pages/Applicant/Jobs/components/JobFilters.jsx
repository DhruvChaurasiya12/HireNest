import { SlidersHorizontal, X } from "lucide-react";

const JobFilters = ({ filters, setFilters, onApply, onClear }) => {
  const handleChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const selectClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <SlidersHorizontal size={19} className="text-indigo-600" />
          Filters
        </div>

        <button
          onClick={onClear}
          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
        >
          <X size={14} />
          Clear all
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Job Type
          </label>

          <select
            name="job_type"
            value={filters.job_type}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="">All job types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Work Mode
          </label>

          <select
            name="work_mode"
            value={filters.work_mode}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="">All work modes</option>
            <option value="Remote">Remote</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Experience
          </label>

          <select
            name="experience"
            value={filters.experience}
            onChange={handleChange}
            className={selectClass}
          >
            <option value="">Any experience</option>
            <option value="0">Fresher</option>
            <option value="1">1+ years</option>
            <option value="2">2+ years</option>
            <option value="3">3+ years</option>
            <option value="5">5+ years</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Minimum Salary (₹ / year)
          </label>

          <input
            type="number"
            name="min_salary"
            min="0"
            value={filters.min_salary}
            onChange={handleChange}
            placeholder="e.g. 300000"
            className={selectClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Maximum Salary (₹ / year)
          </label>

          <input
            type="number"
            name="max_salary"
            min="0"
            value={filters.max_salary}
            onChange={handleChange}
            placeholder="e.g. 1200000"
            className={selectClass}
          />
        </div>

        <button
          onClick={onApply}
          className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export default JobFilters;
