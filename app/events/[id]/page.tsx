"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar, Clock, Users, Ticket, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type TicketTypeInfo = {
  price: number;
  cover: number;
  paxLimit: number;
};

type TicketTypes = {
  GOLD: TicketTypeInfo;
  DIAMOND: TicketTypeInfo;
  VIP: TicketTypeInfo;
};

type Event = {
  id: string;
  name: string;
  description: string | null;
  date: Date;
  startTime: Date;
  endTime: Date;
  capacity: number;
  ticketsSold: number;
  ticketTypes: string;
  imageUrl: string | null;
  policies: string | null;
  isActive: boolean;
};

export default function EventDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicketType, setSelectedTicketType] = useState<keyof TicketTypes | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function fetchEvent() {
      try {
        const response = await fetch(`/api/events/${params.id}`);
        const data = await response.json();

        if (data.success) {
          setEvent(data.event);
        } else {
          console.error("Failed to fetch event");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchEvent();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-golden border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background px-4 py-16">
        <div className="mx-auto max-w-6xl text-center">
          <h1 className="text-4xl font-bold text-foreground">Event Not Found</h1>
          <p className="mt-4 text-muted-foreground">
            The event you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild className="mt-8">
            <Link href="/events">View All Events</Link>
          </Button>
        </div>
      </div>
    );
  }

  const ticketTypes: TicketTypes = JSON.parse(event.ticketTypes);
  const availableTickets = event.capacity - event.ticketsSold;

  const calculateTotal = () => {
    if (!selectedTicketType) return 0;
    return ticketTypes[selectedTicketType].price * quantity;
  };

  const calculateTotalCover = () => {
    if (!selectedTicketType) return 0;
    return ticketTypes[selectedTicketType].cover * quantity;
  };

  const calculatePartySize = () => {
    if (!selectedTicketType) return 0;
    return ticketTypes[selectedTicketType].paxLimit * quantity;
  };

  const handleBookNow = () => {
    if (!selectedTicketType) return;

    const bookingData = {
      eventId: event.id,
      eventName: event.name,
      eventDate: event.date,
      eventStartTime: event.startTime,
      ticketType: selectedTicketType,
      ticketQuantity: quantity,
      ticketPrice: ticketTypes[selectedTicketType].price,
      coverCharge: ticketTypes[selectedTicketType].cover,
      paxLimit: ticketTypes[selectedTicketType].paxLimit,
      totalAmount: calculateTotal(),
      totalCover: calculateTotalCover(),
      partySize: calculatePartySize(),
    };

    // Store in sessionStorage and redirect to booking form
    sessionStorage.setItem("bookingData", JSON.stringify(bookingData));
    router.push("/booking/details");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="border-b border-border bg-dark-surface px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <Button variant="ghost" asChild className="text-golden hover:text-golden-light">
            <Link href="/events">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Events
            </Link>
          </Button>
        </div>
      </div>

      <div className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Event Details */}
            <div>
              {/* Event Image Placeholder */}
              <div className="relative mb-6 h-64 overflow-hidden rounded-lg bg-gradient-to-br from-golden/20 to-golden/5">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Calendar className="h-24 w-24 text-golden/30" />
                </div>
                {availableTickets > 0 ? (
                  <div className="absolute right-4 top-4">
                    <span className="rounded-full bg-green-500/20 px-4 py-2 text-sm font-medium text-green-400">
                      {availableTickets} tickets available
                    </span>
                  </div>
                ) : (
                  <div className="absolute right-4 top-4">
                    <span className="rounded-full bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400">
                      Sold Out
                    </span>
                  </div>
                )}
              </div>

              <h1 className="mb-4 text-4xl font-bold text-foreground">{event.name}</h1>

              <p className="mb-6 text-lg text-muted-foreground">{event.description}</p>

              {/* Event Info */}
              <div className="space-y-3 rounded-lg border border-border bg-dark-surface p-6">
                <div className="flex items-center gap-3 text-foreground">
                  <Calendar className="h-5 w-5 text-golden" />
                  <span className="font-semibold">
                    {format(new Date(event.date), "EEEE, MMMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <Clock className="h-5 w-5 text-golden" />
                  <span>
                    {format(new Date(event.startTime), "h:mm a")} -{" "}
                    {format(new Date(event.endTime), "h:mm a")}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <Users className="h-5 w-5 text-golden" />
                  <span>
                    {event.ticketsSold} / {event.capacity} tickets sold
                  </span>
                </div>
              </div>

              {/* Policies */}
              {event.policies && (
                <div className="mt-6 rounded-lg border border-border bg-dark-surface p-6">
                  <h3 className="mb-2 font-semibold text-foreground">Event Policies</h3>
                  <p className="text-sm text-muted-foreground">{event.policies}</p>
                </div>
              )}
            </div>

            {/* Ticket Selection */}
            <div className="lg:sticky lg:top-4 lg:h-fit">
              <div className="rounded-lg border border-golden/30 bg-dark-surface p-6">
                <h2 className="mb-6 text-2xl font-bold text-foreground">Select Tickets</h2>

                {/* Ticket Types */}
                <div className="mb-6 space-y-3">
                  {(Object.keys(ticketTypes) as Array<keyof TicketTypes>).map((type) => {
                    const ticket = ticketTypes[type];
                    const isSelected = selectedTicketType === type;

                    return (
                      <button
                        key={type}
                        onClick={() => setSelectedTicketType(type)}
                        className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                          isSelected
                            ? "border-golden bg-golden/10"
                            : "border-border bg-background hover:border-golden/50"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-foreground">{type}</h3>
                              {isSelected && (
                                <CheckCircle2 className="h-5 w-5 text-golden" />
                              )}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                              Up to {ticket.paxLimit} guests per ticket
                            </p>
                            <p className="mt-1 text-xs text-golden">
                              {ticket.cover} BHD cover included
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-golden">
                              {ticket.price} BHD
                            </div>
                            <div className="text-xs text-muted-foreground">per ticket</div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quantity Selector */}
                {selectedTicketType && (
                  <div className="mb-6">
                    <label className="mb-2 block text-sm font-semibold text-foreground">
                      Number of Tickets
                    </label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="border-golden text-golden hover:bg-golden/10"
                      >
                        -
                      </Button>
                      <span className="w-12 text-center text-xl font-bold text-foreground">
                        {quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setQuantity(Math.min(10, quantity + 1))}
                        disabled={quantity >= 10}
                        className="border-golden text-golden hover:bg-golden/10"
                      >
                        +
                      </Button>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Total party size: {calculatePartySize()} guests
                    </p>
                  </div>
                )}

                {/* Order Summary */}
                {selectedTicketType && (
                  <div className="mb-6 space-y-2 border-t border-border pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Ticket Price</span>
                      <span className="font-semibold text-foreground">
                        {ticketTypes[selectedTicketType].price} BHD × {quantity}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Cover Charge (included)</span>
                      <span className="font-semibold text-golden">
                        {ticketTypes[selectedTicketType].cover} BHD × {quantity}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-2 text-lg">
                      <span className="font-bold text-foreground">Total Amount</span>
                      <span className="font-bold text-golden">{calculateTotal()} BHD</span>
                    </div>
                  </div>
                )}

                {/* Book Button */}
                <Button
                  onClick={handleBookNow}
                  disabled={!selectedTicketType || availableTickets === 0}
                  className="w-full bg-golden text-dark-bg hover:bg-golden-dark disabled:opacity-50"
                  size="lg"
                >
                  <Ticket className="mr-2 h-5 w-5" />
                  {availableTickets === 0
                    ? "Sold Out"
                    : selectedTicketType
                    ? "Proceed to Book"
                    : "Select a Ticket Type"}
                </Button>

                {selectedTicketType && (
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    You'll provide your details in the next step
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
