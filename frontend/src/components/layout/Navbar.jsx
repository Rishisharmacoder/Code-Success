import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../authSlice";
import Icon from "../ui/Icon";
import ThemeToggle from "../ui/ThemeToggle";

const navLinks = [
  { to: "/problems", label: "Problems" },
  { to: "/discuss", label: "Discuss" },
  { to: "/contests", label: "Contest" },
  { to: "/game", label: "Game" },
  { to: "/interview", label: "Interview" },
  { to: "/chat", label: "Chat" },
  { to: "/leaderboard", label: "Leaderboard" },
];

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `py-4 text-body-md font-medium transition-colors border-b-2 ${
          isActive
            ? "text-primary border-primary"
            : "text-on-surface-variant border-transparent hover:text-primary"
        }`
      }
    >
      {label}
    </NavLink>
  );
}

export default function Navbar({ variant = "app" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-outline-variant bg-surface">
      <div className="mx-auto flex h-16 max-w-container-max items-center justify-between px-margin-mobile md:px-margin-desktop">
        <div className="flex items-center gap-6 md:gap-8">
          <NavLink
            to="/"
            className="text-headline-lg text-primary tracking-tight"
          >
            Code Success
          </NavLink>
          {variant === "app" && (
            <div className="hidden lg:flex items-center gap-6">
              {navLinks.map((l) => (
                <NavItem key={l.to} {...l} />
              ))}
              {isAuthenticated && (
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `py-4 text-body-md font-medium transition-colors border-b-2 ${
                      isActive
                        ? "text-primary border-primary"
                        : "text-on-surface-variant border-transparent hover:text-primary"
                    }`
                  }
                >
                  Dashboard
                </NavLink>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                className="hidden sm:flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-1.5 hover:border-primary transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary/20 text-primary text-code-sm font-semibold">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    (user?.firstName || "U").charAt(0).toUpperCase()
                  )}
                </span>
                <span className="text-body-md text-on-surface">
                  {user?.firstName}
                </span>
              </NavLink>
              {user?.role === "admin" && (
                <NavLink
                  to="/admin"
                  className="hidden md:inline-flex text-body-md text-secondary hover:text-on-surface transition-colors"
                >
                  Admin
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex text-body-md text-on-surface-variant hover:text-primary px-2 cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="text-body-md text-on-surface-variant hover:text-primary px-2"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/signup"
                className="rounded bg-primary px-4 py-2 text-body-md font-medium text-on-primary hover:bg-primary-fixed-dim transition-colors"
              >
                Start Learning
              </NavLink>
            </>
          )}
          <button
            type="button"
            className="lg:hidden p-2 text-on-surface-variant hover:text-primary cursor-pointer"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-surface-container-low px-margin-mobile py-3 flex flex-col gap-1">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2 rounded text-body-md ${isActive ? "bg-surface-container text-primary" : "text-on-surface-variant"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded text-body-md ${isActive ? "bg-surface-container text-primary" : "text-on-surface-variant"}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded text-body-md ${isActive ? "bg-surface-container text-primary" : "text-on-surface-variant"}`
                }
              >
                Profile
              </NavLink>
              {user?.role === "admin" && (
                <NavLink
                  to="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="px-3 py-2 text-secondary"
                >
                  Admin
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 text-left text-error cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded text-body-md text-on-surface-variant"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded text-body-md text-primary font-medium"
              >
                Start Learning
              </NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
