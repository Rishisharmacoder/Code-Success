import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../authSlice";
import Icon from "./Icon";
import ThemeToggle from "../ui/ThemeToggle";

const NAV = [
  { key: "problems", to: "/problems", label: "Problems", icon: "code" },
  { key: "discuss", to: "/discuss", label: "Discuss", icon: "forum" },
  { key: "contests", to: "/contests", label: "Contest", icon: "emoji_events" },
  { key: "game", to: "/game", label: "Game", icon: "stadia_controller" },
  { key: "interview", to: "/interview", label: "Interview", icon: "record_voice_over" },
  { key: "chat", to: "/chat", label: "Chat", icon: "chat" },
  { key: "leaderboard", to: "/leaderboard", label: "Leaderboard", icon: "leaderboard" },
];

const USER_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/profile", label: "Profile", icon: "person" },
];

export default function StitchNavbar({ active = null, brandIcon = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [open, setOpen] = useState(false);

  const logout = () => {
    dispatch(logoutUser());
    navigate("/");
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full shrink-0 border-b border-outline-variant bg-surface">
      <div className="mx-auto flex h-16 w-full max-w-container-max items-center justify-between px-margin-mobile md:px-margin-desktop">
        <div className="flex items-center gap-4 md:gap-6">
          <NavLink to="/" className="flex items-center gap-2 text-headline-lg tracking-tight text-primary">
            {brandIcon && <Icon name="terminal" filled className="text-primary" />}
            Code Success
          </NavLink>
          <nav className="hidden md:flex items-center gap-1 h-full">
            {NAV.map((n) => (
              <NavLink key={n.key} to={n.to}
                className={`font-body-md transition-colors duration-200 active:scale-95 h-16 flex items-center px-2.5 ${
                  active === n.key ? "font-bold text-primary border-b-2 border-primary" : "text-on-surface-variant font-medium hover:text-primary"
                }`}
              >
                {n.label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <NavLink to="/dashboard"
                className={`font-body-md transition-colors duration-200 active:scale-95 h-16 flex items-center px-2.5 ${
                  active === "dashboard" ? "font-bold text-primary border-b-2 border-primary" : "text-on-surface-variant font-medium hover:text-primary"
                }`}
              >
                Dashboard
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard"
                className="hidden lg:inline font-body-md text-on-surface-variant hover:text-primary"
              >
                Dashboard
              </NavLink>
              <NavLink to="/profile"
                className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant bg-primary/20 text-code-sm font-semibold text-primary"
              >
                {(user?.firstName || "U").charAt(0).toUpperCase()}
              </NavLink>
              {user?.role === "admin" && (
                <NavLink to="/admin" className="hidden md:inline text-secondary hover:text-on-surface text-body-md">
                  Admin
                </NavLink>
              )}
              <button type="button" onClick={logout}
                className="hidden md:inline px-4 py-2 border border-outline-variant rounded font-label-caps text-label-caps text-on-surface hover:bg-surface-variant transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="font-medium text-on-surface-variant transition-colors hover:text-primary">
                Sign In
              </NavLink>
              <NavLink to="/signup"
                className="rounded bg-primary px-4 py-2 font-body-md font-medium text-on-primary transition-colors hover:bg-surface-tint active:scale-95"
              >
                Start Learning
              </NavLink>
            </>
          )}
          <button type="button" className="md:hidden p-2 text-on-surface-variant cursor-pointer" onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setOpen(false)} />
          <div className="fixed bottom-0 left-0 right-0 top-16 z-50 flex flex-col overflow-y-auto bg-surface-container border-t border-outline-variant md:hidden">
            {isAuthenticated && (
              <div className="flex items-center gap-3 border-b border-outline-variant px-4 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-primary/20 text-code-sm font-semibold text-primary">
                  {(user?.firstName || "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">{user?.firstName} {user?.lastName || ""}</p>
                  <p className="text-code-sm text-on-surface-variant">{user?.emailId}</p>
                </div>
              </div>
            )}
            <div className="flex-1 px-3 py-3 space-y-0.5">
              {NAV.map((n) => (
                <NavLink key={n.key} to={n.to} onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-body-md transition-colors ${
                    active === n.key ? "bg-primary/10 text-primary font-medium" : "text-on-surface-variant hover:bg-surface-variant hover:text-on-surface"
                  }`}
                >
                  <Icon name={n.icon} size={20} />
                  {n.label}
                </NavLink>
              ))}
              {isAuthenticated && (
                <>
                  <div className="my-2 border-t border-outline-variant" />
                  {USER_NAV.map((n) => (
                    <NavLink key={n.to} to={n.to} onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-body-md text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors"
                    >
                      <Icon name={n.icon} size={20} />
                      {n.label}
                    </NavLink>
                  ))}
                  {user?.role === "admin" && (
                    <NavLink to="/admin" onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-body-md text-secondary hover:bg-surface-variant transition-colors"
                    >
                      <Icon name="admin_panel_settings" size={20} />
                      Admin Panel
                    </NavLink>
                  )}
                </>
              )}
            </div>
            {isAuthenticated ? (
              <div className="border-t border-outline-variant px-3 py-3">
                <button type="button" onClick={logout}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-body-md text-error hover:bg-error/10 transition-colors cursor-pointer"
                >
                  <Icon name="logout" size={20} />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="border-t border-outline-variant px-3 py-3 flex flex-col gap-2">
                <NavLink to="/login" onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl px-3 py-2.5 font-body-md text-on-surface-variant hover:bg-surface-variant transition-colors"
                >
                  Sign In
                </NavLink>
                <NavLink to="/signup" onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-xl px-3 py-2.5 font-body-md font-medium text-on-primary bg-primary hover:bg-surface-tint transition-colors"
                >
                  Start Learning
                </NavLink>
              </div>
            )}
          </div>
        </>
      )}
    </header>
  );
}
