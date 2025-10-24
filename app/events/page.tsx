import Link from "next/link";
import { format } from "date-fns";
import { Calendar, Clock, Users, Ticket } from "lucide-react";
import { getAllEvents } from "@/lib/actions/events";
import { Button } from "@/components/ui/button";

export default async function EventsPage() {
  const { success, events } = await getAllEvents();

  if (!success || !events || events.length === 0) {
    return (
      <div className="min-h-screen bg-background px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground">No Events Available</h1>
            <p className="mt-4 text-muted-foreground">
              Check back soon for upcoming events!
            </p>
            <Button asChild className="mt-8">
              <Link href="/">Return Home</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border bg-dark-surface px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-5xl font-bold text-foreground">Upcoming Events</h1>
          <p className="mt-4 text-xl text-muted-foreground">
            Book your tickets for exclusive live performances
          </p>
        </div>
      </section>

      {/* Events Grid */}
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              // Parse ticket types
              const ticketTypes = JSON.parse(event.ticketTypes);
              const ticketTypeKeys = Object.keys(ticketTypes);
              const lowestPrice = Math.min(
                ...ticketTypeKeys.map((key) => ticketTypes[key].price)
              );
              const availableTickets = event.capacity - event.ticketsSold;

              return (
                <Link
                  key={event.id}
                  href={`/events/${event.id}`}
                  className="group"
                >
                  <div className="overflow-hidden rounded-lg border border-border bg-dark-surface transition-all hover:border-golden/50 hover:shadow-lg hover:shadow-golden/10">
                    {/* Event Image */}
                    <div className="relative h-48 bg-gradient-to-br from-golden/20 to-golden/5">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Calendar className="h-16 w-16 text-golden/30" />
                      </div>
                      {/* Availability Badge */}
                      <div className="absolute right-3 top-3">
                        {availableTickets > 20 ? (
                          <span className="rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400">
                            Available
                          </span>
                        ) : availableTickets > 0 ? (
                          <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-400">
                            {availableTickets} left
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-medium text-red-400">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Event Details */}
                    <div className="p-6">
                      {/* Date Badge */}
                      <div className="mb-3 inline-block rounded-full bg-golden/10 px-3 py-1 text-xs font-medium text-golden">
                        {format(new Date(event.date), "EEEE, MMM d, yyyy")}
                      </div>

                      {/* Event Name */}
                      <h2 className="mb-2 text-xl font-bold text-foreground group-hover:text-golden transition-colors">
                        {event.name}
                      </h2>

                      {/* Description */}
                      <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
                        {event.description}
                      </p>

                      {/* Event Info */}
                      <div className="space-y-2 border-t border-border pt-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4 text-golden" />
                          <span>
                            {format(new Date(event.startTime), "h:mm a")} -{" "}
                            {format(new Date(event.endTime), "h:mm a")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4 text-golden" />
                          <span>
                            {event.ticketsSold} / {event.capacity} tickets sold
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-golden">
                          <Ticket className="h-4 w-4" />
                          <span>From {lowestPrice} BHD</span>
                        </div>
                      </div>

                      {/* CTA */}
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-golden">View Details</span>
                        <span className="transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
