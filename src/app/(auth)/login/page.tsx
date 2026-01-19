"use client";
import React from "react";

export default function LoginPage() {
  const [userDetails, setUserDetails] = React.useState<{
    email: string;
    password: string;
  }>({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserDetails((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userDetails),
      credentials: "include",
    });

    if (!res.ok) {
      alert("Invalid credentials");
      return;
    }

    const data = await res.json();
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(800px_circle_at_20%_10%,#fde68a,transparent),radial-gradient(700px_circle_at_90%_0%,#c7d2fe,transparent)] bg-[#f8f6f2] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white/90 p-8 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.5)] border border-white/40 animate-fade-up">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400 text-lg font-bold text-slate-900">
            W
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Workspace</h1>
            <p className="text-sm text-slate-500">Daily tracker login</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-4 mb-6">
          Sign in to manage tasks and update progress.
        </p>

        <div className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            autoComplete="off"
            className="w-full rounded-xl border border-slate-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-300"
            value={userDetails.email}
            onChange={handleChange}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            autoComplete="off"
            className="w-full rounded-xl border border-slate-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-300"
            value={userDetails.password}
            onChange={handleChange}
          />

          <button
            onClick={handleSubmit}
            className="w-full cursor-pointer rounded-xl bg-slate-900 py-2 font-medium text-white hover:bg-slate-800 transition"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}
