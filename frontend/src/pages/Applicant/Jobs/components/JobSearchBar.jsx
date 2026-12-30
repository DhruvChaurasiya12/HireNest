import { Search, MapPin } from "lucide-react";

const JobSearchBar = ({
  keyword,
  location,
  setKeyword,
  setLocation,
  onSearch,
}) => {
  return (
    <form
      onSubmit={onSearch}
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:flex-row md:items-center"
    >
      <div className="flex flex-1 items-center gap-3 px-3">
        <Search size={20} className="shrink-0 text-indigo-500" />

        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Job title, skills or company"
          className="w-full py-3 text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      <div className="hidden h-9 w-px bg-slate-200 md:block" />

      <div className="flex flex-1 items-center gap-3 px-3">
        <MapPin size={20} className="shrink-0 text-indigo-500" />

        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City or location"
          className="w-full py-3 text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      <button
        type="submit"
        className="rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        Search Jobs
      </button>
    </form>
  );
};

export default JobSearchBar;
