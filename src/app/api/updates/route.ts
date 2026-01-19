import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { DailyUpdate } from "@/lib/models/DailyUpdate";
import { getAuth } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const userId = searchParams.get("userId");

  const filter: Record<string, string> = {};
  if (auth.role !== "admin") {
    filter.user = auth.id;
  } else if (userId) {
    filter.user = userId;
  }
  if (date) {
    filter.date = date;
  }

  await connectDB();
  const updates = await DailyUpdate.find(filter)
    .sort({ date: -1 })
    .populate("user", "name email role");

  return NextResponse.json(updates);
}

export async function POST(req: Request) {
  const auth = await getAuth();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    date,
    status,
    progressPercent,
    workCompleted,
    pendingItems,
    blockers,
    expectedCompletion,
    userId,
  } = await req.json();
  if (!date) {
    return NextResponse.json({ error: "Date is required" }, { status: 400 });
  }

  const user =
    auth.role === "admin" && userId ? userId : (auth.id as string);

  await connectDB();
  const update = await DailyUpdate.findOneAndUpdate(
    { user, date },
    {
      $set: {
        status: status || "in_progress",
        progressPercent: Number(progressPercent) || 0,
        workCompleted: workCompleted || "",
        pendingItems: pendingItems || "",
        blockers: blockers || "",
        expectedCompletion: expectedCompletion || "",
      },
    },
    { new: true, upsert: true },
  ).populate("user", "name email role");

  return NextResponse.json(update);
}
