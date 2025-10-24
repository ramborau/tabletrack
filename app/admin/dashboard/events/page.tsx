"use client";

import { useEffect, useState } from "react";
import { getAllEventsAdmin, deleteEvent, toggleEventStatus } from "@/lib/actions/events";
import { Calendar, Plus, Edit, Trash2, Eye, EyeOff, Users } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
  _count?: {
    bookings: number;
  };
};

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    setIsLoading(true);
    const result = await getAllEventsAdmin();
    if (result.success) {
      setEvents(result.events as Event[]);
    } else {
      setError(result.error || "Failed to load events");
    }
    setIsLoading(false);
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    const result = await deleteEvent(id);
    if (result.success) {
      await loadEvents();
    } else {
      alert(result.error);
    }
  }

  async function handleToggleStatus(id: string) {
    const result = await toggleEventStatus(id);
    if (result.success) {
      await loadEvents();
    } else {
      alert(result.error);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading events...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Events</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your restaurant events and performances
          </p>
        </div>
        <Link
          href="/admin/dashboard/events/new"
          className="flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95"
        >
          <Plus className="h-5 w-5" />
          Create Event
        </Link>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-12 text-center">
          <Calendar className="mx-auto h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-xl font-semibold text-foreground">
            No events yet
          </h3>
          <p className="mt-2 text-muted-foreground">
            Create your first event to get started
          </p>
          <Link
            href="/admin/dashboard/events/new"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-golden px-6 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark"
          >
            <Plus className="h-5 w-5" />
            Create Event
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <div
              key={event.id}
              className="group rounded-xl border border-golden/30 bg-dark-surface p-6 transition-all hover:border-golden/50"
            >
              {/* Event Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-foreground">
                    {event.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {event.description}
                  </p>
                </div>
                <button
                  onClick={() => handleToggleStatus(event.id)}
                  className={`ml-2 rounded-lg p-2 transition-colors ${
                    event.isActive
                      ? "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                      : "bg-gray-500/10 text-gray-400 hover:bg-gray-500/20"
                  }`}
                  title={event.isActive ? "Active" : "Inactive"}
                >
                  {event.isActive ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
              </div>

              {/* Event Details */}
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {format(new Date(event.date), "MMM dd, yyyy")} •{" "}
                    {format(new Date(event.startTime), "h:mm a")}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>
                    {event.ticketsSold}/{event.capacity} capacity
                  </span>
                </div>
              </div>

              {/* Ticket Types */}
              <div className="mt-4 border-t border-golden/20 pt-4">
                <p className="text-xs font-semibold text-golden">
                  Ticket Types
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {Object.keys(JSON.parse(event.ticketTypes)).map((type) => (
                    <span
                      key={type}
                      className="rounded-full bg-golden/10 px-2 py-1 text-xs text-golden"
                    >
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href={`/admin/dashboard/events/${event.id}/edit`}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-golden/30 bg-golden/10 px-4 py-2 text-sm font-medium text-golden transition-colors hover:bg-golden/20"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(event.id, event.name)}
                  disabled={!!event._count?.bookings}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                  title={
                    event._count?.bookings
                      ? `Cannot delete event with ${event._count.bookings} booking(s)`
                      : "Delete event"
                  }
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
