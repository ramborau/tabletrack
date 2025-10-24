"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { Grid, ArrowLeft, ArrowRight, User, Mail, Phone, Calendar, Clock } from "lucide-react";
import { MOCK_EVENTS } from "@/lib/mock-data/events";
import { StoriesCarousel } from "@/components/stories/stories-carousel";
import { StoryCard } from "@/components/stories/story-card";
import { EventDrawer, BookingData } from "@/components/booking/event-drawer";
import { CartSummary } from "@/components/booking/cart-summary";
import { PaymentForm, PaymentData } from "@/components/booking/payment-form";
import { TicketDisplay } from "@/components/booking/ticket-display";
import { PhoneInputWithCountry } from "@/components/ui/phone-input";
import { Event } from "@/lib/mock-data/events";
import { createBooking } from "@/lib/actions/bookings";
import { toast } from "sonner";

type BookingStep = "select-tickets" | "cart-summary" | "payment" | "confirmation";

export default function Home() {
  const router = useRouter();
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<BookingStep>("select-tickets");
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
  });
  const [formErrors, setFormErrors] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
  });
  const [confirmedBooking, setConfirmedBooking] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Validation functions
  const validateName = (name: string): string => {
    if (!name.trim()) {
      return "Name is required";
    }
    if (/\d/.test(name)) {
      return "Name cannot contain numbers";
    }
    return "";
  };

  const validateEmail = (email: string): string => {
    if (!email.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    return "";
  };

  const validatePhone = (phone: string): string => {
    if (!phone.trim()) {
      return "Phone number is required";
    }
    if (phone.length < 8) {
      return "Please enter a valid phone number";
    }
    return "";
  };

  const handleBookNow = (event: Event) => {
    setSelectedEvent(event);
    setBookingStep("select-tickets");
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => {
      setSelectedEvent(null);
      setBookingStep("select-tickets");
      setBookingData(null);
      setFormData({ guestName: "", guestEmail: "", guestPhone: "" });
    }, 300);
  };

  const handleContinueFromTickets = (data: BookingData) => {
    setBookingData(data);
    setBookingStep("cart-summary");
  };

  const handleContinueToPayment = () => {
    // Validate all fields before continuing
    const nameError = validateName(formData.guestName);
    const emailError = validateEmail(formData.guestEmail);
    const phoneError = validatePhone(formData.guestPhone);

    if (nameError || emailError || phoneError) {
      setFormErrors({
        guestName: nameError,
        guestEmail: emailError,
        guestPhone: phoneError,
      });
      return;
    }

    setBookingStep("payment");
  };

  const handlePayment = async (paymentData: PaymentData) => {
    if (!bookingData || !selectedEvent) return;

    setIsProcessing(true);

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create booking
      const result = await createBooking({
        eventId: bookingData.eventId,
        eventName: bookingData.eventName,
        guestName: formData.guestName,
        guestEmail: formData.guestEmail,
        guestPhone: formData.guestPhone,
        partySize: bookingData.totalPax,
        ticketType: bookingData.selectedTickets[0].ticketType,
        ticketQuantity: bookingData.selectedTickets.reduce(
          (sum, t) => sum + t.quantity,
          0
        ),
        ticketPrice: bookingData.selectedTickets[0].price,
        coverCharge: bookingData.selectedTickets[0].cover,
        totalAmount: bookingData.totalAmount,
        totalCover: bookingData.totalCover,
        eventDate: bookingData.eventDate,
        eventTime: bookingData.eventStartTime,
        cardLast4: paymentData.cardNumber.slice(-4),
        cardBrand: paymentData.cardBrand,
      });

      if (result.success && result.booking) {
        setConfirmedBooking({
          bookingNumber: result.booking.bookingNumber,
          qrCode: result.booking.qrCode,
          eventName: selectedEvent.name,
          eventDate: selectedEvent.date,
          eventStartTime: selectedEvent.startTime,
          eventImage: selectedEvent.imageUrl,
          guestName: formData.guestName,
          totalPax: bookingData.totalPax,
          totalAmount: bookingData.totalAmount,
        });
        setBookingStep("confirmation");
        toast.success("Payment successful!");
      } else {
        toast.error("error" in result ? String(result.error) : "Payment failed");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadComplete = () => {
    toast.success("Ticket downloaded successfully!");
    handleCloseDrawer();
    router.push("/");
  };

  const handleBackToTickets = () => {
    setBookingStep("select-tickets");
  };

  const handleBackToCart = () => {
    setBookingStep("cart-summary");
  };

  const gridView = showAllEvents && (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-border bg-dark-surface/95 backdrop-blur-sm">
        <div className="px-4 py-4">
          <button
            onClick={() => setShowAllEvents(false)}
            className="flex items-center gap-2 text-golden hover:text-golden-light"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-semibold">Back to Stories</span>
          </button>
        </div>
      </div>

      {/* Events Grid */}
      <div className="px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-4xl font-bold text-foreground">All Events</h1>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MOCK_EVENTS.map((event) => {
              const startingPrice = Math.min(...event.ticketTypes.map(t => t.price));
              return (
                <div
                  key={event.id}
                  className="group overflow-hidden rounded-xl border border-border bg-dark-surface transition-all hover:border-golden/50"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={event.imageUrl}
                      alt={event.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <span className="inline-block rounded-full bg-golden/20 px-3 py-1 text-xs font-semibold text-golden backdrop-blur-sm">
                        {event.category}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-4">
                    <div>
                      <h3 className="mb-2 text-xl font-bold text-foreground group-hover:text-golden">
                        {event.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {event.shortDescription}
                      </p>
                    </div>

                    {/* Event Details */}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{format(event.date, "MMM d")}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{format(event.startTime, "h:mm a")}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground">Starting at</p>
                        <p className="text-lg font-bold text-golden">{startingPrice} BHD</p>
                      </div>
                      <button
                        onClick={() => handleBookNow(event)}
                        className="rounded-full bg-golden px-6 py-2.5 text-sm font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const storiesView = !showAllEvents && (
    <div className="relative">
      {/* Show All Button */}
      <button
        onClick={() => setShowAllEvents(true)}
        className="fixed right-4 top-4 z-20 flex items-center gap-2 rounded-full bg-black/40 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-black/60"
      >
        <Grid className="h-4 w-4" />
        Show All
      </button>

      {/* Vertical Stories Carousel */}
      <StoriesCarousel
        events={MOCK_EVENTS}
        renderStory={(event) => (
          <StoryCard event={event} onBookNow={handleBookNow} />
        )}
      />
    </div>
  );

  return (
    <>
      {/* Render appropriate view */}
      {gridView}
      {storiesView}

      {/* Multi-Step Event Drawer */}
      {bookingStep === "select-tickets" && (
        <EventDrawer
          event={selectedEvent}
          open={drawerOpen}
          onClose={handleCloseDrawer}
          onContinue={handleContinueFromTickets}
        />
      )}

      {/* Cart Summary Drawer */}
      {bookingStep === "cart-summary" && bookingData && (
        <div
          className={`fixed inset-0 z-50 ${drawerOpen ? "block" : "hidden"}`}
        >
          <div
            className="absolute inset-0 bg-black/60"
            onClick={handleCloseDrawer}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-[24px] bg-dark-surface p-6">
            <div className="mx-auto mt-3 mb-4 h-1.5 w-12 rounded-full bg-border" />

            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBackToTickets}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground hover:bg-dark-bg"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="text-2xl font-bold text-foreground">Review Order</h2>
              </div>
              <button
                onClick={handleCloseDrawer}
                className="rounded-full p-2 text-muted-foreground hover:bg-dark-bg"
              >
                ✕
              </button>
            </div>

            <CartSummary bookingData={bookingData} className="mb-6" />

            {/* Guest Information Form */}
            <div className="mb-6 space-y-4">
              <h3 className="text-xl font-bold text-foreground">Guest Information</h3>
              <div>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={formData.guestName}
                    onChange={(e) => {
                      // Clear error when typing
                      setFormErrors((prev) => ({ ...prev, guestName: "" }));
                      setFormData((prev) => ({ ...prev, guestName: e.target.value }));
                    }}
                    onKeyPress={(e) => {
                      // Block numbers from being typed
                      if (/[0-9]/.test(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onBlur={(e) => {
                      const error = validateName(e.target.value);
                      setFormErrors((prev) => ({ ...prev, guestName: error }));
                    }}
                    className={`w-full rounded-lg border ${
                      formErrors.guestName ? "border-red-500" : "border-golden"
                    } bg-dark-bg pl-12 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-golden focus:outline-none focus:ring-2 ${
                      formErrors.guestName ? "focus:ring-red-500/50" : "focus:ring-golden/50"
                    }`}
                  />
                </div>
                {formErrors.guestName && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.guestName}</p>
                )}
              </div>
              <div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={formData.guestEmail}
                    onChange={(e) => {
                      // Clear error when typing
                      setFormErrors((prev) => ({ ...prev, guestEmail: "" }));
                      setFormData((prev) => ({ ...prev, guestEmail: e.target.value }));
                    }}
                    onBlur={(e) => {
                      const error = validateEmail(e.target.value);
                      setFormErrors((prev) => ({ ...prev, guestEmail: error }));
                    }}
                    className={`w-full rounded-lg border ${
                      formErrors.guestEmail ? "border-red-500" : "border-golden"
                    } bg-dark-bg pl-12 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-golden focus:outline-none focus:ring-2 ${
                      formErrors.guestEmail ? "focus:ring-red-500/50" : "focus:ring-golden/50"
                    }`}
                  />
                </div>
                {formErrors.guestEmail && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.guestEmail}</p>
                )}
              </div>
              <div>
                <PhoneInputWithCountry
                  value={formData.guestPhone}
                  onChange={(value) => {
                    // Clear error when typing
                    setFormErrors((prev) => ({ ...prev, guestPhone: "" }));
                    setFormData((prev) => ({ ...prev, guestPhone: value }));
                  }}
                  placeholder="Phone Number *"
                  error={!!formErrors.guestPhone}
                />
                {formErrors.guestPhone && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.guestPhone}</p>
                )}
              </div>
            </div>

            <button
              onClick={handleContinueToPayment}
              disabled={
                !formData.guestName || !formData.guestEmail || !formData.guestPhone
              }
              className="flex w-full items-center justify-center gap-2 rounded-full bg-golden py-4 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:opacity-50"
            >
              Continue to Payment
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Payment Drawer */}
      {bookingStep === "payment" && bookingData && (
        <div
          className={`fixed inset-0 z-50 ${drawerOpen ? "block" : "hidden"}`}
        >
          <div
            className="absolute inset-0 bg-black/60"
            onClick={handleCloseDrawer}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[90vh] overflow-y-auto rounded-t-[24px] bg-dark-surface p-6">
            <div className="mx-auto mt-3 mb-4 h-1.5 w-12 rounded-full bg-border" />

            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleBackToCart}
                  disabled={isProcessing}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground hover:bg-dark-bg disabled:opacity-50"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="text-2xl font-bold text-foreground">Payment</h2>
              </div>
              <button
                onClick={handleCloseDrawer}
                className="rounded-full p-2 text-muted-foreground hover:bg-dark-bg"
              >
                ✕
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-dark-bg p-4">
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-bold text-golden">{bookingData.totalAmount} BHD</p>
            </div>

            <PaymentForm onSubmit={handlePayment} isProcessing={isProcessing} />
          </div>
        </div>
      )}

      {/* Confirmation Drawer */}
      {bookingStep === "confirmation" && confirmedBooking && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/80" />
          <div className="absolute bottom-0 left-0 right-0 max-h-[95vh] overflow-y-auto rounded-t-[24px] bg-dark-surface p-6">
            <div className="mx-auto mt-3 mb-6 h-1.5 w-12 rounded-full bg-border" />

            <TicketDisplay
              bookingData={confirmedBooking}
              onDownloadComplete={handleDownloadComplete}
            />
          </div>
        </div>
      )}
    </>
  );
}
