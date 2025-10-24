"use client";

import { Users, Shield, Ticket } from "lucide-react";
import { BookingData } from "./event-drawer";

interface CartSummaryProps {
  bookingData: BookingData;
  className?: string;
}

export function CartSummary({ bookingData, className }: CartSummaryProps) {
  const subtotal = bookingData.totalAmount;
  const coverCharges = bookingData.totalCover;

  return (
    <div className={className}>
      {/* Ticket Breakdown */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Ticket className="h-5 w-5 text-golden" />
          Your Selection
        </h3>

        {bookingData.selectedTickets.map((ticket) => (
          <div
            key={ticket.ticketType}
            className="rounded-lg bg-dark-bg p-4"
          >
            {/* Ticket Type & Quantity */}
            <div className="mb-3 flex items-start justify-between">
              <div className="flex-1">
                <p className="text-lg font-bold text-foreground">{ticket.ticketType}</p>
                <p className="text-sm text-muted-foreground">
                  {ticket.quantity} ticket{ticket.quantity > 1 ? "s" : ""} × {ticket.price} BHD
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-golden">
                  {ticket.price * ticket.quantity} BHD
                </p>
              </div>
            </div>

            {/* Breakdown Details */}
            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>Total Guests</span>
                </div>
                <span className="font-semibold text-foreground">
                  {ticket.paxLimit * ticket.quantity} people
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  <span>Cover Charge</span>
                </div>
                <span className="font-semibold text-foreground">
                  {ticket.cover * ticket.quantity} BHD
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grand Total */}
      <div className="mt-6 rounded-xl border-2 border-golden/30 bg-golden/5 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Amount</p>
            <p className="text-xs text-muted-foreground">
              (Includes {coverCharges} BHD cover)
            </p>
          </div>
          <p className="text-3xl font-bold text-golden">{subtotal} BHD</p>
        </div>
      </div>
    </div>
  );
}
