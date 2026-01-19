"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";

type Auth = { id: string; role: "admin" | "member" };

const isActivePath = (pathname: string, target: string) =>
  pathname === target || pathname.startsWith(`${target}/`);

export default function AppSidebar() {
  const pathname = usePathname();
  const [role, setRole] = React.useState<Auth["role"] | null>(null);

  React.useEffect(() => {
    const loadAuth = async () => {
      try {
        const res = await fetch("/api/me");
        if (!res.ok) return;
        const data = (await res.json()) as Auth;
        setRole(data.role);
      } catch {
        // ignore auth errors in sidebar
      }
    };
    loadAuth();
  }, []);

  return (
    <aside className="w-72 bg-[#0f172a] text-slate-100 flex flex-col border-r border-slate-800">
      <div className="flex items-center gap-3 p-6 border-b border-slate-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400 text-lg font-bold text-slate-900">
          W
        </div>
        <div>
          <span className="block text-lg font-semibold tracking-wide">
            Workspace
          </span>
          <span className="text-xs text-slate-400">Team daily tracker</span>
        </div>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-4 text-sm">
        <div className="space-y-1">
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 rounded-xl px-4 py-2 transition ${
              isActivePath(pathname, "/dashboard")
                ? "bg-slate-800/60 text-white"
                : "hover:bg-slate-800/60 text-slate-300"
            }`}
          >
            <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
              D
            </span>
            Dashboard
          </Link>
          {role === "admin" && (
            <>
              <Link
                href="/assign-tasks"
                className={`flex items-center gap-3 rounded-xl px-4 py-2 transition ${
                  isActivePath(pathname, "/assign-tasks")
                    ? "bg-slate-800/60 text-white"
                    : "hover:bg-slate-800/60 text-slate-300"
                }`}
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  A
                </span>
                Assign Tasks
              </Link>
              <Link
                href="/manage-team"
                className={`flex items-center gap-3 rounded-xl px-4 py-2 transition ${
                  isActivePath(pathname, "/manage-team")
                    ? "bg-slate-800/60 text-white"
                    : "hover:bg-slate-800/60 text-slate-300"
                }`}
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  M
                </span>
                Manage Team
              </Link>
            </>
          )}
        </div>

        {role === "admin" && (
          <>
            <div className="h-px bg-slate-800" />
            <div className="space-y-1 text-slate-300">
              <button
                type="button"
                className="w-full flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  E
                </span>
                Export Backup
              </button>
              <button
                type="button"
                className="w-full flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  I
                </span>
                Import JSON
              </button>
              <button
                type="button"
                className="w-full flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  C
                </span>
                Export CSV
              </button>
            </div>
          </>
        )}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button
          className="w-full rounded-xl bg-rose-500 px-4 py-2 font-medium text-white hover:bg-rose-600 transition"
          onClick={async () => {
            const res = await fetch("/api/logout", { method: "POST" });
            if (res.ok) window.location.href = "/login";
          }}
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
