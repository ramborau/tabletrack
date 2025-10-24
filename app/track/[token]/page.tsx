"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getBookingByMagicLink } from "@/lib/actions/bookings";
import { CoverBalanceGauge } from "@/components/CoverBalanceGauge";
import { AddFundsModal } from "@/components/AddFundsModal";
import {
  Calendar,
  Users,
  Ticket,
  MapPin,
  AlertCircle,
  RefreshCw,
  Receipt,
  Plus
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

type BookingData = {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  bookingDate: Date;
  bookingTime: Date;
  ticketType: string;
  ticketQuantity: number;
  coverBalance: number;
  totalCover: number;
  totalSpent: number;
  additionalFunds: number;
  status: string;
  table: { number: string } | null;
  event: {
    id: string;
    name: string;
    description: string | null;
  };
  orders: Array<{
    id: string;
    menuItemName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    status: string;
    createdAt: Date;
  }>;
  coverTransactions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string;
    createdAt: Date;
  }>;
};

export default function TrackingPage() {
  const params = useParams();
  const token = params.token as string;

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadBooking();

    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      loadBooking(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [token]);

  async function loadBooking(silent = false) {
    if (!silent) setIsLoading(true);
    if (silent) setIsRefreshing(true);

    const result = await getBookingByMagicLink(token);

    if (result.success && result.booking) {
      setBooking(result.booking as any);
      setError("");
    } else {
      setError(result.error || "Failed to load booking");
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-bg">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 mx-auto animate-spin rounded-full border-4 border-golden border-t-transparent"></div>
          <p className="text-golden">Loading your booking...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-bg p-4">
        <div className="w-full max-w-md rounded-2xl border border-red-500/50 bg-red-500/10 p-8 text-center">
          <AlertCircle className="mx-auto h-16 w-16 text-red-400" />
          <h2 className="mt-4 text-2xl font-bold text-red-400">
            {error === "This link has expired" ? "Link Expired" : "Invalid Link"}
          </h2>
          <p className="mt-2 text-red-300">
            {error || "This tracking link is not valid or has expired."}
          </p>
        </div>
      </div>
    );
  }

  const coverPercentage = (booking.coverBalance / booking.totalCover) * 100;
  const isLowBalance = coverPercentage < 20;
  const isModerateBalance = coverPercentage >= 20 && coverPercentage < 50;

  return (
    <div className="min-h-screen bg-dark-bg pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-golden/20 bg-dark-surface/95 backdrop-blur-lg">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-golden">Noel Club</h1>
              <p className="text-xs text-muted-foreground">Booking Tracker</p>
            </div>
            <button
              onClick={() => loadBooking()}
              disabled={isRefreshing}
              className="flex items-center gap-2 rounded-lg bg-golden/10 px-3 py-2 text-sm font-medium text-golden transition-colors hover:bg-golden/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Cover Balance Card */}
        <div className="rounded-2xl border border-golden/30 bg-dark-surface p-6">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground">Cover Balance</h2>
            <p className="text-sm text-muted-foreground">
              Booking #{booking.bookingNumber}
            </p>
          </div>

          <CoverBalanceGauge
            current={booking.coverBalance}
            total={booking.totalCover}
            spent={booking.totalSpent}
          />

          {isLowBalance && (
            <div className="mt-4 rounded-lg border border-red-500/50 bg-red-500/10 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
                <div>
                  <p className="font-semibold text-red-400">Low Balance Warning</p>
                  <p className="mt-1 text-sm text-red-300">
                    Your cover charge is running low. Add funds to continue ordering.
                  </p>
                </div>
              </div>
            </div>
          )}

          <Button
            onClick={() => setShowAddFunds(true)}
            className="mt-6 w-full bg-golden hover:bg-golden/90 text-dark-bg font-bold"
            size="lg"
          >
            <Plus className="mr-2 h-5 w-5" />
            Add Funds
          </Button>
        </div>

        {/* Booking Details */}
        <div className="rounded-2xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Booking Details</h2>

          <div className="space-y-4">
            {booking.table && (
              <div className="flex items-center gap-3 rounded-lg border border-golden/20 bg-dark-bg p-4">
                <MapPin className="h-5 w-5 text-golden" />
                <div>
                  <p className="text-sm text-muted-foreground">Your Table</p>
                  <p className="text-xl font-bold text-golden">{booking.table.number}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-golden/20 bg-dark-bg p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Ticket className="h-3 w-3" />
                  Tickets
                </div>
                <p className="mt-2 text-lg font-bold text-foreground">
                  {booking.ticketQuantity}x {booking.ticketType}
                </p>
              </div>

              <div className="rounded-lg border border-golden/20 bg-dark-bg p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="h-3 w-3" />
                  Party Size
                </div>
                <p className="mt-2 text-lg font-bold text-foreground">
                  {booking.partySize} guests
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-golden/20 bg-dark-bg p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <Calendar className="h-3 w-3" />
                Event Details
              </div>
              <p className="font-semibold text-foreground">{booking.event.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {format(new Date(booking.bookingDate), "MMMM dd, yyyy")} at{" "}
                {format(new Date(booking.bookingTime), "h:mm a")}
              </p>
            </div>
          </div>
        </div>

        {/* Order History */}
        <div className="rounded-2xl border border-golden/30 bg-dark-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <Receipt className="h-5 w-5 text-golden" />
            <h2 className="text-lg font-semibold text-foreground">Order History</h2>
          </div>

          {booking.orders.length === 0 ? (
            <div className="rounded-lg border border-golden/10 bg-dark-bg p-8 text-center">
              <Receipt className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
              <p className="mt-3 text-sm text-muted-foreground">
                No orders yet. Visit your table to start ordering!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {booking.orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border border-golden/10 bg-dark-bg p-4"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {order.quantity}x {order.menuItemName}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {format(new Date(order.createdAt), "MMM dd, h:mm a")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-golden">
                      {order.totalPrice.toFixed(2)} BD
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @ {order.unitPrice.toFixed(2)} BD
                    </p>
                  </div>
                </div>
              ))}

              <div className="mt-4 rounded-lg border border-golden/20 bg-golden/5 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">Total Spent</span>
                  <span className="font-bold text-golden">
                    {booking.totalSpent.toFixed(2)} BD
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Transaction History */}
        {booking.coverTransactions.length > 0 && (
          <div className="rounded-2xl border border-golden/30 bg-dark-surface p-6">
            <h2 className="mb-4 text-lg font-semibold text-foreground">
              Transaction History
            </h2>

            <div className="space-y-2">
              {booking.coverTransactions.map((txn) => {
                const isRecharge = txn.type === "RECHARGE" || txn.type === "INITIAL";
                return (
                  <div
                    key={txn.id}
                    className="flex items-center justify-between rounded-lg border border-golden/10 bg-dark-bg p-3"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {txn.description}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {format(new Date(txn.createdAt), "MMM dd, h:mm a")}
                      </p>
                    </div>
                    <p
                      className={`text-sm font-bold ${
                        isRecharge ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {isRecharge ? "+" : "-"}
                      {Math.abs(txn.amount).toFixed(2)} BD
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Add Funds Modal */}
      <AddFundsModal
        isOpen={showAddFunds}
        onClose={() => setShowAddFunds(false)}
        currentBalance={booking.coverBalance}
        magicLinkToken={token}
        onSuccess={() => {
          setShowAddFunds(false);
          loadBooking();
        }}
      />
    </div>
  );
}
