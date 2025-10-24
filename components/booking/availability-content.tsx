"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getAvailableTables, getAvailableEvents, createSoftHold } from "@/lib/actions/availability";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO } from "date-fns";
import { Users, Clock, MapPin, Calendar, Armchair, PartyPopper } from "lucide-react";
import { toast } from "sonner";

type Table = {
  id: string;
  number: string;
  capacity: number;
  section: string | null;
  isAccessible: boolean;
  features: string[];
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
  price: number;
  availableTickets: number;
  isSoldOut: boolean;
};

export function AvailabilityContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const date = searchParams.get("date") || "";
  const time = searchParams.get("time") || "";
  const partySize = parseInt(searchParams.get("partySize") || "2");

  const [tables, setTables] = useState<Table[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<"table" | "event" | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAvailability() {
      setLoading(true);
      try {
        const [tablesResult, eventsResult] = await Promise.all([
          getAvailableTables(date, time, partySize),
          getAvailableEvents(date),
        ]);

        if (tablesResult.success) {
          setTables(tablesResult.tables as Table[]);
        }

        if (eventsResult.success) {
          setEvents(eventsResult.events as Event[]);
        }
      } catch (error) {
        console.error("Error fetching availability:", error);
        toast.error("Failed to load availability");
      } finally {
        setLoading(false);
      }
    }

    if (date && time) {
      fetchAvailability();
    }
  }, [date, time, partySize]);

  const handleSelectTable = (tableId: string) => {
    setSelectedType("table");
    setSelectedId(tableId);
  };

  const handleSelectEvent = (eventId: string) => {
    setSelectedType("event");
    setSelectedId(eventId);
  };

  const handleContinue = async () => {
    if (!selectedId || !selectedType) {
      toast.error("Please select a table or event");
      return;
    }

    toast.loading("Reserving your selection...");

    const result = await createSoftHold(
      selectedType === "table" ? selectedId : null,
      selectedType === "event" ? selectedId : null,
      date,
      time,
      partySize
    );

    toast.dismiss();

    if (result.success) {
      toast.success("Reserved! Complete your booking within 5 minutes");
      router.push(`/booking/details?bookingId=${result.bookingId}`);
    } else {
      toast.error(result.error || "Failed to reserve");
    }
  };

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-48" />
        ))}
      </div>
    );
  }

  const formattedDate = date ? format(parseISO(date), "EEEE, MMMM d, yyyy") : "";
  const formattedTime = time ? format(new Date(`2000-01-01T${time}`), "h:mm a") : "";

  return (
    <div className="space-y-6">
      {/* Search Summary */}
      <Card className="border-golden/20 bg-dark-surface">
        <CardContent className="flex flex-wrap items-center gap-4 pt-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-golden" />
            <span className="font-medium">{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-golden" />
            <span className="font-medium">{formattedTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-golden" />
            <span className="font-medium">{partySize} Guests</span>
          </div>
        </CardContent>
      </Card>

      {/* Available Tables */}
      {tables.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Armchair className="h-6 w-6 text-golden" />
            <h2 className="text-2xl font-semibold text-foreground">Available Tables</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                isSelected={selectedType === "table" && selectedId === table.id}
                onSelect={() => handleSelectTable(table.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Available Events */}
      {events.length > 0 && (
        <div>
          <div className="mb-4 flex items-center gap-2">
            <PartyPopper className="h-6 w-6 text-golden" />
            <h2 className="text-2xl font-semibold text-foreground">Special Events</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isSelected={selectedType === "event" && selectedId === event.id}
                onSelect={() => handleSelectEvent(event.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* No Availability */}
      {tables.length === 0 && events.length === 0 && (
        <Card className="border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-lg text-muted-foreground">
              No tables or events available for your selected date and time.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Try selecting a different date or time.
            </p>
            <Button
              onClick={() => router.push("/")}
              variant="outline"
              className="mt-4"
            >
              Back to Search
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Continue Button */}
      {(tables.length > 0 || events.length > 0) && (
        <div className="sticky bottom-4 flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedId}
            size="lg"
            className="min-w-[200px] bg-golden text-dark-bg hover:bg-golden-dark"
          >
            Continue to Booking
          </Button>
        </div>
      )}
    </div>
  );
}

function TableCard({
  table,
  isSelected,
  onSelect,
}: {
  table: Table;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      className={`cursor-pointer transition-all hover:border-golden/50 ${
        isSelected ? "border-golden ring-2 ring-golden/20" : "border-border"
      }`}
      onClick={onSelect}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Table {table.number}</span>
          {isSelected && <Badge className="bg-golden text-dark-bg">Selected</Badge>}
        </CardTitle>
        <CardDescription>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>Up to {table.capacity} guests</span>
          </div>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {table.section && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{table.section} Section</span>
            </div>
          )}

          {table.features.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {table.features.map((feature) => (
                <Badge key={feature} variant="outline" className="text-xs">
                  {feature}
                </Badge>
              ))}
            </div>
          )}

          {table.isAccessible && (
            <Badge variant="outline" className="text-xs border-golden text-golden">
              Wheelchair Accessible
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EventCard({
  event,
  isSelected,
  onSelect,
}: {
  event: Event;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <Card
      className={`cursor-pointer transition-all hover:border-golden/50 ${
        isSelected ? "border-golden ring-2 ring-golden/20" : "border-border"
      }`}
      onClick={onSelect}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{event.name}</span>
          {isSelected && <Badge className="bg-golden text-dark-bg">Selected</Badge>}
        </CardTitle>
        <CardDescription>{event.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>
              {format(new Date(event.startTime), "h:mm a")} -{" "}
              {format(new Date(event.endTime), "h:mm a")}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{event.availableTickets} tickets left</span>
            </div>

            {event.price > 0 && (
              <Badge variant="outline" className="text-golden">
                ${event.price.toFixed(2)}
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
