import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Task } from "@/lib/models/Task";
import { getAuth } from "@/lib/auth";
import mongoose from "mongoose";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { id } = await params;
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    title,
    status,
    projectEntity,
    sprint,
    category,
    startDate,
    deadline,
    progressPercent,
    workCompleted,
    pendingItems,
    blockers,
  } = await req.json();
  await connectDB();
  let task = await Task.findById(id);
  if (!task) {
    const objectId = mongoose.Types.ObjectId.isValid(id)
      ? new mongoose.Types.ObjectId(id)
      : null;
    const legacy = await Task.collection.findOne({
      _id: objectId || id,
    });
    if (!legacy) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await Task.collection.updateOne(
      { _id: objectId || id },
      {
        $set: {
          title,
          status: status === "done" ? "completed" : status,
          projectEntity,
          sprint,
          category,
          startDate,
          deadline,
          progressPercent: Number(progressPercent) || 0,
          workCompleted,
          pendingItems,
          blockers,
        },
      },
    );
    const updated = await Task.collection.findOne({ _id: params.id });
    return NextResponse.json(updated);
  }

  if (auth.role !== "admin" && task.owner.toString() !== auth.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (title !== undefined) task.title = title;
  if (status !== undefined) {
    task.status = status === "done" ? "completed" : status;
  }
  if (projectEntity !== undefined) task.projectEntity = projectEntity;
  if (sprint !== undefined) task.sprint = sprint;
  if (category !== undefined) task.category = category;
  if (startDate !== undefined) task.startDate = startDate;
  if (deadline !== undefined) task.deadline = deadline;
  if (progressPercent !== undefined) {
    task.progressPercent = Number(progressPercent) || 0;
  }
  if (workCompleted !== undefined) task.workCompleted = workCompleted;
  if (pendingItems !== undefined) task.pendingItems = pendingItems;
  if (blockers !== undefined) task.blockers = blockers;

  await task.save();

  return NextResponse.json(task);
}

export async function DELETE(_req: Request, { params }: Params) {
  const { id } = await params;
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const task = await Task.findById(id);
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await Task.deleteOne({ _id: params.id });
  return NextResponse.json({ success: true });
}
