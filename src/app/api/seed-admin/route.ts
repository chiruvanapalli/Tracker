import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const seedKey = searchParams.get("key");
  if (!process.env.ADMIN_SEED_KEY || seedKey !== process.env.ADMIN_SEED_KEY) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, email, password } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  await connectDB();
  const exists = await User.findOne({ email });
  if (exists) {
    return NextResponse.json(
      { error: "Email already exists" },
      { status: 409 },
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "admin",
    isActive: true,
  });

  return NextResponse.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
}
