"use server";

import { db } from "@/lib/db";
import { BookingStatus, TableStatus } from "@prisma/client";

export async function getDashboardStats() {
  try {
    // Get total bookings count
    const totalBookings = await db.booking.count();

    // Get today's bookings
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayBookings = await db.booking.count({
      where: {
        bookingDate: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    // Get checked-in count
    const checkedIn = await db.booking.count({
      where: {
        status: {
          in: [BookingStatus.CHECKED_IN, BookingStatus.SEATED],
        },
      },
    });

    // Get total revenue
    const payments = await db.payment.findMany({
      where: {
        status: "completed",
      },
    });
    const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);

    // Get table stats
    const totalTables = await db.table.count();
    const availableTables = await db.table.count({
      where: {
        status: TableStatus.AVAILABLE,
      },
    });
    const occupiedTables = await db.table.count({
      where: {
        status: TableStatus.OCCUPIED,
      },
    });

    // Get upcoming events
    const upcomingEvents = await db.event.findMany({
      where: {
        date: {
          gte: new Date(),
        },
        isActive: true,
      },
      orderBy: {
        date: "asc",
      },
      take: 5,
    });

    // Get recent bookings
    const recentBookings = await db.booking.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      include: {
        event: true,
        table: true,
        payment: true,
      },
    });

    // Get staff count
    const staffCount = await db.user.count({
      where: {
        role: {
          in: ["WAITER", "GATEKEEPER"],
        },
      },
    });

    return {
      success: true,
      stats: {
        totalBookings,
        todayBookings,
        checkedIn,
        totalRevenue,
        totalTables,
        availableTables,
        occupiedTables,
        staffCount,
      },
      upcomingEvents,
      recentBookings,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      success: false,
      error: "Failed to fetch dashboard statistics",
    };
  }
}
