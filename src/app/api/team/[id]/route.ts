import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getAuth } from "@/lib/auth";
import bcrypt from "bcryptjs";

type Params = { params: { id: string } };

export async function DELETE(_req: Request, { params }: Params) {
  const auth = await getAuth();
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  await User.updateOne({ _id: params.id }, { $set: { isActive: false } });
  return NextResponse.json({ success: true });
}

export async function PATCH(req: Request, { params }: Params) {
  const auth = await getAuth();
  if (!auth || auth.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, role, password } = await req.json();
  const update: Record<string, string> = {};
  if (name) update.name = name;
  if (email) update.email = email;
  if (role) update.role = role === "admin" ? "admin" : "member";
  if (password) {
    update.password = await bcrypt.hash(password, 10);
  }

  if (!Object.keys(update).length) {
    return NextResponse.json(
      { error: "No fields to update" },
      { status: 400 },
    );
  }

  await connectDB();
  const user = await User.findByIdAndUpdate(
    params.id,
    { $set: update },
    { new: true },
  ).select("-password");

  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}
