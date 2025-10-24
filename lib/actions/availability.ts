"use server";

import { db } from "@/lib/db";
import { startOfDay, endOfDay, parseISO, parse } from "date-fns";

export async function getAvailableTables(
  date: string,
  time: string,
  partySize: number
) {
  try {
    const bookingDate = parseISO(date);
    const [hours, minutes] = time.split(":").map(Number);
    const bookingDateTime = new Date(bookingDate);
    bookingDateTime.setHours(hours, minutes, 0, 0);

    // Get all tables that can accommodate the party size
    const tables = await db.table.findMany({
      where: {
        capacity: {
          gte: partySize,
        },
        status: {
          in: ["AVAILABLE", "RESERVED"],
        },
      },
      orderBy: [{ capacity: "asc" }, { number: "asc" }],
    });

    // Check existing bookings for this date/time
    const existingBookings = await db.booking.findMany({
      where: {
        bookingDate: {
          gte: startOfDay(bookingDate),
          lte: endOfDay(bookingDate),
        },
        status: {
          in: ["CONFIRMED", "SOFT_HOLD", "CHECKED_IN", "SEATED"],
        },
      },
      select: {
        tableId: true,
        bookingTime: true,
      },
    });

    // Filter out tables that are booked within 2 hours of requested time
    const bookedTableIds = new Set<string>();
    existingBookings.forEach((booking) => {
      if (!booking.tableId) return;

      const bookingTimeMs = booking.bookingTime.getTime();
      const requestedTimeMs = bookingDateTime.getTime();
      const timeDiffHours = Math.abs(bookingTimeMs - requestedTimeMs) / (1000 * 60 * 60);

      if (timeDiffHours < 2) {
        bookedTableIds.add(booking.tableId);
      }
    });

    const availableTables = tables.filter((table) => !bookedTableIds.has(table.id));

    return { success: true, tables: availableTables };
  } catch (error) {
    console.error("Error fetching available tables:", error);
    return { success: false, tables: [], error: "Failed to fetch available tables" };
  }
}

export async function getAvailableEvents(date: string) {
  try {
    const searchDate = parseISO(date);

    const events = await db.event.findMany({
      where: {
        isActive: true,
        date: {
          gte: startOfDay(searchDate),
          lte: endOfDay(searchDate),
        },
      },
      orderBy: { startTime: "asc" },
    });

    // Check ticket availability
    const eventsWithAvailability = events.map((event) => ({
      ...event,
      availableTickets: event.capacity - event.ticketsSold,
      isSoldOut: event.ticketsSold >= event.capacity,
    }));

    return {
      success: true,
      events: eventsWithAvailability.filter(e => !e.isSoldOut)
    };
  } catch (error) {
    console.error("Error fetching available events:", error);
    return { success: false, events: [], error: "Failed to fetch available events" };
  }
}

export async function createSoftHold(
  tableId: string | null,
  eventId: string | null,
  bookingDate: string,
  bookingTime: string,
  partySize: number
) {
  try {
    const date = parseISO(bookingDate);
    const [hours, minutes] = bookingTime.split(":").map(Number);
    const dateTime = new Date(date);
    dateTime.setHours(hours, minutes, 0, 0);

    // Create soft hold that expires in 5 minutes
    const softHoldExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const booking = await db.booking.create({
      data: {
        bookingNumber: `HOLD-${Date.now()}`,
        guestName: "Temporary Hold",
        guestEmail: "hold@temp.com",
        guestPhone: "0000000000",
        partySize,
        bookingDate: date,
        bookingTime: dateTime,
        status: "SOFT_HOLD",
        softHoldExpiresAt: softHoldExpiry,
        tableId,
        ticketType: "HOLD",
        ticketQuantity: 0,
        ticketPrice: 0,
        coverCharge: 0,
        totalAmount: 0,
        totalCover: 0,
        eventId: eventId || "",
      },
    });

    return { success: true, bookingId: booking.id, expiresAt: softHoldExpiry };
  } catch (error) {
    console.error("Error creating soft hold:", error);
    return { success: false, error: "Failed to create reservation hold" };
  }
}
