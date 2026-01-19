import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { DailyUpdate } from "@/lib/models/DailyUpdate";
import { getAuth } from "@/lib/auth";

type Params = { params: { id: string } };

export async function PATCH(req: Request, { params }: Params) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    status,
    progressPercent,
    workCompleted,
    pendingItems,
    blockers,
    expectedCompletion,
  } = await req.json();
  await connectDB();
  const update = await DailyUpdate.findById(params.id);
  if (!update) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (auth.role !== "admin" && update.user.toString() !== auth.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (status !== undefined) update.status = status;
  if (progressPercent !== undefined) {
    update.progressPercent = Number(progressPercent) || 0;
  }
  if (workCompleted !== undefined) update.workCompleted = workCompleted;
  if (pendingItems !== undefined) update.pendingItems = pendingItems;
  if (blockers !== undefined) update.blockers = blockers;
  if (expectedCompletion !== undefined) {
    update.expectedCompletion = expectedCompletion;
  }
  await update.save();

  return NextResponse.json(update);
}

export async function DELETE(_req: Request, { params }: Params) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const update = await DailyUpdate.findById(params.id);
  if (!update) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (auth.role !== "admin" && update.user.toString() !== auth.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await DailyUpdate.deleteOne({ _id: params.id });
  return NextResponse.json({ success: true });
}
