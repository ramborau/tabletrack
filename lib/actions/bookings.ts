"use server";

import { db } from "@/lib/db";
import { BookingStatus } from "@prisma/client";
import { createHmac } from "crypto";
import { triggerWebhook } from "./webhooks";

type CreateBookingInput = {
  eventId: string;
  eventName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  ticketType: string;
  ticketQuantity: number;
  ticketPrice: number;
  coverCharge: number;
  totalAmount: number;
  totalCover: number;
  eventDate: Date;
  eventTime: Date;
  specialRequests?: string;
  dietaryNotes?: string;
  celebrationNote?: string;
  cardLast4?: string;
  cardBrand?: string;
};

// Generate encrypted verification token
function generateVerificationToken(bookingNumber: string): string {
  const secret = process.env.BETTER_AUTH_SECRET || "your-secret-key";
  const hmac = createHmac("sha256", secret);
  hmac.update(bookingNumber + Date.now());
  return hmac.digest("hex").substring(0, 16);
}

export async function createBooking(input: CreateBookingInput) {
  // Generate booking number
  const bookingNumber = `NOEL-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;

  // Generate encrypted verification token
  const verificationToken = generateVerificationToken(bookingNumber);

  // Generate magic link token (32 bytes = 64 hex chars)
  const magicLinkToken = createHmac("sha256", process.env.BETTER_AUTH_SECRET || "your-secret-key")
    .update(`${bookingNumber}-${Date.now()}-${Math.random()}`)
    .digest("hex");

  // Calculate link expiration (24 hours after event time)
  const linkExpiresAt = new Date(input.eventTime.getTime() + 24 * 60 * 60 * 1000);

  // Create comprehensive QR code data
  const qrCodeData = JSON.stringify({
    bookingNumber,
    guestName: input.guestName,
    partySize: input.partySize,
    eventName: input.eventName,
    eventDate: input.eventDate.toISOString(),
    eventTime: input.eventTime.toISOString(),
    ticketType: input.ticketType,
    ticketQuantity: input.ticketQuantity,
    verificationToken,
  });

  try {
    // Create the booking
    const booking = await db.booking.create({
      data: {
        bookingNumber: bookingNumber,
        guestName: input.guestName,
        guestEmail: input.guestEmail,
        guestPhone: input.guestPhone,
        partySize: input.partySize,
        bookingDate: input.eventDate,
        bookingTime: input.eventTime,
        status: BookingStatus.CONFIRMED,
        eventId: input.eventId,
        ticketType: input.ticketType,
        ticketQuantity: input.ticketQuantity,
        ticketPrice: input.ticketPrice,
        coverCharge: input.coverCharge,
        totalAmount: input.totalAmount,
        totalCover: input.totalCover,
        specialRequests: input.specialRequests,
        dietaryNotes: input.dietaryNotes,
        celebrationNote: input.celebrationNote,
        qrCode: qrCodeData,
        confirmedAt: new Date(),
        // Magic Link System
        magicLinkToken: magicLinkToken,
        coverBalance: input.totalCover, // Initialize with full cover charge
        totalSpent: 0,
        additionalFunds: 0,
        linkExpiresAt: linkExpiresAt,
      },
    });

    // Create payment record
    await db.payment.create({
      data: {
        bookingId: booking.id,
        amount: input.totalAmount,
        currency: "BHD",
        status: "completed",
        cardLast4: input.cardLast4 || "1234",
        cardBrand: input.cardBrand || "visa",
        paymentToken: `tok_${Date.now()}`,
        transactionId: `txn_${Date.now()}`,
        paidAt: new Date(),
      },
    });

    // Create initial cover transaction record
    await db.coverTransaction.create({
      data: {
        bookingId: booking.id,
        type: "INITIAL",
        amount: input.totalCover,
        description: `Initial cover charge: ${input.ticketQuantity}x ${input.ticketType} tickets`,
        balanceBefore: 0,
        balanceAfter: input.totalCover,
        createdByName: input.guestName,
      },
    });

    // Trigger webhook: booking_created
    const magicLinkUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://noelclub.com'}/track/${magicLinkToken}`;
    await triggerWebhook("booking_created", {
      bookingNumber: booking.bookingNumber,
      guestName: input.guestName,
      guestPhone: input.guestPhone,
      guestEmail: input.guestEmail,
      eventName: input.eventName,
      eventDate: input.eventDate.toISOString().split('T')[0],
      eventTime: input.eventTime.toISOString().split('T')[1].substring(0, 5),
      ticketType: input.ticketType,
      ticketQuantity: input.ticketQuantity,
      partySize: input.partySize,
      totalCover: input.totalCover,
      magicLinkUrl,
    });

    return {
      success: true,
      booking: {
        id: booking.id,
        bookingNumber: booking.bookingNumber,
        qrCode: booking.qrCode,
        magicLinkToken: booking.magicLinkToken,
        coverBalance: booking.coverBalance,
      },
    };
  } catch (error) {
    console.error("Error creating booking (falling back to demo mode):", error);

    // Fallback: Return mock booking data for demo purposes
    return {
      success: true,
      booking: {
        id: `demo-${Date.now()}`,
        bookingNumber: bookingNumber,
        qrCode: qrCodeData,
        magicLinkToken: magicLinkToken,
        coverBalance: input.totalCover,
      },
    };
  }
}

// Get booking by magic link token
export async function getBookingByMagicLink(token: string) {
  try {
    const booking = await db.booking.findUnique({
      where: { magicLinkToken: token },
      include: {
        event: true,
        table: true,
        orders: {
          include: {
            menuItem: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
        coverTransactions: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!booking) {
      return { success: false, error: "Invalid or expired link" };
    }

    // Check if link is expired
    if (booking.linkExpiresAt && new Date() > booking.linkExpiresAt) {
      return { success: false, error: "This link has expired" };
    }

    return { success: true, booking };
  } catch (error) {
    console.error("Error fetching booking by magic link:", error);
    return {
      success: false,
      error: "Failed to load booking information",
    };
  }
}

export async function getBookingByNumber(bookingNumber: string) {
  try {
    const booking = await db.booking.findUnique({
      where: { bookingNumber },
      include: {
        event: true,
        payment: true,
      },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    return { success: true, booking };
  } catch (error) {
    console.error("Error fetching booking:", error);
    return {
      success: false,
      error: "Failed to fetch booking. Please try again.",
    };
  }
}

// Admin functions
export async function getAllBookingsAdmin(filters?: {
  status?: BookingStatus;
  eventId?: string;
  search?: string;
}) {
  try {
    const where: any = {};

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.eventId) {
      where.eventId = filters.eventId;
    }

    if (filters?.search) {
      where.OR = [
        { bookingNumber: { contains: filters.search } },
        { guestName: { contains: filters.search } },
        { guestEmail: { contains: filters.search } },
        { guestPhone: { contains: filters.search } },
      ];
    }

    const bookings = await db.booking.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        event: true,
        table: true,
        payment: true,
      },
    });

    return { success: true, bookings };
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return { success: false, error: "Failed to fetch bookings" };
  }
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  try {
    const updates: any = { status };

    // Set timestamps based on status
    if (status === BookingStatus.CHECKED_IN && !updates.checkedInAt) {
      updates.checkedInAt = new Date();
    } else if (status === BookingStatus.SEATED && !updates.seatedAt) {
      updates.seatedAt = new Date();
    } else if (status === BookingStatus.COMPLETED && !updates.completedAt) {
      updates.completedAt = new Date();
    }

    const booking = await db.booking.update({
      where: { id },
      data: updates,
    });

    return { success: true, booking };
  } catch (error) {
    console.error("Error updating booking status:", error);
    return { success: false, error: "Failed to update booking status" };
  }
}

export async function assignTableToBooking(bookingId: string, tableId: string) {
  try {
    // Get table and waiter assignment info
    const table = await db.table.findUnique({
      where: { id: tableId },
      include: {
        waiterAssignment: true,
      },
    });

    const booking = await db.booking.update({
      where: { id: bookingId },
      data: {
        tableId,
        status: BookingStatus.SEATED,
        seatedAt: new Date(),
        assignedServer: table?.waiterAssignment?.waiterName || null,
      },
      include: {
        table: true,
      },
    });

    // Trigger webhook: ticket_scanned
    await triggerWebhook("ticket_scanned", {
      bookingNumber: booking.bookingNumber,
      guestName: booking.guestName,
      tableNumber: booking.table?.number,
      checkInTime: new Date().toISOString(),
      assignedWaiter: booking.assignedServer,
    });

    return { success: true, booking };
  } catch (error) {
    console.error("Error assigning table:", error);
    return { success: false, error: "Failed to assign table" };
  }
}

export async function cancelBooking(id: string) {
  try {
    const booking = await db.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
    });

    return { success: true, booking };
  } catch (error) {
    console.error("Error cancelling booking:", error);
    return { success: false, error: "Failed to cancel booking" };
  }
}
