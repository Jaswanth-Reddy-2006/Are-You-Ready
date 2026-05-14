import { DashboardShell } from "@/features/dashboard/components/DashboardShell";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard - Are You Ready?",
  description: "Your placement readiness overview.",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
