import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateUK(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatTimeUK(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDateTimeUK(date: Date | string): string {
  return `${formatDateUK(date)} ${formatTimeUK(date)}`;
}

export function getAge(dateOfBirth: Date | string): number {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function severityColor(severity: string): string {
  switch (severity) {
    case "critical":
      return "bg-red-600 text-white";
    case "high":
      return "bg-orange-600 text-white";
    case "medium":
      return "bg-amber-600 text-white";
    case "low":
      return "bg-green-600 text-white";
    default:
      return "bg-gray-500 text-white";
  }
}

export function riskLevelColor(level: string): string {
  switch (level) {
    case "critical":
      return "border-red-600 bg-red-50 dark:bg-red-950";
    case "high":
      return "border-orange-600 bg-orange-50 dark:bg-orange-950";
    case "medium":
      return "border-amber-600 bg-amber-50 dark:bg-amber-950";
    case "low":
      return "border-green-600 bg-green-50 dark:bg-green-950";
    default:
      return "border-gray-300 bg-gray-50 dark:bg-gray-900";
  }
}

export function riskLevelTextColor(level: string): string {
  switch (level) {
    case "critical":
      return "text-red-600";
    case "high":
      return "text-orange-600";
    case "medium":
      return "text-amber-600";
    case "low":
      return "text-green-600";
    default:
      return "text-gray-500";
  }
}
