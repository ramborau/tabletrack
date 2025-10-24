"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { format } from "date-fns";
import { X, Calendar, MapPin, Users, Clock, Info, ArrowRight, ChevronDown } from "lucide-react";
import Image from "next/image";
import { Event, TicketType } from "@/lib/mock-data/events";
import { cn } from "@/lib/utils";
import { TicketSelector } from "./ticket-selector";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

interface EventDrawerProps {
  event: Event | null;
  open: boolean;
  onClose: () => void;
  onContinue: (bookingData: BookingData) => void;
}

export interface BookingData {
  eventId: string;
  eventName: string;
  eventDate: Date;
  eventStartTime: Date;
  selectedTickets: Array<{
    ticketType: string;
    quantity: number;
    price: number;
    cover: number;
    paxLimit: number;
  }>;
  totalAmount: number;
  totalCover: number;
  totalPax: number;
}

export function EventDrawer({ event, open, onClose, onContinue }: EventDrawerProps) {
  const [selectedTickets, setSelectedTickets] = useState<
    Record<string, number>
  >({});
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  if (!event) return null;

  const handleTicketAdd = (ticketType: TicketType) => {
    // Only allow adding if no other ticket type is selected, or if this ticket type is already selected
    const selectedType = Object.keys(selectedTickets).find(key => selectedTickets[key] > 0);
    if (selectedType && selectedType !== ticketType.name) {
      return; // Don't allow adding a different ticket type
    }

    setSelectedTickets({
      [ticketType.name]: (selectedTickets[ticketType.name] || 0) + 1,
    });
  };

  const handleTicketRemove = (ticketTypeName: string) => {
    setSelectedTickets((prev) => {
      const newQuantity = (prev[ticketTypeName] || 0) - 1;
      if (newQuantity <= 0) {
        return {}; // Clear all selections when removing the last ticket
      }
      return { [ticketTypeName]: newQuantity };
    });
  };

  // Get the selected ticket type (if any)
  const selectedTicketType = Object.keys(selectedTickets).find(key => selectedTickets[key] > 0);

  const calculateTotals = () => {
    let totalAmount = 0;
    let totalCover = 0;
    let totalPax = 0;

    Object.entries(selectedTickets).forEach(([ticketName, quantity]) => {
      const ticket = event.ticketTypes.find((t) => t.name === ticketName);
      if (ticket && quantity > 0) {
        totalAmount += ticket.price * quantity;
        totalCover += ticket.cover * quantity;
        totalPax += ticket.paxLimit * quantity;
      }
    });

    return { totalAmount, totalCover, totalPax };
  };

  const { totalAmount, totalCover, totalPax } = calculateTotals();
  const hasSelection = totalPax > 0;

  const handleContinue = () => {
    if (!hasSelection) return;

    const bookingData: BookingData = {
      eventId: event.id,
      eventName: event.name,
      eventDate: event.date,
      eventStartTime: event.startTime,
      selectedTickets: Object.entries(selectedTickets).map(([name, quantity]) => {
        const ticket = event.ticketTypes.find((t) => t.name === name)!;
        return {
          ticketType: name,
          quantity,
          price: ticket.price,
          cover: ticket.cover,
          paxLimit: ticket.paxLimit,
        };
      }),
      totalAmount,
      totalCover,
      totalPax,
    };

    onContinue(bookingData);
  };

  return (
    <Drawer.Root open={open} onClose={onClose} dismissible>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-40 bg-black/60" onClick={onClose} />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 flex max-h-[90vh] flex-col rounded-t-[24px] bg-dark-surface overflow-hidden">
          <VisuallyHidden>
            <Drawer.Title>{event.name}</Drawer.Title>
          </VisuallyHidden>
          {/* Event Image with Overlay */}
          <div className="relative h-64 w-full flex-shrink-0">
            <Image
              src={event.imageUrl}
              alt={event.name}
              fill
              className="object-cover"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Event Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h2 className="mb-3 text-2xl font-bold text-white">{event.name}</h2>

              {/* Quick Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 rounded-lg bg-black/40 p-2 backdrop-blur-sm">
                  <Calendar className="h-4 w-4 text-golden" />
                  <div>
                    <p className="text-xs text-white/70">Date & Time</p>
                    <p className="text-sm font-semibold text-white">
                      {format(event.date, "MMM d, yyyy")}
                    </p>
                    <p className="text-xs text-white/80">{format(event.startTime, "h:mm a")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-black/40 p-2 backdrop-blur-sm">
                  <MapPin className="h-4 w-4 text-golden" />
                  <div>
                    <p className="text-xs text-white/70">Location</p>
                    <p className="text-sm font-semibold text-white">
                      {event.location.split(",")[1]?.trim() || event.location}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Event Description */}
            <div className="px-6 py-4">
              <p className={cn(
                "text-sm leading-relaxed text-muted-foreground",
                !descriptionExpanded && "line-clamp-2"
              )}>
                {event.description}
              </p>
              <button
                onClick={() => setDescriptionExpanded(!descriptionExpanded)}
                className="mt-2 flex items-center gap-1 text-sm font-semibold text-golden hover:text-golden-light"
              >
                {descriptionExpanded ? "Show less" : "Show more"}
                <ChevronDown className={cn(
                  "h-4 w-4 transition-transform",
                  descriptionExpanded && "rotate-180"
                )} />
              </button>
            </div>

            {/* Tickets Section */}
            <div className="px-6 pb-4">
              <h3 className="mb-3 text-lg font-bold text-foreground">Select Tickets</h3>
              <TicketSelector
                tickets={event.ticketTypes}
                selectedTickets={selectedTickets}
                selectedTicketType={selectedTicketType}
                onAdd={handleTicketAdd}
                onRemove={handleTicketRemove}
              />
            </div>

            {/* Policies */}
            {event.policies && (
              <div className="mx-6 mb-32 flex items-start gap-2 rounded-lg bg-golden/10 p-3">
                <Info className="h-4 w-4 flex-shrink-0 text-golden" />
                <div>
                  <p className="text-xs font-semibold text-golden">Event Policies</p>
                  <p className="mt-1 text-xs text-muted-foreground">{event.policies}</p>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="border-t border-border bg-dark-surface px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-golden" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    PAX
                  </p>
                  <p className="text-lg font-bold text-foreground">{totalPax}</p>
                </div>
              </div>
              <button
                onClick={handleContinue}
                disabled={!hasSelection}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-full py-4 font-bold transition-all",
                  hasSelection
                    ? "bg-golden text-dark-bg hover:bg-golden-dark active:scale-95"
                    : "cursor-not-allowed bg-border text-muted-foreground"
                )}
              >
                Continue
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
