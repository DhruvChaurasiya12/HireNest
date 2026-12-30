import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  UserRound,
  BriefcaseBusiness,
  LayoutDashboard,
  FileText,
  CalendarDays,
  Building2,
  LogOut,
  UserCog,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import {
  getCachedProfile,
  setCachedProfile,
  clearCachedProfile,
} from "../../utils/profileCache";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const isApplicant = user?.role === "applicant";
  const isRecruiter = user?.role === "recruiter";

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const handleLogout = () => {
    clearCachedProfile();
    logout();
    closeMenus();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-indigo-600" : "text-slate-600 hover:text-indigo-600"
    }`;

  const [profileImage, setProfileImage] = useState("");
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.role) {
      setProfileImage("");
      setProfileData(null);
      clearCachedProfile();
      return;
    }

    const cachedProfile = getCachedProfile();

    if (cachedProfile?.role === user.role) {
      setProfileData(cachedProfile);
      setProfileImage(cachedProfile.profile_image || "");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response =
          user.role === "applicant"
            ? await userService.getApplicantProfile()
            : await userService.getRecruiterProfile();

        const profile = response.profile;

        setProfileData(profile);
        setProfileImage(profile?.profile_image || "");
        setCachedProfile(profile);
      } catch (error) {
        console.error("Unable to fetch user profile:", error);
      }
    };

    fetchProfile();
  }, [isAuthenticated, user?.role]);

  const getUserInitial = () =>
    user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Logo */}
        <Link
          to={isRecruiter ? "/recruiter/jobs" : "/"}
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <BriefcaseBusiness size={21} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-slate-900">
            Hire<span className="text-indigo-600">Nest</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          {isApplicant && (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>

              <NavLink to="/jobs" className={navLinkClass}>
                Find Jobs
              </NavLink>
              <NavLink to="/my-applications" className={navLinkClass}>
                My Applications
              </NavLink>
            </>
          )}

          {isRecruiter && (
            <>
              <NavLink to="/recruiter/companies" className={navLinkClass}>
                My Companies
              </NavLink>

              <NavLink to="/recruiter/jobs" className={navLinkClass}>
                Manage Jobs
              </NavLink>

              <NavLink to="/recruiter/applications" className={navLinkClass}>
                Applications
              </NavLink>

              <NavLink to="/recruiter/interviews" className={navLinkClass}>
                Interviews
              </NavLink>
            </>
          )}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600"
              >
                Log In
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50"
              >
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-indigo-100">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-bold text-indigo-700">
                      {getUserInitial()}
                    </div>
                  )}
                </div>

                <div className="max-w-32 text-left">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {profileData?.name || user?.name || "My Account"}
                  </p>
                  <p className="text-xs capitalize text-slate-500">
                    {profileData?.role || user?.role}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {profileData?.name || user?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {profileData?.email || user?.email}
                    </p>
                  </div>

                  <Link
                    to={
                      isRecruiter ? "/recruiter/profile" : "/applicant/profile"
                    }
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white px-5 py-5 shadow-lg lg:hidden">
          <div className="flex flex-col gap-1">
            {isApplicant && (
              <>
                <Link
                  to="/"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  Home
                </Link>
                <Link
                  to="/applicant/profile"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  My Profile
                </Link>

                <Link
                  to="/jobs"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  Find Jobs
                </Link>

                <Link
                  to="/my-applications"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  My Applications
                </Link>
              </>
            )}

            {isRecruiter && (
              <>
                <Link
                  to="/recruiter/profile"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  My Profile
                </Link>

                <Link
                  to="/recruiter/companies"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  My Companies
                </Link>

                <Link
                  to="/recruiter/jobs"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  Manage Jobs
                </Link>

                <Link
                  to="/recruiter/applications"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  Applications
                </Link>

                <Link
                  to="/recruiter/interviews"
                  onClick={closeMenus}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-indigo-50"
                >
                  Interviews
                </Link>
              </>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {!isAuthenticated ? (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"
                >
                  Log In
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenus}
                  className="rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Log Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
