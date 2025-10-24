import { PrismaClient } from "@prisma/client";
import { addDays, setHours, setMinutes } from "date-fns";
import { hashPassword } from "better-auth/crypto";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.table.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  console.log("Creating users...");

  // Admin user
  const adminPassword = "Ramborau46**";
  const adminPasswordHash = await hashPassword(adminPassword);
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@noelclub.com",
      name: "Admin User",
      role: "ADMIN",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: adminUser.id,
      accountId: adminUser.email || "",
      providerId: "credential",
      password: adminPasswordHash,
    },
  });

  // Gatekeepers
  const gatekeeperPassword = "Ramborau46**";
  const gatekeeperPasswordHash = await hashPassword(gatekeeperPassword);
  const gatekeeper1 = await prisma.user.create({
    data: {
      email: "gatekeeper@noelclub.com",
      name: "Sarah Johnson",
      role: "GATEKEEPER",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: gatekeeper1.id,
      accountId: gatekeeper1.email || "",
      providerId: "credential",
      password: gatekeeperPasswordHash,
    },
  });

  const gatekeeper2 = await prisma.user.create({
    data: {
      email: "gatekeeper2@noelclub.com",
      name: "Michael Chen",
      role: "GATEKEEPER",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: gatekeeper2.id,
      accountId: gatekeeper2.email || "",
      providerId: "credential",
      password: gatekeeperPasswordHash,
    },
  });

  // Waiters
  const waiterPassword = "Ramborau46**";
  const waiterPasswordHash = await hashPassword(waiterPassword);
  const waiter1 = await prisma.user.create({
    data: {
      email: "waiter@noelclub.com",
      name: "David Martinez",
      role: "WAITER",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: waiter1.id,
      accountId: waiter1.email || "",
      providerId: "credential",
      password: waiterPasswordHash,
    },
  });

  const waiter2 = await prisma.user.create({
    data: {
      email: "waiter2@noelclub.com",
      name: "Emma Williams",
      role: "WAITER",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: waiter2.id,
      accountId: waiter2.email || "",
      providerId: "credential",
      password: waiterPasswordHash,
    },
  });

  const waiter3 = await prisma.user.create({
    data: {
      email: "waiter3@noelclub.com",
      name: "Lucas Anderson",
      role: "WAITER",
      emailVerified: true,
    },
  });

  await prisma.account.create({
    data: {
      userId: waiter3.id,
      accountId: waiter3.email || "",
      providerId: "credential",
      password: waiterPasswordHash,
    },
  });

  console.log("✅ Created 6 users (1 admin, 2 gatekeepers, 3 waiters) with credential accounts");

  // Create Tables for Gatekeeper assignment
  console.log("Creating tables...");
  const tables = await prisma.table.createMany({
    data: [
      // Main Section
      { number: "M1", capacity: 2, section: "Main", features: JSON.stringify(["window"]), isAccessible: false },
      { number: "M2", capacity: 2, section: "Main", features: JSON.stringify([]), isAccessible: false },
      { number: "M3", capacity: 4, section: "Main", features: JSON.stringify(["window"]), isAccessible: true },
      { number: "M4", capacity: 4, section: "Main", features: JSON.stringify([]), isAccessible: false },
      { number: "M5", capacity: 6, section: "Main", features: JSON.stringify(["stage"]), isAccessible: false },
      { number: "M6", capacity: 6, section: "Main", features: JSON.stringify(["stage"]), isAccessible: true },
      { number: "M7", capacity: 8, section: "Main", features: JSON.stringify([]), isAccessible: false },
      { number: "M8", capacity: 10, section: "Main", features: JSON.stringify([]), isAccessible: false },

      // VIP Section
      { number: "V1", capacity: 4, section: "VIP", features: JSON.stringify(["private", "window"]), isAccessible: false },
      { number: "V2", capacity: 6, section: "VIP", features: JSON.stringify(["private"]), isAccessible: true },
      { number: "V3", capacity: 8, section: "VIP", features: JSON.stringify(["private", "stage"]), isAccessible: false },
      { number: "V4", capacity: 10, section: "VIP", features: JSON.stringify(["private"]), isAccessible: false },

      // Patio Section
      { number: "P1", capacity: 2, section: "Patio", features: JSON.stringify(["outdoor"]), isAccessible: true },
      { number: "P2", capacity: 2, section: "Patio", features: JSON.stringify(["outdoor"]), isAccessible: false },
      { number: "P3", capacity: 4, section: "Patio", features: JSON.stringify(["outdoor"]), isAccessible: true },
      { number: "P4", capacity: 4, section: "Patio", features: JSON.stringify(["outdoor"]), isAccessible: false },
      { number: "P5", capacity: 6, section: "Patio", features: JSON.stringify(["outdoor"]), isAccessible: false },
    ],
  });
  console.log(`✅ Created ${tables.count} tables`);

  // Ticket structure for all events
  const ticketTypes = JSON.stringify({
    GOLD: { price: 100, cover: 85, paxLimit: 2 },
    DIAMOND: { price: 180, cover: 150, paxLimit: 4 },
    VIP: { price: 250, cover: 200, paxLimit: 6 },
  });

  // Create Events
  console.log("Creating events...");

  const today = new Date();

  // Event 1: Live Brazilian Band Night (This Friday)
  const event1Date = addDays(today, (5 - today.getDay() + 7) % 7 || 7); // Next Friday
  await prisma.event.create({
    data: {
      name: "Live Brazilian Band Night",
      description: "Experience the vibrant rhythms of Brazil with live Samba, Bossa Nova, and Forró. Our resident Brazilian band will take you on a musical journey through Rio de Janeiro.",
      date: event1Date,
      startTime: setMinutes(setHours(event1Date, 20), 0), // 8 PM
      endTime: setMinutes(setHours(event1Date, 0), 0), // 12 AM
      capacity: 100,
      ticketsSold: 12,
      ticketTypes,
      imageUrl: "/events/brazilian-band.jpg",
      policies: "Dress code: Smart casual. Age limit: 21+",
      isActive: true,
    },
  });

  // Event 2: Belly Dance Performance (This Saturday)
  const event2Date = addDays(today, (6 - today.getDay() + 7) % 7 || 7); // Next Saturday
  await prisma.event.create({
    data: {
      name: "Mesmerizing Belly Dance Show",
      description: "An enchanting evening of traditional Middle Eastern belly dance with authentic Arabian cuisine and live Oud music. A feast for all your senses.",
      date: event2Date,
      startTime: setMinutes(setHours(event2Date, 21), 0), // 9 PM
      endTime: setMinutes(setHours(event2Date, 1), 0), // 1 AM
      capacity: 80,
      ticketsSold: 24,
      ticketTypes,
      imageUrl: "/events/belly-dance.jpg",
      policies: "Minimum age: 18+. Halal menu available.",
      isActive: true,
    },
  });

  // Event 3: Latin Night - DJ & Dancing (Next Friday)
  const event3Date = addDays(event1Date, 7);
  await prisma.event.create({
    data: {
      name: "Latin Night - DJ & Dancing",
      description: "Dance the night away with the hottest Latin beats! DJ Rodrigo spinning Salsa, Bachata, Reggaeton, and Merengue. Free dance lesson at 9 PM.",
      date: event3Date,
      startTime: setMinutes(setHours(event3Date, 21), 0), // 9 PM
      endTime: setMinutes(setHours(event3Date, 2), 0), // 2 AM
      capacity: 120,
      ticketsSold: 35,
      ticketTypes,
      imageUrl: "/events/latin-night.jpg",
      policies: "Dress to impress! Dance floor opens at 9:30 PM.",
      isActive: true,
    },
  });

  // Event 4: Samba Night (Two weeks from now)
  const event4Date = addDays(today, 14);
  await prisma.event.create({
    data: {
      name: "Authentic Samba Night",
      description: "Feel the pulse of Brazil with live Samba percussion, professional dancers, and authentic Brazilian street food. Learn to Samba with our dance instructors!",
      date: event4Date,
      startTime: setMinutes(setHours(event4Date, 20), 30), // 8:30 PM
      endTime: setMinutes(setHours(event4Date, 1), 0), // 1 AM
      capacity: 100,
      ticketsSold: 18,
      ticketTypes,
      imageUrl: "/events/samba.jpg",
      policies: "Colorful attire encouraged. Age 18+",
      isActive: true,
    },
  });

  // Event 5: Bossa Nova Evening (Next Saturday)
  const event5Date = addDays(event2Date, 7);
  await prisma.event.create({
    data: {
      name: "Bossa Nova Jazz Evening",
      description: "Smooth Bossa Nova jazz in an intimate lounge setting. Featuring renowned Brazilian jazz quartet with classic songs from João Gilberto and Antonio Carlos Jobim.",
      date: event5Date,
      startTime: setMinutes(setHours(event5Date, 19), 0), // 7 PM
      endTime: setMinutes(setHours(event5Date, 23), 30), // 11:30 PM
      capacity: 60,
      ticketsSold: 8,
      ticketTypes,
      imageUrl: "/events/bossa-nova.jpg",
      policies: "Intimate seating. Quiet atmosphere. Age 21+",
      isActive: true,
    },
  });

  // Event 6: Arabian Nights Spectacular (Three weeks from now)
  const event6Date = addDays(today, 21);
  await prisma.event.create({
    data: {
      name: "Arabian Nights Spectacular",
      description: "An immersive Arabian experience featuring live Oud and percussion, mesmerizing belly dancers, traditional whirling dervish, and a spectacular fire show finale!",
      date: event6Date,
      startTime: setMinutes(setHours(event6Date, 20), 0), // 8 PM
      endTime: setMinutes(setHours(event6Date, 1), 30), // 1:30 AM
      capacity: 150,
      ticketsSold: 45,
      ticketTypes,
      imageUrl: "/events/arabian-nights.jpg",
      policies: "Traditional Middle Eastern cuisine. Shisha available. Age 18+",
      isActive: true,
    },
  });

  console.log("✅ Created 6 events");

  // Import Menu Items
  console.log("Importing menu items...");

  // Category to MenuType mapping
  const foodCategories = ["Starters", "Cheese & Fruit", "Salads", "Pizza", "Pasta", "Main", "Sides", "Dessert"];
  const shishaCategories = ["Shisha Flavors"];
  // Everything else is drinks

  const menuFilePath = path.join(process.cwd(), "menu.json");
  const menuData = JSON.parse(fs.readFileSync(menuFilePath, "utf-8"));

  const menuItems = menuData.map((item: any) => {
    let type: "FOOD" | "DRINKS" | "SHISHA";

    if (foodCategories.includes(item.category)) {
      type = "FOOD";
    } else if (shishaCategories.includes(item.category)) {
      type = "SHISHA";
    } else {
      type = "DRINKS";
    }

    return {
      name: item.name,
      description: item.description || null,
      price: item.price,
      category: item.category,
      type,
      isAvailable: true, // All items available by default
    };
  });

  // Batch create menu items
  await prisma.menuItem.createMany({
    data: menuItems,
  });

  console.log(`✅ Created ${menuItems.length} menu items`);
  console.log("✨ Seeding complete!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
