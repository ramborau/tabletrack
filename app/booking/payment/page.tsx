"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Users, Ticket, CreditCard, Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createBooking } from "@/lib/actions/bookings";

type CompleteBookingData = {
  eventId: string;
  eventName: string;
  eventDate: Date;
  eventStartTime: Date;
  ticketType: string;
  ticketQuantity: number;
  ticketPrice: number;
  coverCharge: number;
  paxLimit: number;
  totalAmount: number;
  totalCover: number;
  partySize: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequests?: string;
  dietaryNotes?: string;
  celebrationNote?: string;
};

export default function PaymentPage() {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<CompleteBookingData | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardName: "",
  });

  useEffect(() => {
    const storedData = sessionStorage.getItem("completeBookingData");
    if (!storedData) {
      router.push("/events");
      return;
    }

    try {
      const data = JSON.parse(storedData);
      setBookingData(data);
    } catch (error) {
      console.error("Error parsing booking data:", error);
      router.push("/events");
    }
  }, [router]);

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(" ") : cleaned;
  };

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const handlePaymentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "cardNumber") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length <= 16) {
        setPaymentData((prev) => ({
          ...prev,
          cardNumber: formatCardNumber(cleaned),
        }));
      }
    } else if (name === "cardExpiry") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length <= 4) {
        setPaymentData((prev) => ({
          ...prev,
          cardExpiry: formatExpiry(cleaned),
        }));
      }
    } else if (name === "cardCvv") {
      const cleaned = value.replace(/\D/g, "");
      if (cleaned.length <= 3) {
        setPaymentData((prev) => ({ ...prev, cardCvv: cleaned }));
      }
    } else {
      setPaymentData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bookingData) return;

    // Basic validation
    if (!paymentData.cardNumber || paymentData.cardNumber.replace(/\s/g, "").length !== 16) {
      toast.error("Please enter a valid 16-digit card number");
      return;
    }

    if (!paymentData.cardExpiry || paymentData.cardExpiry.length !== 5) {
      toast.error("Please enter a valid expiry date (MM/YY)");
      return;
    }

    if (!paymentData.cardCvv || paymentData.cardCvv.length !== 3) {
      toast.error("Please enter a valid 3-digit CVV");
      return;
    }

    if (!paymentData.cardName.trim()) {
      toast.error("Please enter the cardholder name");
      return;
    }

    setProcessing(true);

    try {
      // Simulate payment processing delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Get card brand and last 4 digits
      const cardLast4 = paymentData.cardNumber.replace(/\s/g, "").slice(-4);
      const cardBrand = "visa"; // In a real app, detect from card number

      // Create booking
      const result = await createBooking({
        eventId: bookingData.eventId,
        eventName: bookingData.eventName,
        guestName: bookingData.guestName,
        guestEmail: bookingData.guestEmail,
        guestPhone: bookingData.guestPhone,
        partySize: bookingData.partySize,
        ticketType: bookingData.ticketType,
        ticketQuantity: bookingData.ticketQuantity,
        ticketPrice: bookingData.ticketPrice,
        coverCharge: bookingData.coverCharge,
        totalAmount: bookingData.totalAmount,
        totalCover: bookingData.totalCover,
        eventDate: new Date(bookingData.eventDate),
        eventTime: new Date(bookingData.eventStartTime),
        specialRequests: bookingData.specialRequests,
        dietaryNotes: bookingData.dietaryNotes,
        celebrationNote: bookingData.celebrationNote,
        cardLast4,
        cardBrand,
      });

      if (result.success && result.booking) {
        // Clear session storage
        sessionStorage.removeItem("bookingData");
        sessionStorage.removeItem("completeBookingData");

        // Store booking number for confirmation page
        sessionStorage.setItem("bookingNumber", result.booking.bookingNumber);

        toast.success("Payment successful!");
        router.push("/booking/confirmation");
      } else {
        toast.error("error" in result ? String(result.error) : "Failed to process payment");
        setProcessing(false);
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("An error occurred. Please try again.");
      setProcessing(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-golden border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading payment details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-dark-surface px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-golden hover:text-golden-light"
            disabled={processing}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </div>
      </div>

      <div className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">Payment</h1>
            <p className="mt-2 text-muted-foreground">
              Complete your booking with secure payment
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Payment Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
              {/* Secure Payment Notice */}
              <div className="rounded-lg border border-golden/30 bg-golden/5 p-4">
                <div className="flex items-start gap-3">
                  <Lock className="h-5 w-5 text-golden" />
                  <div>
                    <h3 className="font-semibold text-golden">Secure Payment</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      This is a demo payment form. No actual charges will be made.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="rounded-lg border border-border bg-dark-surface p-6">
                <div className="mb-6 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-golden" />
                  <h2 className="text-2xl font-bold text-foreground">Card Details</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="cardNumber" className="text-foreground">
                      Card Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="cardNumber"
                      name="cardNumber"
                      type="text"
                      value={paymentData.cardNumber}
                      onChange={handlePaymentInputChange}
                      className="mt-2 bg-background"
                      placeholder="1234 5678 9012 3456"
                      disabled={processing}
                    />
                  </div>

                  <div>
                    <Label htmlFor="cardName" className="text-foreground">
                      Cardholder Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="cardName"
                      name="cardName"
                      type="text"
                      value={paymentData.cardName}
                      onChange={handlePaymentInputChange}
                      className="mt-2 bg-background"
                      placeholder="John Doe"
                      disabled={processing}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="cardExpiry" className="text-foreground">
                        Expiry Date <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="cardExpiry"
                        name="cardExpiry"
                        type="text"
                        value={paymentData.cardExpiry}
                        onChange={handlePaymentInputChange}
                        className="mt-2 bg-background"
                        placeholder="MM/YY"
                        disabled={processing}
                      />
                    </div>

                    <div>
                      <Label htmlFor="cardCvv" className="text-foreground">
                        CVV <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="cardCvv"
                        name="cardCvv"
                        type="text"
                        value={paymentData.cardCvv}
                        onChange={handlePaymentInputChange}
                        className="mt-2 bg-background"
                        placeholder="123"
                        disabled={processing}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={processing}
                className="w-full bg-golden text-dark-bg hover:bg-golden-dark disabled:opacity-50"
                size="lg"
              >
                {processing ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-solid border-dark-bg border-r-transparent"></div>
                    Processing Payment...
                  </>
                ) : (
                  <>Pay {bookingData.totalAmount} BHD</>
                )}
              </Button>
            </form>

            {/* Order Summary */}
            <div className="lg:sticky lg:top-4 lg:h-fit">
              <div className="rounded-lg border border-golden/30 bg-dark-surface p-6">
                <h2 className="mb-6 text-2xl font-bold text-foreground">Order Summary</h2>

                {/* Event Info */}
                <div className="mb-6 space-y-3 border-b border-border pb-6">
                  <h3 className="font-semibold text-golden">{bookingData.eventName}</h3>
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Calendar className="mt-0.5 h-4 w-4 flex-shrink-0 text-golden" />
                    <div>
                      <div>{format(new Date(bookingData.eventDate), "EEEE, MMMM d, yyyy")}</div>
                      <div>{format(new Date(bookingData.eventStartTime), "h:mm a")}</div>
                    </div>
                  </div>
                </div>

                {/* Guest Info */}
                <div className="mb-6 space-y-2 border-b border-border pb-6">
                  <h3 className="font-semibold text-foreground">Guest Information</h3>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div>{bookingData.guestName}</div>
                    <div>{bookingData.guestEmail}</div>
                    <div>{bookingData.guestPhone}</div>
                  </div>
                </div>

                {/* Ticket Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <Ticket className="h-4 w-4 text-golden" />
                    <span className="font-semibold">Tickets</span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <span className="font-semibold text-golden">
                        {bookingData.ticketType}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quantity</span>
                      <span className="font-semibold text-foreground">
                        {bookingData.ticketQuantity}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price per ticket</span>
                      <span className="font-semibold text-foreground">
                        {bookingData.ticketPrice} BHD
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-golden" />
                    <span className="text-sm text-muted-foreground">
                      Party size: {bookingData.partySize} guests
                    </span>
                  </div>
                </div>

                {/* Pricing */}
                <div className="mt-6 space-y-2 border-t border-border pt-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-semibold text-foreground">
                      {bookingData.totalAmount} BHD
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Cover (included)</span>
                    <span className="font-semibold text-golden">
                      {bookingData.totalCover} BHD
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-lg">
                    <span className="font-bold text-foreground">Total</span>
                    <span className="font-bold text-golden">
                      {bookingData.totalAmount} BHD
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
