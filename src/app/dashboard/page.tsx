"use client";
import Link from "next/link";
import React from "react";
import CustomSelect from "../../components/CustomSelect";
import Toast, { ToastMessage } from "../../components/Toast";

type Member = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "member";
};

type Task = {
  _id: string;
  title: string;
  status: "todo" | "in_progress" | "completed" | "reopened" | "overdue";
  owner?: { _id: string; name: string; email: string };
  projectEntity?: string;
  sprint?: string;
  category?: "general" | "demo" | "element" | "migration";
  startDate?: string;
  deadline?: string;
  progressPercent?: number;
  workCompleted?: string;
  pendingItems?: string;
  blockers?: string;
};

type Auth = { id: string; role: "admin" | "member" };

const statusToCompletion = (status: Task["status"]) => {
  if (status === "completed") return 100;
  if (status === "in_progress") return 55;
  if (status === "reopened") return 25;
  if (status === "overdue") return 0;
  return 0;
};

const statusDotClass = (status: Task["status"]) => {
  if (status === "completed") return "bg-emerald-500";
  if (status === "in_progress") return "bg-blue-500";
  if (status === "reopened") return "bg-amber-500";
  if (status === "overdue") return "bg-rose-500";
  return "bg-slate-400";
};

const progressTone = (percent: number) => {
  if (percent >= 100) {
    return {
      bar: "bg-emerald-500",
      text: "text-emerald-600",
      accent: "#10b981",
    };
  }
  if (percent >= 99) {
    return { bar: "bg-orange-500", text: "text-orange-600", accent: "#f97316" };
  }
  if (percent > 0) {
    return { bar: "bg-yellow-400", text: "text-yellow-600", accent: "#facc15" };
  }
  return { bar: "bg-slate-300", text: "text-slate-500", accent: "#cbd5f5" };
};

export default function DashboardPage() {
  const [auth, setAuth] = React.useState<Auth | null>(null);
  const [members, setMembers] = React.useState<Member[]>([]);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [selectedMember, setSelectedMember] = React.useState("Full Team");
  const [selectedSprint, setSelectedSprint] = React.useState("All Sprints");
  const [selectedStatusFilter, setSelectedStatusFilter] = React.useState("All");
  const [viewTab, setViewTab] = React.useState<"all" | "todo">("all");
  const [didSetDefaultMember, setDidSetDefaultMember] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [exportScope, setExportScope] = React.useState<"all" | "sprint">("all");
  const [exportSprint, setExportSprint] = React.useState("All Sprints");
  const [selectedStatus, setSelectedStatus] =
    React.useState<Task["status"]>("todo");
  const [editTaskForm, setEditTaskForm] = React.useState({
    title: "",
    projectEntity: "",
    sprint: "",
    category: "general" as Task["category"],
    startDate: "",
    deadline: "",
    progressPercent: 0,
    workCompleted: "",
    pendingItems: "",
    blockers: "",
  });
  const [toast, setToast] = React.useState<ToastMessage | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const showToast = React.useCallback((next: ToastMessage) => {
    setToast(next);
  }, []);

  const loadAuth = React.useCallback(async () => {
    const res = await fetch("/api/me");
    if (res.ok) {
      const data = await res.json();
      setAuth(data);
      return;
    }
    if (res.status === 401) {
      window.location.href = "/login";
    }
  }, []);

  const loadMembers = React.useCallback(async () => {
    const res = await fetch("/api/team");
    if (res.ok) {
      const data = await res.json();
      setMembers(data);
    }
  }, []);

  const loadTasks = React.useCallback(async () => {
    const res = await fetch("/api/tasks");
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
    }
  }, []);

  React.useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  React.useEffect(() => {
    if (auth) {
      loadMembers();
      loadTasks();
    }
  }, [auth, loadMembers, loadTasks]);

  const teamOptions = React.useMemo(() => {
    const base = [
      "Full Team",
      "Akhilesh",
      "Pravallika",
      "Chandrakanth",
      "Sharanya",
    ];
    const fromMembers = members.map((m) => m.name);
    const all = [...base, ...fromMembers];
    return Array.from(new Set(all));
  }, [members]);

  const sprintOptions = React.useMemo(() => {
    const base = ["All Sprints"];
    const fromTasks = tasks
      .map((task) => task.sprint)
      .filter((value): value is string => Boolean(value && value.trim()));
    return Array.from(new Set([...base, ...fromTasks]));
  }, [tasks]);

  React.useEffect(() => {
    if (didSetDefaultMember || !auth) return;
    const fromMembers = members.find((member) => member._id === auth.id);
    const fromTasks = tasks.find((task) => task.owner?._id === auth.id)?.owner;
    const name = fromMembers?.name || fromTasks?.name;
    if (name) {
      setSelectedMember(name);
      setDidSetDefaultMember(true);
    }
  }, [didSetDefaultMember, auth, members, tasks]);

  React.useEffect(() => {
    if (exportSprint !== "All Sprints") return;
    const firstSprint = sprintOptions.find((name) => name !== "All Sprints");
    if (firstSprint) setExportSprint(firstSprint);
  }, [sprintOptions, exportSprint]);

  const filteredTasks = React.useMemo(() => {
    let result = tasks;
    if (selectedMember !== "Full Team") {
      result = result.filter(
        (task) =>
          task.owner?.name?.toLowerCase() === selectedMember.toLowerCase(),
      );
    }
    if (selectedSprint !== "All Sprints") {
      result = result.filter(
        (task) =>
          (task.sprint || "").toLowerCase() === selectedSprint.toLowerCase(),
      );
    }
    if (viewTab === "todo") {
      result = result.filter((task) => task.status === "todo");
    } else {
      if (selectedStatusFilter !== "All") {
        result = result.filter((task) => task.status === selectedStatusFilter);
      }
    }
    return result;
  }, [tasks, selectedMember, selectedSprint, selectedStatusFilter, viewTab]);

  const userInitial = React.useMemo(() => {
    const current = members.find((member) => member._id === auth?.id);
    const initial = current?.name?.trim()?.[0] || auth?.role?.[0];
    return (initial || "U").toUpperCase();
  }, [members, auth]);

  React.useEffect(() => {
    if (selectedTask) {
      setSelectedStatus(selectedTask.status);
      setEditTaskForm({
        title: selectedTask.title || "",
        projectEntity: selectedTask.projectEntity || "",
        sprint: selectedTask.sprint || "",
        category: selectedTask.category || "general",
        startDate: selectedTask.startDate || "",
        deadline: selectedTask.deadline || "",
        progressPercent: selectedTask.progressPercent || 0,
        workCompleted: selectedTask.workCompleted || "",
        pendingItems: selectedTask.pendingItems || "",
        blockers: selectedTask.blockers || "",
      });
    }
  }, [selectedTask]);

  const updateSelectedStatus = async () => {
    if (!selectedTask) return;
    const payload: Record<string, unknown> = {
      status: selectedStatus,
      progressPercent: editTaskForm.progressPercent,
      workCompleted: editTaskForm.workCompleted,
      pendingItems: editTaskForm.pendingItems,
      blockers: editTaskForm.blockers,
    };
    if (auth?.role === "admin") {
      payload.title = editTaskForm.title;
      payload.projectEntity = editTaskForm.projectEntity;
      payload.sprint = editTaskForm.sprint;
      payload.category = editTaskForm.category;
      payload.startDate = editTaskForm.startDate;
      payload.deadline = editTaskForm.deadline;
    }
    const res = await fetch(`/api/tasks/${selectedTask._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setSelectedTask(null);
      showToast({ type: "success", message: "Task updated successfully." });
      loadTasks();
    } else {
      let message = "Failed to update task.";
      try {
        const data = await res.json();
        if (data?.error) message = data.error;
      } catch {
        // ignore parse errors
      }
      showToast({ type: "error", message });
    }
  };

  const deleteTask = async (taskId: string) => {
    const confirmed = window.confirm(
      "Delete this task? This cannot be undone.",
    );
    if (!confirmed) return;
    const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    if (res.ok) {
      showToast({ type: "success", message: "Task deleted." });
      if (selectedTask?._id === taskId) {
        setSelectedTask(null);
      }
      loadTasks();
    } else {
      let message = "Failed to delete task.";
      try {
        const data = await res.json();
        if (data?.error) message = data.error;
      } catch {
        // ignore parse errors
      }
      showToast({ type: "error", message });
    }
  };

  const exportCsv = async () => {
    let query = "";
    if (exportScope === "sprint") {
      const sprint =
        exportSprint && exportSprint !== "All Sprints" ? exportSprint : "";
      if (!sprint) {
        showToast({
          type: "error",
          message: "Select a sprint to export.",
        });
        return;
      }
      query = `?sprint=${encodeURIComponent(sprint)}`;
    }
    const res = await fetch(`/api/tasks/export${query}`);
    if (!res.ok) {
      showToast({ type: "error", message: "Failed to export CSV." });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tasks.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/tasks/import", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      showToast({ type: "success", message: "CSV imported successfully." });
      loadTasks();
    } else {
      let message = "Failed to import CSV.";
      try {
        const data = await res.json();
        if (data?.error) message = data.error;
      } catch {
        // ignore parse errors
      }
      showToast({ type: "error", message });
    }
  };

  if (!auth) {
    return (
      <div className="min-h-screen bg-[#f8f6f2] text-slate-900 p-8">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_10%_10%,#ffe8c8,transparent),radial-gradient(900px_circle_at_90%_0%,#dbeafe,transparent)] bg-[#f8f6f2]">
      <Toast toast={toast} onDismiss={() => setToast(null)} />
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
              <span className="text-xs text-slate-400">Team daily tracker</span>
            </div>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-4 text-sm">
            <div className="space-y-1">
              <Link
                href="/dashboard"
                onClick={() => setViewTab("all")}
                className={`flex items-center gap-3 rounded-xl px-4 py-2 transition ${
                  viewTab === "all"
                    ? "bg-slate-800/60 text-white"
                    : "hover:bg-slate-800/60 text-slate-300"
                }`}
              >
                <span className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  D
                </span>
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setViewTab("todo");
                  setSelectedStatusFilter("All");
                }}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-2 transition ${
                  viewTab === "todo"
                    ? "bg-slate-800/60 text-white"
                    : "hover:bg-slate-800/60 text-slate-300"
                }`}
              >
                <span className="h-8 w-8 rounded-lg bg-amber-400/20 flex items-center justify-center">
                  T
                </span>
                To do
              </button>
              {auth.role === "admin" && (
                <>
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
                    className="flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
                  >
                    <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                      M
                    </span>
                    Manage Team
                  </Link>
                </>
              )}
            </div>

            {auth.role === "admin" && (
              <>
                <div className="h-px bg-slate-800" />
                <div className="space-y-1 text-slate-300">
                  <div className="rounded-xl bg-slate-900/40 p-3">
                    <p className="text-[10px] uppercase tracking-widest text-slate-400">
                      Export Scope
                    </p>
                    <div className="mt-2">
                      <CustomSelect
                        value={exportScope}
                        options={[
                          { value: "all", label: "All tasks" },
                          { value: "sprint", label: "Sprint only" },
                        ]}
                        onChange={(value) =>
                          setExportScope(value as "all" | "sprint")
                        }
                        buttonClassName="!bg-blue-950/70 !border-blue-900 !text-white hover:!bg-blue-900/80"
                        menuClassName="!bg-blue-950 !border-blue-900"
                        optionClassName="text-slate-100 hover:!bg-blue-900/80"
                      />
                    </div>
                    {exportScope === "sprint" && (
                      <div className="mt-2">
                        <CustomSelect
                          value={exportSprint}
                          options={sprintOptions
                            .filter((name) => name !== "All Sprints")
                            .map((name) => ({
                              value: name,
                              label: name,
                            }))}
                          onChange={(value) => setExportSprint(value)}
                          placeholder="Select sprint"
                          buttonClassName="!bg-blue-950/70 !border-blue-900 !text-white hover:!bg-blue-900/80"
                          menuClassName="!bg-blue-950 !border-blue-900"
                          optionClassName="text-slate-100 hover:!bg-blue-900/80"
                        />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
                    onClick={exportCsv}
                  >
                    <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                      E
                    </span>
                    Export CSV
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 rounded-xl px-4 py-2 hover:bg-slate-800/60 transition"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <span className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center">
                      I
                    </span>
                    Import CSV
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        importCsv(file);
                        event.target.value = "";
                      }
                    }}
                  />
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

        <main className="flex-1 px-8 pb-8 pt-0 text-slate-900">
          <header className="relative z-40 -mx-8 min-h-[96px] bg-transparent px-8 py-5 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.6)]">
                  {userInitial}
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500">
                    Admin Dashboard
                  </p>
                  <h1 className="text-xl font-semibold text-slate-900">
                    Active Workstreams
                  </h1>
                </div>
              </div>
              {viewTab === "all" && (
                <div className="flex w-full flex-wrap items-center gap-0 rounded-2xl border border-slate-200/80 bg-transparent lg:w-auto">
                  <CustomSelect
                    value={selectedMember}
                    options={teamOptions.map((name) => ({
                      value: name,
                      label: name,
                    }))}
                    onChange={(value) => setSelectedMember(value)}
                    className="min-w-[190px]"
                    buttonClassName="!rounded-none !rounded-l-2xl !border-transparent !bg-transparent !shadow-none text-slate-700 hover:!bg-slate-100/70"
                  />
                  <div className="hidden h-10 w-px bg-slate-200/80 lg:block" />
                  <CustomSelect
                    value={selectedSprint}
                    options={sprintOptions.map((name) => ({
                      value: name,
                      label: name,
                    }))}
                    onChange={(value) => setSelectedSprint(value)}
                    className="min-w-[190px]"
                    buttonClassName="!rounded-none !border-transparent !bg-transparent !shadow-none text-slate-700 hover:!bg-slate-100/70"
                  />
                  <div className="hidden h-10 w-px bg-slate-200/80 lg:block" />
                  <CustomSelect
                    value={selectedStatusFilter}
                    options={[
                      { value: "All", label: "All Status" },
                      {
                        value: "todo",
                        label: "Todo",
                        dotClass: statusDotClass("todo"),
                      },
                      {
                        value: "in_progress",
                        label: "In progress",
                        dotClass: statusDotClass("in_progress"),
                      },
                      {
                        value: "completed",
                        label: "Completed",
                        dotClass: statusDotClass("completed"),
                      },
                      {
                        value: "reopened",
                        label: "Reopened",
                        dotClass: statusDotClass("reopened"),
                      },
                      ...(auth.role === "admin"
                        ? [
                            {
                              value: "overdue",
                              label: "Overdue",
                              dotClass: statusDotClass("overdue"),
                            },
                          ]
                        : []),
                    ]}
                    onChange={(value) => setSelectedStatusFilter(value)}
                    className="min-w-[190px]"
                    buttonClassName="!rounded-none !rounded-r-2xl !border-transparent !bg-transparent !shadow-none text-slate-700 hover:!bg-slate-100/70"
                  />
                </div>
              )}
            </div>
          </header>

          {!selectedTask && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTasks.map((task) => {
                const completion =
                  task.progressPercent ?? statusToCompletion(task.status);
                const tone = progressTone(completion);
                return (
                  <div
                    key={task._id}
                    className="rounded-2xl bg-white/90 p-6 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.35)] border border-white/40 animate-fade-up cursor-pointer hover:shadow-[0_18px_40px_-22px_rgba(15,23,42,0.45)] transition"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedTask(task)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        setSelectedTask(task);
                      }
                    }}
                  >
                    <p className="text-xs uppercase tracking-widest text-blue-600">
                      Active Track
                    </p>
                    <div className="mt-2 flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold">{task.title}</h3>
                      {auth.role === "admin" && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedTask(task);
                            }}
                            className="rounded-full bg-slate-900/10 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-900/20"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              deleteTask(task._id);
                            }}
                            className="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-500/20"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs uppercase tracking-widest text-slate-500">
                      <span
                        className={`h-2 w-2 rounded-full ${statusDotClass(
                          task.status,
                        )}`}
                      />
                      {task.status.replace("_", " ")}
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
                      <span>{task.owner?.name || "Unassigned"}</span>
                      <span className="font-medium text-slate-800">
                        {completion}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
                      <div
                        className={`h-2 rounded-full ${tone.bar}`}
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {!filteredTasks.length && (
                <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-slate-600 sm:col-span-2 lg:col-span-3">
                  No tasks found for {selectedMember}.
                </div>
              )}
            </div>
          )}

          {selectedTask && (
            <section className="relative z-10 mt-8 max-w-2xl rounded-2xl bg-white/90 p-6 shadow-[0_10px_30px_-20px_rgba(15,23,42,0.35)] border border-white/40 animate-fade-up">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Task Details
                  </p>
                  <h2 className="text-2xl font-semibold">
                    {selectedTask.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-500 hover:bg-slate-50"
                >
                  Back
                </button>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Assignee
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {selectedTask.owner?.name || "Unassigned"}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Status
                  </p>
                  <div className="mt-2">
                    <CustomSelect
                      value={selectedStatus}
                      options={[
                        {
                          value: "todo",
                          label: "Todo",
                          dotClass: statusDotClass("todo"),
                        },
                        {
                          value: "in_progress",
                          label: "In progress",
                          dotClass: statusDotClass("in_progress"),
                        },
                        {
                          value: "completed",
                          label: "Completed",
                          dotClass: statusDotClass("completed"),
                        },
                        {
                          value: "reopened",
                          label: "Reopened",
                          dotClass: statusDotClass("reopened"),
                        },
                        ...(auth.role === "admin"
                          ? [
                              {
                                value: "overdue",
                                label: "Overdue",
                                dotClass: statusDotClass("overdue"),
                              },
                            ]
                          : []),
                      ]}
                      onChange={(value) =>
                        setSelectedStatus(value as Task["status"])
                      }
                      disabled={
                        auth.role !== "admin" &&
                        selectedTask.owner?._id !== auth.id
                      }
                    />
                  </div>
                  {auth.role !== "admin" &&
                    selectedTask.owner?._id !== auth.id && (
                      <p className="mt-2 text-xs text-slate-500">
                        You can view status only.
                      </p>
                    )}
                </div>
              </div>

              {auth.role === "admin" && (
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Task Title
                    </p>
                    <input
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={editTaskForm.title}
                      onChange={(e) =>
                        setEditTaskForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Project Entity
                    </p>
                    <input
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={editTaskForm.projectEntity}
                      onChange={(e) =>
                        setEditTaskForm((prev) => ({
                          ...prev,
                          projectEntity: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Sprint / Milestone
                    </p>
                    <input
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={editTaskForm.sprint}
                      onChange={(e) =>
                        setEditTaskForm((prev) => ({
                          ...prev,
                          sprint: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Category
                    </p>
                    <div className="mt-2">
                      <CustomSelect
                        value={editTaskForm.category || "general"}
                        options={[
                          { value: "general", label: "General" },
                          { value: "demo", label: "Demo" },
                          { value: "element", label: "Element" },
                          { value: "migration", label: "Migration" },
                        ]}
                        onChange={(value) =>
                          setEditTaskForm((prev) => ({
                            ...prev,
                            category: value as Task["category"],
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Start Date
                    </p>
                    <input
                      type="date"
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={editTaskForm.startDate}
                      onChange={(e) =>
                        setEditTaskForm((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-slate-400">
                      Deadline
                    </p>
                    <input
                      type="date"
                      className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      value={editTaskForm.deadline}
                      onChange={(e) =>
                        setEditTaskForm((prev) => ({
                          ...prev,
                          deadline: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 space-y-4">
                <div>
                  <p
                    className={`text-xs uppercase tracking-widest ${
                      progressTone(editTaskForm.progressPercent).text
                    }`}
                  >
                    Progress ({editTaskForm.progressPercent}%)
                  </p>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    className="mt-3 w-full"
                    value={editTaskForm.progressPercent}
                    onChange={(e) =>
                      setEditTaskForm((prev) => ({
                        ...prev,
                        progressPercent: Number(e.target.value),
                      }))
                    }
                    style={{
                      accentColor: progressTone(editTaskForm.progressPercent)
                        .accent,
                    }}
                    disabled={
                      auth.role !== "admin" &&
                      selectedTask.owner?._id !== auth.id
                    }
                  />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Work Completed
                  </p>
                  <textarea
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    value={editTaskForm.workCompleted}
                    onChange={(e) =>
                      setEditTaskForm((prev) => ({
                        ...prev,
                        workCompleted: e.target.value,
                      }))
                    }
                    disabled={
                      auth.role !== "admin" &&
                      selectedTask.owner?._id !== auth.id
                    }
                  />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Pending Items
                  </p>
                  <textarea
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    value={editTaskForm.pendingItems}
                    onChange={(e) =>
                      setEditTaskForm((prev) => ({
                        ...prev,
                        pendingItems: e.target.value,
                      }))
                    }
                    disabled={
                      auth.role !== "admin" &&
                      selectedTask.owner?._id !== auth.id
                    }
                  />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Blockers
                  </p>
                  <textarea
                    className={`mt-2 w-full rounded-lg border px-3 py-2 text-sm ${
                      editTaskForm.blockers.trim()
                        ? "border-rose-200 bg-rose-50/60"
                        : "border-slate-200 bg-white"
                    }`}
                    value={editTaskForm.blockers}
                    onChange={(e) =>
                      setEditTaskForm((prev) => ({
                        ...prev,
                        blockers: e.target.value,
                      }))
                    }
                    disabled={
                      auth.role !== "admin" &&
                      selectedTask.owner?._id !== auth.id
                    }
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Progress: {editTaskForm.progressPercent}%
                </span>
                <button
                  onClick={updateSelectedStatus}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
                  disabled={
                    auth.role !== "admin" && selectedTask.owner?._id !== auth.id
                  }
                >
                  Update Status
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
