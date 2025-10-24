"use server";

import { db } from "@/lib/db";
import { addDays, setHours, setMinutes } from "date-fns";

// Mock events for when database is not available
const MOCK_EVENTS = [
  {
    id: "1",
    name: "Live Brazilian Band Night",
    description: "Experience the vibrant rhythms of Brazil with live Samba, Bossa Nova, and Forró. Our resident Brazilian band will take you on a musical journey through Rio de Janeiro.",
    date: addDays(new Date(), 2),
    startTime: setMinutes(setHours(addDays(new Date(), 2), 20), 0),
    endTime: setMinutes(setHours(addDays(new Date(), 2), 23), 59),
    capacity: 100,
    ticketsSold: 12,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/brazilian-band.jpg",
    policies: "Dress code: Smart casual. Age limit: 21+",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "Mesmerizing Belly Dance Show",
    description: "An enchanting evening of traditional Middle Eastern belly dance with authentic Arabian cuisine and live Oud music. A feast for all your senses.",
    date: addDays(new Date(), 3),
    startTime: setMinutes(setHours(addDays(new Date(), 3), 21), 0),
    endTime: setMinutes(setHours(addDays(new Date(), 4), 1), 0),
    capacity: 80,
    ticketsSold: 24,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/belly-dance.jpg",
    policies: "Minimum age: 18+. Halal menu available.",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    name: "Latin Night - DJ & Dancing",
    description: "Dance the night away with the hottest Latin beats! DJ Rodrigo spinning Salsa, Bachata, Reggaeton, and Merengue. Free dance lesson at 9 PM.",
    date: addDays(new Date(), 9),
    startTime: setMinutes(setHours(addDays(new Date(), 9), 21), 0),
    endTime: setMinutes(setHours(addDays(new Date(), 10), 2), 0),
    capacity: 120,
    ticketsSold: 35,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/latin-night.jpg",
    policies: "Dress to impress! Dance floor opens at 9:30 PM.",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "4",
    name: "Authentic Samba Night",
    description: "Feel the pulse of Brazil with live Samba percussion, professional dancers, and authentic Brazilian street food. Learn to Samba with our dance instructors!",
    date: addDays(new Date(), 14),
    startTime: setMinutes(setHours(addDays(new Date(), 14), 20), 30),
    endTime: setMinutes(setHours(addDays(new Date(), 15), 1), 0),
    capacity: 100,
    ticketsSold: 18,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/samba.jpg",
    policies: "Colorful attire encouraged. Age 18+",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "5",
    name: "Bossa Nova Jazz Evening",
    description: "Smooth Bossa Nova jazz in an intimate lounge setting. Featuring renowned Brazilian jazz quartet with classic songs from João Gilberto and Antonio Carlos Jobim.",
    date: addDays(new Date(), 10),
    startTime: setMinutes(setHours(addDays(new Date(), 10), 19), 0),
    endTime: setMinutes(setHours(addDays(new Date(), 10), 23), 30),
    capacity: 60,
    ticketsSold: 8,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/bossa-nova.jpg",
    policies: "Intimate seating. Quiet atmosphere. Age 21+",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "6",
    name: "Arabian Nights Spectacular",
    description: "An immersive Arabian experience featuring live Oud and percussion, mesmerizing belly dancers, traditional whirling dervish, and a spectacular fire show finale!",
    date: addDays(new Date(), 21),
    startTime: setMinutes(setHours(addDays(new Date(), 21), 20), 0),
    endTime: setMinutes(setHours(addDays(new Date(), 22), 1), 30),
    capacity: 150,
    ticketsSold: 45,
    ticketTypes: JSON.stringify({
      GOLD: { price: 100, cover: 85, paxLimit: 2 },
      DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
      VIP: { price: 250, cover: 200, paxLimit: 6 },
    }),
    imageUrl: "/events/arabian-nights.jpg",
    policies: "Traditional Middle Eastern cuisine. Shisha available. Age 18+",
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export async function getAllEvents() {
  try {
    const events = await db.event.findMany({
      where: {
        isActive: true,
        date: {
          gte: new Date(), // Only future events
        },
      },
      orderBy: {
        date: "asc",
      },
    });

    return { success: true, events };
  } catch (error) {
    console.log("Database not available, using mock data");
    // Return mock data if database is not set up yet
    return { success: true, events: MOCK_EVENTS };
  }
}

export async function getEventById(id: string) {
  try {
    const event = await db.event.findUnique({
      where: { id },
    });

    if (!event) {
      return { success: false, error: "Event not found" };
    }

    return { success: true, event };
  } catch (error) {
    console.log("Database not available, using mock data");
    // Return mock data if database is not set up yet
    const event = MOCK_EVENTS.find((e) => e.id === id);
    if (!event) {
      return { success: false, error: "Event not found" };
    }
    return { success: true, event };
  }
}

// Admin functions
export type EventFormData = {
  name: string;
  description?: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  capacity: number;
  ticketTypes: {
    name: string;
    price: number;
    cover: number;
    paxLimit: number;
  }[];
  imageUrl?: string;
  policies?: string;
  isActive: boolean;
};

export async function getAllEventsAdmin() {
  try {
    const events = await db.event.findMany({
      orderBy: {
        date: "desc",
      },
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });

    return { success: true, events };
  } catch (error) {
    console.error("Error fetching events:", error);
    return { success: false, error: "Failed to fetch events" };
  }
}

export async function createEvent(data: EventFormData) {
  try {
    const ticketTypesJson = JSON.stringify(
      data.ticketTypes.reduce((acc, ticket) => {
        acc[ticket.name] = {
          price: ticket.price,
          cover: ticket.cover,
          paxLimit: ticket.paxLimit,
        };
        return acc;
      }, {} as Record<string, { price: number; cover: number; paxLimit: number }>)
    );

    const event = await db.event.create({
      data: {
        name: data.name,
        description: data.description,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        capacity: data.capacity,
        ticketTypes: ticketTypesJson,
        imageUrl: data.imageUrl,
        policies: data.policies,
        isActive: data.isActive,
      },
    });

    return { success: true, event };
  } catch (error) {
    console.error("Error creating event:", error);
    return { success: false, error: "Failed to create event" };
  }
}

export async function updateEvent(id: string, data: EventFormData) {
  try {
    const ticketTypesJson = JSON.stringify(
      data.ticketTypes.reduce((acc, ticket) => {
        acc[ticket.name] = {
          price: ticket.price,
          cover: ticket.cover,
          paxLimit: ticket.paxLimit,
        };
        return acc;
      }, {} as Record<string, { price: number; cover: number; paxLimit: number }>)
    );

    const event = await db.event.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        capacity: data.capacity,
        ticketTypes: ticketTypesJson,
        imageUrl: data.imageUrl,
        policies: data.policies,
        isActive: data.isActive,
      },
    });

    return { success: true, event };
  } catch (error) {
    console.error("Error updating event:", error);
    return { success: false, error: "Failed to update event" };
  }
}

export async function deleteEvent(id: string) {
  try {
    // Check if event has bookings
    const bookingsCount = await db.booking.count({
      where: { eventId: id },
    });

    if (bookingsCount > 0) {
      return {
        success: false,
        error: "Cannot delete event with existing bookings",
      };
    }

    await db.event.delete({
      where: { id },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting event:", error);
    return { success: false, error: "Failed to delete event" };
  }
}

export async function toggleEventStatus(id: string) {
  try {
    const event = await db.event.findUnique({
      where: { id },
    });

    if (!event) {
      return { success: false, error: "Event not found" };
    }

    const updatedEvent = await db.event.update({
      where: { id },
      data: {
        isActive: !event.isActive,
      },
    });

    return { success: true, event: updatedEvent };
  } catch (error) {
    console.error("Error toggling event status:", error);
    return { success: false, error: "Failed to toggle event status" };
  }
}
