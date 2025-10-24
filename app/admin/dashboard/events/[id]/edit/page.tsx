"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  getEventById,
  updateEvent,
  type EventFormData,
} from "@/lib/actions/events";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    capacity: "",
    imageUrl: "",
    policies: "",
    isActive: true,
  });

  const [ticketTypes, setTicketTypes] = useState<
    { name: string; price: number; cover: number; paxLimit: number }[]
  >([]);

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  async function loadEvent() {
    setIsLoading(true);
    const result = await getEventById(eventId);

    if (result.success && result.event) {
      const event = result.event;

      // Parse ticket types
      const parsedTicketTypes = JSON.parse(event.ticketTypes);
      const ticketTypesArray = Object.entries(parsedTicketTypes).map(
        ([name, data]: [string, any]) => ({
          name,
          price: data.price,
          cover: data.cover,
          paxLimit: data.paxLimit,
        })
      );

      setTicketTypes(ticketTypesArray);

      // Set form data
      const eventDate = new Date(event.date);
      const startTime = new Date(event.startTime);
      const endTime = new Date(event.endTime);

      setFormData({
        name: event.name,
        description: event.description || "",
        date: format(eventDate, "yyyy-MM-dd"),
        startTime: format(startTime, "HH:mm"),
        endTime: format(endTime, "HH:mm"),
        capacity: event.capacity.toString(),
        imageUrl: event.imageUrl || "",
        policies: event.policies || "",
        isActive: event.isActive,
      });
    } else {
      setError(result.error || "Event not found");
    }

    setIsLoading(false);
  }

  function addTicketType() {
    setTicketTypes([
      ...ticketTypes,
      { name: "", price: 0, cover: 0, paxLimit: 1 },
    ]);
  }

  function removeTicketType(index: number) {
    setTicketTypes(ticketTypes.filter((_, i) => i !== index));
  }

  function updateTicketType(
    index: number,
    field: keyof typeof ticketTypes[0],
    value: string | number
  ) {
    const updated = [...ticketTypes];
    updated[index] = { ...updated[index], [field]: value };
    setTicketTypes(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      // Validate ticket types
      if (ticketTypes.length === 0) {
        setError("At least one ticket type is required");
        setIsSubmitting(false);
        return;
      }

      for (const ticket of ticketTypes) {
        if (!ticket.name.trim()) {
          setError("All ticket types must have a name");
          setIsSubmitting(false);
          return;
        }
      }

      // Parse dates and times
      const eventDate = new Date(formData.date);
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`);
      const endDateTime = new Date(`${formData.date}T${formData.endTime}`);

      const eventData: EventFormData = {
        name: formData.name,
        description: formData.description || undefined,
        date: eventDate,
        startTime: startDateTime,
        endTime: endDateTime,
        capacity: parseInt(formData.capacity),
        ticketTypes: ticketTypes.map((t) => ({
          name: t.name,
          price: Number(t.price),
          cover: Number(t.cover),
          paxLimit: Number(t.paxLimit),
        })),
        imageUrl: formData.imageUrl || undefined,
        policies: formData.policies || undefined,
        isActive: formData.isActive,
      };

      const result = await updateEvent(eventId, eventData);

      if (result.success) {
        router.push("/admin/dashboard/events");
      } else {
        setError(result.error || "Failed to update event");
        setIsSubmitting(false);
      }
    } catch (err) {
      setError("An error occurred. Please check your inputs.");
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-golden">Loading event...</div>
      </div>
    );
  }

  if (error && !formData.name) {
    return (
      <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/dashboard/events"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-golden/10 hover:text-golden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Event</h1>
          <p className="mt-1 text-muted-foreground">
            Update event information
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Basic Information
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <Label htmlFor="name">Event Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div>
              <Label htmlFor="capacity">Capacity *</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-golden bg-dark-bg p-3 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Date & Time */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Date & Time
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <Label htmlFor="date">Event Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div>
              <Label htmlFor="startTime">Start Time *</Label>
              <Input
                id="startTime"
                type="time"
                value={formData.startTime}
                onChange={(e) =>
                  setFormData({ ...formData, startTime: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>

            <div>
              <Label htmlFor="endTime">End Time *</Label>
              <Input
                id="endTime"
                type="time"
                value={formData.endTime}
                onChange={(e) =>
                  setFormData({ ...formData, endTime: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
                required
              />
            </div>
          </div>
        </div>

        {/* Ticket Types */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">Ticket Types</h2>
            <button
              type="button"
              onClick={addTicketType}
              className="flex items-center gap-2 rounded-lg bg-golden/10 px-4 py-2 text-sm font-medium text-golden transition-colors hover:bg-golden/20"
            >
              <Plus className="h-4 w-4" />
              Add Ticket Type
            </button>
          </div>

          <div className="space-y-4">
            {ticketTypes.map((ticket, index) => (
              <div
                key={index}
                className="grid gap-4 rounded-lg border border-golden/20 bg-dark-bg p-4 md:grid-cols-5"
              >
                <div>
                  <Label htmlFor={`ticket-name-${index}`}>Name *</Label>
                  <Input
                    id={`ticket-name-${index}`}
                    type="text"
                    value={ticket.name}
                    onChange={(e) =>
                      updateTicketType(index, "name", e.target.value)
                    }
                    className="mt-2 bg-dark-surface border-golden"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor={`ticket-price-${index}`}>Price (BHD) *</Label>
                  <Input
                    id={`ticket-price-${index}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={ticket.price}
                    onChange={(e) =>
                      updateTicketType(index, "price", parseFloat(e.target.value))
                    }
                    className="mt-2 bg-dark-surface border-golden"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor={`ticket-cover-${index}`}>Cover (BHD) *</Label>
                  <Input
                    id={`ticket-cover-${index}`}
                    type="number"
                    min="0"
                    step="0.01"
                    value={ticket.cover}
                    onChange={(e) =>
                      updateTicketType(index, "cover", parseFloat(e.target.value))
                    }
                    className="mt-2 bg-dark-surface border-golden"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor={`ticket-pax-${index}`}>Pax Limit *</Label>
                  <Input
                    id={`ticket-pax-${index}`}
                    type="number"
                    min="1"
                    value={ticket.paxLimit}
                    onChange={(e) =>
                      updateTicketType(index, "paxLimit", parseInt(e.target.value))
                    }
                    className="mt-2 bg-dark-surface border-golden"
                    required
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeTicketType(index)}
                    className="w-full rounded-lg bg-red-500/10 p-3 text-red-400 transition-colors hover:bg-red-500/20"
                  >
                    <Trash2 className="mx-auto h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Details */}
        <div className="rounded-xl border border-golden/30 bg-dark-surface p-6">
          <h2 className="mb-4 text-xl font-bold text-foreground">
            Additional Details
          </h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={(e) =>
                  setFormData({ ...formData, imageUrl: e.target.value })
                }
                className="mt-2 bg-dark-bg border-golden"
              />
            </div>

            <div>
              <Label htmlFor="policies">Policies & Rules</Label>
              <textarea
                id="policies"
                value={formData.policies}
                onChange={(e) =>
                  setFormData({ ...formData, policies: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-golden bg-dark-bg p-3 text-foreground focus:border-golden focus:outline-none focus:ring-2 focus:ring-golden/50"
                rows={3}
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                id="isActive"
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="h-4 w-4 rounded border-golden bg-dark-bg text-golden focus:ring-2 focus:ring-golden/50"
              />
              <Label htmlFor="isActive" className="cursor-pointer">
                Active (visible to customers)
              </Label>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg border border-red-500/50 bg-red-500/10 p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-full bg-golden px-8 py-3 font-bold text-dark-bg transition-all hover:bg-golden-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Updating..." : "Update Event"}
          </button>
          <Link
            href="/admin/dashboard/events"
            className="rounded-full border border-golden/30 px-8 py-3 font-bold text-golden transition-all hover:bg-golden/10"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
