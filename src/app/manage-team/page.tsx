"use client";
import Link from "next/link";
import React from "react";
import CustomSelect from "../../components/CustomSelect";

type Member = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};

type Auth = { id: string; role: "admin" | "member" };

const initialsFor = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

export default function ManageTeamPage() {
  const [auth, setAuth] = React.useState<Auth | null>(null);
  const [members, setMembers] = React.useState<Member[]>([]);
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  });
  const [search, setSearch] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  });

  const loadAuth = React.useCallback(async () => {
    const res = await fetch("/api/me");
    if (res.ok) {
      const data = await res.json();
      setAuth(data);
    }
  }, []);

  const loadMembers = React.useCallback(async () => {
    const res = await fetch("/api/team");
    if (res.ok) {
      const data = await res.json();
      setMembers(data);
    }
  }, []);

  React.useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  React.useEffect(() => {
    if (auth?.role === "admin") {
      loadMembers();
    }
  }, [auth, loadMembers]);

  const addMember = async () => {
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ name: "", email: "", password: "", role: "member" });
      loadMembers();
    }
  };

  const deleteMember = async (id: string) => {
    const res = await fetch(`/api/team/${id}`, { method: "DELETE" });
    if (res.ok) {
      loadMembers();
    }
  };

  const startEdit = (member: Member) => {
    setEditingId(member._id);
    setEditForm({
      name: member.name,
      email: member.email,
      password: "",
      role: member.role,
    });
  };

  const updateMember = async () => {
    if (!editingId) return;
    const payload: Record<string, string> = {
      name: editForm.name,
      email: editForm.email,
      role: editForm.role,
    };
    if (editForm.password) payload.password = editForm.password;

    const res = await fetch(`/api/team/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingId(null);
      setEditForm({ name: "", email: "", password: "", role: "member" });
      loadMembers();
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen bg-[#f8f6f2] text-slate-900 p-8">
        Loading...
      </div>
    );
  }

  if (auth.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#0f172a] text-slate-100 p-8">
        <p className="mb-2 text-lg">Admin access required.</p>
        <Link className="text-amber-300 underline" href="/dashboard">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_10%_10%,#ffe8c8,transparent),radial-gradient(900px_circle_at_90%_0%,#dbeafe,transparent)] bg-[#f8f6f2]">
      <div className="flex min-h-screen">
        <aside className="w-72 bg-[#0f172a] text-slate-100 flex flex-col border-r border-slate-800">
          <div className="flex items-center gap-3 p-6 border-b border-slate-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400 text-lg font-bold text-slate-900">
              W
            </div>
            <div>
              <span className="block text-lg font-semibold tracking-wide">
                Workspace
              </span>
              <span className="text-xs text-slate-400">
                Team daily tracker
              </span>
            </div>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-4 text-sm">
            <div className="space-y-1">
              <Link
                href="/dashboard"
                className="flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  D
                </span>
                Dashboard
              </Link>
              <Link
                href="/assign-tasks"
                className="flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                  A
                </span>
                Assign Tasks
              </Link>
              <Link
                href="/manage-team"
                className="flex items-center gap-3 rounded-xl px-4 py-2 bg-slate-800/60 hover:bg-slate-800 transition"
              >
                <span className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  M
                </span>
                Manage Team
              </Link>
            </div>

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

        <main className="flex-1 p-8 text-slate-900">
          <section className="max-w-4xl rounded-2xl bg-white/90 p-6 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.35)] border border-white/40 animate-fade-up">
            <div>
              <h1 className="text-3xl font-semibold">Team Management</h1>
              <p className="text-sm text-slate-500 italic">Manage roster</p>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">
                  Add Member
                </p>
                <div className="mt-3 grid gap-3 md:grid-cols-[1.3fr_1.3fr_1fr_auto]">
                  <input
                    className="rounded-xl border border-slate-200 px-3 py-2"
                    placeholder="Name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                  <input
                    className="rounded-xl border border-slate-200 px-3 py-2"
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                  <input
                    className="rounded-xl border border-slate-200 px-3 py-2"
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                  />
                  <button
                    onClick={addMember}
                    className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                  >
                    + Add
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">
                  Search
                </p>
                <input
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2"
                  placeholder="Search by name or email"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
                Active Roster ({members.length})
              </div>
              <div className="divide-y divide-slate-200">
                {members
                  .filter((member) => {
                    if (!search.trim()) return true;
                    const q = search.toLowerCase();
                    return (
                      member.name.toLowerCase().includes(q) ||
                      member.email.toLowerCase().includes(q)
                    );
                  })
                  .map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center justify-between px-5 py-4"
                  >
                    {editingId === member._id ? (
                      <div className="flex flex-1 flex-col gap-3">
                        <div className="grid gap-3 md:grid-cols-3">
                          <input
                            className="rounded-xl border border-slate-200 px-3 py-2"
                            placeholder="Name"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                name: e.target.value,
                              }))
                            }
                          />
                          <input
                            className="rounded-xl border border-slate-200 px-3 py-2"
                            placeholder="Email"
                            value={editForm.email}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                email: e.target.value,
                              }))
                            }
                          />
                          <CustomSelect
                            value={editForm.role}
                            options={[
                              { value: "member", label: "Member" },
                              { value: "admin", label: "Admin" },
                            ]}
                            onChange={(value) =>
                              setEditForm((prev) => ({
                                ...prev,
                                role: value,
                              }))
                            }
                          />
                        </div>
                        <input
                          className="rounded-xl border border-slate-200 px-3 py-2"
                          type="password"
                          placeholder="New password (optional)"
                          value={editForm.password}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              password: e.target.value,
                            }))
                          }
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={updateMember}
                            className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-800"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-semibold">
                            {initialsFor(member.name)}
                          </div>
                          <div>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-xs uppercase tracking-widest text-slate-400">
                              {member.role === "admin"
                                ? "Team lead"
                                : "Team member"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => startEdit(member)}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                          >
                            Update
                          </button>
                          <button
                            onClick={() => deleteMember(member._id)}
                            className="rounded-lg border border-rose-200 px-3 py-1 text-sm text-rose-600 hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
                {!members.length && (
                  <div className="px-5 py-6 text-sm text-slate-500">
                    No members yet.
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
