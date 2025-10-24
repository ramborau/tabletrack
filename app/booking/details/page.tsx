"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Users, Ticket } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type BookingData = {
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
};

export default function BookingDetailsPage() {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<BookingData | null>(null);
  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    specialRequests: "",
    dietaryNotes: "",
    celebrationNote: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const storedData = sessionStorage.getItem("bookingData");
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

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.guestName.trim()) {
      newErrors.guestName = "Name is required";
    }

    if (!formData.guestEmail.trim()) {
      newErrors.guestEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guestEmail)) {
      newErrors.guestEmail = "Invalid email address";
    }

    if (!formData.guestPhone.trim()) {
      newErrors.guestPhone = "Phone number is required";
    } else if (!/^\+?[\d\s\-()]+$/.test(formData.guestPhone)) {
      newErrors.guestPhone = "Invalid phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !bookingData) return;

    // Combine booking data with form data
    const completeBookingData = {
      ...bookingData,
      ...formData,
    };

    // Store in sessionStorage and redirect to payment
    sessionStorage.setItem("completeBookingData", JSON.stringify(completeBookingData));
    router.push("/booking/payment");
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-golden border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-dark-surface px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <Button variant="ghost" asChild className="text-golden hover:text-golden-light">
            <Link href={`/events/${bookingData.eventId}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Event
            </Link>
          </Button>
        </div>
      </div>

      <div className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground">Booking Details</h1>
            <p className="mt-2 text-muted-foreground">
              Please provide your information to complete the booking
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Form */}
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <div className="rounded-lg border border-border bg-dark-surface p-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">
                  Personal Information
                </h2>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="guestName" className="text-foreground">
                      Full Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="guestName"
                      name="guestName"
                      type="text"
                      value={formData.guestName}
                      onChange={handleInputChange}
                      className={`mt-2 bg-background ${
                        errors.guestName ? "border-red-500" : ""
                      }`}
                      placeholder="John Doe"
                    />
                    {errors.guestName && (
                      <p className="mt-1 text-sm text-red-500">{errors.guestName}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="guestEmail" className="text-foreground">
                      Email Address <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="guestEmail"
                      name="guestEmail"
                      type="email"
                      value={formData.guestEmail}
                      onChange={handleInputChange}
                      className={`mt-2 bg-background ${
                        errors.guestEmail ? "border-red-500" : ""
                      }`}
                      placeholder="john@example.com"
                    />
                    {errors.guestEmail && (
                      <p className="mt-1 text-sm text-red-500">{errors.guestEmail}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="guestPhone" className="text-foreground">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="guestPhone"
                      name="guestPhone"
                      type="tel"
                      value={formData.guestPhone}
                      onChange={handleInputChange}
                      className={`mt-2 bg-background ${
                        errors.guestPhone ? "border-red-500" : ""
                      }`}
                      placeholder="+973 1234 5678"
                    />
                    {errors.guestPhone && (
                      <p className="mt-1 text-sm text-red-500">{errors.guestPhone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="rounded-lg border border-border bg-dark-surface p-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">
                  Additional Information
                </h2>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="specialRequests" className="text-foreground">
                      Special Requests
                    </Label>
                    <textarea
                      id="specialRequests"
                      name="specialRequests"
                      value={formData.specialRequests}
                      onChange={handleInputChange}
                      className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-golden"
                      rows={3}
                      placeholder="Any special requests or preferences..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="dietaryNotes" className="text-foreground">
                      Dietary Requirements / Allergies
                    </Label>
                    <textarea
                      id="dietaryNotes"
                      name="dietaryNotes"
                      value={formData.dietaryNotes}
                      onChange={handleInputChange}
                      className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-golden"
                      rows={3}
                      placeholder="Please specify any dietary requirements or allergies..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="celebrationNote" className="text-foreground">
                      Celebration Note
                    </Label>
                    <textarea
                      id="celebrationNote"
                      name="celebrationNote"
                      value={formData.celebrationNote}
                      onChange={handleInputChange}
                      className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-golden"
                      rows={2}
                      placeholder="Birthday, Anniversary, etc..."
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/events/${bookingData.eventId}`)}
                  className="border-border"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-golden text-dark-bg hover:bg-golden-dark"
                  size="lg"
                >
                  Proceed to Payment
                </Button>
              </div>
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

                {/* Ticket Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <Ticket className="h-4 w-4 text-golden" />
                    <span className="font-semibold">Ticket Details</span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Ticket Type</span>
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

                  <div className="flex items-center gap-2 pt-3">
                    <Users className="h-4 w-4 text-golden" />
                    <span className="text-sm text-muted-foreground">
                      Total party size: {bookingData.partySize} guests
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
                    <span className="text-muted-foreground">Cover Charge (included)</span>
                    <span className="font-semibold text-golden">
                      {bookingData.totalCover} BHD
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-lg">
                    <span className="font-bold text-foreground">Total Amount</span>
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
