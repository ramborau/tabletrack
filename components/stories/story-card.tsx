"use client";

import { format } from "date-fns";
import { Calendar, Tag, Clock, DollarSign } from "lucide-react";
import Image from "next/image";
import { Event } from "@/lib/mock-data/events";
import { MetalButton } from "@/components/ui/metal-button";

interface StoryCardProps {
  event: Event;
  onBookNow: (event: Event) => void;
}

export function StoryCard({ event, onBookNow }: StoryCardProps) {
  // Get the minimum ticket price
  const startingPrice = Math.min(...event.ticketTypes.map(t => t.price));

  return (
    <div className="relative h-screen w-full overflow-hidden bg-dark-bg">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={event.imageUrl}
          alt={event.name}
          fill
          className="object-cover"
          priority
        />
        {/* Gradient Overlay - Black to transparent from bottom to top */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" suppressHydrationWarning />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-between p-6 pb-8">
        {/* Top Section - Category Badge */}
        <div className="flex items-start justify-between">
          <div className="inline-flex items-center gap-2 rounded-full bg-black/40 px-4 py-2 backdrop-blur-sm">
            <Tag className="h-4 w-4 text-golden" />
            <span className="text-sm font-semibold text-white">{event.category}</span>
          </div>
        </div>

        {/* Bottom Section - Event Details */}
        <div className="space-y-6">
          {/* Event Info */}
          <div className="space-y-4">
            <h2 className="text-4xl font-bold leading-tight text-white">
              {event.name}
            </h2>
            <p className="text-lg text-white/90">{event.shortDescription}</p>

            {/* Quick Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              {/* Date & Time */}
              <div className="flex items-start gap-3 rounded-xl bg-black/40 p-3 backdrop-blur-sm">
                <Calendar className="h-5 w-5 flex-shrink-0 text-golden" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-white/70">Date</p>
                  <p className="text-sm font-semibold text-white">
                    {format(event.date, "MMM d")}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-white/80">
                    <Clock className="h-3 w-3" />
                    {format(event.startTime, "h:mm a")}
                  </p>
                </div>
              </div>

              {/* Starting Price */}
              <div className="flex items-start gap-3 rounded-xl bg-black/40 p-3 backdrop-blur-sm">
                <DollarSign className="h-5 w-5 flex-shrink-0 text-golden" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-white/70">Starting at</p>
                  <p className="text-sm font-semibold text-white">
                    {startingPrice} BHD
                  </p>
                  <p className="text-xs text-white/80">per ticket</p>
                </div>
              </div>
            </div>
          </div>

          {/* Book Now Button */}
          <MetalButton
            onClick={() => onBookNow(event)}
            className="w-full text-lg"
          >
            Book Now
          </MetalButton>
        </div>
      </div>
    </div>
  );
}
