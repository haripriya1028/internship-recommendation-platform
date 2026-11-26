import { Link, useLocation, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("name");
    localStorage.removeItem("role");
    navigate("/");
  };

  const isAdmin = localStorage.getItem("role") === "admin";
  const homePath = isAdmin ? "/admin" : "/profile";
  const roleLinks = isAdmin
    ? [{ to: "/admin", label: "Admin dashboard" }]
    : [
        { to: "/profile", label: "Profile" },
        { to: "/recommendations", label: "Recommendations" },
      ];

  const navItems = [
    ...roleLinks,
    { to: "/applications", label: "Applications" },
    { to: "/browse-internships", label: "Browse Internships" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link to={homePath} className="text-lg font-bold tracking-tight text-slate-950">
          InternFlow
        </Link>

        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-xl px-2 py-2 text-sm font-medium transition duration-200 sm:px-3 ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={logout}
            className="ml-1 inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 sm:px-4"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;