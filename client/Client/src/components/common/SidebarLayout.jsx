import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Briefcase,
  CheckSquare,
  History,
  LayoutDashboard,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Header from "../other/Header";
import { useAuth } from "../../hooks/useAuth";

const ADMIN_NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/employees", label: "Employees", icon: Users },
  { to: "/admin/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/admin/profile", label: "Profile & Security", icon: UserCog },
];

const EMPLOYEE_NAV = [
  { to: "/employee", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/employee/tasks", label: "My Tasks", icon: CheckSquare },
  { to: "/employee/history", label: "Task History", icon: History },
  { to: "/employee/profile", label: "Profile & Security", icon: UserCog },
];

function NavList({ items, onNavigate }) {
  return (
    <nav className="flex flex-col gap-1 px-3 py-4" aria-label="Sidebar Navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function SidebarLayout({ title, children }) {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = user?.role === "admin" ? ADMIN_NAV : EMPLOYEE_NAV;

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-zinc-800 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">EMS Pro</p>
            <p className="text-[11px] text-zinc-400">Task & Workforce Hub</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavList items={navItems} />
        </div>
        <div className="border-t border-zinc-800 p-4 text-xs text-zinc-500">
          <p className="truncate font-medium text-zinc-300">{user?.email}</p>
          <p className="mt-0.5 capitalize">{user?.department || user?.role}</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 flex w-72 max-w-[80vw] flex-col border-r border-zinc-800 bg-zinc-950">
            <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Briefcase className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-white">EMS Pro</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <NavList
                items={navItems}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
