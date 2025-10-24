"use client";

import { useState, useEffect } from "react";
import { getBookingByNumber, updateBookingStatus, assignTableToBooking } from "@/lib/actions/bookings";
import { getAllTables } from "@/lib/actions/tables";
import { Scan, CheckCircle, AlertCircle, Users, Calendar, Ticket, Camera, Keyboard } from "lucide-react";
import { format } from "date-fns";
import { BookingStatus, TableStatus } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { QrScanner } from "@/components/QrScanner";
import { cn } from "@/lib/utils";

type BookingData = {
  id: string;
  bookingNumber: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  bookingDate: Date;
  bookingTime: Date;
  status: BookingStatus;
  tableId: string | null;
  ticketType: string;
  ticketQuantity: number;
  specialRequests: string | null;
  dietaryNotes: string | null;
  event: {
    id: string;
    name: string;
  };
  table: {
    number: string;
  } | null;
};

export default function GatekeeperDashboardPage() {
  const [scanMode, setScanMode] = useState<"camera" | "manual">("camera");
  const [qrInput, setQrInput] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [tables, setTables] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadTables();
  }, []);

  async function loadTables() {
    const result = await getAllTables();
    if (result.success && result.tables) {
      setTables(result.tables.filter((t: any) => t.status === TableStatus.AVAILABLE));
    }
  }

  async function handleScan(input?: string) {
    const scanInput = input || qrInput.trim();

    if (!scanInput) {
      setError("Please enter a booking number or scan QR code");
      return;
    }

    setIsScanning(true);
    setError("");
    setSuccess("");
    setBooking(null);

    try {
      // Try to parse as JSON (from QR code)
      let bookingNumber = scanInput;
      try {
        const qrData = JSON.parse(scanInput);
        if (qrData.bookingNumber) {
          bookingNumber = qrData.bookingNumber;
        }
      } catch {
        // Not JSON, use as-is
      }

      const result = await getBookingByNumber(bookingNumber);

      if (result.success && result.booking) {
        setBooking(result.booking as any);
        setSuccess("Booking found successfully!");
      } else {
        setError(result.error || "Booking not found");
      }
    } catch (err) {
      setError("Invalid QR code or booking number");
    } finally {
      setIsScanning(false);
    }
  }

  async function handleCheckIn() {
    if (!booking) return;

    const result = await updateBookingStatus(booking.id, BookingStatus.CHECKED_IN);

    if (result.success) {
      setSuccess("Guest checked in successfully!");
      setBooking({ ...booking, status: BookingStatus.CHECKED_IN });
    } else {
      setError(result.error || "Failed to check in");
    }
  }

  async function handleAssignTable(tableId: string) {
    if (!booking) return;

    const result = await assignTableToBooking(booking.id, tableId);

    if (result.success) {
      setSuccess("Table assigned and guest seated!");
      await loadTables();
      setBooking(null);
      setQrInput("");
    } else {
      setError(result.error || "Failed to assign table");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Guest Check-In</h1>
        <p className="mt-1 text-muted-foreground">
          Scan QR codes or enter booking numbers to check in guests
        </p>
      </div>

      {/* Scanner */}
      <div className="rounded-xl border border-golden/30 bg-dark-surface p-8">
        <div className="mx-auto max-w-2xl">
          {/* Mode Tabs */}
          <div className="mb-6 flex gap-4 rounded-lg border border-golden/20 bg-dark-bg p-2">
            <button
              onClick={() => setScanMode("camera")}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 font-medium transition-all",
                scanMode === "camera"
                  ? "bg-golden text-dark-bg"
                  : "text-muted-foreground hover:bg-golden/10 hover:text-golden"
              )}
            >
              <Camera className="h-5 w-5" />
              Camera Scan
            </button>

            <button
              onClick={() => setScanMode("manual")}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 font-medium transition-all",
                scanMode === "manual"
                  ? "bg-golden text-dark-bg"
                  : "text-muted-foreground hover:bg-golden/10 hover:text-golden"
              )}
            >
              <Keyboard className="h-5 w-5" />
              Manual Entry
            </button>
          </div>

          {/* Camera Scanner */}
          {scanMode === "camera" ? (
            <div className="space-y-4">
              <QrScanner
                onScan={(decodedText) => {
                  handleScan(decodedText);
                }}
                onError={(err) => {
                  setError(err);
                }}
              />
            </div>
          ) : (
            /* Manual Input */
            <div className="space-y-4">
              <div className="mb-6 flex justify-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-golden/10">
                  <Scan className="h-12 w-12 text-golden" />
                </div>
              </div>

              <div>
                <Input
                  type="text"
                  placeholder="Enter booking number (e.g., NOEL-...)"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScan()}
                  className="h-14 bg-dark-bg border-golden text-center text-lg"
                  disabled={isScanning}
                />
              </div>

              <button
                onClick={() => handleScan()}
                disabled={isScanning || !qrInput.trim()}
                className="w-full rounded-full bg-golden py-4 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isScanning ? "Searching..." : "Find Booking"}
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/50 bg-red-500/10 p-4">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mt-4 flex items-start gap-3 rounded-lg border border-green-500/50 bg-green-500/10 p-4">
              <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-400" />
              <p className="text-sm text-green-400">{success}</p>
            </div>
          )}
        </div>
      </div>

      {/* Booking Details */}
      {booking && (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">Booking Details</h2>
            <div
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                booking.status === "CONFIRMED"
                  ? "bg-green-500/10 text-green-400"
                  : booking.status === "CHECKED_IN"
                  ? "bg-blue-500/10 text-blue-400"
                  : booking.status === "SEATED"
                  ? "bg-purple-500/10 text-purple-400"
                  : "bg-gray-500/10 text-gray-400"
              }`}
            >
              {booking.status}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Left Column */}
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground">Booking Number</p>
                <p className="mt-1 font-mono text-lg font-bold text-golden">
                  {booking.bookingNumber}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Guest Name</p>
                <p className="mt-1 text-xl font-bold text-foreground">
                  {booking.guestName}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Contact</p>
                <p className="mt-1 text-sm text-foreground">{booking.guestEmail}</p>
                <p className="text-sm text-foreground">{booking.guestPhone}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Event</p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {booking.event.name}
                </p>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-golden/20 bg-dark-bg p-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    Party Size
                  </div>
                  <p className="mt-2 text-2xl font-bold text-foreground">
                    {booking.partySize}
                  </p>
                </div>

                <div className="rounded-lg border border-golden/20 bg-dark-bg p-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Ticket className="h-3 w-3" />
                    Tickets
                  </div>
                  <p className="mt-2 text-2xl font-bold text-foreground">
                    {booking.ticketQuantity}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Date & Time
                </div>
                <p className="mt-1 font-semibold text-foreground">
                  {format(new Date(booking.bookingDate), "MMMM dd, yyyy")}
                </p>
                <p className="text-foreground">
                  {format(new Date(booking.bookingTime), "h:mm a")}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Ticket Type</p>
                <p className="mt-1 text-lg font-semibold text-golden">
                  {booking.ticketQuantity}x {booking.ticketType}
                </p>
              </div>

              {booking.specialRequests && (
                <div>
                  <p className="text-sm text-muted-foreground">Special Requests</p>
                  <p className="mt-1 text-sm text-foreground">
                    {booking.specialRequests}
                  </p>
                </div>
              )}

              {booking.dietaryNotes && (
                <div>
                  <p className="text-sm text-muted-foreground">Dietary Notes</p>
                  <p className="mt-1 text-sm text-foreground">
                    {booking.dietaryNotes}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 space-y-4 border-t border-golden/20 pt-6">
            {booking.status === BookingStatus.CONFIRMED && (
              <button
                onClick={handleCheckIn}
                className="w-full rounded-full bg-green-500 py-4 font-bold text-white transition-all hover:bg-green-600 active:scale-95"
              >
                <CheckCircle className="mr-2 inline-block h-5 w-5" />
                Check In Guest
              </button>
            )}

            {(booking.status === BookingStatus.CHECKED_IN ||
              booking.status === BookingStatus.SEATED) && (
              <div>
                <label className="mb-3 block text-sm font-medium text-foreground">
                  Assign Table
                </label>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tables.map((table: any) => (
                    <button
                      key={table.id}
                      onClick={() => handleAssignTable(table.id)}
                      disabled={table.capacity < booking.partySize}
                      className={`rounded-lg border p-4 text-left transition-all ${
                        table.capacity >= booking.partySize
                          ? "border-golden/30 bg-dark-bg hover:border-golden hover:bg-golden/10"
                          : "cursor-not-allowed border-gray-500/30 bg-gray-500/10 opacity-50"
                      }`}
                    >
                      <p className="text-lg font-bold text-golden">{table.number}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Capacity: {table.capacity}
                        {table.section && ` • ${table.section}`}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
