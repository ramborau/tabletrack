"use client";

import { useEffect, useState } from "react";
import { getActiveBookingsWithTables } from "@/lib/actions/orders";
import { UtensilsCrossed, Users, CreditCard, ArrowRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

type Booking = {
  id: string;
  bookingNumber: string;
  guestName: string;
  partySize: number;
  coverBalance: number;
  totalCover: number;
  totalSpent: number;
  table: {
    number: string;
    section: string | null;
  };
  seatedAt: Date;
  orders: any[];
};

export default function WaiterOrdersPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBookings();
    // Auto-refresh every 15 seconds
    const interval = setInterval(loadBookings, 15000);
    return () => clearInterval(interval);
  }, []);

  async function loadBookings() {
    const result = await getActiveBookingsWithTables();
    if (result.success) {
      setBookings(result.bookings as Booking[]);
    }
    setIsLoading(false);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading active tables...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Take Orders</h1>
          <p className="mt-1 text-muted-foreground">
            Select a table to view menu and take orders
          </p>
        </div>
        <button
          onClick={() => loadBookings()}
          className="flex items-center gap-2 rounded-lg border border-golden/30 bg-golden/10 px-4 py-2 text-sm font-medium text-golden transition-colors hover:bg-golden/20"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Active Bookings */}
      {bookings.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <UtensilsCrossed className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No active tables
          </h3>
          <p className="mt-2 text-muted-foreground">
            No guests are currently seated at your tables
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookings.map((booking) => {
            const balancePercentage =
              (booking.coverBalance / booking.totalCover) * 100;
            const isLowBalance = balancePercentage < 20;

            return (
              <Link
                key={booking.id}
                href={`/waiter/dashboard/orders/${booking.id}`}
                className="group rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/60 hover:bg-dark-surface/80"
              >
                {/* Table Number */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-3xl font-bold text-golden">
                      {booking.table.number}
                    </h3>
                    {booking.table.section && (
                      <p className="text-sm text-muted-foreground">
                        {booking.table.section}
                      </p>
                    )}
                  </div>

                  <ArrowRight className="h-5 w-5 text-golden opacity-0 transition-opacity group-hover:opacity-100" />
                </div>

                {/* Guest Info */}
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">
                      {booking.guestName}
                    </span>
                    <span className="text-muted-foreground">
                      ({booking.partySize} guests)
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Seated {format(new Date(booking.seatedAt), "h:mm a")}
                  </p>
                </div>

                {/* Cover Balance */}
                <div className="mt-4 rounded-lg border border-golden/20 bg-dark-bg p-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Cover Balance</span>
                    <span>
                      {booking.totalSpent.toFixed(2)} / {booking.totalCover.toFixed(2)} BD spent
                    </span>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1">
                      <div className="h-2 overflow-hidden rounded-full bg-golden/10">
                        <div
                          className={`h-full transition-all ${
                            isLowBalance
                              ? "bg-red-500"
                              : balancePercentage < 50
                              ? "bg-orange-400"
                              : "bg-green-500"
                          }`}
                          style={{ width: `${balancePercentage}%` }}
                        />
                      </div>
                    </div>
                    <span
                      className={`text-sm font-bold ${
                        isLowBalance
                          ? "text-red-400"
                          : balancePercentage < 50
                          ? "text-orange-400"
                          : "text-green-400"
                      }`}
                    >
                      {booking.coverBalance.toFixed(2)} BD
                    </span>
                  </div>

                  {isLowBalance && (
                    <p className="mt-2 text-xs font-medium text-red-400">
                      ⚠️ Low balance - Notify guest
                    </p>
                  )}
                </div>

                {/* Order Count */}
                {booking.orders.length > 0 && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <UtensilsCrossed className="h-3 w-3" />
                    <span>{booking.orders.length} order(s) placed</span>
                  </div>
                )}

                {/* CTA */}
                <div className="mt-4 flex items-center justify-between border-t border-golden/20 pt-3">
                  <span className="text-sm font-medium text-golden">
                    Take Order
                  </span>
                  <CreditCard className="h-4 w-4 text-golden" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
