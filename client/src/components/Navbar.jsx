import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, PlusCircle, Briefcase, HandCoins, LayoutDashboard, FileText } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import Logo from "./Logo";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext);

  const handleLogOut = async () => {
    await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/logout`, {
      method: "GET",
      credentials: "include",
    });
    setIsLoggedIn(false);
    navigate("/login");
  };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: "Browse Gigs", path: "/bid", icon: <HandCoins className="w-4 h-4" /> },
    { label: "Post Gig", path: "/gig", icon: <PlusCircle className="w-4 h-4" /> },
    { label: "My Gigs", path: "/mygigs", icon: <Briefcase className="w-4 h-4" /> },
    { label: "My Bids", path: "/mybids", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#f8f9ff]/90 backdrop-blur-md border-b border-[#e1e5f6]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <Logo className="w-5 h-5" />
          <span className="text-xl font-semibold tracking-tight text-[#0f1530]">GigFlow</span>
        </Link>

        {isLoggedIn && (
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition ${active
                    ? "bg-[#eef1ff] text-[#3050e0]"
                    : "text-[#5b6178] hover:text-[#0f1530] hover:bg-white"
                    }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {isLoggedIn ? (
            <button
              onClick={handleLogOut}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5b6178] hover:text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-full transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="bg-[#3050e0] hover:bg-[#2541c4] text-white text-sm font-semibold px-5 py-2 rounded-full transition"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      {isLoggedIn && (
        <div className="md:hidden border-t border-[#e1e5f6] px-3 py-2 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${active
                  ? "bg-[#eef1ff] text-[#3050e0]"
                  : "text-[#5b6178] hover:bg-white"
                  }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};

export default Navbar;
