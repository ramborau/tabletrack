"use client";

import { useEffect, useState } from "react";
import {
  getAllBookingsAdmin,
  updateBookingStatus,
  assignTableToBooking,
  cancelBooking,
} from "@/lib/actions/bookings";
import { getAllEvents} from "@/lib/actions/events";
import { getAllTables } from "@/lib/actions/tables";
import { Ticket, Search, Filter, Calendar, Users, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { BookingStatus, TableStatus } from "@prisma/client";
import { Input } from "@/components/ui/input";

type Booking = {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  bookingDate: Date;
  bookingTime: Date;
  status: BookingStatus;
  eventId: string;
  tableId: string | null;
  ticketType: string;
  ticketQuantity: number;
  totalAmount: number;
  event: {
    id: string;
    name: string;
  };
  table: {
    id: string;
    number: string;
  } | null;
  payment: {
    status: string;
  } | null;
};

const statusColors = {
  PENDING: "bg-gray-500/10 text-gray-400 border-gray-500/30",
  SOFT_HOLD: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  CONFIRMED: "bg-green-500/10 text-green-400 border-green-500/30",
  CHECKED_IN: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  SEATED: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  COMPLETED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  NO_SHOW: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  CANCELLED: "bg-red-500/10 text-red-400 border-red-500/30",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "">("");
  const [eventFilter, setEventFilter] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [search, statusFilter, eventFilter]);

  async function loadData() {
    setIsLoading(true);
    await Promise.all([loadBookings(), loadEvents(), loadTables()]);
    setIsLoading(false);
  }

  async function loadBookings() {
    const filters: any = {};
    if (search) filters.search = search;
    if (statusFilter) filters.status = statusFilter;
    if (eventFilter) filters.eventId = eventFilter;

    const result = await getAllBookingsAdmin(filters);
    if (result.success) {
      setBookings(result.bookings as Booking[]);
    } else {
      setError(result.error || "Failed to load bookings");
    }
  }

  async function loadEvents() {
    const result = await getAllEvents();
    if (result.success) {
      setEvents(result.events);
    }
  }

  async function loadTables() {
    const result = await getAllTables();
    if (result.success && result.tables) {
      setTables(result.tables.filter((t: any) => t.status === TableStatus.AVAILABLE));
    }
  }

  async function handleStatusChange(id: string, status: BookingStatus) {
    const result = await updateBookingStatus(id, status);
    if (result.success) {
      await loadBookings();
    } else {
      alert(result.error);
    }
  }

  async function handleAssignTable(bookingId: string, tableId: string) {
    const result = await assignTableToBooking(bookingId, tableId);
    if (result.success) {
      await loadData();
    } else {
      alert(result.error);
    }
  }

  async function handleCancel(id: string, bookingNumber: string) {
    if (!confirm(`Are you sure you want to cancel booking "${bookingNumber}"?`)) {
      return;
    }

    const result = await cancelBooking(id);
    if (result.success) {
      await loadBookings();
    } else {
      alert(result.error);
    }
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Bookings</h1>
        <p className="mt-1 text-muted-foreground">
          Manage customer reservations and table assignments
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by booking number, name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-dark-surface border-golden"
            />
          </div>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as BookingStatus | "")}
            className="w-full rounded-lg border border-golden bg-dark-surface p-2.5 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
          >
            <option value="">All Statuses</option>
            {Object.values(BookingStatus).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="w-full rounded-lg border border-golden bg-dark-surface p-2.5 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
          >
            <option value="">All Events</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Ticket className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No bookings found
          </h3>
          <p className="mt-2 text-muted-foreground">
            {search || statusFilter || eventFilter
              ? "Try adjusting your filters"
              : "Bookings will appear here once customers make reservations"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/50"
            >
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Left Column - Booking Info */}
                <div className="space-y-4">
                  {/* Booking Number & Status */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-mono text-sm font-semibold text-golden">
                        {booking.bookingNumber}
                      </h3>
                      <p className="mt-1 text-lg font-bold text-foreground">
                        {booking.guestName}
                      </p>
                    </div>
                    <select
                      value={booking.status}
                      onChange={(e) =>
                        handleStatusChange(booking.id, e.target.value as BookingStatus)
                      }
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                        statusColors[booking.status]
                      }`}
                    >
                      {Object.values(BookingStatus).map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Guest Contact */}
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>Email: {booking.guestEmail}</p>
                    <p>Phone: {booking.guestPhone}</p>
                  </div>

                  {/* Event & Date */}
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-golden" />
                    <span className="text-foreground">
                      {format(new Date(booking.bookingDate), "MMM dd, yyyy")} •{" "}
                      {format(new Date(booking.bookingTime), "h:mm a")}
                    </span>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Event: <span className="text-foreground">{booking.event.name}</span>
                  </div>
                </div>

                {/* Right Column - Details & Actions */}
                <div className="space-y-4">
                  {/* Ticket & Party Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg border border-golden/20 bg-dark-bg p-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        Party Size
                      </div>
                      <p className="mt-1 text-lg font-bold text-foreground">
                        {booking.partySize}
                      </p>
                    </div>

                    <div className="rounded-lg border border-golden/20 bg-dark-bg p-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <DollarSign className="h-3 w-3" />
                        Total
                      </div>
                      <p className="mt-1 text-lg font-bold text-foreground">
                        BHD {booking.totalAmount.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="text-sm">
                    <span className="text-muted-foreground">Ticket: </span>
                    <span className="font-semibold text-golden">
                      {booking.ticketQuantity}x {booking.ticketType}
                    </span>
                  </div>

                  {/* Table Assignment */}
                  <div>
                    <label className="mb-2 block text-xs font-medium text-muted-foreground">
                      Assign Table
                    </label>
                    <select
                      value={booking.tableId || ""}
                      onChange={(e) => handleAssignTable(booking.id, e.target.value)}
                      className="w-full rounded-lg border border-golden/30 bg-dark-bg p-2 text-sm text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
                    >
                      <option value="">
                        {booking.table ? `${booking.table.number} (Current)` : "No table assigned"}
                      </option>
                      {tables.map((table: any) => (
                        <option key={table.id} value={table.id}>
                          {table.number} (Capacity: {table.capacity})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Cancel Button */}
                  {booking.status !== BookingStatus.CANCELLED &&
                    booking.status !== BookingStatus.COMPLETED && (
                      <button
                        onClick={() => handleCancel(booking.id, booking.bookingNumber)}
                        className="w-full rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
                      >
                        Cancel Booking
                      </button>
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
