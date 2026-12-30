import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  Search,
  MapPin,
  ArrowRight,
  BriefcaseBusiness,
  Code2,
  Palette,
  BarChart3,
  Megaphone,
  Headphones,
  Sparkles,
  FileText,
  Target,
  Users,
  Building2,
  CheckCircle2,
  TrendingUp,
  CalendarDays,
  Zap,
  ChevronRight,
  Bot,
  Rocket,
  ShieldCheck,
} from "lucide-react";

const categories = [
  {
    name: "Technology",
    icon: Code2,
    description: "Software, IT & Engineering",
  },
  { name: "Design", icon: Palette, description: "UI/UX & Creative roles" },
  {
    name: "Marketing",
    icon: Megaphone,
    description: "Growth & Digital marketing",
  },
  { name: "Finance", icon: BarChart3, description: "Finance & Accounting" },
  {
    name: "Customer Support",
    icon: Headphones,
    description: "Support & Operations",
  },
  {
    name: "Other",
    icon: BriefcaseBusiness,
    description: "Explore other opportunities",
  },
];

const features = [
  {
    icon: Sparkles,
    title: "AI Resume Analysis",
    description:
      "Understand your resume strengths, identify missing skills and get actionable suggestions to improve your profile.",
    color: "indigo",
  },
  {
    icon: Target,
    title: "Personalized Career Guidance",
    description:
      "Discover career paths that align with your skills, interests and professional goals.",
    color: "violet",
  },
  {
    icon: FileText,
    title: "Application Tracking",
    description:
      "Keep track of your applications, monitor their progress and stay informed about every update.",
    color: "blue",
  },
  {
    icon: Zap,
    title: "Smarter Job Discovery",
    description:
      "Find relevant opportunities through job search and filters that simplify your job hunt.",
    color: "amber",
  },
];

const colorStyles = {
  indigo: "bg-indigo-50 text-indigo-600",
  violet: "bg-violet-50 text-violet-600",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-600",
};

function Home() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const isApplicant = isAuthenticated && user?.role === "applicant";

  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());

    navigate(`/jobs?${params.toString()}`);
  };

  const searchCategory = (category) => {
    navigate(`/jobs?search=${encodeURIComponent(category)}`);
  };

  const popularSearch = (value) => {
    setKeyword(value);
    navigate(`/jobs?search=${encodeURIComponent(value)}`);
  };

  return (
    <main className="overflow-hidden bg-white">
      {/* ================= HERO ================= */}
      <section className="relative bg-[#F8F9FF]">
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-indigo-200/30 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-violet-200/20 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-10 lg:py-28">
          {/* LEFT CONTENT */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-semibold tracking-wide text-indigo-700 shadow-sm">
              <Sparkles size={15} />
              YOUR CAREER, YOUR NEXT CHAPTER
            </div>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-950 sm:text-5xl lg:text-[62px]">
              Find the job.
              <span className="mt-2 block text-indigo-600">
                Build your future.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Your next opportunity is closer than you think. Discover
              meaningful jobs, showcase your potential and make smarter career
              decisions with HireNest.
            </p>

            {/* SEARCH BAR */}
            <form
              onSubmit={handleSearch}
              className="mt-9 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_15px_50px_-20px_rgba(79,70,229,0.2)] sm:flex sm:items-center"
            >
              <div className="flex flex-1 items-center gap-3 px-3 py-2">
                <Search className="shrink-0 text-indigo-500" size={21} />

                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skills or keywords"
                  className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="mx-3 hidden h-9 w-px bg-slate-200 sm:block" />

              <div className="flex flex-1 items-center gap-3 px-3 py-2">
                <MapPin className="shrink-0 text-indigo-500" size={21} />

                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or location"
                  className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-200 sm:mt-0 sm:w-auto"
              >
                Find Jobs
                <ArrowRight size={17} />
              </button>
            </form>

            {/* POPULAR SEARCHES */}
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium text-slate-500">Popular:</span>

              {["Frontend Developer", "Backend Developer", "Internship"].map(
                (item) => (
                  <button
                    key={item}
                    onClick={() => popularSearch(item)}
                    className="text-indigo-600 transition hover:text-indigo-800 hover:underline"
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-5 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-500" />
                Easy job discovery
              </div>

              <div className="flex items-center gap-2">
                <Bot size={18} className="text-indigo-500" />
                AI-powered tools
              </div>
            </div>
          </div>

          {/* RIGHT DASHBOARD VISUAL */}
          <div className="relative mx-auto w-full max-w-[520px] lg:ml-auto">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[20px] border-indigo-100/60" />

            <div className="relative rounded-[28px] border border-indigo-100 bg-white p-5 shadow-[0_25px_80px_-25px_rgba(79,70,229,0.25)] sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    YOUR CAREER WORKSPACE
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    Ready for your next move?
                  </h3>
                </div>

                <div className="rounded-2xl bg-indigo-50 p-3 text-indigo-600">
                  <TrendingUp size={25} />
                </div>
              </div>

              {/* RESUME CARD */}
              <div className="mt-7 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-indigo-100">
                    <Sparkles size={17} />
                    AI Resume Insights
                  </div>

                  <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold">
                    SAMPLE
                  </span>
                </div>

                <div className="mt-6 flex items-end gap-2">
                  <span className="text-5xl font-extrabold tracking-tight">
                    92%
                  </span>

                  <span className="mb-2 text-sm text-indigo-100">
                    Resume match
                  </span>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-[92%] rounded-full bg-white" />
                </div>

                <p className="mt-3 text-xs text-indigo-100">
                  Illustrative preview of AI-powered resume analysis.
                </p>
              </div>

              {/* FEATURE LIST */}
              <div className="mt-7 space-y-5">
                {[
                  {
                    icon: BriefcaseBusiness,
                    title: "Explore opportunities",
                    subtitle: "Find jobs that match your goals",
                  },
                  {
                    icon: FileText,
                    title: "Improve your resume",
                    subtitle: "Get intelligent resume insights",
                  },
                  {
                    icon: Target,
                    title: "Plan your career",
                    subtitle: "Discover your next direction",
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-center gap-4">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <item.icon size={20} />
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.subtitle}
                      </p>
                    </div>

                    <CheckCircle2
                      size={19}
                      className="ml-auto shrink-0 text-emerald-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* FLOATING CARD */}
            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Rocket size={22} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  Your journey starts here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Make your next move count.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= VALUE PROPOSITION ================= */}
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-9 sm:grid-cols-3 sm:px-8">
          {[
            {
              icon: Search,
              title: "Discover opportunities",
              description: "Explore roles across industries.",
            },
            {
              icon: Sparkles,
              title: "Grow with AI",
              description: "Get smarter career insights.",
            },
            {
              icon: TrendingUp,
              title: "Track your progress",
              description: "Stay updated on applications.",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-4">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <item.icon size={22} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section id="jobs" className="bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                EXPLORE OPPORTUNITIES
              </span>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Find your place to grow.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
                Explore different industries and discover opportunities that
                match your skills and ambitions.
              </p>
            </div>

            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:gap-3"
            >
              Explore all jobs
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => searchCategory(category.name)}
                className="group flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_15px_40px_-20px_rgba(79,70,229,0.3)]"
              >
                <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                  <category.icon size={25} />
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{category.name}</h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {category.description}
                  </p>
                </div>

                <ChevronRight
                  size={20}
                  className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section
        id="features"
        className="bg-[#F8F9FF] px-5 py-20 sm:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
              WHY HIRENEST
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              More than just a job portal.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Everything you need to discover opportunities, improve your
              profile and move forward with confidence.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-100 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-100/40"
              >
                <div
                  className={`mb-6 inline-flex rounded-2xl p-4 ${colorStyles[feature.color]}`}
                >
                  <feature.icon size={25} />
                </div>

                <h3 className="text-lg font-bold leading-snug text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= AI TOOLS ================= */}
      <section className="bg-white px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
              INTELLIGENT CAREER TOOLS
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Give your career an AI advantage.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
              Make better career decisions with intelligent tools designed to
              help you move forward.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* CAREER GUIDANCE */}
            <div className="group relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-white p-8 sm:p-10">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-100/70 blur-2xl" />

              <div className="relative">
                <div className="inline-flex rounded-2xl bg-indigo-100 p-4 text-indigo-600">
                  <Target size={30} />
                </div>

                <div className="mt-7">
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                    FIND YOUR DIRECTION
                  </span>

                  <h3 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    AI Career Guidance
                  </h3>

                  <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
                    Discover career paths that align with your skills, interests
                    and experience. Get personalized recommendations to plan
                    your professional journey.
                  </p>
                </div>

                <ul className="mt-7 space-y-3 text-sm text-slate-600">
                  {[
                    "Personalized career recommendations",
                    "Identify skills you need to improve",
                    "Explore suitable career opportunities",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-emerald-500"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/career-guidance"
                  className="mt-9 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 hover:gap-3"
                >
                  Explore Career Guidance
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            {/* ATS SCORE */}
            <div className="group relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-white p-8 sm:p-10">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-100/70 blur-2xl" />

              <div className="relative">
                <div className="inline-flex rounded-2xl bg-violet-100 p-4 text-violet-600">
                  <FileText size={30} />
                </div>

                <div className="mt-7">
                  <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                    STAND OUT FROM THE CROWD
                  </span>

                  <h3 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    AI ATS Resume Checker
                  </h3>

                  <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
                    Analyze your resume against a job description and understand
                    how well it matches the role. Find gaps and improve your
                    resume.
                  </p>
                </div>

                <ul className="mt-7 space-y-3 text-sm text-slate-600">
                  {[
                    "Get an ATS compatibility score",
                    "Identify missing keywords",
                    "Receive actionable resume suggestions",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-emerald-500"
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/ats-score"
                  className="mt-9 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 hover:gap-3"
                >
                  Check ATS Score
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= RECRUITER SECTION ================= */}
      {!isAuthenticated && (
        <section
          id="recruiters"
          className="bg-white px-5 py-16 sm:px-8 lg:py-20"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 overflow-hidden rounded-[32px] bg-[#111827] px-7 py-12 text-white sm:px-12 lg:grid-cols-2 lg:px-16 lg:py-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-indigo-300">
                <Building2 size={16} />
                BUILT FOR RECRUITERS
              </div>

              <h2 className="mt-7 text-3xl font-extrabold leading-tight sm:text-4xl">
                Find the right talent.
                <span className="mt-2 block text-indigo-400">
                  Build great teams.
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-slate-400">
                Manage your companies, publish job openings, review applicants
                and coordinate interviews from one centralized workspace.
              </p>

              <ul className="mt-8 space-y-4 text-sm text-slate-300">
                {[
                  "Manage company profiles",
                  "Create and manage job openings",
                  "Review and shortlist applicants",
                  "Schedule and manage interviews",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-emerald-400"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                to="/register?role=recruiter"
                className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-indigo-50"
              >
                Start Hiring
                <ArrowRight size={17} />
              </Link>
            </div>

            {/* RECRUITER WORKSPACE PREVIEW */}
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    RECRUITER WORKSPACE
                  </p>
                  <h3 className="mt-2 text-xl font-bold">
                    Hiring made simpler.
                  </h3>
                </div>

                <div className="rounded-xl bg-indigo-500/15 p-3 text-indigo-400">
                  <Building2 size={27} />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  ["01", "Create jobs", BriefcaseBusiness],
                  ["02", "Review applicants", Users],
                  ["03", "Shortlist talent", CheckCircle2],
                  ["04", "Schedule interviews", CalendarDays],
                ].map(([number, title, Icon]) => (
                  <div
                    key={number}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition hover:bg-white/[0.08]"
                  >
                    <p className="text-2xl font-extrabold text-indigo-400">
                      {number}
                    </p>

                    <Icon size={21} className="mt-4 text-slate-400" />

                    <p className="mt-3 text-sm font-semibold text-slate-200">
                      {title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= FINAL CTA ================= */}
      <section className="bg-[#F8F9FF] px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Sparkles size={27} />
          </div>

          <h2 className="mt-7 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Your next opportunity is waiting.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-500">
            Explore opportunities, showcase your skills and take the next step
            towards achieving your career goals.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to={isAuthenticated ? "/jobs" : "/register"}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              {isAuthenticated ? "Explore Jobs" : "Get Started"}
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/jobs"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* ================= APPLICANT INTERVIEW SHORTCUT ================= */}
      {isApplicant && (
        <Link
          to="/applicant/interviews"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-indigo-600 px-5 py-4 text-sm font-semibold text-white shadow-xl shadow-indigo-300/40 transition hover:-translate-y-1 hover:bg-indigo-700"
          aria-label="View scheduled interviews"
        >
          <CalendarDays size={20} />
          <span>My Interviews</span>
        </Link>
      )}
    </main>
  );
}

export default Home;
