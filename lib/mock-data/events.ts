import { addDays, setHours, setMinutes } from "date-fns";

export type TicketType = {
  name: string;
  price: number;
  cover: number;
  paxLimit: number;
  description: string;
  features: string[];
  icon: string; // Lucide icon name
};

export type Event = {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  capacity: number;
  ticketsSold: number;
  imageUrl: string;
  policies: string;
  location: string;
  ticketTypes: TicketType[];
  category: string;
};

const today = new Date();

export const MOCK_EVENTS: Event[] = [
  {
    id: "1",
    name: "Live Brazilian Band Night",
    shortDescription: "Experience the vibrant rhythms of Brazil",
    description:
      "Experience the vibrant rhythms of Brazil with live Samba, Bossa Nova, and Forró. Our resident Brazilian band will take you on a musical journey through Rio de Janeiro with authentic instruments and passionate performers.",
    date: addDays(today, 2),
    startTime: setMinutes(setHours(addDays(today, 2), 20), 0),
    endTime: setMinutes(setHours(addDays(today, 3), 0), 0),
    capacity: 120,
    ticketsSold: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&q=80",
    policies: "Dress code: Smart casual. Age limit: 21+. No outside food or drinks.",
    location: "Noel Club, Main Hall",
    category: "Live Music",
    ticketTypes: [
      {
        name: "SAMBA",
        price: 150,
        cover: 120,
        paxLimit: 2,
        description: "Perfect for couples",
        features: [
          "2 Welcome cocktails",
          "Standard seating area",
          "Access to dance floor",
        ],
        icon: "Music2",
      },
      {
        name: "BOSSA",
        price: 250,
        cover: 200,
        paxLimit: 4,
        description: "Great for small groups",
        features: [
          "4 Premium cocktails",
          "Preferred seating",
          "Complimentary appetizers",
          "Priority entry",
        ],
        icon: "Music",
      },
      {
        name: "CARNAVAL",
        price: 400,
        cover: 350,
        paxLimit: 6,
        description: "Ultimate VIP experience",
        features: [
          "6 Champagne bottles",
          "VIP booth with waiter service",
          "Exclusive appetizer platter",
          "Meet & greet with band",
          "Photo opportunity",
        ],
        icon: "Crown",
      },
    ],
  },
  {
    id: "2",
    name: "Mesmerizing Belly Dance Show",
    shortDescription: "An enchanting evening of Middle Eastern dance",
    description:
      "An enchanting evening of traditional Middle Eastern belly dance with authentic Arabian cuisine and live Oud music. Witness world-class performers in stunning costumes bringing ancient traditions to life.",
    date: addDays(today, 3),
    startTime: setMinutes(setHours(addDays(today, 3), 21), 0),
    endTime: setMinutes(setHours(addDays(today, 4), 1), 0),
    capacity: 100,
    ticketsSold: 62,
    imageUrl:
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&q=80",
    policies: "Minimum age: 18+. Halal menu available. Traditional dress welcome.",
    location: "Noel Club, Arabian Lounge",
    category: "Cultural Performance",
    ticketTypes: [
      {
        name: "BRONZE",
        price: 120,
        cover: 95,
        paxLimit: 2,
        description: "Enjoy the show",
        features: [
          "2 Traditional mint teas",
          "General seating",
          "Show viewing access",
        ],
        icon: "Star",
      },
      {
        name: "SILVER",
        price: 220,
        cover: 180,
        paxLimit: 4,
        description: "Enhanced experience",
        features: [
          "4 Signature cocktails",
          "Premium seating near stage",
          "Mezze platter",
          "Shisha access",
        ],
        icon: "Stars",
      },
      {
        name: "GOLD",
        price: 350,
        cover: 300,
        paxLimit: 6,
        description: "Royal treatment",
        features: [
          "Unlimited premium drinks",
          "VIP front row seating",
          "Full Arabian feast menu",
          "Private shisha setup",
          "Complimentary photos",
          "Henna artist access",
        ],
        icon: "Sparkles",
      },
    ],
  },
  {
    id: "3",
    name: "Latin Night - DJ & Dancing",
    shortDescription: "Dance the night away with hottest Latin beats",
    description:
      "Dance the night away with the hottest Latin beats! DJ Rodrigo spinning Salsa, Bachata, Reggaeton, and Merengue all night long. Free dance lesson at 9 PM for beginners. Professional dancers on the floor to help you learn!",
    date: addDays(today, 5),
    startTime: setMinutes(setHours(addDays(today, 5), 21), 0),
    endTime: setMinutes(setHours(addDays(today, 6), 2), 0),
    capacity: 150,
    ticketsSold: 88,
    imageUrl:
      "https://images.unsplash.com/photo-1574391884720-bbc3740c59d1?w=800&q=80",
    policies:
      "Dress to impress! Dance floor opens at 9:30 PM. Free beginner lesson at 9 PM.",
    location: "Noel Club, Dance Floor",
    category: "Dance Party",
    ticketTypes: [
      {
        name: "SALSA",
        price: 100,
        cover: 80,
        paxLimit: 2,
        description: "Entry level fun",
        features: [
          "2 House drinks",
          "Dance floor access",
          "Free dance lesson",
        ],
        icon: "Music4",
      },
      {
        name: "BACHATA",
        price: 180,
        cover: 150,
        paxLimit: 4,
        description: "Party in style",
        features: [
          "4 Premium cocktails",
          "Reserved high table",
          "Dance lesson with instructor",
          "Coat check service",
        ],
        icon: "Radio",
      },
      {
        name: "VIP",
        price: 280,
        cover: 240,
        paxLimit: 6,
        description: "Ultimate nightlife",
        features: [
          "Bottle service (2 bottles)",
          "VIP elevated platform",
          "Private dance instructor",
          "Fast track entry",
          "Dedicated server",
        ],
        icon: "Trophy",
      },
    ],
  },
  {
    id: "4",
    name: "Authentic Samba Night",
    shortDescription: "Feel the pulse of Brazil",
    description:
      "Feel the pulse of Brazil with live Samba percussion ensemble, professional dancers in authentic costumes, and Brazilian street food. Learn to Samba with our dance instructors in this high-energy celebration!",
    date: addDays(today, 7),
    startTime: setMinutes(setHours(addDays(today, 7), 20), 30),
    endTime: setMinutes(setHours(addDays(today, 8), 1), 0),
    capacity: 110,
    ticketsSold: 34,
    imageUrl:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80",
    policies: "Colorful attire encouraged. Age 18+. Outdoor patio access included.",
    location: "Noel Club, Garden Terrace",
    category: "Cultural Festival",
    ticketTypes: [
      {
        name: "SAMBA",
        price: 140,
        cover: 110,
        paxLimit: 2,
        description: "Join the celebration",
        features: [
          "2 Caipirinhas",
          "General admission",
          "Street food voucher",
        ],
        icon: "Drum",
      },
      {
        name: "BATUCADA",
        price: 240,
        cover: 200,
        paxLimit: 4,
        description: "Premium party access",
        features: [
          "4 Premium Brazilian cocktails",
          "Reserved patio seating",
          "Full food menu access",
          "Samba dance tutorial",
        ],
        icon: "Music3",
      },
      {
        name: "CARNAVAL VIP",
        price: 380,
        cover: 330,
        paxLimit: 6,
        description: "Rio-style VIP treatment",
        features: [
          "Unlimited premium bar",
          "Private cabana on terrace",
          "Full Brazilian BBQ spread",
          "Private dance instructor",
          "Costume accessories",
          "Professional photos",
        ],
        icon: "PartyPopper",
      },
    ],
  },
  {
    id: "5",
    name: "Bossa Nova Jazz Evening",
    shortDescription: "Smooth Bossa Nova in intimate lounge",
    description:
      "Smooth Bossa Nova jazz in an intimate lounge setting. Featuring renowned Brazilian jazz quartet performing classic songs from João Gilberto and Antonio Carlos Jobim. Perfect for a sophisticated evening out.",
    date: addDays(today, 9),
    startTime: setMinutes(setHours(addDays(today, 9), 19), 0),
    endTime: setMinutes(setHours(addDays(today, 9), 23), 30),
    capacity: 70,
    ticketsSold: 28,
    imageUrl:
      "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80",
    policies: "Intimate seating. Quiet atmosphere. Age 21+. Smart casual dress code.",
    location: "Noel Club, Jazz Lounge",
    category: "Live Jazz",
    ticketTypes: [
      {
        name: "CLASSIC",
        price: 90,
        cover: 70,
        paxLimit: 2,
        description: "Cozy jazz experience",
        features: ["2 House wines", "Lounge seating", "Jazz ambiance"],
        icon: "Piano",
      },
      {
        name: "PREMIUM",
        price: 160,
        cover: 130,
        paxLimit: 4,
        description: "Enhanced listening",
        features: [
          "4 Craft cocktails",
          "Close-to-stage seating",
          "Premium snack platter",
          "Jazz vinyl gift",
        ],
        icon: "Disc3",
      },
      {
        name: "EXCLUSIVE",
        price: 250,
        cover: 210,
        paxLimit: 6,
        description: "VIP jazz lovers",
        features: [
          "Premium champagne service",
          "Private corner booth",
          "Gourmet appetizer selection",
          "Meet the musicians",
          "Signed album gift",
        ],
        icon: "Award",
      },
    ],
  },
  {
    id: "6",
    name: "Arabian Nights Spectacular",
    shortDescription: "Immersive Arabian experience",
    description:
      "An immersive Arabian experience featuring live Oud and percussion, mesmerizing belly dancers, traditional whirling dervish performance, and a spectacular fire show finale! Traditional Middle Eastern cuisine served throughout.",
    date: addDays(today, 12),
    startTime: setMinutes(setHours(addDays(today, 12), 20), 0),
    endTime: setMinutes(setHours(addDays(today, 13), 1), 30),
    capacity: 180,
    ticketsSold: 92,
    imageUrl:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80",
    policies:
      "Traditional Middle Eastern cuisine. Shisha available. Age 18+. Cultural respect required.",
    location: "Noel Club, Grand Hall",
    category: "Cultural Extravaganza",
    ticketTypes: [
      {
        name: "SULTAN",
        price: 130,
        cover: 105,
        paxLimit: 2,
        description: "Arabian adventure",
        features: [
          "2 Traditional drinks",
          "General seating",
          "Mezze appetizers",
          "Show access",
        ],
        icon: "Castle",
      },
      {
        name: "ROYAL",
        price: 240,
        cover: 200,
        paxLimit: 4,
        description: "Royal experience",
        features: [
          "4 Premium Arabian cocktails",
          "Elevated platform seating",
          "Full mezze spread",
          "Shisha session",
          "Henna artist",
        ],
        icon: "Gem",
      },
      {
        name: "EMPEROR",
        price: 380,
        cover: 330,
        paxLimit: 6,
        description: "Imperial treatment",
        features: [
          "Unlimited premium beverages",
          "Private majlis booth",
          "Complete Arabian feast",
          "Private shisha lounge",
          "Traditional costume photos",
          "Front row fire show access",
          "Souvenir gift bag",
        ],
        icon: "Zap",
      },
    ],
  },
  {
    id: "7",
    name: "Sunset Rooftop Sessions",
    shortDescription: "Chill vibes with live acoustic sets",
    description:
      "Enjoy chill vibes with live acoustic sets on our rooftop terrace. Watch the sunset over the city while talented musicians perform acoustic covers and originals. Perfect summer evening experience.",
    date: addDays(today, 6),
    startTime: setMinutes(setHours(addDays(today, 6), 18), 0),
    endTime: setMinutes(setHours(addDays(today, 6), 22), 0),
    capacity: 90,
    ticketsSold: 41,
    imageUrl:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
    policies:
      "Outdoor venue. Weather dependent. Age 18+. Casual dress code. Sunset views guaranteed.",
    location: "Noel Club, Rooftop Terrace",
    category: "Acoustic Live",
    ticketTypes: [
      {
        name: "SUNSET",
        price: 85,
        cover: 65,
        paxLimit: 2,
        description: "Rooftop relaxation",
        features: [
          "2 Sunset cocktails",
          "Lounge seating",
          "Rooftop access",
        ],
        icon: "Sun",
      },
      {
        name: "GOLDEN HOUR",
        price: 150,
        cover: 120,
        paxLimit: 4,
        description: "Perfect evening",
        features: [
          "4 Craft cocktails",
          "Prime view seating",
          "Appetizer platter",
          "Blanket for evening chill",
        ],
        icon: "Sunrise",
      },
      {
        name: "SKYLINE VIP",
        price: 260,
        cover: 220,
        paxLimit: 6,
        description: "Exclusive rooftop",
        features: [
          "Bottle service (2 bottles)",
          "Private corner with best views",
          "Full dinner menu",
          "Heating lamps for comfort",
          "Polaroid photo souvenirs",
        ],
        icon: "Cloud",
      },
    ],
  },
  {
    id: "8",
    name: "Electric House Music Night",
    shortDescription: "Non-stop house beats from top DJs",
    description:
      "Non-stop house beats from top international DJs. State-of-the-art sound system and mesmerizing light shows create an unforgettable club experience. Dance till dawn with the best electronic music.",
    date: addDays(today, 10),
    startTime: setMinutes(setHours(addDays(today, 10), 22), 0),
    endTime: setMinutes(setHours(addDays(today, 11), 4), 0),
    capacity: 200,
    ticketsSold: 156,
    imageUrl:
      "https://images.unsplash.com/photo-1571266028243-d220bb1f36ff?w=800&q=80",
    policies:
      "Electronic music all night. Age 21+. Dress code enforced. No photography on dance floor.",
    location: "Noel Club, Main Club",
    category: "Electronic Dance",
    ticketTypes: [
      {
        name: "GENERAL",
        price: 110,
        cover: 90,
        paxLimit: 2,
        description: "Dance floor access",
        features: [
          "2 Welcome drinks",
          "Dance floor entry",
          "Coat check included",
        ],
        icon: "Headphones",
      },
      {
        name: "ELEVATED",
        price: 200,
        cover: 165,
        paxLimit: 4,
        description: "Above the crowd",
        features: [
          "4 Premium drinks",
          "Elevated platform access",
          "Skip the line entry",
          "Reserved standing area",
        ],
        icon: "Layers",
      },
      {
        name: "TABLE SERVICE",
        price: 450,
        cover: 380,
        paxLimit: 6,
        description: "Ultimate club experience",
        features: [
          "Premium bottle service (3 bottles)",
          "Private VIP table",
          "Dedicated server all night",
          "VIP entrance",
          "Bottle parade with sparklers",
          "Priority restroom access",
        ],
        icon: "Flame",
      },
    ],
  },
];

// Helper function to get event by ID
export function getEventById(id: string): Event | undefined {
  return MOCK_EVENTS.find((event) => event.id === id);
}

// Helper function to get upcoming events
export function getUpcomingEvents(): Event[] {
  const now = new Date();
  return MOCK_EVENTS.filter((event) => event.date >= now).sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );
}
