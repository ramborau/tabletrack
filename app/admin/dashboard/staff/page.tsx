"use client";

import { useEffect, useState } from "react";
import { getAllStaff, deleteStaff } from "@/lib/actions/staff";
import { Users, Plus, Edit, Trash2, Shield, UserCog } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { UserRole } from "@prisma/client";

type Staff = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
};

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadStaff();
  }, []);

  async function loadStaff() {
    setIsLoading(true);
    const result = await getAllStaff();
    if (result.success) {
      setStaff(result.staff as Staff[]);
    } else {
      setError(result.error || "Failed to load staff");
    }
    setIsLoading(false);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to remove ${name} from staff?`)) {
      return;
    }

    const result = await deleteStaff(id);
    if (result.success) {
      await loadStaff();
    } else {
      alert(result.error);
    }
  }

  // Group staff by role
  const staffByRole = staff.reduce((acc, member) => {
    if (!acc[member.role]) {
      acc[member.role] = [];
    }
    acc[member.role].push(member);
    return acc;
  }, {} as Record<UserRole, Staff[]>);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading staff...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Staff</h1>
          <p className="mt-1 text-muted-foreground">
            Manage gatekeepers and waiters
          </p>
        </div>
        <Link
          href="/admin/dashboard/staff/new"
          className="flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
        >
          <Plus className="h-5 w-5" />
          Add Staff
        </Link>
      </div>

      {/* Staff List */}
      {staff.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Users className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No staff members yet
          </h3>
          <p className="mt-2 text-muted-foreground">
            Add your first staff member to get started
          </p>
          <Link
            href="/admin/dashboard/staff/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark"
          >
            <Plus className="h-5 w-5" />
            Add Staff
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Gatekeepers */}
          {staffByRole[UserRole.GATEKEEPER] && (
            <div>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
                <Shield className="h-5 w-5 text-golden" />
                Gatekeepers
                <span className="text-sm font-normal text-muted-foreground">
                  ({staffByRole[UserRole.GATEKEEPER].length})
                </span>
              </h2>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {staffByRole[UserRole.GATEKEEPER].map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
                          <Shield className="h-6 w-6 text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground">
                            {member.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-xs text-muted-foreground">
                      Added {format(new Date(member.createdAt), "MMM dd, yyyy")}
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-golden/20 pt-4">
                      <Link
                        href={`/admin/dashboard/staff/${member.id}/edit`}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-golden/30 bg-golden/10 px-3 py-2 text-xs font-medium text-golden transition-colors hover:bg-golden/20"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(member.id, member.name)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Waiters */}
          {staffByRole[UserRole.WAITER] && (
            <div>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
                <UserCog className="h-5 w-5 text-golden" />
                Waiters
                <span className="text-sm font-normal text-muted-foreground">
                  ({staffByRole[UserRole.WAITER].length})
                </span>
              </h2>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {staffByRole[UserRole.WAITER].map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/50"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
                          <UserCog className="h-6 w-6 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground">
                            {member.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-xs text-muted-foreground">
                      Added {format(new Date(member.createdAt), "MMM dd, yyyy")}
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-golden/20 pt-4">
                      <Link
                        href={`/admin/dashboard/staff/${member.id}/edit`}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-golden/30 bg-golden/10 px-3 py-2 text-xs font-medium text-golden transition-colors hover:bg-golden/20"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(member.id, member.name)}
                        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
