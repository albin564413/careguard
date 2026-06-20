"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Plus, Search } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/residents": "Residents",
  "/alerts": "Risk Alerts",
  "/analytics": "Analytics",
  "/compliance": "Compliance",
  "/care-notes/new": "New Care Note",
};

function getPageTitle(pathname: string): string {
  if (pageTitles[pathname]) return pageTitles[pathname];
  if (pathname.startsWith("/residents/")) return "Resident Profile";
  return "Dashboard";
}

export function TopBar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <div
      className="flex h-[60px] items-center justify-between border-b bg-white px-6"
      style={{ borderColor: "#E5E7EB" }}
    >
      <div>
        <h1 className="text-[18px] font-semibold" style={{ color: "#111827" }}>
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search
            className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "#9CA3AF" }}
          />
          <input
            type="text"
            placeholder="Search..."
            className="h-8 w-56 rounded-md border pl-9 pr-3 text-[13px]"
            style={{
              borderColor: "#E5E7EB",
              color: "#374151",
              backgroundColor: "#F9FAFB",
            }}
          />
          <kbd
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border px-1 text-[10px]"
            style={{ borderColor: "#E5E7EB", color: "#9CA3AF" }}
          >
            ⌘K
          </kbd>
        </div>

        {/* Notification bell */}
        <button
          className="relative rounded-md p-2 transition-colors hover:bg-[#F9FAFB]"
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" style={{ color: "#6B7280" }} />
        </button>

        {/* Quick action */}
        <Link
          href="/care-notes/new"
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:opacity-90"
          style={{ backgroundColor: "#1B2A4A" }}
        >
          <Plus className="h-3.5 w-3.5" />
          New Note
        </Link>
      </div>
    </div>
  );
}
