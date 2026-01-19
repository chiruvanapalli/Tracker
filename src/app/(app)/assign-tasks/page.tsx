"use client";
import Link from "next/link";
import React from "react";
import CustomSelect from "../../../components/CustomSelect";
import Toast, { ToastMessage } from "../../../components/Toast";

type Member = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};

type Auth = { id: string; role: "admin" | "member" };

export default function AssignTasksPage() {
  const [auth, setAuth] = React.useState<Auth | null>(null);
  const [members, setMembers] = React.useState<Member[]>([]);
  const [taskForm, setTaskForm] = React.useState({
    title: "",
    ownerId: "",
    status: "todo",
    projectEntity: "",
    sprint: "",
    category: "general",
    startDate: "",
    deadline: "",
  });
  const [formErrors, setFormErrors] = React.useState<{
    title?: string;
    projectEntity?: string;
    sprint?: string;
    startDate?: string;
    deadline?: string;
    ownerId?: string;
  }>({});
  const [toast, setToast] = React.useState<ToastMessage | null>(null);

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

  const assignableMembers = React.useMemo(
    () => members.filter((member) => member.role === "member"),
    [members],
  );

  React.useEffect(() => {
    if (!taskForm.ownerId && assignableMembers[0]?._id) {
      setTaskForm((prev) => ({ ...prev, ownerId: assignableMembers[0]._id }));
    }
  }, [assignableMembers, taskForm.ownerId]);

  const addTask = async () => {
    const nextErrors: typeof formErrors = {};
    if (!taskForm.title.trim()) nextErrors.title = "Task title is required.";
    if (!taskForm.projectEntity.trim()) {
      nextErrors.projectEntity = "Project entity is required.";
    }
    if (!taskForm.sprint.trim()) nextErrors.sprint = "Sprint is required.";
    if (!taskForm.startDate.trim()) {
      nextErrors.startDate = "Start date is required.";
    }
    if (!taskForm.deadline.trim()) {
      nextErrors.deadline = "Deadline is required.";
    }
    if (!taskForm.ownerId.trim()) {
      nextErrors.ownerId = "Assignee is required.";
    }
    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setToast({
        type: "error",
        message: "Fix the highlighted fields before creating the task.",
      });
      return;
    }

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(taskForm),
    });
    if (res.ok) {
      setTaskForm((prev) => ({
        ...prev,
        title: "",
        projectEntity: "",
        sprint: "",
        category: "general",
        startDate: "",
        deadline: "",
      }));
      setToast({ type: "success", message: "Task created successfully." });
    } else {
      let message = "Failed to create task.";
      try {
        const data = await res.json();
        if (data?.error) message = data.error;
      } catch {
        // ignore parse errors
      }
      setToast({ type: "error", message });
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
      <Toast toast={toast} onDismiss={() => setToast(null)} />
      <section className="max-w-3xl rounded-2xl bg-white/90 p-6 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.35)] border border-white/40 animate-fade-up">
        <div>
          <h1 className="text-3xl font-semibold">Assign Task</h1>
          <p className="text-sm text-slate-500 italic">Define workstreams</p>
        </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-500">
                  Project Entity
                </label>
                <input
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                  placeholder="Enter"
                  autoComplete="off"
                  value={taskForm.projectEntity}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      projectEntity: e.target.value,
                    }))
                  }
                />
                {formErrors.projectEntity && (
                  <p className="mt-1 text-xs text-rose-500">
                    {formErrors.projectEntity}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-500">
                  Sprint / Milestone
                </label>
                <input
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                  placeholder="Enter"
                  autoComplete="off"
                  value={taskForm.sprint}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      sprint: e.target.value,
                    }))
                  }
                />
                {formErrors.sprint && (
                  <p className="mt-1 text-xs text-rose-500">
                    {formErrors.sprint}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-widest text-slate-500">
                Category
              </label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  { value: "general", label: "General" },
                  { value: "demo", label: "Demo" },
                  { value: "element", label: "Element" },
                  { value: "migration", label: "Migration" },
                ].map((option) => {
                  const isActive = taskForm.category === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() =>
                        setTaskForm((prev) => ({
                          ...prev,
                          category: option.value as typeof prev.category,
                        }))
                      }
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                        isActive
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {option.label}
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-amber-300" : "bg-slate-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-widest text-slate-500">
                Task Title
              </label>
              <input
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                placeholder="Enter"
                autoComplete="off"
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, title: e.target.value }))
                }
              />
              {formErrors.title && (
                <p className="mt-1 text-xs text-rose-500">
                  {formErrors.title}
                </p>
              )}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-500">
                  Assignee
                </label>
                <div className="mt-2">
                  <CustomSelect
                    value={taskForm.ownerId}
                    options={assignableMembers.map((m) => ({
                      value: m._id,
                      label: m.name,
                    }))}
                    onChange={(value) =>
                      setTaskForm((prev) => ({ ...prev, ownerId: value }))
                    }
                    placeholder="Select member"
                  />
                </div>
                {!assignableMembers.length && (
                  <p className="mt-2 text-xs text-slate-500">
                    No team members available. Add members in Manage Team.
                  </p>
                )}
                {formErrors.ownerId && (
                  <p className="mt-1 text-xs text-rose-500">
                    {formErrors.ownerId}
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-slate-500">
                  Start Date
                </label>
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                  autoComplete="off"
                  value={taskForm.startDate}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                />
                {formErrors.startDate && (
                  <p className="mt-1 text-xs text-rose-500">
                    {formErrors.startDate}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label className="text-xs uppercase tracking-widest text-slate-500">
                Deadline
              </label>
              <input
                type="date"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
                autoComplete="off"
                value={taskForm.deadline}
                onChange={(e) =>
                  setTaskForm((prev) => ({
                    ...prev,
                    deadline: e.target.value,
                  }))
                }
              />
              {formErrors.deadline && (
                <p className="mt-1 text-xs text-rose-500">
                  {formErrors.deadline}
                </p>
              )}
            </div>

        <button
          onClick={addTask}
          className="mt-6 rounded-xl bg-slate-900 px-5 py-2 text-white hover:bg-slate-800"
        >
          Create Task
        </button>
      </section>
    </main>
  );
}
