"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { getAllMenuItems } from "@/lib/actions/menu";
import {
  Search,
  UtensilsCrossed,
  Wine,
  Flame,
  Pizza,
  Salad,
  Beef,
  Dessert,
  Coffee,
  GlassWater,
  Martini,
  Beer,
  Sparkles,
  ChefHat,
  X,
  Star,
  Menu,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  type: "FOOD" | "DRINKS" | "SHISHA";
  isAvailable: boolean;
};

// Category icon mapping
const getCategoryIcon = (category: string) => {
  const icons: Record<string, any> = {
    "Starters": ChefHat,
    "Pizza": Pizza,
    "Pasta": UtensilsCrossed,
    "Salads": Salad,
    "Main": Beef,
    "Sides": Coffee,
    "Dessert": Dessert,
    "Cheese & Fruit": Sparkles,
    "Vodka": Martini,
    "Gin": Martini,
    "Rum": Martini,
    "Tequila": Martini,
    "Scotch Whisky": Martini,
    "American Whiskey": Martini,
    "Irish Whiskey": Martini,
    "Cognac And Brandy": Martini,
    "Aperitifs": Wine,
    "Liqueurs": Wine,
    "Shots": Martini,
    "Classic Cocktails": Martini,
    "Signature Cocktails": Sparkles,
    "Bottled Beer": Beer,
    "White Wine": Wine,
    "Red Wine": Wine,
    "Rose Wine": Wine,
    "Champagne": Sparkles,
    "Prosecco": Sparkles,
    "Sparkling Wine": Sparkles,
    "Mocktails": GlassWater,
    "Soft Drinks": GlassWater,
    "Shisha Flavors": Flame,
  };
  return icons[category] || UtensilsCrossed;
};

// Category image mapping (AI-generated style images)
const getCategoryImage = (category: string) => {
  const images: Record<string, string> = {
    "Starters": "https://images.unsplash.com/photo-1541014741259-de529411b96a?w=400&h=300&fit=crop",
    "Pizza": "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
    "Pasta": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop",
    "Salads": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop",
    "Main": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop",
    "Sides": "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=400&h=300&fit=crop",
    "Dessert": "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop",
    "Cheese & Fruit": "https://images.unsplash.com/photo-1452195100486-9cc805987862?w=400&h=300&fit=crop",
    "Vodka": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=300&fit=crop",
    "Gin": "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&h=300&fit=crop",
    "Rum": "https://images.unsplash.com/photo-1514361892635-6b07e31e75f9?w=400&h=300&fit=crop",
    "Tequila": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&h=300&fit=crop",
    "Scotch Whisky": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&h=300&fit=crop",
    "American Whiskey": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&h=300&fit=crop",
    "Irish Whiskey": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&h=300&fit=crop",
    "Cognac And Brandy": "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?w=400&h=300&fit=crop",
    "Aperitifs": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=300&fit=crop",
    "Liqueurs": "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&h=300&fit=crop",
    "Shots": "https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=400&h=300&fit=crop",
    "Classic Cocktails": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=300&fit=crop",
    "Signature Cocktails": "https://images.unsplash.com/photo-1536935338788-846bb9981813?w=400&h=300&fit=crop",
    "Bottled Beer": "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&h=300&fit=crop",
    "White Wine": "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&h=300&fit=crop",
    "Red Wine": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop",
    "Rose Wine": "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&h=300&fit=crop",
    "Champagne": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&h=300&fit=crop",
    "Prosecco": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&h=300&fit=crop",
    "Sparkling Wine": "https://images.unsplash.com/photo-1546171753-97d7676e4602?w=400&h=300&fit=crop",
    "Mocktails": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop",
    "Soft Drinks": "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=300&fit=crop",
    "Shisha Flavors": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=400&h=300&fit=crop",
  };
  return images[category] || "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop";
};

// Specialty items (house favorites)
const specialtyItems = new Set([
  "Burrata",
  "Classic Beef Carpaccio",
  "Truffle Fries",
  "Al Funghi",
  "Quattro Formaggi",
  "Carbonara",
  "Truffle Pasta",
  "Wagyu Beef Tenderloin",
  "Grilled Lamb Chops",
  "Tiramisu",
  "Chocolate Fondant",
  "Espresso Martini",
  "Negroni",
  "Old Fashioned",
]);

export default function CustomerMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [searchResults, setSearchResults] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"FOOD" | "DRINKS" | "SHISHA">("FOOD");
  const [showSearch, setShowSearch] = useState(false);
  const [showCategoryNav, setShowCategoryNav] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const categoryRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const categoryPillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    loadMenu();
  }, []);

  // Get unique categories for current type (memoized) - MUST be before other hooks that use it
  const categories = useMemo(() => {
    const items = menuItems.filter(
      (item) => item.type === selectedType && item.isAvailable
    );
    const cats = Array.from(new Set(items.map((item) => item.category)));
    return cats.sort();
  }, [menuItems, selectedType]);

  // Filter items for current tab
  const filterItems = useCallback(() => {
    const filtered = menuItems.filter(
      (item) => item.type === selectedType && item.isAvailable
    );
    setFilteredItems(filtered);
  }, [menuItems, selectedType]);

  // Search across ALL items
  const searchAllItems = useCallback(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = menuItems.filter(
      (item) =>
        item.isAvailable &&
        (item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.type.toLowerCase().includes(query))
    );

    setSearchResults(results);
  }, [menuItems, searchQuery]);

  useEffect(() => {
    filterItems();
  }, [filterItems]);

  useEffect(() => {
    searchAllItems();
  }, [searchAllItems]);

  // Scroll observer for active category detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 150; // Offset for sticky header

      // Find the category that's currently in view
      let currentCategory: string | null = null;

      categories.forEach((category) => {
        const element = categoryRefs.current[category];
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = window.scrollY + rect.top;

          // If this element's top is above or at the scroll position
          if (elementTop <= scrollPosition) {
            currentCategory = category;
          }
        }
      });

      if (currentCategory && currentCategory !== activeCategory) {
        setActiveCategory(currentCategory);
      }
    };

    // Set initial active category
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Call once to set initial state

    return () => window.removeEventListener('scroll', handleScroll);
  }, [filteredItems, activeCategory, categories]);

  // Auto-scroll active category pill into view
  useEffect(() => {
    if (activeCategory && categoryPillRefs.current[activeCategory] && scrollContainerRef.current) {
      const activePill = categoryPillRefs.current[activeCategory];
      const container = scrollContainerRef.current;

      const pillRect = activePill.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      const scrollLeft = activePill.offsetLeft - (containerRect.width / 2) + (pillRect.width / 2);

      container.scrollTo({
        left: scrollLeft,
        behavior: 'smooth'
      });
    }
  }, [activeCategory]);

  async function loadMenu() {
    setIsLoading(true);
    const result = await getAllMenuItems({ isAvailable: true });
    if (result.success && result.menuItems) {
      setMenuItems(result.menuItems as MenuItem[]);
    }
    setIsLoading(false);
  }

  // Scroll to category section
  const scrollToCategory = (category: string) => {
    const categoryElement = categoryRefs.current[category];
    if (categoryElement) {
      const yOffset = -80; // Account for sticky header height
      const y = categoryElement.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Handle tab change
  const handleTypeChange = (value: "FOOD" | "DRINKS" | "SHISHA") => {
    setSelectedType(value);
    setSearchQuery("");
    setShowSearch(false);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark-bg">
        <div className="text-golden">Loading menu...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg pb-24">
      {/* Header - Non-sticky */}
      <header className="border-b border-golden/20 bg-dark-bg">
        <div className="px-4 py-4">
          <Link href="/" className="block text-center">
            <h1 className="text-2xl font-bold text-golden">Noel Club</h1>
            <p className="mt-1 text-xs text-muted-foreground">
              Exquisite Menu
            </p>
          </Link>
        </div>
      </header>

      {/* Sticky Category Pills with Menu Button */}
      {categories.length > 0 && (
        <div className="sticky top-0 z-40 border-b border-golden/10 bg-dark-surface/95 backdrop-blur-lg">
          <div className="flex items-center gap-3 px-4 py-3">
            {/* Categories - 75% */}
            <div className="flex-1 overflow-x-auto scrollbar-hide" ref={scrollContainerRef}>
              <div className="flex gap-2">
                {categories.map((category) => {
                  const Icon = getCategoryIcon(category);
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      ref={(el) => {
                        categoryPillRefs.current[category] = el;
                      }}
                      onClick={() => scrollToCategory(category)}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all whitespace-nowrap duration-300",
                        isActive
                          ? "bg-golden text-dark-bg shadow-lg shadow-golden/20 scale-105"
                          : "bg-dark-bg border border-golden/20 text-muted-foreground active:scale-95"
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5 transition-transform", isActive && "rotate-12")} />
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hamburger Menu Button - 25% */}
            <button
              onClick={() => setShowCategoryNav(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-golden text-dark-bg shadow-lg shadow-golden/20 transition-all active:scale-95 hover:shadow-golden/30"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Category Navigation Menu */}
      {showCategoryNav && (
        <div className="fixed inset-0 z-50 bg-dark-bg/95 backdrop-blur-lg">
          <div className="flex h-full flex-col">
            <div className="border-b border-golden/20 bg-dark-surface/95 backdrop-blur-lg p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-golden">Quick Navigation</h2>
                <button
                  onClick={() => setShowCategoryNav(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-dark-surface text-golden active:scale-95"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-2 gap-3">
                {categories.map((category) => {
                  const Icon = getCategoryIcon(category);
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      onClick={() => {
                        scrollToCategory(category);
                        setShowCategoryNav(false);
                      }}
                      className={cn(
                        "flex flex-col items-center gap-3 rounded-xl border p-4 transition-all active:scale-95",
                        isActive
                          ? "border-golden bg-golden/10 shadow-lg shadow-golden/20"
                          : "border-golden/20 bg-dark-surface hover:border-golden/40"
                      )}
                    >
                      <div className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-full transition-colors",
                        isActive ? "bg-golden text-dark-bg" : "bg-golden/10 text-golden"
                      )}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className={cn(
                        "text-center text-sm font-medium",
                        isActive ? "text-golden" : "text-foreground"
                      )}>
                        {category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {showSearch && (
        <div className="fixed inset-0 z-50 bg-dark-bg">
          <div className="flex h-full flex-col">
            <div className="border-b border-golden/20 bg-dark-surface/95 backdrop-blur-lg p-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-golden" />
                  <Input
                    autoFocus
                    placeholder="Search all menu items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-12 border-golden/30 bg-dark-bg pl-12 text-base focus-visible:ring-golden"
                  />
                </div>
                <button
                  onClick={() => {
                    setShowSearch(false);
                    setSearchQuery("");
                    setSearchResults([]);
                  }}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-dark-surface text-golden active:scale-95"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {searchQuery.trim() && (
                <div className="mt-3 text-sm text-muted-foreground">
                  {searchResults.length > 0
                    ? `Found ${searchResults.length} item${searchResults.length !== 1 ? 's' : ''}`
                    : 'No items found'}
                </div>
              )}
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {searchQuery.trim() ? (
                <SearchResultsGrid items={searchResults} />
              ) : (
                <div className="rounded-2xl border border-golden/10 bg-dark-surface/50 p-12 text-center">
                  <Search className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold text-foreground">
                    Search all menu items
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Type to search across food, drinks, and shisha
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="px-4 py-6">
        <MenuGrid items={filteredItems} categoryRefs={categoryRefs} />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-golden/20 bg-dark-surface/95 backdrop-blur-lg">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          <button
            onClick={() => handleTypeChange("FOOD")}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl py-3 transition-all active:scale-95",
              selectedType === "FOOD"
                ? "bg-golden text-dark-bg shadow-lg shadow-golden/30"
                : "text-muted-foreground"
            )}
          >
            <UtensilsCrossed className="h-5 w-5" />
            <span className="text-xs font-medium">Food</span>
          </button>

          <button
            onClick={() => handleTypeChange("DRINKS")}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl py-3 transition-all active:scale-95",
              selectedType === "DRINKS"
                ? "bg-golden text-dark-bg shadow-lg shadow-golden/30"
                : "text-muted-foreground"
            )}
          >
            <Wine className="h-5 w-5" />
            <span className="text-xs font-medium">Drinks</span>
          </button>

          <button
            onClick={() => handleTypeChange("SHISHA")}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl py-3 transition-all active:scale-95",
              selectedType === "SHISHA"
                ? "bg-golden text-dark-bg shadow-lg shadow-golden/30"
                : "text-muted-foreground"
            )}
          >
            <Flame className="h-5 w-5" />
            <span className="text-xs font-medium">Shisha</span>
          </button>

          <button
            onClick={() => setShowSearch(true)}
            className="flex flex-col items-center justify-center gap-1 rounded-xl py-3 text-muted-foreground transition-all active:scale-95 hover:text-golden"
          >
            <Search className="h-5 w-5" />
            <span className="text-xs font-medium">Search</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

// Search Results Grid - Shows items with type badges
function SearchResultsGrid({ items }: { items: MenuItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-golden/10 bg-dark-surface/50 p-12 text-center">
        <Search className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold text-foreground">
          No items found
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try different search terms
        </p>
      </div>
    );
  }

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const categories = Object.keys(groupedItems).sort();

  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const Icon = getCategoryIcon(category);
        const categoryImage = getCategoryImage(category);

        return (
          <div key={category} className="space-y-4">
            {/* Category Header */}
            <div className="flex items-center gap-2.5 px-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-golden/10">
                <Icon className="h-4 w-4 text-golden" />
              </div>
              <h2 className="text-xl font-bold text-golden">{category}</h2>
            </div>

            {/* Menu Items */}
            <div className="space-y-3">
              {groupedItems[category].map((item) => {
                const isSpecialty = specialtyItems.has(item.name);

                // Type badge configuration
                const typeBadge = {
                  FOOD: { icon: UtensilsCrossed, label: "Food", color: "bg-green-500/20 text-green-400 border-green-500/30" },
                  DRINKS: { icon: Wine, label: "Drinks", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
                  SHISHA: { icon: Flame, label: "Shisha", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
                }[item.type];

                const TypeIcon = typeBadge.icon;

                return (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-xl border border-golden/10 bg-dark-surface/50 transition-all active:scale-[0.98] hover:border-golden/30 hover:shadow-lg hover:shadow-golden/5"
                  >
                    <div className="flex items-stretch">
                      {/* Left Image */}
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-l-xl">
                        <Image
                          src={categoryImage}
                          alt={category}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-110"
                          sizes="96px"
                        />
                        {isSpecialty && (
                          <div className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-golden shadow-lg">
                            <Star className="h-3.5 w-3.5 fill-dark-bg text-dark-bg" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 flex-col gap-2 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-foreground group-hover:text-golden transition-colors">
                              {item.name}
                            </h3>
                            {item.description && (
                              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                                {item.description}
                              </p>
                            )}
                          </div>
                          {/* Price */}
                          <span className="text-lg font-bold text-golden whitespace-nowrap">
                            {item.price.toFixed(2)} <span className="text-sm">BD</span>
                          </span>
                        </div>
                        {/* Type Badge */}
                        <div className="flex items-center">
                          <span className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                            typeBadge.color
                          )}>
                            <TypeIcon className="h-3 w-3" />
                            {typeBadge.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MenuGrid({
  items,
  categoryRefs
}: {
  items: MenuItem[];
  categoryRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-golden/10 bg-dark-surface/50 p-12 text-center">
        <UtensilsCrossed className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold text-foreground">
          No items found
        </h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try adjusting your search or filters
        </p>
      </div>
    );
  }

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const categories = Object.keys(groupedItems).sort();

  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const Icon = getCategoryIcon(category);
        const categoryImage = getCategoryImage(category);

        return (
          <div
            key={category}
            className="space-y-4"
            ref={(el) => {
              categoryRefs.current[category] = el;
            }}
            data-category={category}
          >
            {/* Category Header */}
            <div className="flex items-center gap-2.5 px-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-golden/10">
                <Icon className="h-4 w-4 text-golden" />
              </div>
              <h2 className="text-xl font-bold text-golden">{category}</h2>
            </div>

            {/* Menu Items */}
            <div className="space-y-3">
              {groupedItems[category].map((item) => {
                const isSpecialty = specialtyItems.has(item.name);

                return (
                  <div
                    key={item.id}
                    className="group relative overflow-hidden rounded-xl border border-golden/10 bg-dark-surface/50 transition-all active:scale-[0.98] hover:border-golden/30 hover:shadow-lg hover:shadow-golden/5"
                  >
                    <div className="flex items-stretch">
                      {/* Left Image */}
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-l-xl">
                        <Image
                          src={categoryImage}
                          alt={category}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-110"
                          sizes="96px"
                        />
                        {isSpecialty && (
                          <div className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-golden shadow-lg">
                            <Star className="h-3.5 w-3.5 fill-dark-bg text-dark-bg" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex flex-1 items-center justify-between gap-3 p-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground group-hover:text-golden transition-colors">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {/* Vertically Centered Price */}
                        <div className="flex shrink-0 items-center">
                          <span className="text-lg font-bold text-golden whitespace-nowrap">
                            {item.price.toFixed(2)} <span className="text-sm">BD</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
