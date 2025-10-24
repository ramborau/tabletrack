"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getStaffById, updateStaff, type StaffFormData } from "@/lib/actions/staff";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserRole } from "@prisma/client";

export default function EditStaffPage() {
  const router = useRouter();
  const params = useParams();
  const staffId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: UserRole;
  }>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: UserRole.WAITER,
  });

  useEffect(() => {
    loadStaff();
  }, [staffId]);

  async function loadStaff() {
    setIsLoading(true);
    const result = await getStaffById(staffId);

    if (result.success && result.staff) {
      const staff = result.staff;
      setFormData({
        name: staff.name,
        email: staff.email || "",
        password: "",
        confirmPassword: "",
        role: staff.role,
      });
    } else {
      setError(result.error || "Staff member not found");
    }

    setIsLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      // Validate passwords match if password is being updated
      if (formData.password || formData.confirmPassword) {
        if (formData.password !== formData.confirmPassword) {
          setError("Passwords do not match");
          setIsSubmitting(false);
          return;
        }

        if (formData.password.length < 6) {
          setError("Password must be at least 6 characters");
          setIsSubmitting(false);
          return;
        }
      }

      const staffData: StaffFormData = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        password: formData.password || undefined,
      };

      const result = await updateStaff(staffId, staffData);

      if (result.success) {
        router.push("/admin/dashboard/staff");
      } else {
        setError(result.error || "Failed to update staff member");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError("An error occurred. Please check your inputs.");
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading staff member...</div>
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/dashboard/staff"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-golden/10 hover:text-golden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Staff Member</h1>
          <p className="mt-1 text-muted-foreground">
            Update staff information
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        {/* Basic Information */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Basic Information
          </h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div>
              <Label htmlFor="role">Role *</Label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value as UserRole })
                }
                className="mt-2 w-full rounded-lg border border-golden bg-dark-bg p-2.5 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
                required
              >
                <option value={UserRole.WAITER}>Waiter</option>
                <option value={UserRole.GATEKEEPER}>Gatekeeper</option>
              </select>
            </div>
          </div>
        </div>

        {/* Password (Optional) */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Change Password (Optional)
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">
            Leave blank to keep current password
          </p>
          <div className="space-y-4">
            <div>
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                minLength={6}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Minimum 6 characters
              </p>
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, confirmPassword: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                minLength={6}
              />
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-full bg-golden px-8 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Updating..." : "Update Staff Member"}
          </button>
          <Link
            href="/admin/dashboard/staff"
            className="rounded-full border border-golden/30 px-8 py-3 font-bold text-golden transition-all hover:bg-golden/10"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
