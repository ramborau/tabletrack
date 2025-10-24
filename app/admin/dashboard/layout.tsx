"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Utensils,
  Ticket,
  LogOut,
  Menu,
  X,
  UtensilsCrossed,
  UserCog,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Events", href: "/admin/dashboard/events", icon: Calendar },
  { name: "Bookings", href: "/admin/dashboard/bookings", icon: Ticket },
  { name: "Tables", href: "/admin/dashboard/tables", icon: Utensils },
  { name: "Assignments", href: "/admin/dashboard/assignments", icon: UserCog },
  { name: "Menu", href: "/admin/dashboard/menu", icon: UtensilsCrossed },
  { name: "Staff", href: "/admin/dashboard/staff", icon: Users },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // TEMPORARY: Auth bypassed for development
  // Mock user for testing features
  const user = {
    name: "Admin User",
    email: "admin@noelclub.com",
    role: "ADMIN"
  };

  // DISABLED: Auth check temporarily disabled
  // useEffect(() => {
  //   async function checkAuth() {
  //     const session = await authClient.getSession();
  //
  //     if (!session?.data?.user) {
  //       router.push("/admin/login");
  //       return;
  //     }
  //
  //     if (session.data.user.role !== "ADMIN") {
  //       await authClient.signOut();
  //       router.push("/admin/login");
  //       return;
  //     }
  //
  //     setUser(session.data.user);
  //   }
  //
  //   checkAuth();
  // }, [router]);

  const handleSignOut = async () => {
    // TEMPORARY: Just redirect to home instead of signing out
    router.push("/");
  };

  return (
    <div className="flex min-h-screen bg-dark-bg">
      {/* Mobile menu button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-dark-surface p-2 text-golden lg:hidden"
      >
        {isSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 transform border-r border-golden/30 bg-dark-surface transition-transform duration-200 ease-in-out lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center border-b border-golden/30 px-6">
            <h1 className="text-xl font-bold text-golden">Noel Club Admin</h1>
          </div>

          {/* User info */}
          <div className="border-b border-golden/30 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-golden/10">
                <Users className="h-5 w-5 text-golden" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {user?.name || "Admin"}
                </p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-golden/10 text-golden"
                      : "text-muted-foreground hover:bg-golden/5 hover:text-golden"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Sign out */}
          <div className="border-t border-golden/30 p-4">
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 lg:ml-64">
        <div className="mx-auto max-w-7xl p-4 lg:p-8">{children}</div>
      </main>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
