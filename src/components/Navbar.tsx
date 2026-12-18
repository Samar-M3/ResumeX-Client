import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiLogOut, FiUser } from "react-icons/fi";
import Logo from "../assets/logooo.png";
import { useAuth } from "../context/auth-context";

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: "Analyzer", path: "/analyzer" },
    { name: "Features", path: "/features" },
    { name: "How it Works", path: "/howitworks" },
    { name: "Pricing", path: "/pricing" },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/70 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex justify-between items-center">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 group"
        >
          <img
            className="w-10 h-10 object-contain rounded-xl bg-slate-900 p-1 group-hover:scale-105 transition-transform"
            src={Logo}
            alt="ResumeX"
          />
          <span className="text-xl font-extrabold text-slate-900 tracking-tight">
            Resume<span className="text-indigo-600">X</span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`font-medium text-sm lg:text-base transition-colors ${
                  active
                    ? "text-indigo-600 font-semibold"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Auth CTA buttons */}
        <div className="hidden md:flex items-center gap-3 sm:gap-4">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/analyzer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
              >
                <FiUser className="size-4 text-indigo-600" />
                <span>{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-rose-600 px-3 py-2 transition-colors cursor-pointer"
              >
                <FiLogOut className="size-4" />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm sm:text-base font-semibold text-slate-700 hover:text-indigo-600 transition-colors px-3 py-2"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="text-sm sm:text-base font-semibold bg-slate-900 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-full shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {mobileOpen ? <FiX className="size-6" /> : <FiMenu className="size-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-base font-medium text-slate-700 hover:text-indigo-600"
            >
              {item.name}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <span className="text-sm font-semibold text-slate-700 py-1">
                  Signed in as {user.username}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-left text-sm font-semibold text-rose-600 py-2 cursor-pointer"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-base font-semibold text-slate-700"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-full bg-indigo-600 text-white font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
