"use server";

import { db } from "@/lib/db";

export async function addFundsToBooking(magicLinkToken: string, amount: number) {
  if (!magicLinkToken || amount <= 0) {
    return { success: false, error: "Invalid parameters" };
  }

  try {
    // Find the booking by magic link token
    const booking = await db.booking.findUnique({
      where: { magicLinkToken },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    // Check if link is expired
    if (booking.linkExpiresAt && new Date() > booking.linkExpiresAt) {
      return { success: false, error: "This link has expired" };
    }

    const balanceBefore = booking.coverBalance;
    const balanceAfter = balanceBefore + amount;

    // Update booking with new funds
    const updatedBooking = await db.booking.update({
      where: { id: booking.id },
      data: {
        coverBalance: balanceAfter,
        additionalFunds: booking.additionalFunds + amount,
      },
    });

    // Create transaction record
    await db.coverTransaction.create({
      data: {
        bookingId: booking.id,
        type: "RECHARGE",
        amount: amount,
        description: `Guest added ${amount.toFixed(2)} BD via magic link`,
        balanceBefore: balanceBefore,
        balanceAfter: balanceAfter,
        createdByName: booking.guestName,
      },
    });

    // Create demo payment record
    await db.payment.create({
      data: {
        bookingId: booking.id,
        amount: amount,
        currency: "BHD",
        status: "completed",
        cardLast4: "1234",
        cardBrand: "visa",
        paymentToken: `recharge_${Date.now()}`,
        transactionId: `txn_recharge_${Date.now()}`,
        paidAt: new Date(),
      },
    });

    return {
      success: true,
      newBalance: balanceAfter,
      message: `Successfully added ${amount.toFixed(2)} BD`,
    };
  } catch (error) {
    console.error("Error adding funds:", error);
    return {
      success: false,
      error: "Failed to process payment. Please try again.",
    };
  }
}

export async function getBookingBalance(magicLinkToken: string) {
  try {
    const booking = await db.booking.findUnique({
      where: { magicLinkToken },
      select: {
        coverBalance: true,
        totalCover: true,
        totalSpent: true,
        additionalFunds: true,
      },
    });

    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    return { success: true, balance: booking };
  } catch (error) {
    console.error("Error fetching balance:", error);
    return { success: false, error: "Failed to fetch balance" };
  }
}
