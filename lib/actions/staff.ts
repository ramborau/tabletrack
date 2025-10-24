"use server";

import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";
import { hashSync } from "bcryptjs";

export type StaffFormData = {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
};

export async function getAllStaff() {
  try {
    const staff = await db.user.findMany({
      where: {
        role: {
          in: [UserRole.WAITER, UserRole.GATEKEEPER],
        },
      },
      orderBy: [{ role: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return { success: true, staff };
  } catch (error) {
    console.error("Error fetching staff:", error);
    return { success: false, error: "Failed to fetch staff" };
  }
}

export async function getStaffById(id: string) {
  try {
    const staff = await db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!staff) {
      return { success: false, error: "Staff member not found" };
    }

    return { success: true, staff };
  } catch (error) {
    console.error("Error fetching staff member:", error);
    return { success: false, error: "Failed to fetch staff member" };
  }
}

export async function createStaff(data: StaffFormData) {
  try {
    // Check if email already exists
    const existing = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      return { success: false, error: "Email already exists" };
    }

    if (!data.password) {
      return { success: false, error: "Password is required" };
    }

    const hashedPassword = hashSync(data.password, 10);

    const staff = await db.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        emailVerified: true, // Auto-verify staff accounts
      },
    });

    return { success: true, staff };
  } catch (error) {
    console.error("Error creating staff member:", error);
    return { success: false, error: "Failed to create staff member" };
  }
}

export async function updateStaff(id: string, data: StaffFormData) {
  try {
    // Check if email is taken by another user
    const existing = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existing && existing.id !== id) {
      return { success: false, error: "Email already exists" };
    }

    const updates: any = {
      name: data.name,
      email: data.email,
      role: data.role,
    };

    // Only update password if provided
    if (data.password) {
      updates.password = hashSync(data.password, 10);
    }

    const staff = await db.user.update({
      where: { id },
      data: updates,
    });

    return { success: true, staff };
  } catch (error) {
    console.error("Error updating staff member:", error);
    return { success: false, error: "Failed to update staff member" };
  }
}

export async function deleteStaff(id: string) {
  try {
    await db.user.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting staff member:", error);
    return { success: false, error: "Failed to delete staff member" };
  }
}
