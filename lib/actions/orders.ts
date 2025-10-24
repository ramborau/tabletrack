"use server";

import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";
import { triggerWebhook } from "./webhooks";

// Get all active bookings with tables (for waiter to select)
export async function getActiveBookingsWithTables() {
  try {
    const bookings = await db.booking.findMany({
      where: {
        status: {
          in: ["CHECKED_IN", "SEATED"],
        },
        tableId: {
          not: null,
        },
      },
      include: {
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
      orderBy: {
        seatedAt: "desc",
      },
    });

    return { success: true, bookings };
  } catch (error) {
    console.error("Error fetching active bookings:", error);
    return { success: false, error: "Failed to fetch active bookings" };
  }
}

// Get booking details with orders and balance
export async function getBookingForOrdering(bookingId: string) {
  try {
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: {
        table: true,
        event: true,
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
      return { success: false, error: "Booking not found" };
    }

    return { success: true, booking };
  } catch (error) {
    console.error("Error fetching booking:", error);
    return { success: false, error: "Failed to fetch booking" };
  }
}

// Create an order (deduct from cover balance)
export async function createOrder(
  bookingId: string,
  menuItemId: string,
  quantity: number,
  waiterName: string
) {
  if (quantity <= 0) {
    return { success: false, error: "Invalid quantity" };
  }

  try {
    // Get booking and menu item
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: { table: true },
    });

    const menuItem = await db.menuItem.findUnique({
      where: { id: menuItemId },
    });

    if (!booking || !menuItem) {
      return { success: false, error: "Booking or menu item not found" };
    }

    const totalPrice = menuItem.price * quantity;

    // Check if enough balance
    if (booking.coverBalance < totalPrice) {
      return {
        success: false,
        error: `Insufficient balance. Need ${totalPrice.toFixed(
          2
        )} BD, have ${booking.coverBalance.toFixed(2)} BD`,
      };
    }

    const balanceBefore = booking.coverBalance;
    const balanceAfter = balanceBefore - totalPrice;

    // Create order
    const order = await db.order.create({
      data: {
        bookingId,
        tableId: booking.tableId!,
        menuItemId,
        itemName: menuItem.name,
        itemPrice: menuItem.price,
        quantity,
        totalPrice,
        status: OrderStatus.PENDING,
        orderedByName: waiterName,
      },
      include: {
        menuItem: true,
      },
    });

    // Update booking balance and totalSpent
    await db.booking.update({
      where: { id: bookingId },
      data: {
        coverBalance: balanceAfter,
        totalSpent: booking.totalSpent + totalPrice,
      },
    });

    // Create cover transaction
    await db.coverTransaction.create({
      data: {
        bookingId,
        type: "SPEND",
        amount: -totalPrice,
        description: `Order: ${quantity}x ${menuItem.name}`,
        balanceBefore,
        balanceAfter,
        createdByName: waiterName,
      },
    });

    // Check if balance is low (below 20% = 80% consumed)
    const percentageRemaining = (balanceAfter / booking.totalCover) * 100;
    if (percentageRemaining < 20 && balanceBefore / booking.totalCover >= 0.2) {
      // Trigger low_balance webhook
      const magicLinkUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://noelclub.com'}/track/${booking.magicLinkToken}`;
      await triggerWebhook("low_balance", {
        bookingNumber: booking.bookingNumber,
        guestName: booking.guestName,
        guestPhone: booking.guestPhone,
        tableNumber: booking.table?.number,
        coverBalance: balanceAfter,
        totalCover: booking.totalCover,
        percentageRemaining: percentageRemaining,
        magicLinkUrl,
      });
    }

    return { success: true, order };
  } catch (error) {
    console.error("Error creating order:", error);
    return { success: false, error: "Failed to create order" };
  }
}

// Complete checkout for a booking
export async function completeCheckout(bookingId: string, waiterName: string) {
  try {
    const booking = await db.booking.findUnique({
      where: { id: bookingId },
      include: { table: true },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    // Update booking status to COMPLETED
    await db.booking.update({
      where: { id: bookingId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    });

    // Update table status to CLEANING
    if (booking.tableId) {
      await db.table.update({
        where: { id: booking.tableId },
        data: {
          status: "CLEANING",
        },
      });
    }

    // Trigger checkout_completed webhook
    await triggerWebhook("checkout_completed", {
      bookingNumber: booking.bookingNumber,
      guestName: booking.guestName,
      tableNumber: booking.table?.number,
      totalCover: booking.totalCover,
      totalSpent: booking.totalSpent,
      additionalFunds: booking.additionalFunds,
      finalBalance: booking.coverBalance,
      checkoutTime: new Date().toISOString(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error completing checkout:", error);
    return { success: false, error: "Failed to complete checkout" };
  }
}

// Get menu items for ordering (simplified)
export async function getMenuForOrdering() {
  try {
    const items = await db.menuItem.findMany({
      where: {
        isAvailable: true,
      },
      orderBy: [
        { type: "asc" },
        { category: "asc" },
        { name: "asc" },
      ],
    });

    return { success: true, items };
  } catch (error) {
    console.error("Error fetching menu:", error);
    return { success: false, error: "Failed to fetch menu" };
  }
}
