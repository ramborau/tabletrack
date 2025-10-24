"use server";

import { db } from "@/lib/db";
import { TableStatus } from "@prisma/client";

export type TableFormData = {
  number: string;
  capacity: number;
  section?: string;
  isCombinable: boolean;
  isAccessible: boolean;
  features: string[];
  status: TableStatus;
};

export async function getAllTables() {
  try {
    const tables = await db.table.findMany({
      orderBy: [{ section: "asc" }, { number: "asc" }],
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });

    return { success: true, tables };
  } catch (error) {
    console.error("Error fetching tables:", error);
    return { success: false, error: "Failed to fetch tables" };
  }
}

export async function getTableById(id: string) {
  try {
    const table = await db.table.findUnique({
      where: { id },
      include: {
        bookings: {
          where: {
            status: {
              in: ["CONFIRMED", "CHECKED_IN", "SEATED"],
            },
          },
          orderBy: {
            bookingDate: "asc",
          },
        },
      },
    });

    if (!table) {
      return { success: false, error: "Table not found" };
    }

    return { success: true, table };
  } catch (error) {
    console.error("Error fetching table:", error);
    return { success: false, error: "Failed to fetch table" };
  }
}

export async function createTable(data: TableFormData) {
  try {
    // Check if table number already exists
    const existing = await db.table.findUnique({
      where: { number: data.number },
    });

    if (existing) {
      return { success: false, error: "Table number already exists" };
    }

    const table = await db.table.create({
      data: {
        number: data.number,
        capacity: data.capacity,
        section: data.section,
        isCombinable: data.isCombinable,
        isAccessible: data.isAccessible,
        features: JSON.stringify(data.features),
        status: data.status,
      },
    });

    return { success: true, table };
  } catch (error) {
    console.error("Error creating table:", error);
    return { success: false, error: "Failed to create table" };
  }
}

export async function updateTable(id: string, data: TableFormData) {
  try {
    // Check if table number is taken by another table
    const existing = await db.table.findUnique({
      where: { number: data.number },
    });

    if (existing && existing.id !== id) {
      return { success: false, error: "Table number already exists" };
    }

    const table = await db.table.update({
      where: { id },
      data: {
        number: data.number,
        capacity: data.capacity,
        section: data.section,
        isCombinable: data.isCombinable,
        isAccessible: data.isAccessible,
        features: JSON.stringify(data.features),
        status: data.status,
      },
    });

    return { success: true, table };
  } catch (error) {
    console.error("Error updating table:", error);
    return { success: false, error: "Failed to update table" };
  }
}

export async function deleteTable(id: string) {
  try {
    // Check if table has active bookings
    const activeBookings = await db.booking.count({
      where: {
        tableId: id,
        status: {
          in: ["CONFIRMED", "CHECKED_IN", "SEATED"],
        },
      },
    });

    if (activeBookings > 0) {
      return {
        success: false,
        error: "Cannot delete table with active bookings",
      };
    }

    await db.table.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting table:", error);
    return { success: false, error: "Failed to delete table" };
  }
}

export async function updateTableStatus(id: string, status: TableStatus) {
  try {
    const table = await db.table.update({
      where: { id },
      data: { status },
    });

    return { success: true, table };
  } catch (error) {
    console.error("Error updating table status:", error);
    return { success: false, error: "Failed to update table status" };
  }
}
