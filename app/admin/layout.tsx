import { AdminSidebarContainer } from "@/components/AdminSidebar";
import { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminSidebarContainer>{children}</AdminSidebarContainer>;
}
