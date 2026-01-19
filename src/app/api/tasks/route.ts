import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Task } from "@/lib/models/Task";
import { getAuth } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  await connectDB();
  const filter =
    auth.role === "admin" && userId ? { owner: userId } : {};

  const tasks = await Task.find(filter).populate("owner", "name email role");
  const normalized = tasks.map((task) => {
    const data = task.toObject();
    if (data.status === "done") {
      data.status = "completed";
    }
    return data;
  });
  return NextResponse.json(normalized);
}

export async function POST(req: Request) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const {
    title,
    status,
    ownerId,
    projectEntity,
    sprint,
    category,
    startDate,
    deadline,
  } = await req.json();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!projectEntity || !sprint || !category || !startDate || !deadline) {
    return NextResponse.json(
      { error: "Assign fields are required" },
      { status: 400 },
    );
  }

  const owner = ownerId || auth.id;

  await connectDB();
  const task = await Task.create({
    title,
    status: status || "todo",
    owner,
    projectEntity,
    sprint,
    category,
    startDate,
    deadline,
  });

  return NextResponse.json(task);
}
