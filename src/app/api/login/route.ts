import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // 1️⃣ Connect DB
    await connectDB();

    // 2️⃣ Find user
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 },
      );
    }

    // 3️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 },
      );
    }

    // 4️⃣ Create response
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      id: user._id.toString(),
      role: user.role,
    });

    // 5️⃣ Set cookies (middleware reads these)
    response.cookies.set("id", user._id.toString(), {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    });

    response.cookies.set("role", user.role, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
