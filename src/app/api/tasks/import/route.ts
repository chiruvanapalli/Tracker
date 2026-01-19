import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Task } from "@/lib/models/Task";
import { User } from "@/lib/models/User";
import { getAuth } from "@/lib/auth";
import mongoose from "mongoose";

const parseCSV = (text: string) => {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === "\"") {
      if (inQuotes && next === "\"") {
        field += "\"";
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      current.push(field);
      field = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        i++;
      }
      current.push(field);
      if (current.some((v) => v.length)) {
        rows.push(current);
      }
      current = [];
      field = "";
      continue;
    }

    field += char;
  }

  if (field.length || current.length) {
    current.push(field);
    rows.push(current);
  }

  return rows;
};

const allowedStatuses = new Set([
  "todo",
  "in_progress",
  "completed",
  "reopened",
  "overdue",
]);

export async function POST(req: Request) {
  const auth = await getAuth();
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "CSV file is required" }, { status: 400 });
  }

  const text = await file.text();
  const rows = parseCSV(text);
  if (rows.length < 2) {
    return NextResponse.json({ error: "CSV is empty" }, { status: 400 });
  }

  const header = rows[0].map((h) => h.trim());
  const headerIndex = new Map(header.map((h, i) => [h, i]));

  await connectDB();

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const get = (key: string) =>
      row[headerIndex.get(key) ?? -1]?.trim() || "";

    const id = get("_id");
    const title = get("title");
    const status = get("status");
    const ownerEmail = get("ownerEmail");

    if (!title || !ownerEmail) {
      skipped++;
      continue;
    }

    if (status && !allowedStatuses.has(status)) {
      skipped++;
      continue;
    }

    const owner = await User.findOne({ email: ownerEmail });
    if (!owner) {
      skipped++;
      continue;
    }

    const payload = {
      title,
      status: status || "todo",
      owner: owner._id,
      projectEntity: get("projectEntity"),
      sprint: get("sprint"),
      category: get("category") || "general",
      startDate: get("startDate"),
      deadline: get("deadline"),
      progressPercent: Number(get("progressPercent") || 0),
      workCompleted: get("workCompleted"),
      pendingItems: get("pendingItems"),
      blockers: get("blockers"),
    };

    if (id) {
      const objectId = mongoose.Types.ObjectId.isValid(id)
        ? new mongoose.Types.ObjectId(id)
        : null;
      const existing = objectId
        ? await Task.findById(objectId)
        : await Task.findOne({ _id: id });
      if (existing) {
        await Task.updateOne({ _id: existing._id }, { $set: payload });
        updated++;
        continue;
      }
    }

    await Task.create(payload);
    created++;
  }

  return NextResponse.json({ created, updated, skipped });
}
