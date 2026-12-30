import { Link } from "react-router-dom";
import { FiBriefcase } from "react-icons/fi";

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex flex-col">
      {/* Fixed Header */}
      <nav className="relative z-50 h-20 shrink-0 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between px-6 md:px-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-2 rounded-lg">
              <FiBriefcase size={22} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              Hire<span className="text-indigo-600">Nest</span>
            </span>
          </Link>

          <div className="ml-auto text-sm text-slate-500">
            Your next opportunity starts here.
          </div>
        </div>
      </nav>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <main className="min-h-full flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-slate-900">{title}</h1>

              <p className="text-slate-500 mt-2 text-sm">{subtitle}</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
              {children}
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-slate-400 py-5">
          © {new Date().getFullYear()} HireNest. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AuthLayout;
