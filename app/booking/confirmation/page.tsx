"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  Calendar,
  Users,
  Ticket,
  CheckCircle2,
  Download,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getBookingByNumber } from "@/lib/actions/bookings";
import QRCode from "qrcode";

type Booking = {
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
  ticketPrice: number;
  coverCharge: number;
  totalAmount: number;
  totalCover: number;
  qrCode: string | null;
  specialRequests: string | null;
  dietaryNotes: string | null;
  celebrationNote: string | null;
  event: {
    id: string;
    name: string;
    description: string | null;
    date: Date;
    startTime: Date;
    endTime: Date;
    policies: string | null;
  };
};

export default function ConfirmationPage() {
  const router = useRouter();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bookingNumber = sessionStorage.getItem("bookingNumber");
    if (!bookingNumber) {
      router.push("/events");
      return;
    }

    async function fetchBooking() {
      if (!bookingNumber) return;
      const result = await getBookingByNumber(bookingNumber);

      if (result.success && result.booking) {
        setBooking(result.booking as any);

        // Generate QR code
        if (result.booking.qrCode) {
          try {
            const url = await QRCode.toDataURL(result.booking.qrCode, {
              width: 300,
              margin: 2,
              color: {
                dark: "#DAA520", // golden color
                light: "#1A1A1D", // dark surface
              },
            });
            setQrCodeUrl(url);
          } catch (error) {
            console.error("Error generating QR code:", error);
          }
        }
      } else {
        router.push("/events");
      }

      setLoading(false);
    }

    fetchBooking();
  }, [router]);

  const downloadQRCode = () => {
    if (!qrCodeUrl || !booking) return;

    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `booking-${booking.bookingNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateICS = () => {
    if (!booking) return;

    const event = booking.event;
    const startDate = new Date(event.startTime);
    const endDate = new Date(event.endTime);

    const formatICSDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Noel Club//Booking//EN
BEGIN:VEVENT
UID:${booking.bookingNumber}@noelclub.com
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${formatICSDate(startDate)}
DTEND:${formatICSDate(endDate)}
SUMMARY:${event.name} - Noel Club
DESCRIPTION:Booking #${booking.bookingNumber}\\n${booking.ticketQuantity} x ${booking.ticketType} tickets\\nParty size: ${booking.partySize} guests
LOCATION:Noel Club
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `noel-club-${booking.bookingNumber}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-golden border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading confirmation...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="px-4 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Success Message */}
          <div className="mb-12 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20">
              <CheckCircle2 className="h-12 w-12 text-green-400" />
            </div>
            <h1 className="mb-4 text-5xl font-bold text-foreground">
              Booking Confirmed!
            </h1>
            <p className="text-xl text-muted-foreground">
              Your tickets have been reserved for {booking.event.name}
            </p>
            <div className="mt-4 inline-block rounded-full bg-golden/10 px-6 py-2">
              <p className="text-sm font-medium text-golden">
                Booking Number: <span className="font-bold">{booking.bookingNumber}</span>
              </p>
            </div>
          </div>

          {/* QR Code */}
          <div className="mb-8 rounded-lg border border-golden/30 bg-dark-surface p-8">
            <div className="text-center">
              <h2 className="mb-4 text-2xl font-bold text-foreground">
                Your Event Ticket
              </h2>
              <p className="mb-6 text-sm text-muted-foreground">
                Show this QR code at the entrance
              </p>

              {qrCodeUrl && (
                <div className="mx-auto mb-6 inline-block rounded-lg bg-dark-surface p-6">
                  <img
                    src={qrCodeUrl}
                    alt="Booking QR Code"
                    className="mx-auto"
                    width={300}
                    height={300}
                  />
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  onClick={downloadQRCode}
                  variant="outline"
                  className="border-golden text-golden hover:bg-golden/10"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download QR Code
                </Button>
                <Button
                  onClick={generateICS}
                  variant="outline"
                  className="border-golden text-golden hover:bg-golden/10"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  Add to Calendar
                </Button>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Event Information */}
            <div className="rounded-lg border border-border bg-dark-surface p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
                <Calendar className="h-5 w-5 text-golden" />
                Event Details
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Event Name</p>
                  <p className="font-semibold text-golden">{booking.event.name}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date & Time</p>
                  <p className="font-semibold text-foreground">
                    {format(new Date(booking.event.date), "EEEE, MMMM d, yyyy")}
                  </p>
                  <p className="text-foreground">
                    {format(new Date(booking.event.startTime), "h:mm a")} -{" "}
                    {format(new Date(booking.event.endTime), "h:mm a")}
                  </p>
                </div>
                {booking.event.policies && (
                  <div>
                    <p className="text-muted-foreground">Event Policies</p>
                    <p className="text-foreground">{booking.event.policies}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Booking Information */}
            <div className="rounded-lg border border-border bg-dark-surface p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-foreground">
                <Ticket className="h-5 w-5 text-golden" />
                Ticket Information
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Ticket Type</p>
                  <p className="font-semibold text-golden">{booking.ticketType}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Quantity</p>
                  <p className="font-semibold text-foreground">
                    {booking.ticketQuantity} ticket{booking.ticketQuantity > 1 ? "s" : ""}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Party Size</p>
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    <Users className="h-4 w-4 text-golden" />
                    {booking.partySize} guests
                  </p>
                </div>
                <div className="border-t border-border pt-3">
                  <p className="text-muted-foreground">Total Paid</p>
                  <p className="text-2xl font-bold text-golden">{booking.totalAmount} BHD</p>
                  <p className="text-xs text-muted-foreground">
                    (Includes {booking.totalCover} BHD cover charge)
                  </p>
                </div>
              </div>
            </div>

            {/* Guest Information */}
            <div className="rounded-lg border border-border bg-dark-surface p-6">
              <h3 className="mb-4 text-xl font-bold text-foreground">Guest Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Name</p>
                  <p className="font-semibold text-foreground">{booking.guestName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="flex items-center gap-2 text-foreground">
                    <Mail className="h-4 w-4 text-golden" />
                    {booking.guestEmail}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Phone</p>
                  <p className="flex items-center gap-2 text-foreground">
                    <Phone className="h-4 w-4 text-golden" />
                    {booking.guestPhone}
                  </p>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            {(booking.specialRequests ||
              booking.dietaryNotes ||
              booking.celebrationNote) && (
              <div className="rounded-lg border border-border bg-dark-surface p-6">
                <h3 className="mb-4 text-xl font-bold text-foreground">
                  Additional Information
                </h3>
                <div className="space-y-3 text-sm">
                  {booking.specialRequests && (
                    <div>
                      <p className="text-muted-foreground">Special Requests</p>
                      <p className="text-foreground">{booking.specialRequests}</p>
                    </div>
                  )}
                  {booking.dietaryNotes && (
                    <div>
                      <p className="text-muted-foreground">Dietary Requirements</p>
                      <p className="text-foreground">{booking.dietaryNotes}</p>
                    </div>
                  )}
                  {booking.celebrationNote && (
                    <div>
                      <p className="text-muted-foreground">Celebration</p>
                      <p className="text-foreground">{booking.celebrationNote}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Important Information */}
          <div className="mt-8 rounded-lg border border-golden/30 bg-golden/5 p-6">
            <h3 className="mb-3 font-bold text-golden">Important Information</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                • A confirmation email has been sent to {booking.guestEmail}
              </li>
              <li>• Please arrive 15 minutes before the event start time</li>
              <li>• Present your QR code at the entrance for check-in</li>
              <li>
                • Your table will be assigned by our staff upon arrival
              </li>
              <li>• For any changes, please contact us at least 24 hours in advance</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button asChild variant="outline" className="border-golden text-golden">
              <Link href="/events">Browse More Events</Link>
            </Button>
            <Button asChild className="bg-golden text-dark-bg hover:bg-golden-dark">
              <Link href="/">Return Home</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
