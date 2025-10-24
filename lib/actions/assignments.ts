"use server";

import { db } from "@/lib/db";

// Get all table-waiter assignments with relations
export async function getAllAssignments() {
  try {
    const assignments = await db.tableWaiterAssignment.findMany({
      include: {
        table: true,
      },
      orderBy: {
        assignedAt: "desc",
      },
    });

    return { success: true, assignments };
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return { success: false, error: "Failed to fetch assignments" };
  }
}

// Get all waiters (staff with WAITER role)
export async function getAllWaiters() {
  try {
    const waiters = await db.user.findMany({
      where: {
        role: "WAITER",
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return { success: true, waiters };
  } catch (error) {
    console.error("Error fetching waiters:", error);
    return { success: false, error: "Failed to fetch waiters" };
  }
}

// Assign waiter to table(s)
export async function assignWaiterToTables(
  waiterId: string,
  waiterName: string,
  tableIds: string[]
) {
  if (!waiterId || !waiterName || tableIds.length === 0) {
    return { success: false, error: "Invalid parameters" };
  }

  try {
    // Remove existing assignments for these tables
    await db.tableWaiterAssignment.deleteMany({
      where: {
        tableId: {
          in: tableIds,
        },
      },
    });

    // Create new assignments
    const assignments = await db.tableWaiterAssignment.createMany({
      data: tableIds.map((tableId) => ({
        tableId,
        waiterId,
        waiterName,
      })),
    });

    return { success: true, assignments };
  } catch (error) {
    console.error("Error assigning waiter to tables:", error);
    return { success: false, error: "Failed to assign waiter to tables" };
  }
}

// Remove assignment from a table
export async function removeTableAssignment(tableId: string) {
  try {
    await db.tableWaiterAssignment.deleteMany({
      where: { tableId },
    });

    return { success: true };
  } catch (error) {
    console.error("Error removing assignment:", error);
    return { success: false, error: "Failed to remove assignment" };
  }
}

// Get assignment for a specific table
export async function getTableAssignment(tableId: string) {
  try {
    const assignment = await db.tableWaiterAssignment.findUnique({
      where: { tableId },
      include: {
        table: true,
      },
    });

    return { success: true, assignment };
  } catch (error) {
    console.error("Error fetching table assignment:", error);
    return { success: false, error: "Failed to fetch assignment" };
  }
}

// Get all tables assigned to a specific waiter
export async function getWaiterTables(waiterId: string) {
  try {
    const assignments = await db.tableWaiterAssignment.findMany({
      where: { waiterId },
      include: {
        table: true,
      },
      orderBy: {
        table: {
          number: "asc",
        },
      },
    });

    return { success: true, assignments };
  } catch (error) {
    console.error("Error fetching waiter tables:", error);
    return { success: false, error: "Failed to fetch waiter tables" };
  }
}
