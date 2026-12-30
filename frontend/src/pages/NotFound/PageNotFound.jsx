import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, SearchX } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl text-center">
        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex h-40 w-40 items-center justify-center rounded-full bg-blue-50">
          <div className="absolute inset-4 rounded-full border-2 border-dashed border-blue-200" />
          <SearchX size={76} className="text-blue-600" strokeWidth={1.5} />
          <span className="absolute -right-2 top-3 rounded-xl bg-indigo-600 px-3 py-1.5 text-sm font-bold text-white shadow-lg">
            404
          </span>
        </div>

        {/* Content */}
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
          Page Not Found
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Oops! Lost your way?
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-slate-500">
          The page you're looking for doesn't exist, may have been moved, or is
          temporarily unavailable. Let's get you back on track.
        </p>

        {/* Actions */}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98]"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>

        {/* Branding */}
        <div className="mt-16 border-t border-slate-200 pt-6">
          <p className="text-sm font-semibold text-slate-400">
            Hire<span className="text-blue-600">Nest</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Find your next opportunity.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
