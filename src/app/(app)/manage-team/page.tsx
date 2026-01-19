"use client";
import Link from "next/link";
import React from "react";
import CustomSelect from "../../../components/CustomSelect";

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
  const [showAddPassword, setShowAddPassword] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "member",
  });
  const [showEditPassword, setShowEditPassword] = React.useState(false);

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
      setShowAddPassword(false);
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
    setShowEditPassword(false);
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
      setShowEditPassword(false);
      loadMembers();
    }
  };

  if (!auth) {
    return <main className="flex-1 p-8 text-slate-900">Loading...</main>;
  }

  if (auth.role !== "admin") {
    return (
      <main className="flex-1 p-8 text-slate-900">
        <p className="mb-2 text-lg">Admin access required.</p>
        <Link className="text-amber-600 underline" href="/dashboard">
          Go to Dashboard
        </Link>
      </main>
    );
  }

  return (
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
                    autoComplete="off"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                  <input
                    className="rounded-xl border border-slate-200 px-3 py-2"
                    placeholder="Email"
                    autoComplete="off"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                  <div className="relative">
                    <input
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-10"
                      type={showAddPassword ? "text" : "password"}
                      placeholder="Password"
                      autoComplete="off"
                      value={form.password}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowAddPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={
                        showAddPassword ? "Hide password" : "Show password"
                      }
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        {showAddPassword ? (
                          <>
                            <path d="M3 3l18 18" />
                            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                            <path d="M9.9 4.2A9.7 9.7 0 0 1 12 4c5 0 9.3 3 10.9 7.5a11.7 11.7 0 0 1-3.2 4.7" />
                            <path d="M6.3 6.3A11.3 11.3 0 0 0 1.1 11.5a11.8 11.8 0 0 0 5.2 5.3A10.3 10.3 0 0 0 12 19c1.4 0 2.8-.3 4-.8" />
                          </>
                        ) : (
                          <>
                            <path d="M1.1 12C2.7 7.5 7 4 12 4s9.3 3.5 10.9 8c-1.6 4.5-5.9 8-10.9 8s-9.3-3.5-10.9-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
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
                  autoComplete="off"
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
                            autoComplete="off"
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
                            autoComplete="off"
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
                        <div className="relative">
                          <input
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-10"
                            type={showEditPassword ? "text" : "password"}
                            placeholder="New password (optional)"
                            autoComplete="off"
                            value={editForm.password}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                password: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => setShowEditPassword((prev) => !prev)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            aria-label={
                              showEditPassword
                                ? "Hide password"
                                : "Show password"
                            }
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              {showEditPassword ? (
                                <>
                                  <path d="M3 3l18 18" />
                                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                                  <path d="M9.9 4.2A9.7 9.7 0 0 1 12 4c5 0 9.3 3 10.9 7.5a11.7 11.7 0 0 1-3.2 4.7" />
                                  <path d="M6.3 6.3A11.3 11.3 0 0 0 1.1 11.5a11.8 11.8 0 0 0 5.2 5.3A10.3 10.3 0 0 0 12 19c1.4 0 2.8-.3 4-.8" />
                                </>
                              ) : (
                                <>
                                  <path d="M1.1 12C2.7 7.5 7 4 12 4s9.3 3.5 10.9 8c-1.6 4.5-5.9 8-10.9 8s-9.3-3.5-10.9-8z" />
                                  <circle cx="12" cy="12" r="3" />
                                </>
                              )}
                            </svg>
                          </button>
                        </div>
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
  );
}
