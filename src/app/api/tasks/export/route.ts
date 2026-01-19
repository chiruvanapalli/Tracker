import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Task } from "@/lib/models/Task";
import { getAuth } from "@/lib/auth";

const escapeCsv = (value: string) => {
  if (value.includes("\"") || value.includes(",") || value.includes("\n")) {
    return `"${value.replace(/"/g, "\"\"")}"`;
  }
  return value;
};

export async function GET(req: Request) {
  const auth = await getAuth();
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const sprint = (searchParams.get("sprint") || "").trim();

  await connectDB();
  const query = sprint ? { sprint } : {};
  const tasks = await Task.find(query).populate("owner", "name email");

  const header = [
    "_id",
    "title",
    "status",
    "ownerEmail",
    "projectEntity",
    "sprint",
    "category",
    "startDate",
    "deadline",
    "progressPercent",
    "workCompleted",
    "pendingItems",
    "blockers",
  ];

  const rows = tasks.map((task) => {
    const owner = task.owner as { email?: string } | undefined;
    return [
      task._id?.toString() || "",
      task.title || "",
      task.status || "",
      owner?.email || "",
      task.projectEntity || "",
      task.sprint || "",
      task.category || "",
      task.startDate || "",
      task.deadline || "",
      String(task.progressPercent ?? 0),
      task.workCompleted || "",
      task.pendingItems || "",
      task.blockers || "",
    ].map(escapeCsv);
  });

  const csv = [header.map(escapeCsv).join(","), ...rows.map((r) => r.join(","))].join(
    "\n",
  );

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=tasks.csv",
    },
  });
}
