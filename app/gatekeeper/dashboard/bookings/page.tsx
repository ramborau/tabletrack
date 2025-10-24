"use client";

import { useEffect, useState } from "react";
import { getAllBookingsAdmin } from "@/lib/actions/bookings";
import { Calendar, Users, Ticket } from "lucide-react";
import { format } from "date-fns";
import { BookingStatus } from "@prisma/client";

type Booking = {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestPhone: string;
  partySize: number;
  bookingDate: Date;
  bookingTime: Date;
  status: BookingStatus;
  ticketType: string;
  ticketQuantity: number;
  event: {
    name: string;
  };
  table: {
    number: string;
  } | null;
};

const statusColors = {
  PENDING: "bg-gray-500/10 text-gray-400",
  SOFT_HOLD: "bg-yellow-500/10 text-yellow-400",
  CONFIRMED: "bg-green-500/10 text-green-400",
  CHECKED_IN: "bg-blue-500/10 text-blue-400",
  SEATED: "bg-purple-500/10 text-purple-400",
  COMPLETED: "bg-emerald-500/10 text-emerald-400",
  NO_SHOW: "bg-orange-500/10 text-orange-400",
  CANCELLED: "bg-red-500/10 text-red-400",
};

export default function GatekeeperBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    setIsLoading(true);

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const result = await getAllBookingsAdmin();

    if (result.success) {
      // Filter for today's bookings
      const todayBookings = (result.bookings as Booking[]).filter((booking) => {
        const bookingDate = new Date(booking.bookingDate);
        return bookingDate >= today && bookingDate < tomorrow;
      });

      // Sort by booking time
      todayBookings.sort((a, b) => {
        return new Date(a.bookingTime).getTime() - new Date(b.bookingTime).getTime();
      });

      setBookings(todayBookings);
    } else {
      setError(result.error || "Failed to load bookings");
    }

    setIsLoading(false);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading bookings...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  // Group bookings by status
  const confirmedBookings = bookings.filter((b) => b.status === BookingStatus.CONFIRMED);
  const checkedInBookings = bookings.filter((b) => b.status === BookingStatus.CHECKED_IN);
  const seatedBookings = bookings.filter((b) => b.status === BookingStatus.SEATED);
  const completedBookings = bookings.filter((b) => b.status === BookingStatus.COMPLETED);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Today's Bookings</h1>
        <p className="mt-1 text-muted-foreground">
          {format(new Date(), "EEEE, MMMM dd, yyyy")}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-4">
          <p className="text-sm text-muted-foreground">Confirmed</p>
          <p className="mt-1 text-3xl font-bold text-green-400">
            {confirmedBookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-golden/30 bg-dark-surface p-4">
          <p className="text-sm text-muted-foreground">Checked In</p>
          <p className="mt-1 text-3xl font-bold text-blue-400">
            {checkedInBookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-golden/30 bg-dark-surface p-4">
          <p className="text-sm text-muted-foreground">Seated</p>
          <p className="mt-1 text-3xl font-bold text-purple-400">
            {seatedBookings.length}
          </p>
        </div>

        <div className="rounded-xl border border-golden/30 bg-dark-surface p-4">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="mt-1 text-3xl font-bold text-emerald-400">
            {completedBookings.length}
          </p>
        </div>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Calendar className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No bookings today
          </h3>
          <p className="mt-2 text-muted-foreground">
            There are no bookings scheduled for today
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/50"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                {/* Left - Guest Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        {booking.guestName}
                      </h3>
                      <p className="mt-1 font-mono text-sm text-golden">
                        {booking.bookingNumber}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusColors[booking.status]
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                    <p>{booking.event.name}</p>
                    <p>Phone: {booking.guestPhone}</p>
                  </div>
                </div>

                {/* Right - Booking Details */}
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-golden" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {format(new Date(booking.bookingTime), "h:mm a")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-golden" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {booking.partySize} guests
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-golden" />
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {booking.ticketQuantity}x {booking.ticketType}
                      </p>
                    </div>
                  </div>

                  {booking.table && (
                    <div className="rounded-lg bg-purple-500/10 px-3 py-1">
                      <p className="text-sm font-semibold text-purple-400">
                        Table {booking.table.number}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
