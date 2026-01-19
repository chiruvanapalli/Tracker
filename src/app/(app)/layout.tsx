import React from "react";
import AppSidebar from "../../components/AppSidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_circle_at_10%_10%,#ffe8c8,transparent),radial-gradient(900px_circle_at_90%_0%,#dbeafe,transparent)] bg-[#f8f6f2]">
      <div className="flex min-h-screen">
        <AppSidebar />
        {children}
      </div>
    </div>
  );
}
