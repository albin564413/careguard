"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  AlertTriangle,
  BarChart3,
  ShieldCheck,
  FileText,
  FileBarChart,
  Settings,
  HelpCircle,
  LogOut,
  Shield,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";

const primaryNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/residents", label: "Residents", icon: Users },
  { href: "/alerts", label: "Risk Alerts", icon: AlertTriangle, badge: true },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/care-notes/new", label: "Care Notes", icon: FileText },
];

const secondaryNav = [
  { href: "#", label: "Settings", icon: Settings },
  { href: "#", label: "Help & Support", icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [criticalCount, setCriticalCount] = useState(0);

  useEffect(() => {
    fetch("/api/alerts/active")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCriticalCount(
            data.filter((a: any) => a.severity === "critical").length
          );
        }
      })
      .catch(() => {});
  }, [pathname]);

  const sidebarContent = (
    <div className="flex h-full flex-col" style={{ backgroundColor: "#FFFFFF" }}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 border-b px-5 py-4" style={{ borderColor: "#E5E7EB" }}>
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ backgroundColor: "#1B2A4A" }}
        >
          <Shield className="h-4 w-4 text-white" />
        </div>
        <div>
          <span className="text-[15px] font-semibold" style={{ color: "#1B2A4A" }}>
            CareGuard AI
          </span>
        </div>
      </div>

      {/* Care home selector */}
      <div className="border-b px-4 py-3" style={{ borderColor: "#E5E7EB" }}>
        <button className="flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-[13px]" style={{ borderColor: "#E5E7EB" }}>
          <span className="truncate" style={{ color: "#374151" }}>
            {session?.user?.careHomeName || "All Care Homes"}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: "#9CA3AF" }} />
        </button>
      </div>

      {/* Primary nav */}
      <nav className="flex-1 space-y-0.5 px-3 py-3">
        {primaryNav.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-[14px] font-medium transition-colors",
                isActive
                  ? "border-l-2"
                  : "border-l-2 border-transparent hover:bg-[#F9FAFB]"
              )}
              style={
                isActive
                  ? {
                      borderLeftColor: "#1B2A4A",
                      backgroundColor: "#F3F4F6",
                      color: "#1B2A4A",
                    }
                  : { color: "#6B7280" }
              }
            >
              <item.icon className="h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.badge && criticalCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1.5 text-[11px] font-semibold text-white">
                  {criticalCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Secondary nav */}
      <div className="border-t px-3 py-3 space-y-0.5" style={{ borderColor: "#E5E7EB" }}>
        {secondaryNav.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium transition-colors hover:bg-[#F9FAFB]"
            style={{ color: "#9CA3AF" }}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </div>

      {/* User card */}
      {session?.user && (
        <div className="border-t px-4 py-3" style={{ borderColor: "#E5E7EB" }}>
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white"
              style={{ backgroundColor: "#1B2A4A" }}
            >
              {session.user.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium" style={{ color: "#111827" }}>
                {session.user.name}
              </p>
              <p className="truncate text-[12px] capitalize" style={{ color: "#9CA3AF" }}>
                {session.user.role}
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-md p-1.5 transition-colors hover:bg-[#F9FAFB]"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" style={{ color: "#9CA3AF" }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-md p-2 lg:hidden"
        style={{ backgroundColor: "#1B2A4A" }}
        aria-label="Toggle menu"
      >
        {mobileOpen ? (
          <X className="h-5 w-5 text-white" />
        ) : (
          <Menu className="h-5 w-5 text-white" />
        )}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-full w-60 border-r transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ borderColor: "#E5E7EB" }}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
