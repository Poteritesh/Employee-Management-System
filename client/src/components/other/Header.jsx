import { LogOut, Menu, ShieldCheck, UserCircle2 } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";

const Header = ({ onOpenMobileNav, title }) => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.info("Logged out successfully");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-950/90 px-4 py-3.5 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        {onOpenMobileNav && (
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 hover:bg-zinc-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {title || "Workspace"}
          </p>
          <h1 className="text-lg font-semibold text-white sm:text-xl">
            Hello, <span className="text-emerald-400">{user?.name || "User"}</span>
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 sm:flex">
          {user?.role === "admin" ? (
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          ) : (
            <UserCircle2 className="h-4 w-4 text-sky-400" />
          )}
          <span className="capitalize font-medium">{user?.role}</span>
          {user?.employeeId && (
            <span className="text-zinc-500">• {user.employeeId}</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">
            {loggingOut ? "Logging out..." : "Logout"}
          </span>
        </button>
      </div>
    </header>
  );
};

export default Header;
